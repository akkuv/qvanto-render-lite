/* Qvanto panel charts — dependency-free SVG/HTML charts for Admin and Vendor workspaces.
   Renders only from real data supplied by callers; never fabricates series or totals. */
(function (global) {
  'use strict';

  const QV = {};
  const palette = ['#c9a077', '#5fa37c', '#6ea3d8', '#d2a257', '#e07a7a', '#9aa3ab', '#b78c62', '#7fb3a4', '#a88bc9', '#5ab3b3'];
  const colors = { gold: '#c9a077', green: '#5fa37c', amber: '#d2a257', red: '#e07a7a', blue: '#6ea3d8', purple: '#a88bc9', slate: '#9aa3ab' };
  const MONTHS = { Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5, Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11 };
  const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const TZ_OFFSET = { IST: 330, GMT: 0, UTC: 0, Z: 0, BST: 60, CET: 60, CEST: 120, EST: -300, EDT: -240, CST: -360, CDT: -300, MST: -420, MDT: -360, PST: -480, PDT: -420 };
  let uid = 0;

  QV.palette = palette;
  QV.colors = colors;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  QV.esc = esc;

  function safeNum(v) {
    const n = Number(v);
    return Number.isFinite(n) ? n : 0;
  }

  function trimNum(n) {
    return String(Math.round(n * 100) / 100);
  }

  function compactNumber(value) {
    const n = safeNum(value);
    const a = Math.abs(n);
    const sign = n < 0 ? '-' : '';
    if (a >= 1e7) return sign + trimNum(a / 1e7) + 'Cr';
    if (a >= 1e5) return sign + trimNum(a / 1e5) + 'L';
    if (a >= 1000) return sign + trimNum(a / 1000) + 'k';
    return sign + (Number.isInteger(a) ? String(a) : trimNum(a));
  }
  QV.compactNum = compactNumber;
  QV.compactInr = value => { const n = safeNum(value); return (n < 0 ? '-₹' : '₹') + compactNumber(Math.abs(n)); };
  QV.num = value => safeNum(value).toLocaleString('en-IN');
  QV.money = (value, cents) => '₹' + safeNum(value).toLocaleString('en-IN', { minimumFractionDigits: cents ? 2 : 0, maximumFractionDigits: cents ? 2 : 0 });

  function safeFormat(format, value) {
    if (typeof format !== 'function') return String(value == null ? '' : value);
    try { const out = format(value); return out == null ? '' : String(out); } catch (e) { return String(value == null ? '' : value); }
  }

  function niceMax(value) {
    const v = safeNum(value);
    if (!(v > 0)) return 1;
    const exp = Math.pow(10, Math.floor(Math.log10(v)));
    const f = v / exp;
    const steps = [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10];
    const step = steps.find(s => f <= s + 1e-9) || 10;
    return step * exp;
  }

  function integerTickScale(value) {
    const m = Math.max(1, Math.ceil(safeNum(value)));
    const raw = m * 1.02;
    const step = Math.max(1, Math.ceil(niceMax(raw) / 4));
    const yMax = Math.max(step, Math.ceil(raw / step) * step);
    return { yMax, step };
  }

  function truncate(text, max) {
    const s = String(text == null ? '' : text);
    return s.length > max ? s.slice(0, Math.max(1, max - 1)) + '…' : s;
  }

  function parseDate(value) {
    if (value instanceof Date) return isNaN(value.getTime()) ? null : value;
    if (typeof value === 'number') { const d = new Date(value); return isNaN(d.getTime()) ? null : d; }
    const s = String(value == null ? '' : value).trim();
    if (!s) return null;
    // Java Date.toString(): "Fri Dec 25 23:32:07 IST 2026"
    let m = s.match(/^[A-Za-z]{3}\s+([A-Za-z]{3})\s+(\d{1,2})\s+(\d{2}):(\d{2}):(\d{2})(?:\s+([A-Za-z]{2,5}))?\s+(\d{4})$/);
    if (m) {
      const mo = MONTHS[m[1].slice(0, 3)];
      if (mo === undefined) return null;
      const tz = (m[6] || '').toUpperCase();
      const off = TZ_OFFSET[tz] !== undefined ? TZ_OFFSET[tz] : 330;
      const utc = Date.UTC(Number(m[7]), mo, Number(m[2]), Number(m[3]), Number(m[4]), Number(m[5]));
      const d = new Date(utc - off * 60000);
      return isNaN(d.getTime()) ? null : d;
    }
    // ISO-like timestamps. No-zone values are treated as IST (backend default).
    m = s.match(/^(\d{4})-(\d{2})-(\d{2})(?:[T\s](\d{2}):(\d{2})(?::(\d{2}))?)?/);
    if (m) {
      let d;
      if (/[zZ]$|[+-]\d{2}:?\d{2}$/.test(s)) d = new Date(s);
      else {
        const utc = Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]), Number(m[4] || 0), Number(m[5] || 0), Number(m[6] || 0));
        d = new Date(utc - 330 * 60000);
      }
      return isNaN(d.getTime()) ? null : d;
    }
    const d = new Date(s);
    return isNaN(d.getTime()) ? null : d;
  }
  QV.parseDate = parseDate;

  // Day key in IST (Asia/Kolkata, UTC+5:30) so backend Date.toString values bucket on the day written.
  function dayKey(value) {
    const d = parseDate(value);
    if (!d) return '';
    return new Date(d.getTime() + 330 * 60000).toISOString().slice(0, 10);
  }
  QV.dayKey = dayKey;

  function trendBuckets(days) {
    const n = Math.max(1, Math.min(120, Number(days) || 14));
    const nowIst = new Date(Date.now() + 330 * 60000);
    const todayUtc = Date.UTC(nowIst.getUTCFullYear(), nowIst.getUTCMonth(), nowIst.getUTCDate());
    const keys = [], labels = [], shortLabels = [];
    for (let i = n - 1; i >= 0; i--) {
      const d = new Date(todayUtc - i * 86400000);
      const y = d.getUTCFullYear(), mo = d.getUTCMonth(), da = d.getUTCDate();
      keys.push(y + '-' + String(mo + 1).padStart(2, '0') + '-' + String(da).padStart(2, '0'));
      labels.push(da + ' ' + MONTH_NAMES[mo]);
      shortLabels.push(String(da));
    }
    return { keys, labels, shortLabels };
  }
  QV.trendBuckets = trendBuckets;

  function bucketSeries(rows, dateField, valueFn, days) {
    const bucket = trendBuckets(days);
    const inRange = new Set(bucket.keys);
    const map = Object.create(null);
    for (const row of Array.isArray(rows) ? rows : []) {
      const rawDate = typeof dateField === 'function' ? dateField(row) : (row && row[dateField]);
      const key = dayKey(rawDate);
      if (!key || !inRange.has(key)) continue;
      const val = safeNum(typeof valueFn === 'function' ? valueFn(row) : (row && row[valueFn]));
      map[key] = (map[key] || 0) + val;
    }
    const values = bucket.keys.map(k => map[k] || 0);
    const total = values.reduce((a, b) => a + b, 0);
    return { values, total, buckets: bucket };
  }
  QV.sumByDay = bucketSeries;

  function latestDayKey(groups) {
    let latest = '';
    for (const rows of groups || []) {
      for (const row of Array.isArray(rows) ? rows : []) {
        const key = dayKey(row && (row.createdAt || row.capturedAt || row.date || row.at));
        if (key && key > latest) latest = key;
      }
    }
    return latest;
  }
  QV.latestDayKey = latestDayKey;

  function emptyState(title, sub) {
    return `<div class="qv-chart-empty" role="status"><b>${esc(title || 'No data yet')}</b>${sub ? `<span>${esc(sub)}</span>` : ''}</div>`;
  }
  QV.empty = emptyState;

  function rangeToggle(current, handler) {
    const active = Number(current) || 14;
    const fn = String(handler || 'setChartRange').replace(/[^A-Za-z0-9_$]/g, '');
    return `<div class="qv-range" role="group" aria-label="Chart date range">${[7, 14, 30].map(d => `<button type="button" class="qv-range-btn${active === d ? ' active' : ''}" aria-pressed="${active === d}" onclick="${fn}(${d})">${d}D</button>`).join('')}</div>`;
  }
  QV.rangeToggle = rangeToggle;

  function lineChart(opts) {
    opts = opts || {};
    const labels = (opts.labels || []).map(String);
    const n = labels.length;
    const series = (Array.isArray(opts.series) ? opts.series : []).map((s, i) => ({
      name: String(s.name || ('Series ' + (i + 1))),
      color: s.color || palette[i % palette.length],
      values: (s.values || []).map(v => safeNum(v))
    }));
    if (!n || !series.length) return emptyState(opts.emptyTitle || 'No data yet', opts.emptySub || '');
    const maxVal = Math.max(0, ...series.flatMap(s => s.values));
    if (!(maxVal > 0)) return emptyState(opts.emptyTitle || 'No activity in this period', opts.emptySub || 'Try a wider date range.');
    const W = 640, H = Number(opts.height) || 220, padL = 56, padR = 18, padT = 14, padB = 32;
    const plotW = W - padL - padR, plotH = H - padT - padB;
    const yMax = niceMax(maxVal * 1.02);
    const format = typeof opts.format === 'function' ? opts.format : compactNumber;
    const axisFormat = typeof opts.axisFormat === 'function' ? opts.axisFormat : format;
    const xAt = i => n === 1 ? padL + plotW / 2 : padL + (plotW * i) / (n - 1);
    const yAt = v => padT + plotH * (1 - (Math.max(0, Math.min(yMax, v)) / yMax));
    const baseY = padT + plotH;

    let grid = '';
    for (let t = 0; t <= 4; t++) {
      const val = yMax * t / 4;
      const y = yAt(val);
      grid += `<line class="qv-grid-line" x1="${padL}" y1="${y.toFixed(2)}" x2="${W - padR}" y2="${y.toFixed(2)}"></line>`;
      grid += `<text class="qv-axis-text" x="${padL - 8}" y="${(y + 3.5).toFixed(2)}" text-anchor="end">${esc(safeFormat(axisFormat, val))}</text>`;
    }
    const labelCount = n <= 8 ? n : 7;
    const xIndexes = new Set();
    for (let j = 0; j < labelCount; j++) xIndexes.add(Math.round(j * (n - 1) / Math.max(1, labelCount - 1)));
    for (const i of xIndexes) grid += `<text class="qv-axis-text" x="${xAt(i).toFixed(2)}" y="${H - 10}" text-anchor="middle">${esc(labels[i])}</text>`;

    let defs = '', areas = '', lines = '';
    series.forEach(s => {
      const pts = s.values.map((v, i) => [xAt(i), yAt(v)]);
      if (pts.length && opts.area !== false) {
        const gid = 'qvg' + (++uid);
        defs += `<linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${esc(s.color)}" stop-opacity="0.24"></stop><stop offset="100%" stop-color="${esc(s.color)}" stop-opacity="0"></stop></linearGradient>`;
        if (pts.length > 1) {
          const line = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(2)} ${p[1].toFixed(2)}`).join(' ');
          const area = `${line} L${pts[pts.length - 1][0].toFixed(2)} ${baseY.toFixed(2)} L${pts[0][0].toFixed(2)} ${baseY.toFixed(2)} Z`;
          areas += `<path d="${area}" fill="url(#${gid})" stroke="none"></path>`;
        }
      }
      const line = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(2)} ${p[1].toFixed(2)}`).join(' ');
      if (pts.length > 1) lines += `<path d="${line}" fill="none" stroke="${esc(s.color)}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"></path>`;
      pts.forEach((p, i) => {
        lines += `<circle class="qv-dot" cx="${p[0].toFixed(2)}" cy="${p[1].toFixed(2)}" r="${n > 20 ? 2.4 : 3.4}" fill="${esc(s.color)}"><title>${esc(labels[i])} · ${esc(s.name)}: ${esc(safeFormat(format, s.values[i]))}</title></circle>`;
      });
    });

    const legend = series.map(s => {
      const last = s.values[s.values.length - 1] || 0;
      return `<span class="qv-legend-item"><span class="qv-legend-dot" style="background:${esc(s.color)}"></span>${esc(s.name)} <b>${esc(safeFormat(format, last))}</b></span>`;
    }).join('');
    return `<div class="qv-chart-wrap"><div class="qv-chart-scroll"><svg class="qv-chart-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(opts.ariaLabel || 'Trend chart')}" preserveAspectRatio="xMidYMid meet"><defs>${defs}</defs>${grid}${areas}${lines}</svg></div><div class="qv-chart-legend">${legend}</div>${opts.note ? `<p class="qv-chart-note">${esc(opts.note)}</p>` : ''}</div>`;
  }
  QV.lineChart = lineChart;

  function columnChart(opts) {
    opts = opts || {};
    const items = (Array.isArray(opts.items) ? opts.items : []).map(it => ({
      label: String(it && it.label != null ? it.label : ''),
      value: Math.max(0, safeNum(it && it.value)),
      color: it && it.color ? it.color : null
    })).slice(0, Number(opts.maxItems) || 18);
    if (!items.length) return emptyState(opts.emptyTitle || 'No data yet', opts.emptySub || '');
    const maxVal = Math.max(...items.map(it => it.value));
    if (!(maxVal > 0)) return emptyState(opts.emptyTitle || 'No activity in this period', opts.emptySub || 'Try a wider date range.');
    const W = 640, H = Number(opts.height) || 220, padL = 50, padR = 14, padT = 24;
    const rotate = items.length > 5 || items.some(it => it.label.length > 10);
    const padB = rotate ? 58 : 36;
    const plotW = W - padL - padR, plotH = H - padT - padB;
    const integerAxis = opts.integerAxis === true;
    const intScale = integerAxis ? integerTickScale(maxVal) : null;
    const yMax = integerAxis ? intScale.yMax : niceMax(maxVal * 1.02);
    const format = typeof opts.format === 'function' ? opts.format : compactNumber;
    const axisFormat = typeof opts.axisFormat === 'function' ? opts.axisFormat : format;
    const baseY = padT + plotH;
    const band = plotW / items.length;
    const barW = Math.min(44, Math.max(6, band * 0.62));

    let svg = '';
    const gridSteps = integerAxis ? Math.max(1, Math.round(yMax / intScale.step)) : 4;
    for (let t = 0; t <= gridSteps; t++) {
      const val = yMax * t / gridSteps;
      const y = padT + plotH * (1 - val / yMax);
      svg += `<line class="qv-grid-line" x1="${padL}" y1="${y.toFixed(2)}" x2="${W - padR}" y2="${y.toFixed(2)}"></line>`;
      svg += `<text class="qv-axis-text" x="${padL - 8}" y="${(y + 3.5).toFixed(2)}" text-anchor="end">${esc(safeFormat(axisFormat, val))}</text>`;
    }
    items.forEach((it, i) => {
      const cx = padL + band * i + band / 2;
      const x = cx - barW / 2;
      const barH = (it.value / yMax) * plotH;
      const y = baseY - barH;
      const color = it.color || palette[i % palette.length];
      if (it.value > 0) svg += `<rect class="qv-bar" x="${x.toFixed(2)}" y="${Math.max(padT, y).toFixed(2)}" width="${barW.toFixed(2)}" height="${Math.max(2, barH).toFixed(2)}" rx="4" fill="${esc(color)}"><title>${esc(it.label + ': ' + safeFormat(format, it.value))}</title></rect>`;
      else svg += `<rect class="qv-bar" x="${x.toFixed(2)}" y="${(baseY - 1).toFixed(2)}" width="${barW.toFixed(2)}" height="1" rx="0.5" fill="${esc(color)}" opacity=".35"><title>${esc(it.label + ': ' + safeFormat(format, it.value))}</title></rect>`;
      if (items.length <= 8) svg += `<text class="qv-axis-text qv-bar-value" x="${cx.toFixed(2)}" y="${Math.max(12, y - 6).toFixed(2)}" text-anchor="middle">${esc(safeFormat(axisFormat, it.value))}</text>`;
      const short = truncate(it.label, 14);
      if (rotate) svg += `<text class="qv-axis-text" x="${cx.toFixed(2)}" y="${(baseY + 14).toFixed(2)}" text-anchor="end" transform="rotate(-24 ${cx.toFixed(2)} ${(baseY + 14).toFixed(2)})">${esc(short)}</text>`;
      else svg += `<text class="qv-axis-text" x="${cx.toFixed(2)}" y="${(baseY + 17).toFixed(2)}" text-anchor="middle">${esc(short)}</text>`;
    });
    return `<div class="qv-chart-wrap"><div class="qv-chart-scroll"><svg class="qv-chart-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(opts.ariaLabel || 'Column chart')}" preserveAspectRatio="xMidYMid meet">${svg}</svg></div>${opts.note ? `<p class="qv-chart-note">${esc(opts.note)}</p>` : ''}</div>`;
  }
  QV.columnChart = columnChart;

  function stackedColumns(opts) {
    opts = opts || {};
    const labels = (opts.labels || []).map(String);
    const n = labels.length;
    const series = (Array.isArray(opts.series) ? opts.series : []).map((s, i) => ({
      name: String(s.name || ('Series ' + (i + 1))),
      color: s.color || palette[i % palette.length],
      values: (s.values || []).map(v => Math.max(0, safeNum(v)))
    }));
    if (!n || !series.length) return emptyState(opts.emptyTitle || 'No data yet', opts.emptySub || '');
    const totals = labels.map((_, i) => series.reduce((a, s) => a + (s.values[i] || 0), 0));
    const maxTotal = Math.max(...totals);
    if (!(maxTotal > 0)) return emptyState(opts.emptyTitle || 'No activity in this period', opts.emptySub || 'Try a wider date range.');
    const W = 640, H = Number(opts.height) || 220, padL = 56, padR = 14, padT = 16, padB = 32;
    const plotW = W - padL - padR, plotH = H - padT - padB;
    const yMax = niceMax(maxTotal * 1.02);
    const format = typeof opts.format === 'function' ? opts.format : compactNumber;
    const axisFormat = typeof opts.axisFormat === 'function' ? opts.axisFormat : format;
    const baseY = padT + plotH;
    const band = plotW / n;
    const barW = Math.min(38, Math.max(4, band * 0.62));

    let svg = '';
    for (let t = 0; t <= 4; t++) {
      const val = yMax * t / 4;
      const y = padT + plotH * (1 - val / yMax);
      svg += `<line class="qv-grid-line" x1="${padL}" y1="${y.toFixed(2)}" x2="${W - padR}" y2="${y.toFixed(2)}"></line>`;
      svg += `<text class="qv-axis-text" x="${padL - 8}" y="${(y + 3.5).toFixed(2)}" text-anchor="end">${esc(safeFormat(axisFormat, val))}</text>`;
    }
    const labelCount = n <= 8 ? n : 7;
    const xIndexes = new Set();
    for (let j = 0; j < labelCount; j++) xIndexes.add(Math.round(j * (n - 1) / Math.max(1, labelCount - 1)));
    for (let i = 0; i < n; i++) {
      const cx = padL + band * i + band / 2;
      const x = cx - barW / 2;
      let acc = 0;
      series.forEach(s => {
        const val = s.values[i] || 0;
        if (val <= 0) return;
        const h = (val / yMax) * plotH;
        const y = baseY - acc - h;
        acc += h;
        svg += `<rect class="qv-bar" x="${x.toFixed(2)}" y="${Math.max(padT, y).toFixed(2)}" width="${barW.toFixed(2)}" height="${Math.max(1, h).toFixed(2)}" rx="1.5" fill="${esc(s.color)}"><title>${esc(labels[i] + ' · ' + s.name + ': ' + safeFormat(format, val))}</title></rect>`;
      });
      if (xIndexes.has(i)) svg += `<text class="qv-axis-text" x="${cx.toFixed(2)}" y="${H - 10}" text-anchor="middle">${esc(labels[i])}</text>`;
    }
    const legend = series.map(s => `<span class="qv-legend-item"><span class="qv-legend-dot" style="background:${esc(s.color)}"></span>${esc(s.name)}</span>`).join('');
    return `<div class="qv-chart-wrap"><div class="qv-chart-scroll"><svg class="qv-chart-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(opts.ariaLabel || 'Stacked column chart')}" preserveAspectRatio="xMidYMid meet">${svg}</svg></div><div class="qv-chart-legend">${legend}</div>${opts.note ? `<p class="qv-chart-note">${esc(opts.note)}</p>` : ''}</div>`;
  }
  QV.stackedColumns = stackedColumns;

  function hBars(items, opts) {
    opts = opts || {};
    const list = (Array.isArray(items) ? items : []).map(it => ({
      label: String(it && it.label != null ? it.label : ''),
      value: safeNum(it && it.value),
      color: it && it.color ? it.color : null
    })).filter(it => Number.isFinite(it.value));
    const shown = list.slice(0, Number(opts.maxItems) || 10);
    const max = Math.max(0, ...shown.map(it => Math.abs(it.value)));
    if (!shown.length || !(max > 0)) return emptyState(opts.emptyTitle || 'No data available yet.', opts.emptySub || '');
    const format = typeof opts.format === 'function' ? opts.format : compactNumber;
    const tipFormat = typeof opts.tooltipFormat === 'function' ? opts.tooltipFormat : format;
    const total = opts.total != null ? Math.abs(safeNum(opts.total)) : shown.reduce((a, it) => a + Math.abs(it.value), 0);
    const rows = shown.map((it, idx) => {
      const v = Math.abs(it.value);
      const width = Math.max(v > 0 ? 2 : 0, (v / max) * 100);
      const color = it.color || palette[idx % palette.length];
      const share = opts.showShare && total > 0 ? Math.round((v / total) * 1000) / 10 : null;
      return `<div class="qv-hbar-row" title="${esc(it.label + ': ' + safeFormat(tipFormat, v) + (share != null ? ' (' + share + '%)' : ''))}"><span class="qv-hbar-label">${esc(it.label)}</span><div class="qv-hbar-track" role="img" aria-label="${esc(it.label + ': ' + safeFormat(format, v))}"><div class="qv-hbar-fill" style="width:${width.toFixed(1)}%;background:${esc(color)}"></div></div><span class="qv-hbar-value">${esc(safeFormat(format, v))}${share != null ? `<small>${share}%</small>` : ''}</span></div>`;
    }).join('');
    return `<div class="qv-hbars">${rows}</div>${opts.note ? `<p class="qv-chart-note">${esc(opts.note)}</p>` : ''}`;
  }
  QV.hBars = hBars;

  function donut(opts) {
    opts = opts || {};
    const items = (Array.isArray(opts.items) ? opts.items : []).map((it, idx) => ({
      label: String(it && it.label != null ? it.label : 'Other'),
      value: Math.max(0, safeNum(it && it.value)),
      color: it && it.color ? it.color : palette[idx % palette.length]
    })).filter(it => it.value > 0);
    const total = items.reduce((a, it) => a + it.value, 0);
    if (!items.length || !(total > 0)) return emptyState(opts.emptyTitle || 'No data yet', opts.emptySub || '');
    const format = typeof opts.format === 'function' ? opts.format : compactNumber;
    let pos = 0;
    const stops = items.map(it => {
      const start = pos;
      const end = pos + (it.value / total) * 100;
      pos = end;
      return `${it.color} ${start.toFixed(2)}% ${end.toFixed(2)}%`;
    }).join(', ');
    const centerText = opts.centerValue != null ? String(opts.centerValue) : compactNumber(total);
    const legend = items.map(it => {
      const share = Math.round((it.value / total) * 1000) / 10;
      return `<div class="legend-row" title="${esc(it.label + ': ' + safeFormat(format, it.value) + ' (' + share + '%)')}"><span class="legend-label"><span class="legend-dot" style="background:${esc(it.color)}"></span>${esc(it.label)}</span><span class="legend-value">${esc(safeFormat(format, it.value))}<small class="legend-share">${share}%</small></span></div>`;
    }).join('');
    return `<div class="donut-wrap"><div class="donut" style="background:conic-gradient(${stops})" role="img" aria-label="${esc(opts.ariaLabel || ((opts.centerLabel || 'Total') + ' breakdown'))}"><div class="donut-hole"><div><b>${esc(centerText)}</b><small>${esc(opts.centerLabel || 'Total')}</small></div></div></div><div class="legend">${legend}</div></div>${opts.note ? `<p class="qv-chart-note">${esc(opts.note)}</p>` : ''}`;
  }
  QV.donut = donut;

  function stockHealth(items, opts) {
    opts = opts || {};
    const list = Array.isArray(items) ? items : [];
    const qtyFn = typeof opts.qty === 'function' ? opts.qty : (x => x && x.stock);
    const thrFn = typeof opts.threshold === 'function' ? opts.threshold : (x => x && x.lowStockThreshold != null ? x.lowStockThreshold : 5);
    const valFn = typeof opts.value === 'function' ? opts.value : null;
    const out = { healthy: 0, low: 0, out: 0, total: list.length, units: 0, stockValue: 0 };
    for (const item of list) {
      const q = Math.max(0, safeNum(qtyFn(item)));
      const rawThr = Number(thrFn(item));
      const thr = Number.isFinite(rawThr) ? rawThr : 5;
      if (q <= 0) out.out++;
      else if (q <= thr) out.low++;
      else out.healthy++;
      out.units += q;
      if (valFn) out.stockValue += q * safeNum(valFn(item));
    }
    return out;
  }
  QV.stockHealth = stockHealth;

  function stockColor(qty, threshold) {
    const q = safeNum(qty);
    const t = threshold != null && Number.isFinite(Number(threshold)) ? Number(threshold) : 5;
    return q <= 0 ? colors.red : q <= t ? colors.amber : colors.green;
  }
  QV.stockColor = stockColor;

  QV.escape = esc;
  QV.format = safeFormat;

  if (typeof module !== 'undefined' && module.exports) module.exports = QV;
  global.QVCharts = QV;
})(typeof window !== 'undefined' ? window : globalThis);
