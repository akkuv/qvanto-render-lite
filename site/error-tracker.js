/* Qvanto client error tracking: reports uncaught errors/unhandled rejections to POST /api/errors (rate-limited, PII-free). */
(function () {
  function apiBase() { return (window.QVANTO_API_BASE != null ? window.QVANTO_API_BASE : (location.protocol === 'https:' ? location.origin : 'http://localhost:8080')); }
  function token() {
    var keys = ['qv_token', 'qv_admin_token', 'qv_vendor_token', 'qv_ops_token'];
    for (var i = 0; i < keys.length; i++) { try { var v = localStorage.getItem(keys[i]); if (v) return v; } catch (e) {} }
    return '';
  }
  var budget = 0, windowStart = Date.now();
  function report(kind, message, stack) {
    if (!message) return;
    var now = Date.now();
    if (now - windowStart > 60000) { windowStart = now; budget = 0; }
    if (budget >= 15) return;
    budget++;
    try {
      var body = JSON.stringify({
        kind: kind, level: 'error', message: String(message).slice(0, 500),
        stack: String(stack || '').slice(0, 4000),
        page: (location.pathname + location.search).slice(0, 300)
      });
      var headers = { 'Content-Type': 'application/json' };
      var t = token(); if (t) headers.Authorization = 'Bearer ' + t;
      fetch(apiBase() + '/api/errors', { method: 'POST', headers: headers, body: body, credentials: 'include', keepalive: true }).catch(function () {});
    } catch (e) {}
  }
  window.addEventListener('error', function (e) {
    try { if (e && e.message) report('window.onerror', String(e.message).replace(/^Uncaught (?:Error: )?/, ''), (e.error && e.error.stack) || ((e.filename || '') + ':' + (e.lineno || 0))); } catch (x) {}
  });
  window.addEventListener('unhandledrejection', function (e) {
    try { var r = e && e.reason; report('unhandledrejection', (r && r.message) || String(r || 'Unhandled rejection'), r && r.stack); } catch (x) {}
  });
  window.QvantoErrorTracker = { report: report };
})();
