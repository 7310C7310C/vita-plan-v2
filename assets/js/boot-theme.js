/* 首屏主题：URL 预览参数先落到 body，避免等 songs.json 后闪一下默认主题。
   必须同步加载在 body 开头：主题类要在首屏内容渲染前生效。 */
(function () {
  var q = (new URLSearchParams(location.search).get('theme') || '').toLowerCase();
  var b = document.body;
  var publishedS12 = b.classList.contains('scheme-s12');
  for (var i = 1; i <= 20; i++) b.classList.remove('scheme-s' + i);
  b.classList.remove('scheme-theme', 'magazine-theme', 'warm-theme', 'serene-theme',
    'editorial-theme', 'amber-theme', 'qinglan-theme');
  if (q === 's12') {
    b.classList.remove('christmas-theme');
    b.classList.add('scheme-theme', 'scheme-s12');
    b.dataset.siteTheme = 'scheme';
    return;
  }
  if (!q && publishedS12) {
    b.classList.add('scheme-theme', 'scheme-s12');
    b.dataset.siteTheme = 'scheme';
    return;
  }
  var t = (q === '1' || q === 'christmas') ? 'christmas'
    : ((q === '0' || q === 'default' || q === 'off') ? 'default' : '');
  if (!t) return;
  b.classList.toggle('christmas-theme', t === 'christmas');
  b.dataset.siteTheme = t;
})();
