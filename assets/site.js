// 外觀：跟隨系統／淺色／深色。沒選過跟 prefers-color-scheme；選了記在 localStorage（網站自己的設定，跟 App 分開）。
// <html data-theme> 一律是實際套用的 light 或 dark，CSS 只看它。切換不加轉場（元件規範第 13 節）
(function () {
  var KEY = 'siteTheme';
  var media = window.matchMedia('(prefers-color-scheme: dark)');
  function pref() {
    try { return localStorage.getItem(KEY) || 'system'; } catch (e) { return 'system'; }
  }
  function resolved(p) { return p === 'system' ? (media.matches ? 'dark' : 'light') : p; }
  function apply() {
    var p = pref();
    var t = resolved(p);
    document.documentElement.setAttribute('data-theme', t);
    document.dispatchEvent(new CustomEvent('themechange', { detail: { theme: t, preference: p } }));
    var names = { system: '跟隨系統', light: '淺色', dark: '深色' };
    var label = document.querySelector('[data-theme-label]');
    if (label) label.textContent = '外觀，目前是' + names[p];
    document.querySelectorAll('input[name=theme]').forEach(function (r) { r.checked = r.value === p; });
  }
  // 在 <head> 先套用，避免先閃一下淺色
  apply();
  media.addEventListener('change', apply);
  window.siteTheme = { get: function () { return resolved(pref()); } };

  document.addEventListener('DOMContentLoaded', function () {
    apply();
    // 收合的目錄：點了某一節就收起來
    document.querySelectorAll('.toc-mobile').forEach(function (d) {
      d.addEventListener('click', function (e) { if (e.target.closest('a')) d.open = false; });
    });
    // 左側目錄：目前那一節跑出目錄可見範圍時，只捲目錄本身（不用 scrollIntoView，會打斷整頁的平滑捲動）
    var toc = document.querySelector('.toc');
    if (toc) new MutationObserver(function () {
      var a = toc.querySelector('a[aria-current="true"]');
      if (!a) return;
      var box = toc.getBoundingClientRect();
      var r = a.getBoundingClientRect();
      if (r.top < box.top) toc.scrollTop -= box.top - r.top;
      else if (r.bottom > box.bottom) toc.scrollTop += r.bottom - box.bottom;
    }).observe(toc, { subtree: true, attributes: true, attributeFilter: ['aria-current'] });
    var button = document.querySelector('[data-theme-button]');
    var menu = document.getElementById('theme-menu');
    function close(focusButton) {
      menu.hidden = true;
      button.setAttribute('aria-expanded', 'false');
      if (focusButton) button.focus();
    }
    button.addEventListener('click', function () {
      var open = menu.hidden;
      menu.hidden = !open;
      button.setAttribute('aria-expanded', String(open));
      if (open) (menu.querySelector('input:checked') || menu.querySelector('input')).focus();
    });
    menu.addEventListener('change', function (e) {
      try {
        if (e.target.value === 'system') localStorage.removeItem(KEY);
        else localStorage.setItem(KEY, e.target.value);
      } catch (err) {}
      apply();
    });
    menu.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(true); });
    document.addEventListener('click', function (e) {
      if (!menu.hidden && !menu.contains(e.target) && !button.contains(e.target)) close(false);
    });
  });
})();
