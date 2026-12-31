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
    var waLabels = {
      he: 'כתבו לי בוואטסאפ',
      ru: 'Напишите мне в WhatsApp',
      en: 'Message me on WhatsApp',
      ar: 'راسلوني عبر واتساب',
      am: 'በዋትስአፕ ይጻፉልኝ'
    };
    var wa = document.createElement('a');
    wa.className = 'wa-float';
    wa.href = 'https://wa.me/message/IDUCC5YO2XEQO1';
    wa.target = '_blank';
    wa.rel = 'noopener';
    wa.setAttribute('aria-label', T.whatsapp || waLabels[(html.lang || 'he').slice(0, 2)] || waLabels.he);
    wa.innerHTML = '<svg focusable="false" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.5l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.3-.2.3-.9.9-.9 2.2s.9 2.5 1.1 2.7a10.3 10.3 0 0 0 4 3.5c1.5.6 2 .7 2.8.6.4-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.1-1.2l-.5-.4Z"/></svg>';
    var waAside = document.createElement('aside');
    waAside.className = 'wa-float-wrap';
    waAside.setAttribute('aria-label', wa.getAttribute('aria-label'));
    waAside.appendChild(wa);
    document.body.appendChild(waAside);

    document.body.appendChild(root);

    var btn = root.querySelector('.a11y-toggle');
    var panel = root.querySelector('.a11y-panel');
    var closeBtn = root.querySelector('.a11y-close');

    function toggle(key, label) {
      return '<button type="button" role="switch" class="a11y-switch" data-key="' + key + '" aria-checked="false">' +
        '<span class="a11y-switch-label">' + esc(label) + '</span><span class="a11y-switch-track" aria-hidden="true"></span></button>';
    }
    function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

    function refresh() {
      root.querySelectorAll('.a11y-switch').forEach(function (b) {
        var k = b.getAttribute('data-key');
        b.setAttribute('aria-checked', state[k] ? 'true' : 'false');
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
