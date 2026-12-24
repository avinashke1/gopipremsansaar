// The invoice as HTML, built at the moment of download so it carries the order's status right then.
import { brandShapes, svgText } from './logo.ts';
import { rupees } from './pricing.ts';

export type InvoiceData = {
  store: { name: string; address: string | null; gstin: string | null };
  number: string;
  placedAt: string;
  asOf: string;
  stages: string[];
  stage: number;
  payment: string;
  address: { name: string; phone: string; lines: string };
  items: { name: string; hsn: string; qty: number; price: number; gstRate: number }[];
  total: number;
  notice?: string;
};

// Names and addresses are typed by the shopper: never let them become markup.
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const LOGO = `<svg width="64" height="64" viewBox="0 0 100 100" role="img" aria-label="Gopi Prem Sansaar logo">${svgText(brandShapes())}</svg>`;

export function invoiceHtml(d: InvoiceData) {
  const goods = d.items.reduce((a, i) => a + i.price * i.qty, 0);
  // Prices include GST, so the tax is backed out of each line.
  const gst = d.items.reduce((a, i) => a + (i.price * i.qty * i.gstRate) / (100 + i.gstRate), 0);
  const rows = d.items
    .map((i) => `<tr><td>${esc(i.name)}<br><small>HSN ${esc(i.hsn)} · GST ${i.gstRate}%</small></td><td class="n">${i.qty}</td><td class="n">${rupees(i.price)}</td><td class="n">${rupees(i.price * i.qty)}</td></tr>`)
    .join('');
  const steps = d.stages
    .map((s, i) => `<li class="${i < d.stage ? 'done' : i === d.stage ? 'now' : ''}">${esc(s)}</li>`)
    .join('');
  return `<!doctype html><html><head><meta charset="utf-8"><title>Invoice ${esc(d.number)}</title><style>
  body{font-family:sans-serif;color:#1F2A3A;margin:28px;font-size:13px}h1{margin:0;color:#2E4670;font-size:22px}.head{display:flex;gap:14px;align-items:center}.head svg{-webkit-print-color-adjust:exact;print-color-adjust:exact;flex:none}
  .demo{margin:10px 0;padding:8px 10px;border:1px solid #B3261E;color:#B3261E;font-weight:bold}
  .status{margin:14px 0;padding:14px;border-radius:10px;background:#E6EDF8;border:2px solid #2E4670}
  .status b{display:block;font-size:22px;color:#2E4670}ol{padding-left:18px;columns:2;margin:10px 0 0}li{color:#8A93A5}li.done{color:#1F2A3A}li.now{color:#2E4670;font-weight:bold}
  table{width:100%;border-collapse:collapse;margin-top:14px}th,td{border-bottom:1px solid #DCE4F0;padding:7px 4px;text-align:left;vertical-align:top}.n{text-align:right;white-space:nowrap}
  small{color:#646F85}.sum td{border:0;padding:3px 4px}.grand td{font-size:16px;font-weight:bold;border-top:2px solid #2E4670}
  </style></head><body>
  <div class="head">${LOGO}<div><h1>${esc(d.store.name)}</h1>
  <small>${esc(d.store.address ?? 'Registered address not set up yet')}<br>GSTIN: ${esc(d.store.gstin ?? 'not set up yet')}</small></div></div>
  <div class="demo">${esc(d.notice ?? 'DEMO INVOICE. Not a tax invoice. No payment has been taken.')}</div>
  <p><b>Invoice for order ${esc(d.number)}</b><br>Placed ${esc(d.placedAt)}<br>Payment: ${esc(d.payment)}</p>
  <div class="status">Order status as of ${esc(d.asOf)}<b>${esc(d.stages[d.stage])}</b><ol>${steps}</ol></div>
  <p><b>Deliver to</b><br>${esc(d.address.name)} · +91 ${esc(d.address.phone)}<br>${esc(d.address.lines)}</p>
  <table><tr><th>Item</th><th class="n">Qty</th><th class="n">Price</th><th class="n">Amount</th></tr>${rows}</table>
  <table class="sum"><tr><td>Items</td><td class="n">${rupees(goods)}</td></tr>
  <tr><td>Delivery</td><td class="n">${d.total > goods ? rupees(d.total - goods) : 'Free'}</td></tr>
  <tr><td>GST included in items</td><td class="n">${rupees(Math.round(gst))}</td></tr>
  <tr class="grand"><td>Total</td><td class="n">${rupees(d.total)}</td></tr></table>
  </body></html>`;
}
