import { jsPDF } from 'jspdf';
import { GeneratedReceipt } from '../types/billing';
import {
  BAKERY_NAME,
  BAKERY_SUBTITLE,
  BAKERY_TAGLINE,
  formatMoney,
  sanitizeFileName,
} from './billing';

const PAPER_BG = '#FAF3E3';
const PAPER_OUTER_BORDER = '#D8C9AD';
const PAPER_INNER_RULE = '#E3D7BF';
const INK_PRIMARY = '#2B2320';
const INK_SECONDARY = '#5E5149';
const INK_PLUM = '#4A3548';
const INK_GOLD = '#8C6E41';
const PAID_COLOR = '#2C6040';
const UNPAID_COLOR = '#8E382E';

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines.length > 0 ? lines : [text];
}

function drawDecorativeDivider(
  ctx: CanvasRenderingContext2D,
  x: number,
  width: number,
  y: number
) {
  const center = x + width / 2;
  ctx.save();
  ctx.strokeStyle = PAPER_OUTER_BORDER;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(center - 18, y);
  ctx.moveTo(center + 18, y);
  ctx.lineTo(x + width, y);
  ctx.stroke();

  // Small centered diamond ornament
  ctx.fillStyle = INK_GOLD;
  ctx.beginPath();
  ctx.moveTo(center, y - 4);
  ctx.lineTo(center + 4.5, y);
  ctx.lineTo(center, y + 4);
  ctx.lineTo(center - 4.5, y);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export async function renderReceiptToCanvas(
  receipt: GeneratedReceipt,
  logoSrc: string
): Promise<HTMLCanvasElement> {
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }
  const logoImg = await loadImage(logoSrc);

  const width = 680;
  const padX = 58;
  const innerPadX = padX + 16;
  const contentW = width - innerPadX * 2;
  const scale = 2.5;

  // Measure height dynamically first using a temporary canvas
  const measureCanvas = document.createElement('canvas');
  const mctx = measureCanvas.getContext('2d')!;
  mctx.font = '500 15px "DM Sans", sans-serif';
  const itemNameMaxW = contentW - 235;
  const wrappedItemLines = receipt.items.map((item) =>
    wrapText(mctx, item.name, itemNameMaxW)
  );
  const itemsBlockH = wrappedItemLines.reduce(
    (sum, lines) => sum + Math.max(lines.length * 22, 24) + 18,
    0
  );

  const extrasRows =
    (receipt.enableDiscount ? 1 : 0) +
    (receipt.enableGst ? 1 : 0) +
    (receipt.enableDelivery ? 1 : 0);
  const totalsBlockH = receipt.totals.hasExtras
    ? 36 + extrasRows * 30 + 62
    : 58;
  const paymentBlockH = receipt.paymentStatus === 'unpaid' ? 98 : 66;

  // Compute exact total vertical height
  const totalHeight =
    48 + // top outer margin
    214 + // prominent circular logo area
    50 + // Bakery name
    26 + // Artisanal Bakery
    30 + // tagline
    36 + // divider
    54 + // customer & today's date row
    40 + // table header
    itemsBlockH +
    20 + // divider before totals
    totalsBlockH +
    26 + // divider before payment
    paymentBlockH +
    24 + // divider before delivery date
    68 + // delivery date block + divider
    88; // larger Thank you + Happy Ordering + bottom margin

  const canvas = document.createElement('canvas');
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(totalHeight * scale);
  const ctx = canvas.getContext('2d')!;
  ctx.scale(scale, scale);

  // Cream paper background with subtle vertical warmth gradient
  const grad = ctx.createLinearGradient(0, 0, 0, totalHeight);
  grad.addColorStop(0, '#FCF7EA');
  grad.addColorStop(0.5, PAPER_BG);
  grad.addColorStop(1, '#F5EBD6');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, totalHeight);

  // Double hairline letterpress border frame
  ctx.strokeStyle = PAPER_OUTER_BORDER;
  ctx.lineWidth = 1.2;
  ctx.strokeRect(18, 18, width - 36, totalHeight - 36);

  ctx.strokeStyle = PAPER_INNER_RULE;
  ctx.lineWidth = 0.8;
  ctx.strokeRect(26, 26, width - 52, totalHeight - 52);

  let y = 52;

  // 1. Official Logo centered & prominently emphasized in vivid full color
  if (logoImg) {
    const logoSize = 188;
    const centerX = width / 2;
    const centerY = y + logoSize / 2;
    const radius = logoSize / 2;

    // Soft warm drop shadow behind circular cream emblem disc
    ctx.save();
    ctx.shadowColor = 'rgba(74, 21, 39, 0.22)';
    ctx.shadowBlur = 22;
    ctx.shadowOffsetY = 7;
    ctx.fillStyle = '#FFFCF5';
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius + 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Fine antique gold halo ring
    ctx.save();
    ctx.strokeStyle = 'rgba(201, 174, 124, 0.85)';
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius + 6, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Vivid full-color circular image (no multiply darkening)
    ctx.save();
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();

    const imgRatio = logoImg.width / (logoImg.height || 1);
    let drawW = logoSize;
    let drawH = logoSize;
    if (imgRatio > 1) {
      drawH = logoSize / imgRatio;
    } else {
      drawW = logoSize * imgRatio;
    }
    ctx.fillStyle = '#FFFCF5';
    ctx.fillRect(centerX - radius, centerY - radius, logoSize, logoSize);
    ctx.drawImage(
      logoImg,
      centerX - drawW / 2,
      centerY - drawH / 2,
      drawW,
      drawH
    );
    ctx.restore();
  }
  y += 210;

  // 2. Bakery Name centered
  ctx.fillStyle = INK_PLUM;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.font = '600 40px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(BAKERY_NAME, width / 2, y);
  y += 46;

  // 3. Smaller case "Artisanal Bakery"
  ctx.fillStyle = INK_GOLD;
  ctx.font = '500 16px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(BAKERY_SUBTITLE, width / 2, y);
  y += 26;

  // 4. Tagline centered
  ctx.fillStyle = INK_SECONDARY;
  ctx.font = 'italic 400 16px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(`“${BAKERY_TAGLINE}”`, width / 2, y);
  y += 34;

  // Decorative rule
  drawDecorativeDivider(ctx, innerPadX, contentW, y);
  y += 28;

  // 5. Customer Name (left) & Today's Date (right)
  ctx.textAlign = 'left';
  ctx.fillStyle = INK_SECONDARY;
  ctx.font = '400 11.5px "DM Sans", sans-serif';
  ctx.fillText('Customer', innerPadX, y);

  ctx.textAlign = 'right';
  ctx.fillText('Date', innerPadX + contentW, y);
  y += 17;

  ctx.textAlign = 'left';
  ctx.fillStyle = INK_PRIMARY;
  ctx.font = '600 16px "DM Sans", sans-serif';
  ctx.fillText(receipt.customerName, innerPadX, y);

  ctx.textAlign = 'right';
  ctx.font = '500 14.5px "IBM Plex Mono", "DM Sans", monospace';
  ctx.fillText(receipt.issuedDateDisplay, innerPadX + contentW, y + 1);
  y += 38;

  // 6. Items table header
  ctx.strokeStyle = PAPER_OUTER_BORDER;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(innerPadX, y);
  ctx.lineTo(innerPadX + contentW, y);
  ctx.stroke();
  y += 12;

  const colQtyRight = innerPadX + contentW - 178;
  const colPriceRight = innerPadX + contentW - 92;
  const colTotalRight = innerPadX + contentW;

  ctx.fillStyle = INK_SECONDARY;
  ctx.font = '500 11.5px "DM Sans", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Item', innerPadX, y);
  ctx.textAlign = 'right';
  ctx.fillText('Qty', colQtyRight, y);
  ctx.fillText('Price', colPriceRight, y);
  ctx.fillText('Amount', colTotalRight, y);
  y += 20;

  ctx.strokeStyle = PAPER_INNER_RULE;
  ctx.beginPath();
  ctx.moveTo(innerPadX, y);
  ctx.lineTo(innerPadX + contentW, y);
  ctx.stroke();
  y += 14;

  // Items rows
  receipt.items.forEach((item, idx) => {
    const lines = wrappedItemLines[idx];
    ctx.fillStyle = INK_PRIMARY;
    ctx.font = '500 14.5px "DM Sans", sans-serif';
    ctx.textAlign = 'left';
    lines.forEach((line, li) => {
      ctx.fillText(line, innerPadX, y + li * 21);
    });

    ctx.font = '400 13.5px "IBM Plex Mono", "DM Sans", monospace';
    ctx.textAlign = 'right';
    ctx.fillStyle = INK_SECONDARY;
    ctx.fillText(String(item.quantity), colQtyRight, y + 1);
    ctx.fillText(formatMoney(item.price, receipt.currency), colPriceRight, y + 1);
    ctx.fillStyle = INK_PRIMARY;
    ctx.font = '500 13.5px "IBM Plex Mono", "DM Sans", monospace';
    ctx.fillText(formatMoney(item.lineTotal, receipt.currency), colTotalRight, y + 1);

    const rowH = Math.max(lines.length * 22, 24);
    y += rowH + 8;

    if (idx < receipt.items.length - 1) {
      ctx.save();
      ctx.setLineDash([2, 4]);
      ctx.strokeStyle = PAPER_INNER_RULE;
      ctx.beginPath();
      ctx.moveTo(innerPadX, y);
      ctx.lineTo(innerPadX + contentW, y);
      ctx.stroke();
      ctx.restore();
    }
    y += 10;
  });

  // Rule before totals
  ctx.strokeStyle = PAPER_OUTER_BORDER;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(innerPadX, y);
  ctx.lineTo(innerPadX + contentW, y);
  ctx.stroke();
  y += 18;

  // 7. Optional extras if enabled, then Grand Total
  if (receipt.totals.hasExtras) {
    const drawSummaryRow = (label: string, value: string, accent?: string) => {
      ctx.textAlign = 'left';
      ctx.fillStyle = INK_SECONDARY;
      ctx.font = '400 13.5px "DM Sans", sans-serif';
      ctx.fillText(label, innerPadX, y);

      ctx.textAlign = 'right';
      ctx.fillStyle = accent || INK_PRIMARY;
      ctx.font = '400 13.5px "IBM Plex Mono", "DM Sans", monospace';
      ctx.fillText(value, innerPadX + contentW, y);
      y += 28;
    };

    drawSummaryRow('Subtotal', formatMoney(receipt.totals.subtotal, receipt.currency));

    if (receipt.enableDiscount) {
      const dLabel =
        receipt.discountMode === 'percent'
          ? `Discount (${receipt.discountValue}%)`
          : 'Discount';
      drawSummaryRow(
        dLabel,
        `- ${formatMoney(receipt.totals.discountAmount, receipt.currency)}`,
        PAID_COLOR
      );
    }

    if (receipt.enableGst) {
      drawSummaryRow(
        `GST (${receipt.gstRate}%)`,
        formatMoney(receipt.totals.gstAmount, receipt.currency)
      );
    }

    if (receipt.enableDelivery) {
      drawSummaryRow(
        'Delivery Charge',
        formatMoney(receipt.totals.deliveryAmount, receipt.currency)
      );
    }

    y += 4;
    ctx.strokeStyle = PAPER_INNER_RULE;
    ctx.beginPath();
    ctx.moveTo(innerPadX, y);
    ctx.lineTo(innerPadX + contentW, y);
    ctx.stroke();
    y += 16;
  }

  // Grand Total row
  ctx.fillStyle = '#F2E8D2';
  ctx.fillRect(innerPadX - 10, y - 8, contentW + 20, 44);
  ctx.textAlign = 'left';
  ctx.fillStyle = INK_PLUM;
  ctx.font = '600 19px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('Grand Total', innerPadX, y + 4);

  ctx.textAlign = 'right';
  ctx.fillStyle = INK_PRIMARY;
  ctx.font = '600 18px "IBM Plex Mono", "DM Sans", monospace';
  ctx.fillText(
    formatMoney(receipt.totals.grandTotal, receipt.currency),
    innerPadX + contentW,
    y + 5
  );
  y += 58;

  // 8. Payment Status
  ctx.strokeStyle = PAPER_INNER_RULE;
  ctx.beginPath();
  ctx.moveTo(innerPadX, y);
  ctx.lineTo(innerPadX + contentW, y);
  ctx.stroke();
  y += 18;

  ctx.textAlign = 'left';
  ctx.fillStyle = INK_SECONDARY;
  ctx.font = '400 13.5px "DM Sans", sans-serif';
  ctx.fillText('Payment Status', innerPadX, y);

  ctx.textAlign = 'right';
  ctx.font = '600 14px "DM Sans", sans-serif';
  if (receipt.paymentStatus === 'paid') {
    ctx.fillStyle = PAID_COLOR;
    ctx.fillText('Paid', innerPadX + contentW, y);
    y += 32;
  } else {
    ctx.fillStyle = UNPAID_COLOR;
    ctx.fillText('Not Paid', innerPadX + contentW, y);
    y += 30;

    ctx.textAlign = 'left';
    ctx.fillStyle = INK_SECONDARY;
    ctx.font = '400 13.5px "DM Sans", sans-serif';
    ctx.fillText('Remaining Amount to be Paid', innerPadX, y);

    ctx.textAlign = 'right';
    ctx.fillStyle = UNPAID_COLOR;
    ctx.font = '600 14.5px "IBM Plex Mono", "DM Sans", monospace';
    ctx.fillText(
      formatMoney(receipt.remainingAmount, receipt.currency),
      innerPadX + contentW,
      y
    );
    y += 32;
  }

  // 9. Date of Delivery
  ctx.strokeStyle = PAPER_INNER_RULE;
  ctx.beginPath();
  ctx.moveTo(innerPadX, y);
  ctx.lineTo(innerPadX + contentW, y);
  ctx.stroke();
  y += 18;

  ctx.textAlign = 'left';
  ctx.fillStyle = INK_SECONDARY;
  ctx.font = '400 13.5px "DM Sans", sans-serif';
  ctx.fillText('Date of Delivery', innerPadX, y);

  ctx.textAlign = 'right';
  ctx.fillStyle = INK_PRIMARY;
  ctx.font = '500 14px "IBM Plex Mono", "DM Sans", monospace';
  ctx.fillText(receipt.deliveryDateDisplay, innerPadX + contentW, y);
  y += 40;

  // Footer note — larger Thank you message + Happy Ordering
  drawDecorativeDivider(ctx, innerPadX, contentW, y);
  y += 24;
  ctx.textAlign = 'center';
  ctx.fillStyle = INK_PLUM;
  ctx.font = '600 22px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('Thank you for choosing Lavenshine Blossom', width / 2, y);
  y += 30;
  ctx.fillStyle = INK_GOLD;
  ctx.font = 'italic 500 19px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('Happy Ordering', width / 2, y);

  return canvas;
}

