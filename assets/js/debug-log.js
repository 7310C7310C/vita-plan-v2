/* kcan.cc 调试日志（仅当 URL 带 ?debug=1 时由 boot-cache.js 加载）。
   目的：在手机上复现「卡 1–2 秒」时，一键复制环境 + 旧 SW/缓存 + 交互耗时日志。
   不读取/不上传任何内容；只记录性能与状态，不记录存储里的具体值。 */
(function () {
  'use strict';
  if (window.__vpDebugLoaded) return;
  window.__vpDebugLoaded = 1;

  var T0 = (window.performance && performance.now) ? performance.now() : 0;
  var lines = [];
  var panel = null, textarea = null, pill = null, copyBtn = null, statusEl = null;
  var uiReady = false, collapsed = true, dirty = false;

  function now() { return ((window.performance && performance.now) ? performance.now() : Date.now()) - T0; }
  function pad(n, w) { n = String(Math.round(n)); while (n.length < (w || 5)) n = ' ' + n; return n; }
  function stamp() { return '+' + pad(now(), 6) + 'ms'; }
  function add(tag, msg) {
    var line = '[' + stamp() + '] ' + tag + ' ' + msg;
    lines.push(line);
    if (lines.length > 800) lines.splice(0, 200);
    dirty = true;
  }
  function sizeOfStorage(st) {
    try {
      var total = 0, keys = [];
      for (var i = 0; i < st.length; i++) {
        var k = st.key(i); keys.push(k);
        var v = st.getItem(k);
        total += (k ? k.length : 0) + (v ? v.length : 0);
      }
      return keys.length + ' keys, ~' + Math.round(total / 1024) + 'KB [' + keys.slice(0, 12).join(', ') + ']';
    } catch (e) { return 'ERR ' + e; }
  }

  /* ---------- 环境 / 旧缓存状态 ---------- */
  add('BOOT', 'url=' + location.href);
  add('ENV', 'ua=' + navigator.userAgent);
  try {
    var c = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    add('ENV', 'lang=' + navigator.language + ' platform=' + (navigator.platform || '') +
      ' cores=' + (navigator.hardwareConcurrency || '?') + ' mem=' + (navigator.deviceMemory || '?') +
      ' dpr=' + (window.devicePixelRatio || 1) + ' screen=' + screen.width + 'x' + screen.height +
      ' viewport=' + window.innerWidth + 'x' + window.innerHeight + ' prm=' + (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 0) +
      (c ? ' net=' + (c.effectiveType || '?') + '/' + (c.downlink || '?') + 'Mbps/' + (c.rtt || '?') + 'ms save=' + (c.saveData ? 1 : 0) : ''));
  } catch (e) {}

  function logServiceWorker() {
    try {
      if (!('serviceWorker' in navigator)) { add('SW', 'unsupported'); return; }
      var ctrl = navigator.serviceWorker.controller;
      add('SW', 'controller=' + (ctrl ? ctrl.scriptURL + ' state=' + ctrl.state : 'NONE'));
      navigator.serviceWorker.getRegistrations().then(function (rs) {
        if (!rs || !rs.length) { add('SW', 'registrations=0'); return; }
        var parts = [];
        for (var i = 0; i < rs.length; i++) {
          var r = rs[i], a = r.active, w = r.waiting, ins = r.installing;
          parts.push((a ? a.scriptURL + ':' + a.state : (w ? w.scriptURL + ':waiting' : (ins ? ins.scriptURL + ':installing' : '?'))) + ' scope=' + r.scope);
        }
        add('SW', 'registrations=' + rs.length + ' ' + parts.join(' | '));
      }).catch(function (e) { add('SW', 'getRegistrations ERR ' + e); });
    } catch (e) { add('SW', 'ERR ' + e); }
    try {
      if (!('caches' in window)) { add('CACHE', 'unsupported'); return; }
      caches.keys().then(function (ks) {
        add('CACHE', 'names=' + (ks.length ? ks.join(', ') : 'NONE'));
      }).catch(function (e) { add('CACHE', 'keys ERR ' + e); });
    } catch (e) { add('CACHE', 'ERR ' + e); }
    try {
      if (window.indexedDB && indexedDB.databases) {
        indexedDB.databases().then(function (ds) {
          add('IDB', 'dbs=' + (ds && ds.length ? ds.map(function (d) { return d.name + (d.version ? '@' + d.version : ''); }).join(', ') : 'NONE'));
        }).catch(function () {});
      }
    } catch (e) {}
    try {
      if (navigator.storage && navigator.storage.estimate) {
        navigator.storage.estimate().then(function (es) {
          add('STORAGE', 'usage=' + Math.round((es.usage || 0) / 1024) + 'KB quota=' + Math.round((es.quota || 0) / 1048576) + 'MB');
        }).catch(function () {});
      }
    } catch (e) {}
    try { add('LS', sizeOfStorage(localStorage)); } catch (e) {}
    try { add('SS', sizeOfStorage(sessionStorage)); } catch (e) {}
  }

  function logNavTiming() {
    try {
      var navs = performance.getEntriesByType ? performance.getEntriesByType('navigation') : [];
      var n = navs && navs[0];
      if (n) {
        add('NAV', 'ttfb=' + Math.round(n.responseStart) + 'ms dcl=' + Math.round(n.domContentLoadedEventEnd) +
          'ms load=' + Math.round(n.loadEventEnd) + 'ms transfer=' + n.transferSize + 'B decoded=' + n.decodedBodySize + 'B');
      }
      var paints = performance.getEntriesByType ? performance.getEntriesByType('paint') : [];
      for (var i = 0; i < paints.length; i++) add('PAINT', paints[i].name + '=' + Math.round(paints[i].startTime) + 'ms');
      var res = performance.getEntriesByType ? performance.getEntriesByType('resource') : [];
      var slow = [];
      for (var j = 0; j < res.length; j++) {
        if (res[j].duration >= 150) slow.push(res[j].name.replace(location.origin, '').slice(0, 90) + '=' + Math.round(res[j].duration) + 'ms/' + (res[j].transferSize || 0) + 'B');
      }
      slow.sort();
      add('RES', 'total=' + res.length + ' slow>=150ms=' + slow.length + (slow.length ? ' :: ' + slow.slice(0, 10).join(' ; ') : ''));
    } catch (e) { add('NAV', 'ERR ' + e); }
  }

  /* ---------- 交互耗时 ---------- */
  function labelOf(el) {
    try {
      if (!el || !el.closest) return '?';
      var t = el.closest('a,button,[role="button"],.song-item,.category-card,.card,.tab,.history-item,.sheet-image,#prev-page,#next-page');
      if (!t) t = el;
      var s = (t.getAttribute && (t.getAttribute('aria-label') || t.getAttribute('title'))) || '';
      if (!s) s = (t.textContent || '').replace(/\s+/g, ' ').trim();
      if (!s && t.id) s = '#' + t.id;
      if (!s && t.className && typeof t.className === 'string') s = '.' + t.className.split(/\s+/).slice(0, 2).join('.');
      return (t.tagName || '?').toLowerCase() + ':' + s.slice(0, 24);
    } catch (e) { return '?'; }
  }
  function raf(fn) {
    if (window.requestAnimationFrame) requestAnimationFrame(fn);
    else setTimeout(fn, 16);
  }
  var lastInput = null;
  function markInput(type) {
    var t = now();
    /* 同一次点按会连续触发 pointerdown+touchstart（<100ms）：保留最早者；
       新手势/滑动后 100ms 外的再次按下则覆写，避免把滑动起点算进延迟 */
    if (!lastInput || t - lastInput.t > 100) lastInput = { t: t, type: type };
  }
  document.addEventListener('pointerdown', function () { markInput('pointerdown'); }, true);
  document.addEventListener('touchstart', function () { markInput('touchstart'); }, true);
  document.addEventListener('click', function (ev) {
    var t0 = now();
    var lat = lastInput ? Math.max(0, t0 - lastInput.t) : -1;
    var inType = lastInput ? lastInput.type : '-';
    lastInput = null;
    var lab = labelOf(ev.target);
    var anim = (document.getAnimations ? document.getAnimations().length : -1);
    var snow = document.querySelectorAll ? document.querySelectorAll('.snowflake').length : 0;
    raf(function () {
      var d1 = now() - t0;
      raf(function () {
        var d2 = now() - t0;
        add('TAP', lab + ' | in=' + inType + ':' + Math.round(lat) + 'ms rAF1=' + Math.round(d1) + 'ms rAF2=' + Math.round(d2) + 'ms anim=' + anim + ' snow=' + snow + ' url=' + location.pathname + location.search);
      });
    });
  }, true);
  /* 帧间隔：捕捉主线程/合成长时间卡顿（>=150ms） */
  var _lastFrame = now(), _lastJankLog = -1000000000;
  (function frameWatch() {
    raf(function () {
      var t = now(), gap = t - _lastFrame;
      _lastFrame = t;
      if (gap >= 150 && t - _lastJankLog > 500) { _lastJankLog = t; add('JANK', Math.round(gap) + 'ms frame gap'); }
      frameWatch();
    });
  })();

  try {
    var _ps = history.pushState, _rs = history.replaceState, _back = history.back;
    history.pushState = function (st, ti, url) {
      add('HIST', 'pushState ' + (url || '') + (st && st.view ? ' view=' + st.view : '') + (st && st.depth != null ? ' depth=' + st.depth : ''));
      return _ps.apply(history, arguments);
    };
    history.replaceState = function (st, ti, url) {
      add('HIST', 'replaceState ' + (url || '') + (st && st.view ? ' view=' + st.view : '') + (st && st.depth != null ? ' depth=' + st.depth : ''));
      return _rs.apply(history, arguments);
    };
    history.back = function () { add('HIST', 'back()'); return _back.apply(history, arguments); };
  } catch (e) {}
  window.addEventListener('popstate', function () {
    add('HIST', 'popstate ' + location.pathname + location.search + (history.state && history.state.view ? ' view=' + history.state.view : ''));
  });
  window.addEventListener('hashchange', function () { add('HIST', 'hashchange ' + location.hash); });
  window.addEventListener('pageshow', function (e) { add('PAGE', 'pageshow persisted=' + (e.persisted ? 1 : 0)); });
  window.addEventListener('pagehide', function () { add('PAGE', 'pagehide'); });
  document.addEventListener('visibilitychange', function () { add('PAGE', 'visibility=' + document.visibilityState); });
  document.addEventListener('freeze', function () { add('PAGE', 'freeze'); });
  document.addEventListener('resume', function () { add('PAGE', 'resume'); });
  window.addEventListener('error', function (e) {
    add('ERR', (e && e.message ? e.message : 'error') + ' @' + (e && e.filename ? e.filename.replace(location.origin, '') : '') + ':' + (e && e.lineno || 0));
  });
  window.addEventListener('unhandledrejection', function (e) {
    var r = e && e.reason; add('REJ', (r && (r.message || r)) ? String(r.message || r).slice(0, 140) : 'rejection');
  });

  try {
    if (window.PerformanceObserver) {
      try {
        var lt = new PerformanceObserver(function (list) {
          var es = list.getEntries();
          for (var i = 0; i < es.length; i++) {
            if (es[i].duration >= 60) add('LONG', Math.round(es[i].duration) + 'ms @' + Math.round(es[i].startTime) + 'ms');
          }
        });
        lt.observe({ entryTypes: ['longtask'] });
      } catch (e) {}
      try {
        var ro = new PerformanceObserver(function (list) {
          var es = list.getEntries();
          for (var i = 0; i < es.length; i++) {
            var x = es[i];
            if (x.duration >= 250 && x.startTime > 50) {
              add('SLOW', x.name.replace(location.origin, '').slice(0, 80) + ' ' + Math.round(x.duration) + 'ms/' + (x.transferSize || 0) + 'B');
            }
          }
        });
        ro.observe({ entryTypes: ['resource'] });
      } catch (e) {}
    }
  } catch (e) {}

  /* ---------- 面板 ---------- */
  function fullText() {
    return 'kcan debug log v1 ' + new Date().toISOString() + '\n' + lines.join('\n') + '\n';
  }
  function refresh() {
    if (!textarea) return;
    if (dirty) {
      textarea.value = lines.join('\n');
      textarea.scrollTop = textarea.scrollHeight;
      dirty = false;
    }
  }
  function setStatus(s, ms) {
    if (!statusEl) return;
    statusEl.textContent = s;
    if (ms) setTimeout(function () { if (statusEl.textContent === s) statusEl.textContent = ''; }, ms);
  }
  function copyLog() {
    var text = fullText();
    function ok() { setStatus('已复制 ✓ 请粘贴发给开发者', 4000); if (copyBtn) { copyBtn.textContent = '已复制 ✓'; setTimeout(function () { copyBtn.textContent = '复制日志'; }, 1500); } }
    function fail() {
      try {
        if (textarea) {
          textarea.focus(); textarea.select();
          var done = document.execCommand && document.execCommand('copy');
          if (done) { ok(); return; }
        }
      } catch (e) {}
      setStatus('复制失败：已全选日志，请长按手动复制', 5000);
    }
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(ok, function () {
          /* clipboard API 被拒时退回 execCommand */
          try {
            if (textarea) {
              textarea.focus(); textarea.select();
              if (document.execCommand && document.execCommand('copy')) { ok(); return; }
            }
          } catch (e) {}
          fail();
        });
      } else fail();
    } catch (e) { fail(); }
  }
  function buildUI() {
    if (uiReady || !document.body) return;
    uiReady = true;
    var st = document.createElement('style');
    st.textContent =
      '#vpDebugPanel{position:fixed;left:8px;right:8px;bottom:8px;z-index:2147483647;background:rgba(18,18,18,.94);color:#e8e8e8;' +
      'border:1px solid #555;border-radius:10px;font:12px/1.35 ui-monospace,Menlo,Consolas,monospace;box-shadow:0 6px 24px rgba(0,0,0,.45);' +
      'display:flex;flex-direction:column;max-height:56vh;padding:6px}' +
      '#vpDebugBar{display:flex;align-items:center;gap:6px;margin-bottom:4px;flex-wrap:wrap}' +
      '#vpDebugBar b{font-size:12px;color:#9fe3a0;flex:1 1 auto}' +
      '#vpDebugPanel button{font:600 13px/1.2 system-ui,sans-serif;padding:8px 12px;min-height:36px;border-radius:8px;border:1px solid #777;' +
      'background:#2d2d2d;color:#fff;cursor:pointer}' +
      '#vpDebugPanel button#vpDebugCopy{background:#1f7a3a;border-color:#2c9c4d}' +
      '#vpDebugText{width:100%;height:34vh;min-height:120px;resize:vertical;background:#0b0b0b;color:#d8ffd8;border:1px solid #444;border-radius:6px;' +
      'font:11px/1.3 ui-monospace,Menlo,Consolas,monospace;padding:6px;box-sizing:border-box;white-space:pre;overflow:auto}' +
      '#vpDebugStatus{color:#ffd479;font-size:11px;min-height:14px;margin-top:2px}' +
      '#vpDebugCollapsed{position:fixed;right:10px;bottom:14px;z-index:2147483647;background:#1f7a3a;color:#fff;border:1px solid #2c9c4d;' +
      'border-radius:999px;padding:10px 14px;font:700 12px system-ui,sans-serif;box-shadow:0 4px 16px rgba(0,0,0,.4)}';
    (document.head || document.documentElement).appendChild(st);

    pill = document.createElement('button');
    pill.id = 'vpDebugCollapsed'; pill.type = 'button'; pill.textContent = '调试日志 ▴'; pill.style.display = 'none';
    pill.addEventListener('click', function () { collapsed = !collapsed; panel.style.display = collapsed ? 'none' : 'flex'; pill.style.display = collapsed ? 'block' : 'none'; refresh(); });
    document.body.appendChild(pill);

    panel = document.createElement('div'); panel.id = 'vpDebugPanel';
    var bar = document.createElement('div'); bar.id = 'vpDebugBar';
    var title = document.createElement('b'); title.textContent = 'kcan 调试日志（?debug=1）';
    copyBtn = document.createElement('button'); copyBtn.id = 'vpDebugCopy'; copyBtn.type = 'button'; copyBtn.textContent = '复制日志';
    copyBtn.addEventListener('click', copyLog);
    var purgeBtn = document.createElement('button'); purgeBtn.type = 'button'; purgeBtn.textContent = '清旧缓存并重载';
    purgeBtn.addEventListener('click', function () {
      try {
        add('DBG', 'purge clicked'); refresh();
        var jobs = [];
        if ('caches' in window) {
          jobs.push(caches.keys().then(function (ks) {
            return Promise.all(ks.filter(function (k) { return /^(v2-shell-|v2-json-|v2-img-|vita-plan-assets-)/.test(k); })
              .map(function (k) { return caches.delete(k); }));
          }).catch(function () {}));
        }
        if ('serviceWorker' in navigator) {
          jobs.push(navigator.serviceWorker.getRegistrations().then(function (rs) {
            return Promise.all(rs.filter(function (r) {
              var u = (r.active || r.waiting || r.installing || {}).scriptURL || '';
              try { if (window.__vpIsLegacySwUrl) return window.__vpIsLegacySwUrl(u); } catch (e) {}
              return /^\/(?:sw|sw-v2)\.js$/.test(u);
            }).map(function (r) { return r.unregister().catch(function () {}); }));
          }).catch(function () {}));
        }
        Promise.all(jobs).then(function () { setTimeout(function () { location.reload(); }, 350); });
      } catch (e) { location.reload(); }
    });
    var clearBtn = document.createElement('button'); clearBtn.type = 'button'; clearBtn.textContent = '清空';
    clearBtn.addEventListener('click', function () { lines.length = 0; add('DBG', 'log cleared'); refresh(); });
    var hideBtn = document.createElement('button'); hideBtn.type = 'button'; hideBtn.textContent = '收起';
    hideBtn.addEventListener('click', function () { collapsed = true; panel.style.display = 'none'; pill.style.display = 'block'; });
    bar.appendChild(title); bar.appendChild(copyBtn); bar.appendChild(purgeBtn); bar.appendChild(clearBtn); bar.appendChild(hideBtn);
    textarea = document.createElement('textarea'); textarea.id = 'vpDebugText'; textarea.readOnly = true; textarea.spellcheck = false;
    textarea.setAttribute('autocapitalize', 'off'); textarea.setAttribute('autocorrect', 'off');
    statusEl = document.createElement('div'); statusEl.id = 'vpDebugStatus'; statusEl.textContent = '操作：进卡片/谱/返回，然后点「复制日志」';
    panel.appendChild(bar); panel.appendChild(textarea); panel.appendChild(statusEl);
    document.body.appendChild(panel);
    /* 手机默认收起成右下角小按钮，避免挡住页面；点按钮展开看日志/复制 */
    if (window.innerWidth >= 700) { collapsed = false; panel.style.display = 'flex'; pill.style.display = 'none'; }
    else { collapsed = true; panel.style.display = 'none'; pill.style.display = 'block'; }

    logServiceWorker();
    logNavTiming();
    setTimeout(function () {
      var jv = '';
      try { jv = (typeof jsonVersion !== 'undefined') ? jsonVersion : ''; } catch (e) {}
      add('APP', 'build=' + (window.VP_IMAGE_VERSION || '?') + (jv ? ' jsonVersion=' + jv : '') + ' readyState=' + document.readyState);
    }, 1000);
    var purgeDone = (window.__vpCachePurge && window.__vpCachePurge.then) ? window.__vpCachePurge : Promise.resolve();
    var emitPurge = function () {
      var pi = window.__vpPurgeInfo || {};
      add('PURGE', 'oldSW=' + (pi.sw && pi.sw.length ? pi.sw.join(',') : 'none') + ' oldCaches=' + (pi.caches && pi.caches.length ? pi.caches.join(',') : 'none'));
    };
    setTimeout(function () { purgeDone.then(emitPurge, emitPurge); }, 700);
    add('APP', 'dom nodes=' + document.getElementsByTagName('*').length + ' scripts=' +
      (window.VP2UI ? 'v2ui' : '-') + '/' + (window.VP2Cache ? 'v2cache' : '-'));
    refresh();
    setInterval(function () { if (!collapsed) refresh(); }, 500);
  }
  function init() { buildUI(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(init, 300); });
  else setTimeout(init, 300);

  window.__vpDebug = {
    log: add,
    text: fullText,
    copy: copyLog,
    snapshot: function () { return lines.slice(); }
  };
})();
