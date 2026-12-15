/* 关闭自动缓存：清掉旧 Service Worker 与本站 CacheStorage，曲目数据每次走网络。
   只处理本应用前缀，避免影响 /piano 等其它应用的缓存。
   必须放在 head 里、CSS 之前同步执行：旧 SW 若还在，先注销再让当前页发资源请求。 */
(function () {
  window.__vpPurgeInfo = { caches: [], sw: [] };
  function purgeCaches() {
    if (!('caches' in window)) return Promise.resolve();
    var prefixes = ['vita-plan-assets-', 'v2-shell-', 'v2-json-', 'v2-img-'];
    return caches.keys().then(function (ks) {
      return Promise.all(ks.filter(function (k) {
        return prefixes.some(function (p) { return k.indexOf(p) === 0; });
      }).map(function (k) { window.__vpPurgeInfo.caches.push(k); return caches.delete(k); }));
    }).catch(function () {});
  }
  function isLegacySwUrl(u) {
    try {
      var p = new URL(u, location.href).pathname;
      var a = new URL('sw.js', document.baseURI).pathname;
      var b = new URL('sw-v2.js', document.baseURI).pathname;
      return p === a || p === b;
    } catch (e) { return false; }
  }
  window.__vpIsLegacySwUrl = isLegacySwUrl;
  function unregisterWorkers() {
    if (!('serviceWorker' in navigator)) return Promise.resolve();
    return navigator.serviceWorker.getRegistrations().then(function (rs) {
      return Promise.all(rs.filter(function (r) {
        var u = (r.active || r.installing || r.waiting || {}).scriptURL || '';
        return isLegacySwUrl(u);
      }).map(function (r) { var u = (r.active || r.installing || r.waiting || {}).scriptURL || ''; window.__vpPurgeInfo.sw.push(u); return r.unregister().catch(function () {}); }));
    }).catch(function () {});
  }
  function dropV1DB() {
    try {
      if (!('indexedDB' in window)) return;
      var FLAG = 'vp-sw-v1-purged';
      if (sessionStorage.getItem(FLAG)) return;
      sessionStorage.setItem(FLAG, '1');
      var req = indexedDB.deleteDatabase('vita_plan_offline');
      req.onblocked = function () {};
    } catch (e) {}
  }
  dropV1DB();
  window.__vpCachePurge = Promise.all([purgeCaches(), unregisterWorkers()]);
  /* ?debug=1：按需加载调试日志面板（正常访问不加载） */
  try {
    if (/[?&]debug=1(?:&|$)/.test(location.search)) {
      var s = document.createElement('script');
      s.src = 'assets/js/debug-log.js?v=20261215102420';
      s.async = false;
      (document.head || document.documentElement).appendChild(s);
    }
  } catch (e) {}
})();
