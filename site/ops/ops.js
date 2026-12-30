'use strict';
/* Qvanto Admin — separate control center at /admin */
const API = (window.QVANTO_API_BASE != null ? window.QVANTO_API_BASE : (location.protocol === 'https:' ? location.origin : 'http://localhost:8080')).replace(/\/$/, '');
const TOKEN_KEY = 'qv_ops_token';
const REFRESH_KEY = TOKEN_KEY + '_refresh';
const USER_KEY = 'qv_ops_user';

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

const OPS_ROLES = ['support', 'finance', 'logistics', 'warehouse', 'kyc', 'moderation', 'risk'];
const ADMIN_ROLES = ['admin', 'super_admin'];
const ALL_ROLES = [...ADMIN_ROLES, ...OPS_ROLES];
const WORKSPACES = {
  overview: { label: 'Operations Overview', icon: 'grid', roles: ALL_ROLES, desc: 'Role-scoped operations snapshot and workspace launcher.' },
  support: { label: 'Support Desk', icon: 'users', roles: ['support', ...ADMIN_ROLES], desc: 'Customer support tickets, assignment, escalation and return requests.' },
  finance: { label: 'Finance Ops', icon: 'wallet', roles: ['finance', ...ADMIN_ROLES], desc: 'Payment monitoring, refunds, reconciliation and double-entry ledger.' },
  recovery: { label: 'Recovery Ops', icon: 'trend', roles: ['support', 'risk', ...ADMIN_ROLES], desc: 'Recovery delivery queue, retries, suppressions and provider readiness.' },
  logistics: { label: 'Logistics', icon: 'truck', roles: ['logistics', ...ADMIN_ROLES], desc: 'Create shipments, update tracking and manage delivery exceptions.' },
  warehouse: { label: 'Warehouse', icon: 'box', roles: ['warehouse', ...ADMIN_ROLES], desc: 'Stock levels, warehouses, adjustments, transfers and low-stock alerts.' },
  kyc: { label: 'KYC Verification', icon: 'shield', roles: ['kyc', ...ADMIN_ROLES], desc: 'Vendor verification queues with approve and reject decisions.' },
  moderation: { label: 'Product Moderation', icon: 'check', roles: ['moderation', ...ADMIN_ROLES], desc: 'Review seller products and keep the marketplace catalogue healthy.' },
  risk: { label: 'Risk & Audit', icon: 'alert', roles: ['risk', ...ADMIN_ROLES], desc: 'Advisory risk signals and the immutable audit trail.' },
  security: { label: 'Security', icon: 'shield', roles: ALL_ROLES, desc: 'Two-factor authentication, active sessions and password.' }
};
const ENDPOINTS_BY_TAB = {
  overview: { summary: '/api/ops/summary' },
  support: { summary: '/api/ops/summary', tickets: '/api/support/tickets', returns: '/api/returns' },
  finance: { summary: '/api/ops/summary', payments: '/api/payments', recon: '/api/admin/finance/reconciliation', ledger: '/api/admin/finance/ledger', settlements: '/api/admin/finance/settlements', payoutRequests: '/api/admin/finance/payout-requests' },
  recovery: { overview: '/api/ops/recovery/overview', messages: '/api/ops/recovery/messages?page=1&pageSize=20', suppressions: '/api/ops/recovery/suppressions' },
  logistics: { summary: '/api/ops/summary', shipments: '/api/shipments', orders: '/api/admin/orders' },
  warehouse: { summary: '/api/ops/summary', inventory: '/api/inventory', warehouses: '/api/warehouses', movements: '/api/inventory/movements', alerts: '/api/inventory/alerts', cycleCounts: '/api/inventory/cycle-counts' },
  kyc: { summary: '/api/ops/summary', kyc: '/api/admin/kyc' },
  moderation: { summary: '/api/ops/summary', products: '/api/admin/moderation/products' },
  risk: { summary: '/api/ops/summary', risk: '/api/ops/risk', audit: '/api/admin/audit-logs', kyc: '/api/admin/kyc', products: '/api/admin/moderation/products', payments: '/api/payments' },
  security: { summary: '/api/ops/summary', mfaStatus: '/api/auth/mfa/status', sessions: '/api/auth/sessions' }
};
const HOME_BY_ROLE = { support: 'support', finance: 'finance', logistics: 'logistics', warehouse: 'warehouse', kyc: 'kyc', moderation: 'moderation', risk: 'risk' };
const state = {
  token: localStorage.getItem(TOKEN_KEY) || '',
  user: (() => { try { return JSON.parse(localStorage.getItem(USER_KEY) || 'null'); } catch (e) { return null; } })(),
  tab: 'overview', data: {}, errors: {}, loading: false, refreshing: false, lastUpdated: null,
  filters: {
    support: { q: '', tstatus: 'All', rstatus: 'All', page: 1 },
    finance: { q: '', status: 'All', method: 'All', page: 1 },
    logistics: { q: '', status: 'All', page: 1 },
    warehouse: { q: '', warehouse: 'All', page: 1 },
    kyc: { q: '', status: 'All', page: 1 },
    moderation: { q: '', cat: 'All', status: 'All', page: 1 },
    risk: { q: '', action: 'All', page: 1 },
    recovery: { q: '', status: 'All', channel: 'All', page: 1 }
  }
};
const roleOf = () => String(state.user?.role || '').toLowerCase();
const allowedTabs = () => Object.keys(WORKSPACES).filter(k => (WORKSPACES[k].roles || []).includes(roleOf()));
const isAdminOps = () => ADMIN_ROLES.includes(roleOf());
const roleHome = () => HOME_BY_ROLE[roleOf()] || 'overview';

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


