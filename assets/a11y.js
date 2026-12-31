/* אחות לבינה — accessibility menu (self-written, no external service) */
(function () {
  var KEY = 'achot-a11y';
  var SIZES = [100, 115, 130, 145];
  var html = document.documentElement;
  var T = window.ACHOT_A11Y_TEXT || {};
  var state = load();

  function load() {
    try { var s = JSON.parse(localStorage.getItem(KEY) || '{}'); return norm(s); } catch (e) { return norm({}); }
  }
  function norm(s) {
    s = s || {};
    return {
      size: SIZES.indexOf(s.size) >= 0 ? s.size : 100,
      contrast: !!s.contrast, links: !!s.links, readable: !!s.readable, noanim: !!s.noanim
    };
  }
  function save() {
    try {
      var empty = state.size === 100 && !state.contrast && !state.links && !state.readable && !state.noanim;
      if (empty) localStorage.removeItem(KEY); else localStorage.setItem(KEY, JSON.stringify(state));
    } catch (e) {}
  }
  var baseSizes = null;
  function scalable() {
    return [...document.body.querySelectorAll('*')].filter(function (el) {
      return !el.closest('.a11y-widget') && !(el instanceof SVGElement);
    });
  }
  function applySize() {
    if (!document.body) return;
    var els = scalable();
    if (!baseSizes) {
      // remember original inline sizes and computed sizes before any change
      baseSizes = new Map();
      els.forEach(function (el) { baseSizes.set(el, { inline: el.style.fontSize, px: parseFloat(getComputedStyle(el).fontSize) }); });
    }
    var f = state.size / 100;
    els.forEach(function (el) {
      var b = baseSizes.get(el);
      if (!b) { b = { inline: el.style.fontSize, px: parseFloat(getComputedStyle(el).fontSize) }; baseSizes.set(el, b); }
      if (f === 1) el.style.fontSize = b.inline;
      else if (b.px) el.style.fontSize = (b.px * f).toFixed(2) + 'px';
    });
  }
  function apply() {
    html.classList.toggle('a11y-contrast', state.contrast);
    html.classList.toggle('a11y-links', state.links);
    html.classList.toggle('a11y-readable', state.readable);
    html.classList.toggle('a11y-noanim', state.noanim);
    html.style.zoom = '';
    if (document.body) applySize();
    else document.addEventListener('DOMContentLoaded', applySize);
  }
  apply();

  function ready(fn) { if (document.readyState !== 'loading') fn(); else document.addEventListener('DOMContentLoaded', fn); }

  ready(function () {
    var ICON = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="4.2" r="2.2"/><path d="M3.5 8.2c2.8.9 5.6 1.3 8.5 1.3s5.7-.4 8.5-1.3"/><path d="M12 9.5v5"/><path d="M12 14.5l-3.2 6.3M12 14.5l3.2 6.3"/></svg>';
    var root = document.createElement('div');
    root.className = 'a11y-widget';
    root.innerHTML =
      '<button type="button" class="a11y-toggle" aria-expanded="false" aria-controls="a11y-panel" aria-label="' + esc(T.menu_btn) + '">' + ICON + '</button>' +
      '<div class="a11y-panel" id="a11y-panel" role="dialog" aria-modal="false" aria-labelledby="a11y-title" hidden>' +
        '<div class="a11y-head"><h2 id="a11y-title">' + esc(T.menu_title) + '</h2>' +
        '<button type="button" class="a11y-close" aria-label="' + esc(T.close) + '"><span aria-hidden="true">×</span></button></div>' +
        '<div class="a11y-size" role="group" aria-labelledby="a11y-size-label">' +
          '<span id="a11y-size-label" class="a11y-size-label">' + esc(T.font_status) + '</span>' +
          '<div class="a11y-size-row">' +
            '<button type="button" class="a11y-btn" data-act="down" aria-label="' + esc(T.font_down) + '"><span aria-hidden="true">−</span></button>' +
            '<output class="a11y-size-val" aria-live="polite"></output>' +
            '<button type="button" class="a11y-btn" data-act="up" aria-label="' + esc(T.font_up) + '"><span aria-hidden="true">+</span></button>' +
          '</div>' +
        '</div>' +
        toggle('contrast', T.contrast) + toggle('links', T.links) + toggle('readable', T.readable) + toggle('noanim', T.noanim) +
        '<button type="button" class="a11y-btn a11y-reset" data-act="reset">' + esc(T.reset) + '</button>' +
        '<ul class="a11y-links-list">' +
          '<li><a href="' + esc(T.statement_href) + '">' + esc(T.statement_link) + '</a></li>' +
          '<li><a href="' + esc(T.privacy_href) + '">' + esc(T.privacy_link) + '</a></li>' +
        '</ul>' +
      '</div>';
    document.body.appendChild(root);

    var btn = root.querySelector('.a11y-toggle');
    var panel = root.querySelector('.a11y-panel');
    var closeBtn = root.querySelector('.a11y-close');

    function toggle(key, label) {
      return '<button type="button" class="a11y-btn a11y-switch" data-key="' + key + '" aria-pressed="false">' +
        '<span class="a11y-switch-label">' + esc(label) + '</span><span class="a11y-switch-state" aria-hidden="true"></span></button>';
    }
    function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

    function refresh() {
      root.querySelectorAll('.a11y-switch').forEach(function (b) {
        var k = b.getAttribute('data-key');
        b.setAttribute('aria-pressed', state[k] ? 'true' : 'false');
        b.querySelector('.a11y-switch-state').textContent = state[k] ? (T.on || '') : (T.off || '');
      });
      root.querySelector('.a11y-size-val').textContent = state.size + '%';
      var i = SIZES.indexOf(state.size);
      root.querySelector('[data-act="down"]').disabled = i <= 0;
      root.querySelector('[data-act="up"]').disabled = i >= SIZES.length - 1;
    }
    function open() {
      panel.hidden = false; btn.setAttribute('aria-expanded', 'true');
      var first = panel.querySelector('button:not([disabled]), a'); if (first) first.focus();
    }
    function close(focusBtn) {
      panel.hidden = true; btn.setAttribute('aria-expanded', 'false');
      if (focusBtn) btn.focus();
    }
    btn.addEventListener('click', function () { if (panel.hidden) open(); else close(true); });
    closeBtn.addEventListener('click', function () { close(true); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !panel.hidden) { close(true); }
    });
    document.addEventListener('click', function (e) {
      if (!panel.hidden && !root.contains(e.target)) close(false);
    });
    panel.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      var act = b.getAttribute('data-act');
      var i = SIZES.indexOf(state.size);
      if (act === 'up' && i < SIZES.length - 1) state.size = SIZES[i + 1];
      else if (act === 'down' && i > 0) state.size = SIZES[i - 1];
      else if (act === 'reset') state = norm({});
      else if (b.classList.contains('a11y-switch')) { var k = b.getAttribute('data-key'); state[k] = !state[k]; }
      else return;
      apply(); save(); refresh();
      if (b.disabled) { (act === 'up' ? root.querySelector('[data-act="down"]') : root.querySelector('[data-act="up"]')).focus(); }
    });
    refresh();
  });
})();
