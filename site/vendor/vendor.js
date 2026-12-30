'use strict';
/* Qvanto Admin — separate control center at /admin */
const API = (window.QVANTO_API_BASE != null ? window.QVANTO_API_BASE : (location.protocol === 'https:' ? location.origin : 'http://localhost:8080')).replace(/\/$/, '');
const TOKEN_KEY = 'qv_vendor_token';
const REFRESH_KEY = TOKEN_KEY + '_refresh';
const USER_KEY = 'qv_vendor_user';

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
  truck: '<path d="M2 5h12v13H2zM14 9h4l4 5v4h-8"/><circle cx="6" cy="19" r="2"/><circle cx="18" cy="19" r="2"/>'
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
function setChartRange(days) { const n = Number(days); if ([7, 14, 30].includes(n)) { state.chartRange = n; if (state.tab === 'recovery') { loadVendorRecovery(n); return; } renderContent(); } }
function vendorChartRange() { return QV.rangeToggle(state.chartRange || 14, 'setChartRange'); }
function qvChartKpi(label, value, sub = '') { return `<div class="qv-chart-kpi"><small>${esc(label)}</small><b>${value}</b>${sub ? `<span>${esc(sub)}</span>` : ''}</div>`; }

function vendorSalesTrendPanel() {
  const days = state.chartRange || 14;
  const orders = vendorOrderRows();
  const valid = orders.filter(o => !/^(CANCELLED|REJECTED)$/i.test(String(o.status || '')));
  const grossSeries = QV.sumByDay(valid, o => o.createdAt, o => Number(o.subtotal) || 0, days);
  const payableSeries = QV.sumByDay(valid, o => o.createdAt, o => Number(o.payable) || 0, days);
  const commissionSeries = QV.sumByDay(valid, o => o.createdAt, o => Number(o.commission) || 0, days);
  const orderCount = QV.sumByDay(valid, o => o.createdAt, () => 1, days);
  const latest = QV.latestDayKey([orders]);
  const chart = QV.lineChart({
    labels: grossSeries.buckets.labels,
    series: [
      { name: 'Gross sales', values: grossSeries.values, color: QV.palette[0] },
      { name: 'Net payable', values: payableSeries.values, color: QV.colors.green },
      { name: 'Platform commission', values: commissionSeries.values, color: QV.colors.slate }
    ],
    height: 235,
    format: v => money(v),
    axisFormat: v => QV.compactInr(v),
    ariaLabel: 'Gross sales, net payable and platform commission for the last ' + days + ' days',
    emptyTitle: 'No vendor sales in the last ' + days + ' days',
    emptySub: latest ? 'Most recent vendor order: ' + latest + '. Try a wider date range.' : 'Sub-orders for your products will appear here once customers order.',
    note: 'Excludes cancelled and rejected sub-orders. Lines are independent indicators; commission is not subtracted from the gross line twice.'
  });
  return `<div class="panel qv-chart-panel" style="margin-bottom:18px"><div class="panel-head"><div><h2>Sales &amp; earnings trend</h2><p>Gross sales, net payable and commission · last ${days} days</p></div>${vendorChartRange()}</div><div class="panel-body"><div class="qv-chart-kpis">${qvChartKpi('Gross sales', money(grossSeries.total), orderCount.total + ' order' + (orderCount.total === 1 ? '' : 's'))}${qvChartKpi('Net payable', money(payableSeries.total), 'after commission')}${qvChartKpi('Commission', money(commissionSeries.total), 'platform share')}${qvChartKpi('Avg order', orderCount.total ? money(grossSeries.total / orderCount.total) : '—', 'vendor sub-order')}</div>${chart}</div></div>`;
}

function vendorStockHealthPanel() {
  const products = arr('products');
  const h = QV.stockHealth(products, { qty: p => p.stock, threshold: p => p.lowStockThreshold, value: p => p.price });
  const chart = QV.donut({
    items: [
      { label: 'Healthy', value: h.healthy, color: QV.colors.green },
      { label: 'Low stock', value: h.low, color: QV.colors.amber },
      { label: 'Out of stock', value: h.out, color: QV.colors.red }
    ],
    centerLabel: 'Products', centerValue: QV.compactNum(h.total), format: v => num(v),
    ariaLabel: 'Vendor product stock health', emptyTitle: 'No products yet', emptySub: 'Add products to see stock health.'
  });
  return `<div class="panel qv-chart-panel"><div class="panel-head"><div><h2>Stock health</h2><p>Catalogue products by stock status · ${num(products.length)} product${products.length === 1 ? '' : 's'}</p></div><button class="btn ghost sm" onclick="setTab('inventory')">Inventory</button></div><div class="panel-body"><div class="qv-chart-kpis">${qvChartKpi('Units in stock', num(h.units), 'catalogue stock')}${qvChartKpi('Stock value', money(h.stockValue), 'at selling price')}${qvChartKpi('Low / out', num(h.low) + ' / ' + num(h.out), 'needs attention')}</div>${products.length ? chart : QV.empty('No products yet', 'Add products to see stock health.')}</div></div>`;
}

function vendorProductStockPanel() {
  const products = arr('products');
  const h = QV.stockHealth(products, { qty: p => p.stock, threshold: p => p.lowStockThreshold });
  const sorted = [...products].sort((a, b) => (Number(a.stock) || 0) - (Number(b.stock) || 0)).slice(0, 8);
  const items = sorted.map(p => ({ label: p.name || p.id || 'Product', value: Math.max(0, Number(p.stock) || 0), color: QV.stockColor(p.stock, p.lowStockThreshold) }));
  const note = h.low || h.out ? `${num(h.low)} low-stock and ${num(h.out)} out-of-stock product${(h.low + h.out) === 1 ? '' : 's'} at or below threshold.` : 'No products are at or below their low-stock threshold.';
  return `<div class="panel qv-chart-panel"><div class="panel-head"><div><h2>Stock by product</h2><p>Catalogue stock units · lowest first</p></div><button class="btn ghost sm" onclick="setTab('products')">Products</button></div><div class="panel-body">${QV.hBars(items, { maxItems: 8, format: v => num(v) + ' units', tooltipFormat: v => num(v) + ' units in stock', emptyTitle: 'No products yet', emptySub: 'Product stock levels will appear once products are added.', note })}</div></div>`;
}

function vendorEarningsPanel() {
  const fin = obj('finance');
  const payable = Number(fin.payable) || 0, commission = Number(fin.commission) || 0, sellerDiscount = Number(fin.sellerDiscount) || 0;
  const netMerch = fin.netMerchandise != null ? Number(fin.netMerchandise) || 0 : payable + commission;
  const gross = Number(fin.gross) || 0;
  const rate = fin.effectiveCommissionPercent != null ? Number(fin.effectiveCommissionPercent) : (fin.effectiveCommissionRate != null ? Number(fin.effectiveCommissionRate) * 100 : (fin.commissionRate != null ? Number(fin.commissionRate) * 100 : 0));
  const chart = QV.donut({
    items: [
      { label: 'Net payable', value: payable, color: QV.colors.green },
      { label: 'Platform commission', value: commission, color: QV.colors.slate },
      { label: 'Seller promo discounts', value: sellerDiscount, color: QV.colors.amber }
    ],
    centerLabel: 'Net merch', centerValue: QV.compactInr(netMerch), format: v => money(v, true),
    ariaLabel: 'Earnings split: net payable, commission and seller discounts',
    emptyTitle: 'No earnings yet', emptySub: 'Payable, commission and seller-funded discounts will be split here once vendor sub-orders are recorded.'
  });
  return `<div class="panel qv-chart-panel"><div class="panel-head"><div><h2>Earnings split</h2><p>How recorded sub-order value divides between you and Qvanto</p></div><button class="btn ghost sm" onclick="setTab('finance')">Finance</button></div><div class="panel-body"><div class="qv-chart-kpis">${qvChartKpi('Gross sales', money(gross), 'recorded sub-orders')}${qvChartKpi('Net payable', money(payable), 'your share')}${qvChartKpi('Commission', money(commission), (rate ? rate.toFixed(2).replace(/\.00$/, '') : '0') + '% effective')}</div>${chart}</div></div>`;
}

function vendorReturnsPanel() {
  const returns = arr('returns'), payout = obj('payouts');
  const pending = returns.filter(r => !['CLOSED', 'REJECTED', 'REFUND_ISSUED', 'REPLACED'].includes(String(r.status || '').toUpperCase())).length;
  const refundApproved = returns.filter(r => ['REFUND_APPROVED', 'REFUND_ISSUED'].includes(String(r.status || '').toUpperCase())).length;
  const refundedPayable = Number(payout.refundedPayable) || 0;
  const counts = Object.entries(countBy(returns, r => String(r.status || 'REQUESTED').replace(/_/g, ' '))).map(([label, value]) => ({ label, value }));
  const chart = counts.length
    ? QV.donut({ items: counts, centerLabel: 'Returns', centerValue: QV.compactNum(returns.length), format: v => num(v), ariaLabel: 'Vendor returns by status', emptyTitle: 'No returns yet' })
    : QV.empty('No returns or refunds yet', 'Customer return requests and refunded payable will be charted here.');
  return `<div class="panel qv-chart-panel"><div class="panel-head"><div><h2>Returns &amp; refunds</h2><p>Return requests by status and refunded payable</p></div><button class="btn ghost sm" onclick="setTab('returns')">Returns</button></div><div class="panel-body"><div class="qv-chart-kpis">${qvChartKpi('Return requests', num(returns.length), pending + ' awaiting action')}${qvChartKpi('Refund approved / issued', num(refundApproved), 'return requests')}${qvChartKpi('Refunded payable', money(refundedPayable), 'deducted from payable')}</div>${chart}<p class="qv-chart-note">Refunded payable reflects payouts reserved against refunded vendor orders; it is deducted before available-for-payout.</p></div></div>`;
}

function vendorSalesByCategoryPanel() {
  const orders = vendorOrderRows().filter(o => !/^(CANCELLED|REJECTED)$/i.test(String(o.status || '')));
  const products = arr('products');
  const catById = new Map(products.map(p => [String(p.id), p.cat || 'Uncategorised']));
  const totals = new Map();
  for (const o of orders) for (const it of (o.items || [])) {
    const cat = it.cat || catById.get(String(it.productId)) || 'Uncategorised';
    totals.set(cat, (totals.get(cat) || 0) + (Number(it.lineTotal != null ? it.lineTotal : (Number(it.unitPrice) || 0) * (Number(it.qty) || 1)) || 0));
  }
  const grandTotal = [...totals.values()].reduce((a, b) => a + b, 0);
  const items = [...totals.entries()].map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value);
  return `<div class="panel qv-chart-panel"><div class="panel-head"><div><h2>Sales by category</h2><p>Order line value by product category</p></div></div><div class="panel-body">${QV.hBars(items, { maxItems: 8, format: v => QV.compactInr(v), tooltipFormat: v => money(v), showShare: true, total: grandTotal, emptyTitle: 'No category sales yet', emptySub: 'Order line items from your vendor sub-orders will be grouped by category here.', note: 'Excludes cancelled and rejected vendor sub-orders.' })}</div></div>`;
}

function vendorCategoryStockPanel() {
  const products = arr('products');
  const totals = new Map();
  for (const p of products) {
    const label = p.cat || 'Uncategorised';
    totals.set(label, (totals.get(label) || 0) + Math.max(0, Number(p.stock) || 0) * (Number(p.price) || 0));
  }
  const grandTotal = [...totals.values()].reduce((a, b) => a + b, 0);
  const items = [...totals.entries()].map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value);
  return `<div class="panel qv-chart-panel"><div class="panel-head"><div><h2>Stock value by category</h2><p>Catalogue stock × selling price · ${money(grandTotal)} total</p></div></div><div class="panel-body">${QV.hBars(items, { maxItems: 8, format: v => QV.compactInr(v), tooltipFormat: v => money(v), showShare: true, total: grandTotal, emptyTitle: 'No stock value yet', emptySub: 'Products with stock and a selling price will appear here.' })}</div></div>`;
}

function vendorFinanceCharts() {
  const fin = obj('finance'), payout = obj('payouts');
  const breakdown = Array.isArray(fin.breakdown) ? fin.breakdown : [];
  const led = Array.isArray(fin.ledgerEntries) ? fin.ledgerEntries : [];
  const flow = [
    { label: 'Gross sales', value: Number(fin.gross) || 0, color: QV.palette[0] },
    { label: 'Seller discounts', value: Number(fin.sellerDiscount) || 0, color: QV.colors.amber },
    { label: 'Net merchandise', value: Number(fin.netMerchandise) || 0, color: QV.colors.blue },
    { label: 'Platform commission', value: Number(fin.commission) || 0, color: QV.colors.slate },
    { label: 'Net payable', value: Number(fin.payable) || 0, color: QV.colors.green },
    { label: 'Captured payable', value: Number(fin.capturedPayable) || 0, color: QV.colors.purple },
    { label: 'Available for payout', value: Number(payout.availableForPayout) || 0, color: QV.colors.gold },
    { label: 'Refunded payable', value: Number(payout.refundedPayable) || 0, color: QV.colors.red }
  ].filter(x => x.value > 0);
  const flowChart = QV.hBars(flow, { maxItems: 9, format: v => QV.compactInr(v), tooltipFormat: v => money(v, true), emptyTitle: 'No finance activity yet', emptySub: 'Gross sales, commission, payable and payouts will appear here once orders are recorded.', note: 'Earnings indicators — separate balances, not additive totals.' });

  const days = state.chartRange || 14;
  const buckets = QV.trendBuckets(days);
  const inRange = new Set(buckets.keys);
  const maps = { payable: {}, commission: {}, discount: {} };
  for (const b of breakdown) {
    const key = QV.dayKey(b.date);
    if (!key || !inRange.has(key)) continue;
    maps.payable[key] = (maps.payable[key] || 0) + (Number(b.payable) || 0);
    maps.commission[key] = (maps.commission[key] || 0) + (Number(b.commission) || 0);
    maps.discount[key] = (maps.discount[key] || 0) + (Number(b.sellerDiscount) || 0);
  }
  const stacked = QV.stackedColumns({
    labels: buckets.labels,
    series: [
      { name: 'Net payable', values: buckets.keys.map(k => maps.payable[k] || 0), color: QV.colors.green },
      { name: 'Platform commission', values: buckets.keys.map(k => maps.commission[k] || 0), color: QV.colors.slate },
      { name: 'Seller discounts', values: buckets.keys.map(k => maps.discount[k] || 0), color: QV.colors.amber }
    ],
    height: 225,
    format: v => money(v),
    axisFormat: v => QV.compactInr(v),
    ariaLabel: 'Daily earnings composition for the last ' + days + ' days',
    emptyTitle: 'No settled sub-orders in the last ' + days + ' days',
    emptySub: 'Daily gross value split into payable, commission and seller discounts will appear here.',
    note: 'Stacked sub-order value per day: net payable + platform commission + seller-funded discount.'
  });

  const reqs = Array.isArray(payout.requests) ? payout.requests : [];
  const reqCounts = Object.entries(countBy(reqs, r => String(r.status || 'REQUESTED').replace(/_/g, ' '))).map(([label, value]) => ({ label, value, color: /PAID/i.test(label) ? QV.colors.green : /REJECTED/i.test(label) ? QV.colors.red : /APPROVED/i.test(label) ? QV.colors.blue : QV.colors.amber }));
  const payoutChart = reqs.length ? QV.hBars(reqCounts, { maxItems: 8, format: v => num(v), ariaLabel: 'Payout request status counts' }) : QV.empty('No payout requests yet', 'Captured payable becomes available for payout automatically once payments are captured.');
  const balances = {};
  for (const e of led) {
    const code = String(e.accountCode || e.accountId || 'Account');
    balances[code] = (balances[code] || 0) + (Number(e.credit) || 0) - (Number(e.debit) || 0);
  }
  const balItems = Object.entries(balances).map(([code, net]) => ({ label: code.replace(/_/g, ' ') + (net >= 0 ? ' · Cr' : ' · Dr'), value: Math.abs(net), color: net >= 0 ? QV.colors.green : QV.colors.red })).filter(x => x.value > 0.004).sort((a, b) => b.value - a.value).slice(0, 8);
  const ledgerChart = QV.hBars(balItems, { maxItems: 8, format: v => QV.compactInr(v), tooltipFormat: v => money(v, true), emptyTitle: 'No ledger entries yet', emptySub: 'Commission and payable postings appear when orders are captured.', note: 'Net credit minus debit by account. Cr = credit balance, Dr = debit balance.' });

  return `${vendorSalesTrendPanel()}
  <div class="grid-2 equal" style="margin-bottom:18px">
    <div class="panel qv-chart-panel"><div class="panel-head"><div><h2>Earnings flow</h2><p>From gross sales to available payout balance</p></div></div><div class="panel-body">${flowChart}</div></div>
    ${vendorEarningsPanel()}
  </div>
  <div class="panel qv-chart-panel" style="margin-bottom:18px"><div class="panel-head"><div><h2>Daily earnings composition</h2><p>Payable, commission and seller discounts per day · last ${days} days</p></div>${vendorChartRange()}</div><div class="panel-body">${stacked}</div></div>
  <div class="grid-2 equal" style="margin-bottom:18px">
    <div class="panel qv-chart-panel"><div class="panel-head"><div><h2>Payout pipeline</h2><p>Payout requests by status and available balance</p></div></div><div class="panel-body"><div class="qv-chart-kpis">${qvChartKpi('Available', money(payout.availableForPayout || 0), 'for payout')}${qvChartKpi('Captured payable', money(payout.capturedPayable || 0), 'paid orders')}${qvChartKpi('Reserved', money((Number(payout.settledReserved) || 0) + (Number(payout.payoutRequestsReserved) || 0)), 'settlements + requests')}</div>${payoutChart}</div></div>
    <div class="panel qv-chart-panel"><div class="panel-head"><div><h2>Ledger account balances</h2><p>Net credit minus debit for your vendor account</p></div></div><div class="panel-body">${ledgerChart}</div></div>
  </div>`;
}

function vendorWarehouseStockPanel() {
  const inv = arr('inventory');
  const h = QV.stockHealth(inv, { qty: i => (i.availableQty != null ? i.availableQty : i.onHandQty), threshold: i => i.lowStockThreshold });
  const onHand = inv.reduce((a, i) => a + (Number(i.onHandQty) || 0), 0);
  const available = inv.reduce((a, i) => a + (Number(i.availableQty != null ? i.availableQty : i.onHandQty) || 0), 0);
  const reserved = inv.reduce((a, i) => a + (Number(i.reservedQty) || 0), 0);
  const chart = QV.donut({
    items: [
      { label: 'Healthy', value: h.healthy, color: QV.colors.green },
      { label: 'Low stock', value: h.low, color: QV.colors.amber },
      { label: 'Out of stock', value: h.out, color: QV.colors.red }
    ],
    centerLabel: 'SKUs', centerValue: QV.compactNum(h.total), format: v => num(v),
    ariaLabel: 'Warehouse inventory stock health', emptyTitle: 'No inventory items yet', emptySub: 'Add stock to warehouses to see availability health.'
  });
  return `<div class="panel qv-chart-panel"><div class="panel-head"><div><h2>Warehouse stock health</h2><p>Inventory SKUs by available quantity · ${num(inv.length)} SKU${inv.length === 1 ? '' : 's'}</p></div><button class="btn ghost sm" onclick="openInventoryModal()">${icon('plus')} Add stock</button></div><div class="panel-body"><div class="qv-chart-kpis">${qvChartKpi('On hand', num(onHand), 'all warehouses')}${qvChartKpi('Available', num(available), 'sellable units')}${qvChartKpi('Reserved', num(reserved), 'held for orders')}${qvChartKpi('Low / out', num(h.low) + ' / ' + num(h.out), 'SKUs')}</div>${inv.length ? chart : QV.empty('No inventory items yet', 'Add stock to a warehouse to see availability health.')}</div></div>`;
}

function vendorReportsCharts() {
  return `${vendorSalesTrendPanel()}
  <div class="grid-2 equal" style="margin-bottom:18px">${vendorStockHealthPanel()}${vendorProductStockPanel()}</div>
  <div class="grid-2 equal" style="margin-bottom:18px">${vendorEarningsPanel()}${vendorReturnsPanel()}</div>
  <div class="grid-2 equal" style="margin-bottom:18px">${vendorCategoryStockPanel()}${vendorSalesByCategoryPanel()}</div>`;
}

/* ---------- Recovery analytics (vendor-scoped, read-only) ---------- */
async function loadVendorRecovery(range) {
  const n = [7, 14, 30].includes(Number(range)) ? Number(range) : 14;
  state.chartRange = n;
  const q = '?range=' + n;
  try {
    const [overview, carts, attribution] = await Promise.all([
      api('/api/vendor/recovery/overview' + q),
      api('/api/vendor/recovery/abandoned-carts' + q + '&page=1&pageSize=20'),
      api('/api/vendor/recovery/attribution' + q + '&page=1&pageSize=20')
    ]);
    state.data.recoveryOverview = overview; state.data.recoveryCarts = carts; state.data.recoveryAttribution = attribution;
    delete state.errors.recoveryOverview; delete state.errors.recoveryCarts; delete state.errors.recoveryAttribution;
  } catch (e) { state.errors.recoveryOverview = e.message || 'Could not load recovery analytics'; }
  renderContent();
}
async function fetchVendorRecoveryAll(path, range) {
  let page = 1, totalPages = 1; const rows = [];
  do {
    const res = await api(path + '?range=' + range + '&page=' + page + '&pageSize=100');
    if (Array.isArray(res.items)) rows.push(...res.items);
    totalPages = Math.max(1, Number(res.totalPages || 1));
    page++;
  } while (page <= totalPages && page <= 50);
  return rows;
}
const VENDOR_ATTR_COLUMNS = [
  { key: 'orderRef', label: 'Order' }, { key: 'attributionType', label: 'Touch' }, { key: 'realizedStatus', label: 'Status' },
  { key: 'attributedAt', label: 'Attributed' }, { key: 'orderTotalShare', label: 'Order share' }, { key: 'taxableShare', label: 'Taxable share' },
  { key: 'realizedRevenueShare', label: 'Realized share' }, { key: 'refundedShare', label: 'Refunded share' }, { key: 'reversalReason', label: 'Reversal' }
];
const VENDOR_CART_COLUMNS = [
  { key: 'cartRef', label: 'Cart' }, { key: 'abandonedAt', label: 'Abandoned' }, { key: 'items', label: 'Your items' },
  { key: 'vendorUnits', label: 'Units' }, { key: 'vendorValue', label: 'Your value' }
];
async function exportVendorRecoveryAttribution(format = 'csv') {
  const range = state.chartRange || 14;
  try {
    const rows = await fetchVendorRecoveryAll('/api/vendor/recovery/attribution', range);
    const flat = rows.map(r => ({ orderRef: r.orderRef, attributionType: r.attributionType, realizedStatus: r.realizedStatus, attributedAt: r.attributedAt, orderTotalShare: r.orderTotalShare, taxableShare: r.taxableShare, realizedRevenueShare: r.realizedRevenueShare, refundedShare: r.refundedShare, reversalReason: r.reversalReason || '' }));
    const date = new Date().toISOString().slice(0, 10);
    if (format === 'pdf') exportRowsPdf('qvanto-vendor-recovery-attribution-' + date + '.pdf', flat, { title: 'Vendor recovery attribution — last ' + range + ' days', subtitle: 'Qvanto Vendor Studio · your proportional share only · customer contact details are not included', columns: VENDOR_ATTR_COLUMNS }, 'No vendor attribution rows to export');
    else exportRows('qvanto-vendor-recovery-attribution-' + date + '.csv', flat, 'No vendor attribution rows to export');
  } catch (e) { toast(e.message || 'Could not export vendor attribution', 'error'); }
}
async function exportVendorRecoveryCarts(format = 'csv') {
  const range = state.chartRange || 14;
  try {
    const rows = await fetchVendorRecoveryAll('/api/vendor/recovery/abandoned-carts', range);
    const flat = rows.map(c => ({ cartRef: c.cartRef || '', abandonedAt: c.abandonedAt || '', items: (c.items || []).map(i => (i.name || i.productRef || 'Item') + ' x ' + (Number(i.qty) || 0)).join('; '), vendorUnits: c.vendorUnits || 0, vendorValue: c.vendorValue || 0 }));
    const date = new Date().toISOString().slice(0, 10);
    if (format === 'pdf') exportRowsPdf('qvanto-vendor-recovery-abandoned-carts-' + date + '.pdf', flat, { title: 'Abandoned carts containing your items — last ' + range + ' days', subtitle: 'Qvanto Vendor Studio · your items only · no customer contact details', columns: VENDOR_CART_COLUMNS }, 'No vendor abandoned carts to export');
    else exportRows('qvanto-vendor-recovery-abandoned-carts-' + date + '.csv', flat, 'No vendor abandoned carts to export');
  } catch (e) { toast(e.message || 'Could not export vendor abandoned carts', 'error'); }
}
function renderVendorRecovery() {
  const ov = obj('recoveryOverview'); const m = ov.metrics || {};
  const carts = obj('recoveryCarts'); const cartItems = Array.isArray(carts.items) ? carts.items : [];
  const attr = obj('recoveryAttribution'); const attrItems = Array.isArray(attr.items) ? attr.items : [];
  const days = Number(ov.rangeDays || state.chartRange || 14);
  const trend = Array.isArray(ov.trend) ? ov.trend : [];
  if (state.errors.recoveryOverview && !ov.metrics) return pageHead('Recovery', 'Vendor-scoped recovery analytics', '') + errorBox('Could not load recovery analytics', state.errors.recoveryOverview, "loadVendorRecovery(state.chartRange||14)");
  const chart = QV.lineChart({
    labels: trend.map(t => String(t.date || '').slice(5)),
    series: [
      { name: 'Abandoned cart value (your items)', values: trend.map(t => Number(t.abandonedCartValue) || 0), color: QV.colors.amber },
      { name: 'Attributed realized revenue (your share)', values: trend.map(t => Number(t.realizedRevenue) || 0), color: QV.colors.green }
    ],
    height: 230, format: v => money(v, true), axisFormat: v => QV.compactInr(v),
    ariaLabel: 'Vendor-scoped abandoned cart value and attributed realized revenue for the last ' + days + ' days',
    emptyTitle: 'No recovery activity in the last ' + days + ' days',
    emptySub: 'Abandoned carts containing your products and attributed orders will appear here.',
    note: 'Abandoned cart value counts only your own items in carts with no customer contact details. Realized revenue is your proportional share of attributed taxable value for captured/COD-delivered orders minus refunds.'
  });
  const byType = (ov.byType && typeof ov.byType === 'object') ? Object.values(ov.byType) : [];
  const typeDonut = QV.donut({
    items: byType.map(x => ({ label: String(x.key || '').replace(/_/g, ' '), value: Number(x.count) || 0 })),
    centerLabel: 'Attributed', centerValue: QV.compactNum(Number(m.attributedOrders) || 0), format: v => num(v),
    ariaLabel: 'Your attributed orders by recovery touch type', emptyTitle: 'No attributed orders yet', emptySub: 'Link clicks and exclusive coupons on your products will be attributed conservatively.'
  });
  const cartRows = cartItems.length ? cartItems.map(c => `<tr>
      <td class="mono">${esc(String(c.cartRef || '').slice(0, 8))}…</td>
      <td class="cell-sub">${esc(dateFmt(c.abandonedAt))}</td>
      <td>${(c.items || []).map(i => `${esc(i.name || i.productRef || 'Item')} × ${num(i.qty || 0)}`).join('<br>')}</td>
      <td class="num">${num(c.vendorUnits || 0)}</td>
      <td class="num">${money(c.vendorValue || 0, true)}</td>
    </tr>`).join('') : `<tr><td colspan="5">${emptyBox('No abandoned carts with your products', 'Carts containing your items that are abandoned in this range will appear here.', 'bag')}</td></tr>`;
  const attrRows = attrItems.length ? attrItems.map(r => `<tr>
      <td><div class="cell-main mono">${esc(r.orderRef || '—')}</div><div class="cell-sub">${esc(dateFmt(r.attributedAt))}</div></td>
      <td><span class="tag">${esc(String(r.attributionType || '').replace(/_/g, ' '))}</span></td>
      <td>${badge(r.realizedStatus || 'PLACED')}${r.reversalReason ? `<div class="cell-sub">${esc(r.reversalReason)}</div>` : ''}</td>
      <td class="num">${money(r.orderTotalShare || 0, true)}</td>
      <td class="num">${money(r.taxableShare || 0, true)}</td>
      <td class="num"><strong>${money(r.realizedRevenueShare || 0, true)}</strong></td>
      <td class="num">${money(r.refundedShare || 0, true)}</td>
    </tr>`).join('') : `<tr><td colspan="7">${emptyBox('No attributed orders for your products', 'Attributed orders are only those using a recovery coupon assigned on your items or placed after a tracked recovery link click within the window.', 'trend')}</td></tr>`;
  const sum = attr.summary || {};
  return pageHead('Recovery', 'Vendor-scoped recovery view. Only your own items and sub-orders are included; customer contact details are never shown.', `<button class="btn ghost" onclick="refreshData()">${icon('refresh')} Refresh</button>`) +
    `<div class="notice" style="margin-bottom:14px"><strong>Read-only vendor view:</strong> abandoned carts are summarized to your items only, and attribution shows your proportional share of order value. No customer email, phone or address is exposed here.</div>
    <div class="panel qv-chart-panel" style="margin-bottom:18px"><div class="panel-head"><div><h2>Recovery overview</h2><p>Your items in abandoned carts, attributed orders and realized revenue · last ${days} days</p></div>${vendorChartRange()}</div><div class="panel-body">
      <div class="qv-chart-kpis">${qvChartKpi('Abandoned carts', num(m.abandonedCarts || 0), money(m.abandonedCartValue || 0, true) + ' your items')}${qvChartKpi('Attributed orders', num(m.attributedOrders || 0), num(m.linkAttributions || 0) + ' link · ' + num(m.couponAttributions || 0) + ' coupon')}${qvChartKpi('Realized revenue (your share)', money(m.realizedRevenue || 0, true), 'taxable share − refunds')}${qvChartKpi('Reversed', num(m.reversedAttributions || 0), 'cancelled / fully refunded')}</div>
      ${chart}
    </div></div>
    <div class="grid-2 equal" style="margin-bottom:18px">
      <div class="panel qv-chart-panel"><div class="panel-head"><div><h2>Attribution mix</h2><p>Your attributed orders by touch type</p></div></div><div class="panel-body">${typeDonut}<div class="qv-chart-kpis" style="margin-top:12px">${qvChartKpi('Order share', money(m.attributedOrderTotalShare || 0, true), 'your proportional order value')}${qvChartKpi('Taxable share', money(m.attributedTaxableShare || 0, true), 'attribution base')}${qvChartKpi('Refunded share', money(m.refundedAmountShare || 0, true), 'reduces realized revenue')}${qvChartKpi('Payment-abandoned', num(m.paymentAbandonedOrders || 0), money(m.paymentAbandonedOrderValue || 0, true) + ' share')}</div></div></div>
      <div class="panel"><div class="panel-head"><div><h2>Rules</h2><p>How vendor recovery figures are calculated</p></div></div><div class="panel-body"><dl class="kv"><dt>Scope</dt><dd>Only products / sub-orders belonging to your store</dd><dt>Attribution</dt><dd>Existing recovery coupon or link click within ${esc((attr.rules || {}).attributionWindowDays || 7)} days before order</dd><dt>Vendor share</dt><dd>Proportional to your sub-order merchandise value in the attributed order</dd><dt>Realized revenue</dt><dd>Captured / COD-delivered taxable value share minus refunds; reversals excluded</dd></dl><p class="qv-chart-note">Reported separately: discounts, GST and shipping are never added to realized revenue.</p></div></div>
    </div>
    <div class="panel" style="margin-bottom:18px"><div class="panel-head"><div><h2>Abandoned carts containing your items</h2><p>Summarized to your items only · ${num(carts.total || 0)} cart${Number(carts.total) === 1 ? '' : 's'}</p></div><div class="table-actions"><button class="btn ghost sm" onclick="exportVendorRecoveryCarts('csv')">${icon('download')} Export CSV</button><button class="btn ghost sm" onclick="exportVendorRecoveryCarts('pdf')">${icon('printer')} Export PDF</button></div></div>
      <div class="table-wrap"><table class="data"><thead><tr><th>Cart</th><th>Abandoned</th><th>Your items</th><th>Units</th><th>Your value</th></tr></thead><tbody>${cartRows}</tbody></table></div>
    </div>
    <div class="panel"><div class="panel-head"><div><h2>Attributed orders (your share)</h2><p>${num(attr.total || 0)} attributed order${Number(attr.total) === 1 ? '' : 's'} · ${money(sum.realizedRevenueShare || 0, true)} realized</p></div><button class="btn ghost sm" onclick="exportVendorRecoveryAttribution('csv')">${icon('download')} Export CSV</button><button class="btn ghost sm" onclick="exportVendorRecoveryAttribution('pdf')">${icon('printer')} Export PDF</button></div>
      <div class="table-wrap"><table class="data"><thead><tr><th>Order / attributed</th><th>Touch</th><th>Status</th><th>Order share</th><th>Taxable share</th><th>Realized share</th><th>Refunded share</th></tr></thead><tbody>${attrRows}</tbody></table></div>
    </div>`;
}