/* ---------- Ops API & auth ---------- */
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
  document.title = 'Sign in · Qvanto Operations'; closeModal(); const email = $('opsEmail'); if (email) setTimeout(() => email.focus(), 60);
}
function showApp() {
  $('loginView').hidden = true; $('appView').hidden = false; document.title = (WORKSPACES[state.tab]?.label || 'Operations') + ' · Qvanto Operations';
  renderSidebar(); renderTopbar(); renderContent();
}
function opsPathFor(tab) { return tab === 'overview' ? '/ops/overview' : '/ops/' + tab; }
function migrateLegacyHash() { const raw = (location.hash || '').replace(/^#\/?/, ''); if (!raw) return false; const qi = raw.indexOf('?'); const tab = decodeURIComponent(qi >= 0 ? raw.slice(0, qi) : raw); if (!WORKSPACES[tab] || !allowedTabs().includes(tab)) return false; history.replaceState(null, '', opsPathFor(tab) + (qi >= 0 ? raw.slice(qi) : '')); return true; }
function parsePathTab() { const parts = (location.pathname || '/').replace(/^\/+|\/+$/g, '').split('/').filter(Boolean); const seg = parts[1] ? decodeURIComponent(parts[1]) : ''; if (WORKSPACES[seg] && allowedTabs().includes(seg)) state.tab = seg; else if (!allowedTabs().includes(state.tab)) state.tab = roleHome(); else if (seg) state.tab = roleHome(); if (seg && (!WORKSPACES[seg] || !allowedTabs().includes(seg))) history.replaceState(null, '', opsPathFor(state.tab)); return state.tab; }
function parseHashTab() { return parsePathTab(); }
async function submitLogin(e) {
  e.preventDefault(); const email = $('opsEmail').value.trim(), password = $('opsPassword').value; const btn = $('loginBtn'), errEl = $('loginError'); errEl.textContent = ''; errEl.setAttribute('role', 'alert'); const emEl = $('opsEmail'), pwEl = $('opsPassword'); [emEl, pwEl].forEach(i => i && i.removeAttribute('aria-invalid'));
  if (!email || !password) { errEl.textContent = 'Enter your email and password.'; const bad = !email ? emEl : pwEl; if (bad) { bad.setAttribute('aria-invalid', 'true'); bad.focus(); } return; }
  btn.disabled = true; btn.textContent = 'Signing in…';
  try {
    const d = await api('/api/auth/login', { method: 'POST', body: { email, password }, noAuthRedirect: true });
    if (!d || !d.token || !d.user) throw new Error('Unexpected login response');
    if (!ALL_ROLES.includes(String(d.user.role || '').toLowerCase())) { await api('/api/auth/logout', { method: 'POST', headers: { Authorization: 'Bearer ' + d.token } }).catch(() => {}); throw new Error('Operations workspace access required.'); }
    state.token = d.token; state.user = d.user; localStorage.setItem(TOKEN_KEY, d.token); localStorage.setItem(USER_KEY, JSON.stringify(d.user)); localStorage.removeItem(REFRESH_KEY);
    $('opsPassword').value = ''; state.tab = roleHome(); parsePathTab();
    const opsTarget = opsPathFor(state.tab); if (location.pathname !== opsTarget) history.replaceState(null, '', opsTarget);
    showApp(); await loadWorkspace(state.tab, true, false);
  } catch (err) { errEl.textContent = err.message || 'Sign in failed.'; errEl.setAttribute('role', 'alert'); const pwEl = $('opsPassword'); if (pwEl) { pwEl.setAttribute('aria-invalid', 'true'); pwEl.focus(); } }
  finally { btn.disabled = false; btn.textContent = 'Sign in to Operations'; }
}
async function logout() {
  try { await api('/api/auth/logout', { method: 'POST', body: { refreshToken: localStorage.getItem(REFRESH_KEY) || '' }, noAuthRedirect: true }); } catch (e) {}
  state.token = ''; state.user = null; state.data = {}; state.errors = {}; state.loading = false; localStorage.removeItem(TOKEN_KEY); localStorage.removeItem(USER_KEY);
  closeMobileNav(); showLogin('You have been signed out safely.');
}
async function loadWorkspace(tab, initial = false, notify = true) {
  if (!allowedTabs().includes(tab)) tab = roleHome(); state.tab = tab;
  const entries = Object.entries(ENDPOINTS_BY_TAB[tab] || {});
  if (initial) { state.loading = true; state.errors = {}; renderContent(); }
  else { state.refreshing = true; renderTopbar(); }
  const results = await Promise.all(entries.map(async ([key, path]) => { try { return [key, true, await api(path)]; } catch (e) { return [key, false, e.message || 'Failed']; } }));
  if (!state.token) return;
  state.errors = {};
  for (const [key, ok, val] of results) { if (ok) state.data[key] = val; else state.errors[key] = val; }
  state.loading = false; state.refreshing = false; state.lastUpdated = new Date();
  renderSidebar(); renderTopbar(); renderContent();
  if (notify && !initial) toast('Workspace refreshed');
}
function refreshData() { loadWorkspace(state.tab, false, true); }
async function reloadCurrent(message) { if (message) toast(message); await loadWorkspace(state.tab, false, false); }

/* ---------- Shell ---------- */
function closeMobileNav() { $('appView').classList.remove('sidebar-open'); }
function openMobileNav() { $('appView').classList.add('sidebar-open'); }
function setTab(tab) {
  if (!WORKSPACES[tab] || !allowedTabs().includes(tab)) return;
  state.tab = tab; const opsTarget = opsPathFor(tab); if (location.pathname !== opsTarget) history.pushState(null, '', opsTarget);
  closeMobileNav(); closeModal(); document.title = WORKSPACES[tab].label + ' · Qvanto Operations';
  renderSidebar(); renderTopbar(); loadWorkspace(tab, true, false); window.scrollTo(0, 0);
}
function renderSidebar() {
  const user = state.user || { name: 'Operations', role: 'support' }; const tabs = allowedTabs();
  const items = tabs.filter(t => t !== 'overview').map(id => `<button class="nav-item ${state.tab === id ? 'active' : ''}" onclick="setTab(${q(id)})" ${state.tab === id ? 'aria-current="page"' : ''}>${icon(WORKSPACES[id].icon)}<span>${esc(WORKSPACES[id].label)}</span></button>`).join('');
  $('sidebar').innerHTML = `<div class="sidebar-head"><button class="sidebar-logo" onclick="setTab('overview')">QVANTO<span>.</span></button><span class="sidebar-tag">Ops</span></div>
    <div class="sidebar-nav"><div class="nav-group"><div class="nav-label">Workspace</div><button class="nav-item ${state.tab === 'overview' ? 'active' : ''}" onclick="setTab('overview')" ${state.tab === 'overview' ? 'aria-current="page"' : ''}>${icon('grid')}<span>Operations Overview</span></button></div>
    <div class="nav-group"><div class="nav-label">${isAdminOps() ? 'All Workspaces' : 'My Workspace'}</div>${items}</div>
    <div class="nav-role-note">Role-scoped console: only workspaces authorized for <strong>${esc(roleOf())}</strong> are shown.</div></div>
    <div class="sidebar-foot"><div class="operator"><span class="operator-avatar">${esc(initials(user.name))}</span><div style="min-width:0"><div class="operator-name">${esc(user.name || 'Operations')}</div><div class="operator-role">${esc(roleOf())} · Operations</div></div></div><button class="sidebar-logout" onclick="logout()">${icon('logout')} Sign out</button></div>`;
}
function renderTopbar() {
  const meta = WORKSPACES[state.tab] || WORKSPACES.overview; const user = state.user || { name: 'Operations' };
  $('topbar').innerHTML = `<button class="menu-toggle" onclick="openMobileNav()" aria-label="Open navigation">${icon('menu')}</button>
    <div class="breadcrumb"><span>Operations</span>${icon('chevron')}<strong>${esc(meta.label)}</strong></div><div class="topbar-spacer"></div>
    <div class="topbar-actions"><button class="btn ghost sm theme-toggle" data-theme-toggle onclick="toggleTheme()" aria-label="Toggle dark mode">${icon('moon')} <span class="theme-label">Dark</span></button><span class="updated-at">${state.lastUpdated ? timeFmt(state.lastUpdated) : 'Loading…'}</span>
    <button class="btn ghost sm ${state.refreshing ? 'spinning' : ''}" onclick="refreshData()" aria-label="Refresh workspace" ${state.refreshing ? 'disabled' : ''}>${icon('refresh')} <span>Refresh</span></button>
    <a class="btn ghost sm" href="/" target="_blank" rel="noopener" aria-label="Open storefront">${icon('external')} <span>Storefront</span></a>
    <div class="user-chip"><span class="operator-avatar">${esc(initials(user.name))}</span><span class="user-chip-name">${esc(user.name || 'Operations')}</span></div></div>`;
}
function skeletonContent() {
  return `<div class="page-head"><div><div class="skeleton line" style="width:240px;height:30px"></div><div class="skeleton line" style="width:340px"></div></div></div><div class="kpi-grid">${Array(4).fill('<div class="skeleton kpi"></div>').join('')}</div><div class="grid-2"><div class="skeleton panel"></div><div class="skeleton panel"></div></div>`;
}
function renderContent() {
  if (state.loading) { $('content').innerHTML = skeletonContent(); return; }
  const map = { overview: renderOpsOverview, support: renderSupport, finance: renderFinanceOps, recovery: renderRecoveryOps, logistics: renderLogistics, warehouse: renderWarehouse, kyc: renderKyc, moderation: renderModeration, risk: renderRisk, security: renderSecurity };
  const el = $('content'); el.innerHTML = (map[state.tab] || renderOpsOverview)(); el.classList.remove('page-enter'); if (el.offsetWidth) el.classList.add('page-enter');
}

/* ---------- Security (2FA + sessions + password) ---------- */
function renderSecurity() {
  const st = obj('mfaStatus'); const sessions = arr('sessions');
  const mfa = st.enabled
    ? `<div class="mfa-box"><strong>Two-factor authentication is ON</strong><p class="cell-sub" style="margin:5px 0;line-height:1.5">${Number(st.recoveryCodesRemaining || 0)} recovery code(s) remaining. A stolen password alone cannot sign in.</p><div class="field" style="max-width:320px"><label for="opsMfaDisableCode">Authenticator or recovery code</label><input class="input" id="opsMfaDisableCode" placeholder="123456 or ABCD-1234" autocomplete="one-time-code"></div><button class="btn danger sm" onclick="opsDisableMfa()">Disable MFA</button></div>`
    : `<div class="mfa-box"><strong>Two-factor authentication is OFF</strong><p class="cell-sub" style="margin:5px 0;line-height:1.5">Protect this operations account with a 6-digit authenticator code on every sign-in.</p><div id="opsMfaSetupArea"><button class="btn primary sm" onclick="opsSetupMfa()">Set up authenticator</button></div></div>`;
  const sess = sessions.length ? sessions.map(s => `<div class="session-row"><div><div class="session-device">${esc(s.device || 'Unknown device')} ${s.current ? '<span class="badge success">This device</span>' : ''}</div><div class="cell-sub">${esc(s.ip || '')} · started ${esc(dateFmt(s.createdAt))}</div></div>${s.current ? '' : `<button class="btn ghost sm" onclick="opsRevokeSession(${q(s.id || '')})">Revoke</button>`}</div>`).join('') : `<p class="cell-sub">No active sessions found.</p>`;
  return pageHead('Security', 'Two-factor login, active sessions and password controls for your operations account.') + partialErrors(['mfaStatus', 'sessions']) +
    `<div class="grid-2"><div class="panel"><div class="panel-head"><div><h2>Two-factor authentication</h2><p>A stolen password is not enough</p></div>${st.enabled ? badge('ENABLED') : badge('DISABLED')}</div><div class="panel-body">${mfa}</div></div>
    <div class="panel"><div class="panel-head"><div><h2>Active sessions</h2><p>Devices currently signed in to this account</p></div><button class="btn ghost sm" onclick="opsRevokeOtherSessions()">Sign out others</button></div><div class="panel-body">${sess}</div></div></div>
    <div class="panel" style="margin-top:18px"><div class="panel-head"><div><h2>Change password</h2><p>Use at least 8 characters with a letter and a number. Other sessions are signed out.</p></div></div><div class="panel-body"><form onsubmit="opsChangePassword(event)" novalidate style="max-width:420px"><div class="field"><label for="opsPwCur">Current password</label><input class="input" id="opsPwCur" type="password" autocomplete="current-password" required></div><div class="field"><label for="opsPwNew">New password</label><input class="input" id="opsPwNew" type="password" autocomplete="new-password" required></div><div class="field"><label for="opsPwConfirm">Confirm new password</label><input class="input" id="opsPwConfirm" type="password" autocomplete="new-password" required></div><p class="login-error" id="opsPwErr" role="alert"></p><button class="btn primary sm" type="submit">Update password</button></form></div></div>`;
}
async function opsSetupMfa() {
  const area = $('opsMfaSetupArea'); if (!area) return;
  try {
    const d = await api('/api/auth/mfa/setup', { method: 'POST', body: {} });
    area.innerHTML = `<p class="cell-sub" style="margin:6px 0;line-height:1.5">Add this secret to Google Authenticator / Authy for <strong>${esc(state.user?.email || 'your account')}</strong>, then enter the 6-digit code.</p><div class="mono" style="font-size:15px;letter-spacing:.12em;padding:9px 11px;border:1px dashed var(--line);border-radius:8px;background:var(--paper-2);margin:8px 0;word-break:break-all">${esc(d.secret || '')}</div><div class="field" style="max-width:260px"><label for="opsMfaEnableCode">Authenticator code</label><input class="input" id="opsMfaEnableCode" inputmode="numeric" maxlength="6" placeholder="123456" autocomplete="one-time-code"></div><button class="btn primary sm" onclick="opsEnableMfa()">Verify &amp; enable</button>`;
  } catch (e) { toast(e.message || 'Could not start MFA setup', 'error'); }
}
async function opsEnableMfa() {
  const code = (($('opsMfaEnableCode') || {}).value || '').trim();
  if (!/^\d{6}$/.test(code)) { const el = $('opsMfaEnableCode'); if (el) { el.setAttribute('aria-invalid', 'true'); el.focus(); } return toast('Enter the 6-digit authenticator code', 'error'); }
  try {
    const d = await api('/api/auth/mfa/enable', { method: 'POST', body: { code } });
    if (Array.isArray(d.recoveryCodes) && d.recoveryCodes.length) openModal({ title: 'Save recovery codes', subtitle: 'Single-use codes — shown only once', body: `<p class="cell-sub" style="margin-bottom:8px;line-height:1.5">Store these safely. Each code can sign in once if you lose your authenticator.</p><div class="mono" style="line-height:1.9;padding:10px 12px;border:1px dashed var(--line);border-radius:8px;background:var(--paper-2);word-break:break-all">${d.recoveryCodes.map(esc).join('<br>')}</div>`, footer: `<button class="btn primary" onclick="closeModal();loadWorkspace('security', false, false)">I have saved them</button>` });
    else { toast('MFA enabled'); await loadWorkspace('security', false, false); }
  } catch (e) { toast(e.message || 'Could not enable MFA', 'error'); }
}
async function opsDisableMfa() {
  const code = (($('opsMfaDisableCode') || {}).value || '').trim();
  if (!code) { const el = $('opsMfaDisableCode'); if (el) { el.setAttribute('aria-invalid', 'true'); el.focus(); } return toast('Enter an authenticator or recovery code', 'error'); }
  try { await api('/api/auth/mfa/disable', { method: 'POST', body: { code } }); toast('MFA disabled'); await loadWorkspace('security', false, false); }
  catch (e) { toast(e.message || 'Could not disable MFA', 'error'); }
}
async function opsRevokeSession(id) { try { await api('/api/auth/sessions/' + encodeURIComponent(id), { method: 'DELETE' }); toast('Session revoked'); await loadWorkspace('security', false, false); } catch (e) { toast(e.message || 'Could not revoke session', 'error'); } }
async function opsRevokeOtherSessions() { try { await api('/api/auth/sessions/others', { method: 'DELETE' }); toast('Other sessions signed out'); await loadWorkspace('security', false, false); } catch (e) { toast(e.message || 'Could not sign out sessions', 'error'); } }
async function opsChangePassword(ev) {
  ev.preventDefault(); const cur = $('opsPwCur'), nw = $('opsPwNew'), cf = $('opsPwConfirm'), err = $('opsPwErr');
  err.textContent = ''; [cur, nw, cf].forEach(i => i && i.removeAttribute('aria-invalid'));
  const fail = (msg, el) => { err.textContent = msg; err.setAttribute('role', 'alert'); if (el) { el.setAttribute('aria-invalid', 'true'); el.focus(); } return toast(msg, 'error'); };
  if (!cur.value) return fail('Enter your current password.', cur);
  if (nw.value.length < 8 || !/[A-Za-z]/.test(nw.value) || !/\d/.test(nw.value)) return fail('New password must be at least 8 characters with a letter and a number.', nw);
  if (nw.value !== cf.value) return fail('New passwords do not match.', cf);
  try { await api('/api/auth/change-password', { method: 'POST', body: { currentPassword: cur.value, newPassword: nw.value } }); cur.value = ''; nw.value = ''; cf.value = ''; toast('Password updated. Other sessions signed out.'); await loadWorkspace('security', false, false); }
  catch (e) { fail(e.message || 'Could not update password', cur); }
}

/* ---------- Overview ---------- */
function renderOpsOverview() {
  const s = obj('summary'); const tabs = allowedTabs();
  const cards = tabs.filter(t => t !== 'overview').map(id => `<button class="workspace-card" onclick="setTab(${q(id)})"><div class="wc-icon">${icon(WORKSPACES[id].icon)}</div><h3>${esc(WORKSPACES[id].label)}</h3><p>${esc(WORKSPACES[id].desc)}</p><span class="wc-go">Open workspace ${icon('chevron')}</span></button>`).join('');
  return pageHead('Operations Overview', `Welcome, ${esc(firstName(state.user?.name))}. You are signed in as ${esc(roleOf())}.`, `<button class="btn primary" onclick="setTab(${q(roleHome())})">${icon('chevron')} Open my workspace</button>`) + partialErrors(['summary']) +
    `<div class="role-banner">${icon('shield')}<div><strong>${esc(roleOf())} access</strong> — ${isAdminOps() ? 'Administrator preview has access to all operations workspaces.' : 'Your console loads only the workspace(s) authorized for your operations role; other workspace APIs are restricted by server-side RBAC.'}</div></div>
    ${state.errors.summary && !state.data.summary ? errorBox('Could not load operations summary', state.errors.summary) : `<div class="kpi-grid">
      ${kpi({ label: 'Marketplace orders', value: num(s.orders || 0), foot: 'Orders across all vendors', iconName: 'bag', tone: 'blue' })}
      ${kpi({ label: 'Payments', value: num(s.payments || 0), foot: 'Recorded payment transactions', iconName: 'card', tone: 'amber' })}
      ${kpi({ label: 'Inventory items', value: num(s.inventoryItems || 0), foot: 'SKUs tracked in warehouses', iconName: 'box', tone: 'green' })}
      ${kpi({ label: 'Low-stock alerts', value: num(s.alerts || 0), foot: `${num(s.vendors || 0)} vendors · ${num(s.users || 0)} users`, iconName: 'alert', tone: 'red' })}
    </div>
    <div class="panel" style="margin-bottom:18px"><div class="panel-head"><div><h2>Operations snapshot</h2><p>Shared metrics from the live marketplace API</p></div></div><div class="panel-body"><div class="metric-strip" style="margin:0">${metric('Orders', num(s.orders || 0))}${metric('Vendors', num(s.vendors || 0))}${metric('Users', num(s.users || 0))}${metric('Inventory items', num(s.inventoryItems || 0))}</div></div></div>`}
    <div class="panel-head" style="padding:0;border:0;margin-bottom:12px"><div><h2 style="font:600 22px/1.2 var(--font-serif)">${isAdminOps() ? 'All operations workspaces' : 'Your authorized workspace'}</h2><p class="cell-sub">${tabs.length - 1} workspace${tabs.length - 1 === 1 ? '' : 's'} available for ${esc(roleOf())}</p></div></div>
    <div class="workspace-grid">${cards}</div>`;
}

/* ---------- Support Desk ---------- */
function opsEvidenceLinks(list) {
  const arrList = Array.isArray(list) ? list : []; if (!arrList.length) return '';
  return '<div style="display:flex;gap:5px;flex-wrap:wrap;margin-top:4px">' + arrList.map(a => { const raw = String(a && typeof a === 'object' ? (a.url || '') : a).replace(/&amp;/g, '&'); if (!/^(https?:\/\/|\/)/i.test(raw)) return ''; const nm = a && typeof a === 'object' && a.name ? a.name : 'Attachment'; return `<a class="btn ghost sm" style="padding:3px 7px;font-size:10px" href="${esc(raw)}" target="_blank" rel="noopener noreferrer">${icon('file')} ${esc(nm)}</a>`; }).join('') + '</div>';
}
function renderSupport() {
  const tickets = arr('tickets'), returns = arr('returns'); const f = state.filters.support;
  const tStatuses = ['All', ...uniqueBy(tickets, t => t.status || 'OPEN')]; const rStatuses = ['All', ...uniqueBy(returns, r => r.status || 'REQUESTED')];
  const ft = tickets.filter(t => (f.tstatus === 'All' || (t.status || 'OPEN') === f.tstatus) && matches(t, ['id', 'subject', 'category', 'userId', 'orderId', 'status', 'priority'], f.q)).slice().reverse();
  const fr = returns.filter(r => (f.rstatus === 'All' || (r.status || 'REQUESTED') === f.rstatus) && matches(r, ['id', 'orderId', 'reason', 'userId', 'status'], f.q)).slice().reverse();
  const pgT = slicePage(ft, 'support', 8); const openT = tickets.filter(t => !['RESOLVED', 'CLOSED'].includes(String(t.status || 'OPEN').toUpperCase())).length;
  return pageHead('Support Desk', 'Manage customer tickets and return requests with SLA awareness.', `<button class="btn ghost" onclick="exportSupportTickets()">${icon('download')} Export tickets</button>`) + partialErrors(['tickets', 'returns']) +
    `<div class="metric-strip">${metric('Total tickets', num(tickets.length))}${metric('Open / in progress', num(openT))}${metric('Returns', num(returns.length))}${metric('Pending returns', num(returns.filter(r => !['CLOSED', 'REJECTED', 'REFUND_ISSUED', 'REPLACED'].includes(String(r.status || '').toUpperCase())).length))}</div>
    <div class="panel" style="margin-bottom:18px"><div class="panel-head"><div class="toolbar" style="margin:0;flex:1"><div class="search-wrap">${icon('search')}<input class="input" placeholder="Search ticket, subject, customer…" aria-label="Search tickets" value="${esc(f.q)}" oninput="setFilterValue('support','q',this.value)" onkeydown="if(event.key==='Enter')applyFilter('support')"></div><select class="input" aria-label="Filter tickets by status" onchange="setFilterValue('support','tstatus',this.value);applyFilter('support')">${tStatuses.map(s => `<option value="${esc(s)}" ${f.tstatus === s ? 'selected' : ''}>${s === 'All' ? 'All ticket statuses' : esc(s)}</option>`).join('')}</select><button class="btn ghost sm" onclick="applyFilter('support')">Search</button></div><span class="result-count">${ft.length} ticket${ft.length === 1 ? '' : 's'}</span></div>
    ${pgT.rows.length ? `<div class="table-wrap"><table class="data"><thead><tr><th>Ticket</th><th>Customer</th><th>Category / Priority</th><th>Status</th><th>Assignee</th><th>Actions</th></tr></thead><tbody>${pgT.rows.map(t => `<tr><td><div class="cell-main">${esc(t.subject || '—')}</div><div class="cell-sub mono">${esc(t.id)}${t.orderId ? ' · ' + esc(t.orderId) : ''}</div><div class="cell-sub">${slaBadge(t)}</div>${Array.isArray(t.attachments) && t.attachments.length ? `<div class="cell-sub">${t.attachments.length} attachment${t.attachments.length === 1 ? '' : 's'}</div>` : ''}</td><td class="cell-sub">${esc(t.userId || '—')}</td><td><span class="tag">${esc(t.category || 'General')}</span> ${badge(t.priority || 'MEDIUM')}</td><td><div class="status-cell">${badge(t.status || 'OPEN')}<select class="input status-select" aria-label="Update ticket status" onchange="updateTicketStatus(${q(t.id)},this.value)">${['OPEN', 'ASSIGNED', 'IN_PROGRESS', 'WAITING_CUSTOMER', 'ESCALATED', 'RESOLVED', 'CLOSED'].map(st => `<option value="${st}" ${(t.status || 'OPEN') === st ? 'selected' : ''}>${st.replace(/_/g, ' ')}</option>`).join('')}</select></div></td><td class="cell-sub">${esc(t.assigneeId || 'Unassigned')}</td><td><div class="table-actions"><button class="btn ghost sm" onclick="assignTicketToMe(${q(t.id)})">Assign to me</button><button class="btn ghost sm" onclick="openTicketConversation(${q(t.id)})">${icon('edit')} Conversation</button></div></td></tr>`).join('')}</tbody></table></div><div class="panel-foot">${pager('support', pgT.page, pgT.pages, pgT.total)}</div>` : emptyBox('No support tickets match your filters', 'New customer tickets will appear here for triage.', 'users', `<button class="btn ghost sm" onclick="state.filters.support.q='';state.filters.support.tstatus='All';applyFilter('support')">Clear filters</button>`)}</div>
    <div class="panel"><div class="panel-head"><div><h2>Return requests</h2><p>Coordinate reverse logistics and refund decisions</p></div><div class="toolbar" style="margin:0"><select class="input" aria-label="Filter returns by status" onchange="setFilterValue('support','rstatus',this.value);applyFilter('support')">${rStatuses.map(s => `<option value="${esc(s)}" ${f.rstatus === s ? 'selected' : ''}>${s === 'All' ? 'All return statuses' : esc(s)}</option>`).join('')}</select></div></div>
    ${fr.length ? `<div class="table-wrap"><table class="data"><thead><tr><th>Return</th><th>Order</th><th>Reason</th><th>Refund amount</th><th>Status</th><th>Action</th></tr></thead><tbody>${fr.map(r => `<tr><td><div class="cell-main mono">${esc(r.id)}</div><div class="cell-sub">${esc(dateFmt(r.createdAt))}</div></td><td class="mono">${esc(r.orderId || '—')}</td><td>${esc(r.reason || '—')}${opsEvidenceLinks(r.attachments)}</td><td class="num">${money(r.amount || r.refundAmount || 0)}</td><td>${badge(r.status || 'REQUESTED')}${r.qcStatus ? `<div class="cell-sub">QC ${esc(r.qcStatus)}${r.disposition ? ' · ' + esc(r.disposition) : ''}</div>` : ''}${r.refundId ? `<div class="cell-sub">Refund ${esc(r.refundId)} · ${money(r.refundedAmount || 0, true)}</div>` : (r.refundStatus ? `<div class="cell-sub">Refund: ${esc(r.refundStatus)}</div>` : '')}</td><td><div class="status-cell"><select class="input status-select" aria-label="Update return status" onchange="updateSupportReturnStatus(${q(r.id)},this.value)">${['REQUESTED', 'ELIGIBLE', 'APPROVED', 'REJECTED', 'PICKUP_SCHEDULED', 'IN_RETURN_TRANSIT', 'RECEIVED', 'INSPECTED', 'REFUND_APPROVED', 'REFUND_ISSUED', 'REPLACED', 'CLOSED', 'DISPUTED'].map(st => `<option value="${st}" ${(r.status || 'REQUESTED') === st ? 'selected' : ''}>${st.replace(/_/g, ' ')}</option>`).join('')}</select><button class="btn ghost sm" onclick="openReturnQcModal(${q(r.id)})">${icon('check')} QC / Disposition</button></div></td></tr>`).join('')}</tbody></table></div>` : emptyBox('No returns match your filters', 'Customer return requests will appear here.', 'refresh')}</div>`;
}
function slaBadge(t) {
  const done = ['RESOLVED', 'CLOSED'].includes(String(t.status || '').toUpperCase());
  if (t.slaDueAt == null) return 'No SLA';
  const due = new Date(t.slaDueAt).getTime(); if (isNaN(due)) return 'No SLA';
  const hrs = (due - Date.now()) / 3600000;
  if (done) return 'SLA met' + (t.resolvedAt ? ' · resolved ' + dateFmt(t.resolvedAt) : '');
  if (t.escalated || hrs < 0) return 'SLA overdue by ' + Math.max(1, Math.round(Math.abs(hrs))) + 'h · escalate';
  if (hrs < 2) return 'SLA due in ' + Math.round(hrs * 60) + 'm';
  return 'SLA due ' + dateFmt(t.slaDueAt) + ' (' + Math.round(hrs) + 'h left)';
}
function openReturnQcModal(id) {
  const r = arr('returns').find(x => x.id === id); if (!r) return toast('Return not found', 'error');
  openModal({ title: 'Return QC & disposition', subtitle: r.id + ' · Order ' + (r.orderId || '—'), body: `<form id="returnQcForm" onsubmit="submitReturnQc(event,${q(id)})"><div class="field"><label>Customer reason</label><div class="input" style="height:auto;padding:10px 12px;background:var(--paper-2);line-height:1.55">${esc(r.reason || 'No reason provided')}</div></div><div class="field"><label>Customer evidence</label>${opsEvidenceLinks(r.attachments) || '<span class="muted" style="font-size:12px">No customer files attached.</span>'}</div><div class="form-grid"><div class="field"><label for="rqStatus">Quality check status</label><select class="input" id="rqStatus">${['PENDING', 'PASSED', 'FAILED', 'NOT_REQUIRED'].map(s => `<option value="${s}" ${String(r.qcStatus || 'PENDING').toUpperCase() === s ? 'selected' : ''}>${s.replace(/_/g, ' ')}</option>`).join('')}</select></div><div class="field"><label for="rqDisp">Disposition</label><select class="input" id="rqDisp"><option value="">Select disposition</option>${['REFUND', 'REPLACEMENT', 'REPAIR', 'REJECT'].map(s => `<option value="${s}" ${String(r.disposition || '').toUpperCase() === s ? 'selected' : ''}>${s}</option>`).join('')}</select></div></div><div class="field"><label for="rqNotes">QC notes</label><textarea class="input" id="rqNotes" rows="3" placeholder="Inspection findings, damage notes, restock/dispose decision…">${esc(r.qcNotes || '')}</textarea></div><div class="field"><label for="rqAction">Update return status (optional)</label><select class="input" id="rqAction"><option value="">Keep current: ${esc(String(r.status || 'REQUESTED').replace(/_/g, ' '))}</option>${['ELIGIBLE', 'APPROVED', 'REJECTED', 'PICKUP_SCHEDULED', 'RECEIVED', 'INSPECTED', 'REFUND_APPROVED', 'REFUND_ISSUED', 'REPLACED', 'CLOSED'].map(st => `<option value="${st}">${st.replace(/_/g, ' ')}</option>`).join('')}</select></div><p class="login-error" id="rqErr" role="alert"></p></form>`, footer: `<button class="btn ghost" onclick="closeModal()">Cancel</button><button class="btn primary" type="submit" form="returnQcForm">Save QC & disposition</button>` });
}
async function submitReturnQc(e, id) {
  e.preventDefault(); formError('rqErr', '');
  const cur = arr('returns').find(x => x.id === id) || {}; const body = { status: $('rqAction').value || cur.status || 'REQUESTED', qcStatus: $('rqStatus').value, qcNotes: $('rqNotes').value.trim(), disposition: $('rqDisp').value };
  try { await api('/api/returns/' + encodeURIComponent(id), { method: 'PUT', body }); closeModal(); await reloadCurrent('Return ' + id + ' QC saved'); } catch (err) { formError('rqErr', err.message); }
}
function exportSupportTickets() { exportRows('qvanto-support-tickets-' + new Date().toISOString().slice(0, 10) + '.csv', arr('tickets'), 'No tickets to export'); }
async function updateTicketStatus(id, status) { try { await api('/api/support/tickets/' + encodeURIComponent(id), { method: 'PUT', body: { status } }); await reloadCurrent('Ticket ' + id + ' marked ' + status.replace(/_/g, ' ').toLowerCase()); } catch (err) { toast(err.message, 'error'); renderContent(); } }
const OPS_CANNED_REPLIES = [
  ['Order update', 'Thank you for reaching out. We are checking your order status and will update you shortly.'],
  ['Return instructions', 'Please share clear photos of the item and packaging using the attachment option below. Our team will review your return request.'],
  ['Refund processed', 'Your refund has been processed to the original payment method. Banks typically credit it within 5-7 business days.'],
  ['Delivery delay', 'We apologize for the delay. The courier is experiencing a service disruption and we are monitoring your shipment.'],
  ['Need more info', 'Could you please share your order ID and a short description of the issue so we can assist faster?']
];
window._opsReplyAttachments = [];
function useOpsCannedReply(i) { const text = (OPS_CANNED_REPLIES[i] || [])[1] || ''; const el = $('opsReplyText'); if (el) { el.value = text; el.focus(); } }
async function uploadOpsReplyFiles(input) {
  const files = [...(input.files || [])]; if (!files.length) return;
  try {
    for (const file of files) {
      if (!/^(image\/(png|jpeg|webp)|application\/pdf)$/.test(file.type)) { toast(file.name + ': only JPG, PNG, WebP or PDF allowed', 'error'); continue; }
      if (file.size > 3 * 1024 * 1024) { toast(file.name + ': file exceeds 3 MB', 'error'); continue; }
      const data = await new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(String(fr.result)); fr.onerror = () => rej(new Error('Could not read file')); fr.readAsDataURL(file); });
      const b64 = data.includes(',') ? data.split(',')[1] : data;
      const up = await api('/api/files', { method: 'POST', body: { filename: file.name, contentType: file.type, dataBase64: b64 } });
      let u = up.url || ''; if (u.startsWith('/api/files/')) u = API + u;
      if (u) window._opsReplyAttachments.push({ url: u, name: file.name, contentType: file.type });
    }
    renderOpsReplyAttachments();
  } catch (err) { toast(err.message || 'Upload failed', 'error'); } finally { input.value = ''; }
}
function renderOpsReplyAttachments() {
  const box = $('opsReplyAttachments'); if (!box) return; const list = window._opsReplyAttachments || [];
  box.innerHTML = list.length ? list.map((a, i) => `<span class="btn ghost sm" style="gap:5px;padding:4px 8px">${icon('file')} ${esc(a.name)} <button type="button" onclick="removeOpsReplyAttachment(${i})" aria-label="Remove attachment" style="border:0;background:transparent;cursor:pointer;font-size:14px">×</button></span>`).join('') : '<span class="muted" style="font-size:11px">No files attached.</span>';
}
function removeOpsReplyAttachment(i) { (window._opsReplyAttachments || []).splice(i, 1); renderOpsReplyAttachments(); }
async function openTicketConversation(id) {
  window._opsReplyAttachments = [];
  let thread; try { thread = await api('/api/support/tickets/' + encodeURIComponent(id) + '/messages'); } catch (err) { return toast(err.message || 'Could not load conversation', 'error'); }
  const t = thread.ticket || {}; const msgs = thread.messages || [];
  const bubbles = msgs.length ? msgs.map(m => `<div style="margin-bottom:10px;display:flex;flex-direction:column;align-items:${m.senderType === 'AGENT' ? 'flex-end' : 'flex-start'}"><div style="max-width:85%;padding:10px 12px;border-radius:10px;font-size:13px;line-height:1.5;background:${m.senderType === 'AGENT' ? '#10171e' : '#f1ede6'};color:${m.senderType === 'AGENT' ? '#fff' : '#232b33'}">${esc(m.message)}${opsEvidenceLinks(m.attachments)}${m.internalNote ? ' <strong>(internal note)</strong>' : ''}<div style="font-size:10px;opacity:.65;margin-top:4px">${esc(m.senderType === 'AGENT' ? (m.author || 'Agent') : 'Customer')} · ${esc(dateFmt(m.createdAt))}</div></div></div>`).join('') : '<p class="muted" style="font-size:12px">No messages yet. Send the first reply to the customer.</p>';
  const ticketAttach = opsEvidenceLinks(t.attachments);
  openModal({ title: 'Conversation · ' + (t.subject || id), subtitle: `${id} · ${t.category || 'General'} · ${t.priority || 'MEDIUM'} · ${t.status || 'OPEN'}`, body: `${ticketAttach ? `<div style="border:1px solid var(--line);border-radius:8px;padding:9px 11px;margin-bottom:10px;background:var(--paper)"><div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.06em;color:var(--muted)">Ticket attachments · ${esc(t.subject || id)}</div>${ticketAttach}</div>` : ''}<div style="max-height:300px;overflow-y:auto;padding:4px 2px;margin-bottom:12px">${bubbles}</div><div class="field" style="margin-bottom:8px"><label>Canned replies</label><div class="choices" style="margin-top:0">${OPS_CANNED_REPLIES.map((r, i) => `<button type="button" class="choice" onclick="useOpsCannedReply(${i})">${esc(r[0])}</button>`).join('')}</div></div><form id="opsReplyForm" onsubmit="submitTicketConversationReply(event,${q(id)})"><div class="field"><label for="opsReplyText">Reply to customer</label><textarea class="input" id="opsReplyText" rows="3" placeholder="Type your reply…" required></textarea></div><div class="field"><label for="opsReplyFiles">Attachments (optional)</label><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><input type="file" id="opsReplyFiles" accept="image/png,image/jpeg,image/webp,application/pdf" multiple onchange="uploadOpsReplyFiles(this)"><div id="opsReplyAttachments" style="display:flex;gap:5px;flex-wrap:wrap"><span class="muted" style="font-size:11px">No files attached.</span></div></div></div><label style="display:flex;align-items:center;gap:8px;font-size:12px;margin-bottom:8px"><input type="checkbox" id="opsReplyInternal"> Internal note (not visible to customer)</label><p class="login-error" id="opsReplyErr" role="alert"></p></form>`, footer: `<button class="btn ghost" onclick="closeModal()">Close</button><button class="btn primary" type="submit" form="opsReplyForm">Send reply</button>` });
}
async function submitTicketConversationReply(e, id) {
  e.preventDefault(); formError('opsReplyErr', ''); const text = ($('opsReplyText').value || '').trim(); if (!text) return formError('opsReplyErr', 'Enter a message.');
  try {
    await api('/api/support/tickets/' + encodeURIComponent(id) + '/messages', { method: 'POST', body: { message: text, internalNote: !!$('opsReplyInternal').checked, attachments: window._opsReplyAttachments || [] } });
    await reloadCurrent('Reply sent to ticket ' + id);
    await openTicketConversation(id);
  } catch (err) { formError('opsReplyErr', err.message); }
}
async function assignTicketToMe(id) { try { await api('/api/support/tickets/' + encodeURIComponent(id), { method: 'PUT', body: { assigneeId: state.user.email, status: 'IN_PROGRESS' } }); await reloadCurrent('Ticket ' + id + ' assigned to you'); } catch (err) { toast(err.message, 'error'); renderContent(); } }
async function opsSettlementAction(id, action) {
  let body = {};
  if (action === 'approve' && !confirm('Approve settlement ' + id + '?')) return;
  if (action === 'payout') { const ref = prompt('Provider payout reference:', 'NEFT-' + Date.now()); if (ref === null) return; body = { providerRef: ref }; }
  try { await api('/api/admin/finance/settlements/' + encodeURIComponent(id) + '/' + action, { method: 'POST', body }); await reloadCurrent(action === 'approve' ? 'Settlement approved' : 'Payout released'); }
  catch (err) { toast(err.message || 'Action failed', 'error'); }
}
async function opsPayoutAction(id, status) {
  const body = { status };
  if (status === 'REJECTED') { const reason = prompt('Rejection reason:', 'Payout request needs review'); if (reason === null) return; body.reason = reason; }
  if (status === 'PAID') { const ref = prompt('Bank payout reference:', 'NEFT-' + Date.now()); if (ref === null) return; body.providerRef = ref; }
  if (status === 'APPROVED' && !confirm('Approve payout request ' + id + '?')) return;
  try { await api('/api/admin/finance/payout-requests/' + encodeURIComponent(id), { method: 'PUT', body }); await reloadCurrent('Payout request ' + id + ' ' + status.toLowerCase()); } catch (err) { toast(err.message || 'Could not update payout request', 'error'); }
}
async function updateSupportReturnStatus(id, status) { try { await api('/api/returns/' + encodeURIComponent(id), { method: 'PUT', body: { status } }); await reloadCurrent('Return ' + id + ' updated to ' + status.replace(/_/g, ' ').toLowerCase()); } catch (err) { toast(err.message, 'error'); renderContent(); } }

/* ---------- Finance Ops ---------- */
function renderFinanceOps() {
  const payments = arr('payments'), recon = obj('recon'), ledger = obj('ledger'); const journals = Array.isArray(ledger.journals) ? ledger.journals : []; const stls = arr('settlements'); const f = state.filters.finance; const payoutReqs = arr('payoutRequests');
  const payoutPanel = `<div class="panel" style="margin-bottom:18px"><div class="panel-head"><div><h2>Vendor payout requests</h2><p>Bank payouts requested by vendors — approve, reject or record payment</p></div><span class="result-count">${payoutReqs.length} request${payoutReqs.length === 1 ? '' : 's'}</span></div>${payoutReqs.length ? `<div class="table-wrap"><table class="data"><thead><tr><th>Request</th><th>Vendor</th><th>Amount</th><th>Status</th><th>Requested</th><th>Trail</th><th>Action</th></tr></thead><tbody>${payoutReqs.map(pr => `<tr><td><div class="cell-main mono">${esc(pr.id)}</div><div class="cell-sub">${esc(pr.note || '')}</div></td><td>${esc(pr.vendorName || pr.vendorId || '—')}</td><td class="num"><strong>${money(pr.amount || 0, true)}</strong></td><td>${badge(pr.status || 'REQUESTED')}</td><td class="cell-sub">${esc(dateFmt(pr.requestedAt))}<br>${esc(pr.requestedBy || '')}</td><td class="cell-sub">${pr.approvedBy ? 'Approved ' + esc(pr.approvedBy) + '<br>' : ''}${pr.paidBy ? 'Paid ' + esc(pr.paidBy) + (pr.providerRef ? ' · ' + esc(pr.providerRef) : '') : ''}${pr.rejectionReason ? 'Rejected: ' + esc(pr.rejectionReason) : ''}</td><td><div class="table-actions">${String(pr.status || '').toUpperCase() === 'REQUESTED' ? `<button class="btn success sm" onclick="opsPayoutAction(${q(pr.id)},'APPROVED')">${icon('check')} Approve</button>` : ''}${['REQUESTED', 'APPROVED'].includes(String(pr.status || '').toUpperCase()) ? `<button class="btn danger sm" onclick="opsPayoutAction(${q(pr.id)},'REJECTED')">Reject</button>` : ''}${String(pr.status || '').toUpperCase() === 'APPROVED' ? `<button class="btn primary sm" onclick="opsPayoutAction(${q(pr.id)},'PAID')">Mark paid</button>` : ''}</div></td></tr>`).join('')}</tbody></table></div>` : '<div class="panel-body"><p class="muted" style="font-size:12px">No vendor payout requests yet.</p></div>'}</div>`;
  const statuses = ['All', ...uniqueBy(payments, p => p.status || 'INITIATED')], methods = ['All', ...uniqueBy(payments, p => p.method || 'OTHER')];
  const filtered = payments.filter(p => (f.status === 'All' || p.status === f.status) && (f.method === 'All' || p.method === f.method) && matches(p, ['id', 'orderId', 'provider', 'method', 'status', 'amount'], f.q)).slice().reverse();
  const pg = slicePage(filtered, 'finance', 8);
  return pageHead('Finance Ops', 'Monitor payments, process refunds and reconcile the double-entry ledger.', `<button class="btn ghost" onclick="exportFinancePayments()">${icon('download')} Export payments</button><button class="btn primary" onclick="refreshData()">${icon('refresh')} Refresh reconciliation</button>`) + partialErrors(['payments', 'recon', 'ledger']) +
    `<div class="metric-strip">${metric('Captured total', money(recon.capturedTotal || 0, true))}${metric('Refunded total', money(recon.refundedTotal || 0, true))}${metric('Gateway fees', money(recon.gatewayFees || 0, true))}${metric('Transactions', num(payments.length))}</div>
    <div class="recon-banner ${recon.ledgerBalanced === false ? 'bad' : ''}">${icon(recon.ledgerBalanced === false ? 'alert' : 'shield')}<div><strong>${recon.ledgerBalanced === true ? 'Ledger is balanced' : recon.ledgerBalanced === false ? 'Ledger needs review' : 'Reconciliation status unavailable'}</strong> · Debit ${money(recon.ledgerDebit || 0, true)} / Credit ${money(recon.ledgerCredit || 0, true)} · ${num(recon.journals || journals.length)} journals</div></div>
    <div class="panel" style="margin-bottom:18px"><div class="panel-head"><div><h2>Automatic split &amp; tax liabilities</h2><p>Commission revenue, GST payable split and vendor payable balance from the double-entry ledger</p></div></div><div class="panel-body"><div class="metric-strip" style="margin:0">${metric('Commission revenue', money(recon.commissionRevenue || 0, true))}${metric('GST payable', money(recon.taxPayable || 0, true))}${metric('CGST / SGST / IGST', money(recon.cgstPayable || 0, true) + ' / ' + money(recon.sgstPayable || 0, true) + ' / ' + money(recon.igstPayable || 0, true))}${metric('Vendor payable', money(recon.vendorPayableBalance || 0, true))}${metric('Shipping revenue', money(recon.shippingRevenue || 0, true))}</div></div></div>
    <div class="panel" style="margin-bottom:18px"><div class="panel-head"><div class="toolbar" style="margin:0;flex:1"><div class="search-wrap">${icon('search')}<input class="input" placeholder="Search payment, order, provider…" aria-label="Search payments" value="${esc(f.q)}" oninput="setFilterValue('finance','q',this.value)" onkeydown="if(event.key==='Enter')applyFilter('finance')"></div><select class="input" aria-label="Filter by payment status" onchange="setFilterValue('finance','status',this.value);applyFilter('finance')">${statuses.map(s => `<option value="${esc(s)}" ${f.status === s ? 'selected' : ''}>${s === 'All' ? 'All statuses' : esc(s)}</option>`).join('')}</select><select class="input" aria-label="Filter by method" onchange="setFilterValue('finance','method',this.value);applyFilter('finance')">${methods.map(s => `<option value="${esc(s)}" ${f.method === s ? 'selected' : ''}>${s === 'All' ? 'All methods' : esc(s)}</option>`).join('')}</select><button class="btn ghost sm" onclick="applyFilter('finance')">Search</button></div><span class="result-count">${filtered.length} transaction${filtered.length === 1 ? '' : 's'}</span></div>
    ${pg.rows.length ? `<div class="table-wrap"><table class="data"><thead><tr><th>Payment</th><th>Order</th><th>Method</th><th>Amount</th><th>Fee</th><th>Status</th><th>Created</th><th>Actions</th></tr></thead><tbody>${pg.rows.map(p => { const canRefund = ['CAPTURED', 'PARTIALLY_REFUNDED'].includes(String(p.status || '').toUpperCase()); return `<tr><td><div class="cell-main mono">${esc(p.id)}</div><div class="cell-sub">${esc(p.provider || 'Gateway')}</div></td><td class="mono">${esc(p.orderId || '—')}</td><td><span class="tag">${esc(p.method || '—')}</span></td><td class="num">${money(p.amount || 0, true)}</td><td class="num">${money(p.gatewayFee || 0, true)}</td><td>${badge(p.status)}</td><td class="cell-sub">${esc(dateFmt(p.createdAt))}</td><td><div class="table-actions"><button class="btn ghost sm" onclick="openOpsPaymentDrawer(${q(p.id)})">${icon('eye')} View</button>${canRefund ? `<button class="btn danger sm" onclick="openOpsRefundModal(${q(p.id)})">Refund</button>` : ''}</div></td></tr>`; }).join('')}</tbody></table></div><div class="panel-foot">${pager('finance', pg.page, pg.pages, pg.total)}</div>` : emptyBox('No payments match your filters', 'Payment transactions will appear here after checkout.', 'card')}</div>
    <div class="panel" style="margin-bottom:18px"><div class="panel-head"><div><h2>Vendor settlements</h2><p>Dual-control payout queue — approve drafts and release payouts approved by another operator</p></div>${icon('wallet')}</div>
      ${stls.length ? `<div class="table-wrap"><table class="data"><thead><tr><th>Settlement</th><th>Vendor</th><th>Period</th><th>Gross</th><th>Commission</th><th>Net payable</th><th>Status</th><th>Trail</th><th>Action</th></tr></thead><tbody>${stls.map(st => `<tr><td class="mono">${esc(st.id)}</td><td>${esc(st.vendorName || st.vendorId)}</td><td class="cell-sub" style="white-space:nowrap">${esc(st.periodStart)} → ${esc(st.periodEnd)}</td><td class="num">${money(st.grossAmount || 0, true)}</td><td class="num">${money(st.commissionAmount || 0, true)}</td><td class="num"><strong>${money(st.netPayable || 0, true)}</strong></td><td>${badge(st.status)}</td><td class="cell-sub" style="min-width:185px;font-size:10.5px">${st.createdBy ? 'Created ' + esc(st.createdBy) : ''}${st.approvedBy ? '<br>Approved ' + esc(st.approvedBy) : ''}${st.paidBy ? '<br>Paid ' + esc(st.paidBy) : ''}</td><td><div class="table-actions">${st.status === 'DRAFT' ? `<button class="btn success sm" onclick="opsSettlementAction(${q(st.id)},'approve')">${icon('check')} Approve</button>` : ''}${st.status === 'APPROVED' ? `<button class="btn primary sm" onclick="opsSettlementAction(${q(st.id)},'payout')">Release payout</button>` : ''}</div></td></tr>`).join('')}</tbody></table></div>` : `<div class="panel-body"><p class="muted" style="font-size:12px">No settlements yet. Finance/Admin can create a settlement from the Admin Finance panel.</p></div>`}
    </div>
    ${payoutPanel}
    <div class="panel"><div class="panel-head"><div><h2>Ledger journals</h2><p>Recent double-entry journals — every journal balances by construction</p></div><button class="btn ghost sm" onclick="exportOpsLedger()">${icon('download')} Export ledger</button></div>${journals.length ? `<div class="table-wrap"><table class="data"><thead><tr><th>Journal</th><th>Type</th><th>Description</th><th>Debit</th><th>Credit</th><th>Created</th></tr></thead><tbody>${journals.slice().reverse().slice(0, 12).map(j => { const entries = j.entries || []; const dr = entries.reduce((a, e) => a + (Number(e.debit) || 0), 0); const cr = entries.reduce((a, e) => a + (Number(e.credit) || 0), 0); return `<tr><td class="mono">${esc(j.id)}</td><td><span class="tag">${esc(j.type || 'JOURNAL')}</span></td><td>${esc(j.description || '—')}</td><td class="num">${money(dr, true)}</td><td class="num">${money(cr, true)}</td><td class="cell-sub">${esc(dateFmt(j.createdAt))}</td></tr>`; }).join('')}</tbody></table></div>` : emptyBox('No ledger journals yet', 'Captured payments and refunds post journals here.', 'ledger')}</div>`;
}
function exportFinancePayments() { exportRows('qvanto-payments-' + new Date().toISOString().slice(0, 10) + '.csv', arr('payments'), 'No payments to export'); }
function exportOpsLedger() { const journals = Array.isArray(obj('ledger').journals) ? obj('ledger').journals : []; const rows = journals.flatMap(j => (j.entries || []).map(e => ({ journalId: j.id, journalType: j.type, description: j.description, createdAt: j.createdAt, accountCode: e.accountCode || e.accountId, debit: e.debit || 0, credit: e.credit || 0, vendorId: e.vendorId || '' }))); exportRows('qvanto-ledger-' + new Date().toISOString().slice(0, 10) + '.csv', rows, 'No ledger entries to export'); }
function openOpsPaymentDrawer(id) {
  const p = arr('payments').find(x => x.id === id); if (!p) return toast('Payment not found', 'error'); const canRefund = ['CAPTURED', 'PARTIALLY_REFUNDED'].includes(String(p.status || '').toUpperCase());
  openModal({ drawer: true, title: 'Payment ' + p.id, subtitle: p.provider || '', body: `<dl class="kv"><dt>Payment ID</dt><dd class="mono">${esc(p.id)}</dd><dt>Order ID</dt><dd class="mono">${esc(p.orderId || '—')}</dd><dt>Provider</dt><dd>${esc(p.provider || '—')}</dd><dt>Method</dt><dd>${esc(p.method || '—')}</dd><dt>Amount</dt><dd class="num">${money(p.amount || 0, true)}</dd><dt>Gateway fee</dt><dd class="num">${money(p.gatewayFee || 0, true)}</dd><dt>Status</dt><dd>${badge(p.status)}</dd><dt>Created</dt><dd>${esc(dateFmt(p.createdAt))}</dd>${p.failureReason ? `<dt>Failure reason</dt><dd>${esc(p.failureReason)}</dd>` : ''}</dl>`, footer: `<button class="btn ghost" onclick="closeModal()">Close</button>${canRefund ? `<button class="btn danger" onclick="openOpsRefundModal(${q(p.id)})">${icon('wallet')} Issue refund</button>` : ''}` });
}
function openOpsRefundModal(paymentId) {
  const p = arr('payments').find(x => x.id === paymentId); if (!p) return;
  openModal({ title: 'Issue refund', subtitle: 'Payment ' + paymentId + ' · ' + money(p.amount || 0, true), body: `<form id="opsRefundForm" onsubmit="submitOpsRefund(event,${q(paymentId)})"><div class="field"><label for="orfAmount">Refund amount (₹)</label><input class="input" id="orfAmount" type="number" min="0.01" step="0.01" max="${esc(Number(p.amount) || 0)}" placeholder="e.g. 500" required><span class="hint">Original captured amount: ${money(p.amount || 0, true)}</span></div><div class="field"><label for="orfReason">Reason</label><input class="input" id="orfReason" placeholder="Return approved, damaged item…"></div><p class="login-error" id="orfErr" role="alert"></p></form>`, footer: `<button class="btn ghost" onclick="closeModal()">Cancel</button><button class="btn danger" type="submit" form="opsRefundForm">Issue refund</button>` });
}
async function submitOpsRefund(e, paymentId) {
  e.preventDefault(); formError('orfErr', ''); const amount = Number($('orfAmount').value), reason = $('orfReason').value.trim() || 'Operations refund';
  if (!(amount > 0)) return formError('orfErr', 'Enter a valid refund amount.');
  try { await api('/api/payments/' + encodeURIComponent(paymentId) + '/refund', { method: 'POST', body: { amount, reason, idempotencyKey: 'ops_rf_' + Date.now() + '_' + Math.random().toString(16).slice(2) } }); closeModal(); await reloadCurrent('Refund processed successfully'); } catch (err) { formError('orfErr', err.message); }
}

/* ---------- Logistics ---------- */
function allSubOrderRows() {
  const rows = [];
  for (const o of arr('orders')) for (const so of (o.subOrders || [])) rows.push({ orderId: o.id, subOrderId: so.id, customer: o.customer || '', vendorId: so.vendorId || '', status: so.status || '', subtotal: Number(so.subtotal || 0), items: so.items || [], createdAt: o.createdAt || o.date || '' });
  return rows;
}
function renderLogistics() {
  const ships = arr('shipments'), suborders = allSubOrderRows(); const f = state.filters.logistics; const statuses = ['All', ...uniqueBy(ships, s => s.status || 'CREATED')];
  const filtered = ships.filter(s => (f.status === 'All' || s.status === f.status) && matches(s, ['id', 'vendorOrderId', 'provider', 'trackingNumber', 'status'], f.q)).slice().reverse();
  const awaiting = suborders.filter(o => !ships.some(s => s.vendorOrderId === o.subOrderId));
  return pageHead('Logistics', 'Create shipments for vendor orders and keep tracking accurate.', `<button class="btn primary" onclick="openOpsShipmentModal()">${icon('plus')} Create shipment</button>`) + partialErrors(['shipments', 'orders']) +
    `<div class="metric-strip">${metric('Total shipments', num(ships.length))}${metric('Delivered', num(ships.filter(s => s.status === 'DELIVERED').length))}${metric('In transit / other', num(ships.filter(s => !['DELIVERED', 'CANCELLED'].includes(s.status)).length))}${metric('Awaiting shipment', num(awaiting.length))}</div>
    <div class="panel"><div class="panel-head"><div class="toolbar" style="margin:0;flex:1"><div class="search-wrap">${icon('search')}<input class="input" placeholder="Search shipment, vendor order, tracking…" aria-label="Search shipments" value="${esc(f.q)}" oninput="setFilterValue('logistics','q',this.value)" onkeydown="if(event.key==='Enter')applyFilter('logistics')"></div><select class="input" aria-label="Filter shipments by status" onchange="setFilterValue('logistics','status',this.value);applyFilter('logistics')">${statuses.map(s => `<option value="${esc(s)}" ${f.status === s ? 'selected' : ''}>${s === 'All' ? 'All statuses' : esc(s)}</option>`).join('')}</select><button class="btn ghost sm" onclick="applyFilter('logistics')">Search</button></div><span class="result-count">${filtered.length} shipment${filtered.length === 1 ? '' : 's'}</span></div>
    ${filtered.length ? `<div class="table-wrap"><table class="data"><thead><tr><th>Shipment</th><th>Vendor order</th><th>Vendor</th><th>Provider</th><th>Tracking</th><th>Status</th><th>Created</th><th>Actions</th></tr></thead><tbody>${filtered.map(s => `<tr><td class="mono">${esc(s.id)}</td><td><div class="mono">${esc(s.vendorOrderId || '—')}</div><div class="cell-sub">${esc((suborders.find(o => o.subOrderId === s.vendorOrderId) || {}).customer || '')}</div></td><td>${esc((suborders.find(o => o.subOrderId === s.vendorOrderId) || {}).vendorId || '—')}</td><td>${esc(s.provider || '—')}</td><td class="mono">${esc(s.trackingNumber || '—')}</td><td>${badge(s.status)}</td><td class="cell-sub">${esc(dateFmt(s.createdAt))}</td><td><div class="table-actions"><button class="btn ghost sm" onclick="openOpsShipmentStatusModal(${q(s.id)})">${icon('truck')} Update</button><button class="btn ghost sm" onclick="openShipmentLabel(${q(s.id)})">${icon('download')} Label</button></div></td></tr>`).join('')}</tbody></table></div>` : emptyBox('No shipments match your filters', 'Create a shipment for a vendor order to start tracking.', 'truck', `<button class="btn primary sm" onclick="openOpsShipmentModal()">${icon('plus')} Create shipment</button>`)}</div>`;
}
function openOpsShipmentModal() {
  const ships = arr('shipments'), awaiting = allSubOrderRows().filter(o => !ships.some(s => s.vendorOrderId === o.subOrderId));
  if (!awaiting.length) return toast('No vendor orders awaiting shipment', 'error');
  openModal({ title: 'Create shipment', subtitle: 'Pick a vendor order and courier provider', body: `<form id="opsShipmentForm" onsubmit="submitOpsShipment(event)"><div class="field"><label for="oshOrder">Vendor order</label><select class="input" id="oshOrder">${awaiting.map(o => `<option value="${esc(o.subOrderId)}">${esc(o.subOrderId)} · ${esc(o.customer || 'Customer')} · ${esc(o.status)}</option>`).join('')}</select></div><div class="form-grid"><div class="field"><label for="oshProvider">Provider</label><select class="input" id="oshProvider"><option value="QVANTO_COURIER">Qvanto Courier</option><option value="DELHIVERY">Delhivery</option><option value="BLUEDART">Blue Dart</option></select></div><div class="field"><label for="oshTracking">Tracking prefix note</label><input class="input" id="oshTracking" value="Auto-generated" disabled></div></div><p class="login-error" id="oshErr" role="alert"></p></form>`, footer: `<button class="btn ghost" onclick="closeModal()">Cancel</button><button class="btn primary" type="submit" form="opsShipmentForm">Create shipment</button>` });
}
async function submitOpsShipment(e) {
  e.preventDefault(); formError('oshErr', '');
  try { const sh = await api('/api/shipments', { method: 'POST', body: { vendorOrderId: $('oshOrder').value, provider: $('oshProvider').value } }); closeModal(); await reloadCurrent('Shipment ' + (sh.id || '') + ' created'); } catch (err) { formError('oshErr', err.message); }
}
function openOpsShipmentStatusModal(id) {
  const s = arr('shipments').find(x => x.id === id); if (!s) return toast('Shipment not found', 'error'); const statuses = ['CREATED', 'LABELLED', 'PICKUP_REQUESTED', 'PICKED_UP', 'IN_TRANSIT', 'OUT_FOR_DELIVERY', 'DELIVERED', 'FAILED_DELIVERY', 'RTO_INITIATED', 'RTO_DELIVERED', 'CANCELLED', 'EXCEPTION'];
  openModal({ title: 'Update shipment', subtitle: id + ' · ' + (s.provider || ''), body: `<form id="opsShipStatusForm" onsubmit="submitOpsShipmentStatus(event,${q(id)})"><div class="field"><label for="osshStatus">Shipment status</label><select class="input" id="osshStatus">${statuses.map(st => `<option value="${st}" ${s.status === st ? 'selected' : ''}>${st.replace(/_/g, ' ')}</option>`).join('')}</select></div><p class="login-error" id="osshErr" role="alert"></p></form>`, footer: `<button class="btn ghost" onclick="closeModal()">Cancel</button><button class="btn primary" type="submit" form="opsShipStatusForm">Save update</button>` });
}
async function submitOpsShipmentStatus(e, id) {
  e.preventDefault(); formError('osshErr', '');
  try { await api('/api/shipments/' + encodeURIComponent(id), { method: 'PUT', body: { status: $('osshStatus').value } }); closeModal(); await reloadCurrent('Shipment ' + id + ' updated'); } catch (err) { formError('osshErr', err.message); }
}

async function openShipmentLabel(id) {
  try {
    const r = await fetch(API + '/api/shipments/' + encodeURIComponent(id) + '/label?format=html', { credentials: 'include', headers: { Authorization: 'Bearer ' + state.token } });
    if (!r.ok) throw new Error('Could not load shipping label');
    const html = await r.text(); const w = window.open('', '_blank');
    if (w) { w.document.open(); w.document.write(html); w.document.close(); }
    else { const blob = new Blob([html], { type: 'text/html' }); window.open(URL.createObjectURL(blob), '_blank'); }
  } catch (err) { toast(err.message || 'Label unavailable', 'error'); }
}

/* ---------- Warehouse ---------- */
function renderWarehouse() {
  const inv = arr('inventory'), whs = arr('warehouses'), moves = arr('movements'), alerts = arr('alerts'), ccs = arr('cycleCounts'); const f = state.filters.warehouse;
  const filtered = inv.filter(i => (f.warehouse === 'All' || i.warehouseId === f.warehouse) && matches(i, ['sku', 'warehouseId', 'offerRef', 'vendorId'], f.q));
  const pg = slicePage(filtered, 'warehouse', 8); const low = inv.filter(i => Number(i.availableQty ?? i.onHandQty ?? 0) <= Number(i.lowStockThreshold ?? 5)); const onHand = inv.reduce((a, i) => a + Number(i.onHandQty || 0), 0); const avail = inv.reduce((a, i) => a + Number(i.availableQty ?? i.onHandQty ?? 0), 0);
  const damaged = inv.reduce((a, i) => a + Number(i.damagedQty || 0), 0), blocked = inv.reduce((a, i) => a + Number(i.blockedQty || 0), 0);
  return pageHead('Warehouse', 'Receive, adjust, transfer, scan and count stock across marketplace warehouses.', `<button class="btn ghost" onclick="openOpsScanModal()">${icon('search')} Scan SKU</button><button class="btn ghost" onclick="openOpsCycleCountModal()">${icon('check')} Cycle count</button><button class="btn ghost" onclick="openOpsWarehouseModal()">${icon('plus')} Warehouse</button><button class="btn primary" onclick="openOpsInventoryModal()">${icon('plus')} Inventory item</button>`) + partialErrors(['inventory', 'warehouses', 'movements', 'alerts', 'cycleCounts']) +
    `<div class="metric-strip">${metric('Inventory SKUs', num(inv.length))}${metric('On-hand units', num(onHand))}${metric('Available units', num(avail))}${metric('Damaged / blocked', num(damaged) + ' / ' + num(blocked))}${metric('Low-stock items', num(low.length))}</div>
    <div class="grid-2 equal" style="margin-bottom:18px"><div class="panel"><div class="panel-head"><div><h2>Warehouses</h2><p>Registered fulfillment locations</p></div><button class="btn ghost sm" onclick="openOpsWarehouseModal()">${icon('plus')} Add</button></div><div class="panel-body">${whs.length ? `<div class="stack" style="gap:10px">${whs.map(w => `<div class="flag-card"><div><div class="name">${esc(w.name || 'Warehouse')}</div><div class="sub">${esc(w.code || w.id)} \u00b7 ${esc(w.city || '')}${w.state ? ', ' + esc(w.state) : ''} \u00b7 vendor ${esc(w.vendorId || '\u2014')}</div></div>${badge(w.active === false ? 'INACTIVE' : 'ACTIVE')}</div>`).join('')}</div>` : emptyBox('No warehouses registered', 'Add a warehouse before receiving inventory.', 'box', `<button class="btn primary sm" onclick="openOpsWarehouseModal()">Add warehouse</button>`)}</div></div>
    <div class="panel"><div class="panel-head"><div><h2>Low-stock alerts</h2><p>Items at or below reorder threshold</p></div></div><div class="panel-body">${low.length ? `<div class="attention-list">${low.slice(0, 6).map(i => `<button class="attention-item" onclick="openOpsAdjustModal(${q(i.id)})"><span class="attention-icon danger">${icon('alert')}</span><span class="attention-body"><span class="attention-title" style="display:block">${esc(i.sku || i.id)}</span><span class="attention-desc">${num(i.availableQty ?? i.onHandQty ?? 0)} available \u00b7 ${esc(i.warehouseId || '')} \u00b7 threshold ${num(i.lowStockThreshold || 5)}</span></span>${icon('chevron', 'chevron')}</button>`).join('')}</div>` : `<p class="muted" style="font-size:12px">${alerts.length ? alerts.length + ' alert(s) recorded.' : 'All warehouse stock is healthy.'}</p>`}</div></div></div>
    <div class="panel" style="margin-bottom:18px"><div class="panel-head"><div class="toolbar" style="margin:0;flex:1"><div class="search-wrap">${icon('search')}<input class="input" placeholder="Search SKU, warehouse, vendor\u2026" aria-label="Search inventory" value="${esc(f.q)}" oninput="setFilterValue('warehouse','q',this.value)" onkeydown="if(event.key==='Enter')applyFilter('warehouse')"></div><select class="input" aria-label="Filter by warehouse" onchange="setFilterValue('warehouse','warehouse',this.value);applyFilter('warehouse')"><option value="All">All warehouses</option>${whs.map(w => `<option value="${esc(w.id)}" ${f.warehouse === w.id ? 'selected' : ''}>${esc(w.name || w.id)}</option>`).join('')}</select><button class="btn ghost sm" onclick="applyFilter('warehouse')">Search</button></div><span class="result-count">${filtered.length} SKU${filtered.length === 1 ? '' : 's'}</span></div>
    ${pg.rows.length ? `<div class="table-wrap"><table class="data"><thead><tr><th>SKU</th><th>Vendor</th><th>Warehouse</th><th>On hand</th><th>Reserved</th><th>Damaged</th><th>Blocked</th><th>Available</th><th>Threshold</th><th>Actions</th></tr></thead><tbody>${pg.rows.map(i => `<tr><td><div class="cell-main mono">${esc(i.sku || i.id)}</div><div class="cell-sub">${esc(i.offerRef || '')}</div></td><td>${esc(i.vendorId || '\u2014')}</td><td>${esc((whs.find(w => w.id === i.warehouseId) || {}).name || i.warehouseId || '\u2014')}</td><td class="num">${num(i.onHandQty || 0)}</td><td class="num">${num(i.reservedQty || 0)}</td><td class="num">${Number(i.damagedQty || 0) ? '<span style="color:var(--danger)">' + num(i.damagedQty) + '</span>' : '0'}</td><td class="num">${Number(i.blockedQty || 0) ? '<span style="color:var(--danger)">' + num(i.blockedQty) + '</span>' : '0'}</td><td class="num"><strong>${num(i.availableQty ?? i.onHandQty ?? 0)}</strong></td><td class="num">${num(i.lowStockThreshold || 5)}</td><td><div class="table-actions"><button class="btn ghost sm" onclick="openOpsAdjustModal(${q(i.id)})">Adjust</button><button class="btn ghost sm" onclick="openOpsTransferModal(${q(i.id)})">Transfer</button><button class="btn ghost sm" onclick="openOpsConditionModal(${q(i.id)})">Condition</button><button class="btn ghost sm" onclick="openOpsBarcodeModal(${q(i.sku || i.id || '')})">Barcode</button></div></td></tr>`).join('')}</tbody></table></div><div class="panel-foot">${pager('warehouse', pg.page, pg.pages, pg.total)}</div>` : emptyBox('No inventory items match your filters', 'Receive inventory or clear filters.', 'ledger')}</div>
    <div class="panel" style="margin-bottom:18px"><div class="panel-head"><div><h2>Cycle counts</h2><p>Physical count sessions and variance adjustments</p></div><button class="btn ghost sm" onclick="openOpsCycleCountModal()">${icon('plus')} New cycle count</button></div>${ccs.length ? `<div class="table-wrap"><table class="data"><thead><tr><th>Count</th><th>Warehouse</th><th>Items</th><th>Adjusted</th><th>Notes</th><th>By</th><th>When</th></tr></thead><tbody>${ccs.slice(0, 8).map(c => `<tr><td class="mono">${esc(c.id)}</td><td>${esc((whs.find(w => w.id === c.warehouseId) || {}).name || c.warehouseId || '\u2014')}</td><td class="num">${num(c.itemsCounted || 0)}</td><td class="num">${num(c.adjustedCount || 0)}</td><td class="cell-sub">${esc(c.notes || '\u2014')}</td><td class="cell-sub">${esc(c.createdBy || '\u2014')}</td><td class="cell-sub">${esc(dateFmt(c.createdAt))}</td></tr>`).join('')}</tbody></table></div>` : emptyBox('No cycle counts yet', 'Run a cycle count to reconcile warehouse stock.', 'check')}</div>
    <div class="panel"><div class="panel-head"><div><h2>Recent stock movements</h2><p>Immutable audit trail of warehouse stock changes</p></div></div>${moves.length ? `<div class="table-wrap"><table class="data"><thead><tr><th>SKU</th><th>Type</th><th>Delta</th><th>On hand</th><th>Reserved</th><th>When</th></tr></thead><tbody>${moves.slice(-10).reverse().map(m => `<tr><td class="mono">${esc(m.sku || '')}</td><td><span class="tag">${esc(m.type || '')}</span></td><td class="num">${Number(m.qtyDelta) > 0 ? '+' : ''}${esc(m.qtyDelta)}</td><td>${esc(m.beforeOnHand)} \u2192 ${esc(m.afterOnHand)}</td><td>${esc(m.beforeReserved)} \u2192 ${esc(m.afterReserved)}</td><td class="cell-sub">${esc(dateFmt(m.createdAt))}</td></tr>`).join('')}</tbody></table></div>` : emptyBox('No stock movements yet', 'Receipts, adjustments and transfers will appear here.', 'ledger')}</div>`;
}
function openOpsWarehouseModal() {
  openModal({ title: 'Add warehouse', subtitle: 'Register a fulfillment location', body: `<form id="opsWhForm" onsubmit="submitOpsWarehouse(event)"><div class="field"><label for="owName">Warehouse name</label><input class="input" id="owName" placeholder="e.g. Qvanto Mumbai WH" required></div><div class="form-grid"><div class="field"><label for="owVendor">Vendor ID</label><input class="input" id="owVendor" value="v1" required></div><div class="field"><label for="owCode">Code</label><input class="input" id="owCode" placeholder="WH-MUM-01"></div><div class="field"><label for="owCity">City</label><input class="input" id="owCity" placeholder="Mumbai"></div><div class="field"><label for="owState">State</label><input class="input" id="owState" placeholder="Maharashtra"></div><div class="field"><label for="owPin">PIN code</label><input class="input" id="owPin" placeholder="400001"></div></div><p class="login-error" id="owErr" role="alert"></p></form>`, footer: `<button class="btn ghost" onclick="closeModal()">Cancel</button><button class="btn primary" type="submit" form="opsWhForm">Add warehouse</button>` });
}
async function submitOpsWarehouse(e) {
  e.preventDefault(); formError('owErr', ''); const name = $('owName').value.trim(); if (!name) return formError('owErr', 'Warehouse name is required.');
  try { await api('/api/warehouses', { method: 'POST', body: { name, vendorId: $('owVendor').value.trim() || 'v1', code: $('owCode').value.trim() || 'WH-' + Date.now().toString().slice(-5), city: $('owCity').value.trim(), state: $('owState').value.trim(), pincode: $('owPin').value.trim() } }); closeModal(); await reloadCurrent('Warehouse added'); } catch (err) { formError('owErr', err.message); }
}
function openOpsInventoryModal() {
  const whs = arr('warehouses'); if (!whs.length) return toast('Add a warehouse first', 'error');
  openModal({ title: 'Add inventory item', subtitle: 'Receive stock into a warehouse', body: `<form id="opsInvForm" onsubmit="submitOpsInventory(event)"><div class="form-grid"><div class="field"><label for="oiSku">SKU</label><input class="input" id="oiSku" placeholder="SKU-NEW-001" required></div><div class="field"><label for="oiWh">Warehouse</label><select class="input" id="oiWh">${whs.map(w => `<option value="${esc(w.id)}">${esc(w.name || w.id)} · ${esc(w.vendorId || '')}</option>`).join('')}</select></div><div class="field"><label for="oiVendor">Vendor ID</label><input class="input" id="oiVendor" value="v1" required></div><div class="field"><label for="oiQty">On-hand quantity</label><input class="input" id="oiQty" type="number" min="0" step="1" value="10" required></div><div class="field"><label for="oiThreshold">Low-stock threshold</label><input class="input" id="oiThreshold" type="number" min="0" step="1" value="5"></div><div class="field"><label for="oiOffer">Offer reference</label><input class="input" id="oiOffer" placeholder="Optional offer ref"></div></div><p class="login-error" id="oiErr" role="alert"></p></form>`, footer: `<button class="btn ghost" onclick="closeModal()">Cancel</button><button class="btn primary" type="submit" form="opsInvForm">Add inventory</button>` });
}
async function submitOpsInventory(e) {
  e.preventDefault(); formError('oiErr', ''); const sku = $('oiSku').value.trim(), qty = Number($('oiQty').value); if (!sku) return formError('oiErr', 'SKU is required.'); if (!(qty >= 0)) return formError('oiErr', 'Quantity must be zero or more.');
  try { await api('/api/inventory', { method: 'POST', body: { sku, vendorId: $('oiVendor').value.trim() || 'v1', offerRef: $('oiOffer').value.trim() || sku.toLowerCase(), warehouseId: $('oiWh').value, onHandQty: qty, lowStockThreshold: Number($('oiThreshold').value) || 5 } }); closeModal(); await reloadCurrent('Inventory item added'); } catch (err) { formError('oiErr', err.message); }
}
function openOpsAdjustModal(id) {
  const i = arr('inventory').find(x => x.id === id); if (!i) return toast('Inventory item not found', 'error');
  openModal({ title: 'Adjust stock', subtitle: `${i.sku || i.id} · ${i.onHandQty || 0} on hand`, body: `<form id="opsAdjForm" onsubmit="submitOpsAdjust(event,${q(id)})"><div class="form-grid"><div class="field"><label for="oaDelta">Quantity change</label><input class="input" id="oaDelta" type="number" step="1" value="1" required><span class="hint">Positive adds stock, negative removes stock.</span></div><div class="field"><label for="oaReason">Reason</label><input class="input" id="oaReason" placeholder="Receipt, damage, cycle count…" required></div></div><p class="login-error" id="oaErr" role="alert"></p></form>`, footer: `<button class="btn ghost" onclick="closeModal()">Cancel</button><button class="btn primary" type="submit" form="opsAdjForm">Apply adjustment</button>` });
}
async function submitOpsAdjust(e, id) {
  e.preventDefault(); formError('oaErr', ''); const delta = Number($('oaDelta').value), reason = $('oaReason').value.trim(); if (!delta) return formError('oaErr', 'Enter a non-zero adjustment.'); if (!reason) return formError('oaErr', 'Reason is required.');
  try { await api('/api/inventory/' + encodeURIComponent(id) + '/adjust', { method: 'POST', body: { delta, reason } }); closeModal(); await reloadCurrent('Stock adjusted'); } catch (err) { formError('oaErr', err.message); }
}
function openOpsTransferModal(id) {
  const i = arr('inventory').find(x => x.id === id); if (!i) return; const dests = arr('warehouses').filter(w => w.id !== i.warehouseId); if (!dests.length) return toast('Add another warehouse before transferring stock', 'error');
  openModal({ title: 'Transfer stock', subtitle: `${i.sku || i.id} · ${i.availableQty ?? i.onHandQty ?? 0} available`, body: `<form id="opsTrForm" onsubmit="submitOpsTransfer(event,${q(id)})"><div class="form-grid"><div class="field"><label for="otQty">Quantity</label><input class="input" id="otQty" type="number" min="1" max="${esc(Number(i.availableQty ?? i.onHandQty) || 0)}" step="1" value="1" required></div><div class="field"><label for="otDest">Destination warehouse</label><select class="input" id="otDest">${dests.map(w => `<option value="${esc(w.id)}">${esc(w.name || w.id)} · ${esc(w.vendorId || '')}</option>`).join('')}</select></div></div><p class="login-error" id="otErr" role="alert"></p></form>`, footer: `<button class="btn ghost" onclick="closeModal()">Cancel</button><button class="btn primary" type="submit" form="opsTrForm">Transfer stock</button>` });
}
async function submitOpsTransfer(e, id) {
  e.preventDefault(); formError('otErr', ''); const qty = Number($('otQty').value); if (!(qty > 0)) return formError('otErr', 'Enter a positive quantity.');
  try { await api('/api/inventory/' + encodeURIComponent(id) + '/transfer', { method: 'POST', body: { qty, toWarehouseId: $('otDest').value } }); closeModal(); await reloadCurrent('Stock transferred'); } catch (err) { formError('otErr', err.message); }
}

/* ---------- Warehouse: condition, barcode, scan, cycle count ---------- */
function openOpsConditionModal(id) {
  const item = arr('inventory').find(x => String(x.id) === String(id)); if (!item) return toast('Inventory item not found', 'error');
  openModal({ title: 'Stock condition', subtitle: `${item.sku || item.id} \u00b7 ${item.warehouseId || ''}`, body: `<form id="opsConditionForm" onsubmit="submitOpsCondition(event,${q(id)})"><div class="notice small" style="margin:0 0 12px">On hand <strong>${num(item.onHandQty || 0)}</strong> \u00b7 Reserved <strong>${num(item.reservedQty || 0)}</strong> \u00b7 Damaged <strong>${num(item.damagedQty || 0)}</strong> \u00b7 Blocked <strong>${num(item.blockedQty || 0)}</strong> \u00b7 Available <strong>${num(item.availableQty || 0)}</strong></div><div class="form-grid"><div class="field"><label for="opsCondAction">Condition action</label><select class="input" id="opsCondAction"><option value="DAMAGE">Mark as damaged</option><option value="BLOCK">Block / hold units</option><option value="UNBLOCK">Release blocked units</option><option value="RESTORE_DAMAGE">Restore damaged to sellable</option></select></div><div class="field"><label for="opsCondQty">Quantity</label><input class="input" id="opsCondQty" type="number" min="1" step="1" value="1" required></div></div><div class="field"><label for="opsCondReason">Reason</label><input class="input" id="opsCondReason" placeholder="Water damage, quality inspection hold\u2026" required></div><p class="login-error" id="opsCondErr" role="alert"></p></form>`, footer: `<button class="btn ghost" onclick="closeModal()">Cancel</button><button class="btn primary" type="submit" form="opsConditionForm">Update condition</button>` });
}
async function submitOpsCondition(e, id) {
  e.preventDefault(); formError('opsCondErr', ''); const action = $('opsCondAction').value, qty = Number($('opsCondQty').value), reason = $('opsCondReason').value.trim();
  if (!(qty > 0) || qty !== Math.floor(qty)) return formError('opsCondErr', 'Enter a positive whole quantity.'); if (!reason) return formError('opsCondErr', 'Reason is required.');
  try { await api('/api/inventory/' + encodeURIComponent(id) + '/condition', { method: 'POST', body: { action, qty, reason } }); closeModal(); await reloadCurrent('Stock condition updated'); } catch (err) { formError('opsCondErr', err.message); }
}
async function openOpsBarcodeModal(value) {
  try {
    const d = await api('/api/inventory/barcode?value=' + encodeURIComponent(String(value || '')));
    openModal({ title: 'Barcode label', subtitle: String(d.value || value || '') + ' \u00b7 ' + String(d.format || 'CODE39'), body: `<div class="barcode-label" style="background:#fff;border:1px solid var(--line);border-radius:10px;padding:16px;display:flex;flex-direction:column;align-items:center;gap:8px">${d.svg || ''}<div class="cell-sub mono">Code 39 \u00b7 ${esc(String(d.value || ''))}</div></div><p class="cell-sub" style="margin-top:10px">Print and affix this label to the SKU bin or product packaging. Barcode scanners type the value into the Scan SKU field.</p>`, footer: `<button class="btn ghost" onclick="closeModal()">Close</button><button class="btn primary" onclick="printOpsBarcodeLabel()">${icon('printer')} Print label</button>` });
  } catch (err) { toast(err.message || 'Could not generate barcode', 'error'); }
}
function printOpsBarcodeLabel() {
  const el = document.querySelector('.barcode-label'); if (!el) return;
  const w = window.open('', '_blank'); if (!w) return toast('Allow pop-ups to print the barcode', 'error');
  w.document.write('<!doctype html><html><head><title>Qvanto Barcode</title><style>body{font-family:Arial,sans-serif;margin:24px;display:flex;justify-content:center}svg{max-width:100%}</style></head><body>' + el.innerHTML + '</body></html>');
  w.document.close(); w.focus(); setTimeout(() => { try { w.print(); } catch (e) {} }, 150);
}
function openOpsScanModal() {
  openModal({ title: 'Scan SKU / barcode', subtitle: 'Find a warehouse stock item quickly', body: `<form id="opsScanForm" onsubmit="submitOpsScan(event)"><div class="field"><label for="opsScanSku">SKU or barcode value</label><input class="input mono" id="opsScanSku" placeholder="Scan barcode or type SKU and press Enter" autocomplete="off" required autofocus><span class="hint">USB / Bluetooth barcode scanners type into this field automatically. You can also type a SKU or offer reference.</span></div><p class="login-error" id="opsScanErr" role="alert"></p></form>`, footer: `<button class="btn ghost" onclick="closeModal()">Cancel</button><button class="btn primary" type="submit" form="opsScanForm">${icon('search')} Find item</button>` });
  setTimeout(() => { const el = $('opsScanSku'); if (el) el.focus(); }, 60);
}
function submitOpsScan(e) {
  e.preventDefault(); const msg = $('opsScanErr'); if (msg) msg.textContent = ''; const raw = String(($('opsScanSku') || {}).value || '').trim().toUpperCase(); if (!raw) { if (msg) msg.textContent = 'Scan or type a SKU first.'; return; }
  const item = arr('inventory').find(i => String(i.sku || '').toUpperCase() === raw || String(i.id || '').toUpperCase() === raw || String(i.offerRef || '').toUpperCase() === raw);
  if (!item) { if (msg) msg.textContent = 'No warehouse item matches "' + raw + '".'; return; }
  closeModal(); toast('Found ' + (item.sku || item.id)); openOpsConditionModal(item.id);
}
function openOpsCycleCountModal() {
  const whs = arr('warehouses'); if (!whs.length) return toast('Add a warehouse first', 'error'); const first = whs[0].id;
  openModal({ title: 'Warehouse cycle count', subtitle: 'Reconcile physical stock against warehouse records', wide: true, body: `<form id="opsCycleCountForm" onsubmit="submitOpsCycleCount(event)"><div class="form-grid"><div class="field"><label for="opsCcWarehouse">Warehouse</label><select class="input" id="opsCcWarehouse" onchange="renderOpsCycleCountRows(this.value)">${whs.map(w => `<option value="${esc(w.id)}">${esc(w.name || w.id)} \u00b7 ${esc(w.vendorId || '')}</option>`).join('')}</select></div><div class="field"><label for="opsCcNotes">Count notes</label><input class="input" id="opsCcNotes" placeholder="Monthly count, aisle 3, etc."></div></div><div class="field"><label>Counted quantities <span class="hint" style="display:inline">(enter physical quantity on hand)</span></label><div id="opsCcRows" style="display:grid;gap:7px"></div></div><p class="login-error" id="opsCcErr" role="alert"></p></form>`, footer: `<button class="btn ghost" onclick="closeModal()">Cancel</button><button class="btn primary" type="submit" form="opsCycleCountForm">${icon('check')} Submit cycle count</button>` });
  setTimeout(() => renderOpsCycleCountRows(first), 30);
}
function renderOpsCycleCountRows(whId) {
  const box = $('opsCcRows'); if (!box) return; const items = arr('inventory').filter(i => String(i.warehouseId) === String(whId));
  if (!items.length) { box.innerHTML = '<p class="muted" style="font-size:12px;margin:0">No inventory items in this warehouse.</p>'; return; }
  box.innerHTML = items.map(i => `<div class="cc-row" data-item-id="${esc(i.id || '')}" data-sku="${esc(i.sku || '')}" style="display:flex;align-items:center;gap:10px;border:1px solid var(--line);border-radius:8px;padding:8px 10px;background:var(--paper)"><div style="flex:1;min-width:0"><div class="cell-main mono">${esc(i.sku || i.id)}</div><div class="cell-sub">Vendor ${esc(i.vendorId || '\u2014')} \u00b7 system on hand ${num(i.onHandQty || 0)} \u00b7 reserved ${num(i.reservedQty || 0)} \u00b7 damaged ${num(i.damagedQty || 0)} \u00b7 blocked ${num(i.blockedQty || 0)}</div></div><input class="input cc-qty" type="number" min="0" step="1" value="${esc(Number(i.onHandQty || 0))}" aria-label="Counted quantity for ${esc(i.sku || i.id)}" style="width:100px"></div>`).join('');
}
async function submitOpsCycleCount(e) {
  e.preventDefault(); formError('opsCcErr', ''); const warehouseId = $('opsCcWarehouse').value; const rows = [...document.querySelectorAll('#opsCcRows .cc-row')]; if (!rows.length) return formError('opsCcErr', 'No inventory items in this warehouse.');
  const counts = rows.map(r => ({ inventoryItemId: r.dataset.itemId, sku: r.dataset.sku, countedQty: Number(r.querySelector('.cc-qty').value) }));
  for (const c of counts) if (!Number.isFinite(c.countedQty) || c.countedQty < 0 || c.countedQty !== Math.floor(c.countedQty)) return formError('opsCcErr', 'Counted quantities must be zero or more whole numbers.');
  try { const r = await api('/api/inventory/cycle-count', { method: 'POST', body: { warehouseId, counts, notes: $('opsCcNotes').value.trim() } }); closeModal(); await reloadCurrent('Cycle count ' + r.id + ' completed \u00b7 ' + (r.itemsCounted || 0) + ' items, ' + (r.adjustedCount || 0) + ' adjusted'); } catch (err) { formError('opsCcErr', err.message); }
}

/* ---------- KYC Verification ---------- */
function renderKyc() {
  const rows = arr('kyc'); const f = state.filters.kyc; const statuses = ['All', ...uniqueBy(rows, v => String(v.kycStatus || 'PENDING').toUpperCase())];
  const filtered = rows.filter(v => (f.status === 'All' || String(v.kycStatus || 'PENDING').toUpperCase() === f.status) && matches(v, ['name', 'category', 'description', 'id'], f.q));
  const pg = slicePage(filtered, 'kyc', 8); const counts = countBy(rows, v => String(v.kycStatus || 'PENDING').toUpperCase());
  return pageHead('KYC Verification', 'Review vendor onboarding details and record approval decisions.', `<button class="btn ghost" onclick="exportOpsKyc()">${icon('download')} Export CSV</button>`) + partialErrors(['kyc']) +
    `<div class="metric-strip">${metric('Total vendors', num(rows.length))}${metric('Pending review', num(counts.PENDING || 0))}${metric('Approved', num(counts.APPROVED || 0))}${metric('Rejected', num(counts.REJECTED || 0))}</div>
    <div class="panel"><div class="panel-head"><div class="toolbar" style="margin:0;flex:1"><div class="search-wrap">${icon('search')}<input class="input" placeholder="Search vendor, category, ID…" aria-label="Search KYC vendors" value="${esc(f.q)}" oninput="setFilterValue('kyc','q',this.value)" onkeydown="if(event.key==='Enter')applyFilter('kyc')"></div><select class="input" aria-label="Filter by KYC status" onchange="setFilterValue('kyc','status',this.value);applyFilter('kyc')">${statuses.map(s => `<option value="${esc(s)}" ${f.status === s ? 'selected' : ''}>${s === 'All' ? 'All KYC statuses' : esc(s)}</option>`).join('')}</select><button class="btn ghost sm" onclick="applyFilter('kyc')">Search</button></div><span class="result-count">${filtered.length} vendor${filtered.length === 1 ? '' : 's'}</span></div>
    ${pg.rows.length ? `<div class="table-wrap"><table class="data"><thead><tr><th>Vendor</th><th>Category</th><th>Rating</th><th>KYC status</th><th>Review</th><th>Actions</th></tr></thead><tbody>${pg.rows.map(v => { const st = String(v.kycStatus || 'PENDING').toUpperCase(); return `<tr><td><div class="cell-primary"><span class="avatar ${avatarTone(v.name)}">${esc(initials(v.name))}</span><div><div class="cell-main">${esc(v.name || '—')}</div><div class="cell-sub">${esc(v.id || '')}${v.description ? ' · ' + esc(v.description).slice(0, 42) : ''}</div></div></div></td><td>${esc(v.category || '—')}</td><td>★ ${esc(v.rating ?? '—')}</td><td>${badge(st)}</td><td><div class="table-actions">${st !== 'APPROVED' ? `<button class="btn success sm" onclick="reviewOpsKyc(${q(v.id)},'APPROVED')">${icon('check')} Approve</button>` : ''}${st !== 'REJECTED' ? `<button class="btn danger sm" onclick="reviewOpsKyc(${q(v.id)},'REJECTED')">Reject</button>` : ''}</div></td><td><button class="btn ghost sm" onclick="openOpsKycDrawer(${q(v.id)})">${icon('eye')} View</button></td></tr>`; }).join('')}</tbody></table></div><div class="panel-foot">${pager('kyc', pg.page, pg.pages, pg.total)}</div>` : emptyBox('No vendors match your KYC filters', 'Adjust your search or status filter.', 'shield')}</div>`;
}
function exportOpsKyc() { exportRows('qvanto-kyc-' + new Date().toISOString().slice(0, 10) + '.csv', arr('kyc'), 'No KYC records to export'); }
function openOpsKycDrawer(id) {
  const v = arr('kyc').find(x => x.id === id); if (!v) return;
  openModal({ drawer: true, title: v.name || 'Vendor', subtitle: v.id || '', body: `<dl class="kv"><dt>Vendor name</dt><dd>${esc(v.name || '—')}</dd><dt>Category</dt><dd>${esc(v.category || '—')}</dd><dt>Rating</dt><dd>★ ${esc(v.rating ?? '—')}</dd><dt>KYC status</dt><dd>${badge(v.kycStatus || 'PENDING')}</dd><dt>Verified</dt><dd>${v.verified ? 'Yes' : 'Pending verification'}</dd><dt>Description</dt><dd>${esc(v.description || '—')}</dd></dl>`, footer: `<button class="btn ghost" onclick="closeModal()">Close</button>${String(v.kycStatus || 'PENDING').toUpperCase() === 'PENDING' ? `<button class="btn success" onclick="closeModal();reviewOpsKyc(${q(v.id)},'APPROVED')">${icon('check')} Approve KYC</button>` : ''}` });
}
async function reviewOpsKyc(vendorId, status) { try { await api('/api/admin/kyc/review', { method: 'POST', body: { vendorId, status } }); await reloadCurrent('KYC ' + status.toLowerCase() + ' recorded'); } catch (err) { toast(err.message, 'error'); } }

/* ---------- Product Moderation ---------- */
function renderModeration() {
  const products = arr('products'); const f = state.filters.moderation; const cats = ['All', ...uniqueBy(products, p => p.cat)]; const statuses = ['All', ...uniqueBy(products, p => p.status || 'active')];
  const filtered = products.filter(p => (f.cat === 'All' || p.cat === f.cat) && (f.status === 'All' || String(p.status || 'active') === f.status) && matches(p, ['name', 'cat', 'seller', 'status', 'id'], f.q));
  const pg = slicePage(filtered, 'moderation', 10); const counts = countBy(products, p => String(p.status || 'active').toUpperCase());
  const pending = products.filter(p => ['PENDING_APPROVAL', 'PENDING'].includes(String(p.status || '').toUpperCase())).length;
  return pageHead('Product Moderation', 'Review seller listings and approve or reject catalogue changes.', `<button class="btn ghost" onclick="exportOpsProducts()">${icon('download')} Export CSV</button>`) + partialErrors(['products']) +
    `<div class="metric-strip">${metric('Catalogue items', num(products.length))}${metric('Pending approval', num(pending))}${metric('Approved / active', num((counts.APPROVED || 0) + (counts.ACTIVE || 0)))}${metric('Rejected', num(counts.REJECTED || 0))}</div>
    <div class="panel"><div class="panel-head"><div class="toolbar" style="margin:0;flex:1"><div class="search-wrap">${icon('search')}<input class="input" placeholder="Search product, seller, ID…" aria-label="Search products" value="${esc(f.q)}" oninput="setFilterValue('moderation','q',this.value)" onkeydown="if(event.key==='Enter')applyFilter('moderation')"></div><select class="input" aria-label="Filter by category" onchange="setFilterValue('moderation','cat',this.value);applyFilter('moderation')">${cats.map(c => `<option value="${esc(c)}" ${f.cat === c ? 'selected' : ''}>${c === 'All' ? 'All categories' : esc(c)}</option>`).join('')}</select><select class="input" aria-label="Filter by status" onchange="setFilterValue('moderation','status',this.value);applyFilter('moderation')">${statuses.map(s => `<option value="${esc(s)}" ${f.status === s ? 'selected' : ''}>${s === 'All' ? 'All statuses' : esc(s)}</option>`).join('')}</select><button class="btn ghost sm" onclick="applyFilter('moderation')">Search</button></div><span class="result-count">${filtered.length} product${filtered.length === 1 ? '' : 's'}</span></div>
    ${pg.rows.length ? `<div class="table-wrap"><table class="data"><thead><tr><th>Product</th><th>Category</th><th>Seller</th><th>Price</th><th>Status</th><th>Actions</th></tr></thead><tbody>${pg.rows.map(p => `<tr><td><div class="cell-primary"><span class="avatar ${avatarTone(p.id)}">${esc(initials(p.name))}</span><div><div class="cell-main">${esc(p.name || '—')}</div><div class="cell-sub mono">${esc(p.id || '')}</div></div></div></td><td>${esc(p.cat || '—')}</td><td>${esc(p.seller || '—')}</td><td class="num">${money(p.price || 0)}</td><td>${badge(p.status || 'active')}</td><td><div class="table-actions"><button class="btn success sm" onclick="moderateOpsProduct(${q(p.id)},'APPROVED')">${icon('check')} Approve</button><button class="btn danger sm" onclick="moderateOpsProduct(${q(p.id)},'REJECTED')">Reject</button><button class="btn ghost sm" onclick="openOpsProductModal(${q(p.id)})">${icon('edit')} Edit</button></div></td></tr>`).join('')}</tbody></table></div><div class="panel-foot">${pager('moderation', pg.page, pg.pages, pg.total)}</div>` : emptyBox('No products match your filters', 'Try another category, status or search term.', 'shield')}</div>`;
}
function exportOpsProducts() { exportRows('qvanto-products-' + new Date().toISOString().slice(0, 10) + '.csv', arr('products'), 'No products to export'); }
async function moderateOpsProduct(id, status) { try { await api('/api/admin/products/' + encodeURIComponent(id), { method: 'PUT', body: { status } }); await reloadCurrent('Product marked ' + status.toLowerCase()); } catch (err) { toast(err.message, 'error'); } }
function openOpsProductModal(id) {
  const p = arr('products').find(x => x.id === id); if (!p) return;
  openModal({ title: 'Edit product', subtitle: p.name || p.id, body: `<form id="opsProdForm" onsubmit="submitOpsProduct(event,${q(id)})"><div class="form-grid"><div class="field"><label for="oppPrice">Selling price incl. GST (₹)</label><input class="input" id="oppPrice" type="number" min="1" step="1" value="${esc(Number(p.price) || 0)}" required></div><div class="field"><label for="oppStatus">Moderation status</label><select class="input" id="oppStatus">${['ACTIVE', 'PENDING_APPROVAL', 'APPROVED', 'REJECTED', 'ARCHIVED'].map(s => `<option value="${s}" ${String(p.status || '').toUpperCase() === s || (String(p.status || '').toLowerCase() === 'active' && s === 'ACTIVE') ? 'selected' : ''}>${s}</option>`).join('')}</select></div></div><p class="login-error" id="oppErr" role="alert"></p></form>`, footer: `<button class="btn ghost" onclick="closeModal()">Cancel</button><button class="btn primary" type="submit" form="opsProdForm">Save changes</button>` });
}
async function submitOpsProduct(e, id) {
  e.preventDefault(); formError('oppErr', ''); const price = Number($('oppPrice').value); if (!(price > 0)) return formError('oppErr', 'Price must be greater than 0.');
  try { await api('/api/admin/products/' + encodeURIComponent(id), { method: 'PUT', body: { price, status: $('oppStatus').value } }); closeModal(); await reloadCurrent('Product updated'); } catch (err) { formError('oppErr', err.message); }
}

/* ---------- Risk & Audit ---------- */
function renderRisk() {
  const audit = arr('audit'), kyc = arr('kyc'), products = arr('products'), payments = arr('payments'); const f = state.filters.risk;
  const riskData = obj('risk'), held = Array.isArray(riskData.held) ? riskData.held : [], reviewOrders = Array.isArray(riskData.review) ? riskData.review : [], rules = (riskData.rules && typeof riskData.rules === 'object') ? riskData.rules : {};
  const scoredRaw = Array.isArray(riskData.signals) ? riskData.signals : (Array.isArray(riskData.scored) ? riskData.scored : []); const scored = scoredRaw.slice().sort((a, b) => Number(b.riskScore || 0) - Number(a.riskScore || 0));
  const actions = ['All', ...uniqueBy(audit, a => a.action || 'EVENT')];
  const filtered = audit.filter(a => (f.action === 'All' || a.action === f.action) && matches(a, ['action', 'actor', 'detail'], f.q)).slice().reverse();
  const pg = slicePage(filtered, 'risk', 10);
  const failedPay = payments.filter(p => String(p.status || '').toUpperCase() === 'FAILED').length; const refundPay = payments.filter(p => /REFUND/.test(String(p.status || '').toUpperCase())).length;
  const pendingKyc = kyc.filter(k => String(k.kycStatus || 'PENDING').toUpperCase() === 'PENDING').length; const flaggedProducts = products.filter(p => ['REJECTED', 'PENDING_APPROVAL'].includes(String(p.status || '').toUpperCase())).length;
  const signals = [];
  if (held.length) signals.push({ tone: 'danger', title: held.length + ' order(s) on risk hold', desc: 'Shipments are blocked until the hold is released by Risk/Admin.' });
  if (failedPay) signals.push({ tone: 'danger', title: failedPay + ' failed payment(s)', desc: 'Review gateway failure reasons before retrying customer orders.' });
  if (refundPay) signals.push({ tone: 'warn', title: refundPay + ' payment(s) with refunds', desc: 'Confirm refunds match return approvals in Finance Ops.' });
  if (pendingKyc) signals.push({ tone: 'info', title: pendingKyc + ' vendor(s) pending KYC', desc: 'Coordinate with KYC Verification before payouts are enabled.' });
  if (flaggedProducts) signals.push({ tone: 'warn', title: flaggedProducts + ' product(s) pending/rejected', desc: 'Review moderation decisions for catalogue quality.' });
  if (!signals.length) signals.push({ tone: 'success', title: 'No open advisory signals', desc: 'Current demo data shows no failed payments, pending KYC or flagged products.' });
  return pageHead('Risk & Audit', 'Advisory risk signals and the marketplace audit trail.', `<button class="btn ghost" onclick="exportOpsAudit()">${icon('download')} Export audit log</button>`) + partialErrors(['risk', 'audit', 'kyc', 'products', 'payments']) +
    `<div class="ops-advisory">${icon('info')}<div><strong>Advisory + automated scoring.</strong> Velocity, shared-address and shared-device signals are computed at order creation. Orders at or above the configured risk score threshold are placed on hold automatically; other signals are advisory for human review.</div></div>
    <div class="metric-strip">${metric('Audit events', num(audit.length))}${metric('Orders on risk hold', num(held.length))}${metric('Signal-scored orders', num(scored.length))}${metric('Failed payments', num(failedPay))}${metric('Pending KYC', num(pendingKyc))}</div>
    <div class="grid-2" style="margin-bottom:18px"><div class="panel"><div class="panel-head"><div><h2>Risk signals</h2><p>Advisory observations for analyst review</p></div></div><div class="panel-body"><div class="attention-list">${signals.map(s => `<div class="attention-item" style="cursor:default"><span class="attention-icon ${s.tone}">${icon(s.tone === 'success' ? 'check' : 'alert')}</span><span class="attention-body"><span class="attention-title" style="display:block">${esc(s.title)}</span><span class="attention-desc">${esc(s.desc)}</span></span></div>`).join('')}</div></div></div><div class="panel"><div class="panel-head"><div><h2>Review ownership</h2><p>Human-in-the-loop guardrails</p></div></div><div class="panel-body"><div class="stack" style="gap:12px"><div class="flag-card"><div><div class="name">No automatic enforcement</div><div class="sub">Risk page is read-only over operational records.</div></div>${badge('ADVISORY')}</div><div class="flag-card"><div><div class="name">Admin actions audited</div><div class="sub">${num(audit.length)} audit event${audit.length === 1 ? '' : 's'} recorded.</div></div>${badge('AUDITED')}</div></div></div></div></div>
    <div class="panel" style="margin-bottom:18px"><div class="panel-head"><div><h2>Risk scoring signals</h2><p>Order velocity, shared delivery address and shared device checks</p></div><span class="result-count">${scored.length} scored</span></div>${scored.length ? `<div class="table-wrap"><table class="data"><thead><tr><th>Order</th><th>Customer</th><th>Score</th><th>Signals</th><th>Hold state</th><th>Action</th></tr></thead><tbody>${scored.map(o => { const sigs = Array.isArray(o.riskSignals) ? o.riskSignals : []; const sigTxt = sigs.map(sg => `${esc(sg.type || 'SIGNAL')} +${esc(sg.score || 0)} · ${esc(sg.detail || '')}`).join('<br>') || '—'; return `<tr><td><div class="cell-main mono">${esc(o.id)}</div><div class="cell-sub">${esc(dateFmt(o.createdAt || o.date))}</div></td><td class="cell-sub">${esc(o.userId || '—')}</td><td class="num"><strong>${Number(o.riskScore || 0)}</strong><div class="cell-sub">/ 100</div></td><td class="cell-sub" style="line-height:1.55">${sigTxt}</td><td>${o.riskHold ? badge('HELD') + `<div class="cell-sub">${esc(o.riskHoldBy || o.riskHoldReason || '')}</div>` : badge('NOT HELD')}</td><td>${o.riskHold ? `<span class="cell-sub">Use holds table to release</span>` : `<button class="btn danger sm" onclick="riskHoldOrder(${q(o.id)},true)">Hold order</button>`}</td></tr>`; }).join('')}</tbody></table></div>` : emptyBox('No scored risk signals yet', 'Velocity, shared-address and shared-device signals appear as orders are placed.', 'shield')}</div>
    <div class="panel" style="margin-bottom:18px"><div class="panel-head"><div><h2>Risk holds &amp; rules</h2><p>Orders held here cannot be shipped until released</p></div><span class="result-count">${held.length} held · ${reviewOrders.length} awaiting payment</span></div>${held.length ? `<div class="table-wrap"><table class="data"><thead><tr><th>Order</th><th>Customer</th><th>Total</th><th>Payment</th><th>Hold reason</th><th>Held by</th><th>Action</th></tr></thead><tbody>${held.map(o => `<tr><td><div class="cell-main mono">${esc(o.id)}</div><div class="cell-sub">${esc(dateFmt(o.createdAt || o.date))}</div></td><td class="cell-sub">${esc(o.customer || o.userId || '—')}</td><td class="num">${money(o.total || 0)}</td><td>${esc(o.paymentMethod || '—')} · ${badge(o.paymentStatus || 'PENDING')}</td><td>${esc(o.riskHoldReason || '—')}</td><td class="cell-sub">${esc(o.riskHoldBy || 'system')}</td><td><button class="btn success sm" onclick="riskHoldOrder(${q(o.id)},false)">${icon('check')} Release hold</button></td></tr>`).join('')}</tbody></table></div>` : `<div class="panel-body"><p class="cell-sub" style="line-height:1.6">No orders are currently held. New COD orders above ₹${Number(rules.codHoldThreshold || 100000).toLocaleString('en-IN')} and high-value orders above ₹${Number(rules.highValueHoldThreshold || 150000).toLocaleString('en-IN')} are placed on hold automatically until reviewed.</p></div>`}</div>
    <div class="panel" style="margin-bottom:18px"><div class="panel-head"><div><h2>Automatic hold thresholds &amp; scoring rules</h2><p>Applied to new orders at creation time and on manual rescore</p></div><div class="table-actions"><button class="btn ghost sm" onclick="opsRescoreOrders()">${icon('refresh')} Rescore all orders</button><button class="btn primary sm" onclick="saveRiskRules()">${icon('check')} Save rules</button></div></div><div class="panel-body"><div class="form-grid"><div class="field"><label for="riskCod">COD hold threshold (₹)</label><input class="input" id="riskCod" type="number" min="0" step="1" value="${Number(rules.codHoldThreshold || 100000)}"></div><div class="field"><label for="riskHigh">High-value hold threshold (₹)</label><input class="input" id="riskHigh" type="number" min="0" step="1" value="${Number(rules.highValueHoldThreshold || 150000)}"></div></div><div class="form-grid" style="margin-top:10px"><div class="field"><label for="riskVelocityWindow">Velocity window (hours)</label><input class="input" id="riskVelocityWindow" type="number" min="1" max="168" step="1" value="${Number(rules.velocityWindowHours || 24)}"></div><div class="field"><label for="riskVelocityOrders">Velocity order threshold</label><input class="input" id="riskVelocityOrders" type="number" min="1" max="1000" step="1" value="${Number(rules.velocityOrderThreshold || 10)}"></div><div class="field"><label for="riskAddressThreshold">Shared address account threshold</label><input class="input" id="riskAddressThreshold" type="number" min="2" max="100" step="1" value="${Number(rules.sharedAddressAccountThreshold || 3)}"></div></div><div class="form-grid" style="margin-top:10px"><div class="field"><label for="riskDeviceThreshold">Shared device account threshold</label><input class="input" id="riskDeviceThreshold" type="number" min="2" max="100" step="1" value="${Number(rules.sharedDeviceAccountThreshold || 2)}"></div><div class="field"><label for="riskScoreHold">Auto-hold score threshold (0–100)</label><input class="input" id="riskScoreHold" type="number" min="0" max="100" step="1" value="${Number(rules.riskScoreHoldThreshold ?? 75)}"></div></div><p class="hint" style="margin-top:8px">Scoring: velocity +25, shared address +30, shared device +35. Set auto-hold threshold to 0 to disable score-based holds while retaining advisory signals.</p></div></div>
    <div class="panel"><div class="panel-head"><div class="toolbar" style="margin:0;flex:1"><div class="search-wrap">${icon('search')}<input class="input" placeholder="Search action, actor, detail…" aria-label="Search audit logs" value="${esc(f.q)}" oninput="setFilterValue('risk','q',this.value)" onkeydown="if(event.key==='Enter')applyFilter('risk')"></div><select class="input" aria-label="Filter audit logs by action" onchange="setFilterValue('risk','action',this.value);applyFilter('risk')">${actions.map(a => `<option value="${esc(a)}" ${f.action === a ? 'selected' : ''}>${a === 'All' ? 'All actions' : esc(a)}</option>`).join('')}</select><button class="btn ghost sm" onclick="applyFilter('risk')">Search</button></div><span class="result-count">${filtered.length} event${filtered.length === 1 ? '' : 's'}</span></div>
    ${pg.rows.length ? `<div class="table-wrap"><table class="data"><thead><tr><th>Time</th><th>Actor</th><th>Action</th><th>Detail</th></tr></thead><tbody>${pg.rows.map(a => `<tr><td class="cell-sub" style="white-space:nowrap">${esc(dateFmt(a.at))}</td><td>${esc(a.actor || 'system')}</td><td><span class="tag">${esc(a.action || 'EVENT')}</span></td><td class="cell-sub">${esc(a.detail || '—')}</td></tr>`).join('')}</tbody></table></div><div class="panel-foot">${pager('risk', pg.page, pg.pages, pg.total)}</div>` : emptyBox('No audit events match your filters', 'Administrative actions across panels are recorded here.', 'clock')}</div>`;
}
async function riskHoldOrder(id, hold) {
  const reason = hold ? (prompt('Reason for risk hold:', 'Manual risk review') || 'Manual risk review') : (prompt('Release reason:', 'Risk cleared') || 'Risk cleared');
  try { await api('/api/ops/risk/holds/' + encodeURIComponent(id), { method: 'POST', body: { hold, reason } }); await reloadCurrent('Order ' + id + ' risk hold ' + (hold ? 'applied' : 'released')); } catch (err) { toast(err.message, 'error'); }
}
async function saveRiskRules() {
  const body = { codHoldThreshold: Number($('riskCod').value), highValueHoldThreshold: Number($('riskHigh').value), velocityWindowHours: Number($('riskVelocityWindow').value), velocityOrderThreshold: Number($('riskVelocityOrders').value), sharedAddressAccountThreshold: Number(($('riskAddressThreshold') || {}).value), sharedDeviceAccountThreshold: Number(($('riskDeviceThreshold') || {}).value), riskScoreHoldThreshold: Number(($('riskScoreHold') || {}).value) };
  try { await api('/api/ops/risk/rules', { method: 'PUT', body }); await reloadCurrent('Risk rules saved'); } catch (err) { toast(err.message, 'error'); }
}
async function opsRescoreOrders() { try { const r = await api('/api/ops/risk/rescore', { method: 'POST', body: {} }); await reloadCurrent('Rescored ' + (r.scored || 0) + ' order(s)'); } catch (err) { toast(err.message || 'Could not rescore orders', 'error'); } }
function exportOpsAudit() { exportRows('qvanto-audit-' + new Date().toISOString().slice(0, 10) + '.csv', arr('audit'), 'No audit events to export'); }
function exportRows(filename, rows, emptyMsg = 'No records to export') {
  if (!rows || !rows.length) return toast(emptyMsg, 'error');
  const flat = rows.map(r => { const o = {}; for (const [k, v] of Object.entries(r || {})) o[k] = v == null ? '' : (typeof v === 'object' ? JSON.stringify(v) : v); return o; });
  const keys = [...new Set(flat.flatMap(r => Object.keys(r)))];
  const cell = v => { let s = String(v ?? ''); if (/^[=+\-@]/.test(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"'; };
  const csv = [keys.map(cell).join(','), ...flat.map(r => keys.map(k => cell(r[k])).join(','))].join('\r\n');
  const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' }); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = filename; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(a.href); toast('Downloaded ' + filename);
}

/* ---------- Recovery Ops (Phase 4 delivery queue) ---------- */
function opsRecoveryStatuses() {
  return ['BLOCKED_PROVIDER_NOT_CONFIGURED', 'BLOCKED_PROVIDER_UNSUPPORTED', 'BLOCKED_RECIPIENT_MISSING', 'FAILED', 'SENT', 'DELIVERED', 'READY', 'QUEUED', 'SENDING', 'PLANNED', 'SUPPRESSED_NO_CONSENT', 'SUPPRESSED_PREFERENCE', 'SUPPRESSED_FREQUENCY_CAP', 'CANCELLED'];
}
function opsRecoveryCanRetry(status) {
  return ['FAILED', 'BLOCKED_PROVIDER_NOT_CONFIGURED', 'BLOCKED_PROVIDER_UNSUPPORTED', 'BLOCKED_RECIPIENT_MISSING'].includes(String(status || '').toUpperCase());
}
function opsRecoveryCanCancel(status) {
  return ['PLANNED', 'READY', 'QUEUED'].includes(String(status || '').toUpperCase());
}
async function loadRecoveryOpsMessages(page) {
  const f = state.filters.recovery; const pg = Math.max(1, Number(page) || 1); f.page = pg;
  const params = new URLSearchParams({ page: String(pg), pageSize: '20' });
  if (f.status && f.status !== 'All') params.set('status', f.status);
  if (f.channel && f.channel !== 'All') params.set('channel', f.channel);
  if (f.q && f.q.trim()) params.set('q', f.q.trim());
  try { state.data.messages = await api('/api/ops/recovery/messages?' + params.toString()); delete state.errors.messages; }
  catch (e) { state.errors.messages = e.message || 'Could not load messages'; }
  renderContent();
}
function renderRecoveryOps() {
  const ov = obj('overview'); const delivery = ov.delivery || {}; const msgSummary = delivery.messages || {};
  const byStatus = msgSummary.byStatus || {};
  const sent = Number(byStatus.SENT || 0) + Number(byStatus.DELIVERED || 0);
  const blocked = Object.keys(byStatus).filter(k => /^(FAILED|BLOCKED_)/.test(k)).reduce((a, k) => a + Number(byStatus[k] || 0), 0);
  const suppressed = Object.keys(byStatus).filter(k => k.startsWith('SUPPRESSED_')).reduce((a, k) => a + Number(byStatus[k] || 0), 0);
  const queue = ov.queue || {}; const main = queue.main || {}; const dlq = queue.deadLetter || {};
  const providers = ov.providers || {};
  const pushTokens = ov.pushTokens || {};
  const retentionInfo = ov.retention || {};
  const retentionPolicy = retentionInfo.policy || {};
  const retentionLast = retentionInfo.lastRun || null;
  const alerts = Array.isArray(ov.alerts) ? ov.alerts : [];
  const messages = obj('messages'); const items = Array.isArray(messages.items) ? messages.items : [];
  const f = state.filters.recovery;
  const statuses = ['All', ...opsRecoveryStatuses()];
  const channels = ['All', 'EMAIL', 'IN_APP', 'SMS', 'WHATSAPP', 'PUSH'];
  const rows = items.length ? items.map(m => {
    const st = String(m.status || '');
    return `<tr>
      <td><div class="cell-main mono">${esc(String(m.id || '').slice(0, 8))}…</div><div class="cell-sub">${esc(m.customerRef || '—')}</div></td>
      <td><div class="cell-main">${esc(m.workflowName || m.triggerType || '—')}</div><div class="cell-sub">${esc(m.templateCode || m.channel || '')}</div></td>
      <td><span class="tag">${esc(m.channel || '—')}</span></td>
      <td>${badge(st || '—')}<div class="cell-sub">${esc(m.failureCode || '')}</div></td>
      <td class="cell-sub">${esc(dateFmt(m.scheduledAt))}${m.sentAt ? '<br>Sent ' + esc(dateFmt(m.sentAt)) : ''}</td>
      <td class="num">${num(m.attemptCount || 0)} / ${num(m.maxAttempts || 1)}</td>
      <td><div class="table-actions">
        <button class="btn ghost sm" onclick="openRecoveryOpsMessage(${q(m.id)})">${icon('eye')} View</button>
        ${opsRecoveryCanRetry(st) ? `<button class="btn primary sm" onclick="retryRecoveryOpsMessage(${q(m.id)})">${icon('refresh')} Retry</button>` : ''}
        ${opsRecoveryCanCancel(st) ? `<button class="btn danger sm" onclick="cancelRecoveryOpsMessage(${q(m.id)})">Cancel</button>` : ''}
      </div></td>
    </tr>`;
  }).join('') : `<tr><td colspan="7">${emptyBox('No recovery messages match your filters', 'Messages are created when an active workflow matches an eligible recovery event.', 'clock')}</td></tr>`;
  const page = Number(messages.page || 1); const pages = Number(messages.totalPages || 0); const total = Number(messages.total || 0);
  const providerRows = Object.keys(providers).map(ch => { const p = providers[ch] || {}; const ready = p.ready === true; return `<tr><td><span class="tag">${esc(ch)}</span></td><td>${esc(p.providerLabel || p.provider || '—')}</td><td>${esc(p.mode || '—')}</td><td>${badge(ready ? 'READY' : 'BLOCKED')}</td><td class="cell-sub">${ready ? 'Real adapter available' : esc((p.reasonCode || '') + (p.reason ? ' · ' + p.reason : ''))}</td></tr>`; }).join('');
  const suppressions = Array.isArray(obj('suppressions').suppressions) ? obj('suppressions').suppressions : [];
  const supRows = suppressions.length ? suppressions.map(s => `<tr>
      <td class="mono" title="${esc(s.contactHash || '')}">${esc(String(s.contactHash || '').slice(0, 16))}…</td>
      <td><span class="tag">${esc(s.channel || 'ALL')}</span></td>
      <td>${esc(s.source || '—')}</td>
      <td class="cell-sub" style="max-width:220px">${esc(s.reason || '—')}</td>
      <td class="cell-sub">${esc(dateFmt(s.createdAt))}</td>
      <td><button class="btn danger sm" onclick="removeOpsSuppression(${q(s.id)})">${icon('trash')} Remove</button></td>
    </tr>`).join('') : `<tr><td colspan="6" class="cell-sub" style="padding:14px">No suppressions yet. Unsubscribes and operator blocks appear here.</td></tr>`;
  return pageHead('Recovery Ops', 'Monitor the recovery delivery queue, retry failed or blocked messages, manage suppressions and verify provider readiness. All actions are audited.', `<button class="btn ghost" onclick="refreshData()">${icon('refresh')} Refresh</button>`) + partialErrors(['overview', 'messages', 'suppressions']) +
    `<div class="notice" style="margin-bottom:14px"><strong>Truthful delivery only:</strong> channels without a configured real provider are blocked and shown as such. Recovery messages are re-checked for consent, suppression, quiet hours and frequency caps before every send.</div>
    ${alerts.length ? `<div class="panel" style="margin-bottom:18px"><div class="panel-head"><div><h2>Alerts &amp; health</h2><p>Queue, outbox, blocked messages and provider readiness signals</p></div>${badge(alerts.some(a => a.severity === 'CRITICAL') ? 'CRITICAL' : alerts.some(a => a.severity === 'WARNING') ? 'ATTENTION' : 'HEALTHY')}</div><div class="panel-body"><div class="attention-list">${alerts.map(a => { const tone = a.severity === 'CRITICAL' || a.severity === 'WARNING' ? 'danger' : a.severity === 'INFO' ? 'info' : 'success'; return `<div class="attention-item" style="cursor:default"><span class="attention-icon ${tone}">${icon(tone === 'danger' ? 'alert' : 'check')}</span><span class="attention-body"><span class="attention-title" style="display:block">${esc(a.title || a.code || '')} <span class="tag">${esc(a.severity || '')}</span></span><span class="attention-desc">${esc(a.detail || '')}</span></span></div>`; }).join('')}</div></div></div>` : ''}
    <div class="metric-strip">${metric('Sent / delivered', num(sent))}${metric('Failed / blocked', num(blocked))}${metric('Suppressed', num(suppressed))}${metric('Active enrollments', num((((delivery.enrollments || {}).byStatus || {}).ACTIVE) || 0))}</div>
    <div class="grid-2 equal" style="margin-bottom:18px">
      <div class="panel"><div class="panel-head"><div><h2>Queue &amp; pipeline</h2><p>RabbitMQ recovery queue, dead-letter queue and worker status</p></div>${badge(ov.workerEnabled ? 'WORKER ON' : 'WORKER OFF')}</div><div class="panel-body"><dl class="kv">
        <dt>Recovery queue</dt><dd>${num(main.messages || 0)} message(s) · ${num(main.consumers || 0)} consumer(s)</dd>
        <dt>Dead-letter queue</dt><dd>${num(dlq.messages || 0)} message(s)</dd>
        <dt>External sends</dt><dd>${ov.sendsEnabled ? 'Configured provider ready' : 'Blocked — no external provider ready'}</dd>
        <dt>Outbox relay</dt><dd>${(ov.relay && ov.relay.finishedAt) ? 'Last run ' + esc(dateFmt(ov.relay.finishedAt)) + ' · published ' + num(ov.relay.published || 0) + ' · failed ' + num(ov.relay.failed || 0) : 'Not run yet'}</dd>
        <dt>Dispatcher</dt><dd>${(ov.scheduler && ov.scheduler.finishedAt) ? 'Last run ' + esc(dateFmt(ov.scheduler.finishedAt)) + ' · dispatched ' + num(ov.scheduler.dispatched || 0) : 'Not run yet'}</dd>
        <dt>In-app offers</dt><dd>${num(delivery.inAppOffers || 0)} delivered</dd>
      </dl></div></div>
      <div class="panel"><div class="panel-head"><div><h2>Provider readiness</h2><p>Masked provider status — secrets never leave the server</p></div></div><div class="table-wrap"><table class="data compact"><thead><tr><th>Channel</th><th>Provider</th><th>Mode</th><th>Status</th><th>Detail</th></tr></thead><tbody>${providerRows}</tbody></table></div></div>
    </div>
    <div class="panel" style="margin-bottom:18px"><div class="panel-head"><div><h2>Mobile push tokens &amp; retention</h2><p>Encrypted push-token registrations (push delivery blocked) and retention/anonymisation job status</p></div>${badge(retentionPolicy.enabled === false ? 'RETENTION OFF' : 'RETENTION ON')}</div><div class="panel-body"><dl class="kv">
      <dt>Push tokens</dt><dd>${num(pushTokens.active || 0)} active · ${num(pushTokens.total || 0)} total <span class="cell-sub">(push provider delivery blocked)</span></dd>
      <dt>Retention policy</dt><dd>${num(retentionPolicy.retentionDays || 0)} days · unsubscribe ${num(retentionPolicy.retentionUnsubscribeDays || 0)} days · batch ${num(retentionPolicy.retentionBatchLimit || 0)}</dd>
      <dt>Last retention run</dt><dd>${retentionLast ? esc(dateFmt(retentionLast.finishedAt || retentionLast.startedAt)) + ' · ' + num(retentionLast.changedRows || 0) + ' row(s) changed · ' + (retentionLast.dryRun ? 'dry run' : 'live') : 'Not run in this process yet'}</dd>
      <dt>Account deletion</dt><dd>Suppresses recovery contact, revokes links/push tokens and anonymises SRRIE customer refs</dd>
    </dl></div></div>
    <div class="panel" style="margin-bottom:18px"><div class="panel-head"><div><h2>Recovery messages</h2><p>Durable enrollments, retries and provider outcomes</p></div><span class="result-count">${num(total)} message${total === 1 ? '' : 's'}</span></div>
      <div class="panel-body" style="border-bottom:1px solid var(--line-2)"><div class="toolbar" style="margin:0;flex-wrap:wrap">
        <div class="search-wrap">${icon('search')}<input class="input" id="opsRecQ" placeholder="Search message, customer, workflow, failure…" aria-label="Search recovery messages" value="${esc(f.q || '')}" oninput="state.filters.recovery.q=this.value" onkeydown="if(event.key==='Enter')loadRecoveryOpsMessages(1)"></div>
        <select class="input" id="opsRecStatus" aria-label="Filter recovery messages by status" onchange="state.filters.recovery.status=this.value;loadRecoveryOpsMessages(1)">${statuses.map(s => `<option value="${esc(s)}" ${f.status === s ? 'selected' : ''}>${s === 'All' ? 'All statuses' : esc(s.replace(/_/g, ' '))}</option>`).join('')}</select>
        <select class="input" id="opsRecChannel" aria-label="Filter recovery messages by channel" onchange="state.filters.recovery.channel=this.value;loadRecoveryOpsMessages(1)">${channels.map(s => `<option value="${esc(s)}" ${f.channel === s ? 'selected' : ''}>${s === 'All' ? 'All channels' : esc(s)}</option>`).join('')}</select>
        <button class="btn ghost sm" onclick="loadRecoveryOpsMessages(1)">Search</button>
        <button class="btn ghost sm" onclick="state.filters.recovery.status='All';state.filters.recovery.channel='All';state.filters.recovery.q='';loadRecoveryOpsMessages(1)">Clear</button>
      </div></div>
      <div class="table-wrap"><table class="data"><thead><tr><th>Message</th><th>Workflow</th><th>Channel</th><th>Status</th><th>Scheduled / sent</th><th>Attempts</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>
      <div class="panel-foot"><span class="result-count">Page ${num(page)} of ${num(Math.max(1, pages))} · ${num(total)} total</span><div class="table-actions">${page > 1 ? `<button class="btn ghost sm" onclick="loadRecoveryOpsMessages(${page - 1})">‹ Previous</button>` : ''}${page < pages ? `<button class="btn ghost sm" onclick="loadRecoveryOpsMessages(${page + 1})">Next ›</button>` : ''}</div></div>
    </div>
    <div class="panel"><div class="panel-head"><div><h2>Suppressions</h2><p>Hashed contact suppression list used at send time (unsubscribes + operator blocks)</p></div><button class="btn primary sm" onclick="openOpsSuppressionModal()">${icon('plus')} Add suppression</button></div>
      <div class="table-wrap"><table class="data"><thead><tr><th>Contact hash</th><th>Channel</th><th>Source</th><th>Reason</th><th>Created</th><th></th></tr></thead><tbody>${supRows}</tbody></table></div>
    </div>`;
}
async function openRecoveryOpsMessage(id) {
  try {
    const m = await api('/api/ops/recovery/messages/' + encodeURIComponent(id));
    const events = Array.isArray(m.events) ? m.events : [];
    const evHtml = events.length ? events.map(e => `<div class="feature-row"><div><div class="cell-main">${esc(e.eventType || '')}</div><div class="cell-sub">${esc(e.provider || '')} · ${esc(dateFmt(e.occurredAt))}${e.payload && Object.keys(e.payload).length ? ' · ' + esc(JSON.stringify(e.payload).slice(0, 220)) : ''}</div></div></div>`).join('') : '<p class="muted" style="font-size:12px">No message events recorded yet.</p>';
    const body = `<dl class="kv"><dt>Message ID</dt><dd class="mono">${esc(m.id || '')}</dd><dt>Status</dt><dd>${badge(m.status || '—')}</dd><dt>Customer</dt><dd>${esc(m.customerRef || '—')}</dd><dt>Channel</dt><dd>${esc(m.channel || '—')}</dd><dt>Workflow</dt><dd>${esc(m.workflowName || '—')} <span class="cell-sub">(${esc(m.triggerType || '')})</span></dd><dt>Enrollment</dt><dd>${esc(m.enrollmentStatus || '—')}</dd><dt>Template</dt><dd class="mono">${esc(m.templateCode || '—')}</dd><dt>Scheduled</dt><dd>${esc(dateFmt(m.scheduledAt))}</dd><dt>Sent / delivered</dt><dd>${m.sentAt ? esc(dateFmt(m.sentAt)) : '—'}${m.deliveredAt ? ' / ' + esc(dateFmt(m.deliveredAt)) : ''}</dd><dt>Attempts</dt><dd>${num(m.attemptCount || 0)} / ${num(m.maxAttempts || 1)}</dd><dt>Provider</dt><dd>${esc(m.provider || '—')}${m.providerMessageId ? ' · <span class="mono">' + esc(m.providerMessageId) + '</span>' : ''}</dd>${m.failureCode ? `<dt>Failure code</dt><dd>${esc(m.failureCode)}</dd>` : ''}${m.failureReason ? `<dt>Failure reason</dt><dd>${esc(m.failureReason)}</dd>` : ''}</dl>
      <div class="detail-section-title">Rendered content</div><div class="cell-main">${esc(m.subject || '—')}</div><div class="cell-sub" style="white-space:pre-wrap;line-height:1.6;margin-top:6px">${esc(m.body || '—')}</div>
      <div class="detail-section-title">Event timeline</div>${evHtml}`;
    const footer = `<button class="btn ghost" onclick="closeModal()">Close</button>${opsRecoveryCanRetry(m.status) ? `<button class="btn primary" onclick="closeModal();retryRecoveryOpsMessage(${q(m.id)})">${icon('refresh')} Retry</button>` : ''}${opsRecoveryCanCancel(m.status) ? `<button class="btn danger" onclick="closeModal();cancelRecoveryOpsMessage(${q(m.id)})">Cancel message</button>` : ''}`;
    openModal({ drawer: true, title: 'Recovery message', subtitle: String(m.id || id), body, footer });
  } catch (e) { toast(e.message || 'Could not load message', 'error'); }
}
async function retryRecoveryOpsMessage(id) {
  if (!confirm('Retry recovery message ' + id + '? It will be re-checked before any send.')) return;
  try { await api('/api/ops/recovery/messages/' + encodeURIComponent(id) + '/retry', { method: 'POST', body: {} }); await reloadCurrent('Message queued for retry'); }
  catch (e) { toast(e.message || 'Could not retry message', 'error'); }
}
async function cancelRecoveryOpsMessage(id) {
  if (!confirm('Cancel recovery message ' + id + '?')) return;
  try { await api('/api/ops/recovery/messages/' + encodeURIComponent(id) + '/cancel', { method: 'POST', body: {} }); await reloadCurrent('Message cancelled'); }
  catch (e) { toast(e.message || 'Could not cancel message', 'error'); }
}
function openOpsSuppressionModal() {
  openModal({ title: 'Add suppression', subtitle: 'Block recovery messages for a customer or hashed contact', body: `<form id="opsSupForm" onsubmit="submitOpsSuppression(event)"><div class="field"><label for="opsSupEmail">Customer email / reference</label><input class="input" id="opsSupEmail" type="email" placeholder="customer@example.com" required><span class="hint">The contact is hashed (SHA-256) before storage; raw email is never stored in the suppression table.</span></div><div class="form-grid"><div class="field"><label for="opsSupChannel">Channel</label><select class="input" id="opsSupChannel"><option value="ALL">All channels</option><option value="EMAIL">Email</option><option value="IN_APP">In-app</option><option value="SMS">SMS</option><option value="WHATSAPP">WhatsApp</option><option value="PUSH">Push</option></select></div><div class="field"><label for="opsSupReason">Reason</label><input class="input" id="opsSupReason" maxlength="200" placeholder="Customer request, abuse, complaint…" value="Operator suppression"></div></div><p class="login-error" id="opsSupErr" role="alert"></p></form>`, footer: `<button class="btn ghost" onclick="closeModal()">Cancel</button><button class="btn primary" type="submit" form="opsSupForm">Add suppression</button>` });
}
async function submitOpsSuppression(ev) {
  ev.preventDefault(); formError('opsSupErr', '');
  const customerRef = ($('opsSupEmail') || {}).value || '';
  if (!customerRef.trim()) return formError('opsSupErr', 'Customer email is required.');
  const body = { customerRef: customerRef.trim(), channel: ($('opsSupChannel') || {}).value || 'ALL', reason: ($('opsSupReason') || {}).value || 'Operator suppression' };
  try { await api('/api/ops/recovery/suppressions', { method: 'POST', body }); closeModal(); await reloadCurrent('Suppression added'); }
  catch (e) { formError('opsSupErr', e.message || 'Could not add suppression'); }
}
async function removeOpsSuppression(id) {
  if (!confirm('Remove this suppression? Future sends will be allowed if consent and other checks pass.')) return;
  try { await api('/api/ops/recovery/suppressions/' + encodeURIComponent(id), { method: 'DELETE' }); await reloadCurrent('Suppression removed'); }
  catch (e) { toast(e.message || 'Could not remove suppression', 'error'); }
}

/* ---------- Boot ---------- */
function init() {
  $('loginForm').addEventListener('submit', submitLogin);
  const onOpsRoute = () => { if (!$('appView').hidden) { parsePathTab(); renderSidebar(); renderTopbar(); loadWorkspace(state.tab, true, false); } };
  window.addEventListener('popstate', onOpsRoute);
  window.addEventListener('hashchange', () => { if (migrateLegacyHash()) onOpsRoute(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeModal(); closeMobileNav(); } });
  migrateLegacyHash(); parsePathTab();
  if (state.token && state.user && ALL_ROLES.includes(String(state.user.role || '').toLowerCase())) {
    state.tab = roleHome(); parsePathTab(); const initOpsTarget = opsPathFor(state.tab); if (location.pathname !== initOpsTarget) history.replaceState(null, '', initOpsTarget); showApp(); loadWorkspace(state.tab, true, false);
  } else {
    state.token = ''; state.user = null; localStorage.removeItem(TOKEN_KEY); localStorage.removeItem(USER_KEY); localStorage.removeItem(REFRESH_KEY); showLogin();
  }
}
init();
