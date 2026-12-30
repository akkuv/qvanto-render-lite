'use strict';
/* Qvanto Admin — separate control center at /admin */
const API = (window.QVANTO_API_BASE != null ? window.QVANTO_API_BASE : (location.protocol === 'https:' ? location.origin : 'http://localhost:8080')).replace(/\/$/, '');
const TOKEN_KEY = 'qv_admin_token';
const REFRESH_KEY = TOKEN_KEY + '_refresh';
const USER_KEY = 'qv_admin_user';

const ICONS = {
  moon: '<path d="M20 15a9 9 0 0 1-11-11 9 9 0 1 0 11 11Z"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h6"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  store: '<path d="M3 9l1.5-5h15L21 9"/><path d="M4 9v11a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1V9"/><path d="M9 21v-7h6v7"/><path d="M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
  bag: '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><path d="M3 6h18M16 10a4 4 0 0 1-8 0"/>',
  card: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>',
  ledger: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/><path d="M8 7h8M8 11h6"/>',
  tag: '<path d="M20.59 13.41 13.42 20.58a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><circle cx="7" cy="7" r="1.5"/>',
  layout: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 21V9"/>',
  flag: '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><path d="M4 22v-7"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  refresh: '<path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M3 21v-5h5"/><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  close: '<path d="M18 6 6 18M6 6l12 12"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5M21 12H9"/>',
  external: '<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><path d="M15 3h6v6M10 14 21 3"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  alert: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5M12 15V3"/>',
  printer: '<path d="M6 9V2h12v7"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>',
  edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  chevron: '<path d="m9 18 6-6-6-6"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 16v-4M12 8h.01"/>',
  trash: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6"/>',
  copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
  wallet: '<path d="M21 12V7H5a2 2 0 0 1 0-4h14v4"/><path d="M3 5v14a2 2 0 0 0 2 2h16v-5"/><path d="M18 12a2 2 0 0 0 0 4h4v-4z"/>',
  trend: '<path d="m3 17 6-6 4 4 8-8"/><path d="M14 7h7v7"/>',
  box: '<path d="m21 8-9-5-9 5v8l9 5 9-5z"/><path d="m3 8 9 5 9-5M12 13v8"/>',
  truck: '<path d="M2 5h12v13H2zM14 9h4l4 5v4h-8"/><circle cx="6" cy="19" r="2"/><circle cx="18" cy="19" r="2"/>',
  plug: '<path d="M9 2v6M15 2v6M7 8h10v4a5 5 0 0 1-10 0zM12 17v5"/>'
};
const icon = (name, cls = '') => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ICONS.grid}</svg>`;

const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const q = s => esc(JSON.stringify(String(s ?? '')));
const money = (n, cents = false) => '₹' + (Number(n) || 0).toLocaleString('en-IN', { minimumFractionDigits: cents ? 2 : 0, maximumFractionDigits: cents ? 2 : 0 });
const num = n => Number(n || 0).toLocaleString('en-IN');
const pct = (a, b) => b ? Math.round(a / b * 100) : 0;
const dateFmt = (v, time = true) => {
  if (!v) return '—';
  const q = window.QVCharts;
  const d = (q && typeof q.parseDate === 'function') ? q.parseDate(v) : new Date(v);
  if (!d || isNaN(d.getTime())) return String(v);
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) + (time ? ' · ' + d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) : '');
};
const timeFmt = d => !d ? '' : 'Updated ' + d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
const initials = name => String(name || '?').trim().split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase() || '?';
const avatarTone = key => ['', 'green', 'blue', 'amber', 'red'][Math.abs([...String(key || '')].reduce((a, c) => a + c.charCodeAt(0), 0)) % 5];
const firstName = name => String(name || 'Admin').split(' ')[0];
const QV = window.QVCharts;

/* ---------- Panel charts ---------- */
function setChartRange(days) { const n = Number(days); if ([7, 14, 30].includes(n)) { state.chartRange = n; if (state.tab === 'recovery') { loadRecoveryOverview(n); return; } renderContent(); } }
async function loadRecoveryOverview(days) {
  const range = [7, 14, 30].includes(Number(days)) ? Number(days) : (state.chartRange || 14);
  try { state.data.recoveryOverview = await api('/api/admin/recovery/overview?range=' + range); delete state.errors.recoveryOverview; }
  catch (e) { state.errors.recoveryOverview = e.message || 'Failed to load recovery overview'; }
  renderContent();
}
function adminChartRange() { return QV.rangeToggle(state.chartRange || 14, 'setChartRange'); }
function qvChartKpi(label, value, sub = '') { return `<div class="qv-chart-kpi"><small>${esc(label)}</small><b>${value}</b>${sub ? `<span>${esc(sub)}</span>` : ''}</div>`; }

function adminSalesTrendPanel() {
  const days = state.chartRange || 14;
  const orders = arr('orders'), payments = arr('payments'), refunds = arr('refunds');
  const orderSeries = QV.sumByDay(orders, o => o.createdAt || o.date, o => Number(o.total != null ? o.total : o.grandTotal) || 0, days);
  const orderCount = QV.sumByDay(orders, o => o.createdAt || o.date, () => 1, days);
  const capturedSeries = QV.sumByDay(payments, p => p.capturedAt || p.createdAt, p => /^(CAPTURED|PARTIALLY_REFUNDED|REFUNDED)$/i.test(String(p.status || '')) ? (Number(p.amount) || 0) : 0, days);
  const refundSeries = QV.sumByDay(refunds, r => r.createdAt, r => /^SUCCEEDED$/i.test(String(r.status || '')) ? (Number(r.amount) || 0) : 0, days);
  const latest = QV.latestDayKey([orders, payments, refunds]);
  const chart = QV.lineChart({
    labels: orderSeries.buckets.labels,
    series: [
      { name: 'Order value', values: orderSeries.values, color: QV.palette[0] },
      { name: 'Captured payments', values: capturedSeries.values, color: QV.colors.green },
      { name: 'Refunds', values: refundSeries.values, color: QV.colors.red }
    ],
    height: 235,
    format: v => money(v),
    axisFormat: v => QV.compactInr(v),
    ariaLabel: 'Order value, captured payments and refunds for the last ' + days + ' days',
    emptyTitle: 'No sales activity in the last ' + days + ' days',
    emptySub: latest ? 'Most recent recorded activity: ' + latest + '. Try a wider date range.' : 'Orders, captured payments and refunds will appear here once checkout activity begins.',
    note: 'Captured payments use the gateway capture date and refunds use the refund issue date. Lines are independent indicators, not additive totals.'
  });
  return `<div class="panel qv-chart-panel" style="margin-bottom:18px"><div class="panel-head"><div><h2>Revenue &amp; payment trend</h2><p>Order value, captured payments and refunds · last ${days} days</p></div>${adminChartRange()}</div><div class="panel-body"><div class="qv-chart-kpis">${qvChartKpi('Order value', money(orderSeries.total), orderCount.total + ' order' + (orderCount.total === 1 ? '' : 's'))}${qvChartKpi('Captured', money(capturedSeries.total), 'gateway captured')}${qvChartKpi('Refunds', money(refundSeries.total), 'issued in period')}${qvChartKpi('Net captured', money(capturedSeries.total - refundSeries.total), 'captured − refunds')}</div>${chart}</div></div>`;
}

function adminStockHealthPanel() {
  const products = arr('products');
  const h = QV.stockHealth(products, { qty: p => p.stock, threshold: p => p.lowStockThreshold, value: p => p.price });
  const chart = QV.donut({
    items: [
      { label: 'Healthy', value: h.healthy, color: QV.colors.green },
      { label: 'Low stock', value: h.low, color: QV.colors.amber },
      { label: 'Out of stock', value: h.out, color: QV.colors.red }
    ],
    centerLabel: 'Products', centerValue: QV.compactNum(h.total), format: v => QV.num(v),
    ariaLabel: 'Product stock health', emptyTitle: 'No products yet', emptySub: 'Catalogue stock health will appear once products exist.'
  });
  return `<div class="panel qv-chart-panel"><div class="panel-head"><div><h2>Stock health</h2><p>Catalogue products by stock status · ${num(products.length)} product${products.length === 1 ? '' : 's'}</p></div><button class="btn ghost sm" onclick="setTab('moderation')">Catalogue</button></div><div class="panel-body"><div class="qv-chart-kpis">${qvChartKpi('Units in stock', num(h.units), 'across catalogue')}${qvChartKpi('Stock value', money(h.stockValue), 'at selling price')}${qvChartKpi('Low / out', num(h.low) + ' / ' + num(h.out), 'needs attention')}</div>${products.length ? chart : QV.empty('No products yet', 'Catalogue stock will appear once products exist.')}</div></div>`;
}

function adminInventoryCategoryPanel() {
  const products = arr('products');
  const cats = new Map();
  for (const p of products) {
    const label = p.cat || 'Uncategorised';
    cats.set(label, (cats.get(label) || 0) + Math.max(0, Number(p.stock) || 0) * (Number(p.price) || 0));
  }
  const grandTotal = [...cats.values()].reduce((a, b) => a + b, 0);
  const items = [...cats.entries()].map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value);
  return `<div class="panel qv-chart-panel"><div class="panel-head"><div><h2>Inventory value by category</h2><p>Stock on hand × selling price · ${money(grandTotal)} total</p></div></div><div class="panel-body">${QV.hBars(items, { maxItems: 8, format: v => QV.compactInr(v), tooltipFormat: v => money(v), showShare: true, total: grandTotal, emptyTitle: 'No inventory value yet', emptySub: 'Products with stock and a selling price will appear here.', note: 'Top 8 categories by stock value; share is of total catalogue stock value.' })}</div></div>`;
}

function adminWatchlistPanel() {
  const products = arr('products');
  const h = QV.stockHealth(products, { qty: p => p.stock, threshold: p => p.lowStockThreshold });
  const sorted = [...products].sort((a, b) => (Number(a.stock) || 0) - (Number(b.stock) || 0)).slice(0, 8);
  const items = sorted.map(p => ({ label: p.name || p.id || 'Product', value: Math.max(0, Number(p.stock) || 0), color: QV.stockColor(p.stock, p.lowStockThreshold) }));
  const note = h.low || h.out ? `${num(h.low)} low-stock and ${num(h.out)} out-of-stock product${(h.low + h.out) === 1 ? '' : 's'} at or below threshold.` : 'No products are at or below their low-stock threshold.';
  return `<div class="panel qv-chart-panel"><div class="panel-head"><div><h2>${h.low || h.out ? 'Low-stock watchlist' : 'Lowest stock levels'}</h2><p>Product stock units · lowest first</p></div><button class="btn ghost sm" onclick="setTab('moderation')">View catalogue</button></div><div class="panel-body">${QV.hBars(items, { maxItems: 8, format: v => num(v) + ' units', tooltipFormat: v => num(v) + ' units in stock', emptyTitle: 'No products yet', emptySub: 'Product stock levels will appear once products exist.', note })}</div></div>`;
}

function adminOrderPipelinePanel() {
  const orders = arr('orders');
  const counts = Object.entries(countBy(orders, o => String(o.status || 'CONFIRMED').replace(/_/g, ' '))).map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value);
  return `<div class="panel qv-chart-panel"><div class="panel-head"><div><h2>Order pipeline</h2><p>Distribution of orders by current status</p></div><button class="btn ghost sm" onclick="setTab('orders')">View orders</button></div><div class="panel-body">${QV.columnChart({ items: counts, height: 212, format: v => num(v), axisFormat: v => num(v), integerAxis: true, maxItems: 10, ariaLabel: 'Orders by current status', emptyTitle: 'No orders yet', emptySub: 'Order status distribution will appear once orders are placed.' })}</div></div>`;
}

function adminPaymentMixPanel() {
  const payments = arr('payments');
  const mix = Object.entries(countBy(payments, p => p.method || 'Other')).map(([label, value]) => ({ label, value }));
  return `<div class="panel qv-chart-panel"><div class="panel-head"><div><h2>Payment mix</h2><p>Transactions by payment method</p></div><button class="btn ghost sm" onclick="setTab('payments')">Payments</button></div><div class="panel-body">${QV.donut({ items: mix, centerLabel: 'Payments', centerValue: QV.compactNum(payments.length), format: v => num(v), ariaLabel: 'Payment method mix', emptyTitle: 'No payments yet', emptySub: 'Payment methods will appear here once checkout completes.' })}</div></div>`;
}

function adminReturnsPanel() {
  const returns = arr('returns'), refunds = arr('refunds'), recon = obj('recon');
  const pendingReturns = returns.filter(r => !['CLOSED', 'REJECTED', 'REFUND_ISSUED', 'REPLACED'].includes(String(r.status || '').toUpperCase())).length;
  const successRefunds = refunds.filter(r => /^SUCCEEDED$/i.test(String(r.status || '')));
  const refundedAmt = successRefunds.length ? successRefunds.reduce((a, r) => a + (Number(r.amount) || 0), 0) : (Number(recon.refundedTotal) || 0);
  const captured = Number(recon.capturedTotal) || 0;
  const refundRate = captured > 0 ? (Math.round((refundedAmt / captured) * 1000) / 10) + '%' : '—';
  const source = returns.length ? returns : refunds;
  const counts = Object.entries(countBy(source, r => String(r.status || 'UNKNOWN').replace(/_/g, ' '))).map(([label, value]) => ({ label, value }));
  const chart = counts.length
    ? QV.donut({ items: counts, centerLabel: returns.length ? 'Returns' : 'Refunds', centerValue: QV.compactNum(source.length), format: v => num(v), ariaLabel: returns.length ? 'Return requests by status' : 'Refunds by status', emptyTitle: 'No refunds or returns yet' })
    : QV.empty('No refunds or returns yet', 'Refunds issued from Payments and customer return requests will be charted here.');
  return `<div class="panel qv-chart-panel"><div class="panel-head"><div><h2>Returns &amp; refunds</h2><p>${returns.length ? 'Return requests by status' : 'Refund records by status'}</p></div><button class="btn ghost sm" onclick="setTab('finance')">Finance</button></div><div class="panel-body"><div class="qv-chart-kpis">${qvChartKpi('Refunded', money(refundedAmt), successRefunds.length + ' successful refund' + (successRefunds.length === 1 ? '' : 's'))}${qvChartKpi('Returns', num(returns.length), pendingReturns + ' awaiting action')}${qvChartKpi('Refund rate', refundRate, 'of captured total')}</div>${chart}</div></div>`;
}

function adminFinanceCharts() {
  const recon = obj('recon'), settlements = arr('settlements'), payoutReqs = arr('payoutRequests'), ledger = obj('ledger');
  const journals = Array.isArray(ledger.journals) ? ledger.journals : [];
  const moneyFlow = [
    { label: 'Captured', value: Number(recon.capturedTotal) || 0, color: QV.palette[0] },
    { label: 'Refunded', value: Number(recon.refundedTotal) || 0, color: QV.colors.red },
    { label: 'Gateway fees', value: Number(recon.gatewayFees) || 0, color: QV.colors.slate },
    { label: 'Commission revenue', value: Number(recon.commissionRevenue) || 0, color: QV.colors.green },
    { label: 'GST payable', value: Number(recon.taxPayable) || 0, color: QV.colors.blue },
    { label: 'Vendor payable', value: Number(recon.vendorPayableBalance) || 0, color: QV.colors.purple },
    { label: 'Shipping revenue', value: Number(recon.shippingRevenue) || 0, color: QV.colors.gold },
    { label: 'Discount expense', value: Number(recon.discountExpense) || 0, color: QV.colors.amber }
  ].filter(x => x.value > 0);
  const flowChart = QV.hBars(moneyFlow, { format: v => QV.compactInr(v), tooltipFormat: v => money(v), maxItems: 9, emptyTitle: 'No financial activity yet', emptySub: 'Captured payments, fees, commission and tax postings will appear here.', note: 'Reconciliation indicators — separate balances, not additive totals.' });
  const taxChart = QV.donut({
    items: [
      { label: 'CGST', value: Number(recon.cgstPayable) || 0, color: QV.colors.blue },
      { label: 'SGST', value: Number(recon.sgstPayable) || 0, color: QV.colors.purple },
      { label: 'IGST', value: Number(recon.igstPayable) || 0, color: QV.colors.green }
    ],
    centerLabel: 'GST', centerValue: QV.compactInr(Number(recon.taxPayable) || 0), format: v => money(v), ariaLabel: 'GST payable split',
    emptyTitle: 'No GST posted yet', emptySub: 'CGST, SGST and IGST balances will appear after captured orders.'
  });
  const days = state.chartRange || 14;
  const ledgerDaily = QV.sumByDay(journals, j => j.createdAt, j => (j.entries || []).reduce((a, e) => a + (Number(e.debit) || 0), 0), days);
  const ledgerItems = ledgerDaily.buckets.shortLabels.map((label, i) => ({ label, value: ledgerDaily.values[i] }));
  const ledgerChart = QV.columnChart({ items: ledgerItems, height: 212, maxItems: 30, format: v => money(v), axisFormat: v => QV.compactInr(v), ariaLabel: 'Daily ledger debit postings for the last ' + days + ' days', emptyTitle: 'No ledger postings in the last ' + days + ' days', emptySub: 'Journals from payments, refunds and settlements will appear here.' });
  const settleCounts = countBy(settlements, s => 'Settlement · ' + String(s.status || 'DRAFT').replace(/_/g, ' '));
  const payoutCounts = countBy(payoutReqs, p => 'Payout · ' + String(p.status || 'REQUESTED').replace(/_/g, ' '));
  const pipelineItems = [...Object.entries(settleCounts), ...Object.entries(payoutCounts)].map(([label, value]) => ({ label, value, color: /PAID/i.test(label) ? QV.colors.green : /REJECTED/i.test(label) ? QV.colors.red : /APPROVED/i.test(label) ? QV.colors.blue : QV.colors.amber }));
  const pipelineChart = QV.hBars(pipelineItems, { maxItems: 10, format: v => num(v), emptyTitle: 'No settlements or payout requests yet', emptySub: 'Draft settlements and vendor payout requests will be charted by status.' });
  const balances = {};
  for (const j of journals) for (const e of (j.entries || [])) {
    const code = String(e.accountCode || e.accountId || 'Account');
    balances[code] = (balances[code] || 0) + (Number(e.credit) || 0) - (Number(e.debit) || 0);
  }
  const balanceItems = Object.entries(balances).map(([code, net]) => ({ label: code.replace(/_/g, ' ') + (net >= 0 ? ' · Cr' : ' · Dr'), value: Math.abs(net), color: net >= 0 ? QV.colors.green : QV.colors.red })).filter(x => x.value > 0.004).sort((a, b) => b.value - a.value).slice(0, 8);
  const balanceChart = QV.hBars(balanceItems, { maxItems: 8, format: v => QV.compactInr(v), tooltipFormat: v => money(v, true), emptyTitle: 'No ledger balances yet', emptySub: 'Double-entry account balances will appear once journals are posted.', note: 'Net credit minus debit by account, top 8 by absolute balance. Cr = credit balance, Dr = debit balance.' });
  return `<div class="grid-2 equal" style="margin-bottom:18px">
    <div class="panel qv-chart-panel"><div class="panel-head"><div><h2>Money flow indicators</h2><p>Reconciliation balances across captured, refunds, fees, commission and tax</p></div></div><div class="panel-body">${flowChart}</div></div>
    <div class="panel qv-chart-panel"><div class="panel-head"><div><h2>GST payable split</h2><p>CGST, SGST and IGST balances posted to the ledger</p></div></div><div class="panel-body">${taxChart}</div></div>
  </div>
  <div class="grid-2" style="margin-bottom:18px">
    <div class="panel qv-chart-panel"><div class="panel-head"><div><h2>Ledger postings trend</h2><p>Daily debit value posted · last ${days} days</p></div>${adminChartRange()}</div><div class="panel-body">${ledgerChart}</div></div>
    <div class="panel qv-chart-panel"><div class="panel-head"><div><h2>Settlement &amp; payout pipeline</h2><p>Settlements and vendor payout requests by status</p></div></div><div class="panel-body">${pipelineChart}</div></div>
  </div>
  <div class="grid-2 equal" style="margin-bottom:18px">
    ${adminReturnsPanel()}
    <div class="panel qv-chart-panel"><div class="panel-head"><div><h2>Ledger account balances</h2><p>Net credit minus debit by ledger account</p></div><button class="btn ghost sm" onclick="setTab('reports')">Reports</button></div><div class="panel-body">${balanceChart}</div></div>
  </div>`;
}

function adminSalesByCategoryPanel() {
  const orders = arr('orders'), products = arr('products');
  const catById = new Map(products.map(p => [String(p.id), p.cat || 'Uncategorised']));
  const totals = new Map();
  for (const o of orders) {
    if (/^CANCELLED$/i.test(String(o.status || ''))) continue;
    for (const it of (o.items || [])) {
      const cat = it.cat || catById.get(String(it.productId)) || 'Uncategorised';
      totals.set(cat, (totals.get(cat) || 0) + (Number(it.lineTotal != null ? it.lineTotal : (Number(it.unitPrice) || 0) * (Number(it.qty) || 1)) || 0));
    }
  }
  const grandTotal = [...totals.values()].reduce((a, b) => a + b, 0);
  const items = [...totals.entries()].map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value);
  return `<div class="panel qv-chart-panel"><div class="panel-head"><div><h2>Sales by category</h2><p>Order line value by product category · excludes cancelled orders</p></div></div><div class="panel-body">${QV.hBars(items, { maxItems: 8, format: v => QV.compactInr(v), tooltipFormat: v => money(v), showShare: true, total: grandTotal, emptyTitle: 'No category sales yet', emptySub: 'Captured order line items will be grouped by product category here.', note: 'Top 8 categories by order line value.' })}</div></div>`;
}

function adminSalesByVendorPanel() {
  const orders = arr('orders'), vendors = arr('vendors');
  const nameById = new Map(vendors.map(v => [String(v.id), v.name || v.id]));
  const totals = new Map();
  for (const o of orders) {
    if (/^CANCELLED$/i.test(String(o.status || ''))) continue;
    for (const so of (o.subOrders || [])) {
      if (/^(CANCELLED|REJECTED)$/i.test(String(so.status || ''))) continue;
      const label = nameById.get(String(so.vendorId)) || so.vendorId || 'Unknown vendor';
      totals.set(label, (totals.get(label) || 0) + (Number(so.subtotal) || 0));
    }
  }
  const grandTotal = [...totals.values()].reduce((a, b) => a + b, 0);
  const items = [...totals.entries()].map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value);
  return `<div class="panel qv-chart-panel"><div class="panel-head"><div><h2>Sales by vendor</h2><p>Vendor sub-order subtotals · excludes cancelled / rejected sub-orders</p></div><button class="btn ghost sm" onclick="setTab('vendors')">Vendors</button></div><div class="panel-body">${QV.hBars(items, { maxItems: 8, format: v => QV.compactInr(v), tooltipFormat: v => money(v), showShare: true, total: grandTotal, emptyTitle: 'No vendor sales yet', emptySub: 'Vendor sub-orders will be ranked here once orders are placed.', note: 'Top 8 vendors by sub-order subtotal.' })}</div></div>`;
}

function adminReportsCharts() {
  return `${adminSalesTrendPanel()}
  <div class="grid-2 equal" style="margin-bottom:18px">${adminSalesByCategoryPanel()}${adminSalesByVendorPanel()}</div>
  <div class="grid-2 equal" style="margin-bottom:18px">${adminStockHealthPanel()}${adminInventoryCategoryPanel()}</div>`;
}

const NAV_GROUPS = [
  { label: 'Workspace', items: [{ id: 'overview', label: 'Overview', icon: 'grid' }, { id: 'reports', label: 'Reports & Exports', icon: 'file' }] },
  { label: 'Marketplace', items: [{ id: 'customers', label: 'Customers', icon: 'users' }, { id: 'vendors', label: 'Vendors & KYC', icon: 'store' }, { id: 'catalogue', label: 'Catalogue', icon: 'box' }, { id: 'moderation', label: 'Moderation', icon: 'shield' }, { id: 'orders', label: 'Orders', icon: 'bag' }] },
  { label: 'Finance', items: [{ id: 'payments', label: 'Payments', icon: 'card' }, { id: 'finance', label: 'Finance & Ledger', icon: 'ledger' }] },
  { label: 'Growth', items: [{ id: 'recovery', label: 'Recovery', icon: 'trend' }, { id: 'marketing', label: 'Marketing', icon: 'tag' }, { id: 'b2b', label: 'B2B Trade', icon: 'bag' }, { id: 'auctions', label: 'Auctions', icon: 'clock' }] },
  { label: 'System', items: [{ id: 'integrations', label: 'Integrations', icon: 'plug' }, { id: 'cms', label: 'CMS', icon: 'layout' }, { id: 'flags', label: 'Feature Flags', icon: 'flag' }, { id: 'errors', label: 'Error Tracking', icon: 'alert' }, { id: 'staff', label: 'Staff', icon: 'users' }, { id: 'security', label: 'Security', icon: 'shield' }, { id: 'audit', label: 'Audit Logs', icon: 'clock' }] }
];
const TAB_META = {
  overview: ['Overview', 'Marketplace health at a glance'],
  reports: ['Reports & Exports', 'Operational datasets and printable snapshots'],
  customers: ['Customers', 'Customer, vendor and staff accounts'],
  vendors: ['Vendors & KYC', 'Vendor verification and approval workflow'],
  moderation: ['Moderation', 'Catalogue quality and product review'],
  orders: ['Orders', 'Multi-vendor orders and fulfilment status'],
  payments: ['Payments', 'Transactions, refunds and gateway fees'],
  finance: ['Finance & Ledger', 'Double-entry ledger and reconciliation'],
  recovery: ['Recovery', 'Abandoned carts, payment recovery and customer segments'],
  marketing: ['Marketing', 'Coupons, campaigns and loyalty rewards'],
  integrations: ['Integrations', 'Dynamic payment, shipping, messaging and storage provider credentials'],
  cms: ['CMS', 'Storefront content configuration'],
  catalogue: ['Catalogue', 'Categories, brands and curated collections'],
  b2b: ['B2B Trade', 'Business accounts, tiers, RFQs, quotes and purchase orders'],
  auctions: ['Auctions', 'Auction listings, bidding and winner settlement'],
  security: ['Security', 'MFA, active sessions and account protection'],
  flags: ['Feature Flags', 'Control optional platform capabilities'],
  errors: ['Error Tracking', 'Client and server errors captured before users report them'],
  staff: ['Staff', 'Provision and govern internal Admin and Operations accounts'],
  audit: ['Audit Logs', 'Security and administrative activity trail']
};
const ENDPOINTS = {
  stats: '/api/admin/stats', users: '/api/admin/users', vendors: '/api/admin/vendors', kyc: '/api/admin/kyc',
  orders: '/api/admin/orders', products: '/api/admin/products', payments: '/api/payments',
  recon: '/api/admin/finance/reconciliation', ledger: '/api/admin/finance/ledger',
  flags: '/api/admin/feature-flags', audit: '/api/admin/audit-logs', cms: '/api/admin/cms',
  coupons: '/api/admin/marketing/coupons', campaigns: '/api/admin/marketing/campaigns', giftCards: '/api/admin/marketing/gift-cards', rewards: '/api/loyalty/rewards',
  integrations: '/api/admin/integrations',
  ops: '/api/ops/summary', alerts: '/api/inventory/alerts',
  settings: '/api/admin/settings', settlements: '/api/admin/finance/settlements',
  catalog: '/api/admin/catalog', questions: '/api/admin/moderation/questions', b2b: '/api/admin/b2b', adminAuctions: '/api/admin/auctions',
  adPrograms: '/api/admin/programs/ads', subPrograms: '/api/admin/programs/subscriptions', dropshipPrograms: '/api/admin/programs/dropship', resellers: '/api/admin/programs/resellers',
  outbox: '/api/admin/notifications/outbox', sessions: '/api/auth/sessions', mfaStatus: '/api/auth/mfa/status', modReviews: '/api/admin/moderation/reviews', payoutRequests: '/api/admin/finance/payout-requests', consentRecords: '/api/admin/consent-records', maintenance: '/api/admin/maintenance/status', commissionRules: '/api/admin/commission-rules', errors: '/api/admin/errors', staff: '/api/admin/staff',
  returns: '/api/returns', refunds: '/api/admin/finance/refunds',
  recoveryOverview: '/api/admin/recovery/overview', recoveryCarts: '/api/admin/recovery/carts?page=1&pageSize=20', recoverySegments: '/api/admin/recovery/segments', recoveryDiagnostics: '/api/admin/recovery/diagnostics',
  recoveryWorkflows: '/api/admin/recovery/workflows', recoveryTemplates: '/api/admin/recovery/templates',
  recoveryMessages: '/api/admin/recovery/messages?page=1&pageSize=25',
  recoveryAttribution: '/api/admin/recovery/attribution?range=14',
  recoverySettings: '/api/admin/recovery/settings', recoveryRetention: '/api/admin/recovery/retention'
};

const state = {
  token: localStorage.getItem(TOKEN_KEY) || '',
  user: (() => { try { return JSON.parse(localStorage.getItem(USER_KEY) || 'null'); } catch (e) { return null; } })(),
  tab: 'overview', data: {}, errors: {}, loading: false, refreshing: false, lastUpdated: null,
  chartRange: 14, marketingTab: 'coupons', recoveryTab: 'overview', recoveryCartStatus: 'All', recoveryCartSegment: 'All', recoveryCartSearch: '', recoveryCartPage: 1, recoverySegment: null, recoverySegmentCustomers: null,
  recoveryMessageStatus: 'All', recoveryMessageChannel: 'All', recoveryMessageSearch: '', recoveryMessagePage: 1, recoveryAttributionRange: 14, recoveryRetentionPreview: null, expandedJournals: new Set(),
  filters: {
    customers: { q: '', role: 'All', status: 'All', page: 1 },
    vendors: { q: '', status: 'All', page: 1 },
    moderation: { q: '', cat: 'All', status: 'All', page: 1 },
    orders: { q: '', status: 'All', page: 1 },
    payments: { q: '', status: 'All', method: 'All', page: 1 },
    finance: { q: '', type: 'All', page: 1 },
    audit: { q: '', action: 'All', page: 1 },
    flags: { q: '' },
    errors: { q: '' },
    staff: { q: '', role: 'All' }
  }
};

/* ---------- Utilities ---------- */
const arr = key => Array.isArray(state.data[key]) ? state.data[key] : [];
const obj = key => (state.data[key] && typeof state.data[key] === 'object' && !Array.isArray(state.data[key])) ? state.data[key] : {};
const isAdminRole = role => ['admin', 'super_admin'].includes(String(role || '').toLowerCase());
const matches = (row, fields, query) => { if (!query) return true; const s = query.toLowerCase(); return fields.some(f => String(row[f] ?? '').toLowerCase().includes(s)); };
const countBy = (rows, fn) => rows.reduce((m, r) => { const k = fn(r) || 'Unknown'; m[k] = (m[k] || 0) + 1; return m; }, {});
const uniqueBy = (rows, fn) => [...new Set(rows.map(fn).filter(v => v != null && v !== ''))];
const badgeClass = status => {
  const s = String(status || '').toLowerCase().replace(/_/g, ' ');
  if (/\b(partially|partial)\b/.test(s)) return 'warn';
  if (/\b(failed|rejected|cancelled|canceled|suspended|disputed|locked|refunded|returned|expired|exhausted|off|disabled|blocked|exception|rto|inactive|unpaid|invalid|declined|overdue|revoked|denied|deactivated)\b/.test(s)) return 'danger';
  if (/\b(pending|processing|assigned|waiting|initiated|review|draft|scheduled|past due|on hold|open|quoted|requested|low|unassigned|in progress)\b/.test(s)) return 'warn';
  if (/\b(active|approved|paid|success|successful|delivered|captured|settled|confirmed|verified|connected|enabled|completed|complete|resolved|acknowledged|shipped|dispatched|redeemed|valid)\b/.test(s)) return 'success';
  if (/\b(live|info|high|urgent|new)\b/.test(s)) return 'info';
  return '';
};
const badgeLabel = status => {
  const raw = String(status ?? '—').replace(/_/g, ' ').trim();
  if (/^(kyc|gst|rto|cod|upi)$/i.test(raw)) return raw.toUpperCase();
  return raw;
};
const badge = status => `<span class="badge ${badgeClass(status)}">${esc(badgeLabel(status))}</span>`;

function toast(message, type = 'success', opts = {}) {
  const root = $('toastRoot'); if (!root) return;
  const el = document.createElement('div');
  el.className = 'toast-item ' + (type === 'error' ? 'error' : type === 'info' ? 'info' : 'success');
  el.setAttribute('role', type === 'error' ? 'alert' : 'status');
  el.innerHTML = icon(type === 'error' ? 'alert' : 'check') + '<span class="toast-msg">' + esc(message) + '</span>' + (opts.actionLabel ? '<button type="button" class="toast-action">' + esc(opts.actionLabel) + '</button>' : '') + '<button type="button" class="toast-close" aria-label="Dismiss notification">×</button>';
  const remove = () => { clearTimeout(timer); el.remove(); };
  el.querySelector('.toast-close').onclick = remove;
  if (opts.actionLabel) { el.querySelector('.toast-action').onclick = () => { remove(); try { if (opts.onAction) opts.onAction(); } catch (e) {} }; }
  root.appendChild(el);
  const timer = setTimeout(remove, opts.duration || (type === 'error' ? 5200 : opts.actionLabel ? 7000 : 3600));
}

function openModal(opts) {
  const { title, subtitle = '', body = '', footer = '', wide = false, drawer = false } = opts;
  const root = $('modalRoot');
  if (drawer) {
    root.innerHTML = `<div class="drawer-backdrop" onclick="if(event.target===this)closeModal()"><div class="drawer-panel" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="modal-head"><div><h2>${esc(title)}</h2>${subtitle ? `<p>${esc(subtitle)}</p>` : ''}</div><button class="modal-close" onclick="closeModal()" aria-label="Close panel">×</button></div><div class="modal-body">${body}</div>${footer ? `<div class="modal-foot">${footer}</div>` : ''}</div></div>`;
  } else {
    root.innerHTML = `<div class="modal-backdrop" onclick="if(event.target===this)closeModal()"><div class="modal-panel ${wide ? 'wide' : ''}" role="dialog" aria-modal="true" aria-labelledby="modalTitle"><div class="modal-head"><div><h2 id="modalTitle">${esc(title)}</h2>${subtitle ? `<p>${esc(subtitle)}</p>` : ''}</div><button class="modal-close" onclick="closeModal()" aria-label="Close dialog">×</button></div><div class="modal-body">${body}</div>${footer ? `<div class="modal-foot">${footer}</div>` : ''}</div></div>`;
  }
  document.body.classList.add('modal-open');
  const f = root.querySelector('input:not([type=hidden]),select,textarea,button'); if (f) setTimeout(() => f.focus(), 50);
}
function closeModal() { const r = $('modalRoot'); if (r) r.innerHTML = ''; document.body.classList.remove('modal-open'); }
function formError(id, msg) { const e = $(id); if (e) e.textContent = msg || ''; }

function emptyBox(title, text, iconName = 'box', action = '') {
  return `<div class="empty"><div class="empty-icon">${icon(iconName)}</div><h3>${esc(title)}</h3><p>${esc(text)}</p>${action}</div>`;
}
function errorBox(title, text, retry = 'refreshData()') {
  return `<div class="error-box"><div class="empty-icon">${icon('alert')}</div><h3>${esc(title)}</h3><p>${esc(text)}</p><button class="btn ghost sm" onclick="${retry}">${icon('refresh')} Retry</button></div>`;
}
function partialErrors(keys) {
  const failed = keys.filter(k => state.errors[k]);
  if (!failed.length) return '';
  return `<div class="inline-error" role="alert"><span>Some data could not load — ${failed.map(k => esc(k + ': ' + state.errors[k])).join(' · ')}</span><button class="btn ghost sm" onclick="refreshData()">Retry</button></div>`;
}
function pageHead(title, sub, actions = '') { return `<div class="page-head"><div><h1>${esc(title)}</h1><p>${esc(sub)}</p></div><div class="page-actions">${actions}</div></div>`; }
function kpi({ label, value, foot = '', iconName = 'grid', tone = '' }) {
  return `<div class="kpi"><span class="kpi-icon ${tone}">${icon(iconName)}</span><div style="min-width:0"><div class="kpi-label">${esc(label)}</div><div class="kpi-value">${value}</div>${foot ? `<div class="kpi-foot">${foot}</div>` : ''}</div></div>`;
}
function metric(label, value) { return `<div class="metric"><small>${esc(label)}</small><b>${value}</b></div>`; }
function barList(items, color = '') {
  if (!items.length) return '<p class="muted" style="font-size:12px">No data available yet.</p>';
  const max = Math.max(...items.map(i => Number(i.value) || 0), 1);
  return items.map(i => `<div class="bar-row"><span class="bar-label" title="${esc(i.label)}">${esc(i.label)}</span><div class="bar-track"><div class="bar-fill" style="width:${Math.max(2, (Number(i.value) || 0) / max * 100)}%${color ? ';background:' + color : ''}"></div></div><span class="bar-value">${num(i.value)}</span></div>`).join('');
}
const PALETTE = ['#b78c62', '#3a7858', '#2f6096', '#9a671d', '#b54646', '#6f6c66', '#87613e', '#5d7b6f'];
function donutChart(items, centerLabel = 'Total') {
  const total = items.reduce((a, i) => a + (Number(i.value) || 0), 0);
  if (!total) return '<p class="muted" style="font-size:12px">No data yet.</p>';
  let pos = 0; const stops = items.map((i, idx) => { const start = pos; const end = pos + (Number(i.value) || 0) / total * 100; pos = end; return `${PALETTE[idx % PALETTE.length]} ${start}% ${end}%`; }).join(',');
  const legend = items.map((i, idx) => `<div class="legend-row"><span class="legend-label"><span class="legend-dot" style="background:${PALETTE[idx % PALETTE.length]}"></span>${esc(i.label)}</span><span class="legend-value">${num(i.value)}</span></div>`).join('');
  return `<div class="donut-wrap"><div class="donut" style="background:conic-gradient(${stops})" role="img" aria-label="${esc(centerLabel)} breakdown"><div class="donut-hole"><div><b>${num(total)}</b><small>${esc(centerLabel)}</small></div></div></div><div class="legend">${legend}</div></div>`;
}
function pager(key, page, pages, total) {
  if (pages <= 1) return total ? `<span class="result-count">${total} total</span>` : '';
  let html = `<div class="pagination"><button class="page-btn" ${page <= 1 ? 'disabled' : ''} onclick="setPage(${q(key)},${page - 1})" aria-label="Previous page">‹</button>`;
  const nums = []; for (let i = 1; i <= pages; i++) if (i === 1 || i === pages || Math.abs(i - page) <= 1) nums.push(i); else if (nums[nums.length - 1] !== '…') nums.push('…');
  nums.forEach(n => { html += n === '…' ? '<span class="muted" style="font-size:11px">…</span>' : `<button class="page-btn ${n === page ? 'active' : ''}" onclick="setPage(${q(key)},${n})" ${n === page ? 'aria-current="page"' : ''}>${n}</button>`; });
  html += `<button class="page-btn" ${page >= pages ? 'disabled' : ''} onclick="setPage(${q(key)},${page + 1})" aria-label="Next page">›</button><span class="result-count" style="margin-left:6px">Page ${page} of ${pages} · ${total} total</span></div>`;
  return html;
}
function slicePage(rows, key, size) {
  const f = state.filters[key]; const pages = Math.max(1, Math.ceil(rows.length / size)); const page = Math.min(Math.max(1, f.page || 1), pages); f.page = page;
  return { rows: rows.slice((page - 1) * size, page * size), page, pages, total: rows.length };
}
function setPage(key, n) { state.filters[key].page = n; renderContent(); }
function applyFilter(section) { state.filters[section].page = 1; renderContent(); }
function setFilterValue(section, field, value) { state.filters[section][field] = value; }
function refreshData() { loadAllData(false, true); }

/* ---------- API & auth ---------- */
let refreshInFlight = null;
function refreshAccessToken() {
  if (refreshInFlight) return refreshInFlight;
  const rt = localStorage.getItem(REFRESH_KEY) || ''; // legacy fallback; primary refresh token is the HttpOnly cookie
  if (!state.token) return Promise.resolve(false);
  refreshInFlight = (async () => {
    try {
      const ctrl = new AbortController(); const timer = setTimeout(() => ctrl.abort(), 10000);
      const res = await fetch(API + '/api/auth/refresh', { method: 'POST', credentials: 'include', signal: ctrl.signal, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(rt ? { refreshToken: rt } : {}) });
      clearTimeout(timer);
      if (!res.ok) return false;
      const d = await res.json();
      if (!d || !d.token) return false;
      state.token = d.token;
      localStorage.setItem(TOKEN_KEY, d.token);
      localStorage.removeItem(REFRESH_KEY);
      return true;
    } catch (e) { return false; }
    finally { refreshInFlight = null; }
  })();
  return refreshInFlight;
}
async function api(path, opts = {}) {
  const { timeout = 20000, ...fetchOpts } = opts;
  let res, text, data;
  for (let attempt = 0; attempt < 2; attempt++) {
    const headers = { 'Content-Type': 'application/json', ...(fetchOpts.headers || {}) };
    if (state.token) headers.Authorization = 'Bearer ' + state.token;
    const ctrl = new AbortController(); const timer = setTimeout(() => ctrl.abort(), timeout);
    try { res = await fetch(API + path, { method: fetchOpts.method || 'GET', headers, credentials: 'include', signal: ctrl.signal, body: fetchOpts.body ? (typeof fetchOpts.body === 'string' ? fetchOpts.body : JSON.stringify(fetchOpts.body)) : undefined }); }
    catch (e) { clearTimeout(timer); const err = new Error(e && e.name === 'AbortError' ? 'Request timed out. Please retry.' : 'Cannot reach the Qvanto API. Check that the backend is running.'); err.status = 0; throw err; }
    clearTimeout(timer);
    text = await res.text(); data = null; try { data = text ? JSON.parse(text) : null; } catch (e) { data = text; }
    if (res.ok) return data;
    if (res.status === 401 && attempt === 0 && !opts.noAuthRedirect && !['/api/auth/login', '/api/auth/refresh', '/api/auth/logout', '/api/auth/register'].includes(path)) {
      if (await refreshAccessToken()) continue;
    }
    break;
  }
  const raw = data && typeof data === 'object' ? (data.message || data.error) : data;
  const err = new Error(typeof raw === 'string' && raw ? raw : 'Request failed (' + res.status + ')'); err.status = res.status; err.data = data;
  if (res.status === 401 && !opts.noAuthRedirect) handleSessionExpired();
  throw err;
}
function handleSessionExpired() {
  if (!state.token) return;
  state.token = ''; state.user = null; state.data = {}; state.errors = {}; state.loading = false; state.refreshing = false;
  localStorage.removeItem(TOKEN_KEY); localStorage.removeItem(USER_KEY); localStorage.removeItem(REFRESH_KEY);
  showLogin('Your session has expired. Please sign in again.');
}
function showLogin(message = '') {
  $('appView').hidden = true; $('loginView').hidden = false; const err = $('loginError'); if (err) err.textContent = message || '';
  document.title = 'Sign in · Qvanto Admin'; closeModal();
  const email = $('adminEmail'); if (email) setTimeout(() => email.focus(), 60);
}
function showApp() {
  $('loginView').hidden = true; $('appView').hidden = false; document.title = (TAB_META[state.tab]?.[0] || 'Overview') + ' · Qvanto Admin';
  renderSidebar(); renderTopbar(); renderContent();
}
function adminPathFor(tab) { return (!tab || tab === 'overview') ? '/admin/' : '/admin/' + tab; }
function migrateLegacyHash() { const raw = (location.hash || '').replace(/^#\/?/, ''); if (!raw) return false; const qi = raw.indexOf('?'); const tab = decodeURIComponent(qi >= 0 ? raw.slice(0, qi) : raw); if (!TAB_META[tab]) return false; history.replaceState(null, '', adminPathFor(tab) + (qi >= 0 ? raw.slice(qi) : '')); return true; }
function parsePathTab() { const parts = (location.pathname || '/').replace(/^\/+|\/+$/g, '').split('/').filter(Boolean); const seg = parts[1] ? decodeURIComponent(parts[1]) : ''; if (TAB_META[seg]) state.tab = seg; else if (!TAB_META[state.tab]) state.tab = 'overview'; if (seg && !TAB_META[seg]) history.replaceState(null, '', adminPathFor(state.tab)); return state.tab; }
function parseHashTab() { return parsePathTab(); }
async function submitLogin(e) {
  e.preventDefault();
  const email = $('adminEmail').value.trim(), password = $('adminPassword').value; const btn = $('loginBtn'); const errEl = $('loginError');
  errEl.textContent = ''; errEl.setAttribute('role', 'alert'); const emEl = $('adminEmail'), pwEl = $('adminPassword'); [emEl, pwEl].forEach(i => i && i.removeAttribute('aria-invalid'));
  if (!email || !password) { errEl.textContent = 'Enter your email and password.'; const bad = !email ? emEl : pwEl; if (bad) { bad.setAttribute('aria-invalid', 'true'); bad.focus(); } return; }
  btn.disabled = true; btn.textContent = 'Signing in…';
  try {
    const d = await api('/api/auth/login', { method: 'POST', body: { email, password }, noAuthRedirect: true });
    if (!d || !d.token || !d.user) throw new Error('Unexpected login response');
    if (!isAdminRole(d.user.role)) { await api('/api/auth/logout', { method: 'POST', headers: { Authorization: 'Bearer ' + d.token } }).catch(() => {}); throw new Error('Administrator access required for this panel.'); }
    state.token = d.token; state.user = d.user; localStorage.setItem(TOKEN_KEY, d.token); localStorage.setItem(USER_KEY, JSON.stringify(d.user)); localStorage.removeItem(REFRESH_KEY);
    $('adminPassword').value = ''; parsePathTab(); state.loading = true; showApp(); await loadAllData(true, false);
  } catch (err) { errEl.textContent = err.message || 'Sign in failed.'; errEl.setAttribute('role', 'alert'); const pwEl = $('adminPassword'); if (pwEl) { pwEl.setAttribute('aria-invalid', 'true'); pwEl.focus(); } }
  finally { btn.disabled = false; btn.textContent = 'Sign in to Admin'; }
}
async function logout() {
  try { await api('/api/auth/logout', { method: 'POST', body: { refreshToken: localStorage.getItem(REFRESH_KEY) || '' }, noAuthRedirect: true }); } catch (e) {}
  state.token = ''; state.user = null; state.data = {}; state.errors = {}; state.loading = false;
  localStorage.removeItem(TOKEN_KEY); localStorage.removeItem(USER_KEY);
  closeMobileNav(); showLogin('You have been signed out safely.');
}

/* ---------- Data loading ---------- */
async function loadAllData(initial = false, notify = true) {
  if (initial) { state.loading = true; state.errors = {}; renderContent(); }
  else { state.refreshing = true; renderTopbar(); }
  const entries = Object.entries(ENDPOINTS).map(([key, path]) => [key, key === 'recoveryOverview' ? path + '?range=' + (state.chartRange || 14) : path]);
  const results = await Promise.all(entries.map(async ([key, path]) => { try { return [key, true, await api(path)]; } catch (e) { return [key, false, e.message || 'Failed']; } }));
  if (!state.token) return;
  state.errors = {};
  for (const [key, ok, val] of results) { if (ok) state.data[key] = val; else state.errors[key] = val; }
  state.loading = false; state.refreshing = false; state.lastUpdated = new Date();
  renderSidebar(); renderTopbar(); renderContent();
  if (notify && !initial) toast('Dashboard data refreshed');
}
async function refreshAfterMutation(message) {
  if (message) toast(message);
  await loadAllData(false, false);
}

/* ---------- Shell rendering ---------- */
function closeMobileNav() { $('appView').classList.remove('sidebar-open'); }
function openMobileNav() { $('appView').classList.add('sidebar-open'); }
function setTab(tab) {
  if (!TAB_META[tab]) return;
  state.tab = tab; const adminTarget = adminPathFor(tab); if (location.pathname !== adminTarget) history.pushState(null, '', adminTarget);
  closeMobileNav(); closeModal(); document.title = TAB_META[tab][0] + ' · Qvanto Admin';
  renderSidebar(); renderTopbar(); renderContent(); window.scrollTo(0, 0);
  if (tab === 'recovery') {
    const ov = obj('recoveryOverview');
    if (!ov.rangeDays || Number(ov.rangeDays) !== Number(state.chartRange || 14)) loadRecoveryOverview(state.chartRange || 14);
  }
}
function renderSidebar() {
  const pendingKyc = (arr('kyc').length ? arr('kyc') : arr('vendors')).filter(v => String(v.kycStatus || 'PENDING').toUpperCase() === 'PENDING').length;
  const pendingMod = arr('products').filter(p => String(p.status || '').toUpperCase() === 'PENDING_APPROVAL').length;
  const counts = { orders: arr('orders').length, vendors: pendingKyc || '', moderation: pendingMod || '', customers: arr('users').length, payments: arr('payments').length, errors: arr('errors').filter(e => !e.resolved).length || '' };
  const user = state.user || { name: 'Admin', role: 'admin' };
  $('sidebar').innerHTML = `<div class="sidebar-head"><button class="sidebar-logo" onclick="setTab('overview')">QVANTO<span>.</span></button><span class="sidebar-tag">Admin</span></div>
    <div class="sidebar-nav">${NAV_GROUPS.map(g => `<div class="nav-group"><div class="nav-label">${esc(g.label)}</div>${g.items.map(it => { const c = counts[it.id]; return `<button class="nav-item ${state.tab === it.id ? 'active' : ''}" onclick="setTab(${q(it.id)})" ${state.tab === it.id ? 'aria-current="page"' : ''}>${icon(it.icon)}<span>${esc(it.label)}</span>${c !== '' && c !== undefined && c !== null && Number(c) > 0 ? `<span class="nav-count">${num(c)}</span>` : ''}</button>`; }).join('')}</div>`).join('')}</div>
    <div class="sidebar-foot"><div class="operator"><span class="operator-avatar">${esc(initials(user.name))}</span><div style="min-width:0"><div class="operator-name">${esc(user.name || 'Admin')}</div><div class="operator-role">${esc(user.role || 'admin')}</div></div></div><button class="sidebar-logout" onclick="logout()">${icon('logout')} Sign out</button></div>`;
}
function renderTopbar() {
  const meta = TAB_META[state.tab] || TAB_META.overview; const user = state.user || { name: 'Admin' };
  $('topbar').innerHTML = `<button class="menu-toggle" onclick="openMobileNav()" aria-label="Open navigation">${icon('menu')}</button>
    <div class="breadcrumb"><span>Admin</span>${icon('chevron')}<strong>${esc(meta[0])}</strong></div><div class="topbar-spacer"></div>
    <div class="topbar-actions"><button class="btn ghost sm theme-toggle" data-theme-toggle onclick="toggleTheme()" aria-label="Toggle dark mode">${icon('moon')} <span class="theme-label">Dark</span></button><span class="updated-at">${state.lastUpdated ? timeFmt(state.lastUpdated) : 'Loading…'}</span>
    <button class="btn ghost sm ${state.refreshing ? 'spinning' : ''}" onclick="refreshData()" aria-label="Refresh dashboard" ${state.refreshing ? 'disabled' : ''}>${icon('refresh')} <span>Refresh</span></button>
    <a class="btn ghost sm" href="/" target="_blank" rel="noopener" aria-label="Open storefront">${icon('external')} <span>Storefront</span></a>
    <div class="user-chip"><span class="operator-avatar">${esc(initials(user.name))}</span><span class="user-chip-name">${esc(user.name || 'Admin')}</span></div></div>`;
}
function skeletonContent() {
  return `<div class="page-head"><div><div class="skeleton line" style="width:220px;height:30px"></div><div class="skeleton line" style="width:320px"></div></div></div><div class="kpi-grid">${Array(4).fill('<div class="skeleton kpi"></div>').join('')}</div><div class="grid-2"><div class="skeleton panel"></div><div class="skeleton panel"></div></div>`;
}
function renderContent() {
  if (state.loading && !state.data.stats) { $('content').innerHTML = skeletonContent(); return; }
  const map = { overview: renderOverview, reports: renderReports, customers: renderCustomers, vendors: renderVendors, catalogue: renderCatalogue, moderation: renderModeration, orders: renderOrders, payments: renderPayments, finance: renderFinance, recovery: renderRecovery, marketing: renderMarketing, b2b: renderB2B, auctions: renderAuctions, integrations: renderIntegrations, cms: renderCms, flags: renderFlags, errors: renderErrors, staff: renderStaff, security: renderSecurity, audit: renderAudit };
  const el = $('content'); el.innerHTML = (map[state.tab] || renderOverview)(); el.classList.remove('page-enter'); if (el.offsetWidth) el.classList.add('page-enter');
}

/* ---------- Overview ---------- */
function renderOverview() {
  const stats = obj('stats'); const recon = obj('recon'); const ops = obj('ops');
  if (state.errors.stats && !state.data.stats) return pageHead('Overview', 'Marketplace health at a glance') + errorBox('Could not load marketplace stats', state.errors.stats);
  const users = arr('users'), vendors = arr('vendors'), products = arr('products'), orders = arr('orders'), payments = arr('payments'), audit = arr('audit'), kyc = arr('kyc'), alerts = arr('alerts'), integrations = arr('integrations');
  const pendingKyc = (kyc.length ? kyc : vendors).filter(v => String(v.kycStatus || 'PENDING').toUpperCase() === 'PENDING').length;
  const pendingMod = products.filter(p => String(p.status || '').toUpperCase() === 'PENDING_APPROVAL').length;
  const openOrders = orders.filter(o => !/delivered|cancelled|fulfilled|refunded/i.test(o.status || '')).length;
  const recentOrders = [...orders].slice(-5).reverse(); const recentAudit = [...audit].slice(-5).reverse();
  const categoryCount = uniqueBy(products, p => p.cat).length;
  return pageHead('Overview', `Welcome back, ${firstName(state.user?.name)}. Here is what is happening across Qvanto.`, `<button class="btn primary" onclick="refreshData()">${icon('refresh')} Refresh data</button>`) +
    partialErrors(['stats', 'orders', 'products', 'payments', 'recon', 'audit', 'integrations', 'returns', 'refunds']) +
    `<div class="kpi-grid">
      ${kpi({ label: 'Total users', value: num(stats.users ?? users.length), foot: `${users.filter(u => String(u.role || 'customer').toLowerCase() === 'customer').length} customers · ${users.filter(u => String(u.role || 'customer').toLowerCase() !== 'customer').length} team`, iconName: 'users', tone: 'blue' })}
      ${kpi({ label: 'Vendors', value: num(stats.vendors ?? vendors.length), foot: `<b>${pendingKyc}</b> awaiting KYC review`, iconName: 'store', tone: '' })}
      ${kpi({ label: 'Products', value: num(stats.products ?? products.length), foot: `${categoryCount} categories · <b>${pendingMod}</b> pending approval`, iconName: 'box', tone: 'green' })}
      ${kpi({ label: 'Orders', value: num(stats.orders ?? orders.length), foot: `<b>${openOrders}</b> open · ${money(stats.revenue || 0)} recorded value`, iconName: 'bag', tone: 'amber' })}
    </div>
    <div class="panel" style="margin-bottom:18px"><div class="panel-head"><div><h2>Financial pulse</h2><p>Live payment and ledger indicators</p></div>${badge(recon.ledgerBalanced === true ? 'Ledger balanced' : recon.ledgerBalanced === false ? 'Ledger needs review' : 'Awaiting reconciliation')}</div><div class="panel-body"><div class="metric-strip" style="margin-bottom:0">${metric('Captured', money(recon.capturedTotal || 0))}${metric('Refunded', money(recon.refundedTotal || 0))}${metric('Gateway fees', money(recon.gatewayFees || 0))}${metric('Ledger journals', num(recon.journals || 0))}</div></div></div>
    ${adminSalesTrendPanel()}
    <div class="grid-2 equal" style="margin-bottom:18px">${adminStockHealthPanel()}${adminInventoryCategoryPanel()}</div>
    <div class="grid-2 equal" style="margin-bottom:18px">${adminOrderPipelinePanel()}${adminPaymentMixPanel()}</div>
    <div class="grid-2 equal" style="margin-bottom:18px">${adminReturnsPanel()}${adminWatchlistPanel()}</div>
    <div class="panel" style="margin-bottom:18px"><div class="panel-head"><div><h2>Platform setup &amp; integrations</h2><p>Configuration status — what is ready locally and what still needs provider credentials</p></div><div class="table-actions"><button class="btn ghost sm" onclick="setTab('cms')">${icon('layout')} Storefront CMS</button><button class="btn primary sm" onclick="setTab('integrations')">${icon('plug')} Manage integrations</button></div></div><div class="panel-body">${integrations.length ? `<div class="metric-strip" style="margin-bottom:12px">${metric('Configured', num(integrations.filter(x => x.configured).length) + ' / ' + num(integrations.length))}${metric('Live / sandbox', num(integrations.filter(x => ['LIVE','SANDBOX'].includes(String(x.mode || '').toUpperCase())).length))}${metric('Demo mode', num(integrations.filter(x => String(x.mode || '').toUpperCase() === 'DEMO').length))}${metric('Needs credentials', num(integrations.filter(x => !x.configured).length))}</div><div style="display:flex;gap:8px;flex-wrap:wrap">${integrations.map(x => `<button class="btn ghost sm" onclick="setTab('integrations')" title="${esc(x.provider || '')}">${badge(x.configured ? (String(x.mode || '').toUpperCase() === 'LIVE' ? 'LIVE' : String(x.mode || 'DEMO').toUpperCase()) : 'NOT CONFIGURED')} ${esc(x.label || x.name || x.key)}</button>`).join('')}</div>` : '<p class="muted" style="font-size:12px">Integrations status unavailable. Open Integrations to review provider configuration.</p>'}</div></div>
    <div class="grid-2" style="margin-bottom:18px">
      <div class="panel"><div class="panel-head"><div><h2>Recent orders</h2><p>Latest multi-vendor orders</p></div><button class="btn ghost sm" onclick="setTab('orders')">View all</button></div><div class="panel-body flush"><div class="table-wrap"><table class="data compact"><thead><tr><th>Order</th><th>Customer</th><th>Total</th><th>Status</th></tr></thead><tbody>${recentOrders.length ? recentOrders.map(o => `<tr><td><div class="cell-main mono">${esc(o.id)}</div><div class="cell-sub">${esc(dateFmt(o.createdAt || o.date))}</div></td><td><span class="compact-email" title="${esc(o.customer || '—')}">${esc(o.customer || '—')}</span></td><td class="num">${money(o.total || o.grandTotal || 0)}</td><td>${badge(o.status)}</td></tr>`).join('') : '<tr><td colspan="4">' + emptyBox('No orders yet', 'New marketplace orders will appear here.') + '</td></tr>'}</tbody></table></div></div></div>
      <div class="stack">
        <div class="panel"><div class="panel-head"><div><h2>Needs attention</h2><p>Operational items to review</p></div></div><div class="panel-body"><div class="attention-list">
          <button class="attention-item" style="text-align:left" onclick="setTab('vendors')"><span class="attention-icon">${icon('store')}</span><span class="attention-body"><span class="attention-title" style="display:block">${pendingKyc} vendor${pendingKyc === 1 ? '' : 's'} pending KYC</span><span class="attention-desc">Review documents and approve or reject</span></span>${icon('chevron')}</button>
          <button class="attention-item" style="text-align:left" onclick="setTab('moderation')"><span class="attention-icon info">${icon('shield')}</span><span class="attention-body"><span class="attention-title" style="display:block">${pendingMod} product${pendingMod === 1 ? '' : 's'} pending approval</span><span class="attention-desc">Moderate the marketplace catalogue</span></span>${icon('chevron')}</button>
          <button class="attention-item" style="text-align:left" onclick="setTab('orders')"><span class="attention-icon ${openOrders ? 'danger' : 'success'}">${icon('bag')}</span><span class="attention-body"><span class="attention-title" style="display:block">${openOrders} open order${openOrders === 1 ? '' : 's'}</span><span class="attention-desc">Confirm, pack, dispatch or deliver orders</span></span>${icon('chevron')}</button>
          <div class="attention-item"><span class="attention-icon ${alerts.length ? 'danger' : 'success'}">${icon('alert')}</span><span class="attention-body"><span class="attention-title" style="display:block">${alerts.length} low-stock alert${alerts.length === 1 ? '' : 's'}</span><span class="attention-desc">${ops.inventoryItems != null ? num(ops.inventoryItems) + ' inventory SKUs tracked' : 'Inventory monitoring'}</span></span></div>
        </div></div></div>
        <div class="panel"><div class="panel-head"><div><h2>Recent activity</h2><p>Latest administrative events</p></div><button class="btn ghost sm" onclick="setTab('audit')">Audit log</button></div><div class="panel-body">${recentAudit.length ? recentAudit.map(a => `<div class="feature-row" style="display:flex;justify-content:space-between;gap:10px;padding:9px 0;border-bottom:1px solid var(--line-2)"><div style="min-width:0"><div style="font-size:12px;font-weight:600">${esc(a.action || 'Event')}</div><div class="cell-sub">${esc(a.detail || '')} · ${esc(a.actor || 'system')}</div></div><span class="cell-sub" style="white-space:nowrap">${esc(dateFmt(a.at))}</span></div>`).join('') : '<p class="muted" style="font-size:12px">No audit events yet.</p>'}</div></div>
      </div>
    </div>`;
}

/* ---------- Customers ---------- */
function customerOrderTotals(u) {
  const email = u.email || '';
  const orders = arr('orders').filter(o => (o.customer || o.userId) === email);
  let spent = 0;
  for (const o of orders) if (!/^CANCELLED$/i.test(String(o.status || ''))) spent += Number(o.total != null ? o.total : o.grandTotal) || 0;
  return { orderCount: u.orderCount != null ? Number(u.orderCount) : orders.length, totalSpent: u.totalSpent != null ? Number(u.totalSpent) : spent };
}
function resetCustomerFilters() { state.filters.customers.q = ''; state.filters.customers.role = 'All'; state.filters.customers.status = 'All'; state.filters.customers.page = 1; renderContent(); }
function renderCustomers() {
  const users = arr('users'); const customers = users.map(u => ({ ...u, ...customerOrderTotals(u), suspended: !!u.suspended, accountStatus: u.suspended ? 'SUSPENDED' : 'ACTIVE' }));
  const f = state.filters.customers; const roles = ['All', ...uniqueBy(customers, u => u.role || 'customer')];
  const filtered = customers.filter(u => (f.role === 'All' || (u.role || 'customer') === f.role) && (f.status === 'All' || (f.status === 'Suspended' ? u.suspended : !u.suspended)) && matches(u, ['name', 'email', 'role', 'vendorId', 'phone', 'staffRole', 'accountStatus'], f.q));
  const pg = slicePage(filtered, 'customers', 10); const roleCounts = countBy(users, u => String(u.role || 'customer').toLowerCase()); const suspendedCount = customers.filter(u => u.suspended).length;
  return pageHead('Customers', 'Customer, vendor and internal accounts with contact details, order history and saved addresses.', `${exportActionButtons('customers')}`) + partialErrors(['users']) +
    `<div class="metric-strip">${metric('Total accounts', num(users.length))}${metric('Customers', num(roleCounts.customer || 0))}${metric('Vendors', num((roleCounts.vendor || 0) + (roleCounts.vendor_owner || 0)))}${metric('Suspended', num(suspendedCount))}</div>
    <div class="panel"><div class="panel-head"><div class="toolbar" style="margin:0;flex:1"><div class="search-wrap">${icon('search')}<input class="input" id="custSearch" placeholder="Search name, email, phone, role…" aria-label="Search customers" value="${esc(f.q)}" oninput="setFilterValue('customers','q',this.value)" onkeydown="if(event.key==='Enter')applyFilter('customers')"></div><select class="input" aria-label="Filter by role" onchange="setFilterValue('customers','role',this.value);applyFilter('customers')">${roles.map(r => `<option value="${esc(r)}" ${f.role === r ? 'selected' : ''}>${r === 'All' ? 'All roles' : esc(r)}</option>`).join('')}</select><select class="input" aria-label="Filter by account status" onchange="setFilterValue('customers','status',this.value);applyFilter('customers')">${['All', 'Active', 'Suspended'].map(s => `<option value="${s}" ${f.status === s ? 'selected' : ''}>${s === 'All' ? 'All statuses' : s}</option>`).join('')}</select><button class="btn ghost sm" onclick="applyFilter('customers')">Search</button></div><span class="result-count">${filtered.length} account${filtered.length === 1 ? '' : 's'}</span></div>
    ${pg.rows.length ? `<div class="table-wrap"><table class="data"><thead><tr><th>Account</th><th>Phone</th><th>Role</th><th>Orders / value</th><th>Status</th><th>Actions</th></tr></thead><tbody>${pg.rows.map(u => { const role = String(u.role || 'customer').toLowerCase(); const canSuspend = ['customer', 'vendor'].includes(role) && u.email !== state.user?.email; return `<tr><td><div class="cell-primary"><span class="avatar ${avatarTone(u.email)}">${esc(initials(u.name))}</span><div><div class="cell-main">${esc(u.name || '—')}</div><div class="cell-sub">${esc(u.email || '—')}</div><div class="cell-sub">${u.createdAt ? 'Joined ' + esc(dateFmt(u.createdAt, false)) : 'Join date not recorded'}</div></div></div></td><td>${u.phone ? `<span class="mono">${esc(u.phone)}</span>` : '<span class="muted">—</span>'}</td><td>${badge(u.role || 'customer')}${u.vendorId ? `<div class="cell-sub">Vendor <span class="mono">${esc(u.vendorId)}</span></div>` : ''}${u.staffRole ? `<div class="cell-sub">${esc(u.staffRole)}</div>` : ''}</td><td><div class="cell-main" style="font-size:12px">${num(u.orderCount || 0)} order${Number(u.orderCount || 0) === 1 ? '' : 's'}</div><div class="cell-sub">${money(u.totalSpent || 0)} lifetime value</div></td><td>${u.suspended ? '<span class="badge danger">SUSPENDED</span>' : '<span class="badge success">ACTIVE</span>'}</td><td><div class="table-actions"><button class="btn ghost sm" onclick="viewCustomer(${q(u.email || '')})">${icon('eye')} View</button>${canSuspend ? `<button class="btn ${u.suspended ? 'success' : 'danger'} sm" onclick="toggleUserSuspension(${q(u.email || '')}, ${!u.suspended})">${u.suspended ? 'Reactivate' : 'Suspend'}</button>` : ''}</div></td></tr>`; }).join('')}</tbody></table></div><div class="panel-foot">${pager('customers', pg.page, pg.pages, pg.total)}</div>` : emptyBox('No accounts match your filters', 'Try a different search term, role or status.', 'users', `<button class="btn ghost sm" onclick="resetCustomerFilters()">Clear filters</button>`)}
    </div>`;
}
async function toggleUserSuspension(email, suspended) {
  if (!confirm((suspended ? 'Suspend ' : 'Reactivate ') + email + '?' + (suspended ? ' All active sessions will be revoked.' : ''))) return;
  try { await api('/api/admin/users/' + encodeURIComponent(email) + '/status', { method: 'PUT', body: { suspended } }); await refreshAfterMutation(suspended ? 'Account suspended and sessions revoked' : 'Account reactivated'); } catch (err) { toast(err.message, 'error'); }
}
async function viewCustomer(email) {
  const local = arr('users').find(x => x.email === email);
  openModal({ drawer: true, title: local?.name || 'Account', subtitle: email || '', body: `<div class="customer-detail-loading"><div class="skeleton line" style="width:65%;height:16px"></div><div class="skeleton line" style="width:45%"></div><div class="skeleton line" style="width:80%"></div><div class="skeleton line" style="width:55%"></div></div>`, footer: `<button class="btn ghost" onclick="closeModal()">Close</button>` });
  try {
    const d = await api('/api/admin/users/' + encodeURIComponent(email));
    if (!document.querySelector('.drawer-panel')) return;
    const openSub = document.querySelector('.drawer-panel .modal-head p');
    if (openSub && openSub.textContent !== (email || '')) return;
    const suspended = !!d.suspended;
    const role = String(d.role || 'customer');
    const canSuspend = ['customer', 'vendor'].includes(role.toLowerCase()) && d.email !== state.user?.email;
    const addresses = Array.isArray(d.addresses) ? d.addresses : [];
    const cOrders = Array.isArray(d.orders) ? d.orders : [];
    const cReturns = Array.isArray(d.returns) ? d.returns : [];
    const orderCount = d.orderCount != null ? Number(d.orderCount) : cOrders.length;
    const totalSpent = Number(d.totalSpent) || 0;
    const vendorLabel = d.vendorId ? `${vendorNameFor(d.vendorId)} (${d.vendorId})` : '';
    const profile = `<div class="panel" style="margin-bottom:16px;background:var(--paper-2);box-shadow:none"><div class="panel-body"><dl class="kv">
      <dt>Full name</dt><dd>${esc(d.name || '—')}</dd>
      <dt>Email</dt><dd>${esc(d.email || '—')}</dd>
      <dt>Phone</dt><dd>${d.phone ? `<span class="mono">${esc(d.phone)}</span>${d.phoneVerified ? ' · <span class="badge success">VERIFIED</span>' : ' · <span class="badge">NOT VERIFIED</span>'}` : '<span class="muted">Not provided</span>'}</dd>
      <dt>Role</dt><dd>${badge(role)}${d.staffRole ? ' · ' + esc(d.staffRole) : ''}${d.registeredVia ? `<div class="cell-sub">Registered via ${esc(d.registeredVia)}</div>` : ''}</dd>
      <dt>Account status</dt><dd>${suspended ? '<span class="badge danger">SUSPENDED</span>' : '<span class="badge success">ACTIVE</span>'}</dd>
      <dt>Joined</dt><dd>${esc(d.createdAt ? dateFmt(d.createdAt) : 'Not recorded')}</dd>
      <dt>Vendor link</dt><dd>${d.vendorId ? esc(vendorLabel) : '—'}</dd>
      ${d.referredBy ? `<dt>Referred by</dt><dd>${esc(d.referredBy)}</dd>` : ''}
    </dl></div></div>`;
    const stats = `<div class="metric-strip customer-stats" style="margin-bottom:16px">${metric('Orders', num(orderCount))}${metric('Lifetime value', money(totalSpent))}${metric('Delivered', num(d.deliveredOrders || 0))}${metric('Active orders', num(d.activeOrders || 0))}${metric('Saved addresses', num(addresses.length))}${metric('Returns', num(d.returnCount != null ? d.returnCount : cReturns.length))}</div>`;
    const addrHtml = addresses.length ? `<div class="customer-addresses">${addresses.map(a => `<div class="customer-address"><div class="customer-address-head"><strong>${esc(a.name || 'Recipient')}</strong>${a.isDefault ? ' <span class="badge success">DEFAULT</span>' : ''}${a.label ? ` <span class="tag">${esc(a.label)}</span>` : ''}</div><div class="cell-sub">${esc(a.phone || '')}</div><div class="customer-address-line">${esc([a.line1, a.line2, a.city, a.state, a.pincode].filter(Boolean).join(', ') || '—')}</div></div>`).join('')}</div>` : '<p class="muted" style="font-size:12px;margin:0 0 4px">No saved addresses yet.</p>';
    const ordersHtml = cOrders.length ? `<div class="customer-orders">${cOrders.slice(0, 6).map(o => {
      const items = orderItemsList(o);
      return `<div class="customer-order"><div class="customer-order-head"><span class="mono" style="font-weight:700">${esc(o.id)}</span>${badge(o.status)}<strong>${money(o.total || o.grandTotal || 0)}</strong></div><div class="cell-sub" style="margin-bottom:8px">${esc(dateFmt(o.createdAt || o.date))} · ${esc(o.paymentMethod || 'Payment')} · ${esc(o.paymentStatus || 'PENDING')}${o.invoiceNumber ? ' · Invoice ' + esc(o.invoiceNumber) : ''}</div>${orderItemsHtml(items)}<div class="table-actions" style="margin-top:8px"><button class="btn ghost sm" onclick="closeModal();setTab('orders');openOrderDrawer(${q(o.id)})">${icon('eye')} Open order</button></div></div>`;
    }).join('')}${cOrders.length > 6 ? `<p class="cell-sub" style="margin:0">Showing the latest 6 of ${num(cOrders.length)} orders. Open Orders and search by customer email to view older orders.</p>` : ''}</div>` : '<p class="muted" style="font-size:12px;margin:0 0 4px">No orders placed yet. When this account places an order, its products, totals and status will appear here.</p>';
    const returnsHtml = (cReturns.length || Number(d.refundedTotal || 0) > 0) ? `${cReturns.length ? `<div class="customer-returns">${cReturns.map(r => `<div class="customer-return"><div class="customer-order-head"><span class="mono">${esc(r.id || '')}</span>${badge(r.status || 'REQUESTED')}<strong>${money(r.amount || r.refundAmount || 0)}</strong></div><div class="cell-sub">Order ${esc(r.orderId || '—')} · ${esc(dateFmt(r.createdAt))}${r.reason ? ' · ' + esc(r.reason) : ''}</div>${r.qcStatus ? `<div class="cell-sub">QC ${esc(r.qcStatus)}${r.disposition ? ' · ' + esc(r.disposition) : ''}</div>` : ''}</div>`).join('')}</div>` : ''}${Number(d.refundedTotal || 0) > 0 ? `<p class="cell-sub" style="margin:8px 0 0">Refunded to customer: <strong>${money(d.refundedTotal || 0, true)}</strong></p>` : ''}` : '<p class="muted" style="font-size:12px;margin:0 0 4px">No returns or refunds recorded for this account.</p>';
    const body = `${profile}${stats}
      <div class="detail-section-title">Orders &amp; ordered products (${num(orderCount)})</div>${ordersHtml}
      <div class="detail-section-title">Saved addresses (${num(addresses.length)})</div>${addrHtml}
      <div class="detail-section-title">Returns &amp; refunds</div>${returnsHtml}
      <div class="panel" style="margin-top:16px;background:var(--paper-2);box-shadow:none"><div class="panel-body"><div class="cell-sub" style="line-height:1.6">Account details are read-only in this admin panel. Password hashes and authentication secrets are never exposed.</div></div></div>`;
    const footer = `<button class="btn ghost" onclick="closeModal()">Close</button>${canSuspend ? `<button class="btn ${suspended ? 'success' : 'danger'}" onclick="closeModal();toggleUserSuspension(${q(d.email || email)}, ${!suspended})">${suspended ? 'Reactivate' : 'Suspend'}</button>` : ''}${d.vendorId ? `<button class="btn primary" onclick="closeModal();setTab('vendors')">Open vendors</button>` : ''}`;
    openModal({ drawer: true, title: d.name || 'Account', subtitle: d.email || email, body, footer });
  } catch (err) {
    if (!document.querySelector('.drawer-panel')) return;
    openModal({ drawer: true, title: local?.name || 'Account', subtitle: email || '', body: `<div class="error-box"><div class="empty-icon">${icon('alert')}</div><h3>Could not load account details</h3><p>${esc(err.message || 'Request failed')}</p><button class="btn ghost sm" onclick="viewCustomer(${q(email)})">${icon('refresh')} Retry</button></div>`, footer: `<button class="btn ghost" onclick="closeModal()">Close</button>` });
  }
}

/* ---------- Vendors & KYC ---------- */
function renderVendors() {
  const vendors = arr('vendors'); const kycList = arr('kyc').length ? arr('kyc') : vendors.map(v => ({ ...v, kycStatus: 'PENDING' }));
  const f = state.filters.vendors; const filtered = kycList.filter(v => (f.status === 'All' || String(v.kycStatus || 'PENDING').toUpperCase() === f.status) && matches(v, ['name', 'category', 'description', 'id'], f.q));
  const pg = slicePage(filtered, 'vendors', 8); const statusCounts = countBy(kycList, v => String(v.kycStatus || 'PENDING').toUpperCase());
  const statuses = ['All', ...uniqueBy(kycList, v => String(v.kycStatus || 'PENDING').toUpperCase())];
  return pageHead('Vendors & KYC', 'Verify vendors and manage KYC approvals with a complete audit trail.', `${exportActionButtons('vendors')}<button class="btn primary" onclick="openCreateVendorModal()">${icon('plus')} New vendor</button>`) + partialErrors(['vendors', 'kyc']) +
    `<div class="metric-strip">${metric('Total vendors', num(kycList.length))}${metric('Approved', num(statusCounts.APPROVED || 0))}${metric('Pending review', num(statusCounts.PENDING || 0))}${metric('Rejected', num(statusCounts.REJECTED || 0))}</div>
    <div class="panel"><div class="panel-head"><div class="toolbar" style="margin:0;flex:1"><div class="search-wrap">${icon('search')}<input class="input" placeholder="Search vendor, category…" aria-label="Search vendors" value="${esc(f.q)}" oninput="setFilterValue('vendors','q',this.value)" onkeydown="if(event.key==='Enter')applyFilter('vendors')"></div><select class="input" aria-label="Filter by KYC status" onchange="setFilterValue('vendors','status',this.value);applyFilter('vendors')">${statuses.map(s => `<option value="${esc(s)}" ${f.status === s ? 'selected' : ''}>${s === 'All' ? 'All KYC statuses' : esc(s)}</option>`).join('')}</select><button class="btn ghost sm" onclick="applyFilter('vendors')">Search</button></div><span class="result-count">${filtered.length} vendor${filtered.length === 1 ? '' : 's'}</span></div>
    ${pg.rows.length ? `<div class="table-wrap"><table class="data"><thead><tr><th>Vendor</th><th>Category</th><th>Rating</th><th>KYC status</th><th>Review</th><th>Actions</th></tr></thead><tbody>${pg.rows.map(v => { const st = String(v.kycStatus || 'PENDING').toUpperCase(); return `<tr><td><div class="cell-primary"><span class="avatar ${avatarTone(v.name)}">${esc(initials(v.name))}</span><div><div class="cell-main">${esc(v.name || '—')}</div><div class="cell-sub">${esc(v.id || '')}${v.description ? ' · ' + esc(v.description).slice(0, 48) : ''}</div></div></div></td><td>${esc(v.category || '—')}</td><td>★ ${esc(v.rating ?? '—')}</td><td>${badge(st)}</td><td><div class="table-actions">${st !== 'APPROVED' ? `<button class="btn success sm" onclick="reviewKyc(${q(v.id)},'APPROVED')">${icon('check')} Approve</button>` : ''}${st !== 'REJECTED' ? `<button class="btn danger sm" onclick="reviewKyc(${q(v.id)},'REJECTED')">Reject</button>` : ''}${st === 'APPROVED' || st === 'REJECTED' ? '<span class="cell-sub">Decision recorded</span>' : ''}</div></td><td><div class="table-actions"><button class="btn ghost sm" onclick="viewVendorDrawer(${q(v.id)})">${icon('eye')} View</button></div></td></tr>`; }).join('')}</tbody></table></div><div class="panel-foot">${pager('vendors', pg.page, pg.pages, pg.total)}</div>` : emptyBox('No vendors match your filters', 'Adjust the search or KYC status filter.', 'store', `<button class="btn ghost sm" onclick="state.filters.vendors.q='';state.filters.vendors.status='All';applyFilter('vendors')">Clear filters</button>`)}
    </div>`;
}
function viewVendorDrawer(id) {
  const list = arr('kyc').length ? arr('kyc') : arr('vendors'); const v = list.find(x => x.id === id) || arr('vendors').find(x => x.id === id); if (!v) return toast('Vendor not found', 'error');
  const owner = v.ownerEmail || v.ownerUserId || ''; const vfull = arr('vendors').find(x => x.id === id) || {};
  const ownerEmail = vfull.ownerEmail || owner || '';
  openModal({ drawer: true, title: v.name || 'Vendor', subtitle: v.id || '', body: `<dl class="kv"><dt>Vendor name</dt><dd>${esc(v.name || '—')}</dd><dt>Category</dt><dd>${esc(v.category || '—')}</dd><dt>Rating</dt><dd>★ ${esc(v.rating ?? '—')}</dd><dt>KYC status</dt><dd>${badge(v.kycStatus || 'PENDING')}</dd><dt>Verified</dt><dd>${v.verified ? 'Yes' : 'Pending verification'}</dd><dt>Owner login</dt><dd>${ownerEmail ? `<span class="mono">${esc(ownerEmail)}</span> · signs in at <a href="/vendor/" target="_blank" rel="noopener">/vendor/</a>` : '<span class="muted">Not provisioned yet</span>'}</dd><dt>Description</dt><dd>${esc(v.description || '—')}</dd></dl>`, footer: `<button class="btn ghost" onclick="closeModal()">Close</button>${!ownerEmail ? `<button class="btn primary" onclick="closeModal();openVendorOwnerModal(${q(id)})">${icon('plus')} Create owner login</button>` : ''}${String(v.kycStatus || 'PENDING').toUpperCase() === 'PENDING' ? `<button class="btn success" onclick="closeModal();reviewKyc(${q(v.id)},'APPROVED')">${icon('check')} Approve KYC</button>` : ''}` });
}
function openCreateVendorModal() {
  openModal({ title: 'Create vendor', subtitle: 'Add a marketplace seller and provision their Vendor Studio owner login', wide: true, body: `<form id="createVendorForm" onsubmit="submitCreateVendor(event)"><div class="field"><label for="nvName">Business name</label><input class="input" id="nvName" required placeholder="e.g. UrbanNest Living"></div><div class="form-grid"><div class="field"><label for="nvCat">Category</label><input class="input" id="nvCat" value="Home &amp; Living" required></div><div class="field"><label for="nvRating">Initial rating</label><input class="input" id="nvRating" type="number" min="0" max="5" step="0.1" value="4.5"></div></div><div class="divider"></div><h3 style="font-size:13px;margin:0 0 8px">Owner login for Vendor Studio</h3><div class="field"><label for="nvOwnerName">Owner full name</label><input class="input" id="nvOwnerName" placeholder="e.g. Priya Sharma"></div><div class="form-grid"><div class="field"><label for="nvOwnerEmail">Owner login email</label><input class="input" id="nvOwnerEmail" type="email" required placeholder="owner@store.com"></div><div class="field"><label for="nvOwnerPassword">Temporary password</label><input class="input" id="nvOwnerPassword" type="password" minlength="6" required placeholder="At least 6 characters with letter + number"><span class="hint">Owner signs in at /vendor/ and can set up MFA, staff and store settings.</span></div></div><div class="field"><label for="nvDesc">Description</label><textarea class="input" id="nvDesc" placeholder="Short vendor description"></textarea></div><p class="login-error" id="createVendorErr" role="alert"></p></form>`, footer: `<button class="btn ghost" onclick="closeModal()">Cancel</button><button class="btn primary" type="submit" form="createVendorForm">Create vendor &amp; owner</button>` });
}
async function submitCreateVendor(e) {
  e.preventDefault(); formError('createVendorErr', ''); const name = $('nvName').value.trim(), category = $('nvCat').value.trim(), description = $('nvDesc').value.trim(); const rating = $('nvRating').value;
  const ownerName = ($('nvOwnerName') || {}).value ? $('nvOwnerName').value.trim() : '', ownerEmail = ($('nvOwnerEmail') || {}).value ? $('nvOwnerEmail').value.trim().toLowerCase() : '', ownerPassword = ($('nvOwnerPassword') || {}).value || '';
  if (!name) return formError('createVendorErr', 'Business name is required.');
  if (!ownerEmail || !/^[^@\s]+@[^@\s]+\.[A-Za-z]{2,}$/.test(ownerEmail)) return formError('createVendorErr', 'Owner login email is required.');
  if (ownerPassword.length < 6 || !/[A-Za-z]/.test(ownerPassword) || !/\d/.test(ownerPassword)) return formError('createVendorErr', 'Owner password must be at least 6 characters with a letter and a number.');
  try { const res = await api('/api/admin/vendors', { method: 'POST', body: { name, category: category || 'General', description, rating: Number(rating) || 4.5, ownerName, ownerEmail, ownerPassword } }); closeModal(); await refreshAfterMutation('Vendor ' + res.id + ' created · owner login ' + ownerEmail); } catch (err) { formError('createVendorErr', err.message); }
}
function openVendorOwnerModal(vendorId) {
  const v = arr('vendors').find(x => x.id === vendorId) || {};
  openModal({ title: 'Create vendor owner login', subtitle: (v.name || vendorId) + ' · ' + vendorId, body: `<form id="vendorOwnerForm" onsubmit="submitVendorOwner(event,${q(vendorId)})"><div class="field"><label for="voName">Owner full name</label><input class="input" id="voName" value="${esc(v.name ? v.name + ' Owner' : '')}" placeholder="e.g. Priya Sharma"></div><div class="field"><label for="voEmail">Login email</label><input class="input" id="voEmail" type="email" required placeholder="owner@store.com"></div><div class="field"><label for="voPass">Temporary password</label><input class="input" id="voPass" type="password" minlength="6" required placeholder="At least 6 characters with letter + number"></div><p class="login-error" id="voErr" role="alert"></p></form>`, footer: `<button class="btn ghost" onclick="closeModal()">Cancel</button><button class="btn primary" type="submit" form="vendorOwnerForm">Create owner login</button>` });
}
async function submitVendorOwner(e, vendorId) {
  e.preventDefault(); formError('voErr', ''); const ownerEmail = $('voEmail').value.trim().toLowerCase(), ownerPassword = $('voPass').value, ownerName = ($('voName') || {}).value ? $('voName').value.trim() : '';
  if (!/^[^@\s]+@[^@\s]+\.[A-Za-z]{2,}$/.test(ownerEmail)) return formError('voErr', 'Enter a valid owner email.');
  if (ownerPassword.length < 6 || !/[A-Za-z]/.test(ownerPassword) || !/\d/.test(ownerPassword)) return formError('voErr', 'Password must be at least 6 characters with a letter and a number.');
  try { await api('/api/admin/vendors/' + encodeURIComponent(vendorId) + '/owner', { method: 'POST', body: { ownerName, ownerEmail, ownerPassword } }); closeModal(); await refreshAfterMutation('Owner login created for ' + vendorId); } catch (err) { formError('voErr', err.message); }
}
async function reviewKyc(vendorId, status) {
  try { await api('/api/admin/kyc/review', { method: 'POST', body: { vendorId, status } }); await refreshAfterMutation('KYC ' + status.toLowerCase() + ' recorded'); } catch (err) { toast(err.message, 'error'); }
}

/* ---------- Moderation ---------- */
function moderationSubcatOptions(cat) {
  const map = (obj('catalog').subcategories && typeof obj('catalog').subcategories === 'object') ? obj('catalog').subcategories : {};
  let subs = [];
  if (cat) subs = Array.isArray(map[cat]) ? map[cat] : [];
  else { const seen = new Set(); Object.values(map).forEach(l => (Array.isArray(l) ? l : []).forEach(x => seen.add(x))); subs = [...seen]; }
  return `<option value="">All subcategories</option>` + subs.map(x => `<option value="${esc(x)}">${esc(x)}</option>`).join('');
}
function syncBulkProductSubcats() { const el = $('bulkSubcat'); if (el) el.innerHTML = moderationSubcatOptions(($('bulkCat') || {}).value || ''); updateModerationBulkUi(); }
function selectedAdminProductIds() { return [...document.querySelectorAll('.prod-select:checked')].map(cb => cb.value); }
function toggleAllModerationProducts(checked) { document.querySelectorAll('.prod-select').forEach(cb => { cb.checked = checked; }); updateModerationBulkUi(); }
function updateModerationBulkUi() { const ids = selectedAdminProductIds(); const el = $('bulkSelectedCount'); if (el) el.textContent = ids.length ? ids.length + ' selected' : 'Select products to use bulk actions'; const all = document.querySelector('#modSelectAll'); const boxes = [...document.querySelectorAll('.prod-select')]; if (all) all.checked = boxes.length > 0 && boxes.every(cb => cb.checked); }
function renderModeration() {
  const products = arr('products'); const f = state.filters.moderation; const catalog = obj('catalog');
  const cats = ['All', ...new Set([...(Array.isArray(catalog.categories) ? catalog.categories : []), ...uniqueBy(products, p => p.cat)])];
  const statuses = ['All', ...new Set([...uniqueBy(products, p => p.status || 'active'), 'ACTIVE', 'APPROVED', 'PENDING_APPROVAL', 'REJECTED', 'ARCHIVED'])];
  const filtered = products.filter(p => (f.cat === 'All' || p.cat === f.cat) && (f.status === 'All' || String(p.status || 'active') === f.status) && matches(p, ['name', 'id', 'sku', 'brand', 'cat', 'subcat', 'section', 'seller', 'status'], f.q));
  const pg = slicePage(filtered, 'moderation', 10); const stCounts = countBy(products, p => String(p.status || 'active'));
  const pending = products.filter(p => ['PENDING_APPROVAL', 'PENDING'].includes(String(p.status || '').toUpperCase())).length;
  const bulkCats = (Array.isArray(catalog.categories) ? catalog.categories : uniqueBy(products, p => p.cat));
  const sections = Array.isArray(catalog.sections) ? catalog.sections : [];
  const bulkSubs = moderationSubcatOptions('');
  return pageHead('Moderation', 'Review, edit, import, reassign, archive or duplicate marketplace products.', `<button class="btn ghost" onclick="openProductImportModal()">${icon('download')} Import CSV</button>${exportActionButtons('products')}<button class="btn ghost" onclick="refreshData()">${icon('refresh')} Refresh</button>`) + partialErrors(['products', 'modReviews']) +
    `<div class="metric-strip">${metric('Catalogue items', num(products.length))}${metric('Pending approval', num(pending))}${metric('Approved / active', num((stCounts.APPROVED || 0) + (stCounts.active || 0) + (stCounts.ACTIVE || 0)))}${metric('Archived', num(stCounts.ARCHIVED || 0))}</div>
    <div class="panel" style="margin-bottom:14px"><div class="panel-head"><div><h2>Bulk product actions</h2><p>Select products below, then move them to a category or change status in one click.</p></div><span class="result-count" id="bulkSelectedCount">Select products to use bulk actions</span></div><div class="panel-body"><div class="mod-bulk-bar">
      <div class="field"><label for="bulkCat">Move to category</label><select class="input" id="bulkCat" onchange="syncBulkProductSubcats()">${bulkCats.map(c => `<option value="${esc(c)}">${esc(c)}</option>`).join('')}</select></div>
      <div class="field"><label for="bulkSubcat">Subcategory</label><select class="input" id="bulkSubcat">${bulkSubs}</select></div>
      <div class="field"><label for="bulkSection">Section (optional)</label><select class="input" id="bulkSection"><option value="">No section / keep clear</option>${sections.map(s => `<option value="${esc(s.id || '')}">${esc(s.title || s.id)} · ${esc(s.category || '')}</option>`).join('')}</select></div>
      <div class="field mod-bulk-btn"><label>&nbsp;</label><button class="btn primary sm" type="button" onclick="adminBulkProductAction('reassign')">Move selected</button></div>
      <div class="field mod-bulk-btn"><label>&nbsp;</label><button class="btn success sm" type="button" onclick="adminBulkProductAction('approve')">Approve</button></div>
      <div class="field mod-bulk-btn"><label>&nbsp;</label><button class="btn ghost sm" type="button" onclick="adminBulkProductAction('archive')">Archive</button></div>
      <div class="field mod-bulk-btn"><label>&nbsp;</label><button class="btn ghost sm" type="button" onclick="adminBulkProductAction('restore')">Restore</button></div>
      <div class="field mod-bulk-btn"><label>&nbsp;</label><button class="btn ghost sm" type="button" onclick="adminBulkProductAction('duplicate')">Duplicate</button></div>
      <div class="field mod-bulk-btn"><label>&nbsp;</label><button class="btn ghost sm" type="button" onclick="adminBulkProductAction('reject')">Reject</button></div>
    </div></div></div>
    <div class="panel"><div class="panel-head"><div class="toolbar" style="margin:0;flex:1"><div class="search-wrap">${icon('search')}<input class="input" placeholder="Search name, SKU, brand, subcategory…" aria-label="Search products" value="${esc(f.q)}" oninput="setFilterValue('moderation','q',this.value)" onkeydown="if(event.key==='Enter')applyFilter('moderation')"></div><select class="input" aria-label="Filter by category" onchange="setFilterValue('moderation','cat',this.value);applyFilter('moderation')">${cats.map(c => `<option value="${esc(c)}" ${f.cat === c ? 'selected' : ''}>${c === 'All' ? 'All categories' : esc(c)}</option>`).join('')}</select><select class="input" aria-label="Filter by status" onchange="setFilterValue('moderation','status',this.value);applyFilter('moderation')">${statuses.map(s => `<option value="${esc(s)}" ${f.status === s ? 'selected' : ''}>${s === 'All' ? 'All statuses' : esc(s)}</option>`).join('')}</select><button class="btn ghost sm" onclick="applyFilter('moderation')">Search</button></div><span class="result-count">${filtered.length} product${filtered.length === 1 ? '' : 's'}</span></div>
    ${pg.rows.length ? `<div class="table-wrap"><table class="data"><thead><tr><th style="width:34px"><input type="checkbox" id="modSelectAll" aria-label="Select all products on this page" onchange="toggleAllModerationProducts(this.checked)"></th><th>Product</th><th>Category / Section</th><th>Seller</th><th>Price</th><th>Status</th><th>Actions</th></tr></thead><tbody>${pg.rows.map(p => `<tr><td><input type="checkbox" class="prod-select" value="${esc(p.id || '')}" aria-label="Select ${esc(p.name || p.id || 'product')}" onchange="updateModerationBulkUi()"></td><td><div class="cell-primary"><span class="avatar ${avatarTone(p.id)}">${esc(initials(p.name))}</span><div><div class="cell-main">${esc(p.name || '—')}</div><div class="cell-sub mono">${esc(p.sku || p.id || '')}${p.brand ? ' · ' + esc(p.brand) : ''}</div><div class="cell-sub">${(p.variants || []).length ? (p.variants || []).length + ' variant' + ((p.variants || []).length === 1 ? '' : 's') : 'Single SKU'}</div></div></div></td><td><div>${esc(p.cat || '—')}</div><div class="cell-sub">${esc(p.subcat || '')}${p.section ? ' · ' + esc(p.section) : ''}</div></td><td>${esc(p.seller || '—')}</td><td class="num">${money(p.price || 0)}</td><td>${badge(p.status || 'active')}</td><td><div class="table-actions"><button class="btn success sm" onclick="moderateProduct(${q(p.id)},'APPROVED')">${icon('check')} Approve</button><button class="btn danger sm" onclick="moderateProduct(${q(p.id)},'REJECTED')">Reject</button><button class="btn ghost sm" onclick="editProductModal(${q(p.id)})">${icon('edit')} Edit</button><button class="btn ghost sm" onclick="duplicateAdminProduct(${q(p.id)})">Duplicate</button><button class="btn danger sm" onclick="deleteAdminProduct(${q(p.id)})">Delete</button></div></td></tr>`).join('')}</tbody></table></div><div class="panel-foot">${pager('moderation', pg.page, pg.pages, pg.total)}</div>` : emptyBox('No products match your filters', 'Try a different category, status or search term.', 'shield', `<button class="btn ghost sm" onclick="state.filters.moderation.q='';state.filters.moderation.cat='All';state.filters.moderation.status='All';applyFilter('moderation')">Clear filters</button>`)}
    </div>
    <div class="panel" style="margin-top:18px"><div class="panel-head"><div><h2>Product Q&amp;A moderation</h2><p>Approve or reject customer questions before they appear on product pages</p></div><span class="result-count">${arr('questions').length} question${arr('questions').length === 1 ? '' : 's'}</span></div>${arr('questions').length ? `<div class="table-wrap"><table class="data"><thead><tr><th>Product</th><th>Question</th><th>Asked by</th><th>Answer</th><th>Status</th><th>Actions</th></tr></thead><tbody>${arr('questions').map(qq => `<tr><td><div class="cell-main">${esc(qq.productName || qq.productId || '—')}</div><div class="cell-sub mono">${esc(qq.productId || '')}</div></td><td>${esc(qq.question || '')}</td><td class="cell-sub">${esc(qq.userName || qq.userId || '—')}<br>${esc(dateFmt(qq.createdAt))}</td><td class="cell-sub">${qq.answer ? esc(qq.answer) : '—'}</td><td>${badge(qq.status || 'PENDING')}</td><td><div class="table-actions"><button class="btn success sm" onclick="moderateQuestion(${q(qq.id)},'APPROVED')">${icon('check')} Approve</button><button class="btn danger sm" onclick="moderateQuestion(${q(qq.id)},'REJECTED')">Reject</button><button class="btn ghost sm" onclick="deleteQuestion(${q(qq.id)})">Delete</button></div></td></tr>`).join('')}</tbody></table></div>` : `<div class="panel-body"><p class="muted" style="font-size:12px">No product questions submitted yet.</p></div>`}</div>
    <div class="panel" style="margin-top:18px"><div class="panel-head"><div><h2>Review moderation</h2><p>Approve or reject customer product reviews before they appear on storefront</p></div><span class="result-count">${arr('modReviews').length} review${arr('modReviews').length === 1 ? '' : 's'}</span></div>${arr('modReviews').length ? `<div class="table-wrap"><table class="data"><thead><tr><th>Product</th><th>Review</th><th>Customer</th><th>Rating</th><th>Status</th><th>Actions</th></tr></thead><tbody>${arr('modReviews').slice().reverse().map(rv => `<tr><td><div class="cell-main">${esc(rv.productName || rv.productId || '—')}</div><div class="cell-sub mono">${esc(rv.productId || '')} #${Number(rv.reviewIndex) || 0}</div></td><td style="max-width:340px"><div style="font-size:12px;line-height:1.5">${esc(rv.comment || '')}</div>${Array.isArray(rv.images) && rv.images.length ? `<div style="display:flex;gap:5px;flex-wrap:wrap;margin-top:6px">${rv.images.map(u => `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer"><img decoding="async" src="${esc(u)}" alt="Review attachment" loading="lazy" style="width:44px;height:44px;object-fit:cover;border-radius:5px;border:1px solid var(--line)"></a>`).join('')}</div>` : ''}</td><td class="cell-sub">${esc(rv.userName || rv.user || '—')}<br>${esc(dateFmt(rv.createdAt || rv.date))}</td><td class="num"><span class="stars">${'★'.repeat(Math.max(0, Math.min(5, Number(rv.rating) || 0)))}</span> ${esc(rv.rating || 0)}</td><td>${badge(rv.status || 'APPROVED')}</td><td><div class="table-actions"><button class="btn success sm" onclick="moderateReview(${q(rv.productId)},${Number(rv.reviewIndex) || 0},'APPROVED')">${icon('check')} Approve</button><button class="btn danger sm" onclick="moderateReview(${q(rv.productId)},${Number(rv.reviewIndex) || 0},'REJECTED')">Reject</button></div></td></tr>`).join('')}</tbody></table></div>` : `<div class="panel-body"><p class="muted" style="font-size:12px">No reviews submitted yet.</p></div>`}</div>`;
}
async function moderateReview(productId, index, status) { try { await api('/api/admin/moderation/reviews/' + encodeURIComponent(productId) + '/' + Number(index), { method: 'PUT', body: { status } }); await refreshAfterMutation('Review ' + status.toLowerCase()); } catch (err) { toast(err.message, 'error'); } }
async function moderateQuestion(id, status) { try { await api('/api/admin/moderation/questions/' + encodeURIComponent(id), { method: 'PUT', body: { status } }); await refreshAfterMutation('Question ' + status.toLowerCase()); } catch (err) { toast(err.message, 'error'); } }
async function deleteQuestion(id) { if (!confirm('Delete this question?')) return; try { await api('/api/admin/moderation/questions/' + encodeURIComponent(id), { method: 'DELETE' }); await refreshAfterMutation('Question deleted'); } catch (err) { toast(err.message, 'error'); } }
async function adminBulkProductAction(action) {
  const ids = selectedAdminProductIds(); if (!ids.length) return toast('Select at least one product first', 'error');
  const body = { ids, action };
  if (action === 'reassign') { body.category = ($('bulkCat') || {}).value || ''; body.subcategory = ($('bulkSubcat') || {}).value || ''; body.sectionId = ($('bulkSection') || {}).value || ''; if (!body.category) return toast('Choose a category to move products into', 'error'); }
  try { const res = await api('/api/admin/products/bulk', { method: 'POST', body }); await refreshAfterMutation((res.updated || ids.length) + ' product(s) updated · ' + action.replace(/_/g, ' ')); } catch (err) { toast(err.message, 'error'); }
}
async function duplicateAdminProduct(id) { try { await api('/api/admin/products/' + encodeURIComponent(id) + '/duplicate', { method: 'POST', body: {} }); await refreshAfterMutation('Product duplicated as pending approval'); } catch (err) { toast(err.message, 'error'); } }
async function deleteAdminProduct(id) {
  if (!confirm('Delete product ' + id + ' from the catalogue? You can undo this from the toast.')) return;
  try {
    await api('/api/admin/products/' + encodeURIComponent(id), { method: 'DELETE' });
    await loadAllData(false, false);
    toast('Product ' + id + ' deleted', 'success', { actionLabel: 'Undo', duration: 8000, onAction: async () => {
      try { await api('/api/products/' + encodeURIComponent(id) + '/restore', { method: 'POST', body: {} }); await loadAllData(false, false); toast('Product restored'); }
      catch (err) { toast(err.message, 'error'); }
    }});
  } catch (err) { toast(err.message, 'error'); }
}
async function moderateProduct(id, status) {
  try { await api('/api/admin/products/' + encodeURIComponent(id), { method: 'PUT', body: { status } }); await refreshAfterMutation('Product marked ' + status.toLowerCase()); } catch (err) { toast(err.message, 'error'); }
}
function editProductModal(id) {
  const p = arr('products').find(x => x.id === id); if (!p) return toast('Product not found', 'error');
  const c = catalogCtx ? catalogCtx() : { categories: [], subcategories: {}, sections: [] }; const cats = (c.categories && c.categories.length) ? c.categories : [p.cat].filter(Boolean);
  const cat = cats.includes(p.cat) ? p.cat : (cats[0] || p.cat || 'General'); const map = c.subcategories || {}; const subs = Array.isArray(map[cat]) ? map[cat] : []; const sections = (c.sections || []).filter(s => !s.category || s.category === cat);
  const imgs = (Array.isArray(p.images) ? p.images : []).join('\n');
  const highlights = (Array.isArray(p.highlights) ? p.highlights : []).join('\n');
  const tags = (Array.isArray(p.tags) ? p.tags : []).join(', ');
  const specs = (Array.isArray(p.specifications) ? p.specifications : []).map(x => (x.label || '') + ': ' + (x.value || '')).join('\n');
  const variants = Array.isArray(p.variants) ? p.variants : [];
  const variantBlock = variants.length ? `<div class="divider"></div><h3 style="font-size:14px;margin:0 0 6px">Variants (${variants.length})</h3><div class="table-wrap"><table class="data compact"><thead><tr><th>Variant name</th><th>SKU</th><th>Price incl. GST (₹)</th><th>MRP (₹)</th><th>Stock</th></tr></thead><tbody>${variants.map((v, i) => `<tr class="ep-var-row"><td><input class="input" id="epVarName${i}" value="${esc(v.name || '')}" aria-label="Variant ${i + 1} name"></td><td><input class="input mono" id="epVarSku${i}" value="${esc(v.sku || '')}" aria-label="Variant ${i + 1} SKU"></td><td><input class="input" id="epVarPrice${i}" type="number" min="1" step="1" value="${esc(Number(v.price) || 0)}" aria-label="Variant ${i + 1} price"></td><td><input class="input" id="epVarMrp${i}" type="number" min="1" step="1" value="${esc(Number(v.mrp) || 0)}" aria-label="Variant ${i + 1} MRP"></td><td><input class="input" id="epVarStock${i}" type="number" min="0" step="1" value="${esc(Number(v.stock) || 0)}" aria-label="Variant ${i + 1} stock"></td></tr>`).join('')}</tbody></table></div><span class="hint">Option names, colour swatches and variant images are preserved. Edit price, stock, SKU or name here.</span>` : '';
  openModal({ title: 'Edit product', subtitle: p.name || p.id, wide: true, body: `<form id="editProductForm" onsubmit="submitEditProduct(event,${q(id)})"><div class="form-grid"><div class="field"><label for="epName">Product name</label><input class="input" id="epName" value="${esc(p.name || '')}" required></div><div class="field"><label for="epStatus">Moderation status</label><select class="input" id="epStatus">${['ACTIVE', 'PENDING_APPROVAL', 'APPROVED', 'REJECTED', 'ARCHIVED'].map(s => `<option value="${s}" ${String(p.status || '').toUpperCase() === s || (String(p.status || '').toLowerCase() === 'active' && s === 'ACTIVE') ? 'selected' : ''}>${s}</option>`).join('')}</select></div></div><div class="form-grid"><div class="field"><label for="epPrice">Selling price incl. GST (₹)</label><input class="input" id="epPrice" type="number" min="1" step="1" value="${esc(Number(p.price) || 0)}" required></div><div class="field"><label for="epMrp">MRP (₹)</label><input class="input" id="epMrp" type="number" min="1" step="1" value="${esc(Number(p.mrp) || Number(p.price) || 0)}" required></div><div class="field"><label for="epStock">Stock</label><input class="input" id="epStock" type="number" min="0" step="1" value="${esc(Number(p.stock) || 0)}"></div></div><div class="form-grid"><div class="field"><label for="epCat">Category</label><select class="input" id="epCat" onchange="epUpdateSubcats()">${cats.map(x => `<option value="${esc(x)}" ${x === cat ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select></div><div class="field"><label for="epSubcat">Subcategory</label><select class="input" id="epSubcat" onchange="epUpdateSections()"><option value="">Select subcategory</option>${subs.map(x => `<option value="${esc(x)}" ${x === p.subcat ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select></div><div class="field"><label for="epSection">Section</label><select class="input" id="epSection"><option value="">No section / default</option>${sections.map(s => `<option value="${esc(s.id || '')}" ${String(s.id) === String(p.sectionId || '') ? 'selected' : ''}>${esc(s.title || s.id)}</option>`).join('')}</select></div></div><div class="divider"></div><h3 style="font-size:14px;margin:0 0 8px">Merchandising, media &amp; tax</h3><div class="form-grid"><div class="field"><label for="epBrand">Brand</label><input class="input" id="epBrand" value="${esc(p.brand || '')}" placeholder="Brand name"></div><div class="field"><label for="epSku">SKU</label><input class="input mono" id="epSku" value="${esc(p.sku || '')}" placeholder="SKU code"></div><div class="field"><label for="epGst">GST rate (%)</label><input class="input" id="epGst" type="number" min="0" max="28" step="0.01" value="${esc(p.gstRate != null ? Number(p.gstRate) : 5)}"></div><div class="field"><label for="epHsn">HSN / SAC</label><input class="input" id="epHsn" value="${esc(p.hsn || '')}" placeholder="e.g. 8518"></div><div class="field"><label for="epCommission">Commission override (%)</label><input class="input" id="epCommission" type="number" min="0" max="50" step="0.1" value="${p.commissionRate != null ? esc(Number(p.commissionRate)) : ''}" placeholder="Inherit category / vendor / global"><span class="hint">Blank inherits. Product override beats category, vendor and global rates (0–50%).</span></div><div class="field"><label for="epLowStock">Low-stock threshold</label><input class="input" id="epLowStock" type="number" min="0" step="1" value="${esc(Number(p.lowStockThreshold != null ? p.lowStockThreshold : 5))}"></div><div class="field"><label for="epWeight">Weight (grams)</label><input class="input" id="epWeight" type="number" min="0" step="1" value="${esc(Number(p.weightGrams) || 0)}"></div></div><div class="field"><label for="epDesc">Description</label><textarea class="input" id="epDesc" rows="3" placeholder="Product description shown on the storefront">${esc(p.description || '')}</textarea></div><div class="field"><label for="epImages">Gallery images <span class="hint" style="display:inline">(one URL per line — first image is the cover)</span></label><div class="catalog-inline-add" style="margin-bottom:6px"><label class="btn ghost sm" for="epUpload">Upload images</label><input type="file" id="epUpload" accept="image/png,image/jpeg,image/webp" multiple style="display:none" onchange="uploadAdminProductImages(this)"><span class="hint" style="margin:0">JPG, PNG or WebP up to 2 MB each; stored in MinIO.</span></div><textarea class="input" id="epImages" rows="2" placeholder="https://… or assets/…">${esc(imgs)}</textarea></div><div class="form-grid"><div class="field"><label for="epHighlights">Highlights (one per line)</label><textarea class="input" id="epHighlights" rows="3" placeholder="Active noise cancellation&#10;30-hour battery">${esc(highlights)}</textarea></div><div class="field"><label for="epTags">Search tags (comma separated)</label><textarea class="input" id="epTags" rows="3" placeholder="audio, wireless, bluetooth">${esc(tags)}</textarea></div></div><div class="field"><label for="epSpecs">Specifications (one per line: Label: Value)</label><textarea class="input" id="epSpecs" rows="3" placeholder="Battery life: 30 hours&#10;Water resistance: IPX5">${esc(specs)}</textarea></div>${variantBlock}<div class="field"><label>Product ID / seller</label><div class="input" style="display:flex;align-items:center;background:var(--paper-2);height:auto;padding:10px 12px">${esc(p.id || '')} · ${esc(p.seller || '')}</div></div><p class="login-error" id="editProductErr" role="alert"></p></form>`, footer: `<button class="btn ghost" onclick="closeModal()">Cancel</button><button class="btn primary" type="submit" form="editProductForm">Save changes</button>` });
}
async function uploadAdminProductImages(input) {
  const files = [...(input.files || [])]; if (!files.length) return; const urls = [];
  try {
    for (const file of files) {
      if (!/^image\/(png|jpeg|webp)$/.test(file.type)) { toast(file.name + ': only JPG, PNG or WebP allowed', 'error'); continue; }
      if (file.size > 2 * 1024 * 1024) { toast(file.name + ': image exceeds 2 MB', 'error'); continue; }
      const data = await new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(String(fr.result)); fr.onerror = () => rej(new Error('Could not read image')); fr.readAsDataURL(file); });
      const b64 = data.includes(',') ? data.split(',')[1] : data;
      const up = await api('/api/files', { method: 'POST', body: { filename: file.name, contentType: file.type, dataBase64: b64 } });
      let u = up.url || ''; if (u.startsWith('/api/files/')) u = API + u; if (u) urls.push(u);
    }
    if (urls.length) { const ta = $('epImages'); if (ta) ta.value = (ta.value.trim() ? ta.value.trim() + '\n' : '') + urls.join('\n'); toast(urls.length + ' image' + (urls.length === 1 ? '' : 's') + ' uploaded'); }
  } catch (err) { toast(err.message || 'Image upload failed', 'error'); }
  finally { input.value = ''; }
}
function epUpdateSubcats() { const c = catalogCtx(); const cat = ($('epCat') || {}).value || ''; const map = c.subcategories || {}; const subs = Array.isArray(map[cat]) ? map[cat] : []; if ($('epSubcat')) $('epSubcat').innerHTML = `<option value="">Select subcategory</option>` + subs.map(x => `<option value="${esc(x)}">${esc(x)}</option>`).join(''); epUpdateSections(); }
function epUpdateSections() { const c = catalogCtx(); const cat = ($('epCat') || {}).value || ''; const sub = ($('epSubcat') || {}).value || ''; const list = (c.sections || []).filter(s => (!s.category || s.category === cat) && (!sub || !s.subcategory || s.subcategory === sub)); if ($('epSection')) $('epSection').innerHTML = `<option value="">No section / default</option>` + list.map(s => `<option value="${esc(s.id || '')}">${esc(s.title || s.id)}</option>`).join(''); }
async function submitEditProduct(e, id) {
  e.preventDefault(); formError('editProductErr', ''); const name = $('epName').value.trim(), price = Number($('epPrice').value), mrp = Number($('epMrp').value), stock = Number($('epStock').value), status = $('epStatus').value, cat = $('epCat').value, subcat = $('epSubcat').value, sectionId = $('epSection').value;
  if (!name) return formError('editProductErr', 'Product name is required.'); if (!(price > 0)) return formError('editProductErr', 'Price must be greater than 0.'); if (mrp < price) return formError('editProductErr', 'MRP must be >= price.'); if (!(stock >= 0)) return formError('editProductErr', 'Stock must be zero or more.');
  const commRaw = (($('epCommission') || {}).value || '').trim(); const commissionRate = commRaw === '' ? null : Number(commRaw);
  if (commRaw !== '' && !(commissionRate >= 0 && commissionRate <= 50)) return formError('editProductErr', 'Commission override must be between 0 and 50%, or blank to inherit.');
  const c = catalogCtx(); const sec = (c.sections || []).find(s => String(s.id) === String(sectionId));
  const brand = ($('epBrand') || {}).value ? $('epBrand').value.trim() : '', sku = ($('epSku') || {}).value ? $('epSku').value.trim() : '', hsn = ($('epHsn') || {}).value ? $('epHsn').value.trim() : '';
  const description = ($('epDesc') || {}).value || ''; const gstRate = Number(($('epGst') || {}).value || 0); const lowStockThreshold = Math.max(0, Number(($('epLowStock') || {}).value) || 0); const weightGrams = Math.max(0, Number(($('epWeight') || {}).value) || 0);
  const images = (($('epImages') || {}).value || '').split('\n').map(x => x.trim()).filter(Boolean).filter(x => /^(https?:\/\/|\/|assets\/)/i.test(x));
  const highlights = (($('epHighlights') || {}).value || '').split('\n').map(x => x.trim()).filter(Boolean);
  const tags = (($('epTags') || {}).value || '').split(',').map(x => x.trim()).filter(Boolean);
  const specifications = (($('epSpecs') || {}).value || '').split('\n').map(x => x.trim()).filter(Boolean).map(line => { const i = line.indexOf(':'); return i < 0 ? { label: line, value: '—' } : { label: line.slice(0, i).trim(), value: line.slice(i + 1).trim() }; }).filter(x => x.label && x.value);
  const old = arr('products').find(x => x.id === id) || {}; const oldVars = Array.isArray(old.variants) ? old.variants : [];
  const variants = oldVars.map((v, i) => {
    if (!document.getElementById('epVarName' + i)) return v;
    return { ...v, name: $('epVarName' + i).value.trim(), sku: ($('epVarSku' + i) || {}).value ? $('epVarSku' + i).value.trim() : '', price: Number($('epVarPrice' + i).value), mrp: Number($('epVarMrp' + i).value), stock: Number($('epVarStock' + i).value) };
  });
  for (const v of variants) { if (!v.name) return formError('editProductErr', 'Each variant needs a name.'); if (!(v.price > 0)) return formError('editProductErr', 'Variant “' + v.name + '” needs a positive price.'); if (!(v.mrp >= v.price)) return formError('editProductErr', 'Variant “' + v.name + '” MRP must be >= price.'); if (!(v.stock >= 0)) return formError('editProductErr', 'Variant “' + v.name + '” stock must be zero or more.'); }
  const body = { name, price, mrp, stock, status, cat, subcat: subcat || '', sectionId, section: sec ? sec.title : '', brand, sku, description, gstRate, hsn, commissionRate, lowStockThreshold, weightGrams, images, highlights, tags, specifications };
  if (oldVars.length) body.variants = variants;
  try { await api('/api/admin/products/' + encodeURIComponent(id), { method: 'PUT', body }); closeModal(); await refreshAfterMutation('Product updated'); } catch (err) { formError('editProductErr', err.message); }
}
function openProductImportModal() {
  const sample = 'name,sku,brand,cat,subcat,price,mrp,stock,gstRate,hsn,status,vendorId\nAurora Speaker,AUR-SPK-01,Aurora,Electronics,Audio,2999,3999,20,18,8518,ACTIVE,v1';
  openModal({ title: 'Import products from CSV', subtitle: 'Create or update products using the same columns as Export CSV', wide: true, body: `<form id="importProductsForm" onsubmit="submitProductImport(event)"><div class="field"><label for="importCsvFile">Choose CSV file</label><input class="input" type="file" id="importCsvFile" accept=".csv,text/csv" onchange="loadProductCsvFile(this)"></div><div class="field"><label for="importCsvText">CSV data</label><textarea class="input" id="importCsvText" rows="9" placeholder="${esc(sample)}" required></textarea><span class="hint">Required columns: <strong>name</strong>, <strong>price</strong>. Optional: sku, brand, cat/category, subcat/subcategory, section, mrp, stock, gstRate, hsn, commissionRate (0–50), unit, status, vendorId, elements like variants/images/tags as JSON arrays. Existing products match by id or SKU and are updated.</span></div><p class="login-error" id="importProdErr" role="alert"></p></form>`, footer: `<button class="btn ghost" onclick="closeModal()">Cancel</button><button class="btn primary" type="submit" form="importProductsForm">Import products</button>` });
}
function loadProductCsvFile(input) { const f = input.files && input.files[0]; if (!f) return; const fr = new FileReader(); fr.onload = () => { const el = $('importCsvText'); if (el) el.value = String(fr.result || ''); }; fr.readAsText(f); }
async function submitProductImport(e) {
  e.preventDefault(); formError('importProdErr', ''); const csv = $('importCsvText').value.trim(); if (!csv) return formError('importProdErr', 'Paste CSV data or choose a file.');
  try { const res = await api('/api/admin/products/import', { method: 'POST', body: { csv } }); closeModal(); const msg = `Import complete: ${res.imported || 0} created, ${res.updated || 0} updated` + ((res.errors || []).length ? ` · ${(res.errors || []).length} row warning(s)` : ''); toast(msg); if ((res.errors || []).length) showImportErrors(res.errors); await refreshAfterMutation('Products imported'); } catch (err) { formError('importProdErr', err.error || err.message || 'Import failed'); }
}
function showImportErrors(errors) { openModal({ title: 'Import warnings', subtitle: 'Rows that could not be fully imported', body: `<div class="notice">${errors.map(x => `<div>${esc(x)}</div>`).join('')}</div>`, footer: `<button class="btn primary" onclick="closeModal()">Close</button>` }); }
/* ---------- Orders ---------- */
function vendorNameFor(id) { const v = arr('vendors').find(x => String(x.id) === String(id)); return v && v.name ? v.name : String(id || '—'); }
function orderItemsList(o) {
  if (o && Array.isArray(o.items) && o.items.length) return o.items;
  const out = [];
  for (const so of ((o && Array.isArray(o.subOrders)) ? o.subOrders : [])) if (Array.isArray(so.items)) out.push(...so.items);
  return out;
}
function orderItemCount(o) { return orderItemsList(o).reduce((a, i) => a + (Number(i.qty) || 1), 0); }
function orderProductImage(item) {
  if (!item) return '';
  const p = arr('products').find(x => String(x.id) === String(item.productId));
  let raw = p ? ((Array.isArray(p.images) && p.images.length) ? p.images[0] : (p.image || '')) : '';
  raw = String(raw || '').trim();
  if (!raw) return '';
  if (/^(https?:\/\/|\/)/i.test(raw)) return raw;
  if (/^assets\//i.test(raw)) return '/' + raw;
  return '';
}
function orderItemsSummary(o) {
  const items = orderItemsList(o);
  if (!items.length) return 'No line items recorded';
  const names = items.map(i => `${i.name || i.productId || 'Item'} × ${Number(i.qty) || 1}`);
  return names.length <= 2 ? names.join(', ') : names.slice(0, 2).join(', ') + ' +' + (names.length - 2) + ' more';
}
function orderItemsHtml(items) {
  if (!Array.isArray(items) || !items.length) return '<p class="muted" style="font-size:12px;margin:0">No ordered products recorded on this order.</p>';
  return `<div class="order-items">${items.map(i => {
    const qty = Number(i.qty) || 1;
    const unit = Number(i.unitPrice) || 0;
    const line = Number(i.lineTotal != null ? i.lineTotal : unit * qty) || 0;
    const src = orderProductImage(i);
    const meta = [i.sku ? 'SKU ' + i.sku : '', i.variantName || i.variantId || '', i.seller || (i.vendorId ? 'Vendor ' + vendorNameFor(i.vendorId) : '')].filter(Boolean).map(esc).join(' · ');
    const mrp = Number(i.mrp) > unit && unit > 0 ? ` · <span class="order-item-mrp">MRP ${money(i.mrp)}</span>` : '';
    return `<div class="order-item">${src ? `<img class="order-item-thumb" src="${esc(src)}" alt="${esc(i.name || 'Ordered product')}" loading="lazy" decoding="async">` : `<span class="order-item-thumb order-item-thumb-fallback" aria-hidden="true">${esc(initials(i.name || i.productId || 'Item'))}</span>`}<div class="order-item-main"><div class="order-item-name">${esc(i.name || i.productId || 'Item')}</div><div class="order-item-meta">${meta || 'Product details not recorded'}</div><div class="order-item-meta">${num(qty)} × ${money(unit, true)}${mrp}</div></div><div class="order-item-price">${money(line, true)}</div></div>`;
  }).join('')}</div>`;
}
function orderSearchText(o) {
  const parts = [o.id, o.customer, o.userId, o.status, o.paymentStatus, o.paymentMethod, o.invoiceNumber, o.invoiceDate, o.paymentId, o.total];
  const addr = o.address && typeof o.address === 'object' ? o.address : null;
  if (addr) parts.push(addr.name, addr.phone, addr.line1, addr.line2, addr.city, addr.state, addr.pincode);
  for (const i of orderItemsList(o)) parts.push(i.name, i.sku, i.productId, i.variantName, i.seller, i.vendorId);
  for (const so of (Array.isArray(o.subOrders) ? o.subOrders : [])) { parts.push(so.id, so.vendorId, so.status); for (const i of (so.items || [])) parts.push(i.name, i.sku, i.variantName); }
  return parts.filter(v => v != null && v !== '').join(' ').toLowerCase();
}
function orderTimelineHtml(o) {
  const entries = [];
  for (const h of (Array.isArray(o.statusHistory) ? o.statusHistory : [])) entries.push({ status: h.status || o.status || 'UPDATED', note: h.note || 'Order status updated', at: h.at || h.createdAt });
  for (const so of (Array.isArray(o.subOrders) ? o.subOrders : [])) for (const h of (Array.isArray(so.statusHistory) ? so.statusHistory : [])) entries.push({ status: h.status || so.status || 'UPDATED', note: `${so.id || 'Sub-order'} · ${h.note || 'Sub-order status updated'}`, at: h.at || h.createdAt });
  entries.sort((a, b) => { const da = QV.parseDate(a.at); const db = QV.parseDate(b.at); return (da ? da.getTime() : 0) - (db ? db.getTime() : 0); });
  if (!entries.length) return '<p class="muted" style="font-size:12px;margin:0">No status history recorded.</p>';
  return `<div class="order-timeline">${entries.map(e => `<div class="order-timeline-row"><span class="order-timeline-dot" aria-hidden="true"></span><div class="order-timeline-main"><div class="order-timeline-head">${badge(e.status)}<span class="cell-sub">${esc(dateFmt(e.at))}</span></div><div class="order-timeline-note">${esc(e.note)}</div></div></div>`).join('')}</div>`;
}
function renderOrders() {
  const orders = arr('orders'); const f = state.filters.orders; const statuses = ['All', ...uniqueBy(orders, o => o.status || 'CONFIRMED')];
  const qtext = String(f.q || '').trim().toLowerCase();
  const filtered = orders.filter(o => (f.status === 'All' || (o.status || '') === f.status) && (!qtext || orderSearchText(o).includes(qtext))).slice().reverse();
  const pg = slicePage(filtered, 'orders', 8); const stCounts = countBy(orders, o => o.status || 'CONFIRMED'); const revenue = orders.reduce((a, o) => a + (Number(o.total || o.grandTotal) || 0), 0);
  return pageHead('Orders', 'Monitor multi-vendor orders, ordered products, customer details and fulfilment status.', `${exportActionButtons('orders')}`) + partialErrors(['orders']) +
    `<div class="metric-strip">${metric('Total orders', num(orders.length))}${metric('Open orders', num(orders.filter(o => !/delivered|cancelled|fulfilled|refunded/i.test(o.status || '')).length))}${metric('Delivered', num((stCounts.DELIVERED || 0) + (stCounts.Delivered || 0)))}${metric('Recorded value', money(revenue))}</div>
    <div class="panel"><div class="panel-head"><div class="toolbar" style="margin:0;flex:1"><div class="search-wrap">${icon('search')}<input class="input" placeholder="Search order, customer, product, SKU…" aria-label="Search orders" value="${esc(f.q)}" oninput="setFilterValue('orders','q',this.value)" onkeydown="if(event.key==='Enter')applyFilter('orders')"></div><select class="input" aria-label="Filter by order status" onchange="setFilterValue('orders','status',this.value);applyFilter('orders')">${statuses.map(s => `<option value="${esc(s)}" ${f.status === s ? 'selected' : ''}>${s === 'All' ? 'All statuses' : esc(String(s).replace(/_/g, ' '))}</option>`).join('')}</select><button class="btn ghost sm" onclick="applyFilter('orders')">Search</button></div><span class="result-count">${filtered.length} order${filtered.length === 1 ? '' : 's'}</span></div>
    ${pg.rows.length ? `<div class="table-wrap"><table class="data"><thead><tr><th>Order</th><th>Customer</th><th>Ordered products</th><th>Total</th><th>Status</th><th>Placed</th><th>Actions</th></tr></thead><tbody>${pg.rows.map(o => { const items = orderItemsList(o); const itemCount = orderItemCount(o); const vendorCount = new Set([...(o.subOrders || []).map(so => so.vendorId), ...items.map(i => i.vendorId)].filter(Boolean)).size; const addr = (o.address && typeof o.address === 'object') ? o.address : {}; const summary = orderItemsSummary(o); const customer = o.customer || o.userId || '—'; return `<tr><td><div class="cell-main mono">${esc(o.id)}</div><div class="cell-sub">${o.invoiceNumber ? esc(o.invoiceNumber) + ' · ' : ''}${esc(o.paymentMethod || 'Payment')} · ${esc(String(o.paymentStatus || 'PENDING').replace(/_/g, ' '))}</div></td><td><div class="cell-main" style="font-size:12px">${esc(customer)}</div><div class="cell-sub">${esc([addr.name, addr.phone].filter(Boolean).join(' · ') || 'No address on order')}</div></td><td style="max-width:300px"><div class="cell-main" style="font-size:12px;white-space:normal;line-height:1.4" title="${esc(items.map(i => `${i.name || i.productId} × ${Number(i.qty) || 1}`).join(', '))}">${esc(summary)}</div><div class="cell-sub">${num(itemCount)} unit${itemCount === 1 ? '' : 's'} · ${items.length} line${items.length === 1 ? '' : 's'} · ${vendorCount} vendor${vendorCount === 1 ? '' : 's'}</div></td><td class="num">${money(o.total || o.grandTotal || 0)}</td><td>${badge(o.status)}</td><td class="cell-sub">${esc(dateFmt(o.createdAt || o.date))}</td><td><div class="table-actions"><button class="btn ghost sm" onclick="openOrderDrawer(${q(o.id)})">${icon('eye')} Manage</button></div></td></tr>`; }).join('')}</tbody></table></div><div class="panel-foot">${pager('orders', pg.page, pg.pages, pg.total)}</div>` : emptyBox('No orders match your filters', 'Try a different search term, status or search by product name / SKU.', 'bag', `<button class="btn ghost sm" onclick="state.filters.orders.q='';state.filters.orders.status='All';applyFilter('orders')">Clear filters</button>`)}
    </div>`;
}
function openOrderDrawer(id) {
  const o = arr('orders').find(x => x.id === id); if (!o) return toast('Order not found', 'error');
  const subs = Array.isArray(o.subOrders) ? o.subOrders : [];
  const items = orderItemsList(o);
  const itemCount = items.length; const unitCount = orderItemCount(o);
  const statuses = ['CONFIRMED', 'PACKED', 'DISPATCHED', 'DELIVERED', 'CANCELLED'];
  const pay = arr('payments').find(p => String(p.orderId) === String(o.id));
  const orderRefunds = arr('refunds').filter(r => String(r.orderId) === String(o.id));
  const addr = o.address && typeof o.address === 'object' ? o.address : null;
  const addrText = o.address ? (typeof o.address === 'string' ? o.address : [addr.name, addr.phone, addr.line1, addr.line2, addr.city, addr.state, addr.pincode].filter(Boolean).join(', ')) : '';
  const customerEmail = o.customer || o.userId || '';
  const customerKnown = arr('users').some(u => u.email === customerEmail);
  const details = `<dl class="kv">
    <dt>Order ID</dt><dd class="mono">${esc(o.id)}</dd>
    ${o.invoiceNumber ? `<dt>Invoice</dt><dd>${esc(o.invoiceNumber)}${o.invoiceDate ? ' · ' + esc(dateFmt(o.invoiceDate)) : ''}</dd>` : ''}
    <dt>Customer</dt><dd>${customerEmail ? `${esc(customerEmail)}${customerKnown ? ` <button class="btn ghost sm" style="vertical-align:middle" onclick="viewCustomer(${q(customerEmail)})">${icon('eye')} View customer</button>` : ''}` : '—'}</dd>
    <dt>Order status</dt><dd>${badge(o.status)} ${o.riskHold ? badge('RISK HOLD') : ''}${o.riskScore ? ` <span class="cell-sub">Risk score ${esc(o.riskScore)}</span>` : ''}</dd>
    <dt>Payment</dt><dd>${esc(o.paymentMethod || '—')} · ${badge(o.paymentStatus || 'PENDING')}${o.paymentId ? ` <span class="mono">${esc(o.paymentId)}</span>` : ''}${pay && pay.provider ? ` · ${esc(pay.provider)}` : ''}${pay && pay.gatewayFee != null ? ` · Fee ${money(pay.gatewayFee, true)}` : ''}${o.paidAt ? ` · Paid ${esc(dateFmt(o.paidAt))}` : ''}</dd>
    ${Number(o.refundedAmount || 0) > 0 ? `<dt>Refunded</dt><dd class="num">${money(o.refundedAmount, true)}${o.refundStatus ? ' · ' + badge(o.refundStatus) : ''}</dd>` : ''}
    <dt>Subtotal</dt><dd class="num">${money(o.subtotal != null ? o.subtotal : items.reduce((a, i) => a + (Number(i.lineTotal) || 0), 0), true)}</dd>
    ${Number(o.discount || 0) > 0 ? `<dt>Discount</dt><dd class="num">− ${money(o.discount, true)}</dd>` : ''}
    ${Number(o.shipping || 0) > 0 ? `<dt>Shipping</dt><dd class="num">${money(o.shipping, true)}</dd>` : ''}
    ${Number(o.tax || 0) > 0 ? `<dt>${o.taxInclusive === true ? 'GST (included)' : 'GST'}${o.taxType ? ' (' + esc(String(o.taxType).replace('_', '-').toLowerCase()) + ')' : ''}</dt><dd class="num">${money(o.tax, true)}${Number(o.cgst || 0) > 0 ? ` · CGST ${money(o.cgst, true)} + SGST ${money(o.sgst || 0, true)}` : Number(o.igst || 0) > 0 ? ` · IGST ${money(o.igst, true)}` : ''}</dd>` : ''}
    <dt>Total</dt><dd class="num"><strong>${money(o.total || o.grandTotal || 0)}</strong></dd>
    ${o.commissionTotal != null ? `<dt>Platform commission</dt><dd class="num">${money(o.commissionTotal, true)}</dd><dt>Vendor payable</dt><dd class="num">${money(o.vendorPayableTotal || 0, true)}</dd>` : ''}
    ${Number(o.sellerDiscountTotal || 0) > 0 ? `<dt>Seller-funded discount</dt><dd class="num">${money(o.sellerDiscountTotal, true)}</dd>` : ''}
    ${Number(o.platformOfferDiscount || 0) + Number(o.pointsDiscount || 0) > 0 ? `<dt>Platform-funded discount</dt><dd class="num">${money(Number(o.platformOfferDiscount || 0) + Number(o.pointsDiscount || 0), true)}</dd>` : ''}
    ${o.offerCode ? `<dt>Offer / coupon</dt><dd>${esc(o.offerCode)}${o.offerType ? ' · ' + esc(o.offerType) : ''}</dd>` : ''}
    ${o.giftCardCode ? `<dt>Gift card</dt><dd>${esc(o.giftCardCode)} · ${money(o.giftCardDiscount || 0, true)}</dd>` : ''}
    ${Number(o.pointsUsed || 0) > 0 ? `<dt>Reward points used</dt><dd>${num(o.pointsUsed)}</dd>` : ''}
    <dt>Placed</dt><dd>${esc(dateFmt(o.createdAt || o.date))}</dd>
    ${addrText ? `<dt>Delivery address</dt><dd>${esc(addrText)}</dd>` : ''}
  </dl>`;
  const refundsHtml = orderRefunds.length ? `<div class="detail-section-title">Refunds (${orderRefunds.length})</div><div class="customer-returns">${orderRefunds.map(r => `<div class="customer-return"><div class="customer-order-head"><span class="mono">${esc(r.id || '')}</span>${badge(r.status || '')}<strong>${money(r.amount || 0, true)}</strong></div><div class="cell-sub">${esc(dateFmt(r.createdAt))}${r.reason ? ' · ' + esc(r.reason) : ''}${r.actor ? ' · by ' + esc(r.actor) : ''}</div></div>`).join('')}</div>` : '';
  const subHtml = subs.length ? subs.map(so => `<div class="suborder"><div class="suborder-head"><span>${esc(so.id)}</span>${badge(so.status)}</div><div class="cell-sub">Vendor ${esc(vendorNameFor(so.vendorId))} (${esc(so.vendorId || '—')}) · Subtotal ${money(so.subtotal || 0)}${so.sellerDiscount ? ' · Seller discount ' + money(so.sellerDiscount, true) : ''}${so.commissionAmount != null ? ' · Commission ' + money(so.commissionAmount, true) + (so.commissionRate != null ? ' @ ' + Number(so.commissionRate).toFixed(2).replace(/\.00$/, '') + '%' : '') + ' · Payable ' + money(so.vendorPayableAmount || 0, true) : ''}</div><div class="order-subitems">${(Array.isArray(so.items) ? so.items : []).map(i => `<div class="order-subitem"><span>${esc(i.name || i.productId || 'Item')}${i.variantName ? ' · ' + esc(i.variantName) : ''}${i.sku ? ' · ' + esc(i.sku) : ''} × ${num(Number(i.qty) || 1)}</span><span>${money(i.lineTotal || (Number(i.unitPrice) || 0) * (Number(i.qty) || 1))}</span></div>`).join('') || '<span class="cell-sub">No line items recorded.</span>'}</div></div>`).join('') : '<p class="muted" style="font-size:12px;margin-top:12px">No vendor sub-orders recorded.</p>';
  const body = `${details}
    <div class="detail-section-title">Ordered products (${itemCount} line${itemCount === 1 ? '' : 's'} · ${num(unitCount)} unit${unitCount === 1 ? '' : 's'})</div>
    ${orderItemsHtml(items)}
    ${refundsHtml}
    <div class="detail-section-title">Fulfilment status</div>
    <div class="table-actions">${statuses.map(s => `<button class="btn ${s === 'CANCELLED' ? 'danger' : 'ghost'} sm" onclick="updateOrderStatus(${q(o.id)},${q(s)})">${s[0] + s.slice(1).toLowerCase()}</button>`).join('')}</div>
    <div class="detail-section-title">Vendor sub-orders (${subs.length})</div>
    ${subHtml}
    <div class="detail-section-title">Order timeline</div>
    ${orderTimelineHtml(o)}`;
  const footer = `<button class="btn ghost" onclick="closeModal()">Close</button>${customerKnown ? `<button class="btn ghost" onclick="viewCustomer(${q(customerEmail)})">${icon('users')} View customer</button>` : ''}<button class="btn ghost" onclick="openAdminInvoice(${q(o.id)})">${icon('download')} Invoice</button>`;
  openModal({ drawer: true, title: 'Order ' + o.id, subtitle: `${dateFmt(o.createdAt || o.date)} · ${itemCount} product line${itemCount === 1 ? '' : 's'}`, body, footer });
}
async function openAdminInvoice(orderId) { try { const r = await api('/api/orders/' + encodeURIComponent(orderId) + '/invoice?format=html'); const html = typeof r === 'string' ? r : JSON.stringify(r); const w = window.open('', '_blank'); if (w) { w.document.write(html); w.document.close(); } else { const blob = new Blob([html], { type: 'text/html' }); window.open(URL.createObjectURL(blob), '_blank'); } } catch (err) { toast(err.message || 'Invoice unavailable', 'error'); } }
async function updateOrderStatus(id, status) {
  try { await api('/api/admin/orders/' + encodeURIComponent(id) + '/status', { method: 'PUT', body: { status } }); closeModal(); await refreshAfterMutation('Order ' + id + ' updated to ' + status); } catch (err) { toast(err.message, 'error'); }
}

/* ---------- Payments ---------- */
function renderPayments() {
  const payments = arr('payments'); const recon = obj('recon'); const f = state.filters.payments;
  const statuses = ['All', ...uniqueBy(payments, p => p.status || 'INITIATED')]; const methods = ['All', ...uniqueBy(payments, p => p.method || 'OTHER')];
  const filtered = payments.filter(p => (f.status === 'All' || p.status === f.status) && (f.method === 'All' || p.method === f.method) && matches(p, ['id', 'orderId', 'provider', 'method', 'status', 'amount'], f.q)).slice().reverse();
  const pg = slicePage(filtered, 'payments', 10);
  return pageHead('Payments', 'Monitor payment capture, gateway fees and initiate refunds safely.', `${exportActionButtons('payments')}`) + partialErrors(['payments', 'recon']) +
    `<div class="metric-strip">${metric('Captured total', money(recon.capturedTotal || 0))}${metric('Refunded total', money(recon.refundedTotal || 0))}${metric('Gateway fees', money(recon.gatewayFees || 0))}${metric('Transactions', num(payments.length))}</div>
    <div class="panel"><div class="panel-head"><div class="toolbar" style="margin:0;flex:1"><div class="search-wrap">${icon('search')}<input class="input" placeholder="Search payment, order, provider…" aria-label="Search payments" value="${esc(f.q)}" oninput="setFilterValue('payments','q',this.value)" onkeydown="if(event.key==='Enter')applyFilter('payments')"></div><select class="input" aria-label="Filter by payment status" onchange="setFilterValue('payments','status',this.value);applyFilter('payments')">${statuses.map(s => `<option value="${esc(s)}" ${f.status === s ? 'selected' : ''}>${s === 'All' ? 'All statuses' : esc(s)}</option>`).join('')}</select><select class="input" aria-label="Filter by payment method" onchange="setFilterValue('payments','method',this.value);applyFilter('payments')">${methods.map(s => `<option value="${esc(s)}" ${f.method === s ? 'selected' : ''}>${s === 'All' ? 'All methods' : esc(s)}</option>`).join('')}</select><button class="btn ghost sm" onclick="applyFilter('payments')">Search</button></div><span class="result-count">${filtered.length} transaction${filtered.length === 1 ? '' : 's'}</span></div>
    ${pg.rows.length ? `<div class="table-wrap"><table class="data"><thead><tr><th>Payment</th><th>Order</th><th>Method</th><th>Amount</th><th>Gateway fee</th><th>Status</th><th>Created</th><th>Actions</th></tr></thead><tbody>${pg.rows.map(p => { const canRefund = ['CAPTURED', 'PARTIALLY_REFUNDED'].includes(String(p.status || '').toUpperCase()); return `<tr><td><div class="cell-main mono">${esc(p.id)}</div><div class="cell-sub">${esc(p.provider || 'Gateway')}</div></td><td class="mono">${esc(p.orderId || '—')}</td><td><span class="tag">${esc(p.method || '—')}</span></td><td class="num">${money(p.amount || 0, true)}</td><td class="num">${money(p.gatewayFee || 0, true)}</td><td>${badge(p.status)}</td><td class="cell-sub">${esc(dateFmt(p.createdAt))}</td><td><div class="table-actions"><button class="btn ghost sm" onclick="openPaymentDrawer(${q(p.id)})">${icon('eye')} View</button>${canRefund ? `<button class="btn danger sm" onclick="openRefundModal(${q(p.id)})">Refund</button>` : ''}</div></td></tr>`; }).join('')}</tbody></table></div><div class="panel-foot">${pager('payments', pg.page, pg.pages, pg.total)}</div>` : emptyBox('No payments match your filters', 'Payment transactions will appear after checkout.', 'card')}
    </div>`;
}
function openPaymentDrawer(id) {
  const p = arr('payments').find(x => x.id === id); if (!p) return toast('Payment not found', 'error'); const canRefund = ['CAPTURED', 'PARTIALLY_REFUNDED'].includes(String(p.status || '').toUpperCase());
  openModal({ drawer: true, title: 'Payment ' + p.id, subtitle: p.provider || '', body: `<dl class="kv"><dt>Payment ID</dt><dd class="mono">${esc(p.id)}</dd><dt>Order ID</dt><dd class="mono">${esc(p.orderId || '—')}</dd><dt>Provider</dt><dd>${esc(p.provider || '—')}</dd><dt>Provider payment</dt><dd class="mono">${esc(p.providerPaymentId || '—')}</dd><dt>Method</dt><dd>${esc(p.method || '—')}</dd><dt>Amount</dt><dd class="num">${money(p.amount || 0, true)}</dd><dt>Gateway fee</dt><dd class="num">${money(p.gatewayFee || 0, true)}</dd><dt>Status</dt><dd>${badge(p.status)}</dd><dt>Created</dt><dd>${esc(dateFmt(p.createdAt))}</dd>${p.failureReason ? `<dt>Failure reason</dt><dd>${esc(p.failureReason)}</dd>` : ''}</dl>`, footer: `<button class="btn ghost" onclick="closeModal()">Close</button>${canRefund ? `<button class="btn danger" onclick="openRefundModal(${q(p.id)})">${icon('wallet')} Issue refund</button>` : ''}` });
}
function openRefundModal(paymentId) {
  const p = arr('payments').find(x => x.id === paymentId); if (!p) return;
  openModal({ title: 'Issue refund', subtitle: 'Payment ' + paymentId + ' · ' + money(p.amount || 0, true), body: `<form id="refundForm" onsubmit="submitRefund(event,${q(paymentId)})"><div class="field"><label for="rfAmount">Refund amount (₹)</label><input class="input" id="rfAmount" type="number" min="0.01" step="0.01" max="${esc(Number(p.amount) || 0)}" placeholder="e.g. 500" required><span class="hint">Original captured amount: ${money(p.amount || 0, true)}</span></div><div class="field"><label for="rfReason">Reason</label><input class="input" id="rfReason" placeholder="Customer return, damaged item…"></div><p class="login-error" id="refundErr" role="alert"></p></form>`, footer: `<button class="btn ghost" onclick="closeModal()">Cancel</button><button class="btn danger" type="submit" form="refundForm">Issue refund</button>` });
}
async function submitRefund(e, paymentId) {
  e.preventDefault(); formError('refundErr', ''); const amount = Number($('rfAmount').value), reason = $('rfReason').value.trim() || 'Admin refund';
  if (!(amount > 0)) return formError('refundErr', 'Enter a valid refund amount.');
  try { await api('/api/payments/' + encodeURIComponent(paymentId) + '/refund', { method: 'POST', body: { amount, reason, idempotencyKey: 'adm_rf_' + Date.now() + '_' + Math.random().toString(16).slice(2) } }); closeModal(); await refreshAfterMutation('Refund processed successfully'); } catch (err) { formError('refundErr', err.message); }
}

/* ---------- Finance & Ledger ---------- */
function renderFinance() {
  const recon = obj('recon'); const ledger = obj('ledger'); const journals = Array.isArray(ledger.journals) ? ledger.journals : []; const f = state.filters.finance;
  const types = ['All', ...uniqueBy(journals, j => j.type || 'JOURNAL')];
  const filtered = journals.filter(j => (f.type === 'All' || j.type === f.type) && matches(j, ['id', 'type', 'description', 'referenceId', 'referenceType'], f.q)).slice().reverse();
  const pg = slicePage(filtered, 'finance', 8);
  const totalDebit = journals.flatMap(j => j.entries || []).reduce((a, e) => a + (Number(e.debit) || 0), 0);
  const totalCredit = journals.flatMap(j => j.entries || []).reduce((a, e) => a + (Number(e.credit) || 0), 0);
  if (state.errors.recon && !state.data.recon && state.errors.ledger && !state.data.ledger) return pageHead('Finance & Ledger', 'Double-entry ledger and reconciliation') + errorBox('Could not load finance data', state.errors.recon || state.errors.ledger);
  const stls = arr('settlements'); const settings = obj('settings'); const rules = obj('commissionRules'); const ratePct = Number(settings.commissionRate != null ? settings.commissionRate : 0.10) * 100;
  const liabilityStrip = `<div class="panel" style="margin-bottom:18px"><div class="panel-head"><div><h2>Automatic commission split &amp; tax liabilities</h2><p>Live ledger balances after captured orders and refunds — GST is split by place of supply</p></div>${badge(recon.ledgerBalanced === true ? 'Balanced' : recon.ledgerBalanced === false ? 'Review' : 'Pending')}</div><div class="panel-body"><div class="metric-strip" style="margin:0">${metric('Commission revenue', money(recon.commissionRevenue || 0, true))}${metric('GST payable', money(recon.taxPayable || 0, true))}${metric('CGST / SGST / IGST', money(recon.cgstPayable || 0, true) + ' / ' + money(recon.sgstPayable || 0, true) + ' / ' + money(recon.igstPayable || 0, true))}${metric('Vendor payable', money(recon.vendorPayableBalance || 0, true))}${metric('Shipping revenue', money(recon.shippingRevenue || 0, true))}${metric('Discount expense', money(recon.discountExpense || 0, true))}${metric('Gift card redemption (net)', money(recon.giftCardLiability || 0, true))}${metric('Rounding adjustment', money(recon.roundingAdjustment || 0, true))}</div></div></div>`;
  const settlementsPanel = `<div class="panel" style="margin-bottom:18px"><div class="panel-head"><div><h2>Commission &amp; vendor settlements</h2><p>Global default commission rate and dual-control approval / payout workflow</p></div><div class="table-actions"><button class="btn ghost sm" onclick="saveCommissionSetting()">${icon('check')} Save commission</button><button class="btn primary sm" onclick="openSettlementModal()">${icon('plus')} New settlement</button></div></div>
    <div class="panel-body" style="border-bottom:1px solid var(--line)"><div class="field" style="max-width:320px;margin:0"><label for="commissionRate">Global default commission (%)</label><input class="input" id="commissionRate" type="number" min="0" max="50" step="0.1" value="${esc(ratePct.toFixed(2).replace(/\.00$/, ''))}"><span class="hint">0–50%. Fallback when no product, category or vendor override applies. Used for new orders and settlements.</span></div></div>
    ${stls.length ? `<div class="table-wrap"><table class="data"><thead><tr><th>Settlement</th><th>Vendor</th><th>Period</th><th>Gross</th><th>Commission</th><th>Net payable</th><th>Status</th><th>Dual control trail</th><th>Actions</th></tr></thead><tbody>${stls.map(st => `<tr><td class="mono">${esc(st.id)}</td><td>${esc(st.vendorName || st.vendorId || '—')}</td><td class="cell-sub" style="white-space:nowrap">${esc(st.periodStart || '')} → ${esc(st.periodEnd || '')}</td><td class="num">${money(st.grossAmount || 0, true)}</td><td class="num">${money(st.commissionAmount || 0, true)}</td><td class="num"><strong>${money(st.netPayable || 0, true)}</strong></td><td>${badge(st.status)}</td><td class="cell-sub" style="min-width:185px;font-size:10.5px">${st.createdBy ? 'Created ' + esc(st.createdBy) : ''}${st.approvedBy ? '<br>Approved ' + esc(st.approvedBy) : ''}${st.paidBy ? '<br>Paid ' + esc(st.paidBy) + ' · ' + esc(st.payoutRef || '') : ''}</td><td><div class="table-actions">${st.status === 'DRAFT' ? `<button class="btn success sm" onclick="settlementAction(${q(st.id)},'approve')">${icon('check')} Approve</button>` : ''}${st.status === 'APPROVED' ? `<button class="btn primary sm" onclick="settlementAction(${q(st.id)},'payout')">${icon('wallet')} Release payout</button>` : ''}</div></td></tr>`).join('')}</tbody></table></div>` : '<div class="panel-body"><p class="cell-sub">No vendor settlements yet. Create one to start the dual-control approval and payout workflow.</p></div>'}
  </div>`;
  const payoutReqs = arr('payoutRequests');
  const payoutPanel = `<div class="panel" style="margin-bottom:18px"><div class="panel-head"><div><h2>Vendor payout requests</h2><p>Payout requests raised by vendors from captured payable — approve, reject or mark paid</p></div><button class="btn ghost sm" onclick="refreshData()">${icon('refresh')} Refresh</button></div>${payoutReqs.length ? `<div class="table-wrap"><table class="data"><thead><tr><th>Request</th><th>Vendor</th><th>Amount</th><th>Status</th><th>Requested</th><th>Trail</th><th>Actions</th></tr></thead><tbody>${payoutReqs.map(pr => `<tr><td><div class="cell-main mono">${esc(pr.id)}</div><div class="cell-sub">${esc(pr.note || '')}</div></td><td>${esc(pr.vendorName || pr.vendorId || '—')}</td><td class="num"><strong>${money(pr.amount || 0, true)}</strong></td><td>${badge(pr.status || 'REQUESTED')}</td><td class="cell-sub">${esc(dateFmt(pr.requestedAt))}<br>${esc(pr.requestedBy || '')}</td><td class="cell-sub">${pr.approvedBy ? 'Approved ' + esc(pr.approvedBy) + '<br>' : ''}${pr.paidBy ? 'Paid ' + esc(pr.paidBy) + ' · ' + esc(pr.providerRef || '') : ''}${pr.rejectionReason ? 'Rejected: ' + esc(pr.rejectionReason) : ''}</td><td><div class="table-actions">${String(pr.status || '').toUpperCase() === 'REQUESTED' ? `<button class="btn success sm" onclick="adminPayoutAction(${q(pr.id)},'APPROVED')">${icon('check')} Approve</button>` : ''}${['REQUESTED', 'APPROVED'].includes(String(pr.status || '').toUpperCase()) ? `<button class="btn danger sm" onclick="adminPayoutAction(${q(pr.id)},'REJECTED')">Reject</button>` : ''}${String(pr.status || '').toUpperCase() === 'APPROVED' ? `<button class="btn primary sm" onclick="adminPayoutAction(${q(pr.id)},'PAID')">Mark paid</button>` : ''}</div></td></tr>`).join('')}</tbody></table></div>` : '<div class="panel-body"><p class="muted" style="font-size:12px">No vendor payout requests yet.</p></div>'}</div>`;
  return pageHead('Finance & Ledger', 'Double-entry ledger integrity, commission flows and reconciliation.', `${exportActionButtons('ledger')}<button class="btn primary" onclick="refreshData()">${icon('refresh')} Refresh reconciliation</button>`) + partialErrors(['recon', 'ledger', 'settlements', 'settings', 'commissionRules', 'returns', 'refunds']) +
    `<div class="metric-strip">${metric('Captured', money(recon.capturedTotal || 0, true))}${metric('Refunded', money(recon.refundedTotal || 0, true))}${metric('Gateway fees', money(recon.gatewayFees || 0, true))}${metric('Journals', num(journals.length))}</div>
    <div class="recon-banner ${recon.ledgerBalanced === false ? 'bad' : ''}">${icon(recon.ledgerBalanced === false ? 'alert' : 'shield')}<div><strong>${recon.ledgerBalanced === true ? 'Ledger is balanced' : recon.ledgerBalanced === false ? 'Ledger needs review' : 'Reconciliation status unavailable'}</strong><div style="font-weight:400;opacity:.9">Total debits ${money(totalDebit, true)} · Total credits ${money(totalCredit, true)}${recon.ledgerDebit != null ? ` · Reconciled debit ${money(recon.ledgerDebit, true)} / credit ${money(recon.ledgerCredit, true)}` : ''}</div></div></div>
    ${adminFinanceCharts()}
    ${financeSettingsPanel(settings)}
    ${liabilityStrip}
    ${commissionRulesPanel(rules)}
    ${settlementsPanel}
    ${payoutPanel}
    <div class="panel"><div class="panel-head"><div class="toolbar" style="margin:0;flex:1"><div class="search-wrap">${icon('search')}<input class="input" placeholder="Search journal, reference, description…" aria-label="Search ledger journals" value="${esc(f.q)}" oninput="setFilterValue('finance','q',this.value)" onkeydown="if(event.key==='Enter')applyFilter('finance')"></div><select class="input" aria-label="Filter by journal type" onchange="setFilterValue('finance','type',this.value);applyFilter('finance')">${types.map(t => `<option value="${esc(t)}" ${f.type === t ? 'selected' : ''}>${t === 'All' ? 'All journal types' : esc(t)}</option>`).join('')}</select><button class="btn ghost sm" onclick="applyFilter('finance')">Search</button></div><span class="result-count">${filtered.length} journal${filtered.length === 1 ? '' : 's'}</span></div>
    ${pg.rows.length ? `${pg.rows.map(j => { const expanded = state.expandedJournals.has(j.id); const jd = (j.entries || []).reduce((a, e) => a + (Number(e.debit) || 0), 0); const jc = (j.entries || []).reduce((a, e) => a + (Number(e.credit) || 0), 0); return `<div class="journal"><div class="journal-head" role="button" tabindex="0" onclick="toggleJournal(${q(j.id)})" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();toggleJournal(${q(j.id)})}"><div class="journal-title">${badge(j.type || 'JOURNAL')}<strong>${esc(j.description || j.type || 'Journal entry')}</strong><small>${esc(j.id)}${j.referenceType ? ' · ' + esc(j.referenceType) + ' ' + esc(j.referenceId || '') : ''} · ${esc(dateFmt(j.createdAt))}</small></div><div class="table-actions"><span class="cell-sub">Dr ${money(jd, true)} / Cr ${money(jc, true)}</span>${icon('down', 'chevron ' + (expanded ? 'open' : ''))}</div></div>${expanded ? `<div class="journal-entries"><table class="entries-table"><thead><tr><th>Account</th><th>Debit</th><th>Credit</th><th>Vendor</th></tr></thead><tbody>${(j.entries || []).map(e => `<tr><td><strong>${esc(e.accountCode || e.accountId || 'Account')}</strong></td><td class="num">${Number(e.debit) ? money(e.debit, true) : '—'}</td><td class="num">${Number(e.credit) ? money(e.credit, true) : '—'}</td><td>${esc(e.vendorId || '—')}</td></tr>`).join('')}</tbody></table></div>` : ''}</div>`; }).join('')}<div class="panel-foot">${pager('finance', pg.page, pg.pages, pg.total)}</div>` : emptyBox('No ledger journals match your filters', 'Journal entries are created by payment, commission and refund activity.', 'ledger')}
    </div>`;
}
async function adminPayoutAction(id, status) {
  const body = { status }; if (status === 'REJECTED') { const reason = prompt('Rejection reason:', 'Payout details need review'); if (reason === null) return; body.reason = reason; }
  if (status === 'PAID') { const ref = prompt('Bank payout reference:', 'NEFT-' + Date.now()); if (ref === null) return; body.providerRef = ref; }
  if (status === 'APPROVED' && !confirm('Approve payout request ' + id + '?')) return;
  try { await api('/api/admin/finance/payout-requests/' + encodeURIComponent(id), { method: 'PUT', body }); await refreshAfterMutation('Payout request ' + id + ' updated to ' + status.toLowerCase()); } catch (err) { toast(err.message || 'Could not update payout request', 'error'); }
}
function toggleJournal(id) { if (state.expandedJournals.has(id)) state.expandedJournals.delete(id); else state.expandedJournals.add(id); renderContent(); }
function financeSettingsPanel(settings) {
  const gstPct = Number((settings.gstRate != null ? settings.gstRate : 0.05) * 100);
  const rp = obj('returnPolicy'); const sv = obj('serviceability');
  return `<div class="panel" style="margin-bottom:18px"><div class="panel-head"><div><h2>Tax, returns &amp; delivery policy</h2><p>GST invoicing, return window and pincode serviceability rules</p></div><button class="btn ghost sm" onclick="saveBusinessSettings()">${icon('check')} Save policy</button></div><div class="panel-body"><div class="form-grid"><div class="field"><label for="bsGstRate">GST rate (%)</label><input class="input" id="bsGstRate" type="number" min="0" max="28" step="0.1" value="${gstPct}"></div><div class="field"><label for="bsGstin">Seller GSTIN</label><input class="input" id="bsGstin" value="${esc(settings.gstin || '')}" placeholder="27AAAAA0000A1Z5"></div><div class="field"><label for="bsLegalName">Legal seller name</label><input class="input" id="bsLegalName" value="${esc(settings.legalName || '')}"></div><div class="field"><label for="bsSellerState">Seller state</label><input class="input" id="bsSellerState" value="${esc(settings.sellerState || 'Maharashtra')}"></div><div class="field"><label for="bsInvoicePrefix">Invoice prefix</label><input class="input" id="bsInvoicePrefix" value="${esc(settings.invoicePrefix || 'QV/INV')}"></div><div class="field"><label for="bsReturnDays">Return window (days)</label><input class="input" id="bsReturnDays" type="number" min="0" max="60" step="1" value="${Number(settings.returnWindowDays != null ? settings.returnWindowDays : (rp.windowDays || 7))}"></div><div class="field"><label for="bsCodEnabled" style="display:flex;align-items:center;gap:8px;font-weight:500"><input type="checkbox" id="bsCodEnabled" ${sv.codEnabled !== false ? 'checked' : ''}> Cash on Delivery enabled</label></div><div class="field"><label for="bsCurrency">Store currency</label><input class="input" id="bsCurrency" value="${esc(settings.currency || 'INR')}" maxlength="3"></div><div class="field"><label for="bsCodLimit">COD eligibility limit (₹)</label><input class="input" id="bsCodLimit" type="number" min="0" step="1" value="${Number(sv.codLimit != null ? sv.codLimit : 100000)}"></div><div class="field"><label for="bsRestricted">Non-serviceable PIN prefixes (comma separated)</label><input class="input" id="bsRestricted" value="${esc((sv.restrictedPrefixes || []).join(', '))}" placeholder="e.g. 19, 79"></div><div class="field"><label for="bsShipFlat">Flat delivery fee (₹)</label><input class="input" id="bsShipFlat" type="number" min="0" max="10000" step="1" value="${Number((settings.shippingPolicy || {}).flatFee != null ? settings.shippingPolicy.flatFee : 79)}"></div><div class="field"><label for="bsShipFree">Free delivery threshold (₹)</label><input class="input" id="bsShipFree" type="number" min="0" step="50" value="${Number((settings.shippingPolicy || {}).freeThreshold != null ? settings.shippingPolicy.freeThreshold : 999)}"><span class="hint">Orders at or above this subtotal ship free.</span></div><div class="field"><label style="display:flex;align-items:center;gap:8px;font-weight:500"><input type="checkbox" id="bsFreeShipOn" ${((settings.shippingPolicy || {}).freeShippingEnabled !== false) ? 'checked' : ''}> Free-delivery threshold enabled</label></div></div></div></div>`;
}
async function saveBusinessSettings() {
  try {
    const body = { gstRate: Number($('bsGstRate').value) / 100, gstin: $('bsGstin').value.trim().toUpperCase(), legalName: $('bsLegalName').value.trim(), sellerState: $('bsSellerState').value.trim(), invoicePrefix: $('bsInvoicePrefix').value.trim(), currency: String(($('bsCurrency') || {}).value || 'INR').trim().toUpperCase(), returnWindowDays: Number($('bsReturnDays').value), serviceability: { codEnabled: !!($('bsCodEnabled') || {}).checked, codLimit: Number($('bsCodLimit').value), restrictedPrefixes: $('bsRestricted').value.split(',').map(x => x.trim()).filter(Boolean) }, shippingPolicy: { flatFee: Number($('bsShipFlat').value) || 0, freeThreshold: Number($('bsShipFree').value) || 0, freeShippingEnabled: $('bsFreeShipOn').checked } };
    await api('/api/admin/settings', { method: 'PUT', body }); await refreshAfterMutation('Tax, returns & delivery policy saved');
  } catch (err) { toast(err.message || 'Could not save policy', 'error'); }
}
function commissionRulesPanel(rules) {
  const c = catalogCtx(); const products = arr('products');
  const cats = (c.categories && c.categories.length) ? c.categories.slice() : uniqueBy(products, p => p.cat || 'General');
  for (const p of products) if (p.cat && !cats.includes(p.cat)) cats.push(p.cat);
  const vendors = arr('vendors').length ? arr('vendors') : arr('kyc');
  const catRates = (rules && rules.categoryRates) || {}; const vendorRates = (rules && rules.vendorRates) || {}; const overrides = Array.isArray(rules && rules.productOverrides) ? rules.productOverrides : [];
  const catInputs = cats.map(cat => `<div class="field"><label for="crCat${cats.indexOf(cat)}">${esc(cat)}</label><input class="input cr-cat-input" id="crCat${cats.indexOf(cat)}" data-cat="${esc(cat)}" type="number" min="0" max="50" step="0.1" value="${catRates[cat] != null ? esc(Number(catRates[cat])) : ''}" placeholder="Inherit global ${Number((rules && rules.globalRate) != null ? rules.globalRate : Number((obj('settings').commissionRate || 0.10) * 100)).toFixed(2).replace(/\.00$/, '')}%"></div>`).join('');
  const vendorInputs = vendors.map((v, i) => `<div class="field"><label for="crVen${i}">${esc(v.name || v.id)} <span class="hint" style="display:inline">(${esc(v.id)})</span></label><input class="input cr-vendor-input" id="crVen${i}" data-vendor="${esc(v.id)}" type="number" min="0" max="50" step="0.1" value="${vendorRates[v.id] != null ? esc(Number(vendorRates[v.id])) : ''}" placeholder="Inherit category / global"></div>`).join('');
  return `<div class="panel" style="margin-bottom:18px"><div class="panel-head"><div><h2>Commission rules &amp; automatic split</h2><p>Hierarchy: product override → category override → vendor override → global default. Split runs automatically at order confirmation and capture.</p></div><button class="btn ghost sm" onclick="saveCommissionRules()">${icon('check')} Save commission rules</button></div>
    <div class="panel-body"><div class="notice" style="margin:0 0 14px;line-height:1.6">Leave a field blank to inherit the next level. Overrides accept 0–50%. Product prices are GST-inclusive. At checkout the included GST is back-calculated per product and posted to CGST/SGST (intra-state) or IGST (inter-state); refunds reverse vendor payable, platform commission, included GST, shipping and discounts proportionally. Demo ledger only — no live GST filing adapter is claimed.</div>
      <h3 style="font-size:13px;margin:0 0 8px">Category overrides (%)</h3><div class="form-grid">${catInputs || '<p class="muted">No categories found</p>'}</div>
      <div class="divider"></div><h3 style="font-size:13px;margin:0 0 8px">Vendor overrides (%)</h3><div class="form-grid">${vendorInputs || '<p class="muted">No vendors found</p>'}</div>
      <div class="divider"></div><h3 style="font-size:13px;margin:0 0 8px">Product overrides (${overrides.length})</h3>${overrides.length ? `<div class="table-wrap"><table class="data"><thead><tr><th>Product</th><th>Vendor</th><th>Category</th><th>Commission</th><th>Action</th></tr></thead><tbody>${overrides.map(x => `<tr><td><div class="cell-main">${esc(x.name || x.productId || '—')}</div><div class="cell-sub mono">${esc(x.productId || '')}</div></td><td>${esc(x.vendorId || '—')}</td><td>${esc(x.cat || '—')}</td><td class="num"><strong>${Number(x.commissionRate).toFixed(2).replace(/\.00$/, '')}%</strong></td><td><button class="btn ghost sm" onclick="editProductModal(${q(x.productId)})">${icon('edit')} Edit product</button></td></tr>`).join('')}</tbody></table></div>` : '<p class="muted" style="font-size:12px">No product-level overrides yet. Edit any product to set a per-product commission.</p>'}
    </div></div>`;
}
async function saveCommissionSetting() {
  const el = $('commissionRate'); if (!el) return; const pct = Number(el.value);
  if (!(pct >= 0 && pct <= 50)) return toast('Commission rate must be between 0 and 50%', 'error');
  try { await api('/api/admin/commission-rules', { method: 'PUT', body: { globalRate: pct } }); await refreshAfterMutation('Global commission updated to ' + pct + '%'); }
  catch (err) { toast(err.message || 'Could not update commission rate', 'error'); }
}
async function saveCommissionRules() {
  const pct = Number(($('commissionRate') || {}).value);
  if (!(pct >= 0 && pct <= 50)) return toast('Global commission must be between 0 and 50%', 'error');
  const categoryRates = {}; let invalid = '';
  document.querySelectorAll('.cr-cat-input').forEach(el => { const raw = String(el.value || '').trim(); if (!raw) return; const n = Number(raw); if (!(n >= 0 && n <= 50)) { invalid = invalid || ('Category ' + (el.dataset.cat || '') + ' commission must be 0–50%'); return; } categoryRates[el.dataset.cat] = Math.round(n * 100) / 100; });
  if (invalid) return toast(invalid, 'error');
  const vendorRates = {};
  document.querySelectorAll('.cr-vendor-input').forEach(el => { const raw = String(el.value || '').trim(); if (!raw) return; const n = Number(raw); if (!(n >= 0 && n <= 50)) { invalid = invalid || ('Vendor ' + (el.dataset.vendor || '') + ' commission must be 0–50%'); return; } vendorRates[el.dataset.vendor] = Math.round(n * 100) / 100; });
  if (invalid) return toast(invalid, 'error');
  try { await api('/api/admin/commission-rules', { method: 'PUT', body: { globalRate: pct, categoryRates, vendorRates } }); await refreshAfterMutation('Commission rules saved'); }
  catch (err) { toast(err.message || 'Could not save commission rules', 'error'); }
}
function openSettlementModal() {
  const vendors = arr('vendors'); const today = new Date().toISOString().slice(0, 10);
  if (!vendors.length) return toast('No vendors available', 'error');
  openModal({ title: 'Create vendor settlement', subtitle: 'Compute payable from captured orders in the selected period', body: `<form id="settlementForm" onsubmit="submitSettlement(event)"><div class="field"><label for="stlVendor">Vendor</label><select class="input" id="stlVendor">${vendors.map(v => `<option value="${esc(v.id)}">${esc(v.name || v.id)} · ${esc(v.id)}</option>`).join('')}</select></div><div class="form-grid"><div class="field"><label for="stlStart">Period start</label><input class="input" id="stlStart" type="date" value="${today}" required></div><div class="field"><label for="stlEnd">Period end</label><input class="input" id="stlEnd" type="date" value="${today}" required></div></div><p class="cell-sub" style="line-height:1.6">Gross = vendor sub-order subtotals in the period. Commission = gross × current platform rate. Refunds are deducted at the vendor share. After creation, a different user must approve it and a user other than the approver must release the payout.</p><p class="login-error" id="stlErr" role="alert"></p></form>`, footer: `<button class="btn ghost" onclick="closeModal()">Cancel</button><button class="btn primary" type="submit" form="settlementForm">Create draft settlement</button>` });
}
async function submitSettlement(e) {
  e.preventDefault(); formError('stlErr', '');
  try {
    const stl = await api('/api/admin/finance/settlements', { method: 'POST', body: { vendorId: $('stlVendor').value, periodStart: $('stlStart').value, periodEnd: $('stlEnd').value } });
    closeModal(); await refreshAfterMutation('Settlement ' + (stl.id || '') + ' created (' + money(stl.netPayable || 0, true) + ')');
  } catch (err) { formError('stlErr', err.message || 'Could not create settlement'); }
}
async function settlementAction(id, action) {
  let body = {};
  if (action === 'approve' && !confirm('Approve settlement ' + id + '? Dual control requires you to be a different user than the creator.')) return;
  if (action === 'payout') {
    const ref = prompt('Provider payout reference (e.g. NEFT/UTR number):', 'NEFT-' + Date.now());
    if (ref === null) return; body = { providerRef: ref };
  }
  try { await api('/api/admin/finance/settlements/' + encodeURIComponent(id) + '/' + action, { method: 'POST', body }); await refreshAfterMutation(action === 'approve' ? 'Settlement approved' : 'Payout released'); }
  catch (err) { toast(err.message || 'Action failed', 'error'); }
}
function exportLedger() {
  const journals = Array.isArray(obj('ledger').journals) ? obj('ledger').journals : [];
  const rows = journals.flatMap(j => (j.entries || []).map(e => ({ journalId: j.id, journalType: j.type, description: j.description, referenceType: j.referenceType || '', referenceId: j.referenceId || '', createdAt: j.createdAt || '', accountCode: e.accountCode || e.accountId, debit: e.debit || 0, credit: e.credit || 0, vendorId: e.vendorId || '' })));
  exportRows('qvanto-ledger-' + new Date().toISOString().slice(0, 10) + '.csv', rows, 'No ledger entries to export');
}

/* ---------- Marketing ---------- */
function setMarketingTab(tab) { state.marketingTab = tab; renderContent(); }
function renderMarketing() {
  const sub = state.marketingTab || 'coupons'; const coupons = arr('coupons'), campaigns = arr('campaigns'), giftCards = arr('giftCards'), rewards = arr('rewards');
  const adData = obj('adPrograms'), adCampaigns = Array.isArray(adData.reports) ? adData.reports : (Array.isArray(adData.campaigns) ? adData.campaigns : []);
  const subData = obj('subPrograms'), plans = Array.isArray(subData.plans) ? subData.plans : [], subs = Array.isArray(subData.subscriptions) ? subData.subscriptions : [], billings = Array.isArray(subData.billings) ? subData.billings : [];
  const dsData = obj('dropshipPrograms'), dsSuppliers = Array.isArray(dsData.suppliers) ? dsData.suppliers : [], dsOrders = Array.isArray(dsData.orders) ? dsData.orders : [];
  const resData = obj('resellers'), affiliates = Array.isArray(resData.affiliates) ? resData.affiliates : [], earnings = Array.isArray(resData.earnings) ? resData.earnings : [];
  const obData = obj('outbox'), outbox = Array.isArray(obData.outbox) ? obData.outbox : [];
  const tabs = [['coupons', 'Coupons', coupons.length], ['campaigns', 'Campaigns', campaigns.length], ['giftcards', 'Gift Cards', giftCards.length], ['loyalty', 'Loyalty', rewards.length], ['ads', 'Ads', adCampaigns.length], ['subscriptions', 'Plans', plans.length], ['dropship', 'Dropship', dsOrders.length], ['resellers', 'Resellers', earnings.length], ['outbox', 'Outbox', outbox.length]];
  let content = '';
  if (sub === 'coupons') {
    content = `<div class="panel"><div class="panel-head"><div><h2>Coupon codes</h2><p>Discount rules, usage limits and redemption guards</p></div><button class="btn primary sm" onclick="openCouponModal()">${icon('plus')} New coupon</button></div>${coupons.length ? `<div class="table-wrap"><table class="data"><thead><tr><th>Code</th><th>Name</th><th>Type</th><th>Value</th><th>Minimum order</th><th>Scope</th><th>Stack</th><th>Usage</th><th>Per user</th><th>Status</th></tr></thead><tbody>${coupons.map(c => `<tr><td><span class="tag" style="font-weight:700">${esc(c.code || '—')}</span></td><td>${esc(c.name || '—')}</td><td>${esc(c.type || '—')}</td><td class="num">${String(c.type) === 'PERCENT' ? esc(c.value) + '%' : money(c.value || 0)}</td><td>${money(c.minOrder || 0)}</td><td class="cell-sub">${[(c.applicableProductIds || []).length ? 'products: ' + c.applicableProductIds.join(', ') : '', (c.applicableCategories || []).length ? 'categories: ' + c.applicableCategories.join(', ') : '', (c.applicableVendorIds || []).length ? 'vendors: ' + c.applicableVendorIds.join(', ') : '', c.firstOrderOnly ? 'first order only' : ''].filter(Boolean).join(' · ') || 'All items'}</td><td>${c.stackable ? badge('YES') : badge('NO')}</td><td>${num(c.usedCount || 0)}${c.usageLimit != null ? ' / ' + num(c.usageLimit) : ''}</td><td>${num(c.perUserLimit || 1)}</td><td>${badge(c.active ? 'ACTIVE' : 'INACTIVE')}</td></tr>`).join('')}</tbody></table></div>` : emptyBox('No coupons yet', 'Create a promotional code to boost conversions.', 'tag', `<button class="btn primary sm" onclick="openCouponModal()">New coupon</button>`)}</div>`;
  } else if (sub === 'campaigns') {
    content = `<div class="panel"><div class="panel-head"><div><h2>Marketing campaigns</h2><p>Flash sales, seasonal, category and brand campaigns</p></div><button class="btn primary sm" onclick="openCampaignModal()">${icon('plus')} New campaign</button></div>${campaigns.length ? `<div class="table-wrap"><table class="data"><thead><tr><th>Campaign</th><th>Type</th><th>Discount</th><th>Status</th><th>Schedule</th><th>Created</th><th>Actions</th></tr></thead><tbody>${campaigns.map(c => `<tr><td><div class="cell-main">${esc(c.name || '—')}</div><div class="cell-sub mono">${esc(c.id || '')}</div></td><td><span class="tag">${esc(c.type || '—')}</span></td><td class="num">${esc(c.discountPercent ?? 0)}%</td><td>${badge(c.active ? 'ACTIVE' : 'PAUSED')}${c.scheduleState ? `<div class="cell-sub">${esc(c.scheduleState)}</div>` : ''}</td><td class="cell-sub">${c.startAt ? 'From ' + esc(c.startAt) : 'Always on'}${c.endAt ? '<br>To ' + esc(c.endAt) : ''}${c.pausedManually ? '<br>Paused by admin' : ''}</td><td class="cell-sub">${esc(dateFmt(c.createdAt))}</td><td><div class="table-actions"><button class="btn ghost sm" onclick="openCampaignModal(${q(c.id)})">${icon('edit')} Edit</button><button class="btn ghost sm" onclick="toggleCampaign(${q(c.id)}, ${!c.active})">${c.active ? 'Pause' : 'Activate'}</button></div></td></tr>`).join('')}</tbody></table></div>` : emptyBox('No campaigns yet', 'Create a campaign to promote products and events.', 'tag', `<button class="btn primary sm" onclick="openCampaignModal()">New campaign</button>`)}</div>`;
  } else if (sub === 'giftcards') {
    content = `<div class="panel"><div class="panel-head"><div><h2>Gift cards</h2><p>Prepaid store credit redeemable at checkout</p></div><button class="btn primary sm" onclick="openGiftCardModal()">${icon('plus')} New gift card</button></div>${giftCards.length ? `<div class="table-wrap"><table class="data"><thead><tr><th>Code</th><th>Name</th><th>Initial value</th><th>Balance</th><th>Status</th><th>Created</th></tr></thead><tbody>${giftCards.map(g => `<tr><td><span class="tag" style="font-weight:700">${esc(g.code || '—')}</span></td><td>${esc(g.name || '—')}</td><td class="num">${money(g.initialBalance || 0)}</td><td class="num"><strong>${money(g.balance || 0)}</strong></td><td>${badge(g.active ? 'ACTIVE' : 'USED')}</td><td class="cell-sub">${esc(dateFmt(g.createdAt))}</td></tr>`).join('')}</tbody></table></div>` : emptyBox('No gift cards yet', 'Issue a gift card code customers can apply at checkout.', 'card', `<button class="btn primary sm" onclick="openGiftCardModal()">New gift card</button>`)}</div>`;
  } else if (sub === 'ads') {
    content = `<div class="panel"><div class="panel-head"><div><h2>Sponsored ad campaigns</h2><p>Budget, CPC, impressions, clicks and campaign health</p></div><button class="btn primary sm" onclick="openAdModal()">${icon('plus')} New ad campaign</button></div>${adCampaigns.length ? `<div class="table-wrap"><table class="data"><thead><tr><th>Campaign</th><th>Type</th><th>Budget</th><th>Spent</th><th>CPC</th><th>Impr.</th><th>Clicks</th><th>CTR</th><th>Status</th><th>Action</th></tr></thead><tbody>${adCampaigns.map(c => `<tr><td><div class="cell-main">${esc(c.name || 'Campaign')}</div><div class="cell-sub mono">${esc(c.id || '')} · vendor ${esc(c.vendorId || '—')}</div></td><td><span class="tag">${esc(c.type || '—')}</span></td><td class="num">${money(c.budget || 0)}</td><td class="num">${money(c.spent || 0)}</td><td class="num">${money(c.cpc || 0, true)}</td><td class="num">${num(c.impressions || 0)}</td><td class="num">${num(c.clicks || 0)}</td><td class="num">${esc(c.ctr ?? 0)}%</td><td>${badge(c.status || 'ACTIVE')}</td><td><button class="btn ghost sm" onclick="toggleAdCampaign(${q(c.id)},'${c.status === 'ACTIVE' ? 'PAUSED' : 'ACTIVE'}')">${c.status === 'ACTIVE' ? 'Pause' : 'Activate'}</button></td></tr>`).join('')}</tbody></table></div>` : emptyBox('No ad campaigns yet', 'Create a sponsored product campaign with budget and CPC caps.', 'tag', `<button class="btn primary sm" onclick="openAdModal()">New ad campaign</button>`)}</div>`;
  } else if (sub === 'subscriptions') {
    content = `<div class="grid-2" style="margin-bottom:18px"><div class="panel"><div class="panel-head"><div><h2>Membership plans</h2><p>Recurring plans available on storefront wallet</p></div><button class="btn primary sm" onclick="openPlanModal()">${icon('plus')} New plan</button></div>${plans.length ? `<div class="table-wrap"><table class="data"><thead><tr><th>Plan</th><th>Code</th><th>Monthly price</th><th>Status</th></tr></thead><tbody>${plans.map(p => `<tr><td class="cell-main">${esc(p.name || '—')}</td><td class="mono">${esc(p.code || p.id || '')}</td><td class="num">${money(p.monthlyPrice || 0)}</td><td>${badge(p.active === false ? 'INACTIVE' : 'ACTIVE')}</td></tr>`).join('')}</tbody></table></div>` : `<div class="panel-body"><p class="muted" style="font-size:12px">No membership plans configured yet.</p></div>`}</div><div class="panel"><div class="panel-head"><div><h2>Active subscriptions</h2><p>Customer memberships and billing history</p></div><span class="result-count">${subs.length} subscription${subs.length === 1 ? '' : 's'}</span></div>${subs.length ? `<div class="table-wrap"><table class="data"><thead><tr><th>Subscription</th><th>User</th><th>Plan</th><th>Status</th><th>Next billing</th></tr></thead><tbody>${subs.slice().reverse().map(x => `<tr><td class="mono">${esc(x.id || '')}</td><td class="cell-sub">${esc(x.userId || '')}</td><td>${esc((plans.find(p => p.id === x.planId) || {}).name || x.planId || '—')}</td><td>${badge(x.status || 'ACTIVE')}</td><td class="cell-sub">${esc(dateFmt(x.nextBillingAt))}</td></tr>`).join('')}</tbody></table></div>` : `<div class="panel-body"><p class="muted" style="font-size:12px">No subscriptions yet.</p></div>`}<div class="panel-foot">${billings.length} billing record${billings.length === 1 ? '' : 's'}</div></div></div>`;
  } else if (sub === 'dropship') {
    content = `<div class="panel" style="margin-bottom:18px"><div class="panel-head"><div><h2>Dropship suppliers</h2><p>Connected suppliers and forwarded orders</p></div><div class="table-actions"><button class="btn ghost sm" onclick="openDropshipSupplierModal()">${icon('plus')} Add supplier</button><button class="btn primary sm" onclick="openDropshipForwardModal()">${icon('plus')} Forward order</button></div></div>${dsSuppliers.length ? `<div class="table-wrap"><table class="data"><thead><tr><th>Supplier</th><th>Vendor</th><th>Status</th><th>Created</th></tr></thead><tbody>${dsSuppliers.map(x => `<tr><td><div class="cell-main">${esc(x.name || x.id || 'Supplier')}</div><div class="cell-sub mono">${esc(x.id || '')}</div></td><td>${esc(x.vendorId || '—')}</td><td>${badge(x.status || 'CONNECTED')}</td><td class="cell-sub">${esc(dateFmt(x.createdAt))}</td></tr>`).join('')}</tbody></table></div>` : `<div class="panel-body"><p class="muted" style="font-size:12px">No dropship suppliers yet.</p></div>`}</div><div class="panel"><div class="panel-head"><div><h2>Dropship orders</h2><p>Orders forwarded to suppliers</p></div><span class="result-count">${dsOrders.length} order${dsOrders.length === 1 ? '' : 's'}</span></div>${dsOrders.length ? `<div class="table-wrap"><table class="data"><thead><tr><th>Dropship order</th><th>Supplier</th><th>Order</th><th>Status</th><th>Tracking</th><th>Action</th></tr></thead><tbody>${dsOrders.map(x => `<tr><td class="mono">${esc(x.id || '')}</td><td>${esc(x.supplierId || '—')}</td><td class="mono">${esc(x.orderId || '—')}</td><td>${badge(x.status || 'FORWARDED')}</td><td class="mono">${esc(x.trackingNumber || '—')}</td><td><button class="btn ghost sm" onclick="updateDropshipStatus(${q(x.id)})">Update status</button></td></tr>`).join('')}</tbody></table></div>` : emptyBox('No dropship orders', 'Forward a customer order to a connected supplier.', 'truck')}</div>`;
  } else if (sub === 'resellers') {
    content = `<div class="panel"><div class="panel-head"><div><h2>Reseller &amp; referral program</h2><p>Affiliate codes, attributed orders and commission payouts</p></div><span class="result-count">${affiliates.length} affiliate${affiliates.length === 1 ? '' : 's'} · ${money(resData.totalCommission || 0)} earned · ${money(resData.paidCommission || 0)} paid</span></div>${affiliates.length ? `<div class="table-wrap"><table class="data"><thead><tr><th>Reseller</th><th>Code</th><th>Signups</th><th>Status</th><th>Joined</th></tr></thead><tbody>${affiliates.map(a => `<tr><td class="cell-sub">${esc(a.userId || '—')}</td><td class="mono">${esc(a.referralCode || '—')}</td><td class="num">${num(a.signups || 0)}</td><td>${badge(a.status || 'ACTIVE')}</td><td class="cell-sub">${esc(dateFmt(a.createdAt))}</td></tr>`).join('')}</tbody></table></div>` : `<div class="panel-body"><p class="muted" style="font-size:12px">No affiliates registered yet.</p></div>`}</div><div class="panel" style="margin-top:18px"><div class="panel-head"><div><h2>Commission ledger</h2><p>Approve or mark referral payouts as paid</p></div></div>${earnings.length ? `<div class="table-wrap"><table class="data"><thead><tr><th>Earning</th><th>Reseller</th><th>Order</th><th>Commission</th><th>Status</th><th>Payout ref</th><th>Action</th></tr></thead><tbody>${earnings.slice().reverse().map(e => `<tr><td class="mono">${esc(e.id || '')}</td><td class="cell-sub">${esc(e.resellerEmail || '')}</td><td class="mono">${esc(e.orderId || '')}</td><td class="num">${money(e.commission || 0, true)}</td><td>${badge(e.status || 'PENDING')}</td><td class="cell-sub mono">${esc(e.payoutRef || '—')}</td><td><div class="table-actions">${e.status !== 'PAID' ? `<button class="btn success sm" onclick="markResellerPaid(${q(e.id)})">Mark paid</button>` : ''}${e.status === 'PENDING' ? `<button class="btn ghost sm" onclick="updateResellerStatus(${q(e.id)},'APPROVED')">Approve</button>` : ''}</div></td></tr>`).join('')}</tbody></table></div>` : `<div class="panel-body"><p class="muted" style="font-size:12px">No referral commissions recorded yet.</p></div>`}</div>`;
  } else if (sub === 'outbox') {
    content = `<div class="notice" style="margin-bottom:14px">External channels (Email, SMS, WhatsApp, Push) require LIVE/SANDBOX credentials in <strong>Integrations</strong>. In DEMO mode messages are queued in the outbox with consent enforcement.</div><div class="panel"><div class="panel-head"><div><h2>Notification outbox</h2><p>Recent in-app, email, SMS and push dispatches with consent status</p></div><span class="result-count">${outbox.length} event${outbox.length === 1 ? '' : 's'}</span></div>${outbox.length ? `<div class="table-wrap"><table class="data"><thead><tr><th>Recipient</th><th>Channel</th><th>Template</th><th>Status</th><th>Created</th></tr></thead><tbody>${outbox.slice(0, 60).map(o => `<tr><td class="cell-sub">${esc(o.userId || '—')}</td><td><span class="tag">${esc(o.channel || 'IN_APP')}</span></td><td class="mono">${esc(o.template || '—')}</td><td>${badge(o.status || 'QUEUED')}</td><td class="cell-sub">${esc(dateFmt(o.createdAt))}</td></tr>`).join('')}</tbody></table></div>` : emptyBox('No outbox events yet', 'Order notifications, support replies and refunds will appear here.', 'bell')}</div>`;
  } else if (sub === 'loyalty') {
    content = `<div class="grid-2 equal" style="margin-bottom:18px"><div class="panel"><div class="panel-head"><div><h2>Reward catalogue</h2><p>Points redemption rewards</p></div><button class="btn primary sm" onclick="openRewardModal()">${icon('plus')} New reward</button></div>${rewards.length ? `<div class="panel-body"><div class="stack" style="gap:10px">${rewards.map(r => `<div class="flag-card"><div><div class="name">${esc(r.name || 'Reward')}</div><div class="sub">${num(r.pointsCost || 0)} points · ${esc(r.id || '')}</div></div>${badge(r.active ? 'ACTIVE' : 'INACTIVE')}</div>`).join('')}</div></div>` : `<div class="panel-body">${emptyBox('No rewards yet', 'Create a reward customers can redeem with loyalty points.', 'tag')}</div>`}</div><div class="panel"><div class="panel-head"><div><h2>Award loyalty points</h2><p>Credit points to a user with an idempotent source reference</p></div></div><div class="panel-body"><button class="btn primary" onclick="openAwardPointsModal()">${icon('plus')} Award points</button><p class="cell-sub" style="margin-top:12px;line-height:1.65">Duplicate rewards for the same source are prevented by the ledger's idempotency rule. Use a unique source ID per adjustment.</p></div></div></div>`;
  }
  return pageHead('Marketing', 'Manage promotions, campaigns, gift cards and loyalty rewards driving retention.', `<button class="btn ghost" onclick="refreshData()">${icon('refresh')} Refresh</button>`) + partialErrors(['coupons', 'campaigns', 'giftCards', 'rewards', 'adPrograms', 'subPrograms', 'dropshipPrograms', 'resellers', 'outbox']) +
    `<div class="metric-strip">${metric('Coupons', num(coupons.length))}${metric('Campaigns', num(campaigns.length))}${metric('Gift cards', num(giftCards.length))}${metric('Rewards', num(rewards.length))}</div>
    <div class="pill-tabs" role="tablist" aria-label="Marketing sections">${tabs.map(([id, label, count]) => `<button class="pill-tab ${sub === id ? 'active' : ''}" role="tab" aria-selected="${sub === id}" onclick="setMarketingTab(${q(id)})">${esc(label)} <span class="nav-count" style="background:#e7e2d9;color:var(--ink-2);margin-left:4px">${num(count)}</span></button>`).join('')}</div>${content}`;
}
function openCouponModal() {
  openModal({ title: 'Create coupon', subtitle: 'Discount code with guardrails', body: `<form id="couponForm" onsubmit="submitCoupon(event)"><div class="form-grid"><div class="field"><label for="cCode">Coupon code</label><input class="input" id="cCode" placeholder="e.g. FESTIVE15" required style="text-transform:uppercase"></div><div class="field"><label for="cName">Display name</label><input class="input" id="cName" placeholder="Festive 15% off"></div><div class="field"><label for="cType">Discount type</label><select class="input" id="cType"><option value="PERCENT">Percentage (%)</option><option value="FIXED">Fixed amount (₹)</option></select></div><div class="field"><label for="cValue">Discount value</label><input class="input" id="cValue" type="number" min="0.01" step="0.01" required></div><div class="field"><label for="cMin">Minimum order (₹)</label><input class="input" id="cMin" type="number" min="0" step="1" value="0"></div><div class="field"><label for="cMax">Max discount (₹)</label><input class="input" id="cMax" type="number" min="0" step="1" placeholder="Optional"></div><div class="field"><label for="cUsage">Total usage limit</label><input class="input" id="cUsage" type="number" min="1" step="1" placeholder="Optional"></div><div class="field"><label for="cPerUser">Per-user limit</label><input class="input" id="cPerUser" type="number" min="1" step="1" value="1"></div></div><div class="form-grid"><div class="field"><label for="cProductIds">Applicable product IDs (comma separated)</label><input class="input" id="cProductIds" placeholder="e.g. earbuds, headphones"><span class="hint">Blank = all products.</span></div><div class="field"><label for="cCategories">Applicable categories (comma separated)</label><input class="input" id="cCategories" placeholder="e.g. Electronics, Audio"><span class="hint">Matches category or subcategory.</span></div><div class="field"><label for="cVendorIds">Applicable vendor IDs (comma separated)</label><input class="input" id="cVendorIds" placeholder="e.g. v1, v2"><span class="hint">All populated scopes must match an item.</span></div></div><div class="field"><label style="display:flex;align-items:center;gap:8px;font-weight:500"><input type="checkbox" id="cStack"> Allow stacking with other stackable coupons</label></div><div class="field"><label style="display:flex;align-items:center;gap:8px;font-weight:500"><input type="checkbox" id="cFirstOnly"> First order only</label></div><p class="login-error" id="couponErr" role="alert"></p></form>`, footer: `<button class="btn ghost" onclick="closeModal()">Cancel</button><button class="btn primary" type="submit" form="couponForm">Create coupon</button>` });
}
async function submitCoupon(e) {
  e.preventDefault(); formError('couponErr', ''); const code = $('cCode').value.trim().toUpperCase(); const value = Number($('cValue').value);
  if (!code || !(value > 0)) return formError('couponErr', 'Enter a code and a valid discount value.');
  const body = { code, name: $('cName').value.trim() || code, type: $('cType').value, value, minOrder: Number($('cMin').value) || 0, perUserLimit: Math.max(1, Number($('cPerUser').value) || 1), stackable: $('cStack').checked, firstOrderOnly: $('cFirstOnly').checked }; const csv = v => v.split(',').map(x => x.trim()).filter(Boolean); if ($('cProductIds').value.trim()) body.applicableProductIds = csv($('cProductIds').value); if ($('cCategories').value.trim()) body.applicableCategories = csv($('cCategories').value); if ($('cVendorIds').value.trim()) body.applicableVendorIds = csv($('cVendorIds').value);
  if ($('cMax').value !== '') body.maxDiscount = Number($('cMax').value); if ($('cUsage').value !== '') body.usageLimit = Number($('cUsage').value);
  try { await api('/api/admin/marketing/coupons', { method: 'POST', body }); closeModal(); await refreshAfterMutation('Coupon ' + code + ' created'); } catch (err) { formError('couponErr', err.message); }
}
function openCampaignModal(id) {
  const c = id ? arr('campaigns').find(x => String(x.id) === String(id)) : null;
  const types = ['FLASH_SALE', 'SCHEDULED_SALE', 'CATEGORY', 'VENDOR', 'BRAND', 'BANK_OFFER', 'BUNDLE', 'REFERRAL'];
  openModal({ title: c ? 'Edit campaign' : 'Create campaign', subtitle: c ? c.id : 'Plan a promotional event with optional start/end window', body: `<form id="campaignForm" onsubmit="submitCampaign(event,${c ? q(c.id) : 'null'})"><div class="field"><label for="cmpName">Campaign name</label><input class="input" id="cmpName" placeholder="e.g. Winter Tech Sale" value="${esc(c ? (c.name || '') : '')}" required></div><div class="form-grid"><div class="field"><label for="cmpType">Campaign type</label><select class="input" id="cmpType">${types.map(t => `<option value="${t}" ${c && String(c.type || '') === t ? 'selected' : ''}>${t.replace(/_/g, ' ')}</option>`).join('')}</select></div><div class="field"><label for="cmpDiscount">Discount percent</label><input class="input" id="cmpDiscount" type="number" min="0" max="100" step="0.01" value="${esc(c ? (c.discountPercent ?? 10) : 10)}"></div></div><div class="form-grid"><div class="field"><label for="cmpStart">Start at (optional, IST local)</label><input class="input" id="cmpStart" type="datetime-local" value="${esc(formatCmsSchedule(c ? (c.startAt || '') : ''))}"><span class="hint">Leave blank to start immediately.</span></div><div class="field"><label for="cmpEnd">End at (optional, IST local)</label><input class="input" id="cmpEnd" type="datetime-local" value="${esc(formatCmsSchedule(c ? (c.endAt || '') : ''))}"><span class="hint">Campaign pauses/ends automatically after this time when scheduled.</span></div></div><p class="login-error" id="campaignErr" role="alert"></p></form>`, footer: `<button class="btn ghost" onclick="closeModal()">Cancel</button><button class="btn primary" type="submit" form="campaignForm">${c ? 'Save campaign' : 'Create campaign'}</button>` });
}
async function submitCampaign(e, id) {
  e.preventDefault(); formError('campaignErr', ''); const name = $('cmpName').value.trim(); const discount = Number($('cmpDiscount').value);
  if (!name) return formError('campaignErr', 'Campaign name is required.'); if (!(discount >= 0 && discount <= 100)) return formError('campaignErr', 'Discount must be between 0 and 100.');
  const body = { name, type: $('cmpType').value, discountPercent: discount, startAt: ($('cmpStart') || {}).value || '', endAt: ($('cmpEnd') || {}).value || '' };
  try { if (id) await api('/api/admin/marketing/campaigns/' + encodeURIComponent(id), { method: 'PUT', body }); else await api('/api/admin/marketing/campaigns', { method: 'POST', body }); closeModal(); await refreshAfterMutation(id ? 'Campaign updated' : 'Campaign created'); } catch (err) { formError('campaignErr', err.message); }
}
function openGiftCardModal() {
  openModal({ title: 'Issue gift card', subtitle: 'Create a prepaid gift card code', body: `<form id="giftCardForm" onsubmit="submitGiftCard(event)"><div class="form-grid"><div class="field"><label for="gcCode">Gift card code</label><input class="input" id="gcCode" placeholder="e.g. FESTIVE1000" required style="text-transform:uppercase"></div><div class="field"><label for="gcName">Display name</label><input class="input" id="gcName" placeholder="Festive Gift Card"></div><div class="field"><label for="gcBalance">Initial balance (₹)</label><input class="input" id="gcBalance" type="number" min="1" step="1" value="500" required></div></div><p class="login-error" id="giftCardErr" role="alert"></p></form>`, footer: `<button class="btn ghost" onclick="closeModal()">Cancel</button><button class="btn primary" type="submit" form="giftCardForm">Issue gift card</button>` });
}
async function submitGiftCard(e) {
  e.preventDefault(); formError('giftCardErr', ''); const code = $('gcCode').value.trim().toUpperCase(), balance = Number($('gcBalance').value);
  if (!code || !(balance > 0)) return formError('giftCardErr', 'Enter a code and a positive balance.');
  try { await api('/api/admin/marketing/gift-cards', { method: 'POST', body: { code, name: $('gcName').value.trim() || 'Qvanto Gift Card', balance } }); closeModal(); await refreshAfterMutation('Gift card ' + code + ' issued'); } catch (err) { formError('giftCardErr', err.message); }
}
async function toggleCampaign(id, active) {
  try { await api('/api/admin/marketing/campaigns/' + encodeURIComponent(id), { method: 'PUT', body: { active } }); await refreshAfterMutation('Campaign ' + (active ? 'activated' : 'paused')); } catch (err) { toast(err.message, 'error'); }
}
function openRewardModal() {
  openModal({ title: 'Create reward', subtitle: 'Add a loyalty redemption option', body: `<form id="rewardForm" onsubmit="submitReward(event)"><div class="field"><label for="rwName">Reward name</label><input class="input" id="rwName" placeholder="e.g. ₹100 off voucher" required></div><div class="field"><label for="rwPoints">Points cost</label><input class="input" id="rwPoints" type="number" min="1" step="1" value="100" required></div><p class="login-error" id="rewardErr" role="alert"></p></form>`, footer: `<button class="btn ghost" onclick="closeModal()">Cancel</button><button class="btn primary" type="submit" form="rewardForm">Create reward</button>` });
}
async function submitReward(e) {
  e.preventDefault(); formError('rewardErr', ''); const name = $('rwName').value.trim(), pointsCost = Number($('rwPoints').value);
  if (!name || !(pointsCost > 0)) return formError('rewardErr', 'Enter a reward name and positive points cost.');
  try { await api('/api/admin/loyalty/rewards', { method: 'POST', body: { name, pointsCost } }); closeModal(); await refreshAfterMutation('Reward created'); } catch (err) { formError('rewardErr', err.message); }
}
function openAwardPointsModal() {
  openModal({ title: 'Award loyalty points', subtitle: 'Credit points with idempotency guard', body: `<form id="awardForm" onsubmit="submitAwardPoints(event)"><div class="field"><label for="awUser">User email</label><input class="input" id="awUser" type="email" placeholder="customer@example.com" required></div><div class="form-grid"><div class="field"><label for="awPoints">Points</label><input class="input" id="awPoints" type="number" min="1" step="1" value="100" required></div><div class="field"><label for="awSource">Source type</label><input class="input" id="awSource" value="ADMIN" required></div></div><div class="field"><label for="awRef">Source reference (unique)</label><input class="input" id="awRef" placeholder="e.g. goodwill-2026-001" required></div><p class="login-error" id="awardErr" role="alert"></p></form>`, footer: `<button class="btn ghost" onclick="closeModal()">Cancel</button><button class="btn primary" type="submit" form="awardForm">Award points</button>` });
}
async function submitAwardPoints(e) {
  e.preventDefault(); formError('awardErr', ''); const userId = $('awUser').value.trim(), points = Number($('awPoints').value), sourceType = $('awSource').value.trim() || 'ADMIN', sourceId = $('awRef').value.trim();
  if (!userId || !(points > 0) || !sourceId) return formError('awardErr', 'Complete all fields with a positive points amount.');
  try { await api('/api/admin/loyalty/earn', { method: 'POST', body: { userId, points, sourceType, sourceId } }); closeModal(); toast('Points awarded to ' + userId); await loadAllData(false, false); } catch (err) { formError('awardErr', err.message); }
}

/* ---------- CMS ---------- */
function renderCms() {
  const liveCms = obj('cms'); const draftObj = (liveCms.draft && typeof liveCms.draft === 'object') ? liveCms.draft : null; const cms = draftObj ? { ...liveCms, ...draftObj } : liveCms; const cmsStatusLabel = draftObj ? (draftObj.status || 'DRAFT') : (liveCms.status || 'PUBLISHED'); const livePages = Array.isArray(liveCms.pages) ? liveCms.pages : [];
  if (state.errors.cms && !state.data.cms) return pageHead('CMS', 'Storefront content configuration') + errorBox('Could not load CMS configuration', state.errors.cms);
  const banners = Array.isArray(cms.homeBanners) ? cms.homeBanners : []; const cats = Array.isArray(cms.featuredCategories) ? cms.featuredCategories : []; const history = Array.isArray(cms.history) ? cms.history : [];
  const sectionMeta = { categories: ['Category rail', '13 illustrated category cards under the hero'], promos: ['Promo banner + promo cards', 'Editorial promo banner and three image promo cards'], trending: ['Trending Products', 'First product grid'], deals: ['Flash Deals', 'Deal product grid with savings tags'], collections: ['Curated Collections', 'Editorial collection cards from catalogue'], brands: ['Brands & vendors', 'Verified seller brand strip'], discover: ['More ways to shop', 'Discovery links (vendor-aware)'] };
  const defaultOrder = ['categories', 'promos', 'trending', 'deals', 'collections', 'brands', 'discover'];
  let order = Array.isArray(cms.sectionOrder) && cms.sectionOrder.length ? cms.sectionOrder.filter(k => defaultOrder.includes(k)) : []; for (const k of defaultOrder) if (!order.includes(k)) order.push(k);
  const theme = ['obsidian', 'champagne', 'emerald', 'ivory'].includes(String(cms.heroTheme || '').toLowerCase()) ? String(cms.heroTheme).toLowerCase() : 'obsidian';
  const promoTitle = cms.promoTitle || (banners[0] && banners[0].title) || '';
  setTimeout(previewCmsForm, 0);
  return pageHead('CMS', 'Author the storefront homepage — announcement, hero banner, promo banner and section order with version history.', `<a class="btn ghost" href="/" target="_blank" rel="noopener">${icon('external')} Preview storefront</a><button class="btn ghost" onclick="exportCms()">${icon('download')} Export config</button>`) + partialErrors(['cms']) +
    `<div class="metric-strip">${metric('Content version', 'v' + num(cms.version || 1))}${metric('Hero theme', theme)}${metric('Featured categories', num(cats.length))}${metric('History entries', num(history.length))}</div>
    <div class="grid-2" style="margin-bottom:18px;align-items:start"><div class="panel"><div class="panel-head"><div><h2>Storefront content editor</h2><p>${draftObj ? 'Editing saved draft — publish or schedule to update the live storefront' : 'Publish changes live to the storefront home page'}</p></div>${badge(cmsStatusLabel)}</div><div class="panel-body"><form id="cmsForm" onsubmit="submitCms(event)">
      <h3 style="font-size:14px;margin:0 0 2px">Announcement strip</h3>
      <div class="field"><label for="cmsAnnouncement">Announcement text</label><input class="input" id="cmsAnnouncement" maxlength="180" value="${esc(cms.announcement || '')}" placeholder="e.g. Free delivery on orders above ₹999" oninput="previewCmsForm()"></div>
      <div class="divider"></div><h3 style="font-size:14px;margin:0 0 10px">Hero banner</h3>
      <div class="form-grid"><div class="field"><label for="cmsKicker">Hero kicker</label><input class="input" id="cmsKicker" maxlength="80" value="${esc(cms.heroKicker || 'Qvanto Marketplace')}" oninput="previewCmsForm()"></div><div class="field"><label for="cmsHeroTheme">Banner style</label><select class="input" id="cmsHeroTheme" onchange="previewCmsForm()">${[['obsidian', 'Obsidian — dark cinematic'], ['champagne', 'Champagne — warm luxury'], ['emerald', 'Emerald — botanical'], ['ivory', 'Ivory — light editorial']].map(([v, l]) => `<option value="${v}" ${theme === v ? 'selected' : ''}>${l}</option>`).join('')}</select></div></div>
      <div class="form-grid"><div class="field"><label for="cmsHeroTitle">Hero title</label><input class="input" id="cmsHeroTitle" maxlength="120" value="${esc(cms.heroTitle || 'More Than Shopping\nIt’s a Lifestyle.')}" placeholder="Use a new line for two-line headings" oninput="previewCmsForm()"></div><div class="field"><label for="cmsHeroSub">Hero subtitle</label><input class="input" id="cmsHeroSub" maxlength="220" value="${esc(cms.heroSubtitle || '')}" oninput="previewCmsForm()"></div></div>
      <div class="form-grid"><div class="field"><label for="cmsHeroCtaLabel">Hero CTA label</label><input class="input" id="cmsHeroCtaLabel" maxlength="40" value="${esc(cms.heroCtaLabel || 'Explore collection')}" oninput="previewCmsForm()"></div><div class="field"><label for="cmsHeroCtaLink">Hero CTA link / page</label><input class="input" id="cmsHeroCtaLink" maxlength="120" value="${esc(cms.heroCtaLink || 'products')}" placeholder="products, deals, collections, /path or https://…" oninput="previewCmsForm()"></div></div>
      <div class="field"><label for="cmsHeroImage">Hero background image <span class="hint" style="display:inline">(optional — upload a file or paste a URL; leave blank for the selected style)</span></label><div class="catalog-inline-add" style="margin-bottom:0"><input class="input" id="cmsHeroImage" maxlength="500" value="${esc(cms.heroImage || '')}" placeholder="https://… or assets/…" oninput="previewCmsForm()"><label class="btn ghost sm" for="cmsHeroUpload">Upload</label><input type="file" id="cmsHeroUpload" accept="image/png,image/jpeg,image/webp" style="display:none" onchange="uploadAdminImage(this,'cmsHeroImage','cms')"></div></div>
      <div class="divider"></div><div style="display:flex;align-items:center;justify-content:space-between;gap:10px"><h3 style="font-size:14px;margin:0">Secondary promo banner</h3><label style="display:flex;align-items:center;gap:7px;font-size:12px;font-weight:500"><input type="checkbox" id="cmsPromoEnabled" ${cms.promoEnabled !== false ? 'checked' : ''} onchange="previewCmsForm()"> Show promo banner</label></div>
      <div class="form-grid"><div class="field"><label for="cmsPromoEyebrow">Eyebrow</label><input class="input" id="cmsPromoEyebrow" maxlength="40" value="${esc(cms.promoEyebrow || 'QVANTO EDIT')}" oninput="previewCmsForm()"></div><div class="field"><label for="cmsPromoBadge">Badge</label><input class="input" id="cmsPromoBadge" maxlength="60" value="${esc(cms.promoBadge || '')}" oninput="previewCmsForm()"></div></div>
      <div class="field"><label for="cmsBannerTitle">Promo title</label><input class="input" id="cmsBannerTitle" maxlength="120" value="${esc(promoTitle)}" placeholder="Curated brands. Verified sellers. Effortless delivery." oninput="previewCmsForm()"></div>
      <div class="field"><label for="cmsPromoSub">Promo subtitle</label><input class="input" id="cmsPromoSub" maxlength="220" value="${esc(cms.promoSubtitle || '')}" oninput="previewCmsForm()"></div>
      <div class="form-grid"><div class="field"><label for="cmsPromoCtaLabel">Promo CTA label</label><input class="input" id="cmsPromoCtaLabel" maxlength="40" value="${esc(cms.promoCtaLabel || 'Explore collections')}" oninput="previewCmsForm()"></div><div class="field"><label for="cmsPromoCtaLink">Promo CTA link / page</label><input class="input" id="cmsPromoCtaLink" maxlength="120" value="${esc(cms.promoCtaLink || 'collections')}" placeholder="collections, deals, /path or https://…" oninput="previewCmsForm()"></div></div>
      <div class="field"><label for="cmsPromoImage">Promo background image <span class="hint" style="display:inline">(optional)</span></label><div class="catalog-inline-add" style="margin-bottom:0"><input class="input" id="cmsPromoImage" maxlength="500" value="${esc(cms.promoImage || '')}" placeholder="https://… or assets/…" oninput="previewCmsForm()"><label class="btn ghost sm" for="cmsPromoUpload">Upload</label><input type="file" id="cmsPromoUpload" accept="image/png,image/jpeg,image/webp" style="display:none" onchange="uploadAdminImage(this,'cmsPromoImage','cms')"></div></div>
      <div class="divider"></div><h3 style="font-size:14px;margin:0 0 10px">Catalogue &amp; homepage layout</h3>
      <div class="field"><label for="cmsCats">Featured categories (comma separated)</label><input class="input" id="cmsCats" value="${esc(cats.join(', '))}" placeholder="Electronics, Fashion, Beauty, Furniture"></div>
      <div class="field"><label>Homepage section order <span class="hint" style="display:inline">(use arrows to move sections up or down)</span></label><ul id="cmsSectionList" style="list-style:none;margin:0;padding:0;display:grid;gap:7px">${order.map(k => `<li data-key="${k}" style="display:flex;align-items:center;gap:9px;border:1px solid var(--line);border-radius:8px;padding:9px 10px;background:var(--paper)"><span class="mono" style="font-size:10px;color:var(--muted);min-width:20px">${num(order.indexOf(k) + 1)}</span><div style="flex:1;min-width:0"><div style="font-size:12px;font-weight:600">${esc((sectionMeta[k] || [k])[0])}</div><div class="cell-sub">${esc((sectionMeta[k] || ['', ''])[1])}</div></div><button class="btn ghost sm" type="button" aria-label="Move ${esc((sectionMeta[k] || [k])[0])} up" onclick="moveCmsSection(this,-1)">↑</button><button class="btn ghost sm" type="button" aria-label="Move ${esc((sectionMeta[k] || [k])[0])} down" onclick="moveCmsSection(this,1)">↓</button></li>`).join('')}</ul></div>
      <p class="login-error" id="cmsErr" role="alert"></p><div class="table-actions"><button class="btn primary" type="submit">${icon('check')} Publish content</button><button class="btn ghost" type="button" onclick="saveCmsDraft()">Save draft</button>${draftObj ? `<button class="btn success" type="button" onclick="publishCmsDraft()">${icon('check')} Publish draft</button><button class="btn ghost" type="button" onclick="discardCmsDraft()">Discard draft</button>` : ''}<button class="btn ghost" type="button" onclick="renderContent()">Reset form</button></div></form></div></div>
    <div class="panel"><div class="panel-head"><div><h2>Live content preview</h2><p>Approximate preview of the storefront homepage — publish to apply</p></div><span class="result-count">Draft</span></div><div class="panel-body">
      <div id="cmsPreviewAnnounce" style="background:linear-gradient(90deg,#1b232c,#10171e);color:#f0e6d8;border-radius:8px;padding:8px 11px;font-size:11px;text-align:center;margin-bottom:10px">Qvanto · ${esc(cms.announcement || '')}</div>
      <div id="cmsPreviewHero" style="border-radius:10px;padding:22px;min-height:190px;display:flex;flex-direction:column;justify-content:flex-end;color:#fff;background:linear-gradient(118deg,#10171e,#2f3b45 62%,#87613e);background-size:cover;background-position:center;margin-bottom:10px">
        <div id="cmsPreviewKicker" style="font-size:9px;letter-spacing:.14em;text-transform:uppercase;color:#f1d8bd;font-weight:700">${esc(cms.heroKicker || 'QVANTO MARKETPLACE')}</div>
        <div id="cmsPreviewHeroTitle" style="font:500 25px/1.1 Georgia,serif;margin:8px 0 6px;white-space:pre-line">${esc(cms.heroTitle || 'More Than Shopping\nIt’s a Lifestyle.')}</div>
        <div id="cmsPreviewHeroSub" style="font-size:11px;line-height:1.45;color:#eee7de;margin-bottom:10px">${esc(cms.heroSubtitle || '')}</div>
        <div style="display:flex;gap:8px;flex-wrap:wrap"><span id="cmsPreviewHeroCta" class="tag" style="position:static;display:inline-block;background:#b78c62;color:#fff;padding:6px 10px;border-radius:6px;font-size:10px">${esc(cms.heroCtaLabel || 'Explore collection')}</span><span style="font-size:9px;color:#e8dfd4;border:1px solid #ffffff44;border-radius:999px;padding:5px 8px">${icon('shield')} Verified sellers</span></div>
      </div>
      <div id="cmsPreviewPromo" style="border-radius:10px;padding:17px;background:linear-gradient(118deg,#16212b,#87613e);color:#fff;margin-bottom:10px">
        <div style="display:flex;gap:7px;flex-wrap:wrap;align-items:center"><span id="cmsPreviewPromoEyebrow" style="font-size:8px;letter-spacing:.14em;text-transform:uppercase;color:#f1d2ac;font-weight:700">${esc(cms.promoEyebrow || 'QVANTO EDIT')}</span><span id="cmsPreviewPromoBadge" style="font-size:8px;background:#f3d8b7;color:#132019;border-radius:999px;padding:3px 7px;font-weight:600">${esc(cms.promoBadge || '')}</span></div>
        <div id="cmsPreviewPromoTitle" style="font:500 19px/1.15 Georgia,serif;margin:7px 0 5px">${esc(promoTitle)}</div>
        <div id="cmsPreviewPromoSub" style="font-size:10.5px;line-height:1.45;color:#efe4d8">${esc(cms.promoSubtitle || '')}</div>
      </div>
      <p class="cell-sub" style="line-height:1.55;margin:0">Section order on storefront: <strong id="cmsPreviewOrder">${esc(order.map(k => (sectionMeta[k] || [k])[0]).join(' → '))}</strong>. The hero supports light/dark editorial styles, optional background imagery and custom CTA routes. Promo banner can be toggled off independently.</p>
      <div class="divider"></div><div style="display:flex;gap:8px;flex-wrap:wrap;align-items:end"><div class="field" style="margin:0;flex:1;min-width:190px"><label for="cmsScheduleAt">Schedule draft publish (IST)</label><input class="input" type="datetime-local" id="cmsScheduleAt" value="${esc(formatCmsSchedule(cms.scheduledAt || ''))}"><span class="hint">Saved as a scheduled draft and published automatically when due.</span></div><button class="btn ghost sm" type="button" onclick="scheduleCms()" style="margin-bottom:22px">${icon('clock')} Schedule publish</button>${draftObj ? `<button class="btn success sm" type="button" onclick="publishCmsDraft()" style="margin-bottom:22px">Publish draft now</button>` : ''}</div>
    </div></div></div>
    <div class="panel"><div class="panel-head"><div><h2>Version history</h2><p>Restore any previous published snapshot</p></div><span class="result-count">${history.length} version${history.length === 1 ? '' : 's'}</span></div>${history.length ? `<div class="table-wrap"><table class="data"><thead><tr><th>Version</th><th>Published by</th><th>Published at</th><th>Announcement</th><th>Action</th></tr></thead><tbody>${history.slice().reverse().map(h => `<tr><td><span class="tag">v${num(h.version)}</span></td><td>${esc(h.by || 'system')}</td><td class="cell-sub">${esc(dateFmt(h.at))}</td><td class="cell-sub">${esc((h.snapshot && h.snapshot.announcement) || '—')}</td><td><button class="btn ghost sm" onclick="restoreCms(${Number(h.version) || 0})">Restore</button></td></tr>`).join('')}</tbody></table></div>` : `<div class="panel-body"><p class="muted" style="font-size:12px">No previous versions yet. Each publish creates a restorable snapshot.</p></div>`}</div>
    <div class="panel" style="margin-top:18px"><div class="panel-head"><div><h2>Static pages &amp; legal content</h2><p>Draft, schedule or publish policy and information pages shown on the storefront footer.</p></div><button class="btn primary sm" onclick="openPageModal()">${icon('plus')} New page</button></div>
    ${livePages.length ? `<div class="table-wrap"><table class="data"><thead><tr><th>Page</th><th>Slug / URL</th><th>Status</th><th>Publish at</th><th>Updated</th><th>Actions</th></tr></thead><tbody>${livePages.map(p => `<tr><td><div class="cell-main">${esc(p.title || '—')}</div><div class="cell-sub">${p.legal ? 'Legal / policy page' : 'Information page'}</div></td><td><div class="mono">${esc(p.slug || '')}</div><div class="cell-sub">/page/${esc(p.slug || '')}</div></td><td>${badge(p.status || 'DRAFT')}</td><td class="cell-sub">${esc(p.publishAt || p.publishedAt || '—')}</td><td class="cell-sub">${esc(dateFmt(p.updatedAt))}<br>${esc(p.updatedBy || '—')}</td><td><div class="table-actions"><button class="btn ghost sm" onclick="openPageModal(${q(p.slug || '')})">${icon('edit')} Edit</button><button class="btn ghost sm" onclick="openPageModal(${q(p.slug || '')}, true)">Duplicate</button><button class="btn danger sm" onclick="deleteAdminPage(${q(p.slug || '')})">${icon('trash')} Delete</button></div></td></tr>`).join('')}</tbody></table></div>` : `<div class="panel-body"><p class="muted" style="font-size:12px">No static pages yet. Create a privacy policy, terms page or shipping notice.</p></div>`}</div>`;
}
function moveCmsSection(btn, dir) {
  const li = btn && btn.closest ? btn.closest('li') : null; if (!li) return;
  const list = li.parentElement; if (!list) return;
  const sibling = dir < 0 ? li.previousElementSibling : li.nextElementSibling; if (!sibling) return;
  if (dir < 0) list.insertBefore(li, sibling); else list.insertBefore(sibling, li);
  const items = [...list.querySelectorAll('li')]; items.forEach((el, i) => { const n = el.querySelector('span'); if (n) n.textContent = String(i + 1); });
  const orderEl = $('cmsPreviewOrder');
  if (orderEl) { const meta = { categories: 'Category rail', promos: 'Promo banner + promo cards', trending: 'Trending Products', deals: 'Flash Deals', collections: 'Curated Collections', brands: 'Brands & vendors', discover: 'More ways to shop' }; orderEl.textContent = items.map(el => meta[el.dataset.key] || el.dataset.key).join(' → '); }
}
async function uploadAdminImage(input, targetId, after) {
  const file = input && input.files && input.files[0]; if (!file) return; if (!/^image\/(png|jpeg|webp)$/.test(file.type)) { toast('Only JPG, PNG or WebP images are supported', 'error'); input.value = ''; return; } if (file.size > 2 * 1024 * 1024) { toast('Image exceeds 2 MB', 'error'); input.value = ''; return; }
  try { const data = await new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(String(fr.result)); fr.onerror = () => rej(new Error('Could not read image')); fr.readAsDataURL(file); }); const b64 = data.includes(',') ? data.split(',')[1] : data; const up = await api('/api/files', { method: 'POST', body: { filename: file.name, contentType: file.type, dataBase64: b64 } }); let u = up.url || ''; if (u.startsWith('/api/files/')) u = API + u; if (!u) throw new Error('Upload failed'); const el = $(targetId); if (el) { el.value = u; el.dispatchEvent(new Event('input', { bubbles: true })); } if (after === 'cms') previewCmsForm(); toast('Image uploaded'); } catch (err) { toast(err.message || 'Image upload failed', 'error'); } finally { input.value = ''; }
}
function previewCmsForm() {
  const val = id => ($(id) ? $(id).value.trim() : '');
  const ann = $('cmsPreviewAnnounce'); if (ann) { const txt = val('cmsAnnouncement'); ann.textContent = 'Qvanto' + (txt ? ' · ' + txt : ''); }
  const hero = $('cmsPreviewHero'); if (!hero) return;
  const theme = val('cmsHeroTheme') || 'obsidian';
  const themes = { obsidian: 'linear-gradient(118deg,#10171e,#2f3b45 62%,#87613e)', champagne: 'linear-gradient(118deg,#1a1511,#5e452f 55%,#b78c62)', emerald: 'linear-gradient(118deg,#0b1b17,#1d4437 55%,#6d927f)', ivory: 'linear-gradient(118deg,#f7f1e7,#eadfce 56%,#cdb99e)' };
  const img = val('cmsHeroImage'); const previewUrl = img && !/^(javascript|data):/i.test(img) ? (img.startsWith('/') || /^https?:\/\//i.test(img) ? img : '/' + img) : ''; const safeImg = previewUrl ? previewUrl.replace(/"/g, '%22') : '';
  hero.style.backgroundImage = safeImg ? 'linear-gradient(105deg,rgba(8,13,19,.88),rgba(8,13,19,.25)), url("' + safeImg + '")' : themes[theme] || themes.obsidian;
  const darkText = theme === 'ivory' && !safeImg;
  hero.style.color = darkText ? '#171a1e' : '#fff';
  const k = $('cmsPreviewKicker'); if (k) { k.textContent = val('cmsKicker') || 'QVANTO MARKETPLACE'; k.style.color = darkText ? '#87613e' : '#f1d8bd'; }
  const t = $('cmsPreviewHeroTitle'); if (t) t.textContent = val('cmsHeroTitle') || 'More Than Shopping\nIt’s a Lifestyle.';
  const sub = $('cmsPreviewHeroSub'); if (sub) { sub.textContent = val('cmsHeroSub'); sub.style.color = darkText ? '#4e4a44' : '#eee7de'; }
  const cta = $('cmsPreviewHeroCta'); if (cta) cta.textContent = val('cmsHeroCtaLabel') || 'Explore collection';
  const promo = $('cmsPreviewPromo'); if (promo) { const on = $('cmsPromoEnabled') ? $('cmsPromoEnabled').checked : true; promo.style.display = on ? 'block' : 'none'; }
  const pe = $('cmsPreviewPromoEyebrow'); if (pe) pe.textContent = val('cmsPromoEyebrow') || 'QVANTO EDIT';
  const pb = $('cmsPreviewPromoBadge'); if (pb) { pb.textContent = val('cmsPromoBadge'); pb.style.display = val('cmsPromoBadge') ? 'inline-block' : 'none'; }
  const pt = $('cmsPreviewPromoTitle'); if (pt) pt.textContent = val('cmsBannerTitle') || 'Curated brands. Verified sellers. Effortless delivery.';
  const ps = $('cmsPreviewPromoSub'); if (ps) ps.textContent = val('cmsPromoSub');
}
async function submitCms(e) {
  e.preventDefault(); formError('cmsErr', '');
  const body = cmsFormBody(); if (!body) return; body.publish = true;
  try { await api('/api/admin/cms', { method: 'PUT', body }); await refreshAfterMutation('Storefront content published'); } catch (err) { formError('cmsErr', err.message || 'Could not publish content'); }
}
function cmsFormBody() {
  const sectionOrder = [...document.querySelectorAll('#cmsSectionList li')].map(li => li.dataset.key);
  const promoTitle = $('cmsBannerTitle').value.trim();
  const body = {
    announcement: $('cmsAnnouncement').value.trim(), heroKicker: $('cmsKicker').value.trim(), heroTitle: $('cmsHeroTitle').value.trim(), heroSubtitle: $('cmsHeroSub').value.trim(),
    heroTheme: $('cmsHeroTheme').value, heroImage: $('cmsHeroImage').value.trim(), heroCtaLabel: $('cmsHeroCtaLabel').value.trim(), heroCtaLink: $('cmsHeroCtaLink').value.trim(),
    promoEnabled: $('cmsPromoEnabled').checked, promoEyebrow: $('cmsPromoEyebrow').value.trim(), promoBadge: $('cmsPromoBadge').value.trim(), promoTitle, promoSubtitle: $('cmsPromoSub').value.trim(),
    promoCtaLabel: $('cmsPromoCtaLabel').value.trim(), promoCtaLink: $('cmsPromoCtaLink').value.trim(), promoImage: $('cmsPromoImage').value.trim(),
    homeBanners: [{ title: promoTitle, enabled: true }], sectionOrder,
    featuredCategories: $('cmsCats').value.split(',').map(x => x.trim()).filter(Boolean)
  };
  if (!body.heroTitle) { formError('cmsErr', 'Hero title is required.'); return null; }
  if (!body.featuredCategories.length) { formError('cmsErr', 'Add at least one featured category.'); return null; }
  return body;
}
function formatCmsSchedule(v) {
  if (!v) return ''; const s = String(v).trim();
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(s)) return s.slice(0, 16);
  const d = new Date(s); if (isNaN(d.getTime())) return '';
  const pad = n => String(n).padStart(2, '0');
  return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + 'T' + pad(d.getHours()) + ':' + pad(d.getMinutes());
}
async function saveCmsDraft() {
  formError('cmsErr', ''); const body = cmsFormBody(); if (!body) return; body.saveDraft = true; body.publish = false;
  try { await api('/api/admin/cms', { method: 'PUT', body }); await refreshAfterMutation('CMS draft saved'); } catch (err) { formError('cmsErr', err.message || 'Could not save draft'); }
}
async function scheduleCms() {
  formError('cmsErr', ''); const at = ($('cmsScheduleAt') || {}).value || ''; if (!at) return formError('cmsErr', 'Choose a date and time to schedule publishing.');
  const body = cmsFormBody(); if (!body) return; body.saveDraft = true; body.publish = false; body.scheduledAt = at;
  try { await api('/api/admin/cms', { method: 'PUT', body }); await refreshAfterMutation('Storefront content scheduled for ' + at.replace('T', ' ')); } catch (err) { formError('cmsErr', err.message || 'Could not schedule content'); }
}
async function publishCmsDraft() {
  try { await api('/api/admin/cms/publish', { method: 'POST', body: {} }); await refreshAfterMutation('Draft published live'); } catch (err) { toast(err.message || 'Could not publish draft', 'error'); }
}
async function discardCmsDraft() {
  if (!confirm('Discard the saved CMS draft? Live storefront content will not change.')) return;
  try { await api('/api/admin/cms/draft', { method: 'DELETE' }); await refreshAfterMutation('CMS draft discarded'); } catch (err) { toast(err.message || 'Could not discard draft', 'error'); }
}
function openPageModal(slug, duplicate) {
  const pages = Array.isArray(obj('cms').pages) ? obj('cms').pages : [];
  let p = slug ? pages.find(x => String(x.slug) === String(slug)) : null;
  if (duplicate && p) p = { ...p, title: (p.title || 'Page') + ' (Copy)', slug: '' };
  const editing = !!(p && !duplicate && slug);
  openModal({ title: editing ? 'Edit static page' : 'New static page', subtitle: editing ? String(slug) : 'Draft, schedule or publish an information page', wide: true, body: `<form id="pageForm" onsubmit="submitPageModal(event,${q(editing ? slug : '')},${editing ? 0 : 1})"><div class="form-grid"><div class="field"><label for="pgTitle">Page title</label><input class="input" id="pgTitle" value="${esc(p ? (p.title || '') : '')}" placeholder="e.g. Privacy Policy" required></div><div class="field"><label for="pgSlug">URL slug</label><input class="input" id="pgSlug" value="${esc(p ? (p.slug || '') : '')}" placeholder="privacy-policy" ${editing ? 'readonly' : ''}><span class="hint">Lowercase letters, numbers and hyphens. Storefront URL: /page/slug</span></div></div><div class="form-grid"><div class="field"><label for="pgStatus">Publishing status</label><select class="input" id="pgStatus">${['DRAFT', 'PUBLISHED', 'SCHEDULED'].map(st => `<option value="${st}" ${String((p && p.status) || 'DRAFT').toUpperCase() === st ? 'selected' : ''}>${st === 'DRAFT' ? 'Draft — not visible' : st === 'PUBLISHED' ? 'Published — live now' : 'Scheduled — auto publish'}</option>`).join('')}</select></div><div class="field"><label for="pgPublishAt">Publish at (for scheduled pages, IST)</label><input class="input" type="datetime-local" id="pgPublishAt" value="${esc(formatCmsSchedule(p ? p.publishAt : ''))}"><span class="hint">Required when status is Scheduled.</span></div></div><div class="field"><label for="pgSeo">SEO description</label><input class="input" id="pgSeo" maxlength="300" value="${esc(p ? (p.seoDescription || '') : '')}" placeholder="Short summary shown in search and page headers"></div><div class="field"><label for="pgBody">Page content (simple HTML allowed)</label><textarea class="input" id="pgBody" rows="11" placeholder="<h2>Heading</h2><p>Page content…</p>">${esc(p ? (p.body || '') : '')}</textarea><span class="hint">Scripts, iframes and event handlers are stripped automatically. Use heading, paragraph and list tags.</span></div><p class="login-error" id="pageErr" role="alert"></p></form>`, footer: `<button class="btn ghost" onclick="closeModal()">Cancel</button><button class="btn primary" type="submit" form="pageForm">${editing ? 'Save page' : 'Create page'}</button>` });
}
async function submitPageModal(e, originalSlug, isCreate) {
  e.preventDefault(); formError('pageErr', '');
  const title = $('pgTitle').value.trim(), slug = $('pgSlug').value.trim().toLowerCase(), status = $('pgStatus').value, publishAt = ($('pgPublishAt') || {}).value || '', seoDescription = $('pgSeo').value.trim(), body = $('pgBody').value;
  if (!title) return formError('pageErr', 'Page title is required.');
  if (status === 'SCHEDULED' && !publishAt) return formError('pageErr', 'Choose a publish date and time for a scheduled page.');
  const payload = { title, body, seoDescription, status, publishAt };
  try {
    if (isCreate) { payload.slug = slug; await api('/api/admin/pages', { method: 'POST', body: payload }); }
    else await api('/api/admin/pages/' + encodeURIComponent(originalSlug), { method: 'PUT', body: payload });
    closeModal(); await refreshAfterMutation(isCreate ? 'Static page created' : 'Static page updated');
  } catch (err) { formError('pageErr', err.message || 'Could not save page'); }
}
async function deleteAdminPage(slug) {
  if (!confirm('Delete page “' + slug + '” from the storefront?')) return;
  try { await api('/api/admin/pages/' + encodeURIComponent(slug), { method: 'DELETE' }); await refreshAfterMutation('Static page deleted'); } catch (err) { toast(err.message || 'Could not delete page', 'error'); }
}
async function restoreCms(version) { if (!confirm('Restore content version v' + version + '?')) return; try { await api('/api/admin/cms/restore/' + encodeURIComponent(version), { method: 'POST', body: {} }); await refreshAfterMutation('Content restored from v' + version); } catch (err) { toast(err.message, 'error'); } }
function exportCms() { const text = JSON.stringify(obj('cms'), null, 2); const blob = new Blob([text], { type: 'application/json' }); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'qvanto-cms-config.json'; a.click(); URL.revokeObjectURL(a.href); toast('CMS configuration exported'); }

/* ---------- Feature flags ---------- */
function renderStaff() {
  const rows = arr('staff'); const f = state.filters.staff || { q: '', role: 'All' };
  const roles = ['All','admin','super_admin','support','finance','logistics','warehouse','kyc','moderation','risk'];
  const filtered = rows.filter(u => (f.role === 'All' || String(u.role || '') === f.role) && matches(u, ['name','email','role','staffRole'], f.q));
  const active = rows.filter(u => !u.suspended).length; const mfa = rows.filter(u => u.mfaEnabled).length;
  return pageHead('Staff Accounts', 'Provision and govern internal Admin and Operations team accounts. CRUD is audit-logged and revokes sessions on role/password/suspension changes.', `<button class="btn primary" onclick="openStaffModal()">${icon('plus')} New staff</button>`) + partialErrors(['staff']) +
    `<div class="metric-strip">${metric('Staff accounts', num(rows.length))}${metric('Active', num(active))}${metric('Suspended', num(rows.length - active))}${metric('MFA enabled', num(mfa))}</div>
    <div class="toolbar"><div class="search-wrap">${icon('search')}<input class="input" placeholder="Search staff name, email, role…" aria-label="Search staff" value="${esc(f.q || '')}" oninput="setFilterValue('staff','q',this.value)" onkeydown="if(event.key==='Enter')renderContent()"></div><select class="input" aria-label="Filter staff by role" onchange="setFilterValue('staff','role',this.value);renderContent()">${roles.map(r => `<option value="${r}" ${f.role === r ? 'selected' : ''}>${r === 'All' ? 'All staff roles' : esc(r)}</option>`).join('')}</select><button class="btn ghost sm" onclick="renderContent()">Search</button><span class="result-count">${filtered.length} staff</span></div>
    ${filtered.length ? `<div class="panel"><div class="table-wrap"><table class="data"><thead><tr><th>Staff member</th><th>Role</th><th>MFA</th><th>Status</th><th>Created</th><th>Actions</th></tr></thead><tbody>${filtered.map(u => { const self = u.email === state.user?.email; return `<tr><td><div class="cell-primary"><span class="avatar ${avatarTone(u.email)}">${esc(initials(u.name))}</span><div><div class="cell-main">${esc(u.name || '—')} ${self ? '<span class="badge blue">YOU</span>' : ''}</div><div class="cell-sub">${esc(u.email || '')}</div></div></div></td><td>${badge(u.role || '—')}</td><td>${u.mfaEnabled ? badge('ENABLED') : badge('DISABLED')}</td><td>${u.suspended ? badge('SUSPENDED') : badge('ACTIVE')}</td><td class="cell-sub">${esc(dateFmt(u.createdAt))}</td><td><div class="table-actions"><button class="btn ghost sm" onclick="openStaffModal(${q(u.email || '')})">${icon('edit')} Edit</button>${self ? '' : `<button class="btn ${u.suspended ? 'success' : 'danger'} sm" onclick="toggleStaffSuspended(${q(u.email || '')}, ${!u.suspended})">${u.suspended ? 'Reactivate' : 'Suspend'}</button><button class="btn danger sm" onclick="deleteStaff(${q(u.email || '')})">${icon('trash')} Delete</button>`}</div></td></tr>`; }).join('')}</tbody></table></div></div>` : emptyBox('No staff accounts match your filters', 'Create an internal account or clear filters.', 'users')}`;
}
function openStaffModal(email) {
  const u = email ? arr('staff').find(x => x.email === email) : null;
  const roles = ['support','finance','logistics','warehouse','kyc','moderation','risk','admin','super_admin'];
  openModal({ title: u ? 'Edit staff account' : 'New staff account', subtitle: u ? u.email : 'Provision an internal Admin / Operations login', body: `<form id="staffForm" onsubmit="submitStaff(event,${q(u ? u.email : '')})"><div class="form-grid"><div class="field"><label for="stfName">Full name</label><input class="input" id="stfName" value="${esc(u ? (u.name || '') : '')}" required></div><div class="field"><label for="stfEmail">Login email</label><input class="input" id="stfEmail" type="email" value="${esc(u ? (u.email || '') : '')}" ${u ? 'readonly' : 'required'} placeholder="ops@qvanto.com"></div><div class="field"><label for="stfRole">Role</label><select class="input" id="stfRole">${roles.map(r => `<option value="${r}" ${String(u && u.role || 'support') === r ? 'selected' : ''}>${esc(r)}</option>`).join('')}</select></div><div class="field"><label for="stfPass">${u ? 'Reset password (optional)' : 'Temporary password'}</label><input class="input" id="stfPass" type="password" autocomplete="new-password" ${u ? 'placeholder="Leave blank to keep current password"' : 'required placeholder="At least 8 chars with letter + number"'}></div></div><p class="cell-sub" style="line-height:1.6;margin-top:6px">Role and password changes immediately revoke the account's active sessions. At least one active administrator must remain. Staff accounts can enable MFA from their own Security workspace.</p><p class="login-error" id="stfErr" role="alert"></p></form>`, footer: `<button class="btn ghost" onclick="closeModal()">Cancel</button><button class="btn primary" type="submit" form="staffForm">${u ? 'Save staff account' : 'Create staff account'}</button>` });
}
async function submitStaff(e, email) {
  e.preventDefault(); formError('stfErr', ''); const name = $('stfName').value.trim(), role = $('stfRole').value, password = $('stfPass').value;
  const target = $('stfEmail').value.trim().toLowerCase();
  if (!name) return formError('stfErr', 'Full name is required.');
  if (!target) return formError('stfErr', 'Login email is required.');
  if (!email && (password.length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password))) return formError('stfErr', 'Password must be at least 8 characters with a letter and a number.');
  if (email && password && (password.length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password))) return formError('stfErr', 'New password must be at least 8 characters with a letter and a number.');
  const body = { name, role }; if (password) body.password = password; if (!email) body.email = target;
  try { await api(email ? '/api/admin/staff/' + encodeURIComponent(email) : '/api/admin/staff', { method: email ? 'PUT' : 'POST', body }); closeModal(); await refreshAfterMutation(email ? 'Staff account updated' : 'Staff account created'); } catch (err) { formError('stfErr', err.message || 'Could not save staff account'); }
}
async function toggleStaffSuspended(email, suspended) {
  if (!confirm((suspended ? 'Suspend ' : 'Reactivate ') + email + '?' + (suspended ? ' All sessions will be revoked.' : ''))) return;
  try { await api('/api/admin/staff/' + encodeURIComponent(email), { method: 'PUT', body: { suspended } }); await refreshAfterMutation(suspended ? 'Staff account suspended' : 'Staff account reactivated'); } catch (err) { toast(err.message, 'error'); }
}
async function deleteStaff(email) {
  if (!confirm('Delete staff account ' + email + '? This cannot be undone.')) return;
  try { await api('/api/admin/staff/' + encodeURIComponent(email), { method: 'DELETE' }); await refreshAfterMutation('Staff account deleted'); } catch (err) { toast(err.message, 'error'); }
}

function renderErrors() {
  const rows = arr('errors'); const f = state.filters.errors || { q: '' };
  const filtered = rows.filter(e => matches(e, ['message', 'page', 'source', 'kind', 'userId', 'stack'], f.q || ''));
  const unresolved = rows.filter(e => !e.resolved).length;
  return pageHead('Error Tracking', 'Client and server errors captured with page, user and stack context so you know before users report them.', `<button class="btn ghost" onclick="refreshData()">${icon('refresh')} Refresh</button>`) + partialErrors(['errors']) +
    `<div class="metric-strip">${metric('Total captured', num(rows.length))}${metric('Unresolved', num(unresolved))}${metric('Resolved', num(rows.length - unresolved))}${metric('Client errors', num(rows.filter(e => e.source === 'client').length))}</div>
    <div class="toolbar"><div class="search-wrap">${icon('search')}<input class="input" placeholder="Search message, page, user…" aria-label="Search error events" value="${esc(f.q || '')}" oninput="setFilterValue('errors','q',this.value)" onkeydown="if(event.key==='Enter')renderContent()"></div><button class="btn ghost sm" onclick="renderContent()">Search</button><span class="result-count">${filtered.length} error${filtered.length === 1 ? '' : 's'}</span></div>
    ${filtered.length ? `<div class="panel"><div class="table-wrap"><table class="data"><thead><tr><th>When</th><th>Level / source</th><th>Message</th><th>Page / user</th><th>Status</th><th>Actions</th></tr></thead><tbody>${filtered.slice(0, 100).map(e => `<tr><td class="cell-sub" style="white-space:nowrap">${esc(dateFmt(e.at))}</td><td>${badge(e.level || 'error')}<div class="cell-sub">${esc(e.source || 'client')}${e.kind ? ' · ' + esc(e.kind) : ''}</div></td><td><div class="cell-main" style="max-width:360px;white-space:normal">${esc(e.message || '')}</div>${e.stack ? `<details style="margin-top:4px"><summary class="cell-sub" style="cursor:pointer">Stack trace</summary><pre class="mono" style="white-space:pre-wrap;font-size:10.5px;max-height:180px;overflow:auto;background:var(--paper-2);padding:8px;border-radius:6px">${esc(e.stack)}</pre></details>` : ''}</td><td class="cell-sub">${esc(e.page || '—')}${e.userId ? `<br>${esc(e.userId)}` : ''}</td><td>${e.resolved ? badge('RESOLVED') : badge('OPEN')}</td><td><div class="table-actions">${e.resolved ? `<span class="cell-sub">by ${esc(e.resolvedBy || 'staff')}</span>` : `<button class="btn success sm" onclick="resolveError(${q(e.id)})">${icon('check')} Resolve</button>`}</div></td></tr>`).join('')}</tbody></table></div></div>` : emptyBox('No errors captured', rows.length ? 'Try another search term.' : 'Client and server errors will appear here automatically when they occur.', 'alert')}`;
}
async function resolveError(id) {
  try { await api('/api/admin/errors/' + encodeURIComponent(id) + '/resolve', { method: 'POST', body: {} }); state.data.errors = await api('/api/admin/errors'); renderSidebar(); renderContent(); toast('Error marked resolved'); }
  catch (e) { toast(e.message, 'error'); }
}

function renderFlags() {
  const flags = obj('flags'); const f = state.filters.flags; const entries = Object.entries(flags).filter(([k, v]) => matches({ key: k, value: String(v) }, ['key', 'value'], f.q));
  const enabled = Object.values(flags).filter(Boolean).length;
  return pageHead('Feature Flags', 'Control optional platform capabilities without redeploying.', `<button class="btn ghost" onclick="refreshData()">${icon('refresh')} Refresh</button>`) + partialErrors(['flags']) +
    `<div class="metric-strip">${metric('Total flags', num(Object.keys(flags).length))}${metric('Enabled', num(enabled))}${metric('Disabled', num(Object.keys(flags).length - enabled))}${metric('Environment', 'Demo runtime')}</div>
    <div class="panel" style="margin-bottom:16px"><div class="panel-head"><div><h2>Add / update feature flag</h2><p>Manage any runtime capability key from Admin without code changes</p></div></div><div class="panel-body"><div class="form-grid"><div class="field"><label for="newFlagKey">Flag key</label><input class="input mono" id="newFlagKey" placeholder="e.g. ai_enabled" maxlength="60"></div><div class="field"><label for="newFlagValue">Initial value</label><select class="input" id="newFlagValue"><option value="true">Enabled</option><option value="false">Disabled</option></select></div></div><button class="btn primary sm" onclick="saveNewFlag()">${icon('check')} Save flag</button></div></div>
    <div class="toolbar"><div class="search-wrap">${icon('search')}<input class="input" placeholder="Search flags…" aria-label="Search feature flags" value="${esc(f.q)}" oninput="setFilterValue('flags','q',this.value)" onkeydown="if(event.key==='Enter')renderContent()">${''}</div><button class="btn ghost sm" onclick="renderContent()">Search</button><span class="result-count">${entries.length} flag${entries.length === 1 ? '' : 's'}</span></div>
    ${entries.length ? `<div class="grid-2 equal">${entries.map(([key, value]) => `<div class="flag-card"><div><div class="name">${esc(key)}</div><div class="sub">${value ? 'Enabled — feature is active for requests' : 'Disabled — feature is inactive'}</div></div><label class="toggle"><span class="sr-only">Toggle ${esc(key)}</span><input type="checkbox" ${value ? 'checked' : ''} onchange="toggleFlag(${q(key)}, this.checked)"><span class="toggle-track"></span></label></div>`).join('')}</div>` : emptyBox('No feature flags found', 'Try another search or refresh the dashboard.', 'flag')}`;
}
async function toggleFlag(key, checked) {
  try {
    const flags = await api('/api/admin/feature-flags', { method: 'POST', body: { key, value: checked } });
    state.data.flags = flags;
    try { state.data.audit = await api('/api/admin/audit-logs'); } catch (e) {}
    renderSidebar(); renderContent();
    toast('Flag ' + key + ' ' + (checked ? 'enabled' : 'disabled'));
  } catch (e) { toast(e.message, 'error'); renderContent(); }
}
async function saveNewFlag() {
  const key = String(($('newFlagKey') || {}).value || '').trim();
  if (!/^[a-z][a-z0-9_]{1,59}$/.test(key)) return toast('Flag key must be lowercase letters, numbers or underscores (2–60 chars)', 'error');
  const value = String(($('newFlagValue') || {}).value || 'false') === 'true';
  try {
    const flags = await api('/api/admin/feature-flags', { method: 'POST', body: { key, value } });
    state.data.flags = flags;
    try { state.data.audit = await api('/api/admin/audit-logs'); } catch (e) {}
    renderSidebar(); renderContent();
    toast('Flag ' + key + ' saved (' + (value ? 'enabled' : 'disabled') + ')');
  } catch (e) { toast(e.message, 'error'); }
}

/* ---------- Audit logs ---------- */
function renderAudit() {
  const audit = arr('audit'); const f = state.filters.audit; const actions = ['All', ...uniqueBy(audit, a => a.action || 'EVENT')];
  const rows = audit.filter(a => (f.action === 'All' || a.action === f.action) && matches(a, ['action', 'actor', 'detail'], f.q)).slice().reverse();
  const pg = slicePage(rows, 'audit', 12);
  return pageHead('Audit Logs', 'Immutable trail of administrative and system events.', `${exportActionButtons('audit')}`) + partialErrors(['audit']) +
    `<div class="panel"><div class="panel-head"><div class="toolbar" style="margin:0;flex:1"><div class="search-wrap">${icon('search')}<input class="input" placeholder="Search action, actor, detail…" aria-label="Search audit logs" value="${esc(f.q)}" oninput="setFilterValue('audit','q',this.value)" onkeydown="if(event.key==='Enter')applyFilter('audit')"></div><select class="input" aria-label="Filter by action" onchange="setFilterValue('audit','action',this.value);applyFilter('audit')">${actions.map(s => `<option value="${esc(s)}" ${f.action === s ? 'selected' : ''}>${s === 'All' ? 'All actions' : esc(s)}</option>`).join('')}</select><button class="btn ghost sm" onclick="applyFilter('audit')">Search</button></div><span class="result-count">${rows.length} event${rows.length === 1 ? '' : 's'}</span></div>
    ${pg.rows.length ? `<div class="table-wrap"><table class="data"><thead><tr><th>Time</th><th>Actor</th><th>Action</th><th>Detail</th></tr></thead><tbody>${pg.rows.map(a => `<tr><td class="cell-sub" style="white-space:nowrap">${esc(dateFmt(a.at))}</td><td>${esc(a.actor || 'system')}</td><td><span class="tag">${esc(a.action || 'EVENT')}</span></td><td class="cell-sub">${esc(a.detail || '—')}</td></tr>`).join('')}</tbody></table></div><div class="panel-foot">${pager('audit', pg.page, pg.pages, pg.total)}</div>` : emptyBox('No audit events match your filters', 'Administrative actions such as KYC reviews and flag changes appear here.', 'clock', `<button class="btn ghost sm" onclick="state.filters.audit.q='';state.filters.audit.action='All';applyFilter('audit')">Clear filters</button>`)}
    </div>`;
}


/* ---------- Catalogue taxonomy ---------- */
function catalogSubcatOptions(cat, selected) {
  const map = (obj('catalog').subcategories && typeof obj('catalog').subcategories === 'object') ? obj('catalog').subcategories : {};
  const subs = Array.isArray(map[cat]) ? map[cat] : [];
  return `<option value="">All subcategories (optional)</option>` + subs.map(x => `<option value="${esc(x)}" ${selected === x ? 'selected' : ''}>${esc(x)}</option>`).join('');
}
function renderCatalogue() {
  const cat = obj('catalog');
  const categories = Array.isArray(cat.categories) ? cat.categories : [];
  const brands = Array.isArray(cat.brands) ? cat.brands : [];
  const collections = Array.isArray(cat.collections) ? cat.collections : [];
  const subcats = (cat.subcategories && typeof cat.subcategories === 'object') ? cat.subcategories : {};
  const sections = Array.isArray(cat.sections) ? cat.sections : [];
  const categoryMeta = (cat.categoryMeta && typeof cat.categoryMeta === 'object') ? cat.categoryMeta : {};
  const products = arr('products');
  const totalSubs = Object.values(subcats).reduce((a, v) => a + (Array.isArray(v) ? v.length : 0), 0);
  const defaultCat = categories[0] || '';
  const catLines = categories.map(c => { const subs = Array.isArray(subcats[c]) ? subcats[c] : []; return c + (subs.length ? ' | ' + subs.join(', ') : ''); }).join('\n');
  const secLines = sections.map(x => [x.title || '', x.category || '', x.subcategory || '', x.description || ''].join(' | ').replace(/\s+\|\s+\|\s*$/, ' |')).join('\n');
  return pageHead('Catalogue', 'Create and manage categories, subcategories, sections, brands and collections with simple forms — reorder, add icons, images, slugs and SEO metadata without special syntax.', `<button class="btn ghost" onclick="openSectionModal()">${icon('plus')} New section</button><button class="btn ghost" onclick="refreshData()">${icon('refresh')} Refresh</button>`) + partialErrors(['catalog']) +
    `<div class="metric-strip">${metric('Categories', num(categories.length))}${metric('Subcategories', num(totalSubs))}${metric('Sections', num(sections.length))}${metric('Brands', num(brands.length))}</div>
    <div class="grid-2" style="align-items:start"><div class="stack">
      <div class="panel"><div class="panel-head"><div><h2>Categories &amp; subcategories</h2><p>Add a category, then add its subcategories. Reorder with arrows, open Settings for icon/image/slug/SEO, or rename and delete.</p></div><button class="btn primary sm" onclick="openCategoryModal()">${icon('plus')} New category</button></div><div class="panel-body">
        <div class="catalog-inline-add"><input class="input" id="newCatName" placeholder="Type a new category name, e.g. Footwear" aria-label="New category name" onkeydown="if(event.key==='Enter'){event.preventDefault();adminAddCatalogCategory();}"><button class="btn primary sm" type="button" onclick="adminAddCatalogCategory()">${icon('plus')} Add category</button></div>
        <div class="catalog-list">${categories.length ? categories.map((c, ci) => { const subs = Array.isArray(subcats[c]) ? subcats[c] : []; const count = products.filter(p => p.cat === c).length; const meta = categoryMeta[c] || {}; return `<div class="catalog-node"><div class="catalog-node-head"><div class="catalog-node-title"><span class="catalog-node-icon">${icon(meta.icon || 'grid')}</span><div><strong>${esc(c)}</strong><div class="cell-sub mono">/${esc(meta.slug || String(c).toLowerCase().replace(/[^a-z0-9]+/g, '-'))} · ${subs.length} subcategor${subs.length === 1 ? 'y' : 'ies'} · ${count} product${count === 1 ? '' : 's'}</div></div></div><div class="table-actions"><button class="btn ghost sm" type="button" onclick="moveCatalogCategory(${q(c)},-1)" ${ci === 0 ? 'disabled' : ''} aria-label="Move category ${esc(c)} up">↑</button><button class="btn ghost sm" type="button" onclick="moveCatalogCategory(${q(c)},1)" ${ci === categories.length - 1 ? 'disabled' : ''} aria-label="Move category ${esc(c)} down">↓</button><button class="btn ghost sm" onclick="openCategoryMetaModal(${q(c)})">${icon('layout')} Settings</button><button class="btn ghost sm" onclick="openCatalogRenameModal('category',${q(c)},'')">${icon('edit')} Rename</button><button class="btn danger sm" onclick="adminDeleteCatalogCategory(${q(c)})">${icon('trash')} Delete</button></div></div>
          <div class="subcat-list">${subs.length ? subs.map((sub, si) => `<div class="subcat-row"><span><i class="subcat-dot"></i>${esc(sub)}</span><div class="table-actions"><button class="btn ghost sm" type="button" onclick="moveCatalogSubcategory(${q(c)},${si},-1)" ${si === 0 ? 'disabled' : ''} aria-label="Move subcategory ${esc(sub)} up">↑</button><button class="btn ghost sm" type="button" onclick="moveCatalogSubcategory(${q(c)},${si},1)" ${si === subs.length - 1 ? 'disabled' : ''} aria-label="Move subcategory ${esc(sub)} down">↓</button><button class="btn ghost sm" onclick="openCatalogRenameModal('subcategory',${q(c)},${q(sub)})">Rename</button><button class="btn ghost sm" onclick="adminDeleteCatalogSubcategory(${q(c)},${q(sub)})" aria-label="Delete subcategory ${esc(sub)}">×</button></div></div>`).join('') : '<div class="cell-sub" style="padding:4px 0">No subcategories yet — add one below.</div>'}</div>
          <div class="subcat-add"><input class="input" id="subInput-${ci}" placeholder="Add subcategory to ${esc(c)}" aria-label="New subcategory for ${esc(c)}" onkeydown="if(event.key==='Enter'){event.preventDefault();adminAddCatalogSubcategory(${q(c)},${ci});}"><button class="btn ghost sm" type="button" onclick="adminAddCatalogSubcategory(${q(c)},${ci})">${icon('plus')} Add subcategory</button></div></div>`; }).join('') : emptyBox('No categories yet', 'Create your first category above.', 'box')}</div>
      </div></div>
      <div class="panel"><div class="panel-head"><div><h2>Sections</h2><p>Merchandising groups offered on product creation and storefront section pages.</p></div><button class="btn primary sm" onclick="openSectionModal()">${icon('plus')} New section</button></div><div class="panel-body">
        <form id="newSectionForm" class="catalog-section-form" onsubmit="adminAddCatalogSection(event)"><div class="form-grid"><div class="field"><label for="newSecTitle">Section name</label><input class="input" id="newSecTitle" placeholder="e.g. Audio &amp; Wearables" required></div><div class="field"><label for="newSecCat">Category</label><select class="input" id="newSecCat" onchange="syncNewSectionSubcats()">${categories.map(c => `<option value="${esc(c)}">${esc(c)}</option>`).join('') || '<option value="">Create a category first</option>'}</select></div><div class="field"><label for="newSecSub">Subcategory (optional)</label><select class="input" id="newSecSub">${catalogSubcatOptions(defaultCat, '')}</select></div><div class="field"><label for="newSecDesc">Short description</label><input class="input" id="newSecDesc" placeholder="What belongs in this section?"></div></div><button class="btn primary sm" type="submit">${icon('plus')} Add section</button></form>
        <div class="catalog-list" style="margin-top:12px">${sections.length ? sections.map((x, xi) => `<div class="catalog-row-card"><div style="display:flex;gap:9px;align-items:center"><span class="catalog-node-icon">${icon(x.icon || 'grid')}</span><div><div class="cell-main">${esc(x.title || 'Section')}</div><div class="cell-sub">${esc(x.category || 'All categories')}${x.subcategory ? ' › ' + esc(x.subcategory) : ''}${x.description ? ' · ' + esc(x.description) : ''}</div><div class="cell-sub mono">/section/${esc(x.slug || '')}${x.seoTitle ? ' · ' + esc(x.seoTitle) : ''}</div></div></div><div class="table-actions">${badge(x.enabled === false ? 'INACTIVE' : 'ACTIVE')}<button class="btn ghost sm" type="button" onclick="moveCatalogSection(${q(x.id || '')},-1)" ${xi === 0 ? 'disabled' : ''} aria-label="Move section ${esc(x.title || '')} up">↑</button><button class="btn ghost sm" type="button" onclick="moveCatalogSection(${q(x.id || '')},1)" ${xi === sections.length - 1 ? 'disabled' : ''} aria-label="Move section ${esc(x.title || '')} down">↓</button><button class="btn ghost sm" onclick="openCatalogEditSectionModal(${q(x.id || '')})">Edit</button><button class="btn danger sm" onclick="adminDeleteCatalogSection(${q(x.id || '')})">Delete</button></div></div>`).join('') : emptyBox('No sections yet', 'Add a section using the form above.', 'layout')}</div>
      </div></div>
    </div><div class="stack">
      <div class="panel"><div class="panel-head"><div><h2>Brands &amp; sellers</h2><p>Brands displayed on the storefront and product forms.</p></div><span class="result-count">${brands.length} brand${brands.length === 1 ? '' : 's'}</span></div><div class="panel-body"><div class="catalog-inline-add"><input class="input" id="newBrandName" placeholder="Type a brand name, e.g. Aurora Labs" aria-label="New brand name" onkeydown="if(event.key==='Enter'){event.preventDefault();adminAddBrand();}"><button class="btn primary sm" type="button" onclick="adminAddBrand()">${icon('plus')} Add brand</button></div><div class="catalog-chip-list">${brands.length ? brands.map(b => `<span class="catalog-chip">${esc(b)}<button type="button" onclick="adminRemoveBrand(${q(b)})" aria-label="Remove brand ${esc(b)}">×</button></span>`).join('') : '<p class="muted" style="font-size:12px">No brands yet.</p>'}</div></div></div>
      <div class="panel"><div class="panel-head"><div><h2>Curated collections</h2><p>Storefront “Curated Collections” tiles with image, description, slug and SEO.</p></div><span class="result-count">${collections.length} collection${collections.length === 1 ? '' : 's'}</span></div><div class="panel-body"><form class="catalog-section-form" onsubmit="adminAddCollection(event)"><div class="form-grid"><div class="field"><label for="newColTitle">Collection title</label><input class="input" id="newColTitle" placeholder="e.g. Festive Home Edit" required></div><div class="field"><label for="newColCategory">Category</label><select class="input" id="newColCategory">${categories.map(c => `<option value="${esc(c)}">${esc(c)}</option>`).join('') || '<option value="">General</option>'}</select></div></div><button class="btn primary sm" type="submit">${icon('plus')} Add collection</button></form><div class="catalog-list" style="margin-top:12px">${collections.length ? collections.map((c, ci) => `<div class="catalog-row-card"><div><div class="cell-main">${esc(c.title || 'Collection')}</div><div class="cell-sub">${esc(c.category || 'Uncategorised')} · ${esc(c.id || '')}${c.description ? ' · ' + esc(c.description) : ''}</div><div class="cell-sub mono">/collection/${esc(c.slug || '')}${c.image ? ' · Image set' : ''}</div></div><div class="table-actions"><button class="btn ghost sm" type="button" onclick="moveCatalogCollection(${q(c.id || '')},-1)" ${ci === 0 ? 'disabled' : ''} aria-label="Move collection ${esc(c.title || '')} up">↑</button><button class="btn ghost sm" type="button" onclick="moveCatalogCollection(${q(c.id || '')},1)" ${ci === collections.length - 1 ? 'disabled' : ''} aria-label="Move collection ${esc(c.title || '')} down">↓</button><button class="btn ghost sm" onclick="openCollectionEditModal(${q(c.id || '')})">${icon('edit')} Edit</button><button class="btn danger sm" onclick="adminDeleteCollection(${q(c.id || '')})" aria-label="Delete collection ${esc(c.title || '')}">${icon('trash')} Delete</button></div></div>`).join('') : emptyBox('No collections yet', 'Add a collection above.', 'layout')}</div></div></div>
    </div></div>
    <div class="panel" style="margin-top:18px"><div class="panel-head"><div><h2>Advanced bulk editor</h2><p>Optional power-user view — standard forms above are recommended for everyday use.</p></div></div><div class="panel-body"><details class="catalog-bulk-box" open><summary>Show bulk editor</summary><form id="catalogForm" onsubmit="submitCatalog(event)" style="margin-top:10px">
      <div class="field"><label for="catCategories">Categories &amp; subcategories (bulk)</label><textarea class="input" id="catCategories" rows="6" placeholder="Electronics | Audio, Wearables">${esc(catLines)}</textarea></div>
      <div class="field"><label for="catSections">Sections (bulk)</label><textarea class="input" id="catSections" rows="5" placeholder="Audio &amp; Wearables | Electronics | Audio | Description">${esc(secLines)}</textarea></div>
      <div class="field"><label for="catBrands">Brands / sellers (bulk)</label><textarea class="input" id="catBrands" rows="5">${esc(brands.join('\n'))}</textarea></div>
      <div class="field"><label for="catCollections">Curated collections (bulk · Title | Category)</label><textarea class="input" id="catCollections" rows="4">${esc(collections.map(c => (c.title || 'Collection') + ' | ' + (c.category || '')).join('\n'))}</textarea></div>
      <p class="login-error" id="catErr" role="alert"></p><div class="table-actions"><button class="btn primary" type="submit">${icon('check')} Save bulk catalogue</button><button class="btn ghost" type="button" onclick="renderContent()">Reset</button></div></form></details></div></div>`;
}
function catalogCtx() {
  const src = obj('catalog');
  const clone = (v, d) => { try { return JSON.parse(JSON.stringify(v === undefined || v === null ? d : v)); } catch (e) { return d; } };
  return { categories: clone(src.categories, []), subcategories: clone(src.subcategories, {}), sections: clone(src.sections, []), brands: clone(src.brands, []), collections: clone(src.collections, []), categoryMeta: clone(src.categoryMeta, {}) };
}
async function saveCatalogAdmin(c, message, extra) {
  try {
    await api('/api/admin/catalog', { method: 'PUT', body: Object.assign({ categories: c.categories, subcategories: c.subcategories, sections: c.sections, brands: c.brands, collections: c.collections, categoryMeta: c.categoryMeta || {} }, extra || {}) });
    await refreshAfterMutation(message || 'Catalogue updated');
  } catch (err) { toast(err.message || 'Could not save catalogue', 'error'); }
}
const CATALOG_ICONS = ['grid', 'box', 'tag', 'store', 'truck', 'shield', 'star', 'heart', 'bag', 'card', 'wallet', 'ledger', 'trend', 'layout', 'flag', 'clock', 'search', 'users', 'check', 'alert', 'info', 'gift', 'file', 'moon'];
function catalogIconOptions(selected) { const cur = CATALOG_ICONS.includes(selected) ? selected : 'grid'; return CATALOG_ICONS.map(ic => `<option value="${ic}" ${ic === cur ? 'selected' : ''}>${ic}</option>`).join(''); }
async function moveCatalogCategory(name, dir) {
  const c = catalogCtx(); const i = c.categories.indexOf(name); const j = i + dir; if (i < 0 || j < 0 || j >= c.categories.length) return;
  [c.categories[i], c.categories[j]] = [c.categories[j], c.categories[i]];
  await saveCatalogAdmin(c, 'Category order updated', { categoryOrder: c.categories });
}
async function moveCatalogSubcategory(cat, idx, dir) {
  const c = catalogCtx(); const list = c.subcategories[cat] || []; const j = idx + dir; if (idx < 0 || j < 0 || j >= list.length) return;
  [list[idx], list[j]] = [list[j], list[idx]]; c.subcategories[cat] = list;
  await saveCatalogAdmin(c, 'Subcategory order updated');
}
async function moveCatalogSection(id, dir) {
  const c = catalogCtx(); const i = c.sections.findIndex(x => String(x.id) === String(id)); const j = i + dir; if (i < 0 || j < 0 || j >= c.sections.length) return;
  [c.sections[i], c.sections[j]] = [c.sections[j], c.sections[i]];
  await saveCatalogAdmin(c, 'Section order updated');
}
async function moveCatalogCollection(id, dir) {
  const c = catalogCtx(); const i = c.collections.findIndex(x => String(x.id) === String(id)); const j = i + dir; if (i < 0 || j < 0 || j >= c.collections.length) return;
  [c.collections[i], c.collections[j]] = [c.collections[j], c.collections[i]];
  await saveCatalogAdmin(c, 'Collection order updated');
}
function openCategoryMetaModal(name) {
  const c = catalogCtx(); const meta = (c.categoryMeta && c.categoryMeta[name]) || {};
  openModal({ title: 'Category settings', subtitle: name + ' · icon, image, slug & SEO', body: `<form id="catMetaForm" onsubmit="submitCategoryMeta(event,${q(name)})"><div class="form-grid"><div class="field"><label for="cmIcon">Category icon</label><select class="input" id="cmIcon">${catalogIconOptions(meta.icon || 'grid')}</select></div><div class="field"><label for="cmSlug">Slug</label><input class="input mono" id="cmSlug" value="${esc(meta.slug || String(name).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''))}" placeholder="electronics"></div></div><div class="field"><label for="cmImage">Category image <span class="hint" style="display:inline">(optional)</span></label><div class="catalog-inline-add" style="margin-bottom:0"><input class="input" id="cmImage" value="${esc(meta.image || '')}" placeholder="https://… or assets/…"><label class="btn ghost sm" for="cmUpload">Upload</label><input type="file" id="cmUpload" accept="image/png,image/jpeg,image/webp" style="display:none" onchange="uploadAdminImage(this,'cmImage','catalog')"></div></div><div class="field"><label for="cmSeoTitle">SEO title</label><input class="input" id="cmSeoTitle" maxlength="120" value="${esc(meta.seoTitle || (name + ' | Qvanto'))}" placeholder="Electronics | Qvanto"></div><div class="field"><label for="cmSeoDesc">SEO description</label><textarea class="input" id="cmSeoDesc" rows="2" maxlength="240" placeholder="Short description for search engines">${esc(meta.seoDescription || '')}</textarea></div><p class="login-error" id="cmErr" role="alert"></p></form>`, footer: `<button class="btn ghost" onclick="closeModal()">Cancel</button><button class="btn primary" type="submit" form="catMetaForm">Save category settings</button>` });
}
async function submitCategoryMeta(e, name) {
  e.preventDefault(); formError('cmErr', '');
  const meta = { slug: $('cmSlug').value.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, ''), icon: $('cmIcon').value || 'grid', image: $('cmImage').value.trim(), seoTitle: $('cmSeoTitle').value.trim(), seoDescription: $('cmSeoDesc').value.trim() };
  if (!meta.slug) return formError('cmErr', 'Slug is required.');
  const c = catalogCtx(); c.categoryMeta = c.categoryMeta || {}; c.categoryMeta[name] = meta;
  closeModal(); await saveCatalogAdmin(c, 'Category “' + name + '” settings updated', { categoryMeta: { [name]: meta } });
}
function openCollectionEditModal(id) {
  const c = catalogCtx(); const col = c.collections.find(x => String(x.id) === String(id)); if (!col) return toast('Collection not found', 'error');
  openModal({ title: 'Edit collection', subtitle: col.title || col.id, body: `<form id="collectionEditForm" onsubmit="submitCollectionEdit(event,${q(id)})"><div class="form-grid"><div class="field"><label for="ceTitle">Collection title</label><input class="input" id="ceTitle" value="${esc(col.title || '')}" required></div><div class="field"><label for="ceCategory">Category</label><select class="input" id="ceCategory">${c.categories.map(x => `<option value="${esc(x)}" ${x === col.category ? 'selected' : ''}>${esc(x)}</option>`).join('') || `<option value="${esc(col.category || 'General')}">${esc(col.category || 'General')}</option>`}</select></div></div><div class="field"><label for="ceDesc">Description</label><textarea class="input" id="ceDesc" rows="2" placeholder="Short editorial description">${esc(col.description || '')}</textarea></div><div class="field"><label for="ceImage">Collection image <span class="hint" style="display:inline">(optional)</span></label><div class="catalog-inline-add" style="margin-bottom:0"><input class="input" id="ceImage" value="${esc(col.image || '')}" placeholder="https://… or assets/…"><label class="btn ghost sm" for="ceUpload">Upload</label><input type="file" id="ceUpload" accept="image/png,image/jpeg,image/webp" style="display:none" onchange="uploadAdminImage(this,'ceImage','catalog')"></div></div><div class="field"><label for="ceSlug">Slug</label><input class="input mono" id="ceSlug" value="${esc(col.slug || '')}" placeholder="festive-home-edit"></div><div class="field"><label for="ceSeoTitle">SEO title</label><input class="input" id="ceSeoTitle" maxlength="120" value="${esc(col.seoTitle || ((col.title || 'Collection') + ' | Qvanto'))}"></div><div class="field"><label for="ceSeoDesc">SEO description</label><textarea class="input" id="ceSeoDesc" rows="2" maxlength="240">${esc(col.seoDescription || '')}</textarea></div><p class="login-error" id="ceErr" role="alert"></p></form>`, footer: `<button class="btn ghost" onclick="closeModal()">Cancel</button><button class="btn primary" type="submit" form="collectionEditForm">Save collection</button>` });
}
async function submitCollectionEdit(e, id) {
  e.preventDefault(); formError('ceErr', ''); const c = catalogCtx(); const col = c.collections.find(x => String(x.id) === String(id)); if (!col) return formError('ceErr', 'Collection not found.');
  const title = $('ceTitle').value.trim(); if (!title) return formError('ceErr', 'Collection title is required.');
  col.title = title; col.category = $('ceCategory').value; col.description = $('ceDesc').value.trim(); col.image = $('ceImage').value.trim(); col.slug = $('ceSlug').value.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); col.seoTitle = $('ceSeoTitle').value.trim(); col.seoDescription = $('ceSeoDesc').value.trim();
  closeModal(); await saveCatalogAdmin(c, 'Collection “' + title + '” updated');
}
function openCategoryModal() { openModal({ title: 'New category', subtitle: 'Create a top-level product category', body: `<form id="newCategoryModalForm" onsubmit="submitNewCategoryModal(event)"><div class="field"><label for="modalCatName">Category name</label><input class="input" id="modalCatName" placeholder="e.g. Footwear" required><span class="hint">You can add subcategories right after creating the category.</span></div><p class="login-error" id="catModalErr" role="alert"></p></form>`, footer: `<button class="btn ghost" onclick="closeModal()">Cancel</button><button class="btn primary" type="submit" form="newCategoryModalForm">Create category</button>` }); setTimeout(() => $('modalCatName') && $('modalCatName').focus(), 50); }
async function submitNewCategoryModal(e) { e.preventDefault(); formError('catModalErr', ''); const name = $('modalCatName').value.trim(); if (!name) return formError('catModalErr', 'Enter a category name.'); const c = catalogCtx(); if (c.categories.some(x => x.toLowerCase() === name.toLowerCase())) return formError('catModalErr', 'That category already exists.'); c.categories.push(name); c.subcategories[name] = []; closeModal(); await saveCatalogAdmin(c, 'Category “' + name + '” created'); }
async function adminAddCatalogCategory() { const input = $('newCatName'); const name = input ? input.value.trim() : ''; if (!name) return toast('Type a category name first', 'error'); const c = catalogCtx(); if (c.categories.some(x => x.toLowerCase() === name.toLowerCase())) return toast('That category already exists', 'error'); c.categories.push(name); c.subcategories[name] = []; if (input) input.value = ''; await saveCatalogAdmin(c, 'Category “' + name + '” created'); }
async function adminDeleteCatalogCategory(name) { const count = arr('products').filter(p => p.cat === name).length; if (count > 0) return toast('Cannot delete “' + name + '” — ' + count + ' product(s) still use it. Rename it or move products first.', 'error'); if (!confirm('Delete category “' + name + '” and its subcategories?')) return; const c = catalogCtx(); c.categories = c.categories.filter(x => x !== name); delete c.subcategories[name]; c.sections = c.sections.filter(s => s.category !== name); await saveCatalogAdmin(c, 'Category “' + name + '” deleted'); }
async function adminAddCatalogSubcategory(cat, idx) { const input = $('subInput-' + idx); const name = input ? input.value.trim() : ''; if (!name) return toast('Type a subcategory name first', 'error'); const c = catalogCtx(); if (!c.subcategories[cat]) c.subcategories[cat] = []; if (c.subcategories[cat].some(x => x.toLowerCase() === name.toLowerCase())) return toast('That subcategory already exists', 'error'); c.subcategories[cat].push(name); if (input) input.value = ''; await saveCatalogAdmin(c, 'Subcategory “' + name + '” added to ' + cat); }
async function adminDeleteCatalogSubcategory(cat, sub) { const count = arr('products').filter(p => p.cat === cat && p.subcat === sub).length; if (count > 0) return toast('Cannot delete “' + sub + '” — ' + count + ' product(s) still use it.', 'error'); if (!confirm('Delete subcategory “' + sub + '” from ' + cat + '?')) return; const c = catalogCtx(); c.subcategories[cat] = (c.subcategories[cat] || []).filter(x => x !== sub); c.sections = c.sections.map(s => (s.category === cat && s.subcategory === sub) ? Object.assign({}, s, { subcategory: '' }) : s); await saveCatalogAdmin(c, 'Subcategory “' + sub + '” deleted'); }
function openCatalogRenameModal(type, cat, sub) {
  const value = type === 'category' ? cat : sub; const title = type === 'category' ? 'Rename category' : 'Rename subcategory'; const label = type === 'category' ? 'Category name' : 'Subcategory name';
  openModal({ title, subtitle: type === 'subcategory' ? cat + ' › ' + sub : cat, body: `<form id="catalogRenameForm" onsubmit="submitCatalogRename(event,'${type}',${q(cat)},${q(sub)})"><div class="field"><label for="renameCatalogValue">${label}</label><input class="input" id="renameCatalogValue" value="${esc(value)}" required></div><p class="login-error" id="renameCatErr" role="alert"></p></form>`, footer: `<button class="btn ghost" onclick="closeModal()">Cancel</button><button class="btn primary" type="submit" form="catalogRenameForm">Save name</button>` });
}
async function submitCatalogRename(e, type, cat, sub) { e.preventDefault(); formError('renameCatErr', ''); const newName = $('renameCatalogValue').value.trim(); if (!newName) return formError('renameCatErr', 'Enter a name.'); const c = catalogCtx();
  if (type === 'category') { if (newName === cat) { closeModal(); return; } if (c.categories.some(x => x !== cat && x.toLowerCase() === newName.toLowerCase())) return formError('renameCatErr', 'That category already exists.'); c.categories = c.categories.map(x => x === cat ? newName : x); c.subcategories[newName] = c.subcategories[cat] || []; delete c.subcategories[cat]; if (c.categoryMeta && c.categoryMeta[cat]) { c.categoryMeta[newName] = c.categoryMeta[cat]; delete c.categoryMeta[cat]; } c.sections = c.sections.map(s => s.category === cat ? Object.assign({}, s, { category: newName }) : s); c.collections = c.collections.map(col => col.category === cat ? Object.assign({}, col, { category: newName }) : col); closeModal(); await saveCatalogAdmin(c, 'Category renamed to “' + newName + '”', { categoryRenames: { [cat]: newName } }); return; }
  if (newName === sub) { closeModal(); return; } const list = c.subcategories[cat] || []; if (list.some(x => x !== sub && x.toLowerCase() === newName.toLowerCase())) return formError('renameCatErr', 'That subcategory already exists.'); c.subcategories[cat] = list.map(x => x === sub ? newName : x); c.sections = c.sections.map(s => (s.category === cat && s.subcategory === sub) ? Object.assign({}, s, { subcategory: newName }) : s); closeModal(); await saveCatalogAdmin(c, 'Subcategory renamed to “' + newName + '”', { subcategoryRenames: [{ category: cat, from: sub, to: newName }] });
}
function syncNewSectionSubcats() { const cat = ($('newSecCat') || {}).value || ''; if ($('newSecSub')) $('newSecSub').innerHTML = catalogSubcatOptions(cat, ''); }
function syncEditSectionSubcats() { const cat = ($('esCat') || {}).value || ''; if ($('esSub')) $('esSub').innerHTML = catalogSubcatOptions(cat, ''); }
async function adminAddCatalogSection(e) { e.preventDefault(); const title = $('newSecTitle').value.trim(); const category = $('newSecCat').value; const subcategory = $('newSecSub').value || ''; const description = $('newSecDesc').value.trim(); if (!title) return toast('Enter a section name', 'error'); const c = catalogCtx(); if (c.sections.some(s => String(s.title || '').toLowerCase() === title.toLowerCase())) return toast('A section with that name already exists', 'error'); const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 24) || 'section'; let id = 'sec-' + slug; if (c.sections.some(s => s.id === id)) id = id + '-' + Math.random().toString(36).slice(2, 5); c.sections.push({ id, title, category: category || 'General', subcategory, description, enabled: true }); await saveCatalogAdmin(c, 'Section “' + title + '” added'); }
function openSectionModal() {
  const c = catalogCtx(); const defaultCat = c.categories[0] || '';
  openModal({ title: 'Create section', subtitle: 'Group products for merchandising and product creation', body: `<form id="sectionModalForm" onsubmit="submitSectionModal(event)"><div class="field"><label for="smTitle">Section name</label><input class="input" id="smTitle" placeholder="e.g. Audio &amp; Wearables" required></div><div class="form-grid"><div class="field"><label for="smCat">Category</label><select class="input" id="smCat" onchange="$('smSub').innerHTML=catalogSubcatOptions(this.value,'')">${c.categories.map(x => `<option value="${esc(x)}">${esc(x)}</option>`).join('') || '<option value="">General</option>'}</select></div><div class="field"><label for="smSub">Subcategory (optional)</label><select class="input" id="smSub">${catalogSubcatOptions(defaultCat, '')}</select></div></div><div class="field"><label for="smDesc">Short description</label><input class="input" id="smDesc" placeholder="What belongs in this section?"></div><p class="login-error" id="smErr" role="alert"></p></form>`, footer: `<button class="btn ghost" onclick="closeModal()">Cancel</button><button class="btn primary" type="submit" form="sectionModalForm">Create section</button>` });
}
async function submitSectionModal(e) { e.preventDefault(); formError('smErr', ''); const title = $('smTitle').value.trim(); if (!title) return formError('smErr', 'Enter a section name.'); const c = catalogCtx(); if (c.sections.some(s => String(s.title || '').toLowerCase() === title.toLowerCase())) return formError('smErr', 'A section with that name already exists.'); const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 24) || 'section'; let id = 'sec-' + slug; if (c.sections.some(s => s.id === id)) id = id + '-' + Math.random().toString(36).slice(2, 5); c.sections.push({ id, title, category: $('smCat').value || 'General', subcategory: $('smSub').value || '', description: $('smDesc').value.trim(), enabled: true }); closeModal(); await saveCatalogAdmin(c, 'Section “' + title + '” created'); }
function openCatalogEditSectionModal(id) {
  const c = catalogCtx(); const sec = c.sections.find(s => String(s.id) === String(id)); if (!sec) return toast('Section not found', 'error');
  openModal({ title: 'Edit section', subtitle: sec.title, body: `<form id="editCatalogSectionForm" onsubmit="submitCatalogSectionEdit(event,${q(id)})"><div class="form-grid"><div class="field"><label for="esTitle">Section name</label><input class="input" id="esTitle" value="${esc(sec.title || '')}" required></div><div class="field"><label for="esSlug">Slug</label><input class="input mono" id="esSlug" value="${esc(sec.slug || '')}" placeholder="audio-wearables"></div></div><div class="form-grid"><div class="field"><label for="esCat">Category</label><select class="input" id="esCat" onchange="syncEditSectionSubcats()">${c.categories.map(x => `<option value="${esc(x)}" ${x === sec.category ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select></div><div class="field"><label for="esSub">Subcategory (optional)</label><select class="input" id="esSub">${catalogSubcatOptions(sec.category || '', sec.subcategory || '')}</select></div><div class="field"><label for="esIcon">Section icon</label><select class="input" id="esIcon">${catalogIconOptions(sec.icon || 'grid')}</select></div></div><div class="field"><label for="esDesc">Short description</label><input class="input" id="esDesc" value="${esc(sec.description || '')}"></div><div class="field"><label for="esImage">Section image <span class="hint" style="display:inline">(optional hero image)</span></label><div class="catalog-inline-add" style="margin-bottom:0"><input class="input" id="esImage" value="${esc(sec.image || '')}" placeholder="https://… or assets/…"><label class="btn ghost sm" for="esUpload">Upload</label><input type="file" id="esUpload" accept="image/png,image/jpeg,image/webp" style="display:none" onchange="uploadAdminImage(this,'esImage','catalog')"></div></div><div class="field"><label for="esSeoTitle">SEO title</label><input class="input" id="esSeoTitle" maxlength="120" value="${esc(sec.seoTitle || ((sec.title || 'Section') + ' | Qvanto'))}"></div><div class="field"><label for="esSeoDesc">SEO description</label><textarea class="input" id="esSeoDesc" rows="2" maxlength="240">${esc(sec.seoDescription || sec.description || '')}</textarea></div><label style="display:flex;align-items:center;gap:8px;font-size:12px;font-weight:500"><input type="checkbox" id="esEnabled" ${sec.enabled === false ? '' : 'checked'}> Section is active</label><p class="login-error" id="esErr" role="alert"></p></form>`, footer: `<button class="btn ghost" onclick="closeModal()">Cancel</button><button class="btn primary" type="submit" form="editCatalogSectionForm">Save section</button>` });
}
async function submitCatalogSectionEdit(e, id) { e.preventDefault(); formError('esErr', ''); const title = $('esTitle').value.trim(); if (!title) return formError('esErr', 'Enter a section name.'); const c = catalogCtx(); const sec = c.sections.find(s => String(s.id) === String(id)); if (!sec) return formError('esErr', 'Section not found.'); sec.title = title; sec.slug = ($('esSlug') || {}).value ? $('esSlug').value.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') : ''; sec.category = $('esCat').value || 'General'; sec.subcategory = $('esSub').value || ''; sec.description = $('esDesc').value.trim(); sec.icon = ($('esIcon') || {}).value || 'grid'; sec.image = ($('esImage') || {}).value ? $('esImage').value.trim() : ''; sec.seoTitle = ($('esSeoTitle') || {}).value ? $('esSeoTitle').value.trim() : ''; sec.seoDescription = ($('esSeoDesc') || {}).value ? $('esSeoDesc').value.trim() : ''; sec.enabled = !!$('esEnabled').checked; closeModal(); await saveCatalogAdmin(c, 'Section “' + title + '” updated'); }
async function adminDeleteCatalogSection(id) { const idStr = String(id || ''); if (!confirm('Delete this section?')) return; const c = catalogCtx(); c.sections = c.sections.filter(s => String(s.id) !== idStr); await saveCatalogAdmin(c, 'Section deleted'); }
async function adminAddBrand() { const input = $('newBrandName'); const name = input ? input.value.trim() : ''; if (!name) return toast('Type a brand name first', 'error'); const c = catalogCtx(); if (c.brands.some(b => b.toLowerCase() === name.toLowerCase())) return toast('That brand already exists', 'error'); c.brands.push(name); if (input) input.value = ''; await saveCatalogAdmin(c, 'Brand “' + name + '” added'); }
async function adminRemoveBrand(name) { if (!confirm('Remove brand “' + name + '”?')) return; const c = catalogCtx(); c.brands = c.brands.filter(b => b !== name); await saveCatalogAdmin(c, 'Brand “' + name + '” removed'); }
async function adminAddCollection(e) { e.preventDefault(); const title = $('newColTitle').value.trim(); const category = $('newColCategory').value; if (!title) return toast('Enter a collection title', 'error'); const c = catalogCtx(); if (c.collections.some(x => String(x.title || '').toLowerCase() === title.toLowerCase())) return toast('A collection with that title already exists', 'error'); const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 20) || 'collection'; let id = 'col-' + slug; if (c.collections.some(x => x.id === id)) id = id + '-' + Math.random().toString(36).slice(2, 5); c.collections.push({ id, title, category: category || 'General' }); await saveCatalogAdmin(c, 'Collection “' + title + '” added'); }
async function adminDeleteCollection(id) { if (!confirm('Delete this collection?')) return; const c = catalogCtx(); c.collections = c.collections.filter(x => String(x.id) !== String(id)); await saveCatalogAdmin(c, 'Collection deleted'); }
async function submitCatalog(e) {
  e.preventDefault(); formError('catErr', '');
  const lines = $('catCategories').value.split('\n').map(x => x.trim()).filter(Boolean);
  const categories = []; const subcategories = {};
  for (const line of lines) { const parts = line.split('|'); const name = (parts[0] || '').trim(); if (!name) continue; if (categories.includes(name)) continue; categories.push(name); const subs = (parts[1] || '').split(',').map(x => x.trim()).filter(Boolean); subcategories[name] = subs; }
  if (!categories.length) return formError('catErr', 'Add at least one category.');
  const brands = $('catBrands').value.split('\n').map(x => x.trim()).filter(Boolean);
  const collections = $('catCollections').value.split('\n').map(x => x.trim()).filter(Boolean).map((line, i) => { const p = line.split('|'); return { id: 'col-' + (i + 1), title: (p[0] || '').trim(), category: (p[1] || '').trim() }; }).filter(x => x.title);
  const existingSec = Array.isArray(obj('catalog').sections) ? obj('catalog').sections : [];
  const sections = $('catSections').value.split('\n').map(x => x.trim()).filter(Boolean).map((line, idx) => { const p = line.split('|').map(x => x.trim()); const title = p[0] || ''; const old = existingSec.find(x => x.title === title); return { id: old ? old.id : 'sec-' + (idx + 1), title, category: p[1] || '', subcategory: p[2] || '', description: p[3] || '', enabled: true }; }).filter(x => x.title);
  try { await api('/api/admin/catalog', { method: 'PUT', body: { categories, subcategories, sections, brands, collections } }); await refreshAfterMutation('Catalogue taxonomy updated'); } catch (err) { formError('catErr', err.message); }
}

/* ---------- B2B Trade ---------- */
function renderB2B() {
  const b = obj('b2b'); const accounts = Array.isArray(b.accounts) ? b.accounts : [], tiers = Array.isArray(b.tiers) ? b.tiers : [], rfqs = Array.isArray(b.rfqs) ? b.rfqs : [], quotes = Array.isArray(b.quotes) ? b.quotes : [], pos = Array.isArray(b.pos) ? b.pos : [], samples = Array.isArray(b.samples) ? b.samples : [];
  return pageHead('B2B Trade', 'Verify business buyers, manage tier pricing, RFQ quotes and bulk purchase orders.', `<button class="btn ghost" onclick="openTierModal()">${icon('plus')} New tier price</button>`) + partialErrors(['b2b']) +
    `<div class="metric-strip">${metric('Business accounts', num(accounts.length))}${metric('Tier prices', num(tiers.length))}${metric('RFQs', num(rfqs.length))}${metric('Purchase orders', num(pos.length))}</div>
    <div class="panel" style="margin-bottom:18px"><div class="panel-head"><div><h2>Business accounts</h2><p>Verify companies before B2B trade</p></div><span class="result-count">${accounts.length} account${accounts.length === 1 ? '' : 's'}</span></div>${accounts.length ? `<div class="table-wrap"><table class="data"><thead><tr><th>Company</th><th>User</th><th>GSTIN</th><th>Status</th><th>Requested</th><th>Action</th></tr></thead><tbody>${accounts.map(a => `<tr><td><div class="cell-main">${esc(a.companyName || '—')}</div><div class="cell-sub mono">${esc(a.id || '')}</div></td><td class="cell-sub">${esc(a.userId || '—')}</td><td class="mono">${esc(a.gstin || '—')}</td><td>${badge(a.verified ? 'VERIFIED' : 'PENDING')}</td><td class="cell-sub">${esc(dateFmt(a.createdAt))}</td><td><button class="btn ${a.verified ? 'ghost' : 'success'} sm" onclick="verifyB2B(${q(a.id)},${!a.verified})">${a.verified ? 'Unverify' : icon('check') + ' Verify'}</button></td></tr>`).join('')}</tbody></table></div>` : emptyBox('No business accounts', 'Business buyers can register through the B2B account API.', 'users')}</div>
    <div class="grid-2" style="margin-bottom:18px"><div class="panel"><div class="panel-head"><div><h2>Tiered pricing</h2><p>MOQ price breaks per SKU</p></div></div>${tiers.length ? `<div class="table-wrap"><table class="data"><thead><tr><th>SKU</th><th>Vendor</th><th>Min qty</th><th>Unit price</th></tr></thead><tbody>${tiers.map(t => `<tr><td class="mono">${esc(t.sku || '')}</td><td>${esc(t.vendorId || '')}</td><td class="num">${num(t.minQty || 0)}</td><td class="num">${money(t.unitPrice || 0)}</td></tr>`).join('')}</tbody></table></div>` : `<div class="panel-body"><p class="muted" style="font-size:12px">No tier prices yet.</p></div>`}</div>
    <div class="panel"><div class="panel-head"><div><h2>Purchase orders</h2><p>Generated from accepted quotes</p></div><span class="result-count">${pos.length} PO${pos.length === 1 ? '' : 's'}</span></div>${pos.length ? `<div class="table-wrap"><table class="data"><thead><tr><th>PO</th><th>Vendor</th><th>Buyer</th><th>Qty</th><th>Total</th><th>Status</th></tr></thead><tbody>${pos.map(p => `<tr><td class="mono">${esc(p.id || '')}</td><td>${esc(p.vendorId || '')}</td><td class="cell-sub">${esc(p.buyer || '')}</td><td class="num">${num(p.qty || 0)}</td><td class="num">${money(p.total || 0)}</td><td>${badge(p.status || 'CREATED')}</td></tr>`).join('')}</tbody></table></div>` : `<div class="panel-body"><p class="muted" style="font-size:12px">No purchase orders yet.</p></div>`}</div></div>
    <div class="panel"><div class="panel-head"><div><h2>RFQs, quotes &amp; samples</h2><p>Live requests-for-quote, vendor quotations and sample requests</p></div><span class="result-count">${rfqs.length} RFQ · ${quotes.length} quote · ${samples.length} sample</span></div>${rfqs.length ? `<div class="table-wrap"><table class="data"><thead><tr><th>RFQ</th><th>Buyer</th><th>Title</th><th>Qty</th><th>Status</th><th>Quotes</th><th>Created</th></tr></thead><tbody>${rfqs.slice().reverse().map(r => `<tr><td class="mono">${esc(r.id || '')}</td><td class="cell-sub">${esc(r.buyer || '')}</td><td>${esc(r.title || '')}</td><td class="num">${num(r.qty || 0)}</td><td>${badge(r.status || 'OPEN')}</td><td>${(r.quotes || []).length}</td><td class="cell-sub">${esc(dateFmt(r.createdAt))}</td></tr>`).join('')}</tbody></table></div>` : emptyBox('No RFQs yet', 'Vendor RFQ requests will appear here with quotes and awards.', 'bag')}</div>`;
}
function openTierModal() {
  openModal({ title: 'Create tier price', subtitle: 'MOQ price break for a SKU', body: `<form id="tierForm" onsubmit="submitTier(event)"><div class="form-grid"><div class="field"><label for="btSku">SKU / product ID</label><input class="input" id="btSku" placeholder="earbuds" required></div><div class="field"><label for="btVendor">Vendor ID</label><input class="input" id="btVendor" value="v1" required></div><div class="field"><label for="btQty">Minimum quantity</label><input class="input" id="btQty" type="number" min="1" step="1" value="10" required></div><div class="field"><label for="btPrice">Unit price (₹)</label><input class="input" id="btPrice" type="number" min="1" step="0.01" required></div></div><p class="login-error" id="tierErr" role="alert"></p></form>`, footer: `<button class="btn ghost" onclick="closeModal()">Cancel</button><button class="btn primary" type="submit" form="tierForm">Create tier price</button>` });
}
async function submitTier(e) { e.preventDefault(); formError('tierErr', ''); try { await api('/api/b2b/tiers', { method: 'POST', body: { sku: $('btSku').value.trim(), vendorId: $('btVendor').value.trim() || 'v1', minQty: Number($('btQty').value), unitPrice: Number($('btPrice').value) } }); closeModal(); await refreshAfterMutation('Tier price created'); } catch (err) { formError('tierErr', err.message); } }
async function verifyB2B(id, verified) { try { await api('/api/admin/b2b/accounts/' + encodeURIComponent(id), { method: 'PUT', body: { verified } }); await refreshAfterMutation('Business account ' + (verified ? 'verified' : 'unverified')); } catch (err) { toast(err.message, 'error'); } }

/* ---------- Auctions ---------- */
function renderAuctions() {
  const auctions = arr('adminAuctions');
  return pageHead('Auctions', 'Publish auction lots, monitor bids and offers, and settle winners into orders.', `<button class="btn primary" onclick="openAuctionModal()">${icon('plus')} New auction</button>`) + partialErrors(['adminAuctions']) +
    `<div class="metric-strip">${metric('Auctions', num(auctions.length))}${metric('Live / scheduled', num(auctions.filter(a => ['LIVE', 'SCHEDULED'].includes(String(a.status))).length))}${metric('Settled', num(auctions.filter(a => a.settled).length))}${metric('With bids', num(auctions.filter(a => a.currentBid != null).length))}</div>
    ${auctions.length ? `<div class="grid-2 equal">${auctions.slice().reverse().map(a => `<div class="panel"><div class="panel-head"><div><h2>${esc(a.title || 'Auction')}</h2><p>${esc(a.id || '')} · ${badge(a.status || 'SCHEDULED')} ${a.settled ? badge('SETTLED') : ''}</p></div></div><div class="panel-body"><dl class="kv"><dt>Starting price</dt><dd class="num">${money(a.startingPrice || 0)}</dd><dt>Current bid</dt><dd class="num"><strong>${a.currentBid != null ? money(a.currentBid) : '—'}</strong></dd><dt>Min increment</dt><dd class="num">${money(a.minIncrement || 0)}</dd><dt>Winner</dt><dd>${esc(a.winnerUserId || a.currentBidderUserId || '—')}</dd><dt>Ends</dt><dd>${esc(dateFmt(a.endsAt))}</dd><dt>Bids / offers</dt><dd>${(a.bids || []).length} bids · ${(a.offers || []).length} offers</dd>${a.orderId ? `<dt>Order</dt><dd class="mono">${esc(a.orderId)}</dd>` : ''}</dl><div class="table-actions" style="margin-top:14px">${!a.settled ? `<button class="btn gold sm" onclick="settleAuction(${q(a.id)})">${icon('check')} Settle winner</button>` : ''}</div></div></div>`).join('')}</div>` : emptyBox('No auctions yet', 'Create an auction with starting price, increment and end time.', 'clock', `<button class="btn primary sm" onclick="openAuctionModal()">New auction</button>`)}`;
}
function openAuctionModal() {
  openModal({ title: 'Create auction', subtitle: 'Seller listing with reserve-style bidding rules', body: `<form id="auctionForm" onsubmit="submitAuction(event)"><div class="field"><label for="auTitle">Auction title</label><input class="input" id="auTitle" placeholder="e.g. Vintage Camera Lot" required></div><div class="form-grid"><div class="field"><label for="auSeller">Seller email</label><input class="input" id="auSeller" type="email" value="vendor@qvanto.com" required></div><div class="field"><label for="auStart">Starting price (₹)</label><input class="input" id="auStart" type="number" min="1" step="1" value="5000" required></div><div class="field"><label for="auInc">Min increment (₹)</label><input class="input" id="auInc" type="number" min="1" step="1" value="100" required></div><div class="field"><label for="auBuy">Buy now price (₹ optional)</label><input class="input" id="auBuy" type="number" min="1" step="1" placeholder="Optional"></div><div class="field"><label for="auEnds">Duration (hours)</label><input class="input" id="auEnds" type="number" min="0.1" step="0.5" value="24" required></div></div><p class="login-error" id="auErr" role="alert"></p></form>`, footer: `<button class="btn ghost" onclick="closeModal()">Cancel</button><button class="btn primary" type="submit" form="auctionForm">Publish auction</button>` });
}
async function submitAuction(e) {
  e.preventDefault(); formError('auErr', '');
  const body = { title: $('auTitle').value.trim(), sellerUserId: $('auSeller').value.trim(), startingPrice: Number($('auStart').value), minIncrement: Number($('auInc').value), endsInMs: Math.round(Number($('auEnds').value) * 3600000) };
  if ($('auBuy').value) body.buyNowPrice = Number($('auBuy').value);
  try { await api('/api/auctions2', { method: 'POST', body }); closeModal(); await refreshAfterMutation('Auction published'); } catch (err) { formError('auErr', err.message); }
}
async function settleAuction(id) { if (!confirm('Settle auction ' + id + ' and create the winner order?')) return; try { const r = await api('/api/admin/auctions/' + encodeURIComponent(id) + '/settle', { method: 'POST', body: {} }); await refreshAfterMutation('Auction settled · order ' + (r.order ? r.order.id : '')); } catch (err) { toast(err.message, 'error'); } }

/* ---------- Security ---------- */
function renderSecurity() {
  const st = obj('mfaStatus'); const sessions = arr('sessions'); const enabled = !!st.enabled; const consents = arr('consentRecords'); const maint = obj('maintenance'); const lastRun = (maint.lastRun && typeof maint.lastRun === 'object') ? maint.lastRun : {}; const subRun = (lastRun.subscriptions && typeof lastRun.subscriptions === 'object') ? lastRun.subscriptions : {};
  const schedulerPanel = `<div class="panel" style="margin-top:18px"><div class="panel-head"><div><h2>Automation scheduler</h2><p>Background maintenance for scheduled CMS/pages, campaign windows, SLA escalation and subscription renewals</p></div><button class="btn primary sm" onclick="adminRunScheduler()">${icon('refresh')} Run maintenance now</button></div><div class="panel-body">${lastRun.ranAt ? `<div class="metric-strip" style="margin-bottom:10px">${metric('Campaign changes', num(lastRun.campaignsChanged || 0))}${metric('Tickets escalated', num(lastRun.ticketsEscalated || 0))}${metric('Subs renewed', num(subRun.renewed || 0))}${metric('Subs past due', num(subRun.pastDue || 0))}</div><p class="cell-sub" style="margin:0">Last run ${esc(dateFmt(lastRun.ranAt))}. Scheduler runs automatically in the backend; use Run maintenance now for an immediate deterministic pass.</p>` : `<p class="muted" style="font-size:12px;margin:0">Scheduler runs automatically in the backend. No maintenance run has been recorded yet.</p>`}</div></div>`;
  const consentPanel = `<div class="panel" style="margin-top:18px"><div class="panel-head"><div><h2>Cookie / privacy consent records</h2><p>Server-side consent audit trail captured when customers save cookie preferences</p></div><span class="result-count">${consents.length} record${consents.length === 1 ? '' : 's'}</span></div>${consents.length ? `<div class="table-wrap"><table class="data"><thead><tr><th>Visitor</th><th>Account</th><th>Essential</th><th>Analytics</th><th>Marketing</th><th>Policy</th><th>Recorded</th></tr></thead><tbody>${consents.slice(0, 10).map(r => `<tr><td class="mono">${esc(r.visitorId || '—')}</td><td class="cell-sub">${esc(r.userId || 'Guest')}</td><td>${badge('ON')}</td><td>${badge(r.analytics ? 'OPTED IN' : 'OFF')}</td><td>${badge(r.marketing ? 'OPTED IN' : 'OFF')}</td><td class="cell-sub">${esc(r.policyVersion || '—')}</td><td class="cell-sub">${esc(dateFmt(r.createdAt))}</td></tr>`).join('')}</tbody></table></div>` : `<div class="panel-body"><p class="muted" style="font-size:12px;margin:0">No consent choices have been recorded yet.</p></div>`}</div>`;
  return pageHead('Security', 'Two-factor authentication and active administrator sessions.', `<button class="btn ghost" onclick="refreshData()">${icon('refresh')} Refresh</button>`) +
    `<div class="grid-2" style="margin-bottom:18px"><div class="panel"><div class="panel-head"><div><h2>Two-factor authentication</h2><p>${enabled ? 'MFA is enabled for your administrator account' : 'Add an authenticator app for sign-in protection'}</p></div>${badge(enabled ? 'ENABLED' : 'DISABLED')}</div><div class="panel-body">${enabled ? `<p class="cell-sub" style="line-height:1.6">${num(st.recoveryCodesRemaining || 0)} recovery code(s) remaining. Disable MFA with a current authenticator code or saved recovery code.</p><div class="field"><label for="admMfaDisable">Authenticator or recovery code</label><input class="input" id="admMfaDisable" placeholder="123456 or ABCD-1234"></div><button class="btn danger" onclick="adminDisableMfa()">Disable MFA</button>` : `<div id="admMfaSetup"><button class="btn primary" onclick="adminSetupMfa()">${icon('shield')} Set up authenticator</button><p class="cell-sub" style="margin-top:12px;line-height:1.6">Standard TOTP (Google Authenticator, Authy, 1Password). Codes rotate every 30 seconds.</p></div>`}</div></div>
    <div class="panel"><div class="panel-head"><div><h2>Session policy</h2><p>Access and refresh token controls</p></div></div><div class="panel-body"><dl class="kv"><dt>Access token TTL</dt><dd>15 minutes</dd><dt>Refresh token TTL</dt><dd>30 days · single-use rotation</dd><dt>Revocation</dt><dd>Logout, logout-all and per-session revoke</dd><dt>Lockout</dt><dd>5 failed logins → temporary lock</dd><dt>Active sessions</dt><dd>${sessions.length}</dd></dl><div class="table-actions" style="margin-top:14px"><button class="btn ghost sm" onclick="adminRevokeOthers()">Sign out other sessions</button></div></div></div></div>
    <div class="panel"><div class="panel-head"><div><h2>Active sessions</h2><p>Devices currently signed in to your account</p></div><span class="result-count">${sessions.length} session${sessions.length === 1 ? '' : 's'}</span></div>${sessions.length ? `<div class="table-wrap"><table class="data"><thead><tr><th>Device</th><th>IP</th><th>Started</th><th>Last seen</th><th>Status</th><th>Action</th></tr></thead><tbody>${sessions.map(x => `<tr><td><div class="cell-main">${esc(x.device || 'Unknown device')}</div><div class="cell-sub mono">${esc(x.id || '')}</div></td><td class="mono">${esc(x.ip || '—')}</td><td class="cell-sub">${esc(dateFmt(x.createdAt))}</td><td class="cell-sub">${esc(dateFmt(x.lastSeenAt))}</td><td>${x.current ? badge('CURRENT') : badge('ACTIVE')}</td><td>${x.current ? '<span class="cell-sub">This device</span>' : `<button class="btn ghost sm" onclick="adminRevokeSession(${q(x.id)})">Revoke</button>`}</td></tr>`).join('')}</tbody></table></div>` : `<div class="panel-body"><p class="muted" style="font-size:12px">No active sessions.</p></div>`}</div>${schedulerPanel}${consentPanel}`;
}
async function adminSetupMfa() { try { const d = await api('/api/auth/mfa/setup', { method: 'POST', body: {} }); const box = $('admMfaSetup'); box.innerHTML = `<p class="cell-sub" style="line-height:1.6">Add this secret to your authenticator app for <strong>${esc(state.user?.email || 'admin')}</strong>:</p><div class="mono" style="font-size:18px;letter-spacing:.12em;padding:10px 12px;border:1px dashed var(--line);border-radius:8px;background:var(--paper-2);margin:8px 0;word-break:break-all">${esc(d.secret)}</div><div class="field"><label for="admMfaCode">6-digit authenticator code</label><input class="input" id="admMfaCode" inputmode="numeric" maxlength="6" placeholder="123456"></div><button class="btn primary" onclick="adminEnableMfa()">Verify &amp; enable MFA</button>`; } catch (err) { toast(err.message, 'error'); } }
async function adminEnableMfa() { const code = ($('admMfaCode') || {}).value || ''; if (!/^\d{6}$/.test(code.trim())) return toast('Enter the 6-digit code', 'error'); try { const d = await api('/api/auth/mfa/enable', { method: 'POST', body: { code: code.trim() } }); if (d.recoveryCodes) { openModal({ title: 'Save your recovery codes', subtitle: 'Shown once · store securely', body: `<div class="notice">Each recovery code can be used once if you lose your authenticator.</div><div class="mono" style="line-height:2;font-size:14px">${d.recoveryCodes.map(esc).join('<br>')}</div>`, footer: `<button class="btn primary" onclick="closeModal()">I have saved them</button>` }); } await refreshAfterMutation('MFA enabled'); } catch (err) { toast(err.message, 'error'); } }
async function adminDisableMfa() { const code = ($('admMfaDisable') || {}).value || ''; if (!code.trim()) return toast('Enter an authenticator or recovery code', 'error'); try { await api('/api/auth/mfa/disable', { method: 'POST', body: { code: code.trim() } }); await refreshAfterMutation('MFA disabled'); } catch (err) { toast(err.message, 'error'); } }
async function adminRevokeSession(id) { try { await api('/api/auth/sessions/' + encodeURIComponent(id), { method: 'DELETE' }); await refreshAfterMutation('Session revoked'); } catch (err) { toast(err.message, 'error'); } }
async function adminRunScheduler() { try { const r = await api('/api/admin/maintenance/run-scheduler', { method: 'POST', body: {} }); const sub = r.subscriptions || {}; await refreshAfterMutation('Maintenance run · campaigns ' + (r.campaignsChanged || 0) + ' · tickets ' + (r.ticketsEscalated || 0) + ' · subs renewed ' + (sub.renewed || 0) + ' · past due ' + (sub.pastDue || 0)); } catch (err) { toast(err.message || 'Maintenance failed', 'error'); } }
async function adminRevokeOthers() { try { const r = await api('/api/auth/sessions/others', { method: 'DELETE' }); await refreshAfterMutation('Signed out ' + (r.revoked || 0) + ' other session(s)'); } catch (err) { toast(err.message, 'error'); } }

/* ---------- Program modal helpers ---------- */
function openAdModal() { openModal({ title: 'New ad campaign', subtitle: 'Sponsored product campaign', body: `<form id="adForm" onsubmit="submitAd(event)"><div class="field"><label for="adName">Campaign name</label><input class="input" id="adName" placeholder="e.g. Earbuds Launch Boost" required></div><div class="form-grid"><div class="field"><label for="adType">Type</label><select class="input" id="adType"><option value="SPONSORED_PRODUCT">Sponsored product</option><option value="BRAND">Brand</option><option value="CATEGORY">Category</option></select></div><div class="field"><label for="adBudget">Total budget (₹)</label><input class="input" id="adBudget" type="number" min="1" step="1" value="5000" required></div><div class="field"><label for="adCpc">Cost per click (₹)</label><input class="input" id="adCpc" type="number" min="0.5" step="0.5" value="5" required></div><div class="field"><label for="adVendor">Vendor ID</label><input class="input" id="adVendor" value="v1" required></div></div><p class="login-error" id="adErr" role="alert"></p></form>`, footer: `<button class="btn ghost" onclick="closeModal()">Cancel</button><button class="btn primary" type="submit" form="adForm">Create campaign</button>` }); }
async function submitAd(e) { e.preventDefault(); formError('adErr', ''); try { await api('/api/ads/campaigns', { method: 'POST', body: { name: $('adName').value.trim(), type: $('adType').value, budget: Number($('adBudget').value), cpc: Number($('adCpc').value), vendorId: $('adVendor').value.trim() || 'v1' } }); closeModal(); await refreshAfterMutation('Ad campaign created'); } catch (err) { formError('adErr', err.message); } }
async function toggleAdCampaign(id, status) { try { await api('/api/ads/campaigns/' + encodeURIComponent(id), { method: 'PUT', body: { status } }); await refreshAfterMutation('Ad campaign ' + status.toLowerCase()); } catch (err) { toast(err.message, 'error'); } }
function openPlanModal() { openModal({ title: 'New membership plan', subtitle: 'Recurring storefront plan with billing cycle', body: `<form id="planForm" onsubmit="submitPlan(event)"><div class="field"><label for="plName">Plan name</label><input class="input" id="plName" placeholder="e.g. Qvanto Plus" required></div><div class="form-grid"><div class="field"><label for="plCode">Plan code</label><input class="input" id="plCode" placeholder="PLUS" required style="text-transform:uppercase"></div><div class="field"><label for="plPrice">Monthly price (₹)</label><input class="input" id="plPrice" type="number" min="1" step="1" value="299" required></div></div><div class="field"><label for="plCycleDays">Billing cycle (days)</label><input class="input" id="plCycleDays" type="number" min="0" max="3650" step="1" value="30"><span class="hint">Default 30 days. 0 marks the subscription due immediately (useful for demo scheduler checks).</span></div><p class="login-error" id="planErr" role="alert"></p></form>`, footer: `<button class="btn ghost" onclick="closeModal()">Cancel</button><button class="btn primary" type="submit" form="planForm">Create plan</button>` }); }
async function submitPlan(e) { e.preventDefault(); formError('planErr', ''); const cycleDays = Number(($('plCycleDays') || {}).value ?? 30); if (!Number.isInteger(cycleDays) || cycleDays < 0 || cycleDays > 3650) return formError('planErr', 'Billing cycle must be a whole number of days between 0 and 3650.'); try { await api('/api/subscriptions/plans', { method: 'POST', body: { name: $('plName').value.trim(), code: $('plCode').value.trim().toUpperCase(), monthlyPrice: Number($('plPrice').value), cycleDays } }); closeModal(); await refreshAfterMutation('Membership plan created'); } catch (err) { formError('planErr', err.message); } }
function openDropshipSupplierModal() { openModal({ title: 'Add dropship supplier', subtitle: 'Connect a fulfilment supplier', body: `<form id="dsSupForm" onsubmit="submitDropshipSupplier(event)"><div class="form-grid"><div class="field"><label for="dsName">Supplier name</label><input class="input" id="dsName" placeholder="e.g. Delhi Fulfilment Co" required></div><div class="field"><label for="dsVendor">Vendor ID</label><input class="input" id="dsVendor" value="v1" required></div></div><p class="login-error" id="dsSupErr" role="alert"></p></form>`, footer: `<button class="btn ghost" onclick="closeModal()">Cancel</button><button class="btn primary" type="submit" form="dsSupForm">Add supplier</button>` }); }
async function submitDropshipSupplier(e) { e.preventDefault(); formError('dsSupErr', ''); try { await api('/api/dropship/suppliers', { method: 'POST', body: { name: $('dsName').value.trim(), vendorId: $('dsVendor').value.trim() || 'v1' } }); closeModal(); await refreshAfterMutation('Dropship supplier added'); } catch (err) { formError('dsSupErr', err.message); } }
function openDropshipForwardModal() { const suppliers = ((obj('dropshipPrograms').suppliers) || []); openModal({ title: 'Forward order to supplier', subtitle: 'Send an order for dropship fulfilment', body: `<form id="dsFwdForm" onsubmit="submitDropshipForward(event)"><div class="field"><label for="dsSupplier">Supplier</label><select class="input" id="dsSupplier">${suppliers.map(s => `<option value="${esc(s.id)}">${esc(s.name || s.id)} · ${esc(s.id)}</option>`).join('') || '<option value="">No suppliers — add one first</option>'}</select></div><div class="field"><label for="dsOrder">Customer order ID</label><input class="input" id="dsOrder" placeholder="e.g. QV-100001" required></div><p class="login-error" id="dsFwdErr" role="alert"></p></form>`, footer: `<button class="btn ghost" onclick="closeModal()">Cancel</button><button class="btn primary" type="submit" form="dsFwdForm">Forward order</button>` }); }
async function submitDropshipForward(e) { e.preventDefault(); formError('dsFwdErr', ''); try { await api('/api/dropship/forward', { method: 'POST', body: { supplierId: $('dsSupplier').value, orderId: $('dsOrder').value.trim() } }); closeModal(); await refreshAfterMutation('Order forwarded to supplier'); } catch (err) { formError('dsFwdErr', err.message); } }
async function updateDropshipStatus(id) { const status = prompt('Dropship status (FORWARDED / ACCEPTED / SHIPPED / DELIVERED / CANCELLED):', 'SHIPPED'); if (!status) return; try { await api('/api/dropship/orders/' + encodeURIComponent(id) + '/status', { method: 'PUT', body: { status: status.toUpperCase() } }); await refreshAfterMutation('Dropship order updated'); } catch (err) { toast(err.message, 'error'); } }
async function markResellerPaid(id) { if (!confirm('Mark this referral commission as paid?')) return; try { await api('/api/admin/programs/resellers/' + encodeURIComponent(id), { method: 'PUT', body: { status: 'PAID' } }); await refreshAfterMutation('Reseller commission marked paid'); } catch (err) { toast(err.message, 'error'); } }
async function updateResellerStatus(id, status) { try { await api('/api/admin/programs/resellers/' + encodeURIComponent(id), { method: 'PUT', body: { status } }); await refreshAfterMutation('Reseller commission ' + status.toLowerCase()); } catch (err) { toast(err.message, 'error'); } }

/* ---------- Integrations (dynamic provider credentials) ---------- */
function renderIntegrations() {
  const items = arr('integrations');
  const enabled = items.filter(x => x.enabled).length, live = items.filter(x => x.mode === 'LIVE').length, sandbox = items.filter(x => x.mode === 'SANDBOX').length, configured = items.filter(x => x.configured).length;
  const cards = items.map(it => {
    const c = it.credentials || {};
    const setCount = Object.values(c).filter(v => v).length;
    const testLine = it.lastTestedAt ? `<div class="cell-sub" style="font-size:11px">Last check: ${it.lastTestStatus === 'SUCCESS' ? '<span class="badge success">PASSED</span>' : '<span class="badge danger">FAILED</span>'} ${esc(it.lastTestMessage || '')}</div>` : '<div class="cell-sub" style="font-size:11px">Not validated yet.</div>';
    return `<div class="flag-card" style="align-items:stretch;flex-direction:column;gap:10px;padding:16px">
      <div style="display:flex;justify-content:space-between;gap:10px;align-items:flex-start"><div><div class="name" style="font-size:14px">${esc(it.label || it.key)}</div><div class="sub" style="line-height:1.5">${esc(it.description || '')}</div></div><span class="badge ${it.enabled ? 'success' : 'danger'}">${it.enabled ? 'ENABLED' : 'DISABLED'}</span></div>
      <div style="display:flex;gap:6px;flex-wrap:wrap"><span class="tag">${esc(it.providerLabel || it.provider)}</span><span class="tag">${esc(it.mode)}</span><span class="tag">${it.httpEnabled ? 'Live HTTP ON' : 'Live HTTP OFF'}</span><span class="tag">${it.configured ? 'Configured' : 'Setup pending'}</span><span class="tag">${num(setCount)} field${setCount === 1 ? '' : 's'} set</span></div>
      ${testLine}
      <div class="table-actions"><button class="btn ghost sm" onclick="openIntegrationModal(${q(it.key)})">${icon('edit')} Configure</button><button class="btn ghost sm" onclick="testIntegration(${q(it.key)})">${icon('check')} Validate</button><button class="btn ghost sm" onclick="toggleIntegrationEnabled(${q(it.key)})">${it.enabled ? 'Disable' : 'Enable'}</button></div>
    </div>`;
  }).join('');
  return pageHead('Integrations', 'Dynamic provider credentials for payments, shipping, SMS/OTP, storage and more — update any integration from Admin without redeploying.', `<button class="btn ghost" onclick="refreshData()">${icon('refresh')} Refresh</button>`) + partialErrors(['integrations']) +
    `<div class="metric-strip">${metric('Integrations', num(items.length))}${metric('Enabled', num(enabled))}${metric('Configured', num(configured))}${metric('Live / Sandbox', num(live) + ' / ' + num(sandbox))}</div>
    <div class="notice" style="background:#f5efe6;border:1px solid #eadfcd;border-radius:8px;padding:12px 14px;color:#6e583f;font-size:12px;line-height:1.6;margin-bottom:16px"><strong>How it works:</strong> every provider key, secret, endpoint URL and webhook secret is inserted/rotated here by an administrator. Secrets are encrypted at rest and always masked in API responses. DEMO mode never calls providers. For SANDBOX/LIVE mode, tick <em>Allow live provider HTTP calls</em> in the configuration modal — no server environment flag or redeploy is needed. Recovery delivery additionally requires a supported messaging provider (Email SendGrid, SMS MSG91, WhatsApp Meta) and a Public Site URL saved in Recovery → Retention &amp; settings.</div>
    ${items.length ? `<div class="grid-2 equal">${cards}</div>` : emptyBox('No integrations configured', 'Integration catalogue failed to load.', 'plug')}`;
}
function readIntegrationForm(key) {
  const d = state._intDraft || { provider: '', mode: 'DEMO', enabled: false, notes: '', credentials: {}, _secretSet: {} };
  const item = arr('integrations').find(x => x.key === key) || {};
  if ($('intProvider')) d.provider = $('intProvider').value;
  if ($('intMode')) d.mode = $('intMode').value;
  if ($('intEnabled')) d.enabled = $('intEnabled').checked;
  if ($('intHttpEnabled')) d.httpEnabled = $('intHttpEnabled').checked;
  if ($('intNotes')) d.notes = $('intNotes').value;
  const pd = (item.providers || []).find(p => p.id === d.provider);
  d.credentials = d.credentials || {}; d._secretSet = d._secretSet || {};
  for (const f of (pd ? (pd.fields || []) : [])) {
    const el = $('intF_' + f.key); if (!el) continue;
    if (f.secret) { if (el.value.trim() !== '') { d.credentials[f.key] = el.value.trim(); d._secretSet[f.key] = false; } }
    else d.credentials[f.key] = el.value;
  }
  return d;
}
function openIntegrationModal(key, override) {
  const item = arr('integrations').find(x => x.key === key); if (!item) return toast('Integration not found', 'error');
  let d = override;
  if (!d) {
    const creds = {}, secretSet = {};
    for (const [k, v] of Object.entries(item.credentials || {})) { const isMask = typeof v === 'string' && v.includes('•'); if (isMask) secretSet[k] = true; else creds[k] = v || ''; }
    d = { provider: item.provider, mode: item.mode, enabled: !!item.enabled, httpEnabled: !!item.httpEnabled, notes: item.notes || '', credentials: { ...(item.credentials || {}) }, _secretSet: secretSet };
  }
  state._intDraft = d;
  const pd = (item.providers || []).find(p => p.id === d.provider) || { fields: [] };
  const fieldHtml = (pd.fields || []).map(f => {
    const savedSecret = f.secret && d._secretSet && d._secretSet[f.key] || (f.secret && typeof (item.credentials || {})[f.key] === 'string' && (item.credentials || {})[f.key].includes('•'));
    const savedMask = savedSecret ? ((item.credentials || {})[f.key] || '••••••••') : '';
    if (f.secret) return `<div class="field"><label for="intF_${esc(f.key)}">${esc(f.label)}${f.required ? ' *' : ''}</label><input class="input" id="intF_${esc(f.key)}" type="password" autocomplete="new-password" placeholder="${savedSecret ? 'Saved ' + esc(savedMask) + ' — leave blank to keep' : esc(f.placeholder || 'Enter ' + f.label)}"><span class="hint">${savedSecret ? 'A secret is already saved. Enter a new value only to replace it.' : 'Stored server-side and masked in all responses.'}</span></div>`;
    return `<div class="field"><label for="intF_${esc(f.key)}">${esc(f.label)}${f.required ? ' *' : ''}</label><input class="input" id="intF_${esc(f.key)}" value="${esc(d.credentials[f.key] || '')}" placeholder="${esc(f.placeholder || '')}" autocomplete="off"></div>`;
  }).join('') || '<p class="cell-sub">This provider needs no credentials (demo/manual mode).</p>';
  openModal({
    title: 'Configure ' + (item.label || key), subtitle: item.description || '',
    body: `<form id="integrationForm" onsubmit="submitIntegration(event,${q(key)})">
      <div class="form-grid"><div class="field"><label for="intProvider">Provider</label><select class="input" id="intProvider" onchange="switchIntegrationProvider(${q(key)}, this.value)">${(item.providers || []).map(p => `<option value="${esc(p.id)}" ${p.id === d.provider ? 'selected' : ''}>${esc(p.label)}</option>`).join('')}</select></div>
      <div class="field"><label for="intMode">Environment / mode</label><select class="input" id="intMode"><option value="DEMO" ${d.mode === 'DEMO' ? 'selected' : ''}>DEMO — simulated adapter (no external calls)</option><option value="SANDBOX" ${d.mode === 'SANDBOX' ? 'selected' : ''}>SANDBOX — provider test credentials</option><option value="LIVE" ${d.mode === 'LIVE' ? 'selected' : ''}>LIVE — production credentials</option></select></div></div>
      <div class="field"><label style="display:flex;align-items:center;gap:8px;font-weight:500"><input type="checkbox" id="intEnabled" ${d.enabled ? 'checked' : ''}> Integration enabled (used at runtime by checkout, shipping and OTP login)</label></div>
      <div class="field"><label style="display:flex;align-items:center;gap:8px;font-weight:500"><input type="checkbox" id="intHttpEnabled" ${d.httpEnabled ? 'checked' : ''}> Allow live provider HTTP calls (SANDBOX / LIVE mode uses the credentials saved here)</label><span class="hint">Leave off to keep DEMO/local behaviour even if credentials are saved. Turn on when you are ready for network calls to the selected provider.</span></div>
      <div class="divider" style="margin:12px 0"></div>
      <h3 style="margin:0 0 8px;font-size:13px">${esc((pd.label || d.provider))} credentials</h3>
      <div class="form-grid">${fieldHtml}</div>
      <div class="field"><label for="intNotes">Internal notes</label><input class="input" id="intNotes" value="${esc(d.notes || '')}" placeholder="e.g. merchant account, rotation date, owner"></div>
      <p class="login-error" id="intErr" role="alert"></p>
    </form>`,
    footer: `<button class="btn ghost" onclick="closeModal()">Cancel</button><button class="btn ghost" type="button" onclick="validateIntegrationDraft(${q(key)})">${icon('check')} Save &amp; validate</button><button class="btn primary" type="submit" form="integrationForm">${icon('check')} Save changes</button>`
  });
}
function switchIntegrationProvider(key, newProvider) {
  const prev = readIntegrationForm(key);
  state._intDraft = { provider: newProvider, mode: prev.mode, enabled: prev.enabled, httpEnabled: !!prev.httpEnabled, notes: prev.notes, credentials: {}, _secretSet: {} };
  openIntegrationModal(key, state._intDraft);
}
async function submitIntegration(e, key) {
  e.preventDefault(); formError('intErr', ''); const d = readIntegrationForm(key);
  try {
    const body = { provider: d.provider, mode: d.mode, enabled: !!d.enabled, httpEnabled: !!d.httpEnabled, notes: d.notes || '', credentials: {} };
    const item = arr('integrations').find(x => x.key === key) || {}; const pd = (item.providers || []).find(p => p.id === d.provider) || { fields: [] };
    for (const f of (pd.fields || [])) {
      const val = d.credentials[f.key];
      if (val !== undefined && val !== null) body.credentials[f.key] = val;
      else if (f.required && !f.secret) body.credentials[f.key] = '';
    }
    await api('/api/admin/integrations/' + encodeURIComponent(key), { method: 'PUT', body });
    closeModal(); state._intDraft = null; await refreshAfterMutation('Integration ' + key + ' saved');
  } catch (err) { formError('intErr', err.message); }
}
async function validateIntegrationDraft(key) {
  formError('intErr', '');
  const d = readIntegrationForm(key); const body = { provider: d.provider, mode: d.mode, enabled: !!d.enabled, httpEnabled: !!d.httpEnabled, notes: d.notes || '', credentials: {} };
  const item = arr('integrations').find(x => x.key === key) || {}; const pd = (item.providers || []).find(p => p.id === d.provider) || { fields: [] };
  for (const f of (pd.fields || [])) { const val = d.credentials[f.key]; if (val !== undefined && val !== null) body.credentials[f.key] = val; else if (f.required && !f.secret) body.credentials[f.key] = ''; }
  try {
    await api('/api/admin/integrations/' + encodeURIComponent(key), { method: 'PUT', body });
    const res = await api('/api/admin/integrations/' + encodeURIComponent(key) + '/test', { method: 'POST', body: {} });
    closeModal(); state._intDraft = null; toast(res.lastTestMessage || 'Configuration validated'); await loadAllData(false, false);
  } catch (err) { formError('intErr', err.message || 'Validation failed'); await loadAllData(false, false); if (!document.querySelector('.modal-panel')) toast(err.message || 'Validation failed', 'error'); }
}
async function testIntegration(key) {
  try { const res = await api('/api/admin/integrations/' + encodeURIComponent(key) + '/test', { method: 'POST', body: {} }); toast(res.lastTestMessage || 'Configuration validated'); await loadAllData(false, false); }
  catch (err) { toast(err.message || 'Validation failed', 'error'); await loadAllData(false, false); }
}
async function toggleIntegrationEnabled(key) {
  const item = arr('integrations').find(x => x.key === key); if (!item) return;
  try { await api('/api/admin/integrations/' + encodeURIComponent(key), { method: 'PUT', body: { enabled: !item.enabled } }); await refreshAfterMutation((item.label || key) + (item.enabled ? ' disabled' : ' enabled')); }
  catch (err) { toast(err.message, 'error'); }
}

/* ---------- Recovery intelligence (read-only, Phase 2) ---------- */
const RECOVERY_SEGMENT_LABELS = {
  VIP: 'VIP', ACTIVE: 'Active', AT_RISK: 'At risk', CHURNED: 'Churned', CART_ABANDONER: 'Cart abandoner', PROSPECT: 'Prospect'
};
function recoverySegmentLabel(code) { return RECOVERY_SEGMENT_LABELS[String(code || '').toUpperCase()] || String(code || '—'); }
function recoveryOwnerLabel(row) {
  if (row && row.customerRef) return esc(row.customerRef);
  if (row && row.guestRef) return 'Guest · ' + esc(String(row.guestRef).slice(0, 10)) + '…';
  return '—';
}
function setRecoveryTab(tab) {
  if (!['overview', 'carts', 'segments', 'workflows', 'templates', 'messages', 'delivery', 'attribution', 'retention'].includes(tab)) return;
  state.recoveryTab = tab; renderContent();
  if (tab === 'carts') loadRecoveryCarts(state.recoveryCartPage || 1);
  if (tab === 'segments' && state.recoverySegment) loadRecoverySegment(state.recoverySegment);
  if (tab === 'messages') loadRecoveryMessages(state.recoveryMessagePage || 1);
  if (tab === 'attribution') loadRecoveryAttribution(state.recoveryAttributionRange || 14);
  if (tab === 'retention') loadRecoveryRetention();
}
async function loadRecoveryCarts(page) {
  const pg = Math.max(1, Number(page) || 1);
  const params = new URLSearchParams({ page: String(pg), pageSize: '20' });
  if (state.recoveryCartStatus && state.recoveryCartStatus !== 'All') params.set('status', state.recoveryCartStatus);
  if (state.recoveryCartSegment && state.recoveryCartSegment !== 'All') params.set('segment', state.recoveryCartSegment);
  if (state.recoveryCartSearch && state.recoveryCartSearch.trim()) params.set('q', state.recoveryCartSearch.trim());
  try {
    state.data.recoveryCarts = await api('/api/admin/recovery/carts?' + params.toString());
    delete state.errors.recoveryCarts; state.recoveryCartPage = pg; renderContent();
  } catch (e) { toast(e.message || 'Could not load recovery carts', 'error'); renderContent(); }
}
async function loadRecoverySegment(code) {
  const seg = String(code || '').trim().toUpperCase(); if (!seg) return;
  state.recoverySegment = seg;
  try {
    state.recoverySegmentCustomers = await api('/api/admin/recovery/segments/' + encodeURIComponent(seg) + '/customers?page=1&pageSize=20');
    delete state.errors.recoverySegments; renderContent();
  } catch (e) { toast(e.message || 'Could not load segment customers', 'error'); }
}
function recoveryEventPayload(payload) {
  if (!payload || typeof payload !== 'object') return '';
  try { return esc(JSON.stringify(payload)); } catch (e) { return ''; }
}
function recoveryCartDetailHtml(detail) {
  const s = detail.session || {}; const items = Array.isArray(detail.items) ? detail.items : []; const events = Array.isArray(detail.events) ? detail.events : [];
  const itemRows = items.length ? items.map(it => `<tr><td><div class="cell-main">${esc(it.name || it.productRef || 'Item')}</div><div class="cell-sub mono">${esc(it.sku || '')} · ${esc(it.productRef || '')}${it.variantRef ? ' · ' + esc(it.variantRef) : ''}</div></td><td class="num">${num(it.qty || 0)}</td><td class="num">${money(it.unitPrice || 0, true)}</td><td class="num">${money(it.lineTotal || 0, true)}</td></tr>`).join('') : '<tr><td colspan="4">No item snapshot recorded.</td></tr>';
  const eventRows = events.length ? events.slice().reverse().map(e => `<div class="feature-row" style="display:block;padding:10px 0;border-bottom:1px solid var(--line-2)"><div style="display:flex;justify-content:space-between;gap:10px;align-items:center"><span>${badge(e.eventType || 'EVENT')}</span><span class="cell-sub">${esc(dateFmt(e.recordedAt || e.occurredAt))}</span></div><div class="cell-sub mono" style="margin-top:4px;word-break:break-word">${esc(e.entityRef || '')}${e.orderRef ? ' · order ' + esc(e.orderRef) : ''}</div>${e.payload && Object.keys(e.payload).length ? `<div class="cell-sub mono" style="margin-top:4px;word-break:break-word">${esc(JSON.stringify(e.payload))}</div>` : ''}</div>`).join('') : '<p class="muted" style="font-size:12px">No events recorded for this cart session.</p>';
  return `<dl class="kv">
      <dt>Cart session</dt><dd class="mono">${esc(s.id || '—')}</dd>
      <dt>Owner</dt><dd>${recoveryOwnerLabel(s)}</dd>
      <dt>Status</dt><dd>${badge(s.status || '—')}${s.recoveryState ? ' · ' + esc(s.recoveryState) : ''}</dd>
      <dt>Segment</dt><dd>${esc(recoverySegmentLabel(s.segment))}${s.segment ? ' <span class="cell-sub">(' + esc(s.segment) + ')</span>' : ''}</dd>
      <dt>Items</dt><dd>${num(s.itemCount || 0)} unit${Number(s.itemCount) === 1 ? '' : 's'} · ${items.length} line${items.length === 1 ? '' : 's'}</dd>
      <dt>Cart value</dt><dd class="num">${money(s.merchandiseValue || 0, true)} <span class="cell-sub">(incl. GST) · taxable ${money(s.taxableValue || 0, true)}</span></dd>
      <dt>First seen</dt><dd>${esc(dateFmt(s.firstSeenAt))}</dd>
      <dt>Last activity</dt><dd>${esc(dateFmt(s.lastActivityAt))}</dd>
      ${s.abandonedAt ? `<dt>Abandoned</dt><dd>${esc(dateFmt(s.abandonedAt))}</dd>` : ''}
      ${s.checkoutStartedAt ? `<dt>Checkout started</dt><dd>${esc(dateFmt(s.checkoutStartedAt))}</dd>` : ''}
      ${s.convertedOrderRef ? `<dt>Converted order</dt><dd class="mono">${esc(s.convertedOrderRef)}${s.convertedAt ? ' · ' + esc(dateFmt(s.convertedAt)) : ''}</dd>` : ''}
    </dl>
    <div class="detail-section-title">Items snapshot</div>
    <div class="table-wrap"><table class="data compact"><thead><tr><th>Item</th><th>Qty</th><th>Unit</th><th>Line total</th></tr></thead><tbody>${itemRows}</tbody></table></div>
    <div class="detail-section-title">Event timeline (${events.length})</div>
    ${eventRows}`;
}
async function openRecoveryCart(id) {
  if (!id) return;
  try {
    const detail = await api('/api/admin/recovery/carts/' + encodeURIComponent(id));
    openModal({ drawer: true, title: 'Cart session', subtitle: id, body: recoveryCartDetailHtml(detail), footer: `<button class="btn ghost" onclick="closeModal()">Close</button>` });
  } catch (e) { toast(e.message || 'Could not load cart session', 'error'); }
}
function renderRecoveryOverview() {
  const ov = obj('recoveryOverview'); const diag = obj('recoveryDiagnostics');
  if (state.errors.recoveryOverview && !ov.metrics) return errorBox('Could not load recovery overview', state.errors.recoveryOverview);
  const m = ov.metrics || {}; const days = Number(ov.rangeDays || state.chartRange || 14);
  const trend = Array.isArray(ov.trend) ? ov.trend : [];
  const segments = Array.isArray(ov.segments) ? ov.segments : [];
  const recent = (Array.isArray(obj('recoveryCarts').items) ? obj('recoveryCarts').items : []).slice(0, 6);
  const labels = trend.map(t => String(t.date || '').slice(5));
  const chart = QV.lineChart({
    labels,
    series: [
      { name: 'Abandoned cart value', values: trend.map(t => Number(t.abandonedCartValue) || 0), color: QV.colors.amber },
      { name: 'Payment abandoned order value', values: trend.map(t => Number(t.paymentAbandonedOrderValue) || 0), color: QV.colors.red }
    ],
    height: 230,
    format: v => money(v), axisFormat: v => QV.compactInr(v),
    ariaLabel: 'Abandoned cart and payment abandoned order value for the last ' + days + ' days',
    emptyTitle: 'No abandonment activity in the last ' + days + ' days',
    emptySub: 'Abandoned cart and unpaid-order values will appear here after the scanner runs.',
    note: 'Cart value is merchandise value incl. GST; payment-abandoned value is unpaid order total. Converted carts are shown separately and are not attributed to recovery messages in Phase 2.'
  });
  const segmentDonut = QV.donut({
    items: segments.map(s => ({ label: recoverySegmentLabel(s.segment) + ' (' + s.segment + ')', value: Number(s.customers) || 0 })),
    centerLabel: 'Customers', centerValue: QV.compactNum(Number(m.trackedCustomers) || 0), format: v => num(v),
    ariaLabel: 'Tracked customers by segment',
    emptyTitle: 'No customer segments yet',
    emptySub: 'Run a scan after cart or order activity to compute deterministic RFM segments.'
  });
  const recon = diag.reconciliation || {}; const capture = diag.capture || {}; const scan = diag.lastScan || {};
  const diagStatus = recon.status === 'OK' ? badge('HEALTHY') : badge('NEEDS ATTENTION');
  const scanSummary = scan.scanId ? `<dl class="kv"><dt>Last scan</dt><dd>${esc(dateFmt(scan.startedAt))}${scan.trigger ? ' · ' + esc(scan.trigger) : ''}</dd><dt>Carts abandoned</dt><dd>${num(scan.cartsAbandoned || 0)} of ${num(scan.cartsScanned || 0)} scanned</dd><dt>Payments abandoned</dt><dd>${num(scan.paymentsAbandoned || 0)} of ${num(scan.ordersScanned || 0)} scanned</dd><dt>Profiles computed</dt><dd>${num(scan.profilesComputed || 0)} · ${num(scan.segmentsChanged || 0)} segment change${Number(scan.segmentsChanged) === 1 ? '' : 's'}</dd><dt>Duration</dt><dd>${num(scan.durationMs || 0)} ms${scan.skipped ? ' · skipped (' + esc(scan.reason || '') + ')' : ''}</dd></dl>` : `<p class="muted" style="font-size:12px">No scanner run recorded yet. The scheduled scanner runs automatically; an administrator can also trigger a scan via the recovery API.</p>`;
  const latestTable = recent.length ? `<div class="table-wrap"><table class="data compact"><thead><tr><th>Cart</th><th>Owner</th><th>Status</th><th>Value</th><th>Last activity</th><th></th></tr></thead><tbody>${recent.map(c => `<tr><td class="mono">${esc(String(c.id || '').slice(0, 8))}…</td><td><span class="compact-email" title="${esc(c.customerRef || c.guestRef || '')}">${recoveryOwnerLabel(c)}</span></td><td>${badge(c.status || '—')}</td><td class="num">${money(c.merchandiseValue || 0)}</td><td class="cell-sub">${esc(dateFmt(c.lastActivityAt))}</td><td><button class="btn ghost sm" onclick="openRecoveryCart(${q(c.id)})">${icon('eye')} View</button></td></tr>`).join('')}</tbody></table></div>` : emptyBox('No cart sessions yet', 'Cart sessions are captured when customers add items to their cart.', 'bag');
  return `<div class="panel qv-chart-panel" style="margin-bottom:18px"><div class="panel-head"><div><h2>Recovery overview</h2><p>Abandonment signals across the last ${days} days · read-only, no messages are sent</p></div>${QV.rangeToggle(days, 'setChartRange')}</div><div class="panel-body">
      <div class="qv-chart-kpis">${qvChartKpi('Abandoned carts', num(m.abandonedCarts || 0), money(m.abandonedCartValue || 0) + ' cart value')}${qvChartKpi('Later converted', num(m.abandonedCartsConverted || 0), money(m.abandonedCartsConvertedValue || 0) + ' · not attributed')}${qvChartKpi('Payment abandoned', num(m.paymentAbandonedOrders || 0), money(m.paymentAbandonedOrderValue || 0) + ' order value')}${qvChartKpi('Open payment pending', num(m.openPaymentPendingOrders || 0), money(m.openPaymentPendingOrderValue || 0) + ' awaiting threshold')}</div>
      ${chart}
    </div></div>
    <div class="grid-2 equal" style="margin-bottom:18px">
      <div class="panel qv-chart-panel"><div class="panel-head"><div><h2>Customer segments</h2><p>Deterministic RFM + abandonment flags · ${num(m.trackedCustomers || 0)} tracked customers</p></div><button class="btn ghost sm" onclick="setRecoveryTab('segments')">Segments</button></div><div class="panel-body">${segmentDonut}<div class="qv-chart-kpis" style="margin-top:12px">${qvChartKpi('Active carts', num(m.activeCarts || 0), num(m.currentAbandonedCarts || 0) + ' currently abandoned')}${qvChartKpi('Tracked orders', num(m.trackedOrders || 0), 'order states projected')}${qvChartKpi('Events captured', num(m.eventsCaptured || 0), 'in selected range')}${qvChartKpi('Cart sessions', num(m.trackedCartSessions || 0), 'all statuses')}</div></div></div>
      <div class="panel"><div class="panel-head"><div><h2>Scanner &amp; capture health</h2><p>Post-persist capture, scanner and reconciliation visibility</p></div>${diagStatus}</div><div class="panel-body">
        <dl class="kv"><dt>Schema ready</dt><dd>${diag.schemaReady === true ? 'Yes' : 'No'}</dd><dt>Mode</dt><dd>${esc(diag.mode || 'intelligence_read_only')} · writes enabled: ${diag.captureEnabled === false ? 'no' : 'yes'} · sends enabled: no</dd><dt>Captured events</dt><dd>${num(capture.capturedEvents || 0)} · duplicates ignored ${num(capture.duplicateEvents || 0)}</dd><dt>Failed captures</dt><dd>${num(capture.failedCaptures || 0)}${recon.lastReconciledAt ? ' · reconciled ' + esc(dateFmt(recon.lastReconciledAt)) : ''}</dd>${recon.lastError ? `<dt>Last capture error</dt><dd class="cell-sub">${esc(String(recon.lastError).slice(0, 180))}</dd>` : ''}</dl>
        <div class="divider"></div>${scanSummary}
        <div class="notice small" style="margin-top:12px">Phase 4 controlled delivery: messages are sent only after explicit recipient opt-in, send-time suppression/quiet-hours/frequency checks and a configured provider adapter. Unconfigured providers stay visibly blocked; attribution and coupon issuance arrive in Phase 5.</div>
      </div></div>
    </div>
    <div class="panel"><div class="panel-head"><div><h2>Recent cart sessions</h2><p>Newest activity and abandonment states</p></div><button class="btn ghost sm" onclick="setRecoveryTab('carts')">All carts</button></div><div class="panel-body flush">${latestTable}</div></div>`;
}
function renderRecoveryCarts() {
  const data = obj('recoveryCarts'); const items = Array.isArray(data.items) ? data.items : [];
  const segments = Array.isArray(obj('recoverySegments').segments) ? obj('recoverySegments').segments : [];
  const statuses = ['All', 'ACTIVE', 'CHECKOUT_STARTED', 'ABANDONED', 'CONVERTED', 'MERGED', 'EXPIRED'];
  const segOptions = ['All', ...segments.map(s => s.segment).filter(Boolean)];
  const rows = items.length ? items.map(c => `<tr>
      <td><div class="cell-main mono">${esc(String(c.id || '').slice(0, 8))}…</div><div class="cell-sub">${esc(c.convertedOrderRef ? 'Order ' + c.convertedOrderRef : 'Session')} · ${num(c.itemCount || 0)} unit${Number(c.itemCount) === 1 ? '' : 's'}</div></td>
      <td><span class="compact-email" title="${esc(c.customerRef || c.guestRef || '')}">${recoveryOwnerLabel(c)}</span></td>
      <td>${badge(c.status || '—')}</td>
      <td class="num">${money(c.merchandiseValue || 0)}<div class="cell-sub">taxable ${money(c.taxableValue || 0, true)}</div></td>
      <td class="cell-sub">${esc(dateFmt(c.lastActivityAt))}</td>
      <td class="cell-sub">${c.abandonedAt ? esc(dateFmt(c.abandonedAt)) : '—'}</td>
      <td>${c.segment ? `<span class="tag">${esc(recoverySegmentLabel(c.segment))}</span>` : '—'}</td>
      <td><div class="table-actions"><button class="btn ghost sm" onclick="openRecoveryCart(${q(c.id)})">${icon('eye')} View</button></div></td>
    </tr>`).join('') : `<tr><td colspan="8">${emptyBox('No cart sessions match your filters', 'Try clearing filters or waiting for cart activity to be captured.', 'bag')}</td></tr>`;
  const page = Number(data.page || 1); const pages = Number(data.totalPages || 0); const total = Number(data.total || 0);
  return `<div class="panel"><div class="panel-head"><div><h2>Cart sessions</h2><p>Captured cart lifecycle, abandonment timestamps and segment context</p></div><span class="result-count">${num(total)} session${total === 1 ? '' : 's'}</span></div>
    <div class="panel-body" style="border-bottom:1px solid var(--line-2)"><div class="toolbar" style="margin:0;flex-wrap:wrap">
      <div class="search-wrap">${icon('search')}<input class="input" id="recCartQ" placeholder="Search cart, customer, order…" aria-label="Search cart sessions" value="${esc(state.recoveryCartSearch || '')}" oninput="state.recoveryCartSearch=this.value" onkeydown="if(event.key==='Enter')loadRecoveryCarts(1)"></div>
      <select class="input" id="recCartStatus" aria-label="Filter cart sessions by status" onchange="state.recoveryCartStatus=this.value;loadRecoveryCarts(1)">${statuses.map(s => `<option value="${esc(s)}" ${state.recoveryCartStatus === s ? 'selected' : ''}>${s === 'All' ? 'All statuses' : esc(s)}</option>`).join('')}</select>
      <select class="input" id="recCartSegment" aria-label="Filter cart sessions by segment" onchange="state.recoveryCartSegment=this.value;loadRecoveryCarts(1)">${segOptions.map(s => `<option value="${esc(s)}" ${state.recoveryCartSegment === s ? 'selected' : ''}>${s === 'All' ? 'All segments' : esc(recoverySegmentLabel(s))}</option>`).join('')}</select>
      <button class="btn ghost sm" onclick="loadRecoveryCarts(1)">Search</button>
    </div></div>
    <div class="table-wrap"><table class="data"><thead><tr><th>Cart session</th><th>Owner</th><th>Status</th><th>Cart value</th><th>Last activity</th><th>Abandoned</th><th>Segment</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>
    <div class="panel-foot"><span class="result-count">Page ${num(page)} of ${num(Math.max(1, pages))}</span><div class="table-actions">${page > 1 ? `<button class="btn ghost sm" onclick="loadRecoveryCarts(${page - 1})">‹ Previous</button>` : ''}${page < pages ? `<button class="btn ghost sm" onclick="loadRecoveryCarts(${page + 1})">Next ›</button>` : ''}</div></div>
  </div>`;
}
function renderRecoverySegments() {
  const data = obj('recoverySegments'); const segments = Array.isArray(data.segments) ? data.segments : [];
  const selected = state.recoverySegment; const customers = state.recoverySegmentCustomers;
  const total = Math.max(1, Number(data.totalCustomers || 0));
  const rows = segments.length ? segments.map(s => `<tr>
      <td><div class="cell-main">${esc(recoverySegmentLabel(s.segment))}</div><div class="cell-sub mono">${esc(s.segment || '')}</div></td>
      <td class="num"><strong>${num(s.customers || 0)}</strong><div class="cell-sub">${pct(Number(s.customers || 0), total)}% of tracked</div></td>
      <td class="num">${num(s.orders || 0)}</td>
      <td class="num">${money(s.monetaryValue || 0)}</td>
      <td class="num">${esc(s.avgRfmScore != null ? s.avgRfmScore : '—')}</td>
      <td class="cell-sub" style="max-width:360px">${esc((data.descriptions || {})[s.segment] || '')}</td>
      <td><button class="btn ghost sm" onclick="loadRecoverySegment(${q(s.segment)})">${icon('users')} Customers</button></td>
    </tr>`).join('') : `<tr><td colspan="7">${emptyBox('No customer profiles yet', 'Profiles are computed from captured cart, order and payment activity.', 'users')}</td></tr>`;
  const selectedHtml = (selected && customers) ? `<div class="panel" style="margin-top:18px"><div class="panel-head"><div><h2>${esc(recoverySegmentLabel(selected))} customers</h2><p>${esc(selected)} segment · RFM and 30-day recovery signals</p></div><button class="btn ghost sm" onclick="state.recoverySegment=null;state.recoverySegmentCustomers=null;renderContent()">Close</button></div>
    ${Array.isArray(customers.items) && customers.items.length ? `<div class="table-wrap"><table class="data"><thead><tr><th>Customer</th><th>RFM</th><th>Recency</th><th>Frequency</th><th>Monetary</th><th>Orders</th><th>30d abandoned carts</th><th>30d payment abandoned</th><th>Computed</th></tr></thead><tbody>${customers.items.map(c => { const f = c.behaviorFlags || {}; return `<tr><td><span class="compact-email" title="${esc(c.customerRef || '')}">${esc(c.customerRef || '—')}</span></td><td class="num"><strong>${esc(c.rfmScore != null ? c.rfmScore : '—')}</strong></td><td class="num">${c.rfmRecencyDays != null ? num(c.rfmRecencyDays) + 'd' : '—'}</td><td class="num">${num(c.rfmFrequency || 0)}</td><td class="num">${money(c.rfmMonetary || 0)}</td><td class="num">${num(c.ordersCount || 0)}</td><td class="num">${num(f.abandonedCarts30d || 0)}<div class="cell-sub">${money(f.abandonedCartValue30d || 0)}</div></td><td class="num">${num(f.paymentAbandoned30d || 0)}<div class="cell-sub">${money(f.paymentAbandonedValue30d || 0)}</div></td><td class="cell-sub">${esc(dateFmt(c.computedAt))}</td></tr>`; }).join('')}</tbody></table></div><div class="panel-foot"><span class="result-count">Showing ${num(customers.items.length)} of ${num(customers.total || customers.items.length)} customer${Number(customers.total) === 1 ? '' : 's'}</span></div>` : `<div class="panel-body">${emptyBox('No customers in this segment', 'Run a scan after customer activity to populate segments.', 'users')}</div>`}</div>` : '';
  return `<div class="panel"><div class="panel-head"><div><h2>Customer segments</h2><p>Rules version ${esc(data.rulesVersion || 'phase2-v1')} · last computed ${esc(dateFmt(data.computedAt))}</p></div><span class="result-count">${num(data.totalCustomers || 0)} tracked customer${Number(data.totalCustomers) === 1 ? '' : 's'}</span></div>
    <div class="table-wrap"><table class="data"><thead><tr><th>Segment</th><th>Customers</th><th>Orders</th><th>365d monetary</th><th>Avg RFM</th><th>Rule</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>
    <div class="panel-body" style="border-top:1px solid var(--line-2)"><p class="cell-sub" style="margin:0;line-height:1.6">Realized orders = non-cancelled orders with CAPTURED payment, or delivered/completed COD orders. RFM monetary uses 365-day taxable value. VIP = active with 5+ orders or ₹50,000+ monetary; AT_RISK = 90–179 days since last realized order; CHURNED = 180+ days; CART_ABANDONER = no realized order with abandonment activity in 30 days.</p></div>
  </div>${selectedHtml}`;
}
function renderRecovery() {
  const tab = state.recoveryTab || 'overview';
  const tabs = [['overview', 'Overview'], ['carts', 'Cart Sessions'], ['segments', 'Segments'], ['workflows', 'Workflows'], ['templates', 'Templates'], ['messages', 'Messages'], ['delivery', 'Delivery'], ['attribution', 'Attribution'], ['retention', 'Retention & settings']];
  let body;
  if (tab === 'carts') body = renderRecoveryCarts();
  else if (tab === 'segments') body = renderRecoverySegments();
  else if (tab === 'workflows') body = renderRecoveryWorkflows();
  else if (tab === 'templates') body = renderRecoveryTemplates();
  else if (tab === 'messages') body = renderRecoveryMessages();
  else if (tab === 'delivery') body = renderRecoveryDelivery();
  else if (tab === 'attribution') body = renderRecoveryAttribution();
  else if (tab === 'retention') body = renderRecoveryRetention();
  else body = renderRecoveryOverview();
  return pageHead('Recovery', 'Recovery intelligence, workflow configuration, controlled delivery, conservative revenue attribution and mobile/retention hardening. Messages are only sent when the recipient opted in, send-time checks pass and a real provider is configured.', `<button class="btn ghost" onclick="refreshData()">${icon('refresh')} Refresh</button>`) +
    partialErrors(['recoveryOverview', 'recoveryCarts', 'recoverySegments', 'recoveryDiagnostics', 'recoveryWorkflows', 'recoveryTemplates', 'recoveryMessages', 'recoveryAttribution', 'recoverySettings', 'recoveryRetention']) +
    `<div class="pill-tabs" role="tablist" aria-label="Recovery sections">${tabs.map(([id, label]) => `<button class="pill-tab ${tab === id ? 'active' : ''}" role="tab" aria-selected="${tab === id}" onclick="setRecoveryTab(${q(id)})">${esc(label)}</button>`).join('')}</div>${body}`;
}

/* ---------- Recovery workflows & templates (Phase 3 dry-run builder) ---------- */
function recoveryTemplateOptions(selected) {
  const templates = Array.isArray(obj('recoveryTemplates').templates) ? obj('recoveryTemplates').templates : [];
  return `<option value="">No template</option>` + templates.map(t => `<option value="${esc(t.id)}" ${String(t.id) === String(selected || '') ? 'selected' : ''}>${esc(t.code || '')} · ${esc(t.name || '')} (${esc(t.channel || '')})</option>`).join('');
}
function workflowStepRowHtml(step = {}) {
  const channels = ['EMAIL', 'IN_APP', 'SMS', 'WHATSAPP', 'PUSH'];
  const ch = String(step.channel || 'EMAIL').toUpperCase();
  return `<div class="wf-step-row" style="border:1px solid var(--line);border-radius:8px;padding:10px;margin-bottom:8px;background:var(--paper-2)">
    <div class="form-grid">
      <div class="field"><label>Channel</label><select class="input wf-step-channel">${channels.map(c => `<option value="${c}" ${c === ch ? 'selected' : ''}>${c}</option>`).join('')}</select></div>
      <div class="field"><label>Delay (minutes)</label><input class="input wf-step-delay" type="number" min="0" max="43200" step="1" value="${esc(Number(step.delayMinutes || 0))}"></div>
      <div class="field"><label>Template</label><select class="input wf-step-template">${recoveryTemplateOptions(step.templateId)}</select></div>
      <div class="field"><label>Step status</label><label style="display:flex;align-items:center;gap:7px;font-size:12px;font-weight:500;min-height:40px"><input type="checkbox" class="wf-step-active" ${step.active !== false ? 'checked' : ''}> Active (use in dry-run)</label></div>
    </div>
    <div style="text-align:right"><button type="button" class="btn ghost sm" onclick="removeWorkflowStepRow(this)">Remove step</button></div>
  </div>`;
}
function addWorkflowStepRow() {
  const box = $('wfSteps'); if (!box) return;
  const tmp = document.createElement('div'); tmp.innerHTML = workflowStepRowHtml({ channel: 'EMAIL', delayMinutes: 60, active: true });
  if (tmp.firstElementChild) box.appendChild(tmp.firstElementChild);
}
function removeWorkflowStepRow(btn) { const row = btn && btn.closest ? btn.closest('.wf-step-row') : null; if (row) row.remove(); }
function openWorkflowModal(id) {
  const wf = id ? (arr('recoveryWorkflows').find(x => String(x.id) === String(id)) || null) : null;
  if (id && !wf) return toast('Workflow not found', 'error');
  const triggers = ['CART_ABANDONED', 'PAYMENT_PENDING', 'PAYMENT_FAILED', 'ORDER_CANCELLED', 'CHURN_RISK', 'WINBACK', 'MANUAL'];
  const statuses = ['DRAFT', 'ACTIVE', 'PAUSED', 'ARCHIVED'];
  const segments = Array.isArray(obj('recoverySegments').segments) ? obj('recoverySegments').segments : [];
  const segmentCodes = [...new Set(['VIP', 'ACTIVE', 'AT_RISK', 'CHURNED', 'CART_ABANDONER', 'PROSPECT', ...segments.map(s => s.segment).filter(x => x && x !== 'UNKNOWN')])];
  const currentSegment = wf && wf.segmentCode ? wf.segmentCode : '';
  const steps = wf && Array.isArray(wf.steps) && wf.steps.length ? wf.steps : [{ channel: 'EMAIL', delayMinutes: 60, templateId: '', active: true }];
  const body = `<form id="wfForm" onsubmit="submitWorkflow(event,${q(id || '')})">
    <div class="form-grid"><div class="field"><label for="wfName">Workflow name</label><input class="input" id="wfName" maxlength="160" value="${esc(wf ? wf.name || '' : '')}" required placeholder="e.g. Abandoned cart recovery"></div><div class="field"><label for="wfTrigger">Trigger</label><select class="input" id="wfTrigger">${triggers.map(t => `<option value="${t}" ${(wf && wf.triggerType === t) || (!wf && t === 'CART_ABANDONED') ? 'selected' : ''}>${t}</option>`).join('')}</select></div></div>
    <div class="field"><label for="wfDesc">Description</label><input class="input" id="wfDesc" maxlength="500" value="${esc(wf ? wf.description || '' : '')}" placeholder="Internal description (optional)"></div>
    <div class="form-grid"><div class="field"><label for="wfSegment">Audience segment</label><select class="input" id="wfSegment"><option value="" ${!currentSegment ? 'selected' : ''}>All tracked customers</option>${segmentCodes.map(code => `<option value="${esc(code)}" ${currentSegment === code ? 'selected' : ''}>${esc(recoverySegmentLabel(code))} (${esc(code)})</option>`).join('')}</select></div><div class="field"><label for="wfStatus">Status</label><select class="input" id="wfStatus">${statuses.map(s => `<option value="${s}" ${(wf ? wf.status : 'DRAFT') === s ? 'selected' : ''}>${s}</option>`).join('')}</select></div></div>
    <div class="divider"></div><div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:8px"><div><h3 style="font-size:14px;margin:0">Steps</h3><p class="cell-sub" style="margin:2px 0 0">Steps are configuration only in Phase 3 — previews never send or enroll.</p></div><button class="btn ghost sm" type="button" onclick="addWorkflowStepRow()">${icon('plus')} Add step</button></div>
    <div id="wfSteps">${steps.map(s => workflowStepRowHtml(s)).join('')}</div>
    <p class="login-error" id="wfErr" role="alert"></p>
  </form>`;
  openModal({ title: wf ? 'Edit workflow' : 'New recovery workflow', subtitle: 'Dry-run builder — no delivery worker is enabled', body, footer: `<button class="btn ghost" onclick="closeModal()">Cancel</button><button class="btn primary" type="submit" form="wfForm">${wf ? 'Save workflow' : 'Create workflow'}</button>`, wide: true });
}
async function submitWorkflow(e, id) {
  e.preventDefault(); formError('wfErr', '');
  const name = ($('wfName') || {}).value || ''; if (!name.trim()) return formError('wfErr', 'Workflow name is required.');
  const rows = [...document.querySelectorAll('#wfSteps .wf-step-row')];
  const steps = rows.map(row => ({
    channel: (row.querySelector('.wf-step-channel') || {}).value || 'EMAIL',
    delayMinutes: Number((row.querySelector('.wf-step-delay') || {}).value || 0),
    templateId: (row.querySelector('.wf-step-template') || {}).value || null,
    active: !!(row.querySelector('.wf-step-active') || {}).checked
  }));
  const body = { name: name.trim(), description: ($('wfDesc') || {}).value || '', triggerType: ($('wfTrigger') || {}).value, segmentCode: ($('wfSegment') || {}).value || '', status: ($('wfStatus') || {}).value || 'DRAFT', steps };
  try {
    if (id) await api('/api/admin/recovery/workflows/' + encodeURIComponent(id), { method: 'PUT', body });
    else await api('/api/admin/recovery/workflows', { method: 'POST', body });
    closeModal(); await refreshAfterMutation(id ? 'Workflow updated' : 'Workflow created');
  } catch (err) { formError('wfErr', err.message || 'Could not save workflow'); }
}
async function deleteWorkflow(id) {
  if (!confirm('Delete workflow ' + id + '? Its steps will also be removed.')) return;
  try { await api('/api/admin/recovery/workflows/' + encodeURIComponent(id), { method: 'DELETE' }); await refreshAfterMutation('Workflow deleted'); }
  catch (err) { toast(err.message || 'Could not delete workflow', 'error'); }
}
function workflowPreviewHtml(p) {
  const reasons = p.blockedByReason || {};
  const reasonRows = Object.keys(reasons).map(k => `<tr><td>${esc(k.replace(/_/g, ' '))}</td><td class="num">${num(reasons[k] || 0)}</td></tr>`).join('');
  const breakdown = p.channelBreakdown || {};
  const channelRows = Object.keys(breakdown).map(ch => {
    const b = breakdown[ch] || {};
    const br = b.blockedByReason || {};
    const reasonText = Object.keys(br).filter(k => Number(br[k]) > 0).map(k => k.replace(/_/g, ' ') + ': ' + num(br[k])).join(' · ') || '—';
    return `<tr><td><span class="tag">${esc(ch)}</span></td><td class="num"><strong>${num(b.eligible || 0)}</strong> / ${num(b.total || p.audienceTotal || 0)}</td><td class="num">${num(b.blocked || 0)}</td><td class="cell-sub">${esc(reasonText)}</td></tr>`;
  }).join('');
  return `<div class="notice" style="margin-bottom:14px"><strong>Dry run only</strong> — no messages are sent and no enrollments are created. Delivery is disabled in Phase 3.</div>
    <div class="metric-strip" style="margin-bottom:14px">${metric('Audience', num(p.audienceTotal || 0))}${metric('Eligible (' + esc(p.primaryChannel || '') + ')', num(p.eligibleCustomers || 0))}${metric('Blocked', num(p.blockedCustomers || 0))}${metric('Quiet hours', p.quietHoursActive ? 'Active' : 'Off')}</div>
    <dl class="kv"><dt>Segment</dt><dd>${esc(recoverySegmentLabel(p.segmentCode === 'ALL' ? '' : p.segmentCode))} <span class="cell-sub">(${esc(p.segmentCode || 'ALL')})</span></dd><dt>Evaluated at</dt><dd>${esc(p.evaluatedAtLocal || '')} · ${esc(p.timezone || '')}</dd><dt>Quiet hours</dt><dd>${esc(p.quietHoursStart || '')}–${esc(p.quietHoursEnd || '')}</dd><dt>Frequency caps</dt><dd>${num(p.frequencyCapPerDay || 0)} / day · ${num(p.frequencyCapPerWeek || 0)} / week</dd><dt>Rules version</dt><dd class="mono">${esc(p.rulesVersion || '')}</dd></dl>
    <div class="detail-section-title">Blocked reasons · ${esc(p.primaryChannel || '')}</div>
    <div class="table-wrap"><table class="data compact"><thead><tr><th>Reason</th><th>Customers</th></tr></thead><tbody>${reasonRows || '<tr><td colspan="2">None</td></tr>'}</tbody></table></div>
    <div class="detail-section-title">Channel breakdown</div>
    <div class="table-wrap"><table class="data compact"><thead><tr><th>Channel</th><th>Eligible / audience</th><th>Blocked</th><th>Blocked reasons</th></tr></thead><tbody>${channelRows || '<tr><td colspan="4">No channels</td></tr>'}</tbody></table></div>`;
}
async function previewWorkflow(id) {
  try {
    const p = await api('/api/admin/recovery/workflows/' + encodeURIComponent(id) + '/preview', { method: 'POST', body: {} });
    openModal({ title: 'Audience dry-run preview', subtitle: (p.workflowName || 'Workflow') + ' · ' + (p.triggerType || ''), body: workflowPreviewHtml(p), footer: `<button class="btn ghost" onclick="closeModal()">Close</button>`, wide: true });
  } catch (err) { toast(err.message || 'Could not preview workflow', 'error'); }
}
function renderRecoveryWorkflows() {
  const list = Array.isArray(obj('recoveryWorkflows').workflows) ? obj('recoveryWorkflows').workflows : [];
  const rows = list.length ? list.map(w => `<tr>
      <td><div class="cell-main">${esc(w.name || '—')}</div><div class="cell-sub">${esc(w.description || '')}</div></td>
      <td><span class="tag">${esc(w.triggerType || '')}</span></td>
      <td>${w.segmentCode ? `<span class="tag">${esc(recoverySegmentLabel(w.segmentCode))}</span>` : '<span class="cell-sub">All customers</span>'}</td>
      <td>${badge(w.status || 'DRAFT')}</td>
      <td class="num">${num(w.stepCount || 0)}</td>
      <td class="num">v${num(w.version || 1)}</td>
      <td class="cell-sub">${esc(dateFmt(w.updatedAt || w.createdAt))}</td>
      <td><div class="table-actions"><button class="btn ghost sm" onclick="previewWorkflow(${q(w.id)})">${icon('eye')} Preview</button><button class="btn ghost sm" onclick="openWorkflowModal(${q(w.id)})">${icon('edit')} Edit</button><button class="btn danger sm" onclick="deleteWorkflow(${q(w.id)})">${icon('trash')} Delete</button></div></td>
    </tr>`).join('') : `<tr><td colspan="8">${emptyBox('No recovery workflows yet', 'Create a workflow to configure triggers, audience segments and steps for dry-run previews.', 'trend')}</td></tr>`;
  return `<div class="notice" style="margin-bottom:14px">Phase 3 is a <strong>dry-run builder</strong>: creating or activating a workflow saves configuration only. No enrollments, messages or provider calls are made.</div>
    <div class="panel"><div class="panel-head"><div><h2>Recovery workflows</h2><p>Triggers, audience segments, delayed channel steps and dry-run audience previews</p></div><button class="btn primary sm" onclick="openWorkflowModal('')">${icon('plus')} New workflow</button></div>
    <div class="table-wrap"><table class="data"><thead><tr><th>Workflow</th><th>Trigger</th><th>Segment</th><th>Status</th><th>Steps</th><th>Version</th><th>Updated</th><th></th></tr></thead><tbody>${rows}</tbody></table></div></div>`;
}
function openTemplateModal(id) {
  const tpl = id ? (arr('recoveryTemplates').find(x => String(x.id) === String(id)) || null) : null;
  if (id && !tpl) return toast('Template not found', 'error');
  const channels = ['EMAIL', 'IN_APP', 'SMS', 'WHATSAPP', 'PUSH']; const statuses = ['DRAFT', 'ACTIVE', 'ARCHIVED'];
  const body = `<form id="tplForm" onsubmit="submitTemplate(event,${q(id || '')})">
    <div class="form-grid"><div class="field"><label for="tplCode">Template code</label><input class="input" id="tplCode" maxlength="80" value="${esc(tpl ? tpl.code || '' : '')}" required placeholder="e.g. CART_REMINDER_EMAIL"><span class="hint">Uppercase letters, digits, underscore/hyphen; unique.</span></div><div class="field"><label for="tplName">Name</label><input class="input" id="tplName" maxlength="160" value="${esc(tpl ? tpl.name || '' : '')}" required></div></div>
    <div class="form-grid"><div class="field"><label for="tplChannel">Channel</label><select class="input" id="tplChannel">${channels.map(c => `<option value="${c}" ${(tpl ? tpl.channel : 'EMAIL') === c ? 'selected' : ''}>${c}</option>`).join('')}</select></div><div class="field"><label for="tplStatus">Status</label><select class="input" id="tplStatus">${statuses.map(s => `<option value="${s}" ${(tpl ? tpl.status : 'DRAFT') === s ? 'selected' : ''}>${s}</option>`).join('')}</select></div></div>
    <div class="field"><label for="tplSubject">Subject (for email; optional)</label><input class="input" id="tplSubject" maxlength="255" value="${esc(tpl ? tpl.subject || '' : '')}" placeholder="Your Qvanto cart is waiting"></div>
    <div class="field"><label for="tplBody">Body</label><textarea class="input" id="tplBody" rows="6" maxlength="5000" required placeholder="Hi {{customer_name}}, you left {{cart_item_count}} item(s) in your cart…">${esc(tpl ? tpl.body || '' : '')}</textarea><span class="hint">Static template only — no send or variable interpolation occurs in Phase 3.</span></div>
    <p class="login-error" id="tplErr" role="alert"></p>
  </form>`;
  openModal({ title: tpl ? 'Edit template' : 'New recovery template', subtitle: 'Template configuration — no messages sent', body, footer: `<button class="btn ghost" onclick="closeModal()">Cancel</button><button class="btn primary" type="submit" form="tplForm">${tpl ? 'Save template' : 'Create template'}</button>` });
}
async function submitTemplate(e, id) {
  e.preventDefault(); formError('tplErr', '');
  const body = { code: (($('tplCode') || {}).value || '').trim().toUpperCase(), name: (($('tplName') || {}).value || '').trim(), channel: ($('tplChannel') || {}).value, status: ($('tplStatus') || {}).value, subject: ($('tplSubject') || {}).value || '', body: ($('tplBody') || {}).value || '' };
  if (!body.code || !body.name || !body.body.trim()) return formError('tplErr', 'Code, name and body are required.');
  try {
    if (id) await api('/api/admin/recovery/templates/' + encodeURIComponent(id), { method: 'PUT', body });
    else await api('/api/admin/recovery/templates', { method: 'POST', body });
    closeModal(); await refreshAfterMutation(id ? 'Template updated' : 'Template created');
  } catch (err) { formError('tplErr', err.message || 'Could not save template'); }
}
async function deleteTemplate(id) {
  if (!confirm('Delete template ' + id + '? Workflow steps referencing it will keep their channel but lose the template link.')) return;
  try { await api('/api/admin/recovery/templates/' + encodeURIComponent(id), { method: 'DELETE' }); await refreshAfterMutation('Template deleted'); }
  catch (err) { toast(err.message || 'Could not delete template', 'error'); }
}
function renderRecoveryTemplates() {
  const list = Array.isArray(obj('recoveryTemplates').templates) ? obj('recoveryTemplates').templates : [];
  const rows = list.length ? list.map(t => `<tr>
      <td><div class="cell-main mono">${esc(t.code || '—')}</div><div class="cell-sub">${esc(t.name || '')}</div></td>
      <td><span class="tag">${esc(t.channel || '')}</span></td>
      <td class="cell-sub">${esc(t.subject || '—')}</td>
      <td>${badge(t.status || 'DRAFT')}</td>
      <td class="num">v${num(t.version || 1)} · ${esc(t.locale || 'en-IN')}</td>
      <td class="cell-sub">${esc(dateFmt(t.updatedAt || t.createdAt))}</td>
      <td><div class="table-actions"><button class="btn ghost sm" onclick="openTemplateModal(${q(t.id)})">${icon('edit')} Edit</button><button class="btn danger sm" onclick="deleteTemplate(${q(t.id)})">${icon('trash')} Delete</button></div></td>
    </tr>`).join('') : `<tr><td colspan="7">${emptyBox('No recovery templates yet', 'Create channel templates to attach to workflow steps for dry-run planning.', 'file')}</td></tr>`;
  return `<div class="notice" style="margin-bottom:14px">Templates are configuration records only in Phase 3. Nothing is rendered or dispatched to a provider.</div>
    <div class="panel"><div class="panel-head"><div><h2>Recovery templates</h2><p>Channel-specific message templates for future workflow steps</p></div><button class="btn primary sm" onclick="openTemplateModal('')">${icon('plus')} New template</button></div>
    <div class="table-wrap"><table class="data"><thead><tr><th>Template</th><th>Channel</th><th>Subject</th><th>Status</th><th>Version</th><th>Updated</th><th></th></tr></thead><tbody>${rows}</tbody></table></div></div>`;
}

/* ---------- Recovery delivery monitor (Phase 4) ---------- */
function recoveryMessageStatusList() {
  return ['BLOCKED_PROVIDER_NOT_CONFIGURED', 'BLOCKED_PROVIDER_UNSUPPORTED', 'BLOCKED_RECIPIENT_MISSING', 'FAILED', 'SENT', 'DELIVERED', 'READY', 'QUEUED', 'SENDING', 'PLANNED', 'SUPPRESSED_NO_CONSENT', 'SUPPRESSED_PREFERENCE', 'SUPPRESSED_FREQUENCY_CAP', 'CANCELLED'];
}
function canRetryRecoveryMessage(status) {
  return ['FAILED', 'BLOCKED_PROVIDER_NOT_CONFIGURED', 'BLOCKED_PROVIDER_UNSUPPORTED', 'BLOCKED_RECIPIENT_MISSING'].includes(String(status || '').toUpperCase());
}
function canCancelRecoveryMessage(status) {
  return ['PLANNED', 'READY', 'QUEUED'].includes(String(status || '').toUpperCase());
}
async function loadRecoveryMessages(page) {
  const pg = Math.max(1, Number(page) || 1);
  state.recoveryMessagePage = pg;
  const params = new URLSearchParams({ page: String(pg), pageSize: '25' });
  if (state.recoveryMessageStatus && state.recoveryMessageStatus !== 'All') params.set('status', state.recoveryMessageStatus);
  if (state.recoveryMessageChannel && state.recoveryMessageChannel !== 'All') params.set('channel', state.recoveryMessageChannel);
  if (state.recoveryMessageSearch && state.recoveryMessageSearch.trim()) params.set('q', state.recoveryMessageSearch.trim());
  try {
    state.data.recoveryMessages = await api('/api/admin/recovery/messages?' + params.toString());
    delete state.errors.recoveryMessages;
    renderContent();
  } catch (e) {
    toast(e.message || 'Could not load recovery messages', 'error');
    renderContent();
  }
}
function renderRecoveryMessages() {
  const data = obj('recoveryMessages');
  const items = Array.isArray(data.items) ? data.items : [];
  const statuses = ['All', ...recoveryMessageStatusList()];
  const channels = ['All', 'EMAIL', 'IN_APP', 'SMS', 'WHATSAPP', 'PUSH'];
  const diag = obj('recoveryDiagnostics');
  const msgs = ((diag.delivery || {}).messages || {});
  const byStatus = msgs.byStatus || {};
  const deliveredish = Number(byStatus.SENT || 0) + Number(byStatus.DELIVERED || 0);
  const blockedFailed = Object.keys(byStatus).filter(k => /^(FAILED|BLOCKED_)/.test(k)).reduce((a, k) => a + Number(byStatus[k] || 0), 0);
  const suppressed = Object.keys(byStatus).filter(k => k.startsWith('SUPPRESSED_')).reduce((a, k) => a + Number(byStatus[k] || 0), 0);
  const pending = ['PLANNED', 'READY', 'QUEUED', 'SENDING'].reduce((a, k) => a + Number(byStatus[k] || 0), 0);
  const rows = items.length ? items.map(m => {
    const st = String(m.status || '');
    return `<tr>
      <td><div class="cell-main mono">${esc(String(m.id || '').slice(0, 8))}…</div><div class="cell-sub">${esc(m.customerRef || '—')}</div></td>
      <td><div class="cell-main">${esc(m.workflowName || m.triggerType || '—')}</div><div class="cell-sub">${esc(m.templateCode || '—')}</div></td>
      <td><span class="tag">${esc(m.channel || '—')}</span></td>
      <td>${badge(st || '—')}<div class="cell-sub">${esc(m.failureCode || '')}</div></td>
      <td class="cell-sub">${esc(dateFmt(m.scheduledAt))}<br>${m.sentAt ? 'Sent ' + esc(dateFmt(m.sentAt)) : '—'}</td>
      <td class="num">${num(m.attemptCount || 0)} / ${num(m.maxAttempts || 1)}</td>
      <td class="cell-sub" style="max-width:220px">${esc(m.failureReason || m.provider || '—')}</td>
      <td><div class="table-actions">
        <button class="btn ghost sm" onclick="openRecoveryMessageDrawer(${q(m.id)})">${icon('eye')} View</button>
        ${canRetryRecoveryMessage(st) ? `<button class="btn primary sm" onclick="retryRecoveryMessage(${q(m.id)})">${icon('refresh')} Retry</button>` : ''}
        ${canCancelRecoveryMessage(st) ? `<button class="btn danger sm" onclick="cancelRecoveryMessage(${q(m.id)})">Cancel</button>` : ''}
      </div></td>
    </tr>`;
  }).join('') : `<tr><td colspan="8">${emptyBox('No recovery messages yet', 'Messages are created only when an ACTIVE workflow matches an eligible captured event and has ACTIVE template steps.', 'bell')}</td></tr>`;
  const page = Number(data.page || 1); const pages = Number(data.totalPages || 0); const total = Number(data.total || 0);
  return `<div class="notice" style="margin-bottom:14px"><strong>Controlled delivery:</strong> every message is re-checked at send time for explicit opt-in, suppression list, quiet hours and frequency caps. Channels without a configured real provider show a truthful blocked status — nothing is simulated.</div>
    <div class="metric-strip">${metric('Total messages', num((msgs.total) || 0))}${metric('Sent / delivered', num(deliveredish))}${metric('Failed / blocked', num(blockedFailed))}${metric('Suppressed / pending', num(suppressed) + ' / ' + num(pending))}</div>
    <div class="panel"><div class="panel-head"><div><h2>Messages &amp; outbox</h2><p>Durable message state machine, provider outcomes, retries and audit timeline</p></div><button class="btn ghost sm" onclick="setRecoveryTab('delivery')">${icon('shield')} Provider &amp; queue health</button></div>
      <div class="panel-body" style="border-bottom:1px solid var(--line-2)"><div class="toolbar" style="margin:0;flex-wrap:wrap">
        <div class="search-wrap">${icon('search')}<input class="input" id="recMsgQ" placeholder="Search message, customer, workflow, failure…" aria-label="Search recovery messages" value="${esc(state.recoveryMessageSearch || '')}" oninput="state.recoveryMessageSearch=this.value" onkeydown="if(event.key==='Enter')loadRecoveryMessages(1)"></div>
        <select class="input" id="recMsgStatus" aria-label="Filter messages by status" onchange="state.recoveryMessageStatus=this.value;loadRecoveryMessages(1)">${statuses.map(s => `<option value="${esc(s)}" ${state.recoveryMessageStatus === s ? 'selected' : ''}>${s === 'All' ? 'All statuses' : esc(s.replace(/_/g, ' '))}</option>`).join('')}</select>
        <select class="input" id="recMsgChannel" aria-label="Filter messages by channel" onchange="state.recoveryMessageChannel=this.value;loadRecoveryMessages(1)">${channels.map(s => `<option value="${esc(s)}" ${state.recoveryMessageChannel === s ? 'selected' : ''}>${s === 'All' ? 'All channels' : esc(s)}</option>`).join('')}</select>
        <button class="btn ghost sm" onclick="loadRecoveryMessages(1)">Search</button>
        <button class="btn ghost sm" onclick="state.recoveryMessageStatus='All';state.recoveryMessageChannel='All';state.recoveryMessageSearch='';document.getElementById('recMsgQ').value='';loadRecoveryMessages(1)">Clear</button>
      </div></div>
      <div class="table-wrap"><table class="data"><thead><tr><th>Message</th><th>Workflow / template</th><th>Channel</th><th>Status</th><th>Scheduled / sent</th><th>Attempts</th><th>Provider / failure</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>
      <div class="panel-foot"><span class="result-count">Page ${num(page)} of ${num(Math.max(1, pages))} · ${num(total)} message${total === 1 ? '' : 's'}</span><div class="table-actions">${page > 1 ? `<button class="btn ghost sm" onclick="loadRecoveryMessages(${page - 1})">‹ Previous</button>` : ''}${page < pages ? `<button class="btn ghost sm" onclick="loadRecoveryMessages(${page + 1})">Next ›</button>` : ''}</div></div>
    </div>`;
}
function renderRecoveryDelivery() {
  const diag = obj('recoveryDiagnostics');
  const providers = diag.providers || {};
  const queue = diag.queue || {};
  const pipeline = diag.pipeline || {};
  const delivery = diag.delivery || {};
  const outbox = diag.outbox || {};
  const mainQ = queue.main || {}; const dlq = queue.deadLetter || {};
  const relay = pipeline.relay || {}; const sched = pipeline.scheduler || {}; const consumer = pipeline.consumer || {};
  const providerCards = Object.keys(providers).map(ch => {
    const p = providers[ch] || {};
    const ready = p.ready === true;
    return `<div class="panel"><div class="panel-head"><div><h2>${esc(ch)}</h2><p>${esc(p.providerLabel || p.provider || '')} · ${esc(p.mode || '')}</p></div>${badge(ready ? 'READY' : 'BLOCKED')}</div><div class="panel-body">
      <dl class="kv"><dt>Ready</dt><dd>${ready ? 'Yes — real adapter can send' : 'No'}</dd><dt>Implemented</dt><dd>${p.implemented ? 'Yes' : 'No'}</dd><dt>Configured</dt><dd>${p.configured ? 'Yes' : 'No'}</dd>${p.missingRequired && p.missingRequired.length ? `<dt>Missing fields</dt><dd>${esc(p.missingRequired.join(', '))}</dd>` : ''}${p.webhookPath ? `<dt>Webhook</dt><dd class="mono">${esc(p.webhookPath)}</dd><dt>Webhook secret</dt><dd>${p.webhookConfigured ? 'Configured' : 'Not configured'}</dd>` : ''}${!ready ? `<dt>Blocked reason</dt><dd>${esc(p.reasonCode || '')}${p.reason ? ' · ' + esc(p.reason) : ''}</dd>` : ''}</dl>
      ${!ready ? '<div class="notice small" style="margin-top:10px">Blocked messages are recorded with this reason and are never marked as sent.</div>' : ''}
    </div></div>`;
  }).join('');
  const recentOutbox = Array.isArray(outbox.recent) ? outbox.recent : [];
  const outboxRows = recentOutbox.length ? recentOutbox.slice(0, 12).map(o => `<tr><td class="mono">${esc(String(o.id || '').slice(0, 8))}…</td><td><span class="tag">${esc(o.eventType || '')}</span></td><td>${badge(o.status || 'PENDING')}</td><td class="num">${num(o.attempts || 0)}</td><td class="cell-sub">${esc(dateFmt(o.createdAt))}</td></tr>`).join('') : '<tr><td colspan="5" class="cell-sub">No SRRIE outbox rows yet.</td></tr>';
  const deliveryCounts = delivery.messages || {};
  return `<div class="notice" style="margin-bottom:14px"><strong>Provider readiness &amp; pipeline health.</strong> Worker: ${diag.workerEnabled ? 'enabled' : 'disabled'} · External sends: ${diag.sendsEnabled ? 'enabled' : 'blocked (no real provider ready)'} · In-app channel is internal and ready. Configure provider credentials under Integrations.</div>
    <div class="metric-strip">${metric('Recovery queue', num(mainQ.messages || 0) + ' msg · ' + num(mainQ.consumers || 0) + ' consumer')}${metric('Dead-letter queue', num(dlq.messages || 0))}${metric('Outbox pending', num(outbox.pending || 0))}${metric('Outbox published', num(outbox.published || 0))}</div>
    <div class="grid-2 equal" style="margin-bottom:18px">${providerCards}</div>
    <div class="grid-2 equal" style="margin-bottom:18px">
      <div class="panel"><div class="panel-head"><div><h2>Relay &amp; dispatcher</h2><p>Transactional outbox → RabbitMQ → recovery consumer</p></div></div><div class="panel-body"><dl class="kv">
        <dt>Outbox relay</dt><dd>${relay.finishedAt ? 'Last run ' + esc(dateFmt(relay.finishedAt)) + ' · published ' + num(relay.published || 0) + ' · failed ' + num(relay.failed || 0) : 'Not run yet'}</dd>
        <dt>Delivery dispatcher</dt><dd>${sched.finishedAt ? 'Last run ' + esc(dateFmt(sched.finishedAt)) + ' · claimed ' + num(sched.claimed || 0) + ' · dispatched ' + num(sched.dispatched || 0) : 'Not run yet'}</dd>
        <dt>Consumer</dt><dd>Processed ${num(consumer.processed || 0)} · failed ${num(consumer.failed || 0)}</dd>
        <dt>Queue stats</dt><dd>${queue.available ? 'Available' : 'Unavailable' + (queue.error ? ' · ' + esc(queue.error) : '')}</dd>
        <dt>Messages</dt><dd>Total ${num((deliveryCounts.total) || 0)} · in-app offers ${num(delivery.inAppOffers || 0)} · suppressions ${num(delivery.suppressions || 0)}</dd>
      </dl></div></div>
      <div class="panel"><div class="panel-head"><div><h2>Outbox monitor</h2><p>Recent SRRIE outbox events relayed to RabbitMQ</p></div></div><div class="table-wrap"><table class="data compact"><thead><tr><th>Outbox</th><th>Event</th><th>Status</th><th>Attempts</th><th>Created</th></tr></thead><tbody>${outboxRows}</tbody></table></div></div>
    </div>`;
}
async function openRecoveryMessageDrawer(id) {
  try {
    const m = await api('/api/admin/recovery/messages/' + encodeURIComponent(id));
    const events = Array.isArray(m.events) ? m.events : [];
    const evHtml = events.length ? events.map(e => `<div class="feature-row"><div><div class="cell-main">${esc(e.eventType || '')}</div><div class="cell-sub">${esc(e.provider || '')}${e.providerEventId ? ' · ' + esc(e.providerEventId) : ''} · ${esc(dateFmt(e.occurredAt))}</div></div></div>`).join('') : '<p class="muted" style="font-size:12px">No message events recorded yet.</p>';
    const body = `<dl class="kv"><dt>Message ID</dt><dd class="mono">${esc(m.id || '')}</dd><dt>Status</dt><dd>${badge(m.status || '—')}</dd><dt>Customer</dt><dd>${esc(m.customerRef || '—')}</dd><dt>Channel</dt><dd>${esc(m.channel || '—')}</dd><dt>Workflow</dt><dd>${esc(m.workflowName || '—')} <span class="cell-sub">(${esc(m.triggerType || '')})</span></dd><dt>Enrollment status</dt><dd>${esc(m.enrollmentStatus || '—')}</dd><dt>Template</dt><dd class="mono">${esc(m.templateCode || '—')}</dd><dt>Scheduled</dt><dd>${esc(dateFmt(m.scheduledAt))}</dd><dt>Sent</dt><dd>${m.sentAt ? esc(dateFmt(m.sentAt)) : '—'}</dd><dt>Delivered</dt><dd>${m.deliveredAt ? esc(dateFmt(m.deliveredAt)) : '—'}</dd><dt>Attempts</dt><dd>${num(m.attemptCount || 0)} / ${num(m.maxAttempts || 1)}</dd><dt>Provider</dt><dd>${esc(m.provider || '—')}${m.providerMessageId ? ' · <span class="mono">' + esc(m.providerMessageId) + '</span>' : ''}</dd>${m.failureCode ? `<dt>Failure code</dt><dd>${esc(m.failureCode)}</dd>` : ''}${m.failureReason ? `<dt>Failure reason</dt><dd>${esc(m.failureReason)}</dd>` : ''}${m.offerCouponCode ? `<dt>Coupon</dt><dd>${esc(m.offerCouponCode)}</dd>` : ''}</dl>
      <div class="detail-section-title">Rendered content</div><div class="cell-main">${esc(m.subject || '—')}</div><div class="cell-sub" style="white-space:pre-wrap;line-height:1.6;margin-top:6px">${esc(m.body || '—')}</div>
      <div class="detail-section-title">Event timeline</div>${evHtml}`;
    const footer = `<button class="btn ghost" onclick="closeModal()">Close</button>${canRetryRecoveryMessage(m.status) ? `<button class="btn primary" onclick="closeModal();retryRecoveryMessage(${q(m.id)})">${icon('refresh')} Retry</button>` : ''}${canCancelRecoveryMessage(m.status) ? `<button class="btn danger" onclick="closeModal();cancelRecoveryMessage(${q(m.id)})">Cancel message</button>` : ''}`;
    openModal({ drawer: true, title: 'Recovery message', subtitle: String(m.id || id), body, footer });
  } catch (e) { toast(e.message || 'Could not load message', 'error'); }
}
async function retryRecoveryMessage(id) {
  if (!confirm('Retry recovery message ' + id + '? It will be re-evaluated at send time.')) return;
  try { await api('/api/admin/recovery/messages/' + encodeURIComponent(id) + '/retry', { method: 'POST', body: {} }); await refreshAfterMutation('Message queued for retry'); if (state.recoveryTab === 'messages') loadRecoveryMessages(state.recoveryMessagePage || 1); }
  catch (e) { toast(e.message || 'Could not retry message', 'error'); }
}
async function cancelRecoveryMessage(id) {
  if (!confirm('Cancel recovery message ' + id + '?')) return;
  try { await api('/api/admin/recovery/messages/' + encodeURIComponent(id) + '/cancel', { method: 'POST', body: {} }); await refreshAfterMutation('Message cancelled'); if (state.recoveryTab === 'messages') loadRecoveryMessages(state.recoveryMessagePage || 1); }
  catch (e) { toast(e.message || 'Could not cancel message', 'error'); }
}

/* ---------- Recovery attribution & revenue reports (Phase 5) ---------- */
async function loadRecoveryAttribution(range) {
  const n = [7, 14, 30].includes(Number(range)) ? Number(range) : 14;
  state.recoveryAttributionRange = n;
  try { state.data.recoveryAttribution = await api('/api/admin/recovery/attribution?range=' + n); delete state.errors.recoveryAttribution; }
  catch (e) { state.errors.recoveryAttribution = e.message || 'Could not load attribution report'; }
  renderContent();
}
async function exportRecoveryAttributionCsv() {
  const range = state.recoveryAttributionRange || 14;
  try {
    const res = await fetch(API + '/api/admin/recovery/attribution/export?range=' + range, { headers: { Authorization: 'Bearer ' + state.token }, credentials: 'include' });
    if (!res.ok) { let msg = 'Export failed'; try { const j = await res.json(); msg = j.message || j.error || msg; } catch (e) {} throw new Error(msg); }
    const blob = await res.blob();
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'qvanto-recovery-attribution-' + range + 'd.csv';
    document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(a.href); toast('Downloaded attribution CSV');
  } catch (e) { toast(e.message || 'Could not export attribution', 'error'); }
}
async function exportRecoveryAttributionPdf() {
  const range = state.recoveryAttributionRange || 14;
  try {
    let page = 1, totalPages = 1; const rows = [];
    do {
      const res = await api('/api/admin/recovery/attribution?range=' + range + '&page=' + page + '&pageSize=100');
      if (Array.isArray(res.items)) rows.push(...res.items);
      totalPages = Math.max(1, Number(res.totalPages || 1));
      page++;
    } while (page <= totalPages && page <= 50);
    const columns = [
      { key: 'orderRef', label: 'Order' }, { key: 'customerRef', label: 'Customer' }, { key: 'attributionType', label: 'Touch' },
      { key: 'realizedStatus', label: 'Status' }, { key: 'attributedAt', label: 'Attributed' }, { key: 'workflowName', label: 'Workflow' },
      { key: 'orderTotal', label: 'Order total' }, { key: 'taxableValue', label: 'Taxable' }, { key: 'includedGst', label: 'GST' },
      { key: 'shipping', label: 'Shipping' }, { key: 'discount', label: 'Discount' }, { key: 'refundedAmount', label: 'Refunded' },
      { key: 'realizedRevenue', label: 'Realized' }, { key: 'reversalReason', label: 'Reversal' }
    ];
    exportRowsPdf('qvanto-recovery-attribution-' + range + 'd.pdf', rows, {
      title: 'Recovery attribution & revenue — last ' + range + ' days',
      subtitle: 'Qvanto Admin · conservative primary attribution · one primary touch per attributed order',
      columns
    }, 'No attribution rows to export');
  } catch (e) { toast(e.message || 'Could not export attribution PDF', 'error'); }
}
function renderRecoveryAttribution() {
  const d = obj('recoveryAttribution');
  if (state.errors.recoveryAttribution && !d.metrics) return errorBox('Could not load recovery attribution', state.errors.recoveryAttribution);
  const m = d.metrics || {};
  const range = Number(d.rangeDays || state.recoveryAttributionRange || 14);
  const trend = Array.isArray(d.trend) ? d.trend : [];
  const rows = Array.isArray(d.items) ? d.items : [];
  const byType = Array.isArray(d.byType) ? d.byType : [];
  const touch = d.touchStats || {};
  const rules = d.rules || {};
  const chart = QV.lineChart({
    labels: trend.map(t => String(t.date || '').slice(5)),
    series: [
      { name: 'Realized revenue', values: trend.map(t => Number(t.realizedRevenue) || 0), color: QV.colors.green },
      { name: 'Attributed taxable value', values: trend.map(t => Number(t.taxableValue) || 0), color: QV.colors.amber }
    ],
    height: 230,
    format: v => money(v, true),
    axisFormat: v => QV.compactInr(v),
    ariaLabel: 'Attributed recovery realized revenue and taxable value for the last ' + range + ' days',
    emptyTitle: 'No attribution activity in the last ' + range + ' days',
    emptySub: 'Attributed orders from clicked recovery links or exclusive coupons will appear here.',
    note: 'Realized revenue counts captured or COD-delivered attributed orders minus refunds; placed/unpaid and reversed orders contribute ₹0. Taxable value is shown as the attribution base, not added to realized revenue.'
  });
  const typeDonut = QV.donut({
    items: byType.map(x => ({ label: String(x.key || '').replace(/_/g, ' '), value: Number(x.count) || 0 })),
    centerLabel: 'Attributed', centerValue: QV.compactNum(Number(m.attributedOrders) || 0), format: v => num(v),
    ariaLabel: 'Attribution mix by link click and exclusive coupon',
    emptyTitle: 'No attributions yet',
    emptySub: 'Conservative primary attribution records link clicks within the window and existing-coupon recovery messages.'
  });
  const tableRows = rows.length ? rows.map(r => {
    const ratioNote = r.attributionType === 'EXCLUSIVE_COUPON' ? 'Existing coupon' : 'Link click';
    return `<tr>
      <td><div class="cell-main mono">${esc(r.orderRef || '—')}</div><div class="cell-sub">${esc(dateFmt(r.attributedAt))}</div></td>
      <td><span class="cell-sub">${esc(r.customerRef || '—')}</span></td>
      <td><span class="tag">${esc(ratioNote)}</span>${r.workflowName ? `<div class="cell-sub">${esc(r.workflowName)}</div>` : ''}</td>
      <td>${badge(r.realizedStatus || 'PLACED')}${r.reversalReason ? `<div class="cell-sub">${esc(r.reversalReason)}</div>` : ''}</td>
      <td class="num">${money(r.orderTotal || 0, true)}<div class="cell-sub">taxable ${money(r.taxableValue || 0, true)}</div></td>
      <td class="num">${money(r.realizedRevenue || 0, true)}</td>
      <td class="num">${money(r.refundedAmount || 0, true)}</td>
      <td class="cell-sub">GST ${money(r.includedGst || 0, true)} · ship ${money(r.shipping || 0, true)} · disc ${money(r.discount || 0, true)}</td>
    </tr>`;
  }).join('') : `<tr><td colspan="8">${emptyBox('No attributed orders in this range', 'Attribution only records orders that use a coupon assigned in a recovery message or follow a tracked recovery link click within the attribution window.', 'trend')}</td></tr>`;
  const rangeBtns = [7, 14, 30].map(n => `<button class="btn sm ${range === n ? 'primary' : 'ghost'}" onclick="loadRecoveryAttribution(${n})">${n}D</button>`).join('');
  return `<div class="notice" style="margin-bottom:14px"><strong>Conservative attribution:</strong> one primary attribution per order — existing coupon assigned in a recovery message (priority) or recovery link click within ${num(rules.attributionWindowDays || 7)} days before the order. Orders before a touch are never attributed. Realized revenue = attributed taxable value for captured/COD-delivered orders minus refunds; cancellations/full refunds reverse, partial refunds reduce revenue. Discount, GST and shipping are reported separately.</div>
    <div class="panel qv-chart-panel" style="margin-bottom:18px"><div class="panel-head"><div><h2>Attribution &amp; revenue</h2><p>Attributed realized revenue and taxable base · last ${range} days</p></div><div class="table-actions">${rangeBtns}<button class="btn ghost sm" onclick="exportRecoveryAttributionCsv()">${icon('download')} Export CSV</button><button class="btn ghost sm" onclick="exportRecoveryAttributionPdf()">${icon('printer')} Export PDF</button></div></div><div class="panel-body">
      <div class="qv-chart-kpis">${qvChartKpi('Attributed orders', num(m.attributedOrders || 0), num(m.linkAttributions || 0) + ' link · ' + num(m.couponAttributions || 0) + ' coupon')}${qvChartKpi('Realized revenue', money(m.realizedRevenue || 0, true), 'taxable − refunds')}${qvChartKpi('Attributed taxable', money(m.attributedTaxableValue || 0, true), 'realized ' + num(m.realizedOrders || 0) + ' · placed ' + num(m.placedOrders || 0))}${qvChartKpi('Reversed / refunded', num(m.reversedAttributions || 0) + ' / ' + money(m.refundedAmount || 0, true), 'reversals are not counted as revenue')}</div>
      ${chart}
    </div></div>
    <div class="grid-2 equal" style="margin-bottom:18px">
      <div class="panel qv-chart-panel"><div class="panel-head"><div><h2>Attribution mix</h2><p>Primary attributions by touch type</p></div></div><div class="panel-body">${typeDonut}<div class="qv-chart-kpis" style="margin-top:12px">${qvChartKpi('Links created', num(touch.linksCreated || 0), num(touch.linksClicked || 0) + ' clicked')}${qvChartKpi('Link clicks', num(touch.linkClicks || 0), 'tracked clicks')}${qvChartKpi('Coupon assignments', num(touch.couponAssignments || 0), num(touch.couponsUsed || 0) + ' used')}${qvChartKpi('Order total / GST', money(m.attributedOrderTotal || 0, true), 'GST ' + money(m.includedGst || 0, true))}</div></div></div>
      <div class="panel"><div class="panel-head"><div><h2>Report breakdown</h2><p>Status mix and reporting rules</p></div></div><div class="panel-body">
        <div class="metric-strip" style="grid-template-columns:repeat(2,minmax(0,1fr));margin-bottom:14px">${metric('Realized orders', num(m.realizedOrders || 0))}${metric('Reversed', num(m.reversedAttributions || 0))}${metric('Shipping (separate)', money(m.shipping || 0, true))}${metric('Discount (separate)', money(m.discount || 0, true))}</div>
        <div class="detail-section-title">By status</div>
        <div class="table-wrap"><table class="data compact"><thead><tr><th>Status</th><th>Orders</th><th>Realized</th><th>Refunded</th></tr></thead><tbody>${(Array.isArray(d.byStatus) ? d.byStatus : []).map(x => `<tr><td>${badge(x.key || '')}</td><td class="num">${num(x.count || 0)}</td><td class="num">${money(x.realizedRevenue || 0, true)}</td><td class="num">${money(x.refundedAmount || 0, true)}</td></tr>`).join('') || '<tr><td colspan="4" class="cell-sub">No data</td></tr>'}</tbody></table></div>
      </div></div>
    </div>
    <div class="panel"><div class="panel-head"><div><h2>Attributed orders</h2><p>Primary attribution rows in this range · ${num(d.total || 0)} total</p></div></div>
      <div class="table-wrap"><table class="data"><thead><tr><th>Order / attributed</th><th>Customer</th><th>Touch</th><th>Status</th><th>Order / taxable</th><th>Realized revenue</th><th>Refunded</th><th>Separate components</th></tr></thead><tbody>${tableRows}</tbody></table></div>
      <div class="panel-foot"><span class="result-count">Page ${num(d.page || 1)} of ${num(Math.max(1, d.totalPages || 1))} · ${num(d.total || 0)} row${Number(d.total) === 1 ? '' : 's'} · conservative primary attribution only</span></div>
    </div>`;
}

/* ---------- Recovery retention, hardening settings & push tokens (Phase 6) ---------- */
async function loadRecoveryRetention() {
  try {
    const [settings, retention] = await Promise.all([api('/api/admin/recovery/settings'), api('/api/admin/recovery/retention')]);
    state.data.recoverySettings = settings;
    state.data.recoveryRetention = retention;
    delete state.errors.recoverySettings; delete state.errors.recoveryRetention;
  } catch (e) { state.errors.recoveryRetention = e.message || 'Could not load retention settings'; }
  renderContent();
}
function retentionPreviewHtml(run) {
  if (!run || !run.counts) return '';
  const c = run.counts || {};
  return `<div class="panel" style="margin-bottom:18px"><div class="panel-head"><div><h2>${run.dryRun ? 'Retention preview (dry run)' : 'Retention run result'}</h2><p>Cutoff ${esc(dateFmt(run.cutoff))} · ${run.dryRun ? 'no rows changed' : num(run.changedRows || 0) + ' row(s) changed'} · actor ${esc(run.actor || 'system')}</p></div>${badge(run.dryRun ? 'DRY RUN' : 'COMPLETED')}</div><div class="panel-body"><div class="metric-strip" style="grid-template-columns:repeat(4,minmax(0,1fr));margin:0">${metric('Events deleted', num(c.eventsDeleted || 0))}${metric('Messages deleted', num(c.messagesDeleted || 0))}${metric('Links deleted', num(c.linksDeleted || 0))}${metric('Coupon assignments deleted', num(c.couponAssignmentsDeleted || 0))}${metric('Unsubscribe tokens deleted', num(c.unsubscribeTokensDeleted || 0))}${metric('Push tokens deleted', num(c.pushTokensDeleted || 0))}${metric('Enrollments deleted', num(c.enrollmentsDeleted || 0))}${metric('Customers anonymised', num(c.customersAnonymised || 0))}</div></div></div>`;
}
async function saveRecoveryRetention() {
  const days = Number((($('recRetDays') || {}).value || '').trim());
  const unsub = Number((($('recRetUnsubDays') || {}).value || '').trim());
  const batch = Number((($('recRetBatch') || {}).value || '').trim());
  if (!Number.isInteger(days) || days < 1 || days > 3650) return toast('Retention days must be an integer between 1 and 3650', 'error');
  if (!Number.isInteger(unsub) || unsub < 1 || unsub > 365) return toast('Unsubscribe token retention must be an integer between 1 and 365 days', 'error');
  if (!Number.isInteger(batch) || batch < 1 || batch > 10000) return toast('Batch limit must be an integer between 1 and 10000', 'error');
  try {
    const res = await api('/api/admin/recovery/settings', { method: 'PUT', body: { retention_days: days, retention_unsubscribe_days: unsub, retention_batch_limit: batch } });
    state.data.recoverySettings = { ...obj('recoverySettings'), ...res };
    await loadAllData(false, false);
    toast('Retention policy saved');
  } catch (e) { toast(e.message || 'Could not save retention policy', 'error'); }
}
async function saveRecoveryHardening() {
  const numVal = (id, label, min, max) => { const v = Number((($(id) || {}).value || '').trim()); if (!Number.isInteger(v) || v < min || v > max) throw new Error(label + ' must be an integer between ' + min + ' and ' + max); return v; };
  try {
    const body = {
      capture_enabled: !!($('recCaptureEnabled') || {}).checked,
      timezone: String(($('recTimezone') || {}).value || '').trim(),
      cart_abandon_minutes: numVal('recCartAbandon', 'Cart abandonment threshold', 1, 1440),
      payment_pending_minutes: numVal('recPaymentPending', 'Payment pending threshold', 1, 1440),
      quiet_hours_start: String(($('recQuietStart') || {}).value || '').trim(),
      quiet_hours_end: String(($('recQuietEnd') || {}).value || '').trim(),
      frequency_cap_per_day: numVal('recFreqDay', 'Daily frequency cap', 0, 50),
      frequency_cap_per_week: numVal('recFreqWeek', 'Weekly frequency cap', 0, 200),
      attribution_window_days: numVal('recAttrDays', 'Attribution window', 1, 90),
      link_expiry_days: numVal('recLinkExpiry', 'Recovery link expiry', 1, 365),
      retry_backoff_seconds: numVal('recRetryBackoff', 'Retry backoff', 1, 86400),
      worker_batch_size: numVal('recWorkerBatch', 'Worker batch size', 1, 500),
      public_site_url: String(($('recPublicSiteUrl') || {}).value || '').trim()
    };
    await api('/api/admin/recovery/settings', { method: 'PUT', body });
    await loadRecoveryRetention();
    toast('Recovery hardening settings saved');
  } catch (e) { toast(e.message || 'Could not save hardening settings', 'error'); }
}
async function previewRecoveryRetention() {
  try {
    state.recoveryRetentionPreview = await api('/api/admin/recovery/retention/preview', { method: 'POST', body: {} });
    renderContent();
    toast('Retention preview ready (no data changed)');
  } catch (e) { toast(e.message || 'Could not preview retention', 'error'); }
}
async function runRecoveryRetention() {
  if (!confirm('Run retention purge/anonymisation now? Expired SRRIE events, messages, links and tokens will be permanently deleted and inactive customers anonymised.')) return;
  try {
    state.recoveryRetentionPreview = await api('/api/admin/recovery/retention/run', { method: 'POST', body: { confirm: true } });
    await loadAllData(false, false);
    toast('Retention run complete: ' + num((state.recoveryRetentionPreview || {}).changedRows || 0) + ' row(s) changed');
  } catch (e) { toast(e.message || 'Could not run retention', 'error'); }
}
function renderRecoveryRetention() {
  const s = obj('recoverySettings');
  const settings = s.settings || {};
  const r = obj('recoveryRetention');
  const policy = r.policy || {};
  const diag = obj('recoveryDiagnostics');
  const push = s.pushTokens || diag.pushTokens || {};
  const last = r.lastRun || null;
  if (state.errors.recoverySettings && !Object.keys(settings).length) return errorBox('Could not load recovery settings', state.errors.recoverySettings);
  const byPlat = push.byPlatform || {};
  const platRows = Object.keys(byPlat).map(k => `<tr><td><span class="tag">${esc(k)}</span></td><td class="num">${num((byPlat[k] || {}).total || 0)}</td><td class="num">${num((byPlat[k] || {}).active || 0)}</td></tr>`).join('') || '<tr><td colspan="3" class="cell-sub">No push tokens registered yet.</td></tr>';
  const settingsRows = [
    ['Capture enabled', settings.capture_enabled === true ? 'Yes' : 'No'],
    ['Cart abandonment threshold', num(settings.cart_abandon_minutes || 0) + ' minutes'],
    ['Payment pending threshold', num(settings.payment_pending_minutes || 0) + ' minutes'],
    ['Quiet hours', esc(settings.quiet_hours_start || '') + '–' + esc(settings.quiet_hours_end || '') + ' (' + esc(settings.timezone || '') + ')'],
    ['Frequency caps', num(settings.frequency_cap_per_day || 0) + ' / day · ' + num(settings.frequency_cap_per_week || 0) + ' / week'],
    ['Attribution window', num(settings.attribution_window_days || 0) + ' days'],
    ['Recovery link expiry', num(settings.link_expiry_days || 0) + ' days'],
    ['Retry backoff', num(settings.retry_backoff_seconds || 0) + ' seconds'],
    ['Worker batch size', num(settings.worker_batch_size || 0) + ' messages'],
    ['Public site URL', settings.public_site_url ? esc(settings.public_site_url) : '<span class="cell-sub">Not configured (local in-app links use localhost)</span>']
  ].map(([k, v]) => `<tr><td>${esc(k)}</td><td class="num" style="text-align:left">${v}</td></tr>`).join('');
  const lastHtml = last ? `<dl class="kv"><dt>Last run</dt><dd>${esc(dateFmt(last.finishedAt || last.startedAt))} · ${last.dryRun ? 'dry run' : 'live'} · actor ${esc(last.actor || 'system')}</dd><dt>Changed rows</dt><dd>${num(last.changedRows || 0)}</dd><dt>Customers anonymised</dt><dd>${num(((last.counts || {}).customersAnonymised) || 0)}</dd></dl>` : `<p class="muted" style="font-size:12px;line-height:1.6">No retention run recorded in this process yet. The scheduled job runs daily (initial delay 6h by default); use Preview dry-run or Run retention now for on-demand execution. Legal/DPDP sign-off is still required before production retention use.</p>`;
  return `<div class="notice" style="margin-bottom:14px"><strong>Hardening, retention &amp; mobile push tokens:</strong> policy values are allowlisted and audited. Retention deletes expired raw events/messages/links/tokens and anonymises inactive customer refs while keeping financial attribution rows with anonymised refs. Push tokens are stored encrypted/hash-only for future delivery — push provider dispatch is still blocked until a real adapter is configured.</div>
    <div class="grid-2 equal" style="margin-bottom:18px">
      <div class="panel"><div class="panel-head"><div><h2>Retention policy</h2><p>Data retention, anonymisation and batch limits · legal sign-off still required</p></div>${badge(policy.enabled === false ? 'DISABLED' : 'ENABLED')}</div><div class="panel-body">
        <div class="form-grid">
          <div class="field"><label for="recRetDays">Retention days</label><input class="input" id="recRetDays" type="number" min="1" max="3650" value="${esc(String(policy.retentionDays ?? 730))}"></div>
          <div class="field"><label for="recRetUnsubDays">Unsubscribe token days</label><input class="input" id="recRetUnsubDays" type="number" min="1" max="365" value="${esc(String(policy.retentionUnsubscribeDays ?? 30))}"></div>
          <div class="field"><label for="recRetBatch">Batch limit</label><input class="input" id="recRetBatch" type="number" min="1" max="10000" value="${esc(String(policy.retentionBatchLimit ?? 1000))}"></div>
        </div>
        <div class="table-actions" style="margin-top:12px">
          <button class="btn primary sm" onclick="saveRecoveryRetention()">${icon('check')} Save retention policy</button>
          <button class="btn ghost sm" onclick="previewRecoveryRetention()">${icon('eye')} Preview dry-run</button>
          <button class="btn danger sm" onclick="runRecoveryRetention()">${icon('trash')} Run retention now</button>
        </div>
        <div class="detail-section-title" style="margin-top:16px">Last retention run</div>${lastHtml}
      </div></div>
      <div class="panel"><div class="panel-head"><div><h2>Hardening settings</h2><p>Scanner thresholds, quiet hours, caps, links, attribution and public URL — saved from Admin only</p></div><button class="btn primary sm" onclick="saveRecoveryHardening()">${icon('check')} Save hardening settings</button></div><div class="panel-body"><div class="form-grid"><div class="field"><label for="recCaptureEnabled" style="display:flex;align-items:center;gap:8px;font-weight:500"><input type="checkbox" id="recCaptureEnabled" ${settings.capture_enabled === true ? 'checked' : ''}> Recovery signal capture enabled</label></div><div class="field"><label for="recTimezone">Timezone</label><input class="input" id="recTimezone" value="${esc(settings.timezone || 'Asia/Kolkata')}" placeholder="Asia/Kolkata"></div><div class="field"><label for="recCartAbandon">Cart abandonment threshold (minutes)</label><input class="input" id="recCartAbandon" type="number" min="1" max="1440" value="${esc(String(settings.cart_abandon_minutes ?? 60))}"></div><div class="field"><label for="recPaymentPending">Payment pending threshold (minutes)</label><input class="input" id="recPaymentPending" type="number" min="1" max="1440" value="${esc(String(settings.payment_pending_minutes ?? 30))}"></div><div class="field"><label for="recQuietStart">Quiet hours start</label><input class="input" id="recQuietStart" type="time" value="${esc(settings.quiet_hours_start || '21:00')}"></div><div class="field"><label for="recQuietEnd">Quiet hours end</label><input class="input" id="recQuietEnd" type="time" value="${esc(settings.quiet_hours_end || '09:00')}"></div><div class="field"><label for="recFreqDay">Frequency cap / day</label><input class="input" id="recFreqDay" type="number" min="0" max="50" value="${esc(String(settings.frequency_cap_per_day ?? 2))}"></div><div class="field"><label for="recFreqWeek">Frequency cap / week</label><input class="input" id="recFreqWeek" type="number" min="0" max="200" value="${esc(String(settings.frequency_cap_per_week ?? 5))}"></div><div class="field"><label for="recAttrDays">Attribution window (days)</label><input class="input" id="recAttrDays" type="number" min="1" max="90" value="${esc(String(settings.attribution_window_days ?? 7))}"></div><div class="field"><label for="recLinkExpiry">Recovery link expiry (days)</label><input class="input" id="recLinkExpiry" type="number" min="1" max="365" value="${esc(String(settings.link_expiry_days ?? 14))}"></div><div class="field"><label for="recRetryBackoff">Retry backoff (seconds)</label><input class="input" id="recRetryBackoff" type="number" min="1" max="86400" value="${esc(String(settings.retry_backoff_seconds ?? 300))}"></div><div class="field"><label for="recWorkerBatch">Worker batch size</label><input class="input" id="recWorkerBatch" type="number" min="1" max="500" value="${esc(String(settings.worker_batch_size ?? 50))}"></div><div class="field" style="grid-column:1/-1"><label for="recPublicSiteUrl">Public site URL (for recovery/unsubscribe links)</label><input class="input" id="recPublicSiteUrl" value="${esc(settings.public_site_url || '')}" placeholder="https://shop.example.com"><span class="hint">Stored in SRRIE settings and used as the primary URL for recovery links/unsubscribe pages. Leave blank only for local DEV.</span></div></div><details style="margin-top:10px"><summary class="cell-sub">Current effective values</summary><div class="table-wrap"><table class="data compact"><tbody>${settingsRows}</tbody></table></div></details></div></div>
    </div>
    ${retentionPreviewHtml(state.recoveryRetentionPreview)}
    <div class="panel"><div class="panel-head"><div><h2>Push token registration</h2><p>Encrypted/hash-only mobile device tokens · push provider delivery blocked</p></div>${badge('PUSH BLOCKED')}</div><div class="panel-body">
      <div class="metric-strip" style="grid-template-columns:repeat(2,minmax(0,1fr));margin-bottom:14px">${metric('Registered tokens', num(push.total || 0))}${metric('Active tokens', num(push.active || 0))}</div>
      <div class="table-wrap"><table class="data compact"><thead><tr><th>Platform</th><th class="num">Total</th><th class="num">Active</th></tr></thead><tbody>${platRows}</tbody></table></div>
      <p class="cell-sub" style="margin:12px 0 0;line-height:1.6">Mobile clients register Expo push tokens via <span class="mono">POST /api/recovery/push-tokens</span>; logout revokes the device token and account deletion revokes/anonymises SRRIE refs. No push is sent while PUSH has no implemented provider adapter.</p>
    </div></div>`;
}

/* ---------- Reports & export ---------- */
const DATASETS = [
  { key: 'customers', label: 'Customers & accounts', desc: 'All registered customer, vendor and team accounts.', icon: 'users', get: () => arr('users') },
  { key: 'vendors', label: 'Vendors & KYC', desc: 'Vendor directory with KYC review status.', icon: 'store', get: () => arr('kyc').length ? arr('kyc') : arr('vendors') },
  { key: 'products', label: 'Catalogue', desc: 'Products, categories, sellers and moderation status.', icon: 'box', get: () => arr('products') },
  { key: 'orders', label: 'Orders', desc: 'Multi-vendor orders with totals and status.', icon: 'bag', get: () => arr('orders') },
  { key: 'payments', label: 'Payments', desc: 'Payment transactions, methods and gateway fees.', icon: 'card', get: () => arr('payments') },
  { key: 'audit', label: 'Audit logs', desc: 'Administrative activity trail.', icon: 'clock', get: () => arr('audit') },
  { key: 'coupons', label: 'Coupons', desc: 'Discount codes and redemption limits.', icon: 'tag', get: () => arr('coupons') },
  { key: 'campaigns', label: 'Campaigns', desc: 'Marketing campaigns and discount settings.', icon: 'trend', get: () => arr('campaigns') },
  { key: 'ledger', label: 'Ledger entries', desc: 'Double-entry ledger journals and account lines.', icon: 'ledger', get: () => (Array.isArray(obj('ledger').journals) ? obj('ledger').journals.flatMap(j => (j.entries || []).map(e => ({ journalId: j.id, journalType: j.type, description: j.description, createdAt: j.createdAt, accountCode: e.accountCode, debit: e.debit, credit: e.credit, vendorId: e.vendorId || '' }))) : []) }
];
function renderReports() {
  const cards = DATASETS.map(d => { const rows = d.get(); return `<div class="report-card"><div class="report-top"><span class="kpi-icon">${icon(d.icon)}</span><div><h3>${esc(d.label)}</h3></div></div><div class="report-count">${num(rows.length)}</div><p>${esc(d.desc)}</p><div class="report-actions"><button class="btn ghost sm" onclick="exportDataset(${q(d.key)},'csv')" ${rows.length ? '' : 'disabled'}>${icon('download')} CSV</button><button class="btn ghost sm" onclick="exportDataset(${q(d.key)},'pdf')" ${rows.length ? '' : 'disabled'}>${icon('printer')} PDF</button><button class="btn ghost sm" onclick="setTab(${q(d.key === 'products' ? 'moderation' : d.key === 'vendors' ? 'vendors' : d.key === 'customers' ? 'customers' : d.key === 'orders' ? 'orders' : d.key === 'payments' ? 'payments' : d.key === 'audit' ? 'audit' : d.key === 'coupons' || d.key === 'campaigns' ? 'marketing' : 'finance')})">Open</button></div></div>`; }).join('');
  return pageHead('Reports & Exports', 'Download operational datasets and print an at-a-glance admin snapshot.', `<button class="btn ghost" onclick="window.print()">${icon('printer')} Print snapshot</button><button class="btn primary" onclick="refreshData()">${icon('refresh')} Refresh data</button>`) + partialErrors(Object.keys(ENDPOINTS)) +
    adminReportsCharts() +
    `<div class="report-grid" style="margin-bottom:18px">${cards}</div>
    <div class="panel"><div class="panel-head"><div><h2>Snapshot summary</h2><p>Generated ${state.lastUpdated ? esc(dateFmt(state.lastUpdated)) : '—'}</p></div></div><div class="panel-body"><div class="metric-strip" style="margin:0">${metric('Orders', num(arr('orders').length))}${metric('Captured', money(obj('recon').capturedTotal || 0))}${metric('Vendors', num(arr('vendors').length))}${metric('Products', num(arr('products').length))}</div></div></div>`;
}
function exportActionButtons(key) {
  return `<button class="btn ghost" onclick="exportDataset(${q(key)},'csv')">${icon('download')} Export CSV</button><button class="btn ghost" onclick="exportDataset(${q(key)},'pdf')">${icon('printer')} Export PDF</button>`;
}
function exportDataset(key, format = 'csv') {
  const d = DATASETS.find(x => x.key === key); if (!d) return toast('Unknown dataset', 'error');
  const rows = d.get(); const date = new Date().toISOString().slice(0, 10);
  if (format === 'pdf') exportRowsPdf('qvanto-' + key + '-' + date + '.pdf', rows, { title: 'Qvanto Admin — ' + d.label, subtitle: d.desc }, 'No records to export for ' + key);
  else exportRows('qvanto-' + key + '-' + date + '.csv', rows, 'No records to export for ' + key);
}
function exportRows(filename, rows, emptyMsg = 'No records to export') {
  if (!rows || !rows.length) return toast(emptyMsg, 'error');
  if (typeof QVExport === 'undefined' || !QVExport.downloadCSV) return toast('Export helper unavailable — refresh the page', 'error');
  QVExport.downloadCSV(filename, rows); toast('Downloaded ' + filename);
}
function exportRowsPdf(filename, rows, options = {}, emptyMsg = 'No records to export') {
  if (!rows || !rows.length) return toast(emptyMsg, 'error');
  if (typeof QVExport === 'undefined' || !QVExport.downloadPDF) return toast('Export helper unavailable — refresh the page', 'error');
  QVExport.downloadPDF(filename, rows, options); toast('Downloaded ' + filename);
}

/* ---------- Boot ---------- */
function init() {
  $('loginForm').addEventListener('submit', submitLogin);
  const onAdminRoute = () => { if (!$('appView').hidden) { parsePathTab(); renderSidebar(); renderTopbar(); renderContent(); } };
  window.addEventListener('popstate', onAdminRoute);
  window.addEventListener('hashchange', () => { if (migrateLegacyHash()) onAdminRoute(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeModal(); closeMobileNav(); } });
  migrateLegacyHash(); parsePathTab();
  if (state.token && state.user && isAdminRole(state.user.role)) {
    state.loading = true; showApp(); loadAllData(true, false);
  } else {
    state.token = ''; state.user = null; localStorage.removeItem(TOKEN_KEY); localStorage.removeItem(USER_KEY); localStorage.removeItem(REFRESH_KEY); showLogin();
  }
}
init();