const NAV_GROUPS = [
  { label: 'Workspace', items: [{ id: 'overview', label: 'Overview', icon: 'grid' }, { id: 'reports', label: 'Reports & Exports', icon: 'file' }] },
  { label: 'Catalogue', items: [{ id: 'products', label: 'Products', icon: 'box' }, { id: 'inventory', label: 'Inventory', icon: 'ledger' }, { id: 'reviews', label: 'Reviews', icon: 'users' }, { id: 'promotions', label: 'Promotions', icon: 'tag' }] },
  { label: 'Sales', items: [{ id: 'orders', label: 'Orders', icon: 'bag' }, { id: 'shipping', label: 'Shipping', icon: 'truck' }, { id: 'returns', label: 'Returns', icon: 'refresh' }] },
  { label: 'Money', items: [{ id: 'finance', label: 'Finance', icon: 'wallet' }] },
  { label: 'Growth', items: [{ id: 'recovery', label: 'Recovery', icon: 'trend' }, { id: 'programs', label: 'Growth Programs', icon: 'trend' }] },
  { label: 'Settings', items: [{ id: 'store', label: 'Store Settings', icon: 'store' }, { id: 'staff', label: 'Staff', icon: 'shield' }] }
];
const TAB_META = {
  overview: ['Overview', 'Your store performance at a glance'],
  reports: ['Reports & Exports', 'Store datasets and printable snapshots'],
  products: ['Products', 'Manage your marketplace catalogue'],
  inventory: ['Inventory', 'Warehouses, stock levels and movements'],
  reviews: ['Reviews', 'Customer feedback and seller replies'],
  promotions: ['Promotions', 'Vendor offers and promotional codes'],
  orders: ['Orders', 'Vendor sub-orders and fulfilment status'],
  shipping: ['Shipping', 'Shipment creation and delivery updates'],
  returns: ['Returns', 'Review and resolve customer returns'],
  finance: ['Finance', 'Earnings, commission and settlement breakdown'],
  store: ['Store Settings', 'Store profile and branding details'],
  staff: ['Staff', 'Team accounts for your vendor workspace'],
  programs: ['Growth Programs', 'B2B quotes, auctions, ads and dropship'],
  recovery: ['Recovery', 'Vendor-scoped recovery analytics (read-only)']
};
const ENDPOINTS = {
  products: '/api/vendor/products', inventory: '/api/vendor/inventory', warehouses: '/api/vendor/warehouses',
  movements: '/api/vendor/inventory/movements', alerts: '/api/vendor/inventory/alerts',
  orders: '/api/vendor/orders', shipments: '/api/vendor/shipments', returns: '/api/vendor/returns',
  reviews: '/api/vendor/reviews', finance: '/api/vendor/finance', store: '/api/vendor/store', catalog: '/api/catalog',
  staff: '/api/vendor/staff', promotions: '/api/vendor/promotions',
  questions: '/api/vendor/questions', performance: '/api/vendor/performance', kyc: '/api/vendor/kyc',
  b2bPrograms: '/api/vendor/programs/b2b', auctionsPrograms: '/api/vendor/programs/auctions', dropshipPrograms: '/api/vendor/programs/dropship', adsCampaigns: '/api/ads/campaigns',
  mfaStatus: '/api/auth/mfa/status', sessions: '/api/auth/sessions', payouts: '/api/vendor/payouts', cycleCounts: '/api/inventory/cycle-counts',
  recoveryOverview: '/api/vendor/recovery/overview?range=14',
  recoveryCarts: '/api/vendor/recovery/abandoned-carts?range=14&page=1&pageSize=20',
  recoveryAttribution: '/api/vendor/recovery/attribution?range=14&page=1&pageSize=20'
};
const CATEGORY_IMAGES = { Electronics:'/assets/img/categories/electronics.webp', Fashion:'/assets/img/categories/fashion.webp', Beauty:'/assets/img/categories/beauty.webp', 'Home & Living':'/assets/img/categories/home-living.webp', Furniture:'/assets/img/categories/furniture.webp', Groceries:'/assets/img/categories/groceries.webp', Sports:'/assets/img/categories/sports.webp', 'Toys & Baby':'/assets/img/categories/toys-baby.webp', 'Books & Stationery':'/assets/img/categories/books-stationery.webp', Jewellery:'/assets/img/categories/jewellery.webp', Appliances:'/assets/img/categories/appliances.webp', 'Health & Wellness':'/assets/img/categories/health-wellness.webp', Automotive:'/assets/img/categories/automotive.webp' };
const state = {
  token: localStorage.getItem(TOKEN_KEY) || '',
  user: (() => { try { return JSON.parse(localStorage.getItem(USER_KEY) || 'null'); } catch (e) { return null; } })(),
  tab: 'overview', data: {}, errors: {}, loading: false, refreshing: false, lastUpdated: null, chartRange: 14,
  filters: {
    products: { q: '', cat: 'All', status: 'All', page: 1 },
    inventory: { q: '', warehouse: 'All', page: 1 },
    orders: { q: '', status: 'All', page: 1 },
    shipping: { q: '', status: 'All' },
    returns: { status: 'All' },
    reviews: { q: '', rating: 'All' },
    promotions: { q: '' },
    staff: { q: '' }
  }
};
const isVendorRole = role => ['vendor', 'admin', 'super_admin'].includes(String(role || '').toLowerCase());
function categoryImage(cat) { return CATEGORY_IMAGES[cat] || '/assets/img/categories/home-living.webp'; }
function vendorBannerStyle(store) { const raw = (store && store.bannerImage) || categoryImage(store && store.category) || '/assets/img/hero/promo-banner.webp'; const src = /^(https?:\/\/|\/)/i.test(raw) ? raw : '/' + raw; return `background-image:linear-gradient(90deg,rgba(7,14,23,.9) 0%,rgba(7,14,23,.55) 55%,rgba(7,14,23,.22) 100%),url('${String(src).replace(/[()'\\]/g, c => encodeURIComponent(c))}');background-size:cover;background-position:center`; }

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


