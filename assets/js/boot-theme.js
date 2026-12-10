/* 首屏主题：URL 预览参数先落到 body，避免等 songs.json 后闪一下默认主题。
   必须同步加载在 body 开头：主题类要在首屏内容渲染前生效。
   圣诞主题以圆笺为基：scheme-theme + scheme-s12 + christmas-theme。 */
(function () {
  var q = (new URLSearchParams(location.search).get('theme') || '').toLowerCase();
  var b = document.body;
  var publishedS12 = b.classList.contains('scheme-s12');
  var publishedChristmas = b.classList.contains('christmas-theme');
  for (var i = 1; i <= 20; i++) b.classList.remove('scheme-s' + i);
  b.classList.remove('scheme-theme', 'magazine-theme', 'warm-theme', 'serene-theme',
    'editorial-theme', 'amber-theme', 'qinglan-theme', 'christmas-theme');

  function setScheme() {
    b.classList.add('scheme-theme', 'scheme-s12');
    b.dataset.siteTheme = 'scheme';
  }
  function setChristmas() {
    b.classList.add('scheme-theme', 'scheme-s12', 'christmas-theme');
    b.dataset.siteTheme = 'christmas';
  }

  if (q === 's12') {
    setScheme();
    return;
  }
  if (!q) {
    if (publishedChristmas) { setChristmas(); return; }
    if (publishedS12) { setScheme(); return; }
  }
  if (q === '1' || q === 'christmas') {
    setChristmas();
    return;
  }
  if (q === '0' || q === 'default' || q === 'off') {
    b.dataset.siteTheme = 'default';
    return;
  }
  /* 未知参数：保持无主题类，交给页面脚本回退 */
})();
