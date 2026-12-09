/* 关闭自动缓存：清掉旧 Service Worker 与本站 CacheStorage，曲目数据每次走网络。
   只处理本应用前缀，避免影响 /piano 等其它应用的缓存。
   必须放在 head 里、CSS 之前同步执行：旧 SW 若还在，先注销再让当前页发资源请求。 */
(function () {
  function purgeCaches() {
    if (!('caches' in window)) return Promise.resolve();
    var prefixes = ['vita-plan-assets-', 'v2-shell-', 'v2-json-', 'v2-img-'];
    return caches.keys().then(function (ks) {
      return Promise.all(ks.filter(function (k) {
        return prefixes.some(function (p) { return k.indexOf(p) === 0; });
      }).map(function (k) { return caches.delete(k); }));
    }).catch(function () {});
  }
  function unregisterWorkers() {
    if (!('serviceWorker' in navigator)) return Promise.resolve();
    return navigator.serviceWorker.getRegistrations().then(function (rs) {
      return Promise.all(rs.filter(function (r) {
        var u = (r.active || r.installing || r.waiting || {}).scriptURL || '';
        return /\/sw(?:-v2)?\.js$/.test(u);
      }).map(function (r) { return r.unregister().catch(function () {}); }));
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
})();