/* ---------- Vendor API & auth ---------- */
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
  const raw = data && typeof data === 'object' ? (data.error || data.message) : data;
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
  document.title = 'Sign in · Qvanto Vendor Studio'; closeModal();
  const email = $('vendorEmail'); if (email) setTimeout(() => email.focus(), 60);
}
function showApp() {
  $('loginView').hidden = true; $('appView').hidden = false; document.title = (TAB_META[state.tab]?.[0] || 'Overview') + ' · Qvanto Vendor Studio';
  renderSidebar(); renderTopbar(); renderContent();
}
function vendorPathFor(tab) { return (!tab || tab === 'overview') ? '/vendor/' : '/vendor/' + tab; }
function migrateLegacyHash() { const raw = (location.hash || '').replace(/^#\/?/, ''); if (!raw) return false; const qi = raw.indexOf('?'); const tab = decodeURIComponent(qi >= 0 ? raw.slice(0, qi) : raw); if (!TAB_META[tab]) return false; history.replaceState(null, '', vendorPathFor(tab) + (qi >= 0 ? raw.slice(qi) : '')); return true; }
function parsePathTab() { const parts = (location.pathname || '/').replace(/^\/+|\/+$/g, '').split('/').filter(Boolean); const seg = parts[1] ? decodeURIComponent(parts[1]) : ''; if (TAB_META[seg]) state.tab = seg; else if (!TAB_META[state.tab]) state.tab = 'overview'; if (seg && !TAB_META[seg]) history.replaceState(null, '', vendorPathFor(state.tab)); return state.tab; }
function parseHashTab() { return parsePathTab(); }
async function submitLogin(e) {
  e.preventDefault();
  const email = $('vendorEmail').value.trim(), password = $('vendorPassword').value; const btn = $('loginBtn'); const errEl = $('loginError');
  errEl.textContent = ''; errEl.setAttribute('role', 'alert'); const emEl = $('vendorEmail'), pwEl = $('vendorPassword'); [emEl, pwEl].forEach(i => i && i.removeAttribute('aria-invalid'));
  if (!email || !password) { errEl.textContent = 'Enter your email and password.'; const bad = !email ? emEl : pwEl; if (bad) { bad.setAttribute('aria-invalid', 'true'); bad.focus(); } return; }
  btn.disabled = true; btn.textContent = 'Signing in…';
  try {
    const d = await api('/api/auth/login', { method: 'POST', body: { email, password }, noAuthRedirect: true });
    if (!d || !d.token || !d.user) throw new Error('Unexpected login response');
    if (!isVendorRole(d.user.role)) { await api('/api/auth/logout', { method: 'POST', headers: { Authorization: 'Bearer ' + d.token } }).catch(() => {}); throw new Error('Vendor workspace access required. Use a vendor account.'); }
    if (!d.user.vendorId && !['admin', 'super_admin'].includes(String(d.user.role).toLowerCase())) throw new Error('This account is not linked to a vendor store.');
    state.token = d.token; state.user = d.user; localStorage.setItem(TOKEN_KEY, d.token); localStorage.setItem(USER_KEY, JSON.stringify(d.user)); localStorage.removeItem(REFRESH_KEY);
    $('vendorPassword').value = ''; parsePathTab(); state.loading = true; showApp(); await loadAllData(true, false);
  } catch (err) { errEl.textContent = err.message || 'Sign in failed.'; errEl.setAttribute('role', 'alert'); const pwEl = $('vendorPassword'); if (pwEl) { pwEl.setAttribute('aria-invalid', 'true'); pwEl.focus(); } }
  finally { btn.disabled = false; btn.textContent = 'Sign in to Vendor Studio'; }
}
async function logout() {
  try { await api('/api/auth/logout', { method: 'POST', body: { refreshToken: localStorage.getItem(REFRESH_KEY) || '' }, noAuthRedirect: true }); } catch (e) {}
  state.token = ''; state.user = null; state.data = {}; state.errors = {}; state.loading = false;
  localStorage.removeItem(TOKEN_KEY); localStorage.removeItem(USER_KEY); closeMobileNav(); showLogin('You have been signed out safely.');
}
async function loadAllData(initial = false, notify = true) {
  if (initial) { state.loading = true; state.errors = {}; renderContent(); }
  else { state.refreshing = true; renderTopbar(); }
  const results = await Promise.all(Object.entries(ENDPOINTS).map(async ([key, path]) => { try { return [key, true, await api(path)]; } catch (e) { return [key, false, e.message || 'Failed']; } }));
  if (!state.token) return;
  state.errors = {};
  for (const [key, ok, val] of results) { if (ok) state.data[key] = val; else state.errors[key] = val; }
  state.loading = false; state.refreshing = false; state.lastUpdated = new Date();
  renderSidebar(); renderTopbar(); renderContent();
  if (notify && !initial) toast('Workspace data refreshed');
}
async function refreshAfterMutation(message) { if (message) toast(message); await loadAllData(false, false); }
function refreshData() { loadAllData(false, true); }

function vendorOrderRows() {
  const rows = [];
  for (const o of arr('orders')) {
    for (const so of (o.subOrders || [])) {
      rows.push({
        orderId: o.id, subOrderId: so.id, customer: o.customer || '', createdAt: o.createdAt || o.date || '',
        paymentStatus: o.paymentStatus || 'PENDING', paymentMethod: o.paymentMethod || '',
        status: so.status || 'PENDING_ACCEPTANCE', subtotal: Number(so.subtotal || 0), sellerDiscount: Number(so.sellerDiscount || 0), netMerchandise: Number(so.netMerchandise || so.subtotal || 0), commission: Number(so.commissionAmount || 0), commissionRate: so.commissionRate != null ? Number(so.commissionRate) : null,
        payable: Number(so.vendorPayableAmount || 0), items: so.items || [], statusHistory: so.statusHistory || []
      });
    }
  }
  return rows.reverse();
}
function lowStockItems() { return arr('inventory').filter(i => Number(i.availableQty ?? i.onHandQty ?? 0) <= Number(i.lowStockThreshold ?? 5)); }
function avgRating() { const ps = arr('products').filter(p => Number(p.rating)); if (!ps.length) return 0; return Math.round(ps.reduce((a, p) => a + Number(p.rating), 0) / ps.length * 10) / 10; }

/* ---------- Shell ---------- */
function closeMobileNav() { $('appView').classList.remove('sidebar-open'); }
function openMobileNav() { $('appView').classList.add('sidebar-open'); }
function setTab(tab) {
  if (!TAB_META[tab]) return; state.tab = tab; const vendorTarget = vendorPathFor(tab); if (location.pathname !== vendorTarget) history.pushState(null, '', vendorTarget);
  closeMobileNav(); closeModal(); document.title = TAB_META[tab][0] + ' · Qvanto Vendor Studio'; renderSidebar(); renderTopbar(); renderContent(); window.scrollTo(0, 0);
  if (tab === 'recovery') loadVendorRecovery(state.chartRange || 14);
}
function renderSidebar() {
  const low = lowStockItems().length; const openOrders = vendorOrderRows().filter(o => ['PENDING_ACCEPTANCE', 'ACCEPTED', 'PACKED', 'DISPATCHED'].includes(o.status)).length;
  const pendingReturns = arr('returns').filter(r => !['CLOSED', 'REJECTED', 'REFUND_ISSUED', 'REPLACED'].includes(String(r.status || '').toUpperCase())).length;
  const counts = { products: arr('products').length, orders: openOrders || '', returns: pendingReturns || '', inventory: low || '' };
  const user = state.user || { name: 'Vendor', role: 'vendor' };
  $('sidebar').innerHTML = `<div class="sidebar-head"><button class="sidebar-logo" onclick="setTab('overview')">QVANTO<span>.</span></button><span class="sidebar-tag">Vendor</span></div>
    <div class="sidebar-nav">${NAV_GROUPS.map(g => `<div class="nav-group"><div class="nav-label">${esc(g.label)}</div>${g.items.map(it => { const c = counts[it.id]; return `<button class="nav-item ${state.tab === it.id ? 'active' : ''}" onclick="setTab(${q(it.id)})" ${state.tab === it.id ? 'aria-current="page"' : ''}>${icon(it.icon)}<span>${esc(it.label)}</span>${c !== '' && c !== undefined && c !== null && Number(c) > 0 ? `<span class="nav-count">${num(c)}</span>` : ''}</button>`; }).join('')}</div>`).join('')}</div>
    <div class="sidebar-foot"><div class="operator"><span class="operator-avatar">${esc(initials(user.name))}</span><div style="min-width:0"><div class="operator-name">${esc(user.name || 'Vendor')}</div><div class="operator-role">${esc(user.staffRole || 'Vendor team')}</div></div></div><button class="sidebar-logout" onclick="logout()">${icon('logout')} Sign out</button></div>`;
}
function renderTopbar() {
  const meta = TAB_META[state.tab] || TAB_META.overview; const user = state.user || { name: 'Vendor' };
  $('topbar').innerHTML = `<button class="menu-toggle" onclick="openMobileNav()" aria-label="Open navigation">${icon('menu')}</button>
    <div class="breadcrumb"><span>Vendor</span>${icon('chevron')}<strong>${esc(meta[0])}</strong></div><div class="topbar-spacer"></div>
    <div class="topbar-actions"><button class="btn ghost sm theme-toggle" data-theme-toggle onclick="toggleTheme()" aria-label="Toggle dark mode">${icon('moon')} <span class="theme-label">Dark</span></button><span class="updated-at">${state.lastUpdated ? timeFmt(state.lastUpdated) : 'Loading…'}</span>
    <button class="btn ghost sm ${state.refreshing ? 'spinning' : ''}" onclick="refreshData()" aria-label="Refresh workspace" ${state.refreshing ? 'disabled' : ''}>${icon('refresh')} <span>Refresh</span></button>
    <a class="btn ghost sm" href="/" target="_blank" rel="noopener" aria-label="Open storefront">${icon('external')} <span>Storefront</span></a>
    <div class="user-chip"><span class="operator-avatar">${esc(initials(user.name))}</span><span class="user-chip-name">${esc(user.name || 'Vendor')}</span></div></div>`;
}
function skeletonContent() {
  return `<div class="page-head"><div><div class="skeleton line" style="width:220px;height:30px"></div><div class="skeleton line" style="width:320px"></div></div></div><div class="kpi-grid">${Array(4).fill('<div class="skeleton kpi"></div>').join('')}</div><div class="grid-2"><div class="skeleton panel"></div><div class="skeleton panel"></div></div>`;
}
function renderContent() {
  if (state.loading && !state.data.products) { $('content').innerHTML = skeletonContent(); return; }
  const map = { overview: renderOverview, reports: renderReports, products: renderProducts, inventory: renderInventory, reviews: renderReviews, promotions: renderPromotions, orders: renderOrders, shipping: renderShipping, returns: renderReturns, finance: renderFinance, store: renderStore, staff: renderStaff, programs: renderPrograms, recovery: renderVendorRecovery };
  const el = $('content'); el.innerHTML = (map[state.tab] || renderOverview)(); el.classList.remove('page-enter'); if (el.offsetWidth) el.classList.add('page-enter');
}
function productThumb(p) { const raw = (Array.isArray(p.images) && p.images[0]) || p.image || ''; const img = String(raw); if (img && /^(https?:\/\/|\/|assets\/)/i.test(img)) { const src = /^(https?:\/\/|\/)/i.test(img) ? img : '/' + img; return `<span class="product-thumb" style="background-image:url('${src.replace(/"/g, '%22')}');background-size:cover;background-position:center" role="img" aria-label="${esc(p.name || 'Product')}"></span>`; } const fb = categoryImage(p.cat); return `<span class="product-thumb" style="background-image:url('${fb}');background-size:cover;background-position:center" role="img" aria-label="${esc(p.name || 'Product')}"></span>`; }

/* ---------- Overview ---------- */
function renderOverview() {
  const store = obj('store'); const fin = obj('finance'); const products = arr('products'), inventory = arr('inventory'), orders = vendorOrderRows(), reviews = arr('reviews'), returns = arr('returns');
  const gross = fin.gross != null ? fin.gross : orders.reduce((a, o) => a + o.subtotal, 0);
  const payable = fin.payable != null ? fin.payable : orders.reduce((a, o) => a + (o.payable || o.subtotal * 0.9), 0);
  const openOrders = orders.filter(o => ['PENDING_ACCEPTANCE', 'ACCEPTED', 'PACKED', 'DISPATCHED'].includes(o.status));
  const pendingApprove = products.filter(p => String(p.status || '').toUpperCase() === 'PENDING_APPROVAL').length;
  const low = lowStockItems();
  const pendingReturns = returns.filter(r => !['CLOSED', 'REJECTED', 'REFUND_ISSUED', 'REPLACED'].includes(String(r.status || '').toUpperCase()));
  const statusCounts = Object.entries(countBy(orders, o => o.status || 'Unknown')).map(([label, value]) => ({ label: label.replace(/_/g, ' '), value })).sort((a, b) => b.value - a.value);
  const catMix = Object.entries(countBy(products, p => p.cat || 'General')).map(([label, value]) => ({ label, value }));
  const storeName = store.name || 'Your Store'; const initialsStore = initials(storeName);
  return pageHead('Overview', `Welcome back, ${esc(firstName(state.user?.name))}. Here is how your store is performing.`, `<button class="btn primary" onclick="setTab('products')">${icon('plus')} Manage products</button>`) + partialErrors(['products', 'orders', 'inventory', 'finance', 'reviews', 'store', 'returns', 'payouts']) +
    `<div class="vendor-banner has-image" style="${vendorBannerStyle(store)}"><div class="store-row"><div class="store-avatar">${esc(initialsStore)}</div><div style="min-width:0"><h2>${esc(storeName)} <span style="color:#9ad8b3">✓</span></h2><div class="meta"><span>${esc(store.category || 'Marketplace vendor')}</span><span>★ ${esc(store.rating ?? '—')}</span><span>Vendor ID ${esc(store.id || state.user?.vendorId || '—')}</span><span>${store.verified ? 'Verified partner' : 'Verification in progress'}</span></div></div><div style="margin-left:auto"><a class="btn gold sm" href="/vendorStore/${esc(store.id || state.user?.vendorId || 'v1')}" target="_blank" rel="noopener">${icon('external')} Open storefront</a></div></div></div>
    <div class="kpi-grid">
      ${kpi({ label: 'Gross sales', value: money(gross), foot: `${fin.orderCount ?? orders.length} vendor order${(fin.orderCount ?? orders.length) === 1 ? '' : 's'}`, iconName: 'trend', tone: 'green' })}
      ${kpi({ label: 'Net payable', value: money(payable), foot: `${money(fin.commission != null ? fin.commission : gross - payable)} platform commission`, iconName: 'wallet', tone: '' })}
      ${kpi({ label: 'Orders', value: num(orders.length), foot: `<b>${openOrders.length}</b> open · ${orders.filter(o => o.status === 'DELIVERED').length} delivered`, iconName: 'bag', tone: 'blue' })}
      ${kpi({ label: 'Products', value: num(products.length), foot: `<b>${pendingApprove}</b> awaiting approval · avg ★ ${avgRating() || '—'}`, iconName: 'box', tone: 'amber' })}
    </div>
    ${vendorSalesTrendPanel()}
    <div class="panel" style="margin-bottom:18px"><div class="panel-head"><div><h2>Store health</h2><p>Live operational indicators</p></div></div><div class="panel-body"><div class="metric-strip" style="margin:0">${metric('Inventory SKUs', num(inventory.length))}${metric('Low-stock items', num(low.length))}${metric('Customer reviews', num(reviews.length))}${metric('Returns awaiting action', num(pendingReturns.length))}</div></div></div>
    <div class="panel" style="margin-bottom:18px"><div class="panel-head"><div><h2>Performance scorecard</h2><p>Fulfilment reliability and return rate</p></div><span class="cell-sub">Vendor ${esc(obj('performance').vendorId || state.user?.vendorId || '')}</span></div><div class="panel-body"><div class="metric-strip" style="margin:0">${metric('Orders', num(obj('performance').totalOrders || 0))}${metric('Delivered', num(obj('performance').delivered || 0))}${metric('On-time / non-cancel rate', (obj('performance').onTimeRatePercent != null ? obj('performance').onTimeRatePercent : 100) + '%')}${metric('Cancellation rate', (obj('performance').cancelRatePercent || 0) + '%')}${metric('Return rate', (obj('performance').returnRatePercent || 0) + '%')}${metric('Avg fulfilment', (obj('performance').avgFulfilmentHours || 0) + ' h')}</div></div></div>
    <div class="grid-2 equal" style="margin-bottom:18px">${vendorStockHealthPanel()}${vendorProductStockPanel()}</div>
    <div class="grid-2 equal" style="margin-bottom:18px">${vendorEarningsPanel()}${vendorReturnsPanel()}</div>
    <div class="grid-2" style="margin-bottom:18px">
      <div class="panel"><div class="panel-head"><div><h2>Fulfilment pipeline</h2><p>Your sub-orders by current status</p></div><button class="btn ghost sm" onclick="setTab('orders')">View orders</button></div><div class="panel-body">${barList(statusCounts)}</div></div>
      <div class="panel"><div class="panel-head"><div><h2>Catalogue mix</h2><p>Products by category</p></div><button class="btn ghost sm" onclick="setTab('products')">Products</button></div><div class="panel-body">${catMix.length ? donutChart(catMix, 'Products') : emptyBox('No products yet', 'Add your first product to start selling.', 'box')}</div></div>
    </div>
    <div class="grid-2">
      <div class="panel"><div class="panel-head"><div><h2>Recent orders</h2><p>Latest vendor sub-orders</p></div><button class="btn ghost sm" onclick="setTab('orders')">View all</button></div><div class="panel-body flush"><div class="table-wrap"><table class="data compact"><thead><tr><th>Order</th><th>Customer</th><th>Total</th><th>Status</th></tr></thead><tbody>${orders.slice(0, 5).map(o => `<tr><td><div class="cell-main mono">${esc(o.subOrderId)}</div><div class="cell-sub">${esc(dateFmt(o.createdAt))}</div></td><td><span class="compact-email" title="${esc(o.customer || '—')}">${esc(o.customer || '—')}</span></td><td class="num">${money(o.subtotal)}</td><td>${badge(o.status)}</td></tr>`).join('') || '<tr><td colspan="4">' + emptyBox('No orders yet', 'Orders containing your products will appear here.', 'bag') + '</td></tr>'}</tbody></table></div></div></div>
      <div class="stack">
        <div class="panel"><div class="panel-head"><div><h2>Needs attention</h2><p>Keep your store running smoothly</p></div></div><div class="panel-body"><div class="attention-list">
          <button class="attention-item" onclick="setTab('orders')"><span class="attention-icon">${icon('bag')}</span><span class="attention-body"><span class="attention-title" style="display:block">${openOrders.length} open order${openOrders.length === 1 ? '' : 's'}</span><span class="attention-desc">Accept, pack and dispatch your sub-orders</span></span>${icon('chevron', 'chevron')}</button>
          <button class="attention-item" onclick="setTab('inventory')"><span class="attention-icon ${low.length ? 'danger' : 'success'}">${icon('alert')}</span><span class="attention-body"><span class="attention-title" style="display:block">${low.length} low-stock item${low.length === 1 ? '' : 's'}</span><span class="attention-desc">Restock before you run out</span></span>${icon('chevron', 'chevron')}</button>
          <button class="attention-item" onclick="setTab('returns')"><span class="attention-icon info">${icon('refresh')}</span><span class="attention-body"><span class="attention-title" style="display:block">${pendingReturns.length} return${pendingReturns.length === 1 ? '' : 's'} awaiting action</span><span class="attention-desc">Review reasons and approve or reject</span></span>${icon('chevron', 'chevron')}</button>
        </div></div></div>
        <div class="panel"><div class="panel-head"><div><h2>Latest reviews</h2><p>What customers are saying</p></div><button class="btn ghost sm" onclick="setTab('reviews')">All reviews</button></div><div class="panel-body">${reviews.slice(-3).reverse().map(r => `<div style="padding:9px 0;border-bottom:1px solid var(--line-2)"><div style="display:flex;justify-content:space-between;gap:8px;font-size:12px;font-weight:600"><span>${esc(r.productName || 'Product')}</span><span class="review-stars">${'★'.repeat(Math.max(0, Math.min(5, Math.round(Number(r.rating) || 0))))}${'☆'.repeat(Math.max(0, 5 - Math.round(Number(r.rating) || 0)))}</span></div><div class="cell-sub">${esc(r.comment || '')}</div></div>`).join('') || '<p class="muted" style="font-size:12px">No reviews yet.</p>'}</div></div>
      </div>
    </div>`;
}

/* ---------- Products ---------- */
function renderProducts() {
  const products = arr('products'); const f = state.filters.products; const cats = ['All', ...uniqueBy(products, p => p.cat || 'General')]; const statuses = ['All', ...uniqueBy(products, p => p.status || 'active')];
  const filtered = products.filter(p => (f.cat === 'All' || (p.cat || 'General') === f.cat) && (f.status === 'All' || String(p.status || 'active') === f.status) && matches(p, ['name', 'id', 'sku', 'brand', 'cat', 'subcat', 'section', 'status'], f.q));
  const pg = slicePage(filtered, 'products', 8);
  const pending = products.filter(p => String(p.status || '').toUpperCase() === 'PENDING_APPROVAL').length;
  const active = products.filter(p => ['active', 'APPROVED'].includes(String(p.status || '').toLowerCase()) || ['active', 'APPROVED'].includes(String(p.status || ''))).length;
  return pageHead('Products', 'Create and manage the products your store offers on Qvanto.', `<button class="btn ghost" onclick="openVendorImportModal()">${icon('download')} Import CSV</button>${exportActionButtons('products')}<button class="btn primary" onclick="openProductModal()">${icon('plus')} Add product</button>`) + partialErrors(['products']) +
    `<div class="metric-strip">${metric('Total products', num(products.length))}${metric('Active', num(active))}${metric('Pending approval', num(pending))}${metric('Categories', num(uniqueBy(products, p => p.cat).length))}</div>
    <div class="panel"><div class="panel-head"><div class="toolbar" style="margin:0;flex:1"><div class="search-wrap">${icon('search')}<input class="input" placeholder="Search name, SKU, brand, category, subcategory\u2026" aria-label="Search products" value="${esc(f.q)}" oninput="setFilterValue('products','q',this.value)" onkeydown="if(event.key==='Enter')applyFilter('products')"></div><select class="input" aria-label="Filter by category" onchange="setFilterValue('products','cat',this.value);applyFilter('products')">${cats.map(c => `<option value="${esc(c)}" ${f.cat === c ? 'selected' : ''}>${c === 'All' ? 'All categories' : esc(c)}</option>`).join('')}</select><select class="input" aria-label="Filter by status" onchange="setFilterValue('products','status',this.value);applyFilter('products')">${statuses.map(s => `<option value="${esc(s)}" ${f.status === s ? 'selected' : ''}>${s === 'All' ? 'All statuses' : esc(s)}</option>`).join('')}</select><button class="btn ghost sm" onclick="applyFilter('products')">Search</button></div><span class="result-count">${filtered.length} product${filtered.length === 1 ? '' : 's'}</span></div>
    <div class="vendor-bulk-bar"><span id="vendorBulkCount">Select products for bulk actions</span><div class="table-actions"><button class="btn ghost sm" type="button" onclick="openBulkPriceModal()">${icon('tag')} Bulk price</button><button class="btn ghost sm" type="button" onclick="openBulkStockModal()">${icon('box')} Bulk stock</button><button class="btn ghost sm" type="button" onclick="bulkVendorProducts('archive')">Archive</button><button class="btn ghost sm" type="button" onclick="bulkVendorProducts('restore')">Restore</button></div></div>
    ${pg.rows.length ? `<div class="table-wrap"><table class="data"><thead><tr><th><input type="checkbox" id="vprodSelectAll" onchange="toggleAllVendorProducts(this.checked)" aria-label="Select all products on this page"></th><th>Product</th><th>Category / Section</th><th>Price</th><th>MRP</th><th>Stock</th><th>Status</th><th>Actions</th></tr></thead><tbody>${pg.rows.map(p => `<tr><td><input type="checkbox" class="vprod-select" value="${esc(p.id || '')}" onchange="updateVendorBulkUi()" aria-label="Select ${esc(p.name || p.id || '')}"></td><td><div class="cell-primary">${productThumb(p)}<div><div class="cell-main">${esc(p.name || '\u2014')}</div><div class="cell-sub mono">${esc(p.sku || p.id || '')}${p.brand ? ' \u00b7 ' + esc(p.brand) : ''}</div><div class="cell-sub">${(p.variants || []).length ? (p.variants || []).length + ' variant' + ((p.variants || []).length === 1 ? '' : 's') : 'Single SKU'}</div></div></div></td><td><div>${esc(p.cat || '\u2014')}</div><div class="cell-sub">${esc(p.subcat || '')}${p.section ? ' \u00b7 ' + esc(p.section) : ''}</div></td><td class="num">${money(p.price || 0)}</td><td class="num muted">${money(p.mrp || 0)}</td><td class="num">${num(p.stock || 0)}</td><td>${badge(p.status || 'active')}</td><td><div class="table-actions"><button class="btn ghost sm" onclick="openProductModal(${q(p.id)})">${icon('edit')} Edit</button><button class="btn danger sm" onclick="deleteProductPrompt(${q(p.id)})">${icon('trash')} Delete</button></div></td></tr>`).join('')}</tbody></table></div><div class="panel-foot">${pager('products', pg.page, pg.pages, pg.total)}</div>` : emptyBox('No products match your filters', 'Adjust the search or add a new product.', 'box', `<button class="btn primary sm" onclick="openProductModal()">${icon('plus')} Add product</button>`)}
    </div>`;
}
function selectedVendorProductIds() { return [...document.querySelectorAll('.vprod-select:checked')].map(cb => cb.value).filter(Boolean); }
function toggleAllVendorProducts(checked) { document.querySelectorAll('.vprod-select').forEach(cb => { cb.checked = checked; }); updateVendorBulkUi(); }
function updateVendorBulkUi() {
  const ids = selectedVendorProductIds(); const el = $('vendorBulkCount'); if (el) el.textContent = ids.length ? ids.length + ' product' + (ids.length === 1 ? '' : 's') + ' selected' : 'Select products for bulk actions';
  const all = $('vprodSelectAll'); const boxes = [...document.querySelectorAll('.vprod-select')]; if (all) all.checked = boxes.length > 0 && boxes.every(cb => cb.checked);
}
function openBulkPriceModal() {
  if (!selectedVendorProductIds().length) return toast('Select at least one product first', 'error');
  openModal({ title: 'Bulk update prices', subtitle: selectedVendorProductIds().length + ' selected product(s)', body: `<form id="vBulkPriceForm" onsubmit="submitBulkPrice(event)"><div class="form-grid"><div class="field"><label for="vbpMode">Change type</label><select class="input" id="vbpMode"><option value="percent">Percent change (%)</option><option value="delta">Fixed change (\u20b9)</option><option value="set">Set exact price (\u20b9)</option></select></div><div class="field"><label for="vbpValue">Value</label><input class="input" id="vbpValue" type="number" step="0.01" placeholder="e.g. -10 or 1499" required></div></div><div class="notice small" style="margin:0 0 10px">Percent and fixed changes apply to each selected product and all of its variants. MRP is adjusted in the same direction and kept at or above the selling price.</div><p class="login-error" id="vbpErr" role="alert"></p></form>`, footer: `<button class="btn ghost" onclick="closeModal()">Cancel</button><button class="btn primary" type="submit" form="vBulkPriceForm">Update prices</button>` });
}
async function submitBulkPrice(e) {
  e.preventDefault(); formError('vbpErr', ''); const ids = selectedVendorProductIds(); if (!ids.length) return formError('vbpErr', 'Select products first.'); const mode = $('vbpMode').value, value = Number($('vbpValue').value); if (!Number.isFinite(value)) return formError('vbpErr', 'Enter a numeric value.');
  try { const res = await api('/api/vendor/products/bulk', { method: 'POST', body: { ids, action: 'price', mode, value } }); closeModal(); await refreshAfterMutation('Prices updated for ' + (res.updated || 0) + ' product(s)' + ((res.skipped || []).length ? ' \u00b7 ' + res.skipped.length + ' skipped' : '')); } catch (err) { formError('vbpErr', err.message); }
}
function openBulkStockModal() {
  if (!selectedVendorProductIds().length) return toast('Select at least one product first', 'error');
  openModal({ title: 'Bulk update stock', subtitle: selectedVendorProductIds().length + ' selected product(s)', body: `<form id="vBulkStockForm" onsubmit="submitBulkStock(event)"><div class="form-grid"><div class="field"><label for="vbsMode">Change type</label><select class="input" id="vbsMode"><option value="delta">Increase / decrease stock</option><option value="set">Set stock quantity</option></select></div><div class="field"><label for="vbsValue">Quantity</label><input class="input" id="vbsValue" type="number" step="1" placeholder="e.g. 10 or -2" required></div></div><div class="notice small" style="margin:0 0 10px">With variants, the quantity is applied to each variant and the product stock becomes the total. Stock updates sync to warehouse inventory immediately.</div><p class="login-error" id="vbsErr" role="alert"></p></form>`, footer: `<button class="btn ghost" onclick="closeModal()">Cancel</button><button class="btn primary" type="submit" form="vBulkStockForm">Update stock</button>` });
}
async function submitBulkStock(e) {
  e.preventDefault(); formError('vbsErr', ''); const ids = selectedVendorProductIds(); if (!ids.length) return formError('vbsErr', 'Select products first.'); const mode = $('vbsMode').value, value = Number($('vbsValue').value); if (!Number.isFinite(value) || value !== Math.floor(value)) return formError('vbsErr', 'Enter a whole number.'); if (mode === 'set' && value < 0) return formError('vbsErr', 'Stock cannot be negative.'); if (mode === 'delta' && value === 0) return formError('vbsErr', 'Enter a non-zero stock change.');
  try { const res = await api('/api/vendor/products/bulk', { method: 'POST', body: { ids, action: 'stock', mode, value } }); closeModal(); await refreshAfterMutation('Stock updated for ' + (res.updated || 0) + ' product(s)' + ((res.skipped || []).length ? ' \u00b7 ' + res.skipped.length + ' skipped' : '')); } catch (err) { formError('vbsErr', err.message); }
}
async function bulkVendorProducts(action) {
  const ids = selectedVendorProductIds(); if (!ids.length) return toast('Select at least one product first', 'error');
  if (action === 'archive' && !confirm('Archive ' + ids.length + ' selected product(s)? They will be hidden from the storefront.')) return;
  try { const res = await api('/api/vendor/products/bulk', { method: 'POST', body: { ids, action } }); await refreshAfterMutation((res.updated || 0) + ' product(s) ' + (action === 'archive' ? 'archived' : 'restored for approval')); } catch (err) { toast(err.message, 'error'); }
}
function vendorCatalogCtx() {
  const c = obj('catalog'); const cats = (Array.isArray(c.categories) && c.categories.length) ? c.categories : ['Electronics', 'Fashion', 'Beauty', 'Home & Living', 'Furniture', 'Groceries', 'Sports'];
  const subcats = (c.subcategories && typeof c.subcategories === 'object') ? c.subcategories : {}; const sections = Array.isArray(c.sections) ? c.sections : [];
  return { cats, subcats, sections };
}
function vpSubOptions(cat, selected) {
  const { subcats } = vendorCatalogCtx(); const subs = Array.isArray(subcats[cat]) ? subcats[cat] : [];
  return `<option value="">${subs.length ? 'Select subcategory' : 'No subcategories yet (optional)'}</option>` + subs.map(x => `<option value="${esc(x)}" ${selected === x ? 'selected' : ''}>${esc(x)}</option>`).join('');
}
function vpSectionOptions(cat, subcat, selected) {
  const { sections } = vendorCatalogCtx(); const list = sections.filter(x => x.enabled !== false && (!x.category || x.category === cat) && (!subcat || !x.subcategory || x.subcategory === subcat));
  return `<option value="">No section / default</option>` + list.map(x => `<option value="${esc(x.id || '')}" ${String(selected) === String(x.id || '') ? 'selected' : ''}>${esc(x.title || x.id)}${x.subcategory ? ' · ' + esc(x.subcategory) : ''}</option>`).join('');
}
function onVpCatChange() { const cat = $('vpCat').value; $('vpSubcat').innerHTML = vpSubOptions(cat, ''); $('vpSection').innerHTML = vpSectionOptions(cat, '', ''); }
function onVpSubcatChange() { const cat = $('vpCat').value, sub = $('vpSubcat').value; const cur = $('vpSection').value; $('vpSection').innerHTML = vpSectionOptions(cat, sub, cur); }
async function uploadVendorProductImages(input) {
  const files = [...(input.files || [])]; if (!files.length) return; const hint = $('vpUploadHint'); const urls = [];
  try {
    for (const file of files) {
      if (!/^image\/(png|jpeg|webp)$/.test(file.type)) { toast(file.name + ': only JPG, PNG or WebP images are supported', 'error'); continue; }
      if (file.size > 2 * 1024 * 1024) { toast(file.name + ': image exceeds 2 MB', 'error'); continue; }
      if (hint) hint.textContent = 'Uploading ' + file.name + '…';
      const data = await new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(String(fr.result)); fr.onerror = () => rej(new Error('Could not read ' + file.name)); fr.readAsDataURL(file); });
      const b64 = data.includes(',') ? data.split(',')[1] : data;
      const up = await api('/api/files', { method: 'POST', body: { filename: file.name, contentType: file.type, dataBase64: b64 } });
      let u = up.url || ''; if (u.startsWith('/api/files/')) u = API + u; if (u) urls.push(u);
    }
    if (urls.length) { const ta = $('vpImages'); ta.value = (ta.value.trim() ? ta.value.trim() + '\n' : '') + urls.join('\n'); renderImagePreview(); toast(urls.length + ' image' + (urls.length === 1 ? '' : 's') + ' uploaded to storage'); }
  } catch (err) { toast(err.message || 'Image upload failed', 'error'); }
  finally { if (hint) hint.textContent = 'JPG, PNG or WebP up to 2 MB each — stored in MinIO object storage and added to the gallery.'; input.value = ''; }
}
const VP_COLOR_HEX={black:'#111827',white:'#f8fafc',ivory:'#f5f1e8',navy:'#1e3a5f',blue:'#2563eb',red:'#dc2626',green:'#16a34a',beige:'#d8c3a5',pink:'#ec4899',grey:'#6b7280',gray:'#6b7280',brown:'#7c2d12',gold:'#c9a227',silver:'#9ca3af',purple:'#7c3aed',orange:'#ea580c',yellow:'#eab308',teal:'#0d9488'};
function colorHexFor(name,hex){ if(/^#[0-9a-f]{3,8}$/i.test(String(hex||''))) return hex; const k=String(name||'').toLowerCase().replace(/\s+/g,''); const hit=Object.keys(VP_COLOR_HEX).find(x=>k.includes(x)); return hit?VP_COLOR_HEX[hit]:'#cbd5e1'; }
function safeImagePreviewUrl(u) { const s = String(u || '').trim(); if (!/^(https?:\/\/|\/|assets\/)/i.test(s)) return ''; return /^assets\//i.test(s) ? '/' + s : s; }
function renderImagePreview() {
  const box = $('vpImagePreview'); if (!box) return; const list = String(($('vpImages') || {}).value || '').split('\n').map(x => x.trim()).filter(Boolean).map(safeImagePreviewUrl).filter(Boolean);
  if (!list.length) { box.innerHTML = '<span class="muted">No images added yet. Upload a photo or paste an image URL above.</span>'; return; }
  box.innerHTML = list.map((u, i) => `<div class="vp-image-card"><img decoding="async" src="${esc(u)}" alt="Product image ${i + 1}" loading="lazy"><button type="button" class="vp-image-remove" onclick="removeVendorImage(${i})" aria-label="Remove image ${i + 1}">×</button>${i === 0 ? '<span class="vp-cover-badge">Cover</span>' : `<button type="button" class="vp-cover-btn" onclick="setVendorCover(${i})">Make cover</button>`}<div class="vp-image-actions"><button type="button" ${i === 0 ? 'disabled' : ''} onclick="moveVendorImage(${i},-1)" aria-label="Move image ${i + 1} left">←</button><button type="button" ${i === list.length - 1 ? 'disabled' : ''} onclick="moveVendorImage(${i},1)" aria-label="Move image ${i + 1} right">→</button></div></div>`).join('');
}
function imageLines() { return String(($('vpImages') || {}).value || '').split('\n').map(x => x.trim()).filter(Boolean); }
function saveImageLines(lines) { const ta = $('vpImages'); if (ta) ta.value = lines.join('\n'); renderImagePreview(); }
function addVendorImageUrl() {
  const el = $('vpImageUrlInput'); const url = el ? el.value.trim() : ''; if (!url) return toast('Paste an image URL first', 'error');
  if (!/^(https?:\/\/|\/|assets\/)/i.test(url)) return toast('Image URL must start with https://, / or assets/', 'error');
  const lines = imageLines(); if (lines.includes(url)) { renderImagePreview(); el.value = ''; return toast('That image is already added'); }
  lines.push(url); saveImageLines(lines); el.value = ''; toast('Image added to gallery');
}
function removeVendorImage(i) { const lines = imageLines(); lines.splice(i, 1); saveImageLines(lines); }
function moveVendorImage(i, dir) { const lines = imageLines(); const j = i + dir; if (j < 0 || j >= lines.length) return; const tmp = lines[i]; lines[i] = lines[j]; lines[j] = tmp; saveImageLines(lines); }
function setVendorCover(i) { const lines = imageLines(); if (i <= 0 || i >= lines.length) return; const [u] = lines.splice(i, 1); lines.unshift(u); saveImageLines(lines); toast('Cover image updated'); }

let _vpOptionGroups = [{ slot: 1, type: 'Colour', values: [] }, { slot: 2, type: '', values: [] }];
function parseVariantPreviewLines(txt) {
  return String(txt || '').split('\n').map(x => x.trim()).filter(Boolean).map(line => {
    const p = line.split('|').map(x => x.trim());
    return { name: p[0] || '', price: Number(p[1] || 0), mrp: Number(p[2] || p[1] || 0), stock: Math.max(0, Math.floor(Number(p[3] || 0)) || 0), sku: p[4] || '', color: p[5] || '', colorHex: /^#[0-9a-fA-F]{3,8}$/.test(String(p[6] || '').trim()) ? String(p[6]).trim() : '', image: p[7] || '', option1Name: p[8] || '', option1Value: p[9] || '', option2Name: p[10] || '', option2Value: p[11] || '' };
  });
}
function serializeVariantRows(rows) {
  return (rows || []).map(v => { const arr = [v.name || '', v.price || v.price === 0 ? v.price : '', v.mrp || v.mrp === 0 ? v.mrp : '', v.stock || 0, v.sku || '', v.color || '', v.colorHex || '', v.image || '', v.option1Name || '', v.option1Value || '', v.option2Name || '', v.option2Value || '']; while (arr.length > 4 && (arr[arr.length - 1] === '' || arr[arr.length - 1] == null)) arr.pop(); return arr.join(' | '); }).join('\n');
}
function writeVariantRows(rows) { const ta = $('vpVariants'); if (ta) ta.value = serializeVariantRows(rows); renderVariantPreview(); renderOptionChips(); }
function renderVariantEditor() {
  const body = $('vpVariantRows'); if (!body) return; const rows = parseVariantPreviewLines(($('vpVariants') || {}).value || '');
  if (!rows.length) { body.innerHTML = '<tr><td colspan="8" class="vp-empty-row">No variants yet — choose an option type above and click a preset or add a value.</td></tr>'; return; }
  body.innerHTML = rows.map((v, i) => `<tr>
    <td><input class="input" aria-label="Variant name ${i + 1}" value="${esc(v.name)}" oninput="updateVariantRow(${i},'name',this.value)" placeholder="e.g. Midnight Black"></td>
    <td><input class="input" aria-label="Variant price ${i + 1}" type="number" min="1" step="1" value="${esc(v.price || '')}" oninput="updateVariantRow(${i},'price',this.value)" placeholder="Price"></td>
    <td><input class="input" aria-label="Variant MRP ${i + 1}" type="number" min="1" step="1" value="${esc(v.mrp || '')}" oninput="updateVariantRow(${i},'mrp',this.value)" placeholder="MRP"></td>
    <td><input class="input" aria-label="Variant stock ${i + 1}" type="number" min="0" step="1" value="${esc(v.stock ?? 0)}" oninput="updateVariantRow(${i},'stock',this.value)"></td>
    <td><input class="input" aria-label="Variant SKU ${i + 1}" value="${esc(v.sku || '')}" oninput="updateVariantRow(${i},'sku',this.value)" placeholder="SKU"></td>
    <td><div class="vp-row-color"><input type="color" aria-label="Variant colour ${i + 1}" value="${esc(v.colorHex || colorHexFor(v.color))}" oninput="updateVariantRow(${i},'colorHex',this.value)"><input class="input" aria-label="Variant colour name ${i + 1}" value="${esc(v.color || '')}" oninput="updateVariantRow(${i},'color',this.value)" placeholder="Colour"></div></td>
    <td><div class="vp-row-img">${v.image ? `<img loading="lazy" decoding="async" src="${esc(safeImagePreviewUrl(v.image) || v.image)}" alt="Variant ${i + 1}" class="vp-row-thumb">` : '<span class="vp-row-thumb empty">—</span>'}<input class="input" aria-label="Variant image URL ${i + 1}" value="${esc(v.image || '')}" oninput="updateVariantRow(${i},'image',this.value)" placeholder="Image URL"><label class="vp-row-upload" aria-label="Upload variant image ${i + 1}" title="Upload variant image">↑<input type="file" accept="image/png,image/jpeg,image/webp" onchange="uploadVariantImage(this,${i})"></label></div></td>
    <td><button type="button" class="btn ghost sm vp-remove-row" onclick="removeVariantRow(${i})" aria-label="Remove variant ${i + 1}">×</button></td>
  </tr>`).join('');
}
function updateVariantRow(i, field, value) { const rows = parseVariantPreviewLines(($('vpVariants') || {}).value || ''); if (!rows[i]) return; if (field === 'price' || field === 'mrp' || field === 'stock') rows[i][field] = Number(value) || 0; else rows[i][field] = value; if (field === 'colorHex' || field === 'color') { const g = rows[i].option1Name && rows[i].option1Value ? _vpOptionGroups[0] : _vpOptionGroups[1]; const entry = g && g.values.find(x => x.name === (g.slot === 1 ? rows[i].option1Value : rows[i].option2Value)); if (entry && field === 'colorHex') entry.hex = value; } writeVariantRows(rows); }
async function uploadVariantImage(input, rowIndex) {
  const file = input && input.files && input.files[0]; if (!file) return;
  if (!/^image\/(png|jpeg|webp)$/.test(file.type)) { toast('Only JPG, PNG or WebP images are supported', 'error'); input.value = ''; return; }
  if (file.size > 2 * 1024 * 1024) { toast('Variant image exceeds 2 MB', 'error'); input.value = ''; return; }
  try { const data = await new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(String(fr.result)); fr.onerror = () => rej(new Error('Could not read image')); fr.readAsDataURL(file); }); const b64 = data.includes(',') ? data.split(',')[1] : data; const up = await api('/api/files', { method: 'POST', body: { filename: file.name, contentType: file.type, dataBase64: b64 } }); let u = up.url || ''; if (u.startsWith('/api/files/')) u = API + u; if (!u) throw new Error('Upload failed'); const rows = parseVariantPreviewLines(($('vpVariants') || {}).value || ''); if (rows[rowIndex]) { rows[rowIndex].image = u; writeVariantRows(rows); renderVariantEditor(); toast('Variant image uploaded'); } } catch (err) { toast(err.message || 'Variant image upload failed', 'error'); }
  finally { input.value = ''; }
}
function removeVariantRow(i) { const rows = parseVariantPreviewLines(($('vpVariants') || {}).value || ''); rows.splice(i, 1); _vpOptionGroups.forEach(g => { if (!g.values.length) return; const vals = g.slot === 1 ? rows.map(r => r.option1Value).filter(Boolean) : rows.map(r => r.option2Value).filter(Boolean); g.values = g.values.filter(v => vals.includes(v.name)); }); writeVariantRows(rows); renderVariantEditor(); renderOptionChips(); }
function addEmptyVariantRow() { const rows = parseVariantPreviewLines(($('vpVariants') || {}).value || ''); const price = Number(($('vpPrice') || {}).value) || 0; const mrp = Math.max(price, Number(($('vpMrp') || {}).value) || price); rows.push({ name: '', price: price || '', mrp: mrp || '', stock: 10, sku: '', color: '', colorHex: '', image: '', option1Name: '', option1Value: '', option2Name: '', option2Value: '' }); writeVariantRows(rows); renderVariantEditor(); const inputs = document.querySelectorAll('#vpVariantRows input[aria-label^="Variant name"]'); if (inputs.length) inputs[inputs.length - 1].focus(); }
function onBulkVariantsInput() { renderVariantEditor(); renderVariantPreview(); initOptionGroupsFromRows(); renderOptionBuilder(false); }
function optionPresetsFor(type) {
  const t = String(type || ''); if (/colour/i.test(t)) return [['Black', '#111827'], ['White', '#f8fafc'], ['Navy', '#1e3a5f'], ['Blue', '#2563eb'], ['Red', '#dc2626'], ['Green', '#16a34a'], ['Beige', '#d8c3a5'], ['Brown', '#7c2d12'], ['Grey', '#6b7280'], ['Gold', '#c9a227'], ['Silver', '#9ca3af'], ['Pink', '#ec4899']];
  if (/size/i.test(t)) return ['XS', 'S', 'M', 'L', 'XL', 'XXL'].map(x => [x, '']);
  if (/storage/i.test(t)) return ['64 GB', '128 GB', '256 GB', '512 GB', '1 TB'].map(x => [x, '']);
  if (/style/i.test(t)) return ['Classic', 'Modern', 'Sport', 'Premium'].map(x => [x, '']);
  if (/material/i.test(t)) return ['Cotton', 'Leather', 'Metal', 'Wood', 'Plastic'].map(x => [x, '']);
  if (/pack/i.test(t)) return ['1 Pack', '2 Pack', '3 Pack', '6 Pack'].map(x => [x, '']);
  return [];
}
function distinctOptionsFromRows(rows, slot) {
  const nameKey = slot === 1 ? 'option1Name' : 'option2Name'; const valKey = slot === 1 ? 'option1Value' : 'option2Value'; const out = []; let type = '';
  for (const r of rows) { if (!r[valKey]) continue; if (!type && r[nameKey]) type = r[nameKey]; const existing = out.find(x => x.name === r[valKey]); if (!existing) out.push({ name: r[valKey], hex: r.colorHex || (r.color === r[valKey] ? colorHexFor(r.color) : '') }); else if (!existing.hex && r.colorHex) existing.hex = r.colorHex; }
  return { type, values: out };
}
function initOptionGroupsFromRows() {
  const rows = parseVariantPreviewLines(($('vpVariants') || {}).value || '');
  const g1 = distinctOptionsFromRows(rows, 1); const g2 = distinctOptionsFromRows(rows, 2);
  const cur1 = ($('vpVariantType') || {}).value || 'Colour'; const cur2 = ($('vpVariantType2') || {}).value || '';
  _vpOptionGroups[0] = { slot: 1, type: g1.type || cur1, values: g1.values };
  _vpOptionGroups[1] = { slot: 2, type: g2.type || cur2, values: g2.values };
  if ($('vpVariantType') && _vpOptionGroups[0].type) $('vpVariantType').value = _vpOptionGroups[0].type;
  if ($('vpVariantType2')) $('vpVariantType2').value = _vpOptionGroups[1].type || '';
}
function syncGeneratedVariants() {
  const rows = parseVariantPreviewLines(($('vpVariants') || {}).value || '');
  const existingCombos = rows.filter(r => r.option1Name || r.option1Value || r.option2Name || r.option2Value); const manual = rows.filter(r => !(r.option1Name || r.option1Value || r.option2Name || r.option2Value));
  const g1 = _vpOptionGroups[0], g2 = _vpOptionGroups[1]; const combos = [];
  const primary = g1.values.length ? g1 : g2; const secondary = g1.values.length ? g2 : { type: '', values: [] };
  if (primary.values.length) {
    for (const v1 of primary.values) { if (secondary.values.length) { for (const v2 of secondary.values) combos.push({ v1, v2, t1: primary.type, t2: secondary.type }); } else combos.push({ v1, v2: null, t1: primary.type, t2: '' }); }
  }
  const basePrice = Number(($('vpPrice') || {}).value) || ''; const baseMrp = Number(($('vpMrp') || {}).value) || ''; const baseSku = (($('vpSku') || {}).value || 'SKU').trim().toUpperCase().replace(/[^A-Z0-9-]+/g, '-').replace(/^-|-$/g, '') || 'SKU';
  const slug = s => String(s || '').toUpperCase().replace(/[^A-Z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 12);
  const generated = combos.map(c => {
    const name = c.v1.name + (c.v2 ? ' / ' + c.v2.name : ''); const match = existingCombos.find(r => r.option1Name === c.t1 && r.option1Value === c.v1.name && (c.v2 ? (r.option2Name === c.t2 && r.option2Value === c.v2.name) : !r.option2Value));
    const colorFromPrimary = /colour/i.test(c.t1) ? c.v1 : (/colour/i.test(c.t2) && c.v2 ? c.v2 : null);
    const skuDefault = [baseSku, slug(c.v1.name), c.v2 ? slug(c.v2.name) : ''].filter(Boolean).join('-');
    if (match) return Object.assign({}, match, { name, color: colorFromPrimary ? colorFromPrimary.name : match.color || '', colorHex: colorFromPrimary ? (colorFromPrimary.hex || colorHexFor(colorFromPrimary.name)) : match.colorHex || '', option1Name: c.t1, option1Value: c.v1.name, option2Name: c.v2 ? c.t2 : '', option2Value: c.v2 ? c.v2.name : '' });
    return { name, price: basePrice, mrp: Math.max(Number(basePrice) || 0, Number(baseMrp) || 0) || '', stock: 10, sku: skuDefault, color: colorFromPrimary ? colorFromPrimary.name : '', colorHex: colorFromPrimary ? (colorFromPrimary.hex || colorHexFor(colorFromPrimary.name)) : '', image: '', option1Name: c.t1, option1Value: c.v1.name, option2Name: c.v2 ? c.t2 : '', option2Value: c.v2 ? c.v2.name : '' };
  });
  writeVariantRows([...manual, ...generated]); renderVariantEditor();
}
function renderOptionBuilder(resetChanged) {
  const type1El = $('vpVariantType'), type2El = $('vpVariantType2'); if (!type1El) return;
  const t1 = type1El.value || 'Colour'; const t2 = type2El ? (type2El.value || '') : '';
  let changedType = false;
  if (resetChanged) {
    if (_vpOptionGroups[0].type !== t1) { _vpOptionGroups[0] = { slot: 1, type: t1, values: [] }; changedType = true; }
    if (!_vpOptionGroups[1] || _vpOptionGroups[1].type !== t2) { _vpOptionGroups[1] = { slot: 2, type: t2, values: [] }; changedType = true; }
  } else { _vpOptionGroups[0].type = t1; _vpOptionGroups[1].type = t2; }
  const g1Color = /colour/i.test(t1), g2Color = /colour/i.test(t2);
  const setDisplay = (id, show) => { const el = $(id); if (el) el.style.display = show ? '' : 'none'; };
  const c1 = $('vpOptionColor'); if (c1) c1.style.display = g1Color ? 'inline-block' : 'none';
  const c2 = $('vpOptionColor2'); if (c2) c2.style.display = g2Color ? 'inline-block' : 'none';
  const wrap2 = $('vpOption2AddWrap'); if (wrap2) wrap2.style.display = t2 ? '' : 'none';
  const box2 = $('vpSecondaryBox'); if (box2) box2.classList.toggle('active', !!t2);
  const v1 = $('vpOptionValue'); if (v1) v1.placeholder = g1Color ? 'e.g. Midnight Black' : (t1 === 'Size' ? 'e.g. M' : (t1 === 'Storage' ? 'e.g. 256 GB' : 'e.g. ' + t1));
  const v2 = $('vpOptionValue2'); if (v2) v2.placeholder = g2Color ? 'e.g. Ocean Blue' : (t2 === 'Size' ? 'e.g. M' : (t2 === 'Storage' ? 'e.g. 256 GB' : 'e.g. ' + t2));
  const renderPresets = (slot, type, wrapId) => {
    const wrap = $(wrapId); if (!wrap) return; const presets = optionPresetsFor(type); if (!type) { wrap.innerHTML = ''; return; }
    wrap.innerHTML = '<span class="vp-preset-label">Quick ' + esc(type) + ' options:</span>' + (presets.length ? presets.map(([label, hex]) => `<button type="button" class="vp-preset ${hex ? 'vp-preset-color' : ''}" onclick="addOptionValue(${q(label)},${q(hex)},${slot})">${hex ? `<i style="background:${esc(hex)}"></i>` : ''}${esc(label)}</button>`).join('') : `<span class="hint" style="margin:0">Type a value and click <strong>+ Add</strong> to create a ${esc(type.toLowerCase())} variant.</span>`);
  };
  renderPresets(1, t1, 'vpPresetWrap'); renderPresets(2, t2, 'vpPresetWrap2');
  if (changedType) { syncGeneratedVariants(); }
  renderOptionChips();
}
function renderOptionChips() {
  const render = (slot, boxId, type) => {
    const box = $(boxId); if (!box) return; const values = _vpOptionGroups[slot - 1] ? _vpOptionGroups[slot - 1].values : [];
    if (!values.length) { box.innerHTML = slot === 2 ? '' : ''; return; }
    const colorMode = /colour/i.test(type || '');
    box.innerHTML = '<span class="vp-preset-label">' + (slot === 1 ? 'Selected ' : 'Second option: ') + esc(type || '') + '</span>' + values.map(v => `<span class="vp-option-chip">${colorMode ? `<i style="background:${esc(v.hex || colorHexFor(v.name))}"></i>` : ''}<span>${esc(v.name)}</span><button type="button" onclick="removeOptionValue(${slot},${q(v.name)})" aria-label="Remove ${esc(v.name)}">×</button></span>`).join('');
  };
  render(1, 'vpOptionChips', ($('vpVariantType') || {}).value || 'Colour'); render(2, 'vpOptionChips2', ($('vpVariantType2') || {}).value || '');
}
function addOptionValue(name, hex, slot) {
  slot = slot === 2 ? 2 : 1; name = String(name || '').trim(); if (!name) return toast('Enter an option value first', 'error');
  const typeEl = $(slot === 1 ? 'vpVariantType' : 'vpVariantType2'); const type = typeEl ? typeEl.value : ''; if (!type) return toast('Choose a second option type first', 'error');
  const colorMode = /colour/i.test(type); const group = _vpOptionGroups[slot - 1]; if (group.values.some(v => v.name.toLowerCase() === name.toLowerCase())) return toast('“' + name + '” is already added', 'error');
  const colorEl = $(slot === 1 ? 'vpOptionColor' : 'vpOptionColor2'); const hexSafe = colorMode ? (/^#[0-9a-fA-F]{3,8}$/.test(String(hex || '')) ? hex : ((colorEl || {}).value || '#111827')) : '';
  group.type = type; group.values.push({ name, hex: hexSafe }); syncGeneratedVariants(); renderOptionChips();
}
function addOptionValueFromInput(slot) {
  slot = slot === 2 ? 2 : 1; const valEl = $(slot === 1 ? 'vpOptionValue' : 'vpOptionValue2'); const name = valEl ? valEl.value.trim() : ''; if (!name) return toast('Enter an option value first', 'error');
  const colorEl = $(slot === 1 ? 'vpOptionColor' : 'vpOptionColor2'); addOptionValue(name, colorEl ? colorEl.value : '#111827', slot); if (valEl) valEl.value = '';
}
function removeOptionValue(slot, name) {
  slot = slot === 2 ? 2 : 1; const group = _vpOptionGroups[slot - 1]; group.values = group.values.filter(v => v.name !== name);
  const rows = parseVariantPreviewLines(($('vpVariants') || {}).value || '').filter(r => slot === 1 ? r.option1Value !== name : r.option2Value !== name);
  writeVariantRows(rows); renderVariantEditor(); renderOptionChips();
}
function renderVariantPreview() {
  const box = $('vpVariantPreview'); if (!box) return; const rows = parseVariantPreviewLines(($('vpVariants') || {}).value || '');
  if (!rows.length) { box.innerHTML = '<span class="muted">No variants yet — add option values above. Leave empty for a single-SKU product.</span>'; return; }
  const valid = rows.filter(v => v.name && v.price > 0 && v.mrp >= v.price).length;
  box.innerHTML = `<div class="vp-variant-count">${rows.length} variant${rows.length === 1 ? '' : 's'} configured · ${valid} ready</div><div class="vp-variant-chips">${rows.map(v => `<span class="vp-variant-chip">${v.colorHex ? `<i style="background:${esc(v.colorHex)}"></i>` : ''}<b>${esc(v.name || 'Unnamed variant')}</b><small>${v.price > 0 ? money(v.price) : 'Set price'}${v.color ? ' · ' + esc(v.color) : ''}${v.stock === 0 ? ' · out of stock' : ''}</small></span>`).join('')}</div>`;
}

function openProductModal(id) {
  const p = id ? arr('products').find(x => x.id === id) : null;
  if (id && !p) return toast('Product not found', 'error');
  const ctx = vendorCatalogCtx(); const initCat = (p && p.cat) || ctx.cats[0] || 'Electronics'; const initSub = (p && p.subcat) || ''; const initSec = (p && p.sectionId) || '';
  const variants = Array.isArray(p?.variants) ? p.variants : [];
  const varLines = variants.map(v => [v.name, v.price, v.mrp, v.stock, v.sku || '', v.color || '', v.colorHex || '', v.image || ''].join(' | ').replace(/(\s*\|\s*)+$/, '')).join('\n');
  const images = Array.isArray(p?.images) ? p.images : []; const highlights = Array.isArray(p?.highlights) ? p.highlights : []; const tags = Array.isArray(p?.tags) ? p.tags : []; const specs = Array.isArray(p?.specifications) ? p.specifications : [];
  const gst = Number(p?.gstRate != null ? p.gstRate : 5); const units = ['Piece', 'Pair', 'Set', 'Box', 'Pack', 'Kg', 'Litre']; const vtype = p?.variantType || 'Colour'; const vtypes = ['Colour', 'Size', 'Storage', 'Style', 'Material', 'Pack size', 'Colour / option'];
  openModal({ title: p ? 'Edit product' : 'Add product', subtitle: p ? p.id + ' · rich product editor' : 'New catalogue item · submitted for approval', wide: true, body: `<form id="vendorProductForm" onsubmit="submitVendorProduct(event,${p ? q(p.id) : 'null'})">
    <div class="vp-section"><div class="vp-section-head"><span class="vp-step">1</span><div><h3>Basic information</h3><p>Name, taxonomy placement, brand and description shown on the product page.</p></div></div>
      <div class="field"><label for="vpName">Product name</label><input class="input" id="vpName" value="${esc(p?.name || '')}" required placeholder="e.g. Wireless Earbuds Pro"></div>
      <div class="form-grid vp-3"><div class="field"><label for="vpSku">Product SKU</label><input class="input" id="vpSku" value="${esc(p?.sku || '')}" placeholder="e.g. SW-EAR-PRO"></div><div class="field"><label for="vpBrand">Brand</label><input class="input" id="vpBrand" value="${esc(p?.brand || '')}" placeholder="e.g. SoundWave"></div><div class="field"><label for="vpUnit">Unit</label><select class="input" id="vpUnit">${units.map(u => `<option value="${u}" ${(p?.unit || 'Piece') === u ? 'selected' : ''}>${u}</option>`).join('')}</select></div></div>
      <div class="form-grid vp-3"><div class="field"><label for="vpCat">Category</label><select class="input" id="vpCat" onchange="onVpCatChange()">${ctx.cats.map(c => `<option value="${esc(c)}" ${initCat === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select></div><div class="field"><label for="vpSubcat">Subcategory</label><select class="input" id="vpSubcat" onchange="onVpSubcatChange()">${vpSubOptions(initCat, initSub)}</select></div><div class="field"><label for="vpSection">Section</label><select class="input" id="vpSection">${vpSectionOptions(initCat, initSub, initSec)}</select></div></div>
      <div class="field"><label for="vpDesc">Description</label><textarea class="input" id="vpDesc" rows="3" placeholder="Describe materials, features and care details">${esc(p?.description || '')}</textarea></div>
    </div>
    <div class="vp-section"><div class="vp-section-head"><span class="vp-step">2</span><div><h3>Pricing, tax &amp; stock</h3><p>Tax-inclusive selling price, HSN code and inventory guardrails.</p></div></div>
      <div class="form-grid vp-4"><div class="field"><label for="vpPrice">Selling price incl. GST (₹)</label><input class="input" id="vpPrice" type="number" min="1" step="1" value="${esc(p?.price ?? '')}" required></div><div class="field"><label for="vpMrp">MRP (₹)</label><input class="input" id="vpMrp" type="number" min="1" step="1" value="${esc(p?.mrp ?? '')}" required></div><div class="field"><label for="vpGst">GST rate</label><select class="input" id="vpGst">${[0, 5, 12, 18, 28].map(g => `<option value="${g}" ${gst === g ? 'selected' : ''}>${g}%</option>`).join('')}</select></div><div class="field"><label for="vpHsn">HSN / SAC code</label><input class="input" id="vpHsn" value="${esc(p?.hsn || '')}" placeholder="e.g. 8518"></div></div>
      <div class="form-grid vp-3"><div class="field"><label for="vpStock">Stock quantity</label><input class="input" id="vpStock" type="number" min="0" step="1" value="${esc(p?.stock ?? 50)}" required></div><div class="field"><label for="vpLowStock">Low-stock threshold</label><input class="input" id="vpLowStock" type="number" min="0" step="1" value="${esc(p?.lowStockThreshold ?? 5)}"></div><div class="field"><label for="vpWeight">Weight (grams)</label><input class="input" id="vpWeight" type="number" min="0" step="1" value="${esc(p?.weightGrams ?? 0)}"></div></div>
      <div class="form-grid vp-3"><div class="field"><label for="vpDimensions">Dimensions (L × W × H cm)</label><input class="input" id="vpDimensions" value="${esc(p?.dimensions || '')}" placeholder="e.g. 12 × 8 × 5"></div><div class="field"><label for="vpCountry">Country of origin</label><input class="input" id="vpCountry" value="${esc(p?.countryOfOrigin || 'India')}" placeholder="India"></div><div class="field"><label for="vpWarranty">Warranty</label><input class="input" id="vpWarranty" value="${esc(p?.warranty || '')}" placeholder="e.g. 1 Year Manufacturer Warranty"></div></div>
      <div class="form-grid vp-2"><div class="field"><label style="display:flex;align-items:center;gap:8px;font-weight:600"><input type="checkbox" id="vpReturnable" ${p?.returnable !== false ? 'checked' : ''}> Returnable product</label></div><div class="field"><label for="vpReturnDays">Return window (days)</label><input class="input" id="vpReturnDays" type="number" min="0" max="60" step="1" value="${esc(p?.returnWindowDays ?? 7)}"></div></div>
    </div>
    <div class="vp-section"><div class="vp-section-head"><span class="vp-step">3</span><div><h3>Media gallery</h3><p>Upload product photos from your device or add image links — first image becomes the cover.</p></div></div>
      <div class="vp-upload-row"><label class="btn ghost sm" for="vpImageUpload">${icon('box')} Upload images</label><input type="file" id="vpImageUpload" accept="image/png,image/jpeg,image/webp" multiple onchange="uploadVendorProductImages(this)" style="display:none"><input class="input" id="vpImageUrlInput" placeholder="Paste image URL (https://… or assets/…)" style="flex:1;min-width:170px" onkeydown="if(event.key==='Enter'){event.preventDefault();addVendorImageUrl();}"><button class="btn ghost sm" type="button" onclick="addVendorImageUrl()">+ Add URL</button></div>
      <p class="hint" style="margin:5px 0 0">JPG, PNG or WebP up to 2 MB each — stored securely in MinIO storage.</p>
      <div id="vpImagePreview" class="vp-image-preview"><span class="muted">No images added yet.</span></div>
      <details class="vp-advanced"><summary>Advanced: image URL list (auto-filled)</summary><div class="field" style="margin-top:8px"><textarea class="input" id="vpImages" rows="2" oninput="renderImagePreview()" placeholder="https://example.com/front.jpg&#10;/assets/… or upload">${esc(images.join('\n'))}</textarea></div></details>
    </div>
    <div class="vp-section"><div class="vp-section-head"><span class="vp-step">4</span><div><h3>Variants, colours &amp; options</h3><p>Choose an option type, click a preset or add your own value — variants are created automatically below. Edit price, stock or SKU directly in the table.</p></div></div>
      <div class="form-grid vp-3"><div class="field"><label for="vpVariantType">Primary option type</label><select class="input" id="vpVariantType" onchange="renderOptionBuilder(true)">${vtypes.map(t => `<option value="${esc(t)}" ${vtype === t ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></div><div class="field" style="grid-column:span 2"><label for="vpOptionValue">Add primary option value</label><div class="vp-option-add"><input class="input" id="vpOptionValue" placeholder="e.g. Midnight Black, M, 256 GB" onkeydown="if(event.key==='Enter'){event.preventDefault();addOptionValueFromInput(1);}"><input type="color" id="vpOptionColor" class="vp-color-input" value="#111827" aria-label="Colour swatch"><button class="btn primary sm" type="button" id="vpAddOptionBtn" onclick="addOptionValueFromInput(1)">+ Add</button></div></div></div>
      <div id="vpPresetWrap" class="vp-presets"></div>
      <div id="vpOptionChips" class="vp-option-chips"></div>
      <div class="vp-secondary-box" id="vpSecondaryBox"><div class="form-grid vp-3"><div class="field"><label for="vpVariantType2">Second option (optional)</label><select class="input" id="vpVariantType2" onchange="renderOptionBuilder(true)"><option value="">None — single option</option>${vtypes.map(t => `<option value="${esc(t)}">${esc(t)}</option>`).join('')}</select><span class="hint">Add a second option, e.g. Colour + Size, to generate all combinations automatically.</span></div><div class="field" id="vpOption2AddWrap" style="grid-column:span 2"><label for="vpOptionValue2">Add second option value</label><div class="vp-option-add"><input class="input" id="vpOptionValue2" placeholder="e.g. S, M, L" onkeydown="if(event.key==='Enter'){event.preventDefault();addOptionValueFromInput(2);}"><input type="color" id="vpOptionColor2" class="vp-color-input" value="#2563eb" aria-label="Second option colour swatch"><button class="btn primary sm" type="button" id="vpAddOption2Btn" onclick="addOptionValueFromInput(2)">+ Add</button></div></div></div><div id="vpPresetWrap2" class="vp-presets"></div><div id="vpOptionChips2" class="vp-option-chips"></div></div>
      <div class="vp-variant-table-wrap"><table class="vp-variant-table" aria-label="Product variants"><thead><tr><th>Option / variant</th><th>Price incl. GST (₹)</th><th>MRP (₹)</th><th>Stock</th><th>SKU</th><th>Colour</th><th>Image URL</th><th></th></tr></thead><tbody id="vpVariantRows"></tbody></table></div>
      <div class="table-actions" style="margin-top:8px"><button class="btn ghost sm" type="button" onclick="addEmptyVariantRow()">+ Add custom variant</button><span class="hint" style="margin:0">Use “Add custom variant” for non-colour combinations such as “With Case” or bundles.</span></div>
      <div id="vpVariantPreview" class="vp-variant-preview"><span class="muted">No variants yet.</span></div>
      <details class="vp-advanced" open><summary>Advanced: bulk variant list (auto-synced)</summary><div class="field" style="margin-top:8px"><textarea class="input" id="vpVariants" rows="2" oninput="onBulkVariantsInput()" placeholder="Midnight Black | 4999 | 6999 | 10 | SW-BLK | Midnight Black | #111827">${esc(varLines)}</textarea></div></details>
    </div>
    <div class="vp-section"><div class="vp-section-head"><span class="vp-step">5</span><div><h3>Highlights, tags &amp; specifications</h3><p>Rich merchandising copy that appears in the Description and Specifications tabs.</p></div></div>
      <div class="form-grid vp-2"><div class="field"><label for="vpHighlights">Highlights (one per line)</label><textarea class="input" id="vpHighlights" rows="3" placeholder="Active noise cancellation&#10;30-hour battery life">${esc(highlights.join('\n'))}</textarea></div><div class="field"><label for="vpTags">Search tags (comma separated)</label><textarea class="input" id="vpTags" rows="3" placeholder="wireless, audio, bluetooth">${esc(tags.join(', '))}</textarea></div></div>
      <div class="field"><label for="vpSpecs">Specifications (one per line: Label: Value)</label><textarea class="input" id="vpSpecs" rows="4" placeholder="Bluetooth version: 5.3&#10;Battery life: 30 hours&#10;Water resistance: IPX5">${esc(specs.map(x => (x.label || '') + ': ' + (x.value || '')).join('\n'))}</textarea></div>
    </div>
    <p class="login-error" id="vpErr" role="alert"></p></form>`, footer: `<button class="btn ghost" onclick="closeModal()">Cancel</button><button class="btn primary" type="submit" form="vendorProductForm">${p ? 'Save changes' : 'Add product'}</button>` });
  setTimeout(function () { renderImagePreview(); renderVariantEditor(); initOptionGroupsFromRows(); renderOptionBuilder(false); renderVariantPreview(); }, 0);
}
async function submitVendorProduct(e, id) {
  e.preventDefault(); formError('vpErr', '');
  const name = $('vpName').value.trim(), cat = $('vpCat').value || 'General', subcat = $('vpSubcat').value || '', sectionId = $('vpSection').value || '', brand = $('vpBrand').value.trim(), sku = $('vpSku').value.trim();
  const price = Number($('vpPrice').value), mrp = Number($('vpMrp').value), stock = Number($('vpStock').value), description = $('vpDesc').value.trim();
  if (!name) return formError('vpErr', 'Product name is required.'); if (!(price > 0)) return formError('vpErr', 'Selling price must be greater than 0.'); if (!(mrp >= price)) return formError('vpErr', 'MRP must be greater than or equal to selling price.'); if (stock < 0 || !Number.isInteger(stock)) return formError('vpErr', 'Stock must be a non-negative whole number.');
  const ctx = vendorCatalogCtx(); const sec = ctx.sections.find(x => String(x.id) === String(sectionId));
  const images = $('vpImages').value.split('\n').map(x => x.trim()).filter(Boolean).filter(x => /^(https?:\/\/|\/|assets\/)/i.test(x));
  const highlights = $('vpHighlights').value.split('\n').map(x => x.trim()).filter(Boolean);
  const tags = $('vpTags').value.split(',').map(x => x.trim()).filter(Boolean);
  const specifications = $('vpSpecs').value.split('\n').map(x => x.trim()).filter(Boolean).map(line => { const i = line.indexOf(':'); return i < 0 ? { label: line, value: '—' } : { label: line.slice(0, i).trim(), value: line.slice(i + 1).trim() }; }).filter(x => x.label && x.value);
  const variants = parseVariantPreviewLines($('vpVariants').value);
  for (const v of variants) { if (!v.name) return formError('vpErr', 'Each variant needs a name.'); if (!(v.price > 0)) return formError('vpErr', `Variant "${v.name}" needs a positive price.`); if (!(v.mrp >= v.price)) return formError('vpErr', `Variant "${v.name}" MRP must be >= price.`); if (v.image && !/^(https?:\/\/|\/|assets\/)/i.test(v.image)) return formError('vpErr', `Variant "${v.name}" image URL must start with https://, / or assets/.`); }
  const body = { name, cat, subcat, sectionId, section: sec ? sec.title : '', brand, sku, price, mrp, stock, description,
    gstRate: Number($('vpGst').value || 0), hsn: $('vpHsn').value.trim(), unit: $('vpUnit').value, lowStockThreshold: Math.max(0, Number($('vpLowStock').value) || 0), weightGrams: Math.max(0, Number($('vpWeight').value) || 0), dimensions: $('vpDimensions').value.trim(), countryOfOrigin: $('vpCountry').value.trim() || 'India', warranty: $('vpWarranty').value.trim(),
    returnable: !!$('vpReturnable').checked, returnWindowDays: Math.max(0, Number($('vpReturnDays').value) || 0), images, highlights, tags, specifications, variantType: $('vpVariantType').value, variants };
  try { if (id) await api('/api/vendor/products/' + encodeURIComponent(id), { method: 'PUT', body }); else await api('/api/vendor/products', { method: 'POST', body }); closeModal(); await refreshAfterMutation(id ? 'Product updated' : 'Product submitted for approval'); } catch (err) { formError('vpErr', err.message); }
}
function openVendorImportModal() {
  const sample = 'name,sku,brand,cat,subcat,price,mrp,stock,gstRate,hsn,status\nAurora Speaker,AUR-SPK-01,Aurora,Electronics,Audio,2999,3999,20,18,8518,ACTIVE';
  openModal({ title: 'Import your products from CSV', subtitle: 'Create or update your own products by SKU / ID', wide: true, body: `<form id="vendorImportForm" onsubmit="submitVendorImport(event)"><div class="field"><label for="vImportCsvFile">Choose CSV file</label><input class="input" type="file" id="vImportCsvFile" accept=".csv,text/csv" onchange="loadVendorCsvFile(this)"></div><div class="field"><label for="vImportCsvText">CSV data</label><textarea class="input" id="vImportCsvText" rows="8" placeholder="${esc(sample)}" required></textarea><span class="hint">Required columns: <strong>name</strong>, <strong>price</strong>. Optional: sku, brand, cat/category, subcat/subcategory, section, mrp, stock, gstRate, hsn, unit, lowStockThreshold, images/tags/highlights/specifications/variants as JSON arrays. Existing products match by ID or SKU and must belong to your store.</span></div><p class="login-error" id="vImportErr" role="alert"></p></form>`, footer: `<button class="btn ghost" onclick="closeModal()">Cancel</button><button class="btn primary" type="submit" form="vendorImportForm">Import products</button>` });
}
function loadVendorCsvFile(input) { const f = input.files && input.files[0]; if (!f) return; const fr = new FileReader(); fr.onload = () => { const el = $('vImportCsvText'); if (el) el.value = String(fr.result || ''); }; fr.readAsText(f); }
async function submitVendorImport(e) {
  e.preventDefault(); formError('vImportErr', ''); const csv = $('vImportCsvText').value.trim(); if (!csv) return formError('vImportErr', 'Paste CSV data or choose a CSV file.');
  try { const res = await api('/api/vendor/products/import', { method: 'POST', body: { csv } }); closeModal(); toast(`Import complete: ${res.imported || 0} created, ${res.updated || 0} updated` + ((res.errors || []).length ? ` · ${res.errors.length} row warning(s)` : '')); await refreshAfterMutation('Products imported'); if ((res.errors || []).length) { openModal({ title: 'Import warnings', subtitle: 'Rows that need attention', body: `<div class="notice">${(res.errors || []).map(x => `<div>${esc(x)}</div>`).join('')}</div>`, footer: `<button class="btn primary" onclick="closeModal()">Close</button>` }); } } catch (err) { formError('vImportErr', err.error || err.message || 'Import failed'); }
}
function deleteProductPrompt(id) {
  const p = arr('products').find(x => x.id === id); if (!p) return;
  openModal({ title: 'Delete product?', subtitle: p.name || id, body: `<p style="font-size:13px;line-height:1.6;color:var(--ink-2)">This removes <strong>${esc(p.name || id)}</strong> from your catalogue. Historical order snapshots remain unchanged. You can undo this right after deleting from the toast.</p>`, footer: `<button class="btn ghost" onclick="closeModal()">Keep product</button><button class="btn danger" onclick="deleteProduct(${q(id)})">${icon('trash')} Delete product</button>` });
}
async function deleteProduct(id) {
  try {
    await api('/api/vendor/products/' + encodeURIComponent(id), { method: 'DELETE' });
    closeModal(); await loadAllData(false, false);
    toast('Product deleted', 'success', { actionLabel: 'Undo', duration: 8000, onAction: async () => {
      try { await api('/api/products/' + encodeURIComponent(id) + '/restore', { method: 'POST', body: {} }); await loadAllData(false, false); toast('Product restored'); }
      catch (err) { toast(err.message, 'error'); }
    }});
  } catch (err) { toast(err.message, 'error'); }
}

/* ---------- Inventory ---------- */
function renderInventory() {
  const inv = arr('inventory'), whs = arr('warehouses'), moves = arr('movements'), alerts = arr('alerts'), ccs = arr('cycleCounts'); const f = state.filters.inventory;
  const filtered = inv.filter(i => (f.warehouse === 'All' || i.warehouseId === f.warehouse) && matches(i, ['sku', 'warehouseId', 'offerRef'], f.q));
  const pg = slicePage(filtered, 'inventory', 8); const totalOnHand = inv.reduce((a, i) => a + Number(i.onHandQty || 0), 0); const totalAvail = inv.reduce((a, i) => a + Number(i.availableQty || 0), 0); const low = lowStockItems();
  const damaged = inv.reduce((a, i) => a + Number(i.damagedQty || 0), 0), blocked = inv.reduce((a, i) => a + Number(i.blockedQty || 0), 0);
  return pageHead('Inventory', 'Track stock across warehouses, scan SKUs, manage damaged or blocked units and run cycle counts.', `${exportActionButtons('inventory')}<button class="btn ghost" onclick="openInventoryScanModal('vendor')">${icon('search')} Scan SKU</button><button class="btn ghost" onclick="openCycleCountModal('vendor')">${icon('check')} Cycle count</button><button class="btn ghost" onclick="openWarehouseModal()">${icon('plus')} Warehouse</button><button class="btn primary" onclick="openInventoryModal()">${icon('plus')} Inventory item</button>`) + partialErrors(['inventory', 'warehouses', 'movements', 'alerts', 'cycleCounts']) +
    `<div class="metric-strip">${metric('Inventory SKUs', num(inv.length))}${metric('On hand units', num(totalOnHand))}${metric('Available units', num(totalAvail))}${metric('Damaged / blocked', num(damaged) + ' / ' + num(blocked))}${metric('Low-stock items', num(low.length))}</div>
    <div class="grid-2 equal" style="margin-bottom:18px">${vendorWarehouseStockPanel()}${vendorProductStockPanel()}</div>
    <div class="grid-2 equal" style="margin-bottom:18px"><div class="panel"><div class="panel-head"><div><h2>Warehouses</h2><p>Fulfilment locations linked to your store</p></div><button class="btn ghost sm" onclick="openWarehouseModal()">${icon('plus')} Add</button></div><div class="panel-body">${whs.length ? `<div class="stack" style="gap:10px">${whs.map((w, i) => `<div class="flag-card"><div><div class="name">${esc(w.name || 'Warehouse')}</div><div class="sub">${esc(w.code || '')} \u00b7 ${esc([w.city, w.state].filter(Boolean).join(', ') || 'Location not set')}</div></div>${badge(w.active === false ? 'INACTIVE' : 'ACTIVE')}</div>`).join('')}</div>` : emptyBox('No warehouses yet', 'Add a warehouse to start tracking stock locations.', 'box', `<button class="btn primary sm" onclick="openWarehouseModal()">Add warehouse</button>`)}</div></div>
    <div class="panel"><div class="panel-head"><div><h2>Low-stock alerts</h2><p>Items at or below their threshold</p></div></div><div class="panel-body">${low.length ? `<div class="attention-list">${low.slice(0, 5).map(i => `<button class="attention-item" onclick="openAdjustModal(${q(i.id)})"><span class="attention-icon danger">${icon('alert')}</span><span class="attention-body"><span class="attention-title" style="display:block">${esc(i.sku || i.id)}</span><span class="attention-desc">${num(i.availableQty || 0)} available \u00b7 threshold ${num(i.lowStockThreshold || 5)}</span></span>${icon('chevron', 'chevron')}</button>`).join('')}</div>` : `<p class="muted" style="font-size:12px">${alerts.length ? alerts.length + ' alert(s) recorded.' : 'All stock levels are healthy.'}</p>`}</div></div></div>
    <div class="panel" style="margin-bottom:18px"><div class="panel-head"><div class="toolbar" style="margin:0;flex:1"><div class="search-wrap">${icon('search')}<input class="input" placeholder="Search SKU, warehouse\u2026" aria-label="Search inventory" value="${esc(f.q)}" oninput="setFilterValue('inventory','q',this.value)" onkeydown="if(event.key==='Enter')applyFilter('inventory')"></div><select class="input" aria-label="Filter by warehouse" onchange="setFilterValue('inventory','warehouse',this.value);applyFilter('inventory')"><option value="All">All warehouses</option>${whs.map(w => `<option value="${esc(w.id)}" ${f.warehouse === w.id ? 'selected' : ''}>${esc(w.name || w.id)}</option>`).join('')}</select><button class="btn ghost sm" onclick="applyFilter('inventory')">Search</button></div><span class="result-count">${filtered.length} SKU${filtered.length === 1 ? '' : 's'}</span></div>
    ${pg.rows.length ? `<div class="table-wrap"><table class="data"><thead><tr><th>SKU</th><th>Warehouse</th><th>On hand</th><th>Reserved</th><th>Damaged</th><th>Blocked</th><th>Available</th><th>Threshold</th><th>Actions</th></tr></thead><tbody>${pg.rows.map(i => `<tr><td><div class="cell-main mono">${esc(i.sku || i.id)}</div><div class="cell-sub">${esc(i.offerRef || '')}</div></td><td>${esc((whs.find(w => w.id === i.warehouseId) || {}).name || i.warehouseId || '\u2014')}</td><td class="num">${num(i.onHandQty || 0)}</td><td class="num">${num(i.reservedQty || 0)}</td><td class="num">${Number(i.damagedQty || 0) ? '<span style="color:var(--danger)">' + num(i.damagedQty) + '</span>' : '0'}</td><td class="num">${Number(i.blockedQty || 0) ? '<span style="color:var(--danger)">' + num(i.blockedQty) + '</span>' : '0'}</td><td class="num"><strong>${num(i.availableQty || 0)}</strong></td><td class="num">${num(i.lowStockThreshold || 5)}</td><td><div class="table-actions"><button class="btn ghost sm" onclick="openAdjustModal(${q(i.id)})">${icon('edit')} Adjust</button><button class="btn ghost sm" onclick="openTransferModal(${q(i.id)})">Transfer</button><button class="btn ghost sm" onclick="openInventoryConditionModal(${q(i.id)},'vendor')">Condition</button><button class="btn ghost sm" onclick="openInventoryBarcodeModal(${q(i.sku || i.id || '')})">Barcode</button></div></td></tr>`).join('')}</tbody></table></div><div class="panel-foot">${pager('inventory', pg.page, pg.pages, pg.total)}</div>` : emptyBox('No inventory items yet', 'Add stock so customers can buy your products.', 'ledger', `<button class="btn primary sm" onclick="openInventoryModal()">Add inventory item</button>`)}
    </div>
    <div class="panel" style="margin-bottom:18px"><div class="panel-head"><div><h2>Cycle counts</h2><p>Recorded physical stock counts and variance adjustments</p></div><button class="btn ghost sm" onclick="openCycleCountModal('vendor')">${icon('plus')} New cycle count</button></div>${ccs.length ? `<div class="table-wrap"><table class="data"><thead><tr><th>Count</th><th>Warehouse</th><th>Items</th><th>Adjusted</th><th>Notes</th><th>By</th><th>When</th></tr></thead><tbody>${ccs.slice(0, 6).map(c => `<tr><td class="mono">${esc(c.id)}</td><td>${esc((whs.find(w => w.id === c.warehouseId) || {}).name || c.warehouseId || '\u2014')}</td><td class="num">${num(c.itemsCounted || 0)}</td><td class="num">${num(c.adjustedCount || 0)}</td><td class="cell-sub">${esc(c.notes || '\u2014')}</td><td class="cell-sub">${esc(c.createdBy || '\u2014')}</td><td class="cell-sub">${esc(dateFmt(c.createdAt))}</td></tr>`).join('')}</tbody></table></div>` : emptyBox('No cycle counts yet', 'Start a cycle count to reconcile physical stock against warehouse records.', 'check')}</div>
    <div class="panel"><div class="panel-head"><div><h2>Recent stock movements</h2><p>Immutable history of stock changes</p></div></div>${moves.length ? `<div class="table-wrap"><table class="data"><thead><tr><th>SKU</th><th>Type</th><th>Delta</th><th>On hand</th><th>Reserved</th><th>When</th></tr></thead><tbody>${moves.slice(-10).reverse().map(m => `<tr><td class="mono">${esc(m.sku || '')}</td><td><span class="tag">${esc(m.type || '')}</span></td><td class="num">${Number(m.qtyDelta) > 0 ? '+' : ''}${esc(m.qtyDelta)}</td><td>${esc(m.beforeOnHand)} \u2192 ${esc(m.afterOnHand)}</td><td>${esc(m.beforeReserved)} \u2192 ${esc(m.afterReserved)}</td><td class="cell-sub">${esc(dateFmt(m.createdAt))}</td></tr>`).join('')}</tbody></table></div>` : emptyBox('No movements yet', 'Stock receipts and adjustments will appear here.', 'ledger')}</div>`;
}
function openWarehouseModal() {
  openModal({ title: 'Add warehouse', subtitle: 'Create a fulfilment location', body: `<form id="warehouseForm" onsubmit="submitWarehouse(event)"><div class="field"><label for="whName">Warehouse name</label><input class="input" id="whName" placeholder="e.g. SoundWave Mumbai WH" required></div><div class="form-grid"><div class="field"><label for="whCode">Code</label><input class="input" id="whCode" placeholder="WH-MUM-02"></div><div class="field"><label for="whCity">City</label><input class="input" id="whCity" placeholder="Mumbai"></div><div class="field"><label for="whState">State</label><input class="input" id="whState" placeholder="Maharashtra"></div><div class="field"><label for="whPin">PIN code</label><input class="input" id="whPin" placeholder="400001"></div></div><p class="login-error" id="whErr" role="alert"></p></form>`, footer: `<button class="btn ghost" onclick="closeModal()">Cancel</button><button class="btn primary" type="submit" form="warehouseForm">Add warehouse</button>` });
}
async function submitWarehouse(e) {
  e.preventDefault(); formError('whErr', ''); const name = $('whName').value.trim(); if (!name) return formError('whErr', 'Warehouse name is required.');
  try { await api('/api/vendor/warehouses', { method: 'POST', body: { name, code: $('whCode').value.trim(), city: $('whCity').value.trim(), state: $('whState').value.trim(), pincode: $('whPin').value.trim() } }); closeModal(); await refreshAfterMutation('Warehouse added'); } catch (err) { formError('whErr', err.message); }
}
function openInventoryModal() {
  const whs = arr('warehouses'); if (!whs.length) return toast('Add a warehouse first', 'error');
  openModal({ title: 'Add inventory item', subtitle: 'Track a new SKU in one of your warehouses', body: `<form id="invForm" onsubmit="submitInventoryItem(event)"><div class="form-grid"><div class="field"><label for="invSku">SKU</label><input class="input" id="invSku" placeholder="SKU-NEW-001" required></div><div class="field"><label for="invWh">Warehouse</label><select class="input" id="invWh">${whs.map(w => `<option value="${esc(w.id)}">${esc(w.name || w.id)}</option>`).join('')}</select></div><div class="field"><label for="invQty">On-hand quantity</label><input class="input" id="invQty" type="number" min="0" step="1" value="10" required></div><div class="field"><label for="invThreshold">Low-stock threshold</label><input class="input" id="invThreshold" type="number" min="0" step="1" value="5"></div><div class="field"><label for="invOffer">Offer / reference</label><input class="input" id="invOffer" placeholder="Optional offer reference"></div></div><p class="login-error" id="invErr" role="alert"></p></form>`, footer: `<button class="btn ghost" onclick="closeModal()">Cancel</button><button class="btn primary" type="submit" form="invForm">Add inventory</button>` });
}
async function submitInventoryItem(e) {
  e.preventDefault(); formError('invErr', ''); const sku = $('invSku').value.trim(); const qty = Number($('invQty').value);
  if (!sku) return formError('invErr', 'SKU is required.'); if (!(qty >= 0)) return formError('invErr', 'Quantity must be zero or more.');
  try { await api('/api/vendor/inventory', { method: 'POST', body: { sku, warehouseId: $('invWh').value, onHandQty: qty, lowStockThreshold: Number($('invThreshold').value) || 5, offerRef: $('invOffer').value.trim() || sku.toLowerCase() } }); closeModal(); await refreshAfterMutation('Inventory item created'); } catch (err) { formError('invErr', err.message); }
}
function openAdjustModal(id) {
  const i = arr('inventory').find(x => x.id === id); if (!i) return toast('Inventory item not found', 'error');
  openModal({ title: 'Adjust stock', subtitle: `${i.sku || i.id} · ${i.onHandQty || 0} on hand`, body: `<form id="adjustForm" onsubmit="submitAdjust(event,${q(id)})"><div class="form-grid"><div class="field"><label for="adjDelta">Quantity change</label><input class="input" id="adjDelta" type="number" step="1" value="1" required><span class="hint">Positive adds stock, negative removes stock.</span></div><div class="field"><label for="adjReason">Reason</label><input class="input" id="adjReason" placeholder="Stock received, damage, recount…" required></div></div><p class="login-error" id="adjErr" role="alert"></p></form>`, footer: `<button class="btn ghost" onclick="closeModal()">Cancel</button><button class="btn primary" type="submit" form="adjustForm">Apply adjustment</button>` });
}
async function submitAdjust(e, id) {
  e.preventDefault(); formError('adjErr', ''); const delta = Number($('adjDelta').value), reason = $('adjReason').value.trim();
  if (!delta) return formError('adjErr', 'Enter a non-zero adjustment.'); if (!reason) return formError('adjErr', 'Reason is required.');
  try { await api('/api/vendor/inventory/' + encodeURIComponent(id) + '/adjust', { method: 'POST', body: { delta, reason } }); closeModal(); await refreshAfterMutation('Stock adjusted'); } catch (err) { formError('adjErr', err.message); }
}
function openTransferModal(id) {
  const i = arr('inventory').find(x => x.id === id); if (!i) return; const dests = arr('warehouses').filter(w => w.id !== i.warehouseId);
  if (!dests.length) return toast('Add another warehouse to transfer stock', 'error');
  openModal({ title: 'Transfer stock', subtitle: `${i.sku || i.id} · ${i.availableQty || 0} available`, body: `<form id="transferForm" onsubmit="submitTransfer(event,${q(id)})"><div class="form-grid"><div class="field"><label for="trQty">Quantity</label><input class="input" id="trQty" type="number" min="1" max="${esc(Number(i.availableQty) || 0)}" step="1" value="1" required></div><div class="field"><label for="trDest">Destination warehouse</label><select class="input" id="trDest">${dests.map(w => `<option value="${esc(w.id)}">${esc(w.name || w.id)}</option>`).join('')}</select></div></div><p class="login-error" id="trErr" role="alert"></p></form>`, footer: `<button class="btn ghost" onclick="closeModal()">Cancel</button><button class="btn primary" type="submit" form="transferForm">Transfer stock</button>` });
}
async function submitTransfer(e, id) {
  e.preventDefault(); formError('trErr', ''); const qty = Number($('trQty').value); if (!(qty > 0)) return formError('trErr', 'Enter a positive quantity.');
  try { await api('/api/vendor/inventory/' + encodeURIComponent(id) + '/transfer', { method: 'POST', body: { qty, toWarehouseId: $('trDest').value } }); closeModal(); await refreshAfterMutation('Stock transferred'); } catch (err) { formError('trErr', err.message); }
}

/* ---------- Inventory: condition, barcode, scan, cycle count ---------- */
function openInventoryConditionModal(id, scope) {
  const item = arr('inventory').find(x => String(x.id) === String(id)); if (!item) return toast('Inventory item not found', 'error');
  openModal({ title: 'Stock condition', subtitle: `${item.sku || item.id} \u00b7 ${item.warehouseId || ''}`, body: `<form id="conditionForm" onsubmit="submitInventoryCondition(event,${q(id)},${q(scope || 'vendor')})"><div class="notice small" style="margin:0 0 12px">On hand <strong>${num(item.onHandQty || 0)}</strong> \u00b7 Reserved <strong>${num(item.reservedQty || 0)}</strong> \u00b7 Damaged <strong>${num(item.damagedQty || 0)}</strong> \u00b7 Blocked <strong>${num(item.blockedQty || 0)}</strong> \u00b7 Available <strong>${num(item.availableQty || 0)}</strong></div><div class="form-grid"><div class="field"><label for="condAction">Condition action</label><select class="input" id="condAction"><option value="DAMAGE">Mark as damaged</option><option value="BLOCK">Block / hold units</option><option value="UNBLOCK">Release blocked units</option><option value="RESTORE_DAMAGE">Restore damaged to sellable</option></select></div><div class="field"><label for="condQty">Quantity</label><input class="input" id="condQty" type="number" min="1" step="1" value="1" required></div></div><div class="field"><label for="condReason">Reason</label><input class="input" id="condReason" placeholder="Water damage, quality inspection hold\u2026" required></div><p class="login-error" id="condErr" role="alert"></p></form>`, footer: `<button class="btn ghost" onclick="closeModal()">Cancel</button><button class="btn primary" type="submit" form="conditionForm">Update condition</button>` });
}
async function submitInventoryCondition(e, id, scope) {
  e.preventDefault(); formError('condErr', ''); const action = $('condAction').value, qty = Number($('condQty').value), reason = $('condReason').value.trim();
  if (!(qty > 0) || qty !== Math.floor(qty)) return formError('condErr', 'Enter a positive whole quantity.'); if (!reason) return formError('condErr', 'Reason is required.');
  try { await api('/api/inventory/' + encodeURIComponent(id) + '/condition', { method: 'POST', body: { action, qty, reason } }); closeModal(); await refreshAfterMutation('Stock condition updated'); } catch (err) { formError('condErr', err.message); }
}
async function openInventoryBarcodeModal(value) {
  try {
    const d = await api('/api/inventory/barcode?value=' + encodeURIComponent(String(value || '')));
    openModal({ title: 'Barcode label', subtitle: String(d.value || value || '') + ' \u00b7 ' + String(d.format || 'CODE39'), body: `<div class="barcode-label" style="background:#fff;border:1px solid var(--line);border-radius:10px;padding:16px;display:flex;flex-direction:column;align-items:center;gap:8px">${d.svg || ''}<div class="cell-sub mono">Code 39 \u00b7 ${esc(String(d.value || ''))}</div></div><p class="cell-sub" style="margin-top:10px">Print and affix this label to the SKU bin or product packaging. Barcode scanners type the value into the Scan SKU field.</p>`, footer: `<button class="btn ghost" onclick="closeModal()">Close</button><button class="btn primary" onclick="printBarcodeLabel()">${icon('printer')} Print label</button>` });
  } catch (err) { toast(err.message || 'Could not generate barcode', 'error'); }
}
function printBarcodeLabel() {
  const el = document.querySelector('.barcode-label'); if (!el) return;
  const w = window.open('', '_blank'); if (!w) return toast('Allow pop-ups to print the barcode', 'error');
  w.document.write('<!doctype html><html><head><title>Qvanto Barcode</title><style>body{font-family:Arial,sans-serif;margin:24px;display:flex;justify-content:center}svg{max-width:100%}</style></head><body>' + el.innerHTML + '</body></html>');
  w.document.close(); w.focus(); setTimeout(() => { try { w.print(); } catch (e) {} }, 150);
}
function openInventoryScanModal(scope) {
  openModal({ title: 'Scan SKU / barcode', subtitle: 'Find a stock item quickly', body: `<form id="scanSkuForm" onsubmit="submitInventoryScan(event,${q(scope || 'vendor')})"><div class="field"><label for="scanSku">SKU or barcode value</label><input class="input mono" id="scanSku" placeholder="Scan barcode or type SKU and press Enter" autocomplete="off" required autofocus><span class="hint">USB / Bluetooth barcode scanners type into this field automatically. You can also type a SKU or offer reference.</span></div><p class="login-error" id="scanErr" role="alert"></p></form>`, footer: `<button class="btn ghost" onclick="closeModal()">Cancel</button><button class="btn primary" type="submit" form="scanSkuForm">${icon('search')} Find item</button>` });
  setTimeout(() => { const el = $('scanSku'); if (el) el.focus(); }, 60);
}
function submitInventoryScan(e, scope) {
  e.preventDefault(); const msg = $('scanErr'); if (msg) msg.textContent = ''; const raw = String(($('scanSku') || {}).value || '').trim().toUpperCase(); if (!raw) { if (msg) msg.textContent = 'Scan or type a SKU first.'; return; }
  const item = arr('inventory').find(i => String(i.sku || '').toUpperCase() === raw || String(i.id || '').toUpperCase() === raw || String(i.offerRef || '').toUpperCase() === raw);
  if (!item) { if (msg) msg.textContent = 'No inventory item matches "' + raw + '".'; return; }
  closeModal(); toast('Found ' + (item.sku || item.id)); openInventoryConditionModal(item.id, scope);
}
function openCycleCountModal(scope) {
  const whs = arr('warehouses'); if (!whs.length) return toast('Add a warehouse first', 'error'); const first = whs[0].id;
  openModal({ title: 'Inventory cycle count', subtitle: 'Reconcile physical stock against warehouse records', wide: true, body: `<form id="cycleCountForm" onsubmit="submitCycleCount(event,${q(scope || 'vendor')})"><div class="form-grid"><div class="field"><label for="ccWarehouse">Warehouse</label><select class="input" id="ccWarehouse" onchange="renderCycleCountRows(this.value)">${whs.map(w => `<option value="${esc(w.id)}">${esc(w.name || w.id)} \u00b7 ${esc(w.code || w.id)}</option>`).join('')}</select></div><div class="field"><label for="ccNotes">Count notes</label><input class="input" id="ccNotes" placeholder="Monthly count, aisle 3, etc."></div></div><div class="field"><label>Counted quantities <span class="hint" style="display:inline">(enter physical quantity on hand)</span></label><div id="ccRows" style="display:grid;gap:7px"></div></div><p class="login-error" id="ccErr" role="alert"></p></form>`, footer: `<button class="btn ghost" onclick="closeModal()">Cancel</button><button class="btn primary" type="submit" form="cycleCountForm">${icon('check')} Submit cycle count</button>` });
  setTimeout(() => renderCycleCountRows(first), 30);
}
function renderCycleCountRows(whId) {
  const box = $('ccRows'); if (!box) return; const items = arr('inventory').filter(i => String(i.warehouseId) === String(whId));
  if (!items.length) { box.innerHTML = '<p class="muted" style="font-size:12px;margin:0">No inventory items in this warehouse.</p>'; return; }
  box.innerHTML = items.map(i => `<div class="cc-row" data-item-id="${esc(i.id || '')}" data-sku="${esc(i.sku || '')}" style="display:flex;align-items:center;gap:10px;border:1px solid var(--line);border-radius:8px;padding:8px 10px;background:var(--paper)"><div style="flex:1;min-width:0"><div class="cell-main mono">${esc(i.sku || i.id)}</div><div class="cell-sub">System on hand ${num(i.onHandQty || 0)} \u00b7 reserved ${num(i.reservedQty || 0)} \u00b7 damaged ${num(i.damagedQty || 0)} \u00b7 blocked ${num(i.blockedQty || 0)}</div></div><input class="input cc-qty" type="number" min="0" step="1" value="${esc(Number(i.onHandQty || 0))}" aria-label="Counted quantity for ${esc(i.sku || i.id)}" style="width:100px"></div>`).join('');
}
async function submitCycleCount(e, scope) {
  e.preventDefault(); formError('ccErr', ''); const warehouseId = $('ccWarehouse').value; const rows = [...document.querySelectorAll('#ccRows .cc-row')]; if (!rows.length) return formError('ccErr', 'No inventory items in this warehouse.');
  const counts = rows.map(r => ({ inventoryItemId: r.dataset.itemId, sku: r.dataset.sku, countedQty: Number(r.querySelector('.cc-qty').value) }));
  for (const c of counts) if (!Number.isFinite(c.countedQty) || c.countedQty < 0 || c.countedQty !== Math.floor(c.countedQty)) return formError('ccErr', 'Counted quantities must be zero or more whole numbers.');
  try { const r = await api('/api/inventory/cycle-count', { method: 'POST', body: { warehouseId, counts, notes: $('ccNotes').value.trim() } }); closeModal(); await refreshAfterMutation('Cycle count ' + r.id + ' completed \u00b7 ' + (r.itemsCounted || 0) + ' items, ' + (r.adjustedCount || 0) + ' adjusted'); } catch (err) { formError('ccErr', err.message); }
}

/* ---------- Orders ---------- */
function renderOrders() {
  const rows = vendorOrderRows(); const f = state.filters.orders; const statuses = ['All', ...uniqueBy(rows, o => o.status)];
  const filtered = rows.filter(o => (f.status === 'All' || o.status === f.status) && matches({ id: o.subOrderId, order: o.orderId, customer: o.customer, status: o.status }, ['id', 'order', 'customer', 'status'], f.q));
  const pg = slicePage(filtered, 'orders', 8); const open = rows.filter(o => ['PENDING_ACCEPTANCE', 'ACCEPTED', 'PACKED', 'DISPATCHED'].includes(o.status)).length; const revenue = rows.reduce((a, o) => a + o.subtotal, 0);
  return pageHead('Orders', 'Accept and fulfil vendor sub-orders independently from other sellers.', `${exportActionButtons('orders')}`) + partialErrors(['orders']) +
    `<div class="metric-strip">${metric('Vendor orders', num(rows.length))}${metric('Open fulfilment', num(open))}${metric('Delivered', num(rows.filter(o => o.status === 'DELIVERED').length))}${metric('Order value', money(revenue))}</div>
    <div class="panel"><div class="panel-head"><div class="toolbar" style="margin:0;flex:1"><div class="search-wrap">${icon('search')}<input class="input" placeholder="Search order, customer…" aria-label="Search orders" value="${esc(f.q)}" oninput="setFilterValue('orders','q',this.value)" onkeydown="if(event.key==='Enter')applyFilter('orders')"></div><select class="input" aria-label="Filter by status" onchange="setFilterValue('orders','status',this.value);applyFilter('orders')">${statuses.map(s => `<option value="${esc(s)}" ${f.status === s ? 'selected' : ''}>${s === 'All' ? 'All statuses' : esc(s)}</option>`).join('')}</select><button class="btn ghost sm" onclick="applyFilter('orders')">Search</button></div><span class="result-count">${filtered.length} order${filtered.length === 1 ? '' : 's'}</span></div>
    ${pg.rows.length ? `<div class="table-wrap"><table class="data"><thead><tr><th>Order</th><th>Customer</th><th>Items</th><th>Your total</th><th>Fulfilment</th><th>Payment</th><th>Placed</th><th>Actions</th></tr></thead><tbody>${pg.rows.map(o => `<tr><td><div class="cell-main mono">${esc(o.subOrderId)}</div><div class="cell-sub">Parent ${esc(o.orderId)}</div></td><td>${esc(o.customer || '—')}</td><td>${o.items.reduce((a, i) => a + Number(i.qty || 1), 0)} item${o.items.length === 1 ? '' : 's'}</td><td class="num">${money(o.subtotal)}</td><td>${badge(o.status)}</td><td>${badge(o.paymentStatus)}</td><td class="cell-sub">${esc(dateFmt(o.createdAt))}</td><td><div class="table-actions"><button class="btn ghost sm" onclick="openVendorOrderDrawer(${q(o.subOrderId)})">${icon('eye')} Manage</button></div></td></tr>`).join('')}</tbody></table></div><div class="panel-foot">${pager('orders', pg.page, pg.pages, pg.total)}</div>` : emptyBox('No vendor orders yet', 'Orders containing your products will appear here after checkout.', 'bag')}
    </div>`;
}
function openVendorOrderDrawer(subId) {
  const o = vendorOrderRows().find(x => x.subOrderId === subId); if (!o) return toast('Order not found', 'error');
  const statuses = ['ACCEPTED', 'PACKED', 'DISPATCHED', 'DELIVERED', 'REJECTED', 'CANCELLED'];
  openModal({ drawer: true, title: 'Order ' + o.subOrderId, subtitle: dateFmt(o.createdAt), body: `<dl class="kv"><dt>Parent order</dt><dd class="mono">${esc(o.orderId)}</dd><dt>Customer</dt><dd>${esc(o.customer || '—')}</dd><dt>Fulfilment</dt><dd>${badge(o.status)}</dd><dt>Payment</dt><dd>${esc(o.paymentMethod || '—')} · ${badge(o.paymentStatus)}</dd><dt>Your subtotal</dt><dd class="num">${money(o.subtotal)}</dd>${o.sellerDiscount > 0 ? `<dt>Seller promo discount</dt><dd class="num">− ${money(o.sellerDiscount, true)}</dd><dt>Net merchandise</dt><dd class="num">${money(o.netMerchandise, true)}</dd>` : ''}<dt>Platform commission${o.commissionRate != null ? ` (${o.commissionRate.toFixed(2).replace(/\.00$/, '')}%)` : ''}</dt><dd class="num">${money(o.commission || o.subtotal * 0.1, true)}</dd><dt>Net payable</dt><dd class="num">${money(o.payable || o.subtotal * 0.9, true)}</dd></dl><div style="margin:18px 0 8px;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.08em;color:var(--muted)">Update fulfilment</div><div class="table-actions">${statuses.map(s => `<button class="btn ${s === 'CANCELLED' || s === 'REJECTED' ? 'danger' : 'ghost'} sm" onclick="updateVendorOrderStatus(${q(o.subOrderId)},${q(s)})">${s[0] + s.slice(1).toLowerCase()}</button>`).join('')}</div><div style="margin:18px 0 6px;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.08em;color:var(--muted)">Items</div>${o.items.map(i => `<div class="suborder"><div class="suborder-head"><span>${esc(i.name || i.productId || 'Item')} × ${esc(i.qty || 1)}</span><span>${money(i.lineTotal || (Number(i.unitPrice || 0) * Number(i.qty || 1)))}</span></div><div class="line-item"><span>SKU ${esc(i.sku || i.productId || '')}</span><span>${money(i.unitPrice || 0)} each</span></div></div>`).join('')}<div style="margin:16px 0 6px;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.08em;color:var(--muted)">Status history</div>${(o.statusHistory || []).slice().reverse().map(h => `<div class="line-item"><span>${esc(h.status || '')}${h.note ? ' · ' + esc(h.note) : ''}</span><span>${esc(dateFmt(h.at))}</span></div>`).join('')}`, footer: `<button class="btn ghost" onclick="closeModal()">Close</button>` });
}
async function updateVendorOrderStatus(subId, status) { try { await api('/api/vendor/orders/' + encodeURIComponent(subId) + '/status', { method: 'PUT', body: { status } }); closeModal(); await refreshAfterMutation('Order marked ' + status.toLowerCase()); } catch (err) { toast(err.message, 'error'); } }

/* ---------- Shipping ---------- */
function renderShipping() {
  const ships = arr('shipments'); const orders = vendorOrderRows(); const f = state.filters.shipping; const statuses = ['All', ...uniqueBy(ships, s => s.status || 'CREATED')];
  const filtered = ships.filter(s => (f.status === 'All' || s.status === f.status) && matches(s, ['id', 'vendorOrderId', 'provider', 'trackingNumber', 'status'], f.q)).slice().reverse();
  const shipped = ships.length; const delivered = ships.filter(s => s.status === 'DELIVERED').length; const openOrders = orders.filter(o => !['PENDING_ACCEPTANCE', 'REJECTED', 'CANCELLED'].includes(o.status));
  return pageHead('Shipping', 'Create shipments for your accepted orders and keep tracking updated.', `<button class="btn primary" onclick="openShipmentModal()">${icon('plus')} Create shipment</button>`) + partialErrors(['shipments', 'orders']) +
    `<div class="metric-strip">${metric('Shipments', num(shipped))}${metric('Delivered', num(delivered))}${metric('In transit / other', num(ships.filter(s => !['DELIVERED', 'CANCELLED'].includes(s.status)).length))}${metric('Awaiting shipment', num(openOrders.filter(o => !ships.some(sh => sh.vendorOrderId === o.subOrderId)).length))}</div>
    <div class="panel"><div class="panel-head"><div class="toolbar" style="margin:0;flex:1"><div class="search-wrap">${icon('search')}<input class="input" placeholder="Search shipment, order, tracking…" aria-label="Search shipments" value="${esc(f.q)}" oninput="setFilterValue('shipping','q',this.value)" onkeydown="if(event.key==='Enter')applyFilter('shipping')"></div><select class="input" aria-label="Filter by shipment status" onchange="setFilterValue('shipping','status',this.value);applyFilter('shipping')">${statuses.map(s => `<option value="${esc(s)}" ${f.status === s ? 'selected' : ''}>${s === 'All' ? 'All statuses' : esc(s)}</option>`).join('')}</select><button class="btn ghost sm" onclick="applyFilter('shipping')">Search</button></div><span class="result-count">${filtered.length} shipment${filtered.length === 1 ? '' : 's'}</span></div>
    ${filtered.length ? `<div class="table-wrap"><table class="data"><thead><tr><th>Shipment</th><th>Vendor order</th><th>Provider</th><th>Tracking</th><th>Status</th><th>Created</th><th>Actions</th></tr></thead><tbody>${filtered.map(s => `<tr><td class="mono">${esc(s.id)}</td><td class="mono">${esc(s.vendorOrderId || '—')}</td><td>${esc(s.provider || '—')}</td><td class="mono">${esc(s.trackingNumber || '—')}</td><td>${badge(s.status)}</td><td class="cell-sub">${esc(dateFmt(s.createdAt))}</td><td><div class="table-actions"><button class="btn ghost sm" onclick="openShipmentStatusModal(${q(s.id)})">${icon('truck')} Update</button><button class="btn ghost sm" onclick="openVendorShipmentLabel(${q(s.id)})">${icon('download')} Label</button></div></td></tr>`).join('')}</tbody></table></div>` : emptyBox('No shipments yet', 'Create a shipment for an accepted vendor order.', 'truck', `<button class="btn primary sm" onclick="openShipmentModal()">${icon('plus')} Create shipment</button>`)}
    </div>`;
}
function openShipmentModal() {
  const rows = vendorOrderRows().filter(o => !['REJECTED', 'CANCELLED'].includes(o.status)); const ships = arr('shipments'); const eligible = rows.filter(o => !ships.some(s => s.vendorOrderId === o.subOrderId));
  if (!eligible.length) return toast(rows.length ? 'All eligible orders already have shipments' : 'No vendor orders available for shipping', 'error');
  openModal({ title: 'Create shipment', subtitle: 'Link a shipment to one of your vendor orders', body: `<form id="shipmentForm" onsubmit="submitShipment(event)"><div class="field"><label for="shOrder">Vendor order</label><select class="input" id="shOrder">${eligible.map(o => `<option value="${esc(o.subOrderId)}">${esc(o.subOrderId)} · ${esc(o.customer || 'Customer')} · ${esc(o.status)}</option>`).join('')}</select></div><div class="field"><label for="shProvider">Courier provider</label><select class="input" id="shProvider"><option value="QVANTO_COURIER">Qvanto Courier</option><option value="DELHIVERY">Delhivery</option><option value="BLUEDART">Blue Dart</option></select></div><p class="login-error" id="shErr" role="alert"></p></form>`, footer: `<button class="btn ghost" onclick="closeModal()">Cancel</button><button class="btn primary" type="submit" form="shipmentForm">Create shipment</button>` });
}
async function submitShipment(e) {
  e.preventDefault(); formError('shErr', '');
  try { const sh = await api('/api/vendor/shipments', { method: 'POST', body: { vendorOrderId: $('shOrder').value, provider: $('shProvider').value } }); closeModal(); await refreshAfterMutation('Shipment ' + (sh.id || 'created') + ' created'); } catch (err) { formError('shErr', err.message); }
}
function openShipmentStatusModal(id) {
  const s = arr('shipments').find(x => x.id === id); if (!s) return toast('Shipment not found', 'error'); const statuses = ['CREATED', 'LABELLED', 'PICKUP_REQUESTED', 'PICKED_UP', 'IN_TRANSIT', 'OUT_FOR_DELIVERY', 'DELIVERED', 'FAILED_DELIVERY', 'RTO_INITIATED', 'RTO_DELIVERED', 'CANCELLED', 'EXCEPTION'];
  openModal({ title: 'Update shipment', subtitle: id + ' · ' + (s.provider || ''), body: `<form id="shipStatusForm" onsubmit="submitShipmentStatus(event,${q(id)})"><div class="form-grid"><div class="field"><label for="shStatus">Shipment status</label><select class="input" id="shStatus">${statuses.map(st => `<option value="${st}" ${s.status === st ? 'selected' : ''}>${st.replace(/_/g, ' ')}</option>`).join('')}</select></div><div class="field"><label for="shTracking">Tracking number</label><input class="input" id="shTracking" value="${esc(s.trackingNumber || '')}"></div></div><p class="login-error" id="shStatusErr" role="alert"></p></form>`, footer: `<button class="btn ghost" onclick="closeModal()">Cancel</button><button class="btn primary" type="submit" form="shipStatusForm">Save update</button>` });
}
async function submitShipmentStatus(e, id) {
  e.preventDefault(); formError('shStatusErr', '');
  try { await api('/api/vendor/shipments/' + encodeURIComponent(id) + '/status', { method: 'PUT', body: { status: $('shStatus').value, trackingNumber: $('shTracking').value.trim() } }); closeModal(); await refreshAfterMutation('Shipment updated'); } catch (err) { formError('shStatusErr', err.message); }
}
async function openVendorShipmentLabel(id) {
  try {
    const r = await fetch(API + '/api/shipments/' + encodeURIComponent(id) + '/label?format=html', { credentials: 'include', headers: { Authorization: 'Bearer ' + state.token } });
    if (!r.ok) throw new Error('Could not load shipping label');
    const html = await r.text(); const w = window.open('', '_blank');
    if (w) { w.document.open(); w.document.write(html); w.document.close(); }
    else { const blob = new Blob([html], { type: 'text/html' }); window.open(URL.createObjectURL(blob), '_blank'); }
  } catch (err) { toast(err.message || 'Label unavailable', 'error'); }
}

/* ---------- Returns ---------- */
function vendorEvidenceLinks(list) {
  const arrList = Array.isArray(list) ? list : []; if (!arrList.length) return '<span class="muted" style="font-size:12px">No customer files attached.</span>';
  return '<div style="display:flex;gap:6px;flex-wrap:wrap">' + arrList.map(a => { const raw = String(a && typeof a === 'object' ? (a.url || '') : a).replace(/&amp;/g, '&'); if (!/^(https?:\/\/|\/)/i.test(raw)) return ''; const nm = a && typeof a === 'object' && a.name ? a.name : 'Attachment'; return `<a class="btn ghost sm" href="${esc(raw)}" target="_blank" rel="noopener noreferrer">${icon('file')} ${esc(nm)}</a>`; }).join('') + '</div>';
}

const RETURN_STATUSES = ['REQUESTED', 'ELIGIBLE', 'APPROVED', 'REJECTED', 'PICKUP_SCHEDULED', 'IN_RETURN_TRANSIT', 'RECEIVED', 'INSPECTED', 'REFUND_APPROVED', 'REFUND_ISSUED', 'REPLACED', 'CLOSED', 'DISPUTED'];
function renderReturns() {
  const rows = arr('returns'); const f = state.filters.returns; const statuses = ['All', ...uniqueBy(rows, r => r.status || 'REQUESTED')];
  const filtered = rows.filter(r => (f.status === 'All' || r.status === f.status)).slice().reverse();
  const pending = rows.filter(r => !['CLOSED', 'REJECTED', 'REFUND_ISSUED', 'REPLACED'].includes(String(r.status || '').toUpperCase())).length; const refunded = rows.filter(r => ['REFUND_APPROVED', 'REFUND_ISSUED'].includes(String(r.status || '').toUpperCase())).length;
  return pageHead('Returns', 'Review customer return requests for your products and update their status.', `${exportActionButtons('returns')}`) + partialErrors(['returns']) +
    `<div class="metric-strip">${metric('Total returns', num(rows.length))}${metric('Awaiting action', num(pending))}${metric('Refund approved / issued', num(refunded))}${metric('Rejected / closed', num(rows.filter(r => ['REJECTED', 'CLOSED'].includes(String(r.status || '').toUpperCase())).length))}</div>
    <div class="panel"><div class="panel-head"><div class="toolbar" style="margin:0;flex:1"><span class="result-count">Return requests linked to your vendor orders</span></div><select class="input" aria-label="Filter by return status" onchange="setFilterValue('returns','status',this.value);applyFilter('returns')">${statuses.map(s => `<option value="${esc(s)}" ${f.status === s ? 'selected' : ''}>${s === 'All' ? 'All statuses' : esc(s)}</option>`).join('')}</select></div>
    ${filtered.length ? `<div class="table-wrap"><table class="data"><thead><tr><th>Return</th><th>Order</th><th>Reason</th><th>Amount</th><th>Status</th><th>Action</th></tr></thead><tbody>${filtered.map(r => `<tr><td><div class="cell-main mono">${esc(r.id)}</div><div class="cell-sub">${esc(dateFmt(r.createdAt))}</div></td><td><div class="mono">${esc(r.orderId || '—')}</div><div class="cell-sub">${esc(r.vendorOrderId || '')}</div></td><td>${esc(r.reason || '—')}</td><td class="num">${money(r.amount || r.refundAmount || 0)}</td><td>${badge(r.status)}${r.qcStatus ? `<div class="cell-sub">QC ${esc(r.qcStatus)}${r.disposition ? ' · ' + esc(r.disposition) : ''}</div>` : ''}${r.qcNotes ? `<div class="cell-sub">${esc(r.qcNotes)}</div>` : ''}</td><td><div class="status-cell"><select class="input status-select" aria-label="Update return status" onchange="updateReturnStatus(${q(r.id)},this.value)">${RETURN_STATUSES.map(st => `<option value="${st}" ${r.status === st ? 'selected' : ''}>${st.replace(/_/g, ' ')}</option>`).join('')}</select><button class="btn ghost sm" onclick="openVendorReturnQcModal(${q(r.id)})">${icon('check')} QC / Disposition</button></div></td></tr>`).join('')}</tbody></table></div>` : emptyBox('No returns for your store', 'Customer return requests for your products will appear here.', 'refresh')}
    </div>`;
}
async function updateReturnStatus(id, status) {
  try { await api('/api/vendor/returns/' + encodeURIComponent(id) + '/status', { method: 'PUT', body: { status } }); await refreshAfterMutation('Return ' + id + ' updated to ' + status.replace(/_/g, ' ').toLowerCase()); } catch (err) { toast(err.message, 'error'); renderContent(); }
}
function openVendorReturnQcModal(id) {
  const r = arr('returns').find(x => x.id === id); if (!r) return toast('Return not found', 'error');
  const qcStatuses = ['PENDING', 'PASSED', 'FAILED', 'NOT_REQUIRED']; const dispositions = ['', 'REFUND', 'REPLACEMENT', 'REPAIR', 'REJECT'];
  openModal({ title: 'Return QC & disposition', subtitle: r.id + ' · Order ' + (r.orderId || '—'), body: `<form id="vendorReturnQcForm" onsubmit="submitVendorReturnQc(event,${q(id)})"><div class="field"><label>Customer reason</label><div class="input" style="height:auto;padding:10px 12px;background:var(--paper-2);line-height:1.55">${esc(r.reason || 'No reason provided')}</div></div><div class="field"><label>Customer evidence</label>${vendorEvidenceLinks(r.attachments)}</div><div class="form-grid"><div class="field"><label for="vrqStatus">Quality check status</label><select class="input" id="vrqStatus">${qcStatuses.map(st => `<option value="${st}" ${String(r.qcStatus || 'PENDING').toUpperCase() === st ? 'selected' : ''}>${st.replace(/_/g, ' ')}</option>`).join('')}</select></div><div class="field"><label for="vrqDisp">Disposition</label><select class="input" id="vrqDisp">${dispositions.map(st => `<option value="${st}" ${String(r.disposition || '').toUpperCase() === st ? 'selected' : ''}>${st || 'Select disposition'}</option>`).join('')}</select></div></div><div class="field"><label for="vrqNotes">QC notes</label><textarea class="input" id="vrqNotes" rows="3" placeholder="Inspection findings, restock or disposal notes…">${esc(r.qcNotes || '')}</textarea></div><div class="field"><label for="vrqAction">Return status</label><select class="input" id="vrqAction">${RETURN_STATUSES.map(st => `<option value="${st}" ${String(r.status || 'REQUESTED') === st ? 'selected' : ''}>${st.replace(/_/g, ' ')}</option>`).join('')}</select></div><p class="login-error" id="vrqErr" role="alert"></p></form>`, footer: `<button class="btn ghost" onclick="closeModal()">Cancel</button><button class="btn primary" type="submit" form="vendorReturnQcForm">Save QC & disposition</button>` });
}
async function submitVendorReturnQc(e, id) {
  e.preventDefault(); formError('vrqErr', '');
  try { await api('/api/vendor/returns/' + encodeURIComponent(id) + '/status', { method: 'PUT', body: { status: $('vrqAction').value, qcStatus: $('vrqStatus').value, qcNotes: $('vrqNotes').value.trim(), disposition: $('vrqDisp').value } }); closeModal(); await refreshAfterMutation('Return ' + id + ' QC saved'); } catch (err) { formError('vrqErr', err.message); }
}

/* ---------- Finance ---------- */
function renderFinance() {
  const fin = obj('finance'); const payout = obj('payouts'); const breakdown = Array.isArray(fin.breakdown) ? fin.breakdown : []; const led = Array.isArray(fin.ledgerEntries) ? fin.ledgerEntries : [];
  const gross = Number(fin.gross || 0), commission = Number(fin.commission || 0), payable = Number(fin.payable || 0), captured = Number(fin.capturedPayable || 0), netMerch = Number(fin.netMerchandise || 0), sellerDiscount = Number(fin.sellerDiscount || 0), effectivePct = Number(fin.effectiveCommissionPercent != null ? fin.effectiveCommissionPercent : (netMerch > 0 ? commission / netMerch * 100 : Number(fin.commissionRate || 0) * 100));
  const available = Number(payout.availableForPayout || 0); const payoutReqs = Array.isArray(payout.requests) ? payout.requests : [];
  const payoutPanel = `<div class="panel" style="margin-top:18px"><div class="panel-head"><div><h2>Payout requests</h2><p>Request a bank payout against your captured payable (net of refunds). Finance approves and releases each request.</p></div><button class="btn primary sm" onclick="openVendorPayoutModal()" ${available <= 0 ? 'disabled' : ''}>${icon('plus')} Request payout</button></div>
    <div class="panel-body" style="border-bottom:1px solid var(--line)"><div class="metric-strip" style="margin:0">${metric('Captured payable', money(captured, true))}${metric('Refunded payable', money(payout.refundedPayable || 0, true))}${metric('Available for payout', money(available, true))}${metric('Settlements reserved', money(payout.settledReserved || 0, true))}${metric('Requests reserved', money(payout.payoutRequestsReserved || 0, true))}</div></div>
    ${payoutReqs.length ? `<div class="table-wrap"><table class="data"><thead><tr><th>Request</th><th>Amount</th><th>Status</th><th>Requested</th><th>Note</th><th>Trail</th></tr></thead><tbody>${payoutReqs.slice().reverse().map(pr => `<tr><td class="mono">${esc(pr.id)}</td><td class="num"><strong>${money(pr.amount || 0, true)}</strong></td><td>${badge(pr.status || 'REQUESTED')}</td><td class="cell-sub">${esc(dateFmt(pr.requestedAt))}</td><td class="cell-sub">${esc(pr.note || '\u2014')}</td><td class="cell-sub">${pr.approvedBy ? 'Approved ' + esc(pr.approvedBy) + '<br>' : ''}${pr.paidBy ? 'Paid ' + esc(pr.paidBy) + (pr.providerRef ? ' \u00b7 ' + esc(pr.providerRef) : '') : ''}${pr.rejectionReason ? 'Rejected: ' + esc(pr.rejectionReason) : ''}</td></tr>`).join('')}</tbody></table></div>` : `<div class="panel-body"><p class="muted" style="font-size:12px">No payout requests yet. Captured vendor payable becomes available for request automatically.</p></div>`}</div>`;
  return pageHead('Finance', 'Track sales, platform commission, payables, payout requests and ledger entries for your store.', `${exportActionButtons('finance')}`) + partialErrors(['finance', 'payouts', 'returns']) +
    `<div class="metric-strip">${metric('Gross sales', money(gross, true))}${metric('Seller promo discounts', money(sellerDiscount, true))}${metric('Net merchandise', money(netMerch, true))}${metric('Platform commission', money(commission, true))}${metric('Effective commission', effectivePct.toFixed(2).replace(/\.00$/, '') + '%')}${metric('Net payable', money(payable, true))}${metric('Captured (paid orders)', money(captured, true))}</div>
    ${vendorFinanceCharts()}
    <div class="panel" style="margin-bottom:18px"><div class="panel-head"><div><h2>Settlement breakdown</h2><p>Per vendor sub-order: gross, seller-funded promo, automatic commission split and your payable</p></div><span class="result-count">${breakdown.length} line${breakdown.length === 1 ? '' : 's'}</span></div>${breakdown.length ? `<div class="table-wrap"><table class="data"><thead><tr><th>Order</th><th>Sub-order</th><th>Subtotal</th><th>Seller discount</th><th>Net merch</th><th>Commission</th><th>Payable</th><th>Fulfilment</th><th>Payment</th><th>Date</th></tr></thead><tbody>${breakdown.slice().reverse().map(b => { const pctVal = b.commissionPercent != null ? Number(b.commissionPercent) : (b.commissionRate != null ? Number(b.commissionRate) : null); return `<tr><td class="mono">${esc(b.orderId)}</td><td class="mono">${esc(b.subOrderId)}</td><td class="num">${money(b.subtotal, true)}</td><td class="num">${Number(b.sellerDiscount || 0) > 0 ? '− ' + money(b.sellerDiscount, true) : '—'}</td><td class="num">${money(b.netMerchandise != null ? b.netMerchandise : (Number(b.subtotal || 0) - Number(b.sellerDiscount || 0)), true)}</td><td class="num">${money(b.commission, true)}${pctVal != null ? `<br><span class="cell-sub">@ ${pctVal.toFixed(2).replace(/\.00$/, '')}%</span>` : ''}</td><td class="num"><strong>${money(b.payable, true)}</strong></td><td>${badge(b.status)}</td><td>${badge(b.paymentStatus)}</td><td class="cell-sub">${esc(dateFmt(b.date))}</td></tr>`; }).join('')}</tbody></table></div>` : emptyBox('No vendor sales yet', 'Settlement lines will appear once customers purchase your products.', 'wallet')}</div>
    ${payoutPanel}
    <div class="panel" style="margin-top:18px"><div class="panel-head"><div><h2>Ledger entries</h2><p>Double-entry lines posted against your vendor account</p></div></div>${led.length ? `<div class="table-wrap"><table class="data"><thead><tr><th>Date</th><th>Account</th><th>Debit</th><th>Credit</th><th>Journal</th></tr></thead><tbody>${led.slice().reverse().map(e => `<tr><td class="cell-sub">${esc(dateFmt(e.createdAt))}</td><td><strong>${esc(e.accountCode || e.accountId || '\u2014')}</strong></td><td class="num">${Number(e.debit) ? money(e.debit, true) : '\u2014'}</td><td class="num">${Number(e.credit) ? money(e.credit, true) : '\u2014'}</td><td class="mono">${esc(e.journalId || '\u2014')}</td></tr>`).join('')}</tbody></table></div>` : emptyBox('No ledger entries yet', 'Commission and payable postings appear when orders are captured.', 'ledger')}</div>`;
}
function openVendorPayoutModal() {
  const payout = obj('payouts'); const available = Number(payout.availableForPayout || 0);
  if (!(available > 0)) return toast('No captured payable is available for payout yet', 'error');
  openModal({ title: 'Request vendor payout', subtitle: 'Available: ' + money(available, true), body: `<form id="vendorPayoutForm" onsubmit="submitVendorPayout(event)"><div class="field"><label for="vpAmount">Payout amount (\u20b9)</label><input class="input" id="vpAmount" type="number" min="1" max="${esc(available)}" step="0.01" value="${esc(available)}" required><span class="hint">You can request up to ${money(available, true)} from captured payable after settlements and pending requests.</span></div><div class="field"><label for="vpNote">Note (optional)</label><input class="input" id="vpNote" maxlength="160" placeholder="e.g. Monthly payout request"></div><p class="login-error" id="vpErr" role="alert"></p></form>`, footer: `<button class="btn ghost" onclick="closeModal()">Cancel</button><button class="btn primary" type="submit" form="vendorPayoutForm">Submit payout request</button>` });
}
async function submitVendorPayout(e) {
  e.preventDefault(); formError('vpErr', ''); const amount = Number($('vpAmount').value); if (!(amount > 0)) return formError('vpErr', 'Enter an amount greater than zero.');
  try { const r = await api('/api/vendor/payouts', { method: 'POST', body: { amount, note: $('vpNote').value.trim() } }); closeModal(); await refreshAfterMutation('Payout request ' + r.id + ' submitted for ' + money(r.amount || amount, true)); } catch (err) { formError('vpErr', err.message); }
}

/* ---------- Promotions ---------- */
function renderPromotions() {
  const rows = arr('promotions'); const f = state.filters.promotions; const filtered = rows.filter(p => matches(p, ['code', 'name', 'id'], f.q));
  return pageHead('Promotions', 'Create vendor promotional codes and limited offers for your store.', `<button class="btn primary" onclick="openPromoModal()">${icon('plus')} New promotion</button>`) + partialErrors(['promotions']) +
    `<div class="metric-strip">${metric('Promotions', num(rows.length))}${metric('Active', num(rows.filter(p => p.active).length))}${metric('Paused', num(rows.filter(p => !p.active).length))}${metric('Avg discount', rows.length ? Math.round(rows.reduce((a, p) => a + Number(p.discountPercent || 0), 0) / rows.length) + '%' : '—')}</div>
    <div class="panel"><div class="panel-head"><div class="toolbar" style="margin:0;flex:1"><div class="search-wrap">${icon('search')}<input class="input" placeholder="Search code or name…" aria-label="Search promotions" value="${esc(f.q)}" oninput="setFilterValue('promotions','q',this.value);renderContent()"></div></div><span class="result-count">${filtered.length} promotion${filtered.length === 1 ? '' : 's'}</span></div>
    ${filtered.length ? `<div class="table-wrap"><table class="data"><thead><tr><th>Code</th><th>Name</th><th>Discount</th><th>Min order</th><th>Status</th><th>Created</th><th>Actions</th></tr></thead><tbody>${filtered.map(p => `<tr><td><span class="tag" style="font-weight:700">${esc(p.code || '—')}</span></td><td>${esc(p.name || '—')}</td><td class="num">${esc(p.discountPercent || 0)}%</td><td>${money(p.minOrder || 0)}</td><td>${badge(p.active ? 'ACTIVE' : 'PAUSED')}</td><td class="cell-sub">${esc(dateFmt(p.createdAt))}</td><td><div class="table-actions"><button class="btn ghost sm" onclick="togglePromo(${q(p.id)},${!p.active})">${p.active ? 'Pause' : 'Activate'}</button><button class="btn ghost sm" onclick="openPromoModal(${q(p.id)})">${icon('edit')} Edit</button><button class="btn danger sm" onclick="deletePromoPrompt(${q(p.id)})">${icon('trash')} Delete</button></div></td></tr>`).join('')}</tbody></table></div>` : emptyBox('No promotions yet', 'Create your first vendor promotion to attract more customers.', 'tag', `<button class="btn primary sm" onclick="openPromoModal()">New promotion</button>`)}</div>`;
}
function openPromoModal(id) {
  const p = id ? arr('promotions').find(x => x.id === id) : null; if (id && !p) return toast('Promotion not found', 'error');
  openModal({ title: p ? 'Edit promotion' : 'New promotion', subtitle: p ? p.id : 'Vendor-specific promotional code', body: `<form id="promoForm" onsubmit="submitPromo(event,${p ? q(p.id) : 'null'})"><div class="form-grid"><div class="field"><label for="prCode">Promotion code</label><input class="input" id="prCode" value="${esc(p?.code || '')}" placeholder="e.g. SOUND15" required ${p ? 'readonly' : ''} style="text-transform:uppercase"></div><div class="field"><label for="prName">Display name</label><input class="input" id="prName" value="${esc(p?.name || '')}" placeholder="Festive audio offer"></div><div class="field"><label for="prDiscount">Discount percent</label><input class="input" id="prDiscount" type="number" min="1" max="90" step="0.01" value="${esc(p?.discountPercent ?? 10)}" required></div><div class="field"><label for="prMin">Minimum order (₹)</label><input class="input" id="prMin" type="number" min="0" step="1" value="${esc(p?.minOrder ?? 0)}"></div></div><div class="field"><label style="display:flex;align-items:center;gap:8px;font-weight:500"><input type="checkbox" id="prActive" ${p ? (p.active ? 'checked' : '') : 'checked'}> Promotion is active</label></div><p class="login-error" id="prErr" role="alert"></p></form>`, footer: `<button class="btn ghost" onclick="closeModal()">Cancel</button><button class="btn primary" type="submit" form="promoForm">${p ? 'Save promotion' : 'Create promotion'}</button>` });
}
async function submitPromo(e, id) {
  e.preventDefault(); formError('prErr', ''); const code = $('prCode').value.trim().toUpperCase(), name = $('prName').value.trim() || code, discountPercent = Number($('prDiscount').value), minOrder = Number($('prMin').value) || 0, active = $('prActive').checked;
  if (!code) return formError('prErr', 'Promotion code is required.'); if (!(discountPercent > 0 && discountPercent <= 90)) return formError('prErr', 'Discount must be between 0 and 90%.');
  try { if (id) await api('/api/vendor/promotions/' + encodeURIComponent(id), { method: 'PUT', body: { name, discountPercent, minOrder, active } }); else await api('/api/vendor/promotions', { method: 'POST', body: { code, name, discountPercent, minOrder, active } }); closeModal(); await refreshAfterMutation(id ? 'Promotion updated' : 'Promotion created'); } catch (err) { formError('prErr', err.message); }
}
async function togglePromo(id, active) { try { await api('/api/vendor/promotions/' + encodeURIComponent(id), { method: 'PUT', body: { active } }); await refreshAfterMutation('Promotion ' + (active ? 'activated' : 'paused')); } catch (err) { toast(err.message, 'error'); } }
function deletePromoPrompt(id) { const p = arr('promotions').find(x => x.id === id); if (!p) return; openModal({ title: 'Delete promotion?', subtitle: p.code || p.id, body: '<p style="font-size:13px;line-height:1.6;color:var(--ink-2)">This promotion code will be removed from your store. Existing orders are not affected.</p>', footer: `<button class="btn ghost" onclick="closeModal()">Keep promotion</button><button class="btn danger" onclick="deletePromo(${q(id)})">${icon('trash')} Delete</button>` }); }
async function deletePromo(id) { try { await api('/api/vendor/promotions/' + encodeURIComponent(id), { method: 'DELETE' }); closeModal(); await refreshAfterMutation('Promotion deleted'); } catch (err) { toast(err.message, 'error'); } }

/* ---------- Reviews ---------- */
function renderReviews() {
  const rows = arr('reviews'); const f = state.filters.reviews; const filtered = rows.filter(r => (f.rating === 'All' || Math.round(Number(r.rating) || 0) === Number(f.rating)) && matches(r, ['productName', 'comment', 'user'], f.q)).slice().reverse();
  const avg = rows.length ? Math.round(rows.reduce((a, r) => a + Number(r.rating || 0), 0) / rows.length * 10) / 10 : 0; const replied = rows.filter(r => r.reply).length;
  return pageHead('Reviews', 'Read customer feedback on your products and reply as the seller.', `${exportActionButtons('reviews')}`) + partialErrors(['reviews']) +
    `<div class="metric-strip">${metric('Total reviews', num(rows.length))}${metric('Average rating', rows.length ? avg + ' ★' : '—')}${metric('Replied', num(replied))}${metric('Unanswered', num(rows.length - replied))}</div>
    <div class="toolbar"><div class="search-wrap">${icon('search')}<input class="input" placeholder="Search product or review text…" aria-label="Search reviews" value="${esc(f.q)}" oninput="setFilterValue('reviews','q',this.value)" onkeydown="if(event.key==='Enter')applyFilter('reviews')"></div><select class="input" aria-label="Filter by star rating" onchange="setFilterValue('reviews','rating',this.value);applyFilter('reviews')"><option value="All">All ratings</option>${[5, 4, 3, 2, 1].map(n => `<option value="${n}" ${String(f.rating) === String(n) ? 'selected' : ''}>${n} stars</option>`).join('')}</select><button class="btn ghost sm" onclick="applyFilter('reviews')">Search</button><span class="result-count">${filtered.length} review${filtered.length === 1 ? '' : 's'}</span></div>
    ${filtered.length ? `<div class="vendor-grid-2">${filtered.map((r, idx) => `<article class="review-card"><div class="review-top"><div><div class="cell-main">${esc(r.productName || r.productId || 'Product')}</div><div class="cell-sub">${esc(r.userName || r.user || 'Customer')} · ${esc(dateFmt(r.date))}</div></div><span class="review-stars" aria-label="${esc(r.rating)} out of 5 stars">${'★'.repeat(Math.max(0, Math.min(5, Math.round(Number(r.rating) || 0))))}${'☆'.repeat(Math.max(0, 5 - Math.round(Number(r.rating) || 0)))}</span></div><p class="review-text">${esc(r.comment || 'No comment provided.')}</p>${Array.isArray(r.images) && r.images.length ? `<div style="display:flex;gap:6px;flex-wrap:wrap;margin:8px 0">${r.images.map(u => `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer"><img decoding="async" src="${esc(u)}" alt="Review attachment" loading="lazy" style="width:54px;height:54px;object-fit:cover;border-radius:6px;border:1px solid var(--line)"></a>`).join('')}</div>` : ''}${r.reply ? `<div class="review-reply"><strong style="display:block;font-size:11px;color:var(--gold-dark);margin-bottom:3px">Seller response</strong>${esc(r.reply)}<div class="cell-sub" style="margin-top:4px">${esc(dateFmt(r.repliedAt))}</div></div>` : ''}<div class="report-actions" style="margin-top:12px"><button class="btn ${r.reply ? 'ghost' : 'primary'} sm" onclick="openReplyModal(${q(r.productId)},${Number(r.reviewIndex) || 0},${q(r.comment || '')})">${r.reply ? 'Edit reply' : 'Reply to review'}</button></div></article>`).join('')}</div>` : emptyBox('No reviews yet', 'Customer reviews for your products will appear here after purchase.', 'users')}` +
    renderVendorQa();
}
function renderVendorQa() {
  const qs = arr('questions').slice().reverse();
  return `<div class="panel" style="margin-top:18px"><div class="panel-head"><div><h2>Product questions</h2><p>Answer buyer questions about your products. Answered questions are published immediately.</p></div><span class="result-count">${qs.length} question${qs.length === 1 ? '' : 's'}</span></div>${qs.length ? `<div class="table-wrap"><table class="data"><thead><tr><th>Product</th><th>Customer question</th><th>Asked</th><th>Status</th><th>Answer</th><th>Action</th></tr></thead><tbody>${qs.map(qq => `<tr><td><div class="cell-main">${esc(qq.productName || qq.productId || '—')}</div><div class="cell-sub mono">${esc(qq.productId || '')}</div></td><td><div class="cell-main" style="font-weight:500">${esc(qq.question || '')}</div><div class="cell-sub">${esc(qq.userName || 'Customer')}</div></td><td class="cell-sub">${esc(dateFmt(qq.createdAt))}</td><td>${badge(qq.status || 'PENDING')}</td><td class="cell-sub">${qq.answer ? esc(qq.answer) : '—'}</td><td><button class="btn ${qq.answer ? 'ghost' : 'primary'} sm" onclick="openAnswerModal(${q(qq.id)})">${qq.answer ? 'Edit answer' : 'Answer'}</button></td></tr>`).join('')}</tbody></table></div>` : emptyBox('No product questions yet', 'Questions from customers about your products will appear here.', 'users')}</div>`;
}
function openAnswerModal(id) {
  const qq = arr('questions').find(x => x.id === id); if (!qq) return;
  openModal({ title: 'Answer product question', subtitle: qq.productName || qq.productId, body: `<form id="answerForm" onsubmit="submitAnswer(event,${q(id)})"><div class="field"><label>Customer question</label><div class="input" style="height:auto;padding:10px 12px;background:var(--paper-2);line-height:1.55">${esc(qq.question || '')}</div></div><div class="field"><label for="qaAnswer">Your answer</label><textarea class="input" id="qaAnswer" required placeholder="Answer the customer clearly and concisely…">${esc(qq.answer || '')}</textarea></div><p class="login-error" id="qaAnswerErr" role="alert"></p></form>`, footer: `<button class="btn ghost" onclick="closeModal()">Cancel</button><button class="btn primary" type="submit" form="answerForm">Publish answer</button>` });
}
async function submitAnswer(e, id) { e.preventDefault(); formError('qaAnswerErr', ''); const answer = $('qaAnswer').value.trim(); if (answer.length < 2) return formError('qaAnswerErr', 'Answer is required.'); try { await api('/api/vendor/questions/' + encodeURIComponent(id), { method: 'PUT', body: { answer } }); closeModal(); await refreshAfterMutation('Answer published'); } catch (err) { formError('qaAnswerErr', err.message); } }
function openReplyModal(productId, index, comment) {
  const r = arr('reviews').find(x => x.productId === productId && Number(x.reviewIndex) === Number(index));
  openModal({ title: 'Reply to review', subtitle: r ? (r.productName || productId) : productId, body: `<form id="replyForm" onsubmit="submitReply(event,${q(productId)},${Number(index) || 0})"><div class="field"><label>Customer review</label><div class="input" style="height:auto;padding:10px 12px;background:var(--paper-2);line-height:1.55">${esc((r && r.comment) || comment || '')}</div></div><div class="field"><label for="rvReply">Your reply</label><textarea class="input" id="rvReply" required placeholder="Thank the customer or clarify the issue…">${esc((r && r.reply) || '')}</textarea></div><p class="login-error" id="rvErr" role="alert"></p></form>`, footer: `<button class="btn ghost" onclick="closeModal()">Cancel</button><button class="btn primary" type="submit" form="replyForm">${r && r.reply ? 'Update reply' : 'Publish reply'}</button>` });
}
async function submitReply(e, productId, index) {
  e.preventDefault(); formError('rvErr', ''); const reply = $('rvReply').value.trim(); if (!reply) return formError('rvErr', 'Reply cannot be empty.');
  try { await api('/api/vendor/reviews/reply', { method: 'POST', body: { productId, reviewIndex: index, reply } }); closeModal(); await refreshAfterMutation('Reply published'); } catch (err) { formError('rvErr', err.message); }
}

/* ---------- Reports ---------- */
const VDATASETS = [
  { key: 'products', label: 'Products', desc: 'Catalogue with price, MRP, stock and moderation status.', icon: 'box', get: () => arr('products') },
  { key: 'inventory', label: 'Inventory', desc: 'Stock levels by SKU and warehouse.', icon: 'ledger', get: () => arr('inventory') },
  { key: 'orders', label: 'Vendor orders', desc: 'Sub-orders, customer, totals and fulfilment status.', icon: 'bag', get: () => vendorOrderRows().map(o => ({ orderId: o.orderId, subOrderId: o.subOrderId, customer: o.customer, status: o.status, subtotal: o.subtotal, commission: o.commission, payable: o.payable, paymentStatus: o.paymentStatus, createdAt: o.createdAt })) },
  { key: 'returns', label: 'Returns', desc: 'Return requests linked to your vendor orders.', icon: 'refresh', get: () => arr('returns') },
  { key: 'finance', label: 'Finance breakdown', desc: 'Subtotal, commission and payable per order.', icon: 'wallet', get: () => (Array.isArray(obj('finance').breakdown) ? obj('finance').breakdown : []) },
  { key: 'ledger', label: 'Ledger entries', desc: 'Double-entry postings against your vendor account.', icon: 'card', get: () => (Array.isArray(obj('finance').ledgerEntries) ? obj('finance').ledgerEntries : []) },
  { key: 'reviews', label: 'Reviews', desc: 'Customer ratings and seller responses.', icon: 'users', get: () => arr('reviews') },
  { key: 'promotions', label: 'Promotions', desc: 'Vendor promotional codes and settings.', icon: 'tag', get: () => arr('promotions') },
  { key: 'staff', label: 'Staff', desc: 'Team accounts with access to this store.', icon: 'shield', get: () => arr('staff') }
];
function renderReports() {
  const cards = VDATASETS.map(d => { const rows = d.get(); return `<div class="report-card"><div class="report-top"><span class="kpi-icon">${icon(d.icon)}</span><div><h3>${esc(d.label)}</h3></div></div><div class="report-count">${num(rows.length)}</div><p>${esc(d.desc)}</p><div class="report-actions"><button class="btn ghost sm" onclick="exportDataset(${q(d.key)},'csv')" ${rows.length ? '' : 'disabled'}>${icon('download')} CSV</button><button class="btn ghost sm" onclick="exportDataset(${q(d.key)},'pdf')" ${rows.length ? '' : 'disabled'}>${icon('printer')} PDF</button></div></div>`; }).join('');
  const fin = obj('finance');
  return pageHead('Reports & Exports', 'Download your store datasets and print a vendor snapshot.', `<button class="btn ghost" onclick="window.print()">${icon('printer')} Print snapshot</button><button class="btn primary" onclick="refreshData()">${icon('refresh')} Refresh data</button>`) + partialErrors(Object.keys(ENDPOINTS)) +
    vendorReportsCharts() +
    `<div class="report-grid" style="margin-bottom:18px">${cards}</div>
    <div class="panel"><div class="panel-head"><div><h2>Store snapshot</h2><p>Generated ${state.lastUpdated ? esc(dateFmt(state.lastUpdated)) : '—'}</p></div></div><div class="panel-body"><div class="metric-strip" style="margin:0">${metric('Gross sales', money(fin.gross || 0))}${metric('Net payable', money(fin.payable || 0))}${metric('Products', num(arr('products').length))}${metric('Orders', num(vendorOrderRows().length))}</div></div></div>`;
}
function exportActionButtons(key) {
  return `<button class="btn ghost" onclick="exportDataset(${q(key)},'csv')">${icon('download')} Export CSV</button><button class="btn ghost" onclick="exportDataset(${q(key)},'pdf')">${icon('printer')} Export PDF</button>`;
}
function exportDataset(key, format = 'csv') {
  const d = VDATASETS.find(x => x.key === key); if (!d) return toast('Unknown dataset', 'error');
  const rows = d.get(); const date = new Date().toISOString().slice(0, 10);
  if (format === 'pdf') exportRowsPdf('qvanto-vendor-' + key + '-' + date + '.pdf', rows, { title: 'Qvanto Vendor Studio — ' + d.label, subtitle: d.desc }, 'No records to export for ' + key);
  else exportRows('qvanto-vendor-' + key + '-' + date + '.csv', rows, 'No records to export for ' + key);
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

/* ---------- Store Settings ---------- */
function renderStore() {
  const s = obj('store'); const k = obj('kyc'); const st = obj('mfaStatus'); const sessions = arr('sessions');
  const btheme = ['obsidian', 'champagne', 'emerald', 'ivory'].includes(String(s.bannerTheme || '').toLowerCase()) ? String(s.bannerTheme).toLowerCase() : 'obsidian';
  if (state.errors.store && !state.data.store) return pageHead('Store Settings', 'Store profile and branding') + errorBox('Could not load store profile', state.errors.store);
  const mfaEnabled = !!st.enabled;
  return pageHead('Store Settings', 'Keep your store identity, KYC/bank details and account security up to date.', `<a class="btn ghost" href="/vendorStore/${esc(s.id || state.user?.vendorId || 'v1')}" target="_blank" rel="noopener">${icon('external')} Open storefront</a><button class="btn primary" type="submit" form="storeForm">${icon('check')} Save profile</button>`) + partialErrors(['store', 'kyc', 'mfaStatus', 'sessions']) +
    `<div class="grid-2" style="margin-bottom:18px"><div class="panel"><div class="panel-head"><div><h2>Store profile</h2><p>Visible to customers on your storefront</p></div></div><div class="panel-body"><form id="storeForm" onsubmit="submitStore(event)"><div class="field"><label for="stName">Store name</label><input class="input" id="stName" value="${esc(s.name || '')}" required></div><div class="form-grid"><div class="field"><label for="stCat">Category</label><input class="input" id="stCat" value="${esc(s.category || '')}" placeholder="Electronics"></div><div class="field"><label for="stPhone">Phone</label><input class="input" id="stPhone" value="${esc(s.phone || '')}" placeholder="+91 98765 43210"></div><div class="field"><label for="stEmail">Contact email</label><input class="input" id="stEmail" type="email" value="${esc(s.email || state.user?.email || '')}"></div><div class="field"><label for="stOwner">Owner</label><input class="input" id="stOwner" value="${esc(s.ownerEmail || state.user?.email || '')}" disabled></div></div><div class="field"><label for="stDesc">Store description</label><textarea class="input" id="stDesc" rows="4" placeholder="Tell customers about your store">${esc(s.description || '')}</textarea></div><div class="divider"></div><h3 style="font-size:13px;margin:0 0 2px">Storefront banner</h3><div class="form-grid"><div class="field"><label for="stTagline">Banner tagline</label><input class="input" id="stTagline" value="${esc(s.tagline || '')}" placeholder="e.g. Premium audio, curated for everyday listening" maxlength="140"></div><div class="field"><label for="stTheme">Banner style</label><select class="input" id="stTheme">${[['obsidian', 'Obsidian — dark cinematic'], ['champagne', 'Champagne — warm luxury'], ['emerald', 'Emerald — botanical'], ['ivory', 'Ivory — light editorial']].map(([v, l]) => `<option value="${v}" ${btheme === v ? 'selected' : ''}>${l}</option>`).join('')}</select></div></div><div class="field"><label for="stBannerImage">Banner image <span class="hint" style="display:inline">(optional — upload a file or paste a URL; overrides style background)</span></label><div class="vp-upload-row" style="margin-top:0"><input class="input" id="stBannerImage" value="${esc(s.bannerImage || '')}" placeholder="https://… or assets/…" maxlength="500" style="flex:1"><label class="btn ghost sm" for="stBannerUpload">Upload</label><input type="file" id="stBannerUpload" accept="image/png,image/jpeg,image/webp" style="display:none" onchange="uploadVendorStoreImage(this)"></div></div><p class="login-error" id="stErr" role="alert"></p></form></div></div>
    <div class="stack"><div class="vendor-banner has-image" style="${vendorBannerStyle(s)};min-height:170px;margin:0"><div class="store-row"><div class="store-avatar">${esc(initials(s.name || 'Store'))}</div><div><h2>${esc(s.name || 'Your Store')} <span style="color:#9ad8b3">✓</span></h2><div class="meta"><span>${esc(s.category || 'Category')}</span><span>★ ${esc(s.rating ?? '—')}</span><span>${s.verified ? 'Verified partner' : 'Verification pending'}</span></div></div></div></div><div class="panel"><div class="panel-head"><div><h2>Store metadata</h2><p>Managed by Qvanto admin</p></div></div><div class="panel-body"><dl class="kv"><dt>Vendor ID</dt><dd class="mono">${esc(s.id || state.user?.vendorId || '—')}</dd><dt>Verification</dt><dd>${badge(k.kycStatus || s.kycStatus || (s.verified ? 'APPROVED' : 'PENDING'))}</dd><dt>Rating</dt><dd>★ ${esc(s.rating ?? '—')}</dd><dt>Your role</dt><dd>${esc(state.user?.staffRole || 'Vendor team')}</dd></dl></div></div></div></div>
    <div class="grid-2" style="margin-bottom:18px"><div class="panel"><div class="panel-head"><div><h2>KYC, GST &amp; bank details</h2><p>Required for vendor verification and settlement payouts</p></div>${badge(k.kycStatus || 'PENDING')}</div><div class="panel-body"><form id="kycForm" onsubmit="submitVendorKyc(event)"><div class="form-grid"><div class="field"><label for="kyGstin">GSTIN</label><input class="input" id="kyGstin" value="${esc(k.gstin || '')}" placeholder="27AAAAA0000A1Z5" maxlength="15" style="text-transform:uppercase"></div><div class="field"><label for="kyPan">PAN</label><input class="input" id="kyPan" value="${esc(k.pan || '')}" placeholder="ABCDE1234F" maxlength="10" style="text-transform:uppercase"></div><div class="field"><label for="kyLegal">Legal business name</label><input class="input" id="kyLegal" value="${esc(k.legalName || '')}" placeholder="Registered entity name"></div><div class="field"><label for="kyBank">Bank name</label><input class="input" id="kyBank" value="${esc(k.bankName || '')}" placeholder="HDFC Bank"></div><div class="field"><label for="kyAccName">Account holder name</label><input class="input" id="kyAccName" value="${esc(k.bankAccountName || '')}" placeholder="As per bank records"></div><div class="field"><label for="kyAcc">Bank account number</label><input class="input" id="kyAcc" value="${esc(k.bankAccountNumber || '')}" placeholder="50100012345678" inputmode="numeric"></div><div class="field"><label for="kyIfsc">IFSC code</label><input class="input" id="kyIfsc" value="${esc(k.ifsc || '')}" placeholder="HDFC0001234" maxlength="11" style="text-transform:uppercase"></div></div><p class="login-error" id="kycErr" role="alert"></p><div class="table-actions"><button class="btn primary" type="submit">${icon('check')} Submit KYC details</button><span class="cell-sub">${k.kycSubmittedAt ? 'Submitted ' + esc(dateFmt(k.kycSubmittedAt)) : 'Not submitted yet'}</span></div></form></div></div>
    <div class="panel"><div class="panel-head"><div><h2>Account security</h2><p>Two-factor authentication and active sessions for your vendor account</p></div>${badge(mfaEnabled ? 'MFA ENABLED' : 'MFA OFF')}</div><div class="panel-body">${mfaEnabled ? `<p class="cell-sub">${num(st.recoveryCodesRemaining || 0)} recovery code(s) remaining.</p><div class="field" style="max-width:360px"><label for="vMfaDisable">Authenticator or recovery code</label><input class="input" id="vMfaDisable" placeholder="123456 or ABCD-1234"></div><button class="btn danger sm" onclick="vendorDisableMfa()">Disable MFA</button>` : `<div id="vMfaSetup"><button class="btn primary sm" onclick="vendorSetupMfa()">${icon('shield')} Set up authenticator</button></div>`}<div class="divider"></div><h3 style="font-size:13px;margin:0 0 4px">Active sessions</h3>${sessions.length ? sessions.map(x => `<div class="session-row" style="display:flex;justify-content:space-between;gap:10px;align-items:center;border-bottom:1px solid var(--line);padding:9px 0;font-size:12px"><div><strong>${esc(x.device || 'Unknown device')}</strong> ${x.current ? badge('CURRENT') : ''}<div class="cell-sub">${esc(x.ip || '')} · started ${esc(dateFmt(x.createdAt))}</div></div>${x.current ? '' : `<button class="btn ghost sm" onclick="vendorRevokeSession(${q(x.id)})">Revoke</button>`}</div>`).join('') : '<p class="cell-sub">No active sessions.</p>'}<button class="btn ghost sm" style="margin-top:10px" onclick="vendorRevokeOthers()">Sign out other sessions</button></div></div></div>`;
}
async function uploadVendorStoreImage(input) {
  const file = input && input.files && input.files[0]; if (!file) return; if (!/^image\/(png|jpeg|webp)$/.test(file.type)) { toast('Only JPG, PNG or WebP images are supported', 'error'); input.value = ''; return; } if (file.size > 2 * 1024 * 1024) { toast('Image exceeds 2 MB', 'error'); input.value = ''; return; }
  try { const data = await new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(String(fr.result)); fr.onerror = () => rej(new Error('Could not read image')); fr.readAsDataURL(file); }); const b64 = data.includes(',') ? data.split(',')[1] : data; const up = await api('/api/files', { method: 'POST', body: { filename: file.name, contentType: file.type, dataBase64: b64 } }); let u = up.url || ''; if (u.startsWith('/api/files/')) u = API + u; if (!u) throw new Error('Upload failed'); if ($('stBannerImage')) $('stBannerImage').value = u; toast('Banner image uploaded — save profile to apply'); } catch (err) { toast(err.message || 'Image upload failed', 'error'); } finally { input.value = ''; }
}
async function submitStore(e) {
  e.preventDefault(); formError('stErr', ''); const name = $('stName').value.trim(); if (!name) return formError('stErr', 'Store name is required.');
  try { await api('/api/vendor/store', { method: 'PUT', body: { name, category: $('stCat').value.trim(), description: $('stDesc').value.trim(), phone: $('stPhone').value.trim(), email: $('stEmail').value.trim(), tagline: ($('stTagline') || {}).value ? $('stTagline').value.trim() : '', bannerTheme: ($('stTheme') || {}).value || 'obsidian', bannerImage: ($('stBannerImage') || {}).value ? $('stBannerImage').value.trim() : '' } }); await refreshAfterMutation('Store settings saved'); } catch (err) { formError('stErr', err.message); }
}

/* ---------- Staff ---------- */
function renderStaff() {
  const rows = arr('staff'); const f = state.filters.staff; const filtered = rows.filter(u => matches(u, ['name', 'email', 'staffRole'], f.q));
  const owners = rows.filter(u => String(u.staffRole || '').toLowerCase() === 'owner').length;
  return pageHead('Staff', 'Invite team members with role-based write permissions (Owner/Manager full access; others scoped to their role).', `${exportActionButtons('staff')}<button class="btn primary" onclick="openStaffModal()">${icon('plus')} Add staff</button>`) + partialErrors(['staff']) +
    `<div class="metric-strip">${metric('Team members', num(rows.length))}${metric('Owners', num(owners))}${metric('Staff accounts', num(rows.length - owners))}${metric('Workspace', 'Vendor')}</div>
    <div class="panel"><div class="panel-head"><div class="toolbar" style="margin:0;flex:1"><div class="search-wrap">${icon('search')}<input class="input" placeholder="Search name, email, role…" aria-label="Search staff" value="${esc(f.q)}" oninput="setFilterValue('staff','q',this.value);renderContent()"></div></div><span class="result-count">${filtered.length} member${filtered.length === 1 ? '' : 's'}</span></div>
    ${filtered.length ? `<div class="table-wrap"><table class="data"><thead><tr><th>Team member</th><th>Role</th><th>Workspace access</th><th>Actions</th></tr></thead><tbody>${filtered.map(u => { const isOwner = String(u.staffRole || '').toLowerCase() === 'owner'; return `<tr><td><div class="cell-primary"><span class="avatar ${avatarTone(u.email)}">${esc(initials(u.name))}</span><div><div class="cell-main">${esc(u.name || '—')}</div><div class="cell-sub">${esc(u.email || '—')}</div></div></div></td><td>${badge(u.staffRole || 'Staff')}</td><td>${badge(u.role || 'vendor')}</td><td>${isOwner ? '<span class="cell-sub">Store owner</span>' : `<button class="btn danger sm" onclick="removeStaffPrompt(${q(u.email)})">${icon('trash')} Remove</button>`}</td></tr>`; }).join('')}</tbody></table></div>` : emptyBox('No team members found', 'Invite staff to help manage your products, orders and inventory.', 'users', `<button class="btn primary sm" onclick="openStaffModal()">Add staff</button>`)}</div>`;
}
function openStaffModal() {
  openModal({ title: 'Add staff member', subtitle: 'They can sign in at the Vendor Studio', body: `<form id="staffForm" onsubmit="submitStaff(event)"><div class="field"><label for="sfName">Full name</label><input class="input" id="sfName" placeholder="e.g. Priya Sharma" required></div><div class="field"><label for="sfEmail">Work email</label><input class="input" id="sfEmail" type="email" placeholder="staff@store.com" required></div><div class="form-grid"><div class="field"><label for="sfPass">Temporary password</label><input class="input" id="sfPass" type="password" minlength="6" placeholder="At least 6 characters" required></div><div class="field"><label for="sfRole">Role label</label><select class="input" id="sfRole">${['Manager', 'Catalog Manager', 'Orders Manager', 'Inventory Manager', 'Finance', 'Support', 'Staff'].map(r => `<option value="${r}">${r}</option>`).join('')}</select></div></div><p class="login-error" id="sfErr" role="alert"></p></form>`, footer: `<button class="btn ghost" onclick="closeModal()">Cancel</button><button class="btn primary" type="submit" form="staffForm">Create staff account</button>` });
}
async function submitStaff(e) {
  e.preventDefault(); formError('sfErr', ''); const name = $('sfName').value.trim(), email = $('sfEmail').value.trim().toLowerCase(), password = $('sfPass').value;
  if (!name || !email) return formError('sfErr', 'Name and email are required.'); if (password.length < 6) return formError('sfErr', 'Password must be at least 6 characters.');
  try { await api('/api/vendor/staff', { method: 'POST', body: { name, email, password, staffRole: $('sfRole').value } }); closeModal(); await refreshAfterMutation('Staff account created for ' + email); } catch (err) { formError('sfErr', err.message); }
}
function removeStaffPrompt(email) { const u = arr('staff').find(x => x.email === email); if (!u) return; openModal({ title: 'Remove staff member?', subtitle: u.name || email, body: `<p style="font-size:13px;line-height:1.6;color:var(--ink-2)">This revokes <strong>${esc(email)}</strong>'s access to your vendor workspace. Their sessions will be invalidated immediately.</p>`, footer: `<button class="btn ghost" onclick="closeModal()">Keep access</button><button class="btn danger" onclick="removeStaff(${q(email)})">${icon('trash')} Remove staff</button>` }); }
async function removeStaff(email) { try { await api('/api/vendor/staff/' + encodeURIComponent(email), { method: 'DELETE' }); closeModal(); await refreshAfterMutation('Staff member removed'); } catch (err) { toast(err.message, 'error'); } }


/* ---------- Vendor KYC / Security / Growth Programs ---------- */
async function submitVendorKyc(e) {
  e.preventDefault(); formError('kycErr', '');
  const body = { gstin: $('kyGstin').value.trim().toUpperCase(), pan: $('kyPan').value.trim().toUpperCase(), legalName: $('kyLegal').value.trim(), bankName: $('kyBank').value.trim(), bankAccountName: $('kyAccName').value.trim(), bankAccountNumber: $('kyAcc').value.trim(), ifsc: $('kyIfsc').value.trim().toUpperCase() };
  try { await api('/api/vendor/kyc', { method: 'PUT', body }); await refreshAfterMutation('KYC details submitted for review'); } catch (err) { formError('kycErr', err.message); }
}
async function vendorSetupMfa() { try { const d = await api('/api/auth/mfa/setup', { method: 'POST', body: {} }); const box = $('vMfaSetup'); box.innerHTML = `<p class="cell-sub" style="line-height:1.6">Add this secret to your authenticator app:</p><div class="mono" style="font-size:18px;letter-spacing:.12em;padding:10px 12px;border:1px dashed var(--line);border-radius:8px;background:var(--paper-2);margin:8px 0;word-break:break-all">${esc(d.secret)}</div><div class="field" style="max-width:300px"><label for="vMfaCode">6-digit code</label><input class="input" id="vMfaCode" inputmode="numeric" maxlength="6" placeholder="123456"></div><button class="btn primary sm" onclick="vendorEnableMfa()">Verify &amp; enable</button>`; } catch (err) { toast(err.message, 'error'); } }
async function vendorEnableMfa() { const code = ($('vMfaCode') || {}).value || ''; if (!/^\d{6}$/.test(code.trim())) return toast('Enter the 6-digit code', 'error'); try { const d = await api('/api/auth/mfa/enable', { method: 'POST', body: { code: code.trim() } }); if (d.recoveryCodes) openModal({ title: 'Save your recovery codes', subtitle: 'Shown once · store securely', body: `<div class="notice">Each code works once if you lose your authenticator.</div><div class="mono" style="line-height:2;font-size:14px">${d.recoveryCodes.map(esc).join('<br>')}</div>`, footer: `<button class="btn primary" onclick="closeModal()">I have saved them</button>` }); await refreshAfterMutation('MFA enabled'); } catch (err) { toast(err.message, 'error'); } }
async function vendorDisableMfa() { const code = ($('vMfaDisable') || {}).value || ''; if (!code.trim()) return toast('Enter an authenticator or recovery code', 'error'); try { await api('/api/auth/mfa/disable', { method: 'POST', body: { code: code.trim() } }); await refreshAfterMutation('MFA disabled'); } catch (err) { toast(err.message, 'error'); } }
async function vendorRevokeSession(id) { try { await api('/api/auth/sessions/' + encodeURIComponent(id), { method: 'DELETE' }); await refreshAfterMutation('Session revoked'); } catch (err) { toast(err.message, 'error'); } }
async function vendorRevokeOthers() { try { const r = await api('/api/auth/sessions/others', { method: 'DELETE' }); await refreshAfterMutation('Signed out ' + (r.revoked || 0) + ' session(s)'); } catch (err) { toast(err.message, 'error'); } }

function renderPrograms() {
  const b = obj('b2bPrograms'), rfqs = Array.isArray(b.rfqs) ? b.rfqs : [], quotes = Array.isArray(b.quotes) ? b.quotes : [], pos = Array.isArray(b.pos) ? b.pos : [], tiers = Array.isArray(b.tiers) ? b.tiers : [];
  const auctions = arr('auctionsPrograms'), ads = arr('adsCampaigns');
  const ds = obj('dropshipPrograms'), suppliers = Array.isArray(ds.suppliers) ? ds.suppliers : [], dsOrders = Array.isArray(ds.orders) ? ds.orders : [];
  const vendorId = state.user?.vendorId || 'v1'; const email = state.user?.email || 'vendor@qvanto.com';
  return pageHead('Growth Programs', 'Quote B2B RFQs, publish auctions, manage ads and route dropship orders.', `<button class="btn ghost" onclick="refreshData()">${icon('refresh')} Refresh</button>`) + partialErrors(['b2bPrograms', 'auctionsPrograms', 'adsCampaigns', 'dropshipPrograms']) +
    `<div class="metric-strip">${metric('Open RFQs', num(rfqs.length))}${metric('My quotes', num(quotes.length))}${metric('My POs', num(pos.length))}${metric('Auctions', num(auctions.length))}${metric('Ad campaigns', num(ads.length))}${metric('Dropship orders', num(dsOrders.length))}</div>
    <div class="panel" style="margin-bottom:18px"><div class="panel-head"><div><h2>B2B RFQs &amp; quotations</h2><p>Submit unit prices and lead times to buyer requests</p></div><span class="result-count">${rfqs.length} RFQ · ${pos.length} PO</span></div>${rfqs.length ? `<div class="table-wrap"><table class="data"><thead><tr><th>RFQ</th><th>Title</th><th>Buyer</th><th>Qty</th><th>Status</th><th>My quote</th><th>Action</th></tr></thead><tbody>${rfqs.slice().reverse().map(r => { const my = (r.quotes || []).find(x => x.vendorId === vendorId); return `<tr><td class="mono">${esc(r.id || '')}</td><td>${esc(r.title || '')}</td><td class="cell-sub">${esc(r.buyer || '')}</td><td class="num">${num(r.qty || 0)}</td><td>${badge(r.status || 'OPEN')}</td><td class="num">${my ? money(my.unitPrice || 0) + ' · ' + num(my.leadTimeDays || 7) + 'd ' + badge(my.status || 'SUBMITTED') : '—'}</td><td>${['OPEN', 'QUOTED'].includes(String(r.status)) && !my ? `<button class="btn primary sm" onclick="openQuoteModal(${q(r.id)})">Submit quote</button>` : '<span class="cell-sub">—</span>'}</td></tr>`; }).join('')}</tbody></table></div>` : emptyBox('No B2B RFQs yet', 'Buyer requests for quotes will appear here for you to price.', 'bag')}</div>
    <div class="grid-2" style="margin-bottom:18px"><div class="panel"><div class="panel-head"><div><h2>Purchase orders</h2><p>Orders awarded to your quotes</p></div><span class="result-count">${pos.length} PO${pos.length === 1 ? '' : 's'}</span></div>${pos.length ? `<div class="table-wrap"><table class="data"><thead><tr><th>PO</th><th>RFQ</th><th>Buyer</th><th>Qty</th><th>Unit price</th><th>Total</th><th>Status</th></tr></thead><tbody>${pos.map(p => `<tr><td class="mono">${esc(p.id || '')}</td><td class="mono">${esc(p.rfqId || '')}</td><td class="cell-sub">${esc(p.buyer || '')}</td><td class="num">${num(p.qty || 0)}</td><td class="num">${money(p.unitPrice || 0)}</td><td class="num"><strong>${money(p.total || 0)}</strong></td><td>${badge(p.status || 'CREATED')}</td></tr>`).join('')}</tbody></table></div>` : `<div class="panel-body"><p class="muted" style="font-size:12px">No purchase orders yet.</p></div>`}</div>
    <div class="panel"><div class="panel-head"><div><h2>My tier prices</h2><p>MOQ pricing shared by admin</p></div><span class="result-count">${tiers.length} tier${tiers.length === 1 ? '' : 's'}</span></div>${tiers.length ? `<div class="table-wrap"><table class="data"><thead><tr><th>SKU</th><th>Min qty</th><th>Unit price</th></tr></thead><tbody>${tiers.map(t => `<tr><td class="mono">${esc(t.sku || '')}</td><td class="num">${num(t.minQty || 0)}</td><td class="num">${money(t.unitPrice || 0)}</td></tr>`).join('')}</tbody></table></div>` : `<div class="panel-body"><p class="muted" style="font-size:12px">No tier prices configured.</p></div>`}</div></div>
    <div class="panel" style="margin-bottom:18px"><div class="panel-head"><div><h2>Auctions</h2><p>Publish lots and monitor bids</p></div><button class="btn primary sm" onclick="openVendorAuctionModal()">${icon('plus')} New auction</button></div>${auctions.length ? `<div class="table-wrap"><table class="data"><thead><tr><th>Lot</th><th>Starting price</th><th>Current bid</th><th>Min increment</th><th>Status</th><th>Ends</th><th>Winner / order</th></tr></thead><tbody>${auctions.map(a => `<tr><td><div class="cell-main">${esc(a.title || '')}</div><div class="cell-sub mono">${esc(a.id || '')}</div></td><td class="num">${money(a.startingPrice || 0)}</td><td class="num"><strong>${a.currentBid != null ? money(a.currentBid) : '—'}</strong></td><td class="num">${money(a.minIncrement || 0)}</td><td>${badge(a.status || 'SCHEDULED')} ${a.settled ? badge('SETTLED') : ''}</td><td class="cell-sub">${esc(dateFmt(a.endsAt))}</td><td class="cell-sub">${esc(a.winnerUserId || a.currentBidderUserId || '—')}${a.orderId ? '<br><span class="mono">' + esc(a.orderId) + '</span>' : ''}</td></tr>`).join('')}</tbody></table></div>` : emptyBox('No auctions yet', 'Create a lot for buyers to bid on.', 'clock')}</div>
    <div class="grid-2" style="margin-bottom:18px"><div class="panel"><div class="panel-head"><div><h2>Sponsored ads</h2><p>Promote products with capped budgets</p></div><button class="btn primary sm" onclick="openVendorAdModal()">${icon('plus')} New campaign</button></div>${ads.length ? `<div class="table-wrap"><table class="data"><thead><tr><th>Campaign</th><th>Budget</th><th>Spent</th><th>Clicks</th><th>Status</th><th>Action</th></tr></thead><tbody>${ads.map(c => `<tr><td><div class="cell-main">${esc(c.name || '')}</div><div class="cell-sub mono">${esc(c.id || '')}</div></td><td class="num">${money(c.budget || 0)}</td><td class="num">${money(c.spent || 0)}</td><td class="num">${num(c.clicks || 0)}</td><td>${badge(c.status || 'ACTIVE')}</td><td><button class="btn ghost sm" onclick="toggleVendorAd(${q(c.id)},'${c.status === 'ACTIVE' ? 'PAUSED' : 'ACTIVE'}')">${c.status === 'ACTIVE' ? 'Pause' : 'Activate'}</button></td></tr>`).join('')}</tbody></table></div>` : emptyBox('No ad campaigns yet', 'Create a sponsored campaign to promote your products.', 'trend')}</div>
    <div class="panel"><div class="panel-head"><div><h2>Dropship</h2><p>Connect suppliers and route orders</p></div><div class="table-actions"><button class="btn ghost sm" onclick="openVendorSupplierModal()">${icon('plus')} Supplier</button><button class="btn primary sm" onclick="openVendorForwardModal()">${icon('plus')} Forward order</button></div></div><div class="panel-body"><div class="table-wrap"><table class="data"><thead><tr><th>Supplier</th><th>Status</th><th>Created</th></tr></thead><tbody>${suppliers.length ? suppliers.map(x => `<tr><td><div class="cell-main">${esc(x.name || x.id || '')}</div><div class="cell-sub mono">${esc(x.id || '')}</div></td><td>${badge(x.status || 'CONNECTED')}</td><td class="cell-sub">${esc(dateFmt(x.createdAt))}</td></tr>`).join('') : '<tr><td colspan="3" class="muted">No dropship suppliers yet.</td></tr>'}</tbody></table></div><div class="divider"></div><div class="table-wrap"><table class="data"><thead><tr><th>Dropship order</th><th>Supplier</th><th>Order</th><th>Status</th><th>Tracking</th><th>Action</th></tr></thead><tbody>${dsOrders.length ? dsOrders.map(x => `<tr><td class="mono">${esc(x.id || '')}</td><td>${esc(x.supplierId || '—')}</td><td class="mono">${esc(x.orderId || '—')}</td><td>${badge(x.status || 'FORWARDED')}</td><td class="mono">${esc(x.trackingNumber || '—')}</td><td><button class="btn ghost sm" onclick="vendorDropshipStatus(${q(x.id)})">Update</button></td></tr>`).join('') : '<tr><td colspan="6" class="muted">No dropship orders forwarded yet.</td></tr>'}</tbody></table></div></div></div>`;
}
function openQuoteModal(rfqId) { openModal({ title: 'Submit B2B quote', subtitle: rfqId, body: `<form id="quoteForm" onsubmit="submitQuote(event,${q(rfqId)})"><div class="form-grid"><div class="field"><label for="qtPrice">Unit price (₹)</label><input class="input" id="qtPrice" type="number" min="0.01" step="0.01" required></div><div class="field"><label for="qtLead">Lead time (days)</label><input class="input" id="qtLead" type="number" min="1" step="1" value="7" required></div></div><p class="login-error" id="qtErr" role="alert"></p></form>`, footer: `<button class="btn ghost" onclick="closeModal()">Cancel</button><button class="btn primary" type="submit" form="quoteForm">Submit quote</button>` }); }
async function submitQuote(e, rfqId) { e.preventDefault(); formError('qtErr', ''); try { await api('/api/b2b/rfq/' + encodeURIComponent(rfqId) + '/quotes', { method: 'POST', body: { vendorId: state.user?.vendorId || 'v1', unitPrice: Number($('qtPrice').value), leadTimeDays: Number($('qtLead').value) || 7 } }); closeModal(); await refreshAfterMutation('Quote submitted'); } catch (err) { formError('qtErr', err.message); } }
function openVendorAuctionModal() { openModal({ title: 'New auction lot', subtitle: 'Publish to the Exchange', body: `<form id="vAuctionForm" onsubmit="submitVendorAuction(event)"><div class="field"><label for="vaTitle">Auction title</label><input class="input" id="vaTitle" placeholder="e.g. Limited Edition Headphones" required></div><div class="form-grid"><div class="field"><label for="vaStart">Starting price (₹)</label><input class="input" id="vaStart" type="number" min="1" step="1" value="1000" required></div><div class="field"><label for="vaInc">Min increment (₹)</label><input class="input" id="vaInc" type="number" min="1" step="1" value="100" required></div><div class="field"><label for="vaBuy">Buy now (₹ optional)</label><input class="input" id="vaBuy" type="number" min="1" step="1" placeholder="Optional"></div><div class="field"><label for="vaHours">Duration (hours)</label><input class="input" id="vaHours" type="number" min="0.1" step="0.5" value="24" required></div></div><p class="login-error" id="vaErr" role="alert"></p></form>`, footer: `<button class="btn ghost" onclick="closeModal()">Cancel</button><button class="btn primary" type="submit" form="vAuctionForm">Publish auction</button>` }); }
async function submitVendorAuction(e) { e.preventDefault(); formError('vaErr', ''); const body = { title: $('vaTitle').value.trim(), sellerUserId: state.user?.email || 'vendor@qvanto.com', startingPrice: Number($('vaStart').value), minIncrement: Number($('vaInc').value), endsInMs: Math.round(Number($('vaHours').value) * 3600000) }; if ($('vaBuy').value) body.buyNowPrice = Number($('vaBuy').value); try { await api('/api/auctions2', { method: 'POST', body }); closeModal(); await refreshAfterMutation('Auction published'); } catch (err) { formError('vaErr', err.message); } }
function openVendorAdModal() { openModal({ title: 'New ad campaign', subtitle: 'Promote your products', body: `<form id="vAdForm" onsubmit="submitVendorAd(event)"><div class="field"><label for="vadName">Campaign name</label><input class="input" id="vadName" placeholder="e.g. Earbuds Boost" required></div><div class="form-grid"><div class="field"><label for="vadType">Placement</label><select class="input" id="vadType"><option value="SPONSORED_PRODUCT">Sponsored product</option><option value="BRAND">Brand</option><option value="CATEGORY">Category</option></select></div><div class="field"><label for="vadBudget">Budget (₹)</label><input class="input" id="vadBudget" type="number" min="1" step="1" value="2000" required></div><div class="field"><label for="vadCpc">CPC (₹)</label><input class="input" id="vadCpc" type="number" min="0.5" step="0.5" value="5" required></div></div><p class="login-error" id="vadErr" role="alert"></p></form>`, footer: `<button class="btn ghost" onclick="closeModal()">Cancel</button><button class="btn primary" type="submit" form="vAdForm">Create campaign</button>` }); }
async function submitVendorAd(e) { e.preventDefault(); formError('vadErr', ''); try { await api('/api/ads/campaigns', { method: 'POST', body: { name: $('vadName').value.trim(), type: $('vadType').value, budget: Number($('vadBudget').value), cpc: Number($('vadCpc').value), vendorId: state.user?.vendorId || 'v1' } }); closeModal(); await refreshAfterMutation('Ad campaign created'); } catch (err) { formError('vadErr', err.message); } }
async function toggleVendorAd(id, status) { try { await api('/api/ads/campaigns/' + encodeURIComponent(id), { method: 'PUT', body: { status } }); await refreshAfterMutation('Campaign ' + status.toLowerCase()); } catch (err) { toast(err.message, 'error'); } }
function openVendorSupplierModal() { openModal({ title: 'Add dropship supplier', subtitle: 'Connected fulfilment partner', body: `<form id="vSupForm" onsubmit="submitVendorSupplier(event)"><div class="field"><label for="vsName">Supplier name</label><input class="input" id="vsName" placeholder="e.g. Mumbai Fulfilment Hub" required></div><p class="login-error" id="vsErr" role="alert"></p></form>`, footer: `<button class="btn ghost" onclick="closeModal()">Cancel</button><button class="btn primary" type="submit" form="vSupForm">Add supplier</button>` }); }
async function submitVendorSupplier(e) { e.preventDefault(); formError('vsErr', ''); try { await api('/api/dropship/suppliers', { method: 'POST', body: { name: $('vsName').value.trim(), vendorId: state.user?.vendorId || 'v1' } }); closeModal(); await refreshAfterMutation('Supplier added'); } catch (err) { formError('vsErr', err.message); } }
function openVendorForwardModal() { const sups = ((obj('dropshipPrograms').suppliers) || []); openModal({ title: 'Forward order to supplier', subtitle: 'Dropship fulfilment', body: `<form id="vFwdForm" onsubmit="submitVendorForward(event)"><div class="field"><label for="vfSup">Supplier</label><select class="input" id="vfSup">${sups.map(s => `<option value="${esc(s.id)}">${esc(s.name || s.id)} · ${esc(s.id)}</option>`).join('') || '<option value="">Add a supplier first</option>'}</select></div><div class="field"><label for="vfOrder">Order ID</label><input class="input" id="vfOrder" placeholder="QV-100001" required></div><p class="login-error" id="vfErr" role="alert"></p></form>`, footer: `<button class="btn ghost" onclick="closeModal()">Cancel</button><button class="btn primary" type="submit" form="vFwdForm">Forward order</button>` }); }
async function submitVendorForward(e) { e.preventDefault(); formError('vfErr', ''); try { await api('/api/dropship/forward', { method: 'POST', body: { supplierId: $('vfSup').value, orderId: $('vfOrder').value.trim() } }); closeModal(); await refreshAfterMutation('Order forwarded'); } catch (err) { formError('vfErr', err.message); } }
async function vendorDropshipStatus(id) { const status = prompt('Dropship status:', 'SHIPPED'); if (!status) return; try { await api('/api/dropship/orders/' + encodeURIComponent(id) + '/status', { method: 'PUT', body: { status: status.toUpperCase() } }); await refreshAfterMutation('Dropship order updated'); } catch (err) { toast(err.message, 'error'); } }

/* ---------- Boot ---------- */
function init() {
  $('loginForm').addEventListener('submit', submitLogin);
  const onVendorRoute = () => { if (!$('appView').hidden) { parsePathTab(); renderSidebar(); renderTopbar(); renderContent(); } };
  window.addEventListener('popstate', onVendorRoute);
  window.addEventListener('hashchange', () => { if (migrateLegacyHash()) onVendorRoute(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeModal(); closeMobileNav(); } });
  migrateLegacyHash(); parsePathTab();
  if (state.token && state.user && isVendorRole(state.user.role) && (state.user.vendorId || ['admin', 'super_admin'].includes(String(state.user.role).toLowerCase()))) {
    state.loading = true; showApp(); loadAllData(true, false);
  } else {
    state.token = ''; state.user = null; localStorage.removeItem(TOKEN_KEY); localStorage.removeItem(USER_KEY); localStorage.removeItem(REFRESH_KEY); showLogin();
  }
}
init();
