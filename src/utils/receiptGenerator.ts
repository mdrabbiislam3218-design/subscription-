import { Order } from '../types';
import { formatOrderDateTime } from './dateTime';

const STORE_NAME = 'Net Zen Bd';
const STORE_DOMAIN = 'netzenubscription.shop';
const STORE_BKASH = '01307789447';

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(' ');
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
  return lines.length > 0 ? lines : [''];
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export function buildReceiptSummaryText(order: Order): string {
  const itemsText = (order.items || [])
    .map(
      (i) =>
        `- ${i.product.name} x${i.quantity} = ৳${(
          i.product.price * i.quantity
        ).toLocaleString()}`
    )
    .join('\n');

  return [
    `=== ${STORE_NAME} — Official Payment Receipt ===`,
    `Website: ${STORE_DOMAIN}`,
    `Order ID: ${order.id}`,
    `Date: ${formatOrderDateTime(order)}`,
    `Status: ${order.status}`,
    ``,
    `Customer Name: ${order.customerName}`,
    `Customer ID: ${order.userId || 'N/A'}`,
    `Phone: ${order.customerPhone || 'N/A'}`,
    `Email: ${order.customerEmail || 'N/A'}`,
    ``,
    `Payment History:`,
    `Method: ${order.paymentMethod} (${order.paymentNumber || STORE_BKASH})`,
    `Sender Number: ${order.senderPhone || order.customerPhone || 'N/A'}`,
    `Transaction ID (TrxID): ${order.trxId || 'N/A'}`,
    ``,
    `Ordered Products:`,
    itemsText || '- Digital Product',
    ``,
    `Total Paid: ৳${order.totalAmount.toLocaleString()}`,
    `WhatsApp Support: ${STORE_BKASH}`
  ].join('\n');
}

