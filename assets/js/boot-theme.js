/* 首屏主题：URL 预览参数先落到 body，避免等 songs.json 后闪一下默认主题。
   必须同步加载在 body 开头：主题类要在首屏内容渲染前生效。
   圣诞（新）：以圆笺为基，scheme-theme + scheme-s12 + christmas-theme，红主绿辅。
   圣诞（经典）：旧版深绿底红卡，只带 christmas-theme，不带 scheme 类。 */
(function () {
  /* 夜间模式：首屏前恢复，避免先闪一下日间配色；实际切换由 script.js 负责。 */
  try {
    var nightOn = false;
    try { nightOn = localStorage.getItem('vp_night_mode') === '1'; } catch (e) {}
    var root = document.documentElement;
    root.setAttribute('data-night', nightOn ? '1' : '0');
    if (nightOn) {
      root.classList.add('night-mode');
      if (document.body) document.body.classList.add('night-mode');
    }
  } catch (e) {}

  /* 老 WebView 不支持 flex gap：先做真实布局探测（必须在任何 return 之前），
     交给 theme-s12.css 的 margin 兜底。data-flex-gap 便于线上排查。 */
  try {
    var probe = document.createElement('div');
    probe.style.cssText = 'display:flex;flex-direction:column;gap:1px;position:absolute;left:-9999px;top:0;visibility:hidden';
    var gapA = document.createElement('div');
    var gapB = document.createElement('div');
    gapA.style.cssText = gapB.style.cssText = 'height:0;width:0';
    probe.appendChild(gapA);
    probe.appendChild(gapB);
    document.body.appendChild(probe);
    var flexGap = probe.scrollHeight >= 1;
    probe.remove();
    document.documentElement.setAttribute('data-flex-gap', flexGap ? '1' : '0');
    if (!flexGap) document.documentElement.classList.add('no-flex-gap');
  } catch (e) {}

  var q = '';
  try {
    q = (new URLSearchParams(location.search).get('theme') || '').toLowerCase();
  } catch (e) {
    /* Chrome <49 没有 URLSearchParams：退化为解析 ?theme= */
    var m = location.search.match(/[?&]theme=([^&]*)/);
    q = m ? m[1].toLowerCase() : '';
  }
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
  function setChristmasClassic() {
    b.classList.add('christmas-theme');
    b.dataset.siteTheme = 'christmas-classic';
  }

  if (q === 's12') {
    setScheme();
    return;
  }
  if (!q) {
    if (publishedChristmas && publishedS12) { setChristmas(); return; }
    if (publishedChristmas) { setChristmasClassic(); return; }
    if (publishedS12) { setScheme(); return; }
  }
  if (q === '1' || q === 'christmas') {
    setChristmas();
    return;
  }
  if (q === '2' || q === 'classic' || q === 'christmas-classic') {
    setChristmasClassic();
    return;
  }
  if (q === '0' || q === 'default' || q === 'off') {
    b.dataset.siteTheme = 'default';
    return;
  }
  /* 未知参数：保持无主题类，交给页面脚本回退 */
})();
