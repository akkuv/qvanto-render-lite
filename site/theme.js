/* Qvanto shared theme controller: light/dark, persisted, system-aware, works across Storefront/Admin/Vendor/Ops/Auth. */
(function () {
  var KEY = 'qv_theme';
  function preferred() {
    try { var s = localStorage.getItem(KEY); if (s === 'dark' || s === 'light') return s; } catch (e) {}
    return (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'light';
  }
  function apply(theme) {
    if (theme !== 'dark' && theme !== 'light') theme = 'light';
    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.style.colorScheme = theme;
    var metas = document.querySelectorAll('meta[name="theme-color"]');
    for (var i = 0; i < metas.length; i++) metas[i].setAttribute('content', theme === 'dark' ? '#11161c' : '#10171e');
    var btns = document.querySelectorAll('[data-theme-toggle]');
    for (var j = 0; j < btns.length; j++) {
      var b = btns[j];
      b.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
      b.setAttribute('aria-label', theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
      b.setAttribute('title', theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
      var lbl = b.querySelector('.theme-label');
      if (lbl) lbl.textContent = theme === 'dark' ? 'Light' : 'Dark';
    }
  }
  window.qvApplyTheme = apply;
  window.qvEffectiveTheme = preferred;
  window.toggleTheme = function () {
    var next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem(KEY, next); } catch (e) {}
    apply(next);
    try { document.dispatchEvent(new CustomEvent('qv-theme-change', { detail: { theme: next } })); } catch (e) {}
    return next;
  };
  apply(preferred());
  document.addEventListener('DOMContentLoaded', function () { apply(preferred()); });
  if (window.matchMedia) {
    var mq = window.matchMedia('(prefers-color-scheme: dark)');
    var onChange = function () { try { if (!localStorage.getItem(KEY)) apply(preferred()); } catch (e) {} };
    if (mq.addEventListener) mq.addEventListener('change', onChange); else if (mq.addListener) mq.addListener(onChange);
  }
})();
