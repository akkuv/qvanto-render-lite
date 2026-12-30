/* Qvanto panel exports — dependency-free CSV and PDF table downloads for Admin and Vendor.
   Works entirely in the browser from real loaded API data; no external libraries or network calls. */
(function (global) {
  'use strict';

  const QVExport = {};
  const PDF_PAGE = {
    landscape: { width: 841.89, height: 595.28 },
    portrait: { width: 595.28, height: 841.89 }
  };

  function flattenValue(v) {
    if (v == null) return '';
    if (typeof v === 'object') {
      try { return JSON.stringify(v); } catch (e) { return String(v); }
    }
    return String(v);
  }

  function normalizeTable(rows, opts) {
    const options = opts || {};
    const list = Array.isArray(rows) ? rows : [];
    let columns = [];
    if (Array.isArray(options.columns) && options.columns.length) {
      columns = options.columns.map(c => {
        if (typeof c === 'string') return { key: c, label: c };
        if (c && typeof c === 'object') return { key: c.key != null ? c.key : c.label, label: c.label != null ? c.label : c.key };
        return { key: String(c), label: String(c) };
      });
    } else {
      const seen = Object.create(null);
      for (const row of list) {
        if (!row || typeof row !== 'object') continue;
        for (const k of Object.keys(row)) {
          if (!seen[k]) { seen[k] = true; columns.push({ key: k, label: k }); }
        }
      }
    }
    const body = list.map(row => columns.map(c => flattenValue(row && typeof row === 'object' ? row[c.key] : '')));
    return { columns, rows: body };
  }

  function csvCell(value) {
    let s = String(value == null ? '' : value);
    if (/^[=+\-@]/.test(s)) s = "'" + s;
    return '"' + s.replace(/"/g, '""') + '"';
  }

  function csvText(rows, opts) {
    const table = normalizeTable(rows, opts);
    const lines = [table.columns.map(c => csvCell(c.label)).join(',')];
    for (const r of table.rows) lines.push(r.map(csvCell).join(','));
    return lines.join('\r\n');
  }

  function pdfAscii(value) {
    let s = String(value == null ? '' : value);
    s = s.replace(/\u20b9/g, 'INR ')
      .replace(/[\u2013\u2014]/g, '-')
      .replace(/[\u2018\u2019]/g, "'")
      .replace(/[\u201c\u201d]/g, '"')
      .replace(/\u2026/g, '...')
      .replace(/\u00d7/g, 'x')
      .replace(/\u2192/g, '->')
      .replace(/\u2190/g, '<-')
      .replace(/\u2022/g, '-')
      .replace(/\u2713/g, '[x]');
    return s.replace(/[^\x20-\x7E]/g, '?');
  }

  function pdfEscape(value) {
    return pdfAscii(value).replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
  }

  function fitText(value, maxWidth, fontSize) {
    const s = pdfAscii(value).replace(/\s+/g, ' ').trim();
    const charWidth = Math.max(2.4, fontSize * 0.5);
    const maxChars = Math.max(1, Math.floor(maxWidth / charWidth));
    if (s.length <= maxChars) return s;
    if (maxChars <= 3) return s.slice(0, maxChars);
    return s.slice(0, maxChars - 3) + '...';
  }

  function num(n) {
    return String(Math.round(n * 100) / 100);
  }

  function pageLayout(width, margin) {
    return { width, margin, contentWidth: width - margin * 2 };
  }

  function buildTableLayout(table, pageWidth, margin) {
    const colCount = Math.max(1, table.columns.length);
    const contentWidth = pageWidth - margin * 2;
    const fontSize = colCount <= 6 ? 7.6 : colCount <= 9 ? 7.0 : colCount <= 13 ? 6.3 : colCount <= 18 ? 5.6 : 4.9;
    const headerHeight = Math.max(16, fontSize + 8);
    const rowHeight = fontSize + 6.5;
    const samples = table.rows.slice(0, 250);
    const weights = table.columns.map((c, i) => {
      let maxLen = String(c.label || '').length;
      for (const r of samples) maxLen = Math.max(maxLen, String(r[i] == null ? '' : r[i]).length);
      return Math.min(38, Math.max(6, maxLen));
    });
    const totalWeight = weights.reduce((a, b) => a + b, 0) || 1;
    const widths = weights.map(w => Math.max(22, (w / totalWeight) * contentWidth));
    const sumWidths = widths.reduce((a, b) => a + b, 0) || 1;
    const scale = contentWidth / sumWidths;
    return { colCount, fontSize, headerHeight, rowHeight, widths: widths.map(w => w * scale) };
  }

  function pdfText(rows, opts) {
    const options = opts || {};
    const table = normalizeTable(rows, options);
    const orient = options.orientation === 'portrait' ? 'portrait' : 'landscape';
    const dims = PDF_PAGE[orient];
    const margin = orient === 'portrait' ? 26 : 28;
    const width = dims.width;
    const height = dims.height;
    const layout = buildTableLayout(table, width, margin);
    const fontSize = layout.fontSize;
    const rowHeight = layout.rowHeight;
    const headerHeight = layout.headerHeight;
    const tableTop = height - 102;
    const rowsPerPage = Math.max(1, Math.floor((tableTop - headerHeight - 36) / rowHeight));
    const pages = [];
    if (!table.rows.length) pages.push({ start: 0, rows: [] });
    else for (let i = 0; i < table.rows.length; i += rowsPerPage) pages.push({ start: i, rows: table.rows.slice(i, i + rowsPerPage) });

    const title = pdfAscii(options.title || 'Qvanto data export');
    const subtitle = pdfAscii(options.subtitle || '');
    const generatedAt = options.generatedAt || new Date().toISOString();
    const rowNote = table.rows.length + ' row' + (table.rows.length === 1 ? '' : 's') + ' · ' + table.columns.length + ' column' + (table.columns.length === 1 ? '' : 's');
    const totalPages = pages.length;

    const pageContents = pages.map((page, pageIdx) => {
      const out = [];
      const add = s => out.push(s);
      const text = (font, size, x, y, value, color) => {
        if (color) add(num(color[0]) + ' ' + num(color[1]) + ' ' + num(color[2]) + ' rg');
        add('BT /' + font + ' ' + num(size) + ' Tf 1 0 0 1 ' + num(x) + ' ' + num(y) + ' Tm (' + pdfEscape(value) + ') Tj ET');
      };
      const rect = (x, y, w, h, color) => {
        add(num(color[0]) + ' ' + num(color[1]) + ' ' + num(color[2]) + ' rg ' + num(x) + ' ' + num(y) + ' ' + num(w) + ' ' + num(h) + ' re f');
      };
      const line = (x1, y1, x2, y2, color, lw) => {
        add(num(color[0]) + ' ' + num(color[1]) + ' ' + num(color[2]) + ' RG ' + num(lw || 0.5) + ' w ' + num(x1) + ' ' + num(y1) + ' m ' + num(x2) + ' ' + num(y2) + ' l S');
      };

      // Header / brand block
      text('F2', 8, margin, height - 28, 'QVANTO', [0.72, 0.55, 0.38]);
      text('F1', 8, width - margin - 154, height - 28, 'Generated ' + generatedAt, [0.42, 0.42, 0.41]);
      text('F2', 15, margin, height - 52, title, [0.06, 0.09, 0.12]);
      let subY = height - 68;
      if (subtitle) { text('F1', 8.5, margin, subY, subtitle, [0.32, 0.32, 0.31]); subY -= 12; }
      text('F1', 7.5, margin, subY, rowNote, [0.42, 0.42, 0.41]);

      // Table header
      const headerTop = tableTop;
      rect(margin, headerTop - headerHeight, width - margin * 2, headerHeight, [0.96, 0.94, 0.91]);
      line(margin, headerTop - headerHeight, width - margin, headerTop - headerHeight, [0.80, 0.77, 0.72], 0.7);
      let x = margin;
      for (let c = 0; c < table.columns.length; c++) {
        const w = layout.widths[c];
        const label = fitText(table.columns[c].label, w - 6, fontSize);
        text('F2', fontSize, x + 3, headerTop - headerHeight + (headerHeight - fontSize) / 2 + 1, label, [0.06, 0.09, 0.12]);
        x += w;
      }

      // Rows
      let y = headerTop - headerHeight;
      for (let rIdx = 0; rIdx < page.rows.length; rIdx++) {
        const row = page.rows[rIdx];
        const rowTop = y;
        if (rIdx % 2 === 1) rect(margin, rowTop - rowHeight, width - margin * 2, rowHeight, [0.992, 0.988, 0.98]);
        x = margin;
        for (let c = 0; c < table.columns.length; c++) {
          const w = layout.widths[c];
          const val = fitText(row[c], w - 6, fontSize);
          text('F1', fontSize, x + 3, rowTop - rowHeight + (rowHeight - fontSize) / 2 + 1, val, [0.10, 0.11, 0.12]);
          x += w;
        }
        line(margin, rowTop - rowHeight, width - margin, rowTop - rowHeight, [0.90, 0.88, 0.85], 0.35);
        y -= rowHeight;
      }
      if (!page.rows.length) {
        text('F1', 9, margin, headerTop - headerHeight - 24, 'No data rows available for this export.', [0.42, 0.42, 0.41]);
      }

      // Footer
      line(margin, 30, width - margin, 30, [0.85, 0.82, 0.78], 0.5);
      text('F1', 7, margin, 19, 'Qvanto · ' + title, [0.42, 0.42, 0.41]);
      text('F1', 7, width - margin - 90, 19, 'Page ' + (pageIdx + 1) + ' of ' + totalPages, [0.42, 0.42, 0.41]);
      return out.join('\n');
    });

    const objects = [];
    objects[1] = '<< /Type /Catalog /Pages 2 0 R >>';
    objects[3] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>';
    objects[4] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>';
    let nextId = 5;
    const pageIds = [];
    for (const content of pageContents) {
      const contentId = nextId++;
      objects[contentId] = '<< /Length ' + content.length + ' >>\nstream\n' + content + '\nendstream';
      const pageId = nextId++;
      objects[pageId] = '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + num(width) + ' ' + num(height) + '] ' +
        '/Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ' + contentId + ' 0 R >>';
      pageIds.push(pageId);
    }
    objects[2] = '<< /Type /Pages /Kids [' + pageIds.map(id => id + ' 0 R').join(' ') + '] /Count ' + pageIds.length + ' >>';
    let pdf = '%PDF-1.4\n';
    const offsets = [];
    for (let i = 1; i < objects.length; i++) {
      offsets[i] = pdf.length;
      pdf += i + ' 0 obj\n' + objects[i] + '\nendobj\n';
    }
    const xrefPos = pdf.length;
    pdf += 'xref\n0 ' + objects.length + '\n0000000000 65535 f \n';
    for (let i = 1; i < objects.length; i++) pdf += String(offsets[i]).padStart(10, '0') + ' 00000 n \n';
    pdf += 'trailer\n<< /Size ' + objects.length + ' /Root 1 0 R >>\nstartxref\n' + xrefPos + '\n%%EOF\n';
    return pdf;
  }

  function triggerDownload(blob, filename) {
    if (typeof document === 'undefined') return false;
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = filename; a.rel = 'noopener';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => { try { URL.revokeObjectURL(url); } catch (e) {} }, 1200);
    return true;
  }

  function downloadCSV(filename, rows, opts) {
    if (typeof document === 'undefined') return false;
    const blob = new Blob(['\ufeff' + csvText(rows, opts)], { type: 'text/csv;charset=utf-8;' });
    return triggerDownload(blob, filename);
  }

  function downloadPDF(filename, rows, opts) {
    if (typeof document === 'undefined') return false;
    const blob = new Blob([pdfText(rows, opts)], { type: 'application/pdf' });
    return triggerDownload(blob, filename);
  }

  QVExport.normalizeTable = normalizeTable;
  QVExport.csvText = csvText;
  QVExport.pdfText = pdfText;
  QVExport.pdfAscii = pdfAscii;
  QVExport.downloadCSV = downloadCSV;
  QVExport.downloadPDF = downloadPDF;
  QVExport.triggerDownload = triggerDownload;

  if (typeof module !== 'undefined' && module.exports) module.exports = QVExport;
  global.QVExport = QVExport;
})(typeof window !== 'undefined' ? window : globalThis);