export function downloadReceiptImage(order: Order): void {
  const items = order.items && order.items.length > 0 ? order.items : [];
  const scale = 2;
  const width = 820;

  // Measure dynamic height based on item rows
  const measureCanvas = document.createElement('canvas');
  const mCtx = measureCanvas.getContext('2d');
  let itemRowsHeight = 0;
  if (mCtx) {
    mCtx.font = '600 15px Inter, system-ui, -apple-system, sans-serif';
    for (const item of items) {
      const lines = wrapTextLines(mCtx, item.product.name, 390);
      itemRowsHeight += Math.max(46, lines.length * 20 + 24);
    }
  }
  if (itemRowsHeight === 0) itemRowsHeight = 52;

  const height = 740 + itemRowsHeight;
  const canvas = document.createElement('canvas');
  canvas.width = width * scale;
  canvas.height = height * scale;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.scale(scale, scale);

  // Page Background
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, width, height);

  // Outer Card
  drawRoundedRect(ctx, 24, 24, width - 48, height - 48, 22);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = '#e2e8f0';
  ctx.stroke();

  // Top Store Banner
  ctx.save();
  drawRoundedRect(ctx, 24, 24, width - 48, 128, 22);
  ctx.clip();
  const grad = ctx.createLinearGradient(24, 24, width - 24, 152);
  grad.addColorStop(0, '#0f172a');
  grad.addColorStop(0.6, '#1e293b');
  grad.addColorStop(1, '#1e3a8a');
  ctx.fillStyle = grad;
  ctx.fillRect(24, 24, width - 48, 128);
  ctx.restore();

  // Brand Title & Memo Label
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 28px Inter, system-ui, -apple-system, sans-serif';
  ctx.fillText(STORE_NAME, 54, 74);

  ctx.fillStyle = '#93c5fd';
  ctx.font = '600 13px Inter, system-ui, -apple-system, sans-serif';
  ctx.fillText(`${STORE_DOMAIN}  ·  Official Digital Store`, 54, 98);
  ctx.fillText(`bKash Personal & WhatsApp: ${STORE_BKASH}`, 54, 118);

  // Right Badge: CASH MEMO / RECEIPT
  drawRoundedRect(ctx, width - 234, 52, 180, 34, 10);
  ctx.fillStyle = '#f26522';
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 12px Inter, system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('OFFICIAL CASH MEMO', width - 144, 73);

  ctx.fillStyle = '#e2e8f0';
  ctx.font = '600 12px monospace';
  ctx.fillText(order.id, width - 144, 108);
  ctx.textAlign = 'left';

  // Status & Date Strip
  let y = 176;
  drawRoundedRect(ctx, 48, y, width - 96, 48, 12);
  ctx.fillStyle = '#f1f5f9';
  ctx.fill();

  ctx.fillStyle = '#475569';
  ctx.font = '600 12px Inter, system-ui, -apple-system, sans-serif';
  ctx.fillText(`Date: ${formatOrderDateTime(order)}`, 66, y + 29);

  // Status pill
  const statusColors: Record<Order['status'], { bg: string; text: string; label: string }> = {
    Completed: { bg: '#dcfce7', text: '#15803d', label: 'VERIFIED & DELIVERED' },
    Processing: { bg: '#dbeafe', text: '#1d4ed8', label: 'PROCESSING' },
    Pending: { bg: '#fef3c7', text: '#b45309', label: 'PENDING VERIFICATION' },
    Rejected: { bg: '#fee2e2', text: '#b91c1c', label: 'REJECTED' }
  };
  const st = statusColors[order.status] || statusColors.Pending;
  drawRoundedRect(ctx, width - 252, y + 10, 186, 28, 8);
  ctx.fillStyle = st.bg;
  ctx.fill();
  ctx.fillStyle = st.text;
  ctx.font = '800 11px Inter, system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(st.label, width - 159, y + 28);
  ctx.textAlign = 'left';

  // Customer Details & Payment History 2-Column Boxes
  y += 70;
  const colW = (width - 112) / 2;

  // Box 1: Customer Details
  drawRoundedRect(ctx, 48, y, colW, 148, 14);
  ctx.fillStyle = '#f8fafc';
  ctx.fill();
  ctx.lineWidth = 1;
  ctx.strokeStyle = '#e2e8f0';
  ctx.stroke();

  ctx.fillStyle = '#0f172a';
  ctx.font = '800 12px Inter, system-ui, -apple-system, sans-serif';
  ctx.fillText('CUSTOMER DETAILS', 64, y + 26);

  const custRows: Array<[string, string]> = [
    ['Name:', order.customerName || 'Customer'],
    ['User ID:', (order.userId || 'Guest').slice(0, 24)],
    ['Phone:', order.customerPhone || 'N/A'],
    ['Email:', (order.customerEmail || 'N/A').slice(0, 28)]
  ];
  let cy = y + 52;
  for (const [k, v] of custRows) {
    ctx.fillStyle = '#64748b';
    ctx.font = '600 12px Inter, system-ui, -apple-system, sans-serif';
    ctx.fillText(k, 64, cy);
    ctx.fillStyle = '#0f172a';
    ctx.font = '700 12px Inter, system-ui, -apple-system, sans-serif';
    ctx.fillText(v, 126, cy);
    cy += 22;
  }

  // Box 2: Payment History
  const rightX = 48 + colW + 16;
  drawRoundedRect(ctx, rightX, y, colW, 148, 14);
  ctx.fillStyle = '#fdf2f8';
  ctx.fill();
  ctx.lineWidth = 1;
  ctx.strokeStyle = '#fbcfe8';
  ctx.stroke();

  ctx.fillStyle = '#9d174d';
  ctx.font = '800 12px Inter, system-ui, -apple-system, sans-serif';
  ctx.fillText('PAYMENT HISTORY', rightX + 16, y + 26);

  const payRows: Array<[string, string]> = [
    ['Method:', order.paymentMethod || 'bKash Personal'],
    ['Receiver:', order.paymentNumber || STORE_BKASH],
    ['Sender:', order.senderPhone || order.customerPhone || 'N/A'],
    ['TrxID:', order.trxId || 'N/A']
  ];
  let py = y + 52;
  for (const [k, v] of payRows) {
    ctx.fillStyle = '#831843';
    ctx.font = '600 12px Inter, system-ui, -apple-system, sans-serif';
    ctx.fillText(k, rightX + 16, py);
    ctx.fillStyle = '#0f172a';
    ctx.font = '700 12px monospace';
    ctx.fillText(v, rightX + 92, py);
    py += 22;
  }

  // Items Table Header
  y += 174;
  drawRoundedRect(ctx, 48, y, width - 96, 36, 10);
  ctx.fillStyle = '#0f172a';
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.font = '700 12px Inter, system-ui, -apple-system, sans-serif';
  ctx.fillText('PRODUCT DESCRIPTION', 64, y + 22);
  ctx.textAlign = 'center';
  ctx.fillText('QTY', 520, y + 22);
  ctx.textAlign = 'right';
  ctx.fillText('UNIT PRICE', 630, y + 22);
  ctx.fillText('AMOUNT', width - 64, y + 22);
  ctx.textAlign = 'left';

  y += 44;

  // Items Rows
  if (items.length > 0) {
    for (let idx = 0; idx < items.length; idx++) {
      const item = items[idx];
      ctx.font = '600 14px Inter, system-ui, -apple-system, sans-serif';
      const lines = wrapTextLines(ctx, item.product.name, 390);
      const rowH = Math.max(46, lines.length * 20 + 24);

      if (idx % 2 === 1) {
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(48, y, width - 96, rowH);
      }

      ctx.fillStyle = '#0f172a';
      ctx.font = '700 14px Inter, system-ui, -apple-system, sans-serif';
      lines.forEach((line, lIdx) => {
        ctx.fillText(line, 64, y + 24 + lIdx * 20);
      });

      ctx.fillStyle = '#475569';
      ctx.font = '600 13px Inter, system-ui, -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(String(item.quantity), 520, y + 26);

      ctx.textAlign = 'right';
      ctx.fillText(`৳${item.product.price.toLocaleString()}`, 630, y + 26);

      ctx.fillStyle = '#0f172a';
      ctx.font = '800 14px Inter, system-ui, -apple-system, sans-serif';
      ctx.fillText(`৳${(item.product.price * item.quantity).toLocaleString()}`, width - 64, y + 26);
      ctx.textAlign = 'left';

      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(48, y + rowH);
      ctx.lineTo(width - 48, y + rowH);
      ctx.stroke();

      y += rowH;
    }
  } else {
    ctx.fillStyle = '#475569';
    ctx.font = '600 14px Inter, system-ui, -apple-system, sans-serif';
    ctx.fillText('Digital Product Order', 64, y + 28);
    y += 52;
  }

  // Total Paid Summary Box
  y += 22;
  drawRoundedRect(ctx, width - 336, y, 288, 66, 14);
  ctx.fillStyle = '#0f172a';
  ctx.fill();

  ctx.fillStyle = '#94a3b8';
  ctx.font = '700 11px Inter, system-ui, -apple-system, sans-serif';
  ctx.fillText('TOTAL AMOUNT PAID', width - 314, y + 25);

  ctx.fillStyle = '#f26522';
  ctx.font = '900 24px Inter, system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(`৳${order.totalAmount.toLocaleString()}`, width - 68, y + 48);
  ctx.textAlign = 'left';

  // Official Verification Stamp on Left
  drawRoundedRect(ctx, 48, y + 6, 230, 54, 12);
  ctx.fillStyle = '#ecfdf5';
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = '#6ee7b7';
  ctx.stroke();

  ctx.fillStyle = '#047857';
  ctx.font = '800 12px Inter, system-ui, -apple-system, sans-serif';
  ctx.fillText('NET ZEN BD · VERIFIED', 66, y + 29);
  ctx.fillStyle = '#065f46';
  ctx.font = '600 11px Inter, system-ui, -apple-system, sans-serif';
  ctx.fillText('Authentic Digital Cash Memo', 66, y + 47);

  // Footer
  y += 96;
  ctx.fillStyle = '#64748b';
  ctx.font = '500 11px Inter, system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(
    `Thank you for shopping with ${STORE_NAME} (${STORE_DOMAIN}) · 24/7 WhatsApp Support: ${STORE_BKASH}`,
    width / 2,
    y
  );

  // Trigger Download
  const dataUrl = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = `NetZenBd-Receipt-${order.id}.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