export async function downloadReceiptAsImage(
  receipt: GeneratedReceipt,
  logoSrc: string
): Promise<void> {
  const canvas = await renderReceiptToCanvas(receipt, logoSrc);
  const dataUrl = canvas.toDataURL('image/png', 1.0);
  const fileName = `lavenshine-receipt-${sanitizeFileName(receipt.customerName)}-${receipt.issuedDateIso}.png`;

  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export async function downloadReceiptAsPdf(
  receipt: GeneratedReceipt,
  logoSrc: string
): Promise<void> {
  const canvas = await renderReceiptToCanvas(receipt, logoSrc);
  const dataUrl = canvas.toDataURL('image/png', 1.0);

  const imgWidthMm = 148;
  const imgHeightMm = (canvas.height / canvas.width) * imgWidthMm;
  const pageHeightMm = Math.max(imgHeightMm, 180);

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: [imgWidthMm, pageHeightMm],
  });

  pdf.setFillColor(250, 243, 227);
  pdf.rect(0, 0, imgWidthMm, pageHeightMm, 'F');
  pdf.addImage(dataUrl, 'PNG', 0, 0, imgWidthMm, imgHeightMm, undefined, 'FAST');

  const fileName = `lavenshine-receipt-${sanitizeFileName(receipt.customerName)}-${receipt.issuedDateIso}.pdf`;
  pdf.save(fileName);
}
