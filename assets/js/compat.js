/* EdgeHTML (Win10 Edge 12-18) compatibility helpers.
   加载顺序：index.html/404.html 的 <head> 与 player-frame.html 的所有业务脚本之前。
   只补标准 API 与一个 Promise 协程；不改变现代浏览器行为。 */
(function () {
  'use strict';

  /* 用原生 generator 实现 async/await 等待链（EdgeHTML 13+ 支持 generator）。
     async function f(a){ ... await p ... } ->
     function f(a){ return __vpAsync(function*(){ ... yield p ... }, this); } */
  window.__vpAsync = function (genFn, ctx) {
    return new Promise(function (resolve, reject) {
      var it;
      try { it = genFn.call(ctx); } catch (e) { reject(e); return; }
      function step(method, arg) {
        var res;
        try { res = it[method](arg); } catch (e) { reject(e); return; }
        if (res.done) { resolve(res.value); return; }
        Promise.resolve(res.value).then(
          function (v) { step('next', v); },
          function (err) { step('throw', err); }
        );
      }
      step('next');
    });
  };

  /* URLSearchParams：EdgeHTML < 17 没有；页面只用到 get()，补最小可用实现。 */
  if (typeof window.URLSearchParams === 'undefined') {
    window.URLSearchParams = function (search) {
      this._map = {};
      var s = String(search === undefined || search === null ? '' : search);
      if (s.charAt(0) === '?') s = s.slice(1);
      if (s) {
        var pairs = s.split('&');
        for (var i = 0; i < pairs.length; i++) {
          var pair = pairs[i];
          if (!pair) continue;
          var eq = pair.indexOf('=');
          var k = eq < 0 ? pair : pair.slice(0, eq);
          var v = eq < 0 ? '' : pair.slice(eq + 1);
          try { k = decodeURIComponent(k.replace(/\+/g, ' ')); } catch (e) {}
          try { v = decodeURIComponent(v.replace(/\+/g, ' ')); } catch (e) {}
          if (!Object.prototype.hasOwnProperty.call(this._map, k)) this._map[k] = v;
        }
      }
    };
    window.URLSearchParams.prototype.get = function (name) {
      name = String(name);
      return Object.prototype.hasOwnProperty.call(this._map, name) ? this._map[name] : null;
    };
    window.URLSearchParams.prototype.has = function (name) {
      return Object.prototype.hasOwnProperty.call(this._map, String(name));
    };
    window.URLSearchParams.prototype.toString = function () {
      var out = [];
      for (var k in this._map) {
        if (Object.prototype.hasOwnProperty.call(this._map, k)) {
          out.push(encodeURIComponent(k) + '=' + encodeURIComponent(this._map[k]));
        }
      }
      return out.join('&');
    };
  }

  /* Element.matches / Element.closest：EdgeHTML < 15 没有标准名或 closest。 */
  if (window.Element) {
    if (!Element.prototype.matches) {
      Element.prototype.matches = Element.prototype.msMatchesSelector ||
        Element.prototype.webkitMatchesSelector;
    }
    if (!Element.prototype.closest && Element.prototype.matches) {
      Element.prototype.closest = function (selector) {
        var el = this;
        while (el && el.nodeType === 1) {
          if (el.matches(selector)) return el;
          el = el.parentElement || el.parentNode;
        }
        return null;
      };
    }
  }

  /* NodeList.forEach：EdgeHTML < 16 没有。 */
  if (window.NodeList && !NodeList.prototype.forEach) {
    NodeList.prototype.forEach = Array.prototype.forEach;
  }

  /* fetch：EdgeHTML 13 及更早没有（Edge 14 才加入）；用 XHR 补最小 GET/POST JSON 实现。 */
  if (typeof window.fetch === 'undefined' && window.XMLHttpRequest) {
    window.fetch = function (input, init) {
      return new Promise(function (resolve, reject) {
        var url = typeof input === 'string' ? input : ((input && input.url) || String(input || ''));
        var method = (init && init.method) || 'GET';
        var xhr = null;
        try { xhr = new XMLHttpRequest(); xhr.open(method, url, true); }
        catch (e) { reject(e); return; }
        xhr.onload = function () {
          var body = xhr.responseText;
          var res = {
            ok: xhr.status >= 200 && xhr.status < 300,
            status: xhr.status,
            statusText: xhr.statusText || '',
            url: url,
            text: function () { return Promise.resolve(body); },
            json: function () {
              try { return Promise.resolve(JSON.parse(body)); }
              catch (e) { return Promise.reject(e); }
            },
            clone: function () { return res; }
          };
          resolve(res);
        };
        xhr.onerror = function () { reject(new Error('Network request failed: ' + url)); };
        xhr.ontimeout = function () { reject(new Error('Network request timeout: ' + url)); };
        xhr.onabort = function () { reject(new Error('Network request aborted: ' + url)); };
        try {
          if (init && init.headers) {
            for (var k in init.headers) {
              if (Object.prototype.hasOwnProperty.call(init.headers, k)) {
                xhr.setRequestHeader(k, init.headers[k]);
              }
            }
          }
          xhr.send((init && init.body !== undefined) ? init.body : null);
        } catch (e) { reject(e); }
      });
    };
  }

  /* Object.values / Object.entries：EdgeHTML 13 及更早没有（14 已有，补上更稳）。 */
  if (!Object.values) {
    Object.values = function (obj) {
      var out = [];
      for (var k in obj) {
        if (Object.prototype.hasOwnProperty.call(obj, k)) out.push(obj[k]);
      }
      return out;
    };
  }
  if (!Object.entries) {
    Object.entries = function (obj) {
      var out = [];
      for (var k in obj) {
        if (Object.prototype.hasOwnProperty.call(obj, k)) out.push([k, obj[k]]);
      }
      return out;
    };
  }

  /* Array.prototype.includes：EdgeHTML 13 及更早没有（14 已有，补上更稳）。 */
  if (!Array.prototype.includes) {
    Array.prototype.includes = function (search, fromIndex) {
      var len = this.length >>> 0;
      var i = fromIndex ? Number(fromIndex) : 0;
      if (i < 0) i = Math.max(0, len + i);
      for (; i < len; i++) {
        var v = this[i];
        if (v === search || (v !== v && search !== search)) return true;
      }
      return false;
    };
  }

  /* Array.prototype.flatMap：EdgeHTML 全系（Edge 79 才有），OpenCC vendor 会调用。 */
  if (!Array.prototype.flatMap) {
    Array.prototype.flatMap = function (callback, thisArg) {
      var out = [];
      for (var i = 0; i < this.length; i++) {
        var mapped = callback.call(thisArg, this[i], i, this);
        if (Array.isArray(mapped)) {
          for (var j = 0; j < mapped.length; j++) out.push(mapped[j]);
        } else {
          out.push(mapped);
        }
      }
      return out;
    };
  }

  /* Promise.prototype.finally：EdgeHTML < 18 没有（smplr vendor 会调用）。 */
  if (window.Promise && !Promise.prototype.finally) {
    Promise.prototype.finally = function (onFinally) {
      var P = this.constructor || Promise;
      return this.then(
        function (value) {
          return P.resolve(typeof onFinally === 'function' ? onFinally() : onFinally)
            .then(function () { return value; });
        },
        function (reason) {
          return P.resolve(typeof onFinally === 'function' ? onFinally() : onFinally)
            .then(function () { throw reason; });
        }
      );
    };
  }

  /* 旧 EdgeHTML 的 classList 多参数/force 参数兜底，用真实 DOM 探测。 */
  if (window.DOMTokenList && document.createElement) {
    try {
      var probe = document.createElement('div');
      probe.classList.add('vp-a', 'vp-b');
      var multi = probe.classList.length === 2;
      var forced = probe.classList.toggle('vp-c', true) === true && probe.classList.contains('vp-c');
      if (forced) {
        forced = probe.classList.toggle('vp-c', true) === true && probe.classList.contains('vp-c');
      }
      if (!multi || !forced) {
        var nativeAdd = DOMTokenList.prototype.add;
        var nativeRemove = DOMTokenList.prototype.remove;
        var nativeToggle = DOMTokenList.prototype.toggle;
        if (!multi) {
          DOMTokenList.prototype.add = function () {
            for (var i = 0; i < arguments.length; i++) nativeAdd.call(this, arguments[i]);
          };
          DOMTokenList.prototype.remove = function () {
            for (var i = 0; i < arguments.length; i++) nativeRemove.call(this, arguments[i]);
          };
        }
        if (!forced) {
          DOMTokenList.prototype.toggle = function (token, force) {
            if (arguments.length < 2) return nativeToggle.call(this, token);
            if (force) { nativeAdd.call(this, token); return true; }
            nativeRemove.call(this, token); return false;
          };
        }
      }
    } catch (e) {}
  }

  /* EdgeHTML 15 及更早缺少播放器所需的 unprefixed CSS grid / custom properties
     支撑能力（Edge 16+ 才有），这些版本改为直接显示图片谱，不加载 JSON 播放器。 */
  try {
    window.__vpNoJsonPlayer = /Edge\/1[0-5]\./.test(navigator.userAgent || '');
  } catch (e) {
    window.__vpNoJsonPlayer = false;
  }
})();
