// kieranriley.com/qr: switch between QR codes, keep the screen awake while a
// code is showing, share or copy the link, and work offline once visited.
(function () {
  'use strict';

  var tabs = Array.prototype.slice.call(document.querySelectorAll('.tab'));
  var panels = Array.prototype.slice.call(document.querySelectorAll('.panel'));
  var shareBtn = document.querySelector('[data-share]');
  var copyBtn = document.querySelector('[data-copy]');
  var status = document.querySelector('[data-status]');
  if (!tabs.length || !panels.length) return;

  var current = null;
  var KEY = 'qr-tab';

  function show(id, focus) {
    var panel = document.getElementById(id);
    if (!panel || panels.indexOf(panel) < 0) panel = panels[0];
    if (panel === current) return;
    current = panel;
    panels.forEach(function (p) {
      var on = p === panel;
      p.hidden = !on;
      p.classList.toggle('is-in', on);
    });
    tabs.forEach(function (t) {
      var on = t.getAttribute('aria-controls') === panel.id;
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.tabIndex = on ? 0 : -1;
      if (on) {
        t.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
        if (focus) t.focus();
      }
    });
    if (status) status.textContent = '';
    try { localStorage.setItem(KEY, panel.id); } catch (e) {}
    if (location.hash !== '#' + panel.id) history.replaceState(null, '', '#' + panel.id);
  }

  tabs.forEach(function (t, i) {
    t.addEventListener('click', function (e) {
      e.preventDefault();
      show(t.getAttribute('aria-controls'));
    });
    t.addEventListener('keydown', function (e) {
      var next = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : null;
      if (next === null) return;
      e.preventDefault();
      next = (next + tabs.length) % tabs.length;
      show(tabs[next].getAttribute('aria-controls'), true);
    });
  });

  // Swipe left or right on the code to switch.
  var startX = 0, startY = 0;
  var area = document.querySelector('.panels');
  area.addEventListener('touchstart', function (e) {
    startX = e.touches[0].clientX; startY = e.touches[0].clientY;
  }, { passive: true });
  area.addEventListener('touchend', function (e) {
    var dx = e.changedTouches[0].clientX - startX;
    var dy = e.changedTouches[0].clientY - startY;
    if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    var i = panels.indexOf(current) + (dx < 0 ? 1 : -1);
    if (i >= 0 && i < panels.length) show(panels[i].id);
  }, { passive: true });

  // Start on the link in the address, else the last one used, else LinkedIn.
  var start = location.hash.slice(1);
  if (!start) { try { start = localStorage.getItem(KEY) || ''; } catch (e) {} }
  show(start || panels[0].id);
  window.addEventListener('hashchange', function () { show(location.hash.slice(1)); });

  // Share and copy the link that's showing.
  function say(text) { if (status) status.textContent = text; }
  if (shareBtn && navigator.share) {
    shareBtn.hidden = false;
    shareBtn.addEventListener('click', function () {
      navigator.share({ title: 'Kieran Riley: ' + current.dataset.title, url: current.dataset.url }).catch(function () {});
    });
  }
  if (copyBtn && navigator.clipboard) {
    copyBtn.hidden = false;
    copyBtn.addEventListener('click', function () {
      navigator.clipboard.writeText(current.dataset.url).then(
        function () { say('Link copied'); },
        function () { say('Couldn’t copy. Long-press the link above instead.'); }
      );
    });
  }

  // Keep the screen on while the page is open, so the code doesn't vanish
  // mid-scan. Released automatically when the page is hidden.
  var lock = null;
  function wake() {
    if (!('wakeLock' in navigator) || document.visibilityState !== 'visible') return;
    navigator.wakeLock.request('screen').then(function (l) { lock = l; }).catch(function () {});
  }
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') wake(); });
  wake();

  // Work offline at events with bad signal.
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('/qr-sw.js', { scope: '/qr' }).catch(function () {});
    });
  }
})();
