#!/usr/bin/env python3
"""Browser invariants that static JSON checks cannot catch.

Usage: python3 tests/ui_check.py http://127.0.0.1:8080/
Requires playwright (pip install playwright && playwright install chromium).
"""
from __future__ import annotations

import sys
from playwright.sync_api import sync_playwright

BASE = (sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8080/").rstrip("/") + "/"
errors: list[str] = []


def norm(s: str) -> str:
    return " ".join((s or "").split())


def fail(msg: str) -> None:
    errors.append(msg)


def wait_app(page, score: bool = False, timeout: int = 20000) -> None:
    """Wait for songs.json/render instead of a fixed sleep."""
    page.wait_for_selector("#categoriesContainer .category-card", state="attached", timeout=timeout)
    if score:
        wait_score_ready(page, timeout)
    else:
        page.wait_for_timeout(100)


def wait_score_ready(page, timeout: int = 20000) -> None:
    page.wait_for_function(
        "() => window.VP2UI && VP2UI.state && VP2UI.state.ready",
        timeout=timeout,
    )
    # The parent flag flips on postMessage; also require the player document itself
    # to have reached its ready state so layout checks never run against about:blank.
    page.wait_for_function(
        """() => {
          const f = document.getElementById('v2Frame');
          try {
            return !!(f && f.contentWindow && f.contentWindow.document &&
              f.contentWindow.document.body &&
              f.contentWindow.document.body.classList.contains('ready'));
          } catch (e) { return false; }
        }""",
        timeout=timeout,
    )
    # Let web fonts finish: the player re-renders once document.fonts is ready.
    try:
        page.evaluate("""() => {
          const f = document.getElementById('v2Frame');
          const w = f && f.contentWindow;
          return (w && w.document && w.document.fonts && w.document.fonts.ready)
            ? w.document.fonts.ready.then(() => true)
            : true;
        }""")
    except Exception:
        pass
    # Wait for the player's resize/font reflow to settle (two stable animation frames).
    try:
        page.evaluate("""() => new Promise(resolve => {
          const d = document.getElementById('v2Frame').contentWindow.document;
          const el = d.getElementById('score');
          if (!el) return resolve(false);
          let last = '', stable = 0, frames = 0;
          const tick = () => {
            const sig = el.clientWidth + 'x' + el.clientHeight + '|' + d.querySelectorAll('.line').length;
            if (sig === last) stable++; else { stable = 0; last = sig; }
            if (stable >= 2 || ++frames >= 40) resolve(true);
            else d.defaultView.requestAnimationFrame(tick);
          };
          tick();
        })""")
    except Exception:
        pass
    page.wait_for_timeout(100)


def wait_score_reload(page, timeout: int = 20000) -> None:
    """VP2UI.enter() sets ready=false, but a cached score can finish before the
    first poll. Missing the transient false is fine: if ready is true after that,
    the reloaded player has already signalled ready."""
    try:
        page.wait_for_function(
            "() => window.VP2UI && VP2UI.state && VP2UI.state.ready === false",
            timeout=1000,
        )
    except Exception:
        pass
    wait_score_ready(page, timeout)


def css_value(page, locator, expr: str, tries: int = 20) -> str:
    """Computed style can briefly come back empty while the player frame swaps
    documents; re-resolve the locator until it yields a real value."""
    value = ""
    for _ in range(tries):
        value = locator.evaluate(expr)
        if value:
            return value
        page.wait_for_timeout(50)
    return value


def touch_swipe(page, x: float, y0: float, y1: float, steps: int = 12) -> None:
    """Real touch swipe via CDP (native scrolling in Chromium)."""
    cdp = page.context.new_cdp_session(page)
    cdp.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": x, "y": y0}]})
    for i in range(1, steps + 1):
        cdp.send("Input.dispatchTouchEvent", {
            "type": "touchMove",
            "touchPoints": [{"x": x, "y": y0 + (y1 - y0) * i / steps}],
        })
        page.wait_for_timeout(8)
    cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
    page.wait_for_timeout(450)
    cdp.detach()


def open_score(browser, path: str, width: int = 1280):
    ctx = browser.new_context(viewport={"width": width, "height": 900}, service_workers="block")
    page = ctx.new_page()
    errs: list[str] = []
    page.on("pageerror", lambda e: errs.append("pageerror: " + str(e)))
    # Local SPA fallback may produce preload 404s for /cl/assets before <base> applies;
    # real JS errors still surface via pageerror. Ignore resource 404 noise here.
    page.on("console", lambda m: errs.append("console: " + m.text + " @ " + ((m.location or {}).get("url") or "?")) if (m.type == "error" and "Failed to load resource" not in m.text) else None)
    page.goto(BASE + path, wait_until="load", timeout=60000)
    page.wait_for_selector("#categoriesContainer .category-card", state="attached", timeout=20000)
    page.wait_for_function(
        "() => getComputedStyle(document.getElementById('viewer-view')).display === 'flex'",
        timeout=20000,
    )
    if page.evaluate("() => window.VP2UI && VP2UI.isActive()"):
        wait_score_ready(page)
    else:
        page.wait_for_function(
            "() => { const i = document.getElementById('sheet-image'); return !!(i && i.complete && i.naturalWidth > 0); }",
            timeout=20000,
        )
        page.wait_for_timeout(100)
    frame = page.frame_locator("#v2Frame")
    return ctx, page, frame, errs


def dismiss_version_modal(page) -> None:
    if page.locator("#version-modal").is_visible():
        page.locator("#modalVersionBtnList .primary-version-btn").click()
        page.wait_for_timeout(250)


def no_horizontal_overflow(page) -> int:
    return page.evaluate("() => document.documentElement.scrollWidth - document.documentElement.clientWidth")


def _parse_rgb(s: str):
    import re
    m = re.search(r"rgba?\((\d+),\s*(\d+),\s*(\d+)", s or "")
    return tuple(int(x) for x in m.groups()) if m else None


def _rel_lum(rgb) -> float:
    def ch(v):
        v = v / 255.0
        return v / 12.92 if v <= 0.03928 else ((v + 0.055) / 1.055) ** 2.4
    return 0.2126 * ch(rgb[0]) + 0.7152 * ch(rgb[1]) + 0.0722 * ch(rgb[2])


def _contrast(fg, bg) -> float:
    a, b = _rel_lum(fg), _rel_lum(bg)
    hi, lo = max(a, b), min(a, b)
    return (hi + 0.05) / (lo + 0.05)


def theme_checks(browser) -> None:
    """默认/圣诞主题，以及已删除主题链接回落默认。"""
    # 默认主题
    ctx = browser.new_context(viewport={"width": 1280, "height": 900}, service_workers="block")
    page = ctx.new_page()
    page.goto(BASE + "?theme=0", wait_until="load", timeout=60000)
    wait_app(page)
    dismiss_version_modal(page)
    loading_cover = page.evaluate("""() => {
        const b = document.getElementById('historyButton');
        const o = document.getElementById('loadingOverlay');
        const i = document.getElementById('loadingIndicator');
        const oldO = o.style.display, oldI = i.style.display;
        o.style.display = 'block';
        i.style.display = 'block';
        const r = b.getBoundingClientRect();
        const el = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        const out = {
            id: el && el.id,
            overlayZ: getComputedStyle(o).zIndex,
            buttonZ: getComputedStyle(b).zIndex,
        };
        o.style.display = oldO;
        i.style.display = oldI;
        return out;
    }""")
    if loading_cover["id"] != "loadingOverlay":
        fail(f"loading overlay must cover the fixed history button: {loading_cover}")
    lang_mid = page.evaluate("""() => {
        document.getElementById('languageButton').click();
        return {switching: document.body.classList.contains('lang-switching')};
    }""")
    if not lang_mid["switching"]:
        fail("language switch must fade the main view before swapping text")
    page.wait_for_function("() => !document.body.classList.contains('lang-switching')", timeout=3000)
    lang_en = page.evaluate("() => ({title: document.querySelector('.main-title').textContent.trim()})")
    if lang_en["title"] != "Vita Plan":
        fail(f"language switch to English failed: {lang_en}")
    lang_back = page.evaluate("""() => {
        document.getElementById('languageButton').click();
        return {switching: document.body.classList.contains('lang-switching')};
    }""")
    if not lang_back["switching"]:
        fail("language switch back must also fade")
    page.wait_for_function("() => !document.body.classList.contains('lang-switching')", timeout=3000)
    lang_zh = page.evaluate("() => ({title: document.querySelector('.main-title').textContent.trim()})")
    if lang_zh["title"] != "复活计划乐队":
        fail(f"language switch back to Chinese failed: {lang_zh}")
    if page.evaluate("() => document.body.dataset.siteTheme") != "default":
        fail("default: data-site-theme not applied")
    if page.evaluate("() => document.body.className.trim() != ''"):
        fail(f"default: theme class leaked: {page.evaluate('document.body.className')}")
    if page.evaluate("() => getComputedStyle(document.body).backgroundImage") != "none":
        fail("default: theme background leaked")
    if page.evaluate("() => getComputedStyle(document.body).backgroundColor") != "rgb(245, 241, 232)":
        fail("default: body background is not the original paper color")
    ctx.close()

    # 旧主题/旧方案链接不再保留，直接回落默认
    for q in ("?theme=magazine", "?theme=warm", "?theme=serene", "?theme=editorial",
              "?theme=amber", "?theme=qinglan", "?theme=3", "?theme=s1", "?theme=s20"):
        ctx = browser.new_context(viewport={"width": 1280, "height": 900}, service_workers="block")
        page = ctx.new_page()
        page.goto(BASE + q, wait_until="load", timeout=60000)
        wait_app(page)
        dismiss_version_modal(page)
        got = page.evaluate("() => ({theme: document.body.dataset.siteTheme, cls: document.body.className.trim()})")
        if got["theme"] != "default" or got["cls"]:
            fail(f"legacy theme {q} must fall back to default: {got}")
        ctx.close()

    # 圣诞主题
    ctx = browser.new_context(viewport={"width": 1280, "height": 900}, service_workers="block")
    page = ctx.new_page()
    page.goto(BASE + "?theme=1", wait_until="load", timeout=60000)
    wait_app(page)
    dismiss_version_modal(page)
    if page.evaluate("() => document.body.dataset.siteTheme") != "christmas":
        fail("christmas: data-site-theme not applied")
    cls = page.evaluate("() => document.body.className")
    if "scheme-theme" not in cls or "scheme-s12" not in cls or "christmas-theme" not in cls:
        fail(f"christmas: must be based on s12 (scheme-theme + scheme-s12 + christmas-theme): {cls!r}")
    card = page.evaluate(
        """() => {
            const c = document.querySelector('#categoriesContainer .category-card');
            if (!c) return null;
            return {radius: getComputedStyle(c).borderRadius,
                    title: getComputedStyle(document.querySelector('.main-title')).color};
        }"""
    )
    if not card or "999px" not in card["radius"]:
        fail(f"christmas: must use s12 pill cards: {card}")
    if not card or "168, 50, 50" not in card["title"]:
        fail(f"christmas: main title should be Christmas red on s12 base: {card}")
    reds = page.evaluate(
        """() => {
            const card = document.querySelector('#categoriesContainer .category-card');
            const p = card ? card.querySelector('p') : null;
            return {
                weekly: getComputedStyle(document.getElementById('weeklyButton')).backgroundImage,
                round: getComputedStyle(document.getElementById('historyButton')).backgroundColor,
                favorite: getComputedStyle(document.getElementById('favoriteButton')).backgroundColor,
                count: p ? getComputedStyle(p).color : '',
            };
        }"""
    )
    if "168, 50, 50" not in reds["weekly"] or "47, 90, 66" in reds["weekly"]:
        fail(f"christmas: weekly card must stay red-primary: {reds}")
    if reds["round"] != "rgb(47, 90, 66)":
        fail(f"christmas: 中/En and history buttons must be pine green: {reds}")
    if reds["favorite"] != "rgba(0, 0, 0, 0.5)":
        fail(f"christmas: viewer favorite button must keep its neutral dark style: {reds}")
    if reds["count"] != "rgb(47, 90, 66)":
        fail(f"christmas: card counts must use pine green as the secondary accent: {reds}")
    surface = page.evaluate(
        """() => {
            const body = getComputedStyle(document.body);
            const c = document.querySelector('#categoriesContainer .category-card');
            return {bodyBg: body.backgroundColor, bodyImg: body.backgroundImage,
                    cardBg: getComputedStyle(c).backgroundImage,
                    cardBgColor: getComputedStyle(c).backgroundColor,
                    before: getComputedStyle(c, '::before').content};
        }"""
    )
    if surface["bodyBg"] != "rgb(247, 241, 228)" or surface["bodyImg"] != "none":
        fail(f"christmas: body must not fall back to the old dark-green base: {surface}")
    if surface["before"] not in ("none", "normal", '""'):
        fail(f"christmas: old card snowflake ::before must stay disabled: {surface}")
    if any("178, 34, 34" in (surface[k] or "") or "b22222" in (surface[k] or "")
           for k in ("cardBg", "cardBgColor")):
        fail(f"christmas: category card must not use the old red: {surface}")
    page.click('#historyButton')
    page.wait_for_timeout(300)
    panel = page.evaluate(
        """() => {
            const p = document.querySelector('#historyPanel');
            const t = document.querySelector('.history-panel-title');
            const s = getComputedStyle(p);
            return {bg: s.backgroundImage, bgc: s.backgroundColor,
                    title: t ? getComputedStyle(t).color : ''};
        }"""
    )
    if "26, 71, 42" in panel["bg"] or "26, 71, 42" in panel["bgc"]:
        fail(f"christmas: history panel must not use the old dark-green base: {panel}")
    if panel["title"] != "rgb(168, 50, 50)":
        fail(f"christmas: history panel title should be Christmas red: {panel}")
    page.click('#historyPanelClose')
    page.wait_for_timeout(300)
    if page.locator(".snowflake-container").count() != 1:
        fail("christmas: snowflake container missing")
    if page.locator(".christmas-decoration").count() < 4:
        fail("christmas: decorations missing")
    corners = page.evaluate("""() => [...document.querySelectorAll('.christmas-decoration')].map(d => {
        const svg = d.querySelector('svg');
        const r = svg && svg.getBoundingClientRect();
        return {cls: d.className, svg: !!svg, w: r ? r.width : 0, h: r ? r.height : 0,
                shapes: svg ? svg.querySelectorAll('path,ellipse,circle,rect').length : 0,
                text: (d.textContent || '').trim()};
    })""")
    if len(corners) != 4 or any(
            not c["svg"] or c["w"] < 10 or c["h"] < 10 or c["shapes"] < 4 or c["text"]
            for c in corners):
        fail(f"christmas: all four corner decorations must be inline SVG without emoji text: {corners}")
    trees = page.evaluate("""() => ['.christmas-tree-left', '.christmas-tree-right'].map(sel => {
        const el = document.querySelector('.main-title ' + sel);
        const svg = el && el.querySelector('svg');
        const r = svg && svg.getBoundingClientRect();
        return {sel: sel, svg: !!svg, w: r ? r.width : 0, h: r ? r.height : 0,
                shapes: svg ? svg.querySelectorAll('path,circle,rect').length : 0};
    })""")
    if any(not t["svg"] or t["w"] < 10 or t["h"] < 10 or t["shapes"] < 3 for t in trees):
        fail(f"christmas: both title trees must be inline SVG: {trees}")
    if page.locator(".main-title .christmas-tree-left").count() != 1:
        fail("christmas: title trees missing")
    page.evaluate("() => initTheme()")
    page.wait_for_timeout(200)
    if page.locator(".christmas-decoration").count() != 4 or page.locator(".snowflake-container").count() != 1:
        fail("christmas: repeated initTheme must not duplicate decorations")
    ctx.close()

    # 窄屏：四角 emoji 仍需可见，缩小贴边且不压标题/固定圆钮
    def check_narrow(theme_q, width, height, label):
        mobile = width < 600
        ctx = browser.new_context(viewport={"width": width, "height": height}, is_mobile=mobile,
                                  has_touch=mobile, service_workers="block")
        page = ctx.new_page()
        page.goto(BASE + theme_q, wait_until="load", timeout=60000)
        wait_app(page)
        dismiss_version_modal(page)
        narrow = page.evaluate(
            """() => {
                const rect = (el) => { const r = el.getBoundingClientRect();
                    return {l: r.left, t: r.top, r: r.right, b: r.bottom}; };
                const hit = (a, b) => !(a.r <= b.l || b.r <= a.l || a.b <= b.t || b.b <= a.t);
                const decos = [...document.querySelectorAll('.christmas-decoration')];
                const title = document.querySelector('.main-title');
                const range = document.createRange(); range.selectNodeContents(title);
                const titleRect = rect(range);
                const lang = rect(document.getElementById('languageButton'));
                const hist = rect(document.getElementById('historyButton'));
                const buttonBottom = Math.max(lang.b, hist.b);
                const topClear = decos
                    .filter((d) => /deco-top/.test(d.className))
                    .every((d) => parseFloat(getComputedStyle(d).top || '0') >= buttonBottom + 12);
                return {n: decos.length,
                        shown: decos.every((d) => getComputedStyle(d).display !== 'none'),
                        inside: decos.every((d) => { const r = d.getBoundingClientRect();
                            return r.left >= -1 && r.top >= -1 &&
                                   r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1; }),
                        overlapTitle: decos.some((d) => hit(rect(d), titleRect)),
                        overlapFixed: decos.some((d) => hit(rect(d), lang) || hit(rect(d), hist)),
                        topClear: topClear,
                        overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
                        cls: document.body.className};
            }"""
        )
        if narrow["n"] != 4 or not narrow["shown"] or not narrow["inside"]:
            fail(f"christmas {label}: all four corner emoji must stay visible in viewport: {narrow}")
        if narrow["overlapTitle"] or narrow["overlapFixed"]:
            fail(f"christmas {label}: corner emoji must not cover title or fixed round buttons: {narrow}")
        if not narrow["topClear"]:
            fail(f"christmas {label}: top emoji must clear the float peak above the round buttons: {narrow}")
        if narrow["overflow"]:
            fail(f"christmas {label}: decorations must not add horizontal overflow: {narrow}")
        ctx.close()

    for theme_q, width, height, label in (
            ("?theme=1", 390, 844, "new 390px"),
            ("?theme=1", 320, 568, "new 320px"),
            ("?theme=2", 390, 844, "classic 390px"),
            ("?theme=2", 320, 568, "classic 320px"),
            ("?theme=1", 1024, 900, "new 1024px"),
            ("?theme=2", 1024, 900, "classic 1024px"),
            ("?theme=1", 1200, 900, "new 1200px"),
            ("?theme=2", 1200, 900, "classic 1200px")):
        check_narrow(theme_q, width, height, label)

    # 老 WebView 无 flex gap：no-flex-gap 兜底必须产生间距（用 gap:0 模拟旧内核）
    ctx = browser.new_context(viewport={"width": 1024, "height": 900}, service_workers="block")
    page = ctx.new_page()
    page.goto(BASE + "?theme=1", wait_until="load", timeout=60000)
    wait_app(page)
    if page.evaluate("document.documentElement.classList.contains('no-flex-gap')"):
        fail("modern browser must not get the no-flex-gap fallback")
    if page.evaluate("document.documentElement.getAttribute('data-flex-gap')") != "1":
        fail("boot-theme must expose data-flex-gap=1 probe result on modern browsers")
    page.evaluate("document.documentElement.classList.add('no-flex-gap')")
    page.add_style_tag(content=".categories-list,#modalVersionBtnList,.songs-list{gap:0 !important;row-gap:0 !important;}")
    page.wait_for_timeout(150)
    modal_gaps = page.evaluate(
        """() => {
            const els = [...document.querySelectorAll('#modalVersionBtnList .modal-version-btn')];
            return els.slice(1, 4).map((e, i) => {
                const prev = els[i].getBoundingClientRect(), cur = e.getBoundingClientRect();
                return +(cur.top - prev.bottom).toFixed(1);
            });
        }"""
    )
    cat_gaps = page.evaluate(
        """() => {
            const els = [...document.querySelectorAll('#categoriesContainer .category-card')];
            return els.slice(1, 4).map((e, i) => {
                const prev = els[i].getBoundingClientRect(), cur = e.getBoundingClientRect();
                return +(cur.top - prev.bottom).toFixed(1);
            });
        }"""
    )
    if any(g < 13 for g in modal_gaps):
        fail(f"no-flex-gap: version modal buttons must keep ~14px spacing: {modal_gaps}")
    if any(g < 9 for g in cat_gaps):
        fail(f"no-flex-gap: category cards must keep ~10px spacing: {cat_gaps}")
    dismiss_version_modal(page)
    page.locator('#categoriesContainer .category-card', has_text='垂怜曲').first.click()
    page.wait_for_timeout(500)
    song_gaps = page.evaluate(
        """() => {
            const els = [...document.querySelectorAll('#songsContainer .song-item')];
            return els.slice(1, 3).map((e, i) => {
                const prev = els[i].getBoundingClientRect(), cur = e.getBoundingClientRect();
                return +(cur.top - prev.bottom).toFixed(1);
            });
        }"""
    )
    if any(g < 7 for g in song_gaps):
        fail(f"no-flex-gap: song items must keep ~8px spacing: {song_gaps}")
    ctx.close()

    # 查看器打开时装饰必须隐藏（窄屏 display:block 不能压过 hide 类），new/classic 都要恢复
    for theme_q, label in (("?theme=1", "new"), ("?theme=2", "classic")):
        ctx = browser.new_context(viewport={"width": 390, "height": 844}, is_mobile=True,
                                  has_touch=True, service_workers="block")
        page = ctx.new_page()
        page.goto(BASE + theme_q, wait_until="load", timeout=60000)
        wait_app(page)
        dismiss_version_modal(page)
        page.evaluate("hideChristmasDecorations()")
        page.wait_for_timeout(100)
        if not page.evaluate("() => [...document.querySelectorAll('.christmas-decoration')].every(d => getComputedStyle(d).display === 'none')"):
            fail(f"christmas {label}: hideChristmasDecorations must win over narrow-screen display:block")
        page.evaluate("showChristmasDecorations()")
        page.wait_for_timeout(100)
        if not page.evaluate("() => [...document.querySelectorAll('.christmas-decoration')].every(d => getComputedStyle(d).display !== 'none')"):
            fail(f"christmas {label}: showChristmasDecorations must restore corner emoji")
        ctx.close()

    # 浏览器后退回分类：装饰必须恢复（不能停留在查看器的 hidden 类）
    ctx = browser.new_context(viewport={"width": 390, "height": 844}, is_mobile=True,
                              has_touch=True, service_workers="block")
    page = ctx.new_page()
    page.goto(BASE + "?theme=1", wait_until="load", timeout=60000)
    wait_app(page)
    dismiss_version_modal(page)
    page.locator('#categoriesContainer .category-card', has_text='垂怜曲').first.click()
    page.wait_for_timeout(500)
    page.locator('#songsContainer .song-item').first.click()
    page.wait_for_timeout(900)
    page.go_back()
    page.wait_for_timeout(700)
    restored = page.evaluate(
        """() => ({
            cat: getComputedStyle(document.getElementById('category-view')).display,
            decos: [...document.querySelectorAll('.christmas-decoration')].map(d => getComputedStyle(d).display),
            hidden: document.body.classList.contains('christmas-decor-hidden'),
        })"""
    )
    if restored["cat"] != "block" or restored["hidden"] or not restored["decos"] or any(d == "none" for d in restored["decos"]):
        fail(f"christmas: browser back to category must restore decorations: {restored}")
    ctx.close()

    # 经典圣诞：旧版深绿底 + 红卡 + 金标题；与新圣诞互斥
    ctx = browser.new_context(viewport={"width": 1280, "height": 900}, service_workers="block")
    page = ctx.new_page()
    page.goto(BASE + "?theme=2", wait_until="load", timeout=60000)
    wait_app(page)
    dismiss_version_modal(page)
    classic = page.evaluate(
        """() => {
            const body = getComputedStyle(document.body);
            const title = getComputedStyle(document.querySelector('.main-title')).color;
            const card = document.querySelector('#categoriesContainer .category-card');
            const cs = card ? getComputedStyle(card) : null;
            return {cls: document.body.className, theme: document.body.dataset.siteTheme,
                    bg: body.backgroundImage, title: title,
                    radius: cs ? cs.borderRadius : '', cardBg: cs ? cs.backgroundImage : '',
                    deco: document.querySelectorAll('.christmas-decoration').length,
                    snow: document.querySelectorAll('.snowflake-container').length,
                    trees: document.querySelectorAll('.main-title .christmas-tree-left').length,
                    svgDecos: document.querySelectorAll('.christmas-decoration svg').length,
                    svgTrees: document.querySelectorAll('.main-title .christmas-tree-left svg, .main-title .christmas-tree-right svg').length,
                    cardBefore: getComputedStyle(document.querySelector('#categoriesContainer .category-card'), '::before').backgroundImage};
        }"""
    )
    if classic["svgDecos"] != 4 or classic["svgTrees"] != 2 or "snowflake.svg" not in classic["cardBefore"]:
        fail(f"classic christmas decorations must be font-independent SVG: {classic}")
    if "christmas-theme" not in classic["cls"] or "scheme-theme" in classic["cls"] or "scheme-s12" in classic["cls"]:
        fail(f"classic christmas must be the old standalone theme (no s12 base): {classic}")
    if classic["theme"] != "christmas-classic":
        fail(f"classic christmas: data-site-theme not applied: {classic}")
    if "26, 71, 42" not in classic["bg"]:
        fail(f"classic christmas: old dark-green background missing: {classic}")
    if classic["title"] != "rgb(255, 215, 0)":
        fail(f"classic christmas: gold title missing: {classic}")
    if "999px" in classic["radius"] or "178, 34, 34" not in classic["cardBg"]:
        fail(f"classic christmas: old red square cards missing: {classic}")
    if classic["deco"] < 4 or classic["snow"] != 1 or classic["trees"] != 1:
        fail(f"classic christmas decorations missing: {classic}")
    page.goto(BASE + "?theme=0", wait_until="load", timeout=60000)
    wait_app(page)
    dismiss_version_modal(page)
    off = page.evaluate("() => ({cls: document.body.className.trim(), theme: document.body.dataset.siteTheme, deco: document.querySelectorAll('.christmas-decoration').length})")
    if off["theme"] != "default" or "christmas-theme" in off["cls"] or off["deco"]:
        fail(f"classic christmas must be removable by ?theme=0: {off}")
    page.goto(BASE + "?theme=classic", wait_until="load", timeout=60000)
    wait_app(page)
    dismiss_version_modal(page)
    alias = page.evaluate("() => ({cls: document.body.className, theme: document.body.dataset.siteTheme})")
    if alias["theme"] != "christmas-classic" or "scheme-s12" in alias["cls"]:
        fail(f"?theme=classic alias must keep the classic christmas: {alias}")
    page.goto(BASE + "?theme=1", wait_until="load", timeout=60000)
    wait_app(page)
    dismiss_version_modal(page)
    new = page.evaluate("() => ({cls: document.body.className, theme: document.body.dataset.siteTheme})")
    if new["theme"] != "christmas" or "scheme-s12" not in new["cls"]:
        fail(f"?theme=1 must switch classic to the new s12 christmas: {new}")
    ctx.close()


def scheme_checks(browser) -> None:
    """s12：类名/CSS 加载、无新增文案、桌面/平板/手机无溢出、标题不被固定按钮遮挡。"""
    from pathlib import Path
    import re
    css_file = Path(__file__).resolve().parent.parent / "assets/css/theme-s12.css"
    css_text = css_file.read_text(encoding="utf-8")
    if re.search(r'\bcontent\s*:\s*["\'][^"\']+["\']', css_text):
        fail("theme-s12.css must not add new text through content:")
    for width, height, mobile in ((1440, 900, False), (1024, 768, False),
                                  (844, 390, True), (390, 844, True)):
        kw = {"viewport": {"width": width, "height": height}, "service_workers": "block"}
        if mobile:
            kw.update(is_mobile=True, has_touch=True)
        ctx = browser.new_context(**kw)
        page = ctx.new_page()
        errs: list[str] = []
        page.on("pageerror", lambda e: errs.append(str(e)))
        page.goto(BASE + "?theme=s12", wait_until="load", timeout=60000)
        wait_app(page)
        dismiss_version_modal(page)
        info = page.evaluate("""() => ({
            cls: document.body.className,
            theme: document.body.dataset.siteTheme,
            overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
            css: [...document.styleSheets].some(s => (s.href || '').includes('theme-s12.css')),
            cats: document.querySelectorAll('#categoriesContainer .category-card').length,
            versionAlign: getComputedStyle(document.getElementById('versionPreference')).justifyContent,
            container: getComputedStyle(document.getElementById('main-view')).maxWidth,
        })""")
        if "scheme-s12" not in info["cls"] or info["theme"] != "scheme":
            fail(f"s12 {width}px class/theme not applied: {info}")
        if not info["css"]:
            fail(f"s12 {width}px theme-s12.css not loaded: {info}")
        if info["overflow"] != 0:
            fail(f"s12 {width}px horizontal overflow {info['overflow']}")
        if info["cats"] < 10:
            fail(f"s12 {width}px category cards missing: {info}")
        if info["versionAlign"] != "center":
            fail(f"s12 {width}px preferred-version row must be centered: {info['versionAlign']}")
        expected_container = "880px" if width >= 769 else "none"
        if info["container"] != expected_container:
            fail(f"s12 {width}px container width {info['container']} != {expected_container}")
        title = page.evaluate("""() => {
            const h = document.querySelector('.main-title');
            const r = document.createRange();
            r.selectNodeContents(h);
            const t = r.getBoundingClientRect();
            const buttons = [...document.querySelectorAll('.language-button, .history-button')]
                .filter(e => getComputedStyle(e).display !== 'none' && e.getBoundingClientRect().width > 0)
                .map(e => e.getBoundingClientRect());
            const overlap = buttons.some(b =>
                !(t.right <= b.left || t.left >= b.right || t.bottom <= b.top || t.top >= b.bottom));
            return {x: t.x, y: t.y, w: t.width, h: t.height, overlap};
        }""")
        if title["overlap"]:
            fail(f"s12 {width}px fixed buttons overlap the main title: {title}")
        if width == 1440:
            page.fill("#searchInput", "主")
            page.wait_for_selector("#searchResults.show", timeout=8000)
            page.wait_for_timeout(300)
            chip = page.evaluate("""() => {
                const item = document.querySelector('#searchResultsList .song-item');
                const label = item && item.querySelector('.song-category');
                return {
                    radius: label ? getComputedStyle(label).borderRadius : '',
                    itemBg: item ? getComputedStyle(item).backgroundColor : '',
                };
            }""")
            if chip["radius"] != "999px" or chip["itemBg"] != "rgb(232, 223, 211)":
                fail(f"s12 song label/outer pill style mismatch: {chip}")
            page.fill("#searchInput", "")
            page.wait_for_timeout(250)
            shadows = page.evaluate("""() => ({
                weekly: getComputedStyle(document.getElementById('weeklyButton')).boxShadow,
                category: getComputedStyle(document.querySelector('#categoriesContainer .category-card:not(#weeklyButton)')).boxShadow,
            })""")
            if "none" in shadows["weekly"] or "none" in shadows["category"]:
                fail(f"s12 clickable cards need depth shadows: {shadows}")
            page.locator('#categoriesContainer .category-card:not(#weeklyButton)').first.hover()
            page.wait_for_timeout(220)
            hover_transform = page.evaluate("() => getComputedStyle(document.querySelector('#categoriesContainer .category-card:not(#weeklyButton)')).transform")
            if hover_transform == "none":
                fail("s12 category cards need a hover lift")
            page.locator('#weeklyButton').hover()
            page.wait_for_timeout(220)
            weekly_transform = page.evaluate("() => getComputedStyle(document.getElementById('weeklyButton')).transform")
            if weekly_transform == "none":
                fail("s12 weekly card needs a hover lift")
        if width in (1440, 390):
            page.evaluate(
                """() => {
                    const item = (id) => ({id: id, title: '垂怜曲', category: '垂怜曲', timestamp: Date.now()});
                    localStorage.setItem('fhj_recently_viewed',
                        JSON.stringify({items: [item('001'), item('002')], maxItems: 10}));
                    renderRecentlyViewed();
                }"""
            )
            page.click("#historyButton")
            page.wait_for_timeout(300)
            gap = page.evaluate(
                """() => {
                    const els = [...document.querySelectorAll('#historyPanel .songs-list .song-item')];
                    if (els.length < 2) return 'missing';
                    const a = els[0].getBoundingClientRect(), b = els[1].getBoundingClientRect();
                    return (b.top - a.bottom).toFixed(1);
                }"""
            )
            if gap == "missing" or abs(float(gap) - 8) > 0.6:
                fail(f"s12 {width}px history rows need an 8px visual gap: {gap}")
            hscroll = page.evaluate("""() => {
                const p = document.getElementById('historyPanel');
                const t = p.querySelector('.history-tab-container');
                const pr = p.getBoundingClientRect(), tr = t.getBoundingClientRect();
                p.scrollLeft = 80;
                const sl = p.scrollLeft;
                p.scrollLeft = 0;
                return {sw: p.scrollWidth, cw: p.clientWidth, sl: sl,
                        tabL: tr.left - pr.left, tabR: tr.right - pr.right};
            }""")
            if hscroll["sw"] > hscroll["cw"] + 1 or hscroll["sl"] != 0 or hscroll["tabL"] < -1 or hscroll["tabR"] > 1:
                fail(f"s12 {width}px history panel must not scroll/drag horizontally: {hscroll}")
            page.go_back()
            page.wait_for_timeout(400)
            closed = page.evaluate("() => ({show: document.getElementById('historyPanel').classList.contains('show'), cls: document.body.className})")
            if closed["show"] or "scheme-s12" not in closed["cls"]:
                fail(f"s12 {width}px browser back must close history panel and keep theme: {closed}")
            if width == 1440:
                page.locator('#categoriesContainer .category-card').first.click()
                page.wait_for_timeout(60)
                exiting = page.evaluate("""() => ({
                    body: document.body.classList.contains('s12-home-exiting'),
                    language: getComputedStyle(document.getElementById('languageButton')).display,
                    history: getComputedStyle(document.getElementById('historyButton')).display,
                    mainOpacity: getComputedStyle(document.getElementById('main-view')).opacity,
                })""")
                if not exiting["body"] or exiting["language"] != "flex" or exiting["history"] != "flex":
                    fail(f"s12 home exit must fade the whole view and keep buttons fading: {exiting}")
                page.wait_for_timeout(320)
                nav = page.evaluate("""() => ({
                    main: getComputedStyle(document.getElementById('main-view')).display,
                    category: getComputedStyle(document.getElementById('category-view')).display,
                    language: getComputedStyle(document.getElementById('languageButton')).display,
                    history: getComputedStyle(document.getElementById('historyButton')).display,
                })""")
                if nav["main"] != "none" or nav["category"] != "block" or nav["language"] != "none" or nav["history"] != "none":
                    fail(f"s12 category view should appear after the whole home exit: {nav}")
                page.click('#backButton')
                page.wait_for_timeout(60)
                entering = page.evaluate("() => document.body.classList.contains('s12-home-entering')")
                if not entering:
                    fail("s12 home return needs the whole-view enter animation")
                page.wait_for_timeout(500)
                page.locator('#weeklyButton').click()
                page.wait_for_timeout(60)
                exiting = page.evaluate("""() => ({
                    body: document.body.classList.contains('s12-home-exiting'),
                    language: getComputedStyle(document.getElementById('languageButton')).display,
                    history: getComputedStyle(document.getElementById('historyButton')).display,
                })""")
                if not exiting["body"] or exiting["language"] != "flex" or exiting["history"] != "flex":
                    fail(f"s12 weekly navigation must fade the whole home view: {exiting}")
                page.wait_for_timeout(320)
                weekly = page.evaluate("""() => ({
                    main: getComputedStyle(document.getElementById('main-view')).display,
                    weekly: getComputedStyle(document.getElementById('weekly-view')).display,
                })""")
                if weekly["main"] != "none" or weekly["weekly"] != "block":
                    fail(f"s12 weekly view should appear after the whole home exit: {weekly}")
                page.click('#backButtonWeekly')
                page.wait_for_timeout(400)
                page.evaluate("window.scrollTo(0, 300)")
                page.wait_for_timeout(80)
                page.evaluate("document.querySelectorAll('#categoriesContainer .category-card')[8].click()")
                page.wait_for_timeout(60)
                scrolled = page.evaluate("""() => ({
                    y: window.scrollY,
                    top: document.getElementById('main-view').getBoundingClientRect().top,
                })""")
                if scrolled["y"] != 300 or scrolled["top"] >= 0:
                    fail(f"s12 exit must not jump the still-visible home to the top: {scrolled}")
                page.wait_for_timeout(320)
                page.click('#backButton')
                page.wait_for_timeout(400)
        if errs:
            fail(f"s12 {width}px page errors: " + " | ".join(errs[:2]))
        ctx.close()


    # 后台发布 s12 后的静态 HTML：无 query 打开也必须保留 s12 类与 CSS
    from pathlib import Path
    index_path = Path(__file__).resolve().parent.parent / "index.html"
    base_html = index_path.read_text(encoding="utf-8")
    # 不论源码当前发布的是哪套主题，都构造“已发布 s12”的首页
    published_html = re.sub(r'<body[^>]*>', '<body class="scheme-theme scheme-s12">', base_html, count=1)
    if "theme-s12.css" not in published_html:
        published_html = published_html.replace(
            "</head>", '    <link rel="stylesheet" href="assets/css/theme-s12.css?v=20261208191000">\n</head>', 1)

    def serve_published(route):
        if route.request.url.split("?")[0].rstrip("/") == BASE.rstrip("/"):
            route.fulfill(status=200, content_type="text/html; charset=utf-8", body=published_html)
        else:
            route.continue_()

    ctx = browser.new_context(viewport={"width": 1280, "height": 900}, service_workers="block")
    page = ctx.new_page()
    published_errors: list[str] = []
    page.on("pageerror", lambda e: published_errors.append(str(e)))
    page.route("**/*", serve_published)
    page.goto(BASE, wait_until="load", timeout=60000)
    wait_app(page)
    dismiss_version_modal(page)
    got = page.evaluate("""() => ({
        cls: document.body.className,
        theme: document.body.dataset.siteTheme,
        css: [...document.styleSheets].some(s => (s.href || '').includes('theme-s12.css')),
    })""")
    if "scheme-s12" not in got["cls"] or got["theme"] != "scheme" or not got["css"]:
        fail(f"published s12 without query must keep its body class and CSS: {got}")
    page.goto(BASE + "?theme=0", wait_until="load", timeout=60000)
    wait_app(page)
    dismiss_version_modal(page)
    got = page.evaluate("() => ({cls: document.body.className.trim(), theme: document.body.dataset.siteTheme})")
    if got["theme"] != "default" or "scheme-s12" in got["cls"]:
        fail(f"published s12 must be removable by ?theme=0: {got}")
    page.goto(BASE + "?theme=1", wait_until="load", timeout=60000)
    wait_app(page)
    dismiss_version_modal(page)
    got = page.evaluate("() => ({cls: document.body.className, theme: document.body.dataset.siteTheme})")
    if got["theme"] != "christmas" or "scheme-s12" not in got["cls"]:
        fail(f"published s12 must switch to christmas on s12 base via ?theme=1: {got}")
    if published_errors:
        fail("published s12 page errors: " + " | ".join(published_errors[:3]))
    ctx.close()

    # 后台发布经典圣诞：body 只有 christmas-theme（旧深绿红卡），无 query 也保持
    published_classic_html = re.sub(
        r'<body[^>]*>', '<body class="christmas-theme">', base_html, count=1)

    def serve_published_classic(route):
        if route.request.url.split("?")[0].rstrip("/") == BASE.rstrip("/"):
            route.fulfill(status=200, content_type="text/html; charset=utf-8",
                          body=published_classic_html)
        else:
            route.continue_()

    ctx = browser.new_context(viewport={"width": 1280, "height": 900}, service_workers="block")
    page = ctx.new_page()
    classic_errors: list[str] = []
    page.on("pageerror", lambda e: classic_errors.append(str(e)))
    page.route("**/*", serve_published_classic)
    page.goto(BASE, wait_until="load", timeout=60000)
    wait_app(page)
    dismiss_version_modal(page)
    got = page.evaluate(
        """() => {
            const card = document.querySelector('#categoriesContainer .category-card');
            return {cls: document.body.className, theme: document.body.dataset.siteTheme,
                    bg: getComputedStyle(document.body).backgroundImage,
                    title: getComputedStyle(document.querySelector('.main-title')).color,
                    radius: card ? getComputedStyle(card).borderRadius : '',
                    deco: document.querySelectorAll('.christmas-decoration').length,
                    snow: document.querySelectorAll('.snowflake-container').length};
        }"""
    )
    if got["theme"] != "christmas-classic" or "scheme-s12" in got["cls"]:
        fail(f"published classic christmas must stay classic without query: {got}")
    if "26, 71, 42" not in got["bg"] or got["title"] != "rgb(255, 215, 0)":
        fail(f"published classic christmas must keep old dark-green/gold look: {got}")
    if "999px" in got["radius"]:
        fail(f"published classic christmas must not use s12 pills: {got}")
    if got["deco"] < 4 or got["snow"] != 1:
        fail(f"published classic christmas decorations missing: {got}")
    page.goto(BASE + "?theme=1", wait_until="load", timeout=60000)
    wait_app(page)
    dismiss_version_modal(page)
    upgraded = page.evaluate("() => ({cls: document.body.className, theme: document.body.dataset.siteTheme})")
    if upgraded["theme"] != "christmas" or "scheme-s12" not in upgraded["cls"]:
        fail(f"published classic + ?theme=1 must preview the new christmas: {upgraded}")
    page.goto(BASE + "?theme=s12", wait_until="load", timeout=60000)
    wait_app(page)
    dismiss_version_modal(page)
    back = page.evaluate("() => ({cls: document.body.className, theme: document.body.dataset.siteTheme})")
    if back["theme"] != "scheme" or "christmas-theme" in back["cls"]:
        fail(f"published classic + ?theme=s12 must preview pure s12: {back}")
    if classic_errors:
        fail("published classic christmas page errors: " + " | ".join(classic_errors[:3]))
    ctx.close()

    # 后台发布圣诞后的静态 HTML：body 同时带 scheme-theme scheme-s12 christmas-theme
    published_christmas_html = re.sub(
        r'<body[^>]*>', '<body class="scheme-theme scheme-s12 christmas-theme">', base_html, count=1)

    def serve_published_christmas(route):
        if route.request.url.split("?")[0].rstrip("/") == BASE.rstrip("/"):
            route.fulfill(status=200, content_type="text/html; charset=utf-8",
                          body=published_christmas_html)
        else:
            route.continue_()

    ctx = browser.new_context(viewport={"width": 1280, "height": 900}, service_workers="block")
    page = ctx.new_page()
    christmas_errors: list[str] = []
    page.on("pageerror", lambda e: christmas_errors.append(str(e)))
    page.route("**/*", serve_published_christmas)
    page.goto(BASE, wait_until="load", timeout=60000)
    wait_app(page)
    dismiss_version_modal(page)
    page.wait_for_timeout(150)
    got = page.evaluate(
        """() => {
            const body = document.body;
            const card = document.querySelector('#categoriesContainer .category-card');
            return {cls: body.className, theme: body.dataset.siteTheme,
                    radius: card ? getComputedStyle(card).borderRadius : '',
                    deco: document.querySelectorAll('.christmas-decoration').length,
                    snow: document.querySelectorAll('.snowflake-container').length,
                    trees: document.querySelectorAll('.main-title .christmas-tree-left').length};
        }"""
    )
    if got["theme"] != "christmas" or "scheme-s12" not in got["cls"] or "christmas-theme" not in got["cls"]:
        fail(f"published christmas must be s12-based and keep its body classes: {got}")
    if "999px" not in got["radius"]:
        fail(f"published christmas must use s12 pill cards: {got}")
    if got["deco"] < 4 or got["snow"] != 1 or got["trees"] != 1:
        fail(f"published christmas decorations missing: {got}")
    # 切回纯圆笺必须移除圣诞类与装饰
    page.goto(BASE + "?theme=s12", wait_until="load", timeout=60000)
    wait_app(page)
    dismiss_version_modal(page)
    page.wait_for_timeout(150)
    got = page.evaluate(
        """() => ({cls: document.body.className, theme: document.body.dataset.siteTheme,
                    deco: document.querySelectorAll('.christmas-decoration').length,
                    snow: document.querySelectorAll('.snowflake-container').length})"""
    )
    if got["theme"] != "scheme" or "scheme-s12" not in got["cls"] or "christmas-theme" in got["cls"]:
        fail(f"published christmas must switch back to plain s12: {got}")
    if got["deco"] != 0 or got["snow"] != 0:
        fail(f"published christmas decorations must be removed on s12: {got}")
    if christmas_errors:
        fail("published christmas page errors: " + " | ".join(christmas_errors[:3]))
    ctx.close()

    # 历史面板：点歌后上一首/下一首列表、关闭按钮、外部点击、返回收起
    ctx = browser.new_context(viewport={"width": 1280, "height": 900}, service_workers="block")
    page = ctx.new_page()
    page.goto(BASE + "?theme=s12", wait_until="load", timeout=60000)
    wait_app(page)
    dismiss_version_modal(page)
    page.locator('#categoriesContainer .category-card').first.click()
    page.wait_for_timeout(400)
    for i in range(2):
        page.locator('#songsContainer .song-item').nth(i).click()
        page.wait_for_timeout(700)
        page.click('#close-viewer')
        page.wait_for_timeout(350)
    page.goto(BASE + "?theme=s12", wait_until="load", timeout=60000)
    wait_app(page)
    dismiss_version_modal(page)
    page.click('#historyButton')
    page.wait_for_timeout(300)
    page.locator('#recentlyViewedList .song-item').first.click()
    page.wait_for_timeout(800)
    state = page.evaluate("""() => ({
        list: currentState.currentSongList.length,
        prev: document.getElementById('prev-song').classList.contains('disabled'),
        next: document.getElementById('next-song').classList.contains('disabled'),
        panel: document.getElementById('historyPanel').classList.contains('show'),
        viewer: getComputedStyle(document.getElementById('viewer-view')).display,
    })""")
    if state["list"] < 2 or not state["prev"] or state["next"]:
        fail(f"history song click must build the history navigation list: {state}")
    if state["panel"] or state["viewer"] != "flex":
        fail(f"history song click must close panel and open viewer: {state}")
    page.go_back()
    page.wait_for_timeout(700)
    back = page.evaluate("""() => ({
        panel: document.getElementById('historyPanel').classList.contains('show'),
        viewer: getComputedStyle(document.getElementById('viewer-view')).display,
        cls: document.body.className,
        main: getComputedStyle(document.getElementById('main-view')).display,
    })""")
    if back["panel"] or back["viewer"] != "none" or "scheme-s12" not in back["cls"]:
        fail(f"history song back must return home without panel/viewer: {back}")
    page.click('#historyButton')
    page.wait_for_timeout(250)
    page.click('#historyPanelClose')
    page.wait_for_timeout(350)
    if page.evaluate("() => document.getElementById('historyPanel').classList.contains('show')"):
        fail("history close button must close the panel")
    page.click('#historyButton')
    page.wait_for_timeout(250)
    page.locator('.main-title').click()
    page.wait_for_timeout(350)
    if page.evaluate("() => document.getElementById('historyPanel').classList.contains('show')"):
        fail("clicking outside must close the history panel")
    ctx.close()


def s12_surface_checks(browser) -> None:
    """s12: version modal and list rows use the same paper-card depth."""
    def card_style(page, selector):
        return page.evaluate("""(sel) => {
            const el = document.querySelector(sel);
            if (!el) return null;
            const s = getComputedStyle(el);
            return {
                shadow: s.boxShadow,
                border: s.borderTopWidth,
                radius: s.borderRadius,
                bg: s.backgroundImage,
            };
        }""", selector)

    def require_card(page, selector, label):
        got = card_style(page, selector)
        if not got:
            fail(f"s12 card check: {label} item missing ({selector})")
            return
        edge_ok = got["border"] == "1px" or ("inset" in got["shadow"] and "rgb(212, 200, 184)" in got["shadow"])
        if got["shadow"] == "none" or not edge_ok or got["bg"] == "none":
            fail(f"s12 card check: {label} still flat: {got}")

    ctx = browser.new_context(viewport={"width": 1440, "height": 900}, service_workers="block")
    page = ctx.new_page()
    errs: list[str] = []
    page.on("pageerror", lambda e: errs.append(str(e)))
    page.goto(BASE + "?theme=s12", wait_until="load", timeout=60000)
    wait_app(page)

    modal = page.evaluate("""() => {
        const card = document.querySelector('#version-modal .version-modal-card');
        const primary = document.querySelector('#modalVersionBtnList .primary-version-btn');
        if (!card || !primary) return null;
        const c = getComputedStyle(card);
        const p = getComputedStyle(primary);
        const r = card.getBoundingClientRect();
        return {
            display: getComputedStyle(document.getElementById('version-modal')).display,
            radius: c.borderRadius,
            shadow: c.boxShadow,
            border: c.borderTopWidth,
            left: r.left,
            right: r.right,
            width: innerWidth,
            primaryRadius: p.borderRadius,
            primaryShadow: p.boxShadow,
        };
    }""")
    if not modal:
        fail("s12 modal: paper card markup missing")
    else:
        if modal["display"] != "flex":
            fail(f"s12 modal: should be visible on home: {modal['display']}")
        if modal["radius"] != "32px" or modal["border"] != "1px" or modal["shadow"] == "none":
            fail(f"s12 modal: paper-card depth missing: {modal}")
        if modal["primaryRadius"] != "999px" or modal["primaryShadow"] == "none":
            fail(f"s12 modal: primary version button must be a raised pill: {modal}")
        if modal["left"] < 0 or modal["right"] > modal["width"]:
            fail(f"s12 modal: card overflows the viewport: {modal}")
    dismiss_version_modal(page)

    page.locator('#categoriesContainer .category-card:not(#weeklyButton)').first.click()
    page.wait_for_timeout(700)
    require_card(page, '#songsContainer .song-item', 'category song')
    page.click('#backButton')
    page.wait_for_timeout(700)

    page.click('#weeklyButton')
    page.wait_for_timeout(700)
    require_card(page, '#weekly-view .song-item', 'weekly song')
    page.click('#backButtonWeekly')
    page.wait_for_timeout(700)

    page.evaluate("""() => {
        const item = {id: '001', title: '垂怜曲', category: '垂怜曲', timestamp: Date.now()};
        localStorage.setItem('fhj_recently_viewed', JSON.stringify({items: [item], maxItems: 10}));
        localStorage.setItem('fhj_favorites', JSON.stringify({items: [item]}));
        renderRecentlyViewed();
        renderFavorites();
    }""")
    page.click('#historyButton')
    page.wait_for_timeout(300)
    require_card(page, '#languageButton', 'language button')
    require_card(page, '#historyButton', 'history button')
    require_card(page, '#historyPanelClose', 'history close')
    page.mouse.move(700, 700)
    page.wait_for_timeout(250)
    control_tones = page.evaluate("""() => {
        const c = (sel) => getComputedStyle(document.querySelector(sel));
        const back = c('#backButton');
        const title = c('.main-title');
        const historySvgStroke = c('#historyButton svg').stroke;
        return ['#languageButton', '#historyButton', '#historyPanelClose'].map((sel) => {
            const s = c(sel);
            return {
                sel,
                color: s.color,
                bg: s.backgroundImage,
                bgColor: s.backgroundColor,
                borderColor: s.borderTopColor,
                borderWidth: s.borderTopWidth,
                shadow: s.boxShadow,
                backColor: back.color,
                backBg: back.backgroundImage,
                backBgColor: back.backgroundColor,
                backBorder: back.borderTopColor,
                titleColor: title.color,
                historySvgStroke,
            };
        });
    }""")
    if control_tones[0]["titleColor"] != "rgb(140, 106, 77)":
        fail(f"s12 main title color changed unexpectedly: {control_tones[0]['titleColor']}")
    if control_tones[0]["historySvgStroke"] != control_tones[0]["titleColor"]:
        fail(f"s12 history svg icon must follow the main title color: {control_tones[0]}")
    for tone in control_tones:
        if tone["color"] != tone["titleColor"]:
            fail(f"s12 round control ink mismatch: {tone}")
        if tone["bg"] != tone["backBg"] or tone["bgColor"] != tone["backBgColor"]:
            fail(f"s12 round control paper must match the back button: {tone}")
        if tone["borderWidth"] != "0px":
            fail(f"s12 round control must not use border (hairline seam): {tone}")
        if "inset" not in tone["shadow"] or "rgb(212, 200, 184)" not in tone["shadow"]:
            fail(f"s12 round control needs the inset 1px paper ring: {tone}")
        # 旧样式：外阴影硬底边 rgb(212,200,184) 0 1px 0 + 8px 大偏移阴影
        if "8px" in tone["shadow"] or "rgb(212, 200, 184) 0px 1px 0px" in tone["shadow"]:
            fail(f"s12 round control shadow must stay tight and round: {tone}")
        if "0px 1px 3px" not in tone["shadow"]:
            fail(f"s12 round control needs the tightened soft shadow: {tone}")
    panel = page.evaluate("""() => {
        const s = getComputedStyle(document.getElementById('historyPanel'));
        return {shadow: s.boxShadow, borderLeft: s.borderLeftWidth, bg: s.backgroundImage};
    }""")
    if panel["shadow"] == "none" or panel["borderLeft"] != "1px" or panel["bg"] == "none":
        fail(f"s12 history panel needs a paper-card edge: {panel}")
    require_card(page, '#recentlyViewedList .song-item', 'history song')
    page.click('#favoritesTab')
    page.wait_for_timeout(200)
    require_card(page, '#favoritesList .song-item', 'favorite song')
    page.click('#historyPanelClose')
    page.wait_for_timeout(250)
    closed_panel = page.evaluate("""() => {
        const p = document.getElementById('historyPanel');
        const s = getComputedStyle(p);
        return {show: p.classList.contains('show'), shadow: s.boxShadow};
    }""")
    if closed_panel["show"] or closed_panel["shadow"] != "none":
        fail(f"s12 closed history panel must not cast shadow into the page: {closed_panel}")

    page.locator('#categoriesContainer .category-card', has_text='答唱咏').first.click()
    page.wait_for_timeout(700)
    require_card(page, '#songsContainer .category-card', 'subcategory')
    require_card(page, '#backButton', 'back button')

    # 子分类 → 父分类 → 首页：返回不能重复 push 同一分类历史，
    # 否则第二次返回会 history.back 到重复项、闪回答唱咏。
    cat_path = page.evaluate("() => location.pathname")
    page.locator('#songsContainer .category-card', has_text='通用').first.click()
    page.wait_for_timeout(300)
    page.click('#backButton')
    page.wait_for_timeout(700)
    mid = page.evaluate("""() => ({
        path: location.pathname,
        depth: history.state && history.state.depth,
        sub: currentState.isSubCategoryView,
        cat: getComputedStyle(document.getElementById('category-view')).display,
        main: getComputedStyle(document.getElementById('main-view')).display,
    })""")
    if mid["path"] != cat_path or mid["depth"] != 1 or mid["sub"] or mid["cat"] != "block" or mid["main"] != "none":
        fail(f"subcategory back must return to parent without a duplicate history entry: {mid}")
    page.click('#backButton')
    page.wait_for_timeout(1000)
    final = page.evaluate("""() => ({
        path: location.pathname,
        depth: history.state && history.state.depth,
        sub: currentState.isSubCategoryView,
        cat: getComputedStyle(document.getElementById('category-view')).display,
        main: getComputedStyle(document.getElementById('main-view')).display,
    })""")
    if final["path"] != "/" or final["depth"] not in (None, 0) or final["sub"] or final["cat"] != "none" or final["main"] != "block":
        fail(f"second back from subcategory must reach home: {final}")
    if errs:
        fail("s12 surface page errors: " + " | ".join(errs[:2]))
    ctx.close()

    # 390px：弹窗不溢出，卡片仍有轻量立体感
    ctx = browser.new_context(viewport={"width": 390, "height": 844}, is_mobile=True,
                              has_touch=True, service_workers="block")
    page = ctx.new_page()
    page.goto(BASE + "?theme=s12", wait_until="load", timeout=60000)
    wait_app(page)
    fit = page.evaluate("""() => {
        const card = document.querySelector('#version-modal .version-modal-card');
        if (!card) return null;
        const r = card.getBoundingClientRect();
        return {
            left: r.left, right: r.right, width: innerWidth,
            overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        };
    }""")
    if not fit or fit["left"] < 0 or fit["right"] > fit["width"] or fit["overflow"] != 0:
        fail(f"s12 390px modal must fit without overflow: {fit}")
    dismiss_version_modal(page)
    page.click('#historyButton')
    page.wait_for_timeout(300)
    page.click('#historyPanelClose')
    page.wait_for_timeout(350)
    closed_panel = page.evaluate("""() => {
        const p = document.getElementById('historyPanel');
        const s = getComputedStyle(p);
        return {show: p.classList.contains('show'), shadow: s.boxShadow};
    }""")
    if closed_panel["show"] or closed_panel["shadow"] != "none":
        fail(f"s12 390px closed history panel must not cast shadow: {closed_panel}")
    page.locator('#categoriesContainer .category-card:not(#weeklyButton)').first.click()
    page.wait_for_timeout(700)
    require_card(page, '#songsContainer .song-item', '390px song')
    ctx.close()


def static_html_checks() -> None:
    """首页/404 只保留结构：CSS/JS 必须外链，禁止内联 style/script。"""
    import re
    from pathlib import Path
    root = Path(__file__).resolve().parent.parent
    for name in ("index.html", "404.html"):
        html = (root / name).read_text(encoding="utf-8")
        if re.search(r"<style\b", html, re.I):
            fail(f"{name}: inline <style> block must be external CSS")
        if re.search(r"<script(?![^>]*\bsrc=)", html, re.I):
            fail(f"{name}: inline <script> must be external JS")
        if re.search(r"\sstyle\s*=", html, re.I):
            fail(f"{name}: inline style attribute must be moved to CSS")


def legacy_edge_checks(browser) -> None:
    """Win10 EdgeHTML ≤15：主站脚本兼容并自动回落图片谱；polyfill 可替代缺失 API。"""
    ua = ("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
          "(KHTML, like Gecko) Chrome/64.0.3282.140 Safari/537.36 Edge/14.14393")
    ctx = browser.new_context(viewport={"width": 1280, "height": 900}, service_workers="block", user_agent=ua)
    page = ctx.new_page()
    page.add_init_script("try { delete window.fetch; } catch (e) { window.fetch = undefined; }")
    errs: list[str] = []
    forbidden: list[str] = []
    page.on("pageerror", lambda e: errs.append("pageerror: " + str(e)))
    page.on("request", lambda r: forbidden.append(r.url)
            if any(x in r.url for x in ("/data/scores/", "player-frame.html", "/assets/vendor/smplr/")) else None)
    try:
        page.goto(BASE, wait_until="load", timeout=60000)
        wait_app(page)
        info = page.evaluate("() => ({noJson: window.__vpNoJsonPlayer === true, has: VP2UI.has('垂怜曲','001')})")
        if not info["noJson"] or info["has"]:
            fail(f"legacy Edge must use image fallback for JSON songs: {info}")
        page.goto(BASE + "cl/001", wait_until="load", timeout=60000)
        page.wait_for_function("() => getComputedStyle(document.getElementById('viewer-view')).display === 'flex'", timeout=20000)
        page.wait_for_function(
            "() => { const i = document.getElementById('sheet-image'); return !!(i && i.complete && i.naturalWidth > 0); }",
            timeout=20000)
        state = page.evaluate("""() => ({
            frame: getComputedStyle(document.getElementById('v2Frame')).display,
            imageMode: document.body.classList.contains('v2-image-mode')
        })""")
        if state["frame"] != "none" or not state["imageMode"]:
            fail(f"legacy Edge image viewer not active: {state}")
        if forbidden:
            fail(f"legacy Edge image mode must not request JSON/player: {forbidden[:3]}")
        if errs:
            fail("legacy Edge page errors: " + " | ".join(errs[:3]))
    finally:
        ctx.close()

    # 去掉 Chromium 原生 API，验证 compat.js polyfill 链（URLSearchParams/closest/NodeList.forEach/Promise.finally）
    ctx = browser.new_context(viewport={"width": 1280, "height": 900}, service_workers="block")
    page = ctx.new_page()
    errs = []
    page.on("pageerror", lambda e: errs.append("pageerror: " + str(e)))
    page.add_init_script("""
      try { delete window.fetch; } catch (e) { window.fetch = undefined; }
      try { delete window.URLSearchParams; } catch (e) {}
      try { Element.prototype.closest = undefined; } catch (e) {}
      try { NodeList.prototype.forEach = undefined; } catch (e) {}
      try { Array.prototype.includes = undefined; } catch (e) {}
      try { Array.prototype.flatMap = undefined; } catch (e) {}
      try { Promise.prototype.finally = undefined; } catch (e) {}
    """)
    try:
        page.goto(BASE + "?theme=s12", wait_until="load", timeout=60000)
        wait_app(page)
        poly = page.evaluate("""() => ({
            fetch: typeof fetch,
            urlsp: typeof URLSearchParams,
            closest: typeof Element.prototype.closest,
            nodeForEach: typeof NodeList.prototype.forEach,
            includes: typeof [].includes,
            flatMap: typeof [].flatMap,
            finally: typeof Promise.prototype.finally
        })""")
        if any(poly[k] != "function" for k in ("fetch", "urlsp", "closest", "nodeForEach", "includes", "flatMap", "finally")):
            fail(f"compat polyfills missing: {poly}")
        page.goto(BASE + "cl/001", wait_until="load", timeout=60000)
        page.wait_for_function("() => window.VP2UI && VP2UI.state && VP2UI.state.ready", timeout=20000)
        if not page.evaluate("() => VP2UI.has('垂怜曲','001')"):
            fail("polyfill run: normal UA must still load JSON player")
        if errs:
            fail("polyfill page errors: " + " | ".join(errs[:3]))
    finally:
        ctx.close()

    # EdgeHTML 18 UA + 缺 flatMap：播放器保持 JSON 模式，OpenCC 简繁仍可用
    ctx = browser.new_context(viewport={"width": 1280, "height": 900}, service_workers="block",
                              user_agent=ua.replace("Edge/14.14393", "Edge/18.18362"))
    page = ctx.new_page()
    errs = []
    page.on("pageerror", lambda e: errs.append("pageerror: " + str(e)))
    page.add_init_script("try { Array.prototype.flatMap = undefined; } catch (e) {}")
    try:
        page.goto(BASE + "cl/001", wait_until="load", timeout=60000)
        wait_score_ready(page)
        if not page.evaluate("() => VP2UI.has('垂怜曲','001')"):
            fail("Edge18 UA must keep JSON player")
        frame = page.frame_locator("#v2Frame")
        frame.locator("body").evaluate("() => document.getElementById('langBtn').click()")
        page.wait_for_function("""() => {
          const f = document.getElementById('v2Frame');
          try {
            const w = f.contentWindow;
            return w.document.getElementById('langBtn').textContent === '繁' &&
              !w.document.getElementById('globalLoading').classList.contains('show');
          } catch (e) { return false; }
        }""", timeout=30000)
        title = frame.locator("body").evaluate("() => document.title")
        if "垂憐" not in title:
            fail(f"Edge18 OpenCC traditional conversion failed: {title!r}")
        if errs:
            fail("Edge18 page errors: " + " | ".join(errs[:3]))
    finally:
        ctx.close()


def highres_checks(browser) -> None:
    """高分辨率（大 CSS 视口）：根字号/卡片/输入/圆形按钮/面板与播放器同步放大，且不溢出。"""
    cases = (
        (1920, 1080, 16, "880px"),
        (2048, 1152, 20, "1100px"),
        (2560, 1440, 24, "1320px"),
        (3840, 2160, 32, "1760px"),
    )
    base_card_h = 0.0
    for width, height, root_fs, max_width in cases:
        ctx = browser.new_context(viewport={"width": width, "height": height}, service_workers="block")
        page = ctx.new_page()
        errs: list[str] = []
        page.on("pageerror", lambda e: errs.append("pageerror: " + str(e)))
        try:
            page.goto(BASE + "?theme=s12", wait_until="load", timeout=60000)
            wait_app(page)
            dismiss_version_modal(page)
            info = page.evaluate("""() => {
                const r = (el) => { const b = el.getBoundingClientRect(); return {x: b.x, y: b.y, w: b.width, h: b.height, r: b.right, b: b.bottom}; };
                const title = document.querySelector('.main-title');
                const range = document.createRange(); range.selectNodeContents(title);
                const tr = range.getBoundingClientRect();
                const btns = [...document.querySelectorAll('.language-button, .history-button')].map(r);
                const overlap = btns.some((b) => !(tr.right <= b.x || tr.left >= b.r || tr.bottom <= b.y || tr.top >= b.b));
                const card = document.querySelector('#categoriesContainer .category-card:not(#weeklyButton)');
                return {
                    rootFs: parseFloat(getComputedStyle(document.documentElement).fontSize),
                    containerMax: getComputedStyle(document.querySelector('#main-view')).maxWidth,
                    containerW: r(document.querySelector('#main-view')).w,
                    cardH: r(card).h,
                    searchH: r(document.querySelector('.search-input')).h,
                    langW: r(document.querySelector('.language-button')).w,
                    titleFs: parseFloat(getComputedStyle(title).fontSize),
                    overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
                    overlap: overlap,
                    highresLoaded: [...document.styleSheets].some(s => (s.href || '').includes('highres.css')),
                };
            }""")
            scale = root_fs / 16.0
            if root_fs == 16:
                base_card_h = info["cardH"]
            if not info["highresLoaded"]:
                fail(f"highres {width}: highres.css not loaded")
            if abs(info["rootFs"] - root_fs) > 0.1:
                fail(f"highres {width}: root font-size {info['rootFs']} != {root_fs}")
            if info["containerMax"] != max_width or abs(info["containerW"] - float(max_width[:-2])) > 1:
                fail(f"highres {width}: container {info['containerMax']} / {info['containerW']} != {max_width}")
            min_card = max(55.0 * scale, base_card_h * scale * 0.92)
            if info["cardH"] < min_card:
                fail(f"highres {width}: category card too small: {info['cardH']} (want >= {min_card:.1f}, base {base_card_h:.1f})")
            if abs(info["searchH"] - 50 * scale) > 2:
                fail(f"highres {width}: search height {info['searchH']} != {50 * scale:.1f}")
            if abs(info["langW"] - 45 * scale) > 2:
                fail(f"highres {width}: fixed round button {info['langW']} != {45 * scale:.2f}")
            if abs(info["titleFs"] - 2.35 * root_fs) > 0.2:
                fail(f"highres {width}: title font-size {info['titleFs']} != {2.35 * root_fs:.1f}")
            if info["overflow"] != 0 or info["overlap"]:
                fail(f"highres {width}: overflow={info['overflow']} title overlaps fixed buttons={info['overlap']}")
            if errs:
                fail(f"highres {width}: page errors: {' | '.join(errs[:3])}")
        finally:
            ctx.close()

    # 高解析度平板（如 HarmonyOS MatePad 2000x1200 / DPR 1.25）：
    # 肖像靠 min-height、横向靠 1.15–1.65dppx 命中同一套放大规则
    for width, height, root_fs, max_width, container_w in (
            (960, 1600, 24, "1320px", 960),
            (800, 1333, 20, "1100px", 800),
            (1600, 960, 24, "1320px", 1320)):
        ctx = browser.new_context(viewport={"width": width, "height": height},
                                  device_scale_factor=1.25, service_workers="block")
        page = ctx.new_page()
        errs = []
        page.on("pageerror", lambda e: errs.append("pageerror: " + str(e)))
        try:
            page.goto(BASE + "?theme=s12", wait_until="load", timeout=60000)
            wait_app(page)
            dismiss_version_modal(page)
            info = page.evaluate("""() => {
                const r = (s) => { const e = document.querySelector(s); const b = e.getBoundingClientRect(); return {x: b.x, w: b.width, h: b.height}; };
                const title = document.querySelector('.main-title');
                const range = document.createRange(); range.selectNodeContents(title);
                const tr = range.getBoundingClientRect();
                const btns = [...document.querySelectorAll('.language-button, .history-button')].map(e => e.getBoundingClientRect());
                const overlap = btns.some((b) => !(tr.right <= b.left || tr.left >= b.right || tr.bottom <= b.top || tr.top >= b.bottom));
                const card = document.querySelector('#categoriesContainer .category-card:not(#weeklyButton)');
                return {
                    rootFs: parseFloat(getComputedStyle(document.documentElement).fontSize),
                    containerMax: getComputedStyle(document.querySelector('#main-view')).maxWidth,
                    containerW: r('#main-view').w, cardH: card.getBoundingClientRect().height,
                    searchH: r('.search-input').h, langW: r('.language-button').w,
                    titleFs: parseFloat(getComputedStyle(title).fontSize),
                    overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth, overlap: overlap,
                };
            }""")
            scale = root_fs / 16.0
            if abs(info["rootFs"] - root_fs) > 0.1:
                fail(f"highres tablet {width}x{height}: root font-size {info['rootFs']} != {root_fs}")
            if info["containerMax"] != max_width or abs(info["containerW"] - container_w) > 1:
                fail(f"highres tablet {width}x{height}: container {info['containerMax']} / {info['containerW']} != {max_width} / {container_w}")
            min_card = max(55.0 * scale, base_card_h * scale * 0.92)
            if info["cardH"] < min_card or abs(info["searchH"] - 50 * scale) > 2 or abs(info["langW"] - 45 * scale) > 2:
                fail(f"highres tablet {width}x{height}: controls not scaled: {info} (min card {min_card:.1f}, base {base_card_h:.1f})")
            if abs(info["titleFs"] - 2.35 * root_fs) > 0.2 or info["overflow"] != 0 or info["overlap"]:
                fail(f"highres tablet {width}x{height}: title/overflow problem: {info}")
            if width == 960:
                page.evaluate("document.getElementById('historyButton').click()")
                page.wait_for_timeout(350)
                hsr = page.evaluate("""() => {
                    const p = document.getElementById('historyPanel');
                    p.scrollLeft = 80;
                    const sl = p.scrollLeft;
                    p.scrollLeft = 0;
                    return {sw: p.scrollWidth, cw: p.clientWidth, sl: sl,
                            vw: p.clientWidth, vh: p.clientHeight};
                }""")
                if hsr["sw"] > hsr["cw"] + 1 or hsr["sl"] != 0:
                    fail(f"highres tablet 960x1600 history panel must not scroll horizontally: {hsr}")
            if errs:
                fail(f"highres tablet {width}x{height} errors: {' | '.join(errs[:3])}")
        finally:
            ctx.close()

    # 2560：历史面板/版本弹窗/查看器（含 iframe 谱面）跟随放大
    ctx = browser.new_context(viewport={"width": 2560, "height": 1440}, service_workers="block")
    page = ctx.new_page()
    errs = []
    page.on("pageerror", lambda e: errs.append("pageerror: " + str(e)))
    try:
        page.goto(BASE + "?theme=s12", wait_until="load", timeout=60000)
        wait_app(page)
        dismiss_version_modal(page)
        page.evaluate("document.getElementById('version-modal').style.display = 'flex'")
        modal = page.evaluate("""() => {
            const c = document.querySelector('.version-modal-card').getBoundingClientRect();
            return {w: c.width, h: c.height, inside: c.left >= -1 && c.right <= innerWidth + 1 && c.top >= -1 && c.bottom <= innerHeight + 1};
        }""")
        if not (480 <= modal["w"] <= 540 and modal["h"] > 500 and modal["inside"]):
            fail(f"highres 2560: version modal should scale and fit: {modal}")
        page.evaluate("document.getElementById('version-modal').style.display = 'none'")
        page.evaluate("document.getElementById('historyButton').click()")
        page.wait_for_timeout(400)
        panel = page.evaluate("""() => {
            const p = document.getElementById('historyPanel').getBoundingClientRect();
            return {x: p.x, w: p.width, h: p.height, bottom: p.bottom};
        }""")
        if not (460 <= panel["w"] <= 500 and abs(panel["h"] - 1440) <= 1 and abs(panel["bottom"] - 1440) <= 1):
            fail(f"highres 2560: history panel should scale without exceeding viewport: {panel}")
        if errs:
            fail(f"highres 2560 main page errors: {' | '.join(errs[:3])}")
    finally:
        ctx.close()

    ctx, page, frame, errs = open_score(browser, "cl/001", width=2560)
    try:
        viewer = page.evaluate("""() => {
            const r = (s) => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return {w: b.width, h: b.height}; };
            const f = document.getElementById('v2Frame');
            const w = f.contentWindow, d = w.document;
            const one = (s) => { const e = d.querySelector(s); return e ? parseFloat(w.getComputedStyle(e).fontSize) : 0; };
            const score = d.querySelector('.score');
            const sb = score ? score.getBoundingClientRect() : null;
            return {
                topbar: r('.viewer-topbar'), close: r('#close-viewer'), controls: r('.page-controls-container'),
                versionBtnFs: parseFloat(getComputedStyle(document.querySelector('.version-toggle-button')).fontSize),
                playerRoot: parseFloat(w.getComputedStyle(d.documentElement).fontSize),
                scoreFs: one('.score'), h1Fs: one('header h1'),
                scoreW: sb ? sb.width : 0, frameW: w.innerWidth,
                overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
            };
        }""")
        if viewer["topbar"]["h"] != 60 or viewer["close"]["w"] != 60 or viewer["controls"]["h"] != 48:
            fail(f"highres 2560 viewer chrome sizes wrong: {viewer}")
        if abs(viewer["versionBtnFs"] - 21.6) > 0.6:
            fail(f"highres 2560 version toggle label too small: {viewer}")
        if abs(viewer["playerRoot"] - 24) > 0.1 or viewer["scoreFs"] < 26 or viewer["h1Fs"] < 40:
            fail(f"highres 2560 player typography not scaled: {viewer}")
        if viewer["scoreW"] < viewer["frameW"] * 0.5 or viewer["overflow"] != 0:
            fail(f"highres 2560 player score layout/overflow: {viewer}")
        if errs:
            fail(f"highres 2560 viewer errors: {' | '.join(errs[:3])}")
    finally:
        ctx.close()

    # 肖像高解析平板：iframe 譜面同樣跟隨放大並保持在容器內
    ctx = browser.new_context(viewport={"width": 960, "height": 1600},
                              device_scale_factor=1.25, service_workers="block")
    page = ctx.new_page()
    errs = []
    page.on("pageerror", lambda e: errs.append("pageerror: " + str(e)))
    try:
        page.goto(BASE + "cl/001", wait_until="load", timeout=60000)
        page.wait_for_function("() => window.VP2UI && VP2UI.state && VP2UI.state.ready", timeout=30000)
        pv = page.evaluate("""() => {
            const f = document.getElementById('v2Frame');
            const w = f.contentWindow, d = w.document;
            const sc = d.querySelector('.score'), h1 = d.querySelector('header h1');
            return {playerRoot: parseFloat(w.getComputedStyle(d.documentElement).fontSize),
                    scoreFs: sc ? parseFloat(w.getComputedStyle(sc).fontSize) : 0,
                    h1Fs: h1 ? parseFloat(w.getComputedStyle(h1).fontSize) : 0,
                    versionBtnFs: parseFloat(getComputedStyle(document.querySelector('.version-toggle-button')).fontSize),
                    scoreW: sc ? sc.getBoundingClientRect().width : 0, frameW: w.innerWidth,
                    overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth};
        }""")
        if abs(pv["playerRoot"] - 24) > 0.1 or pv["scoreFs"] < 26 or pv["h1Fs"] < 40:
            fail(f"highres portrait player typography not scaled: {pv}")
        if abs(pv["versionBtnFs"] - 21.6) > 0.6:
            fail(f"highres portrait version toggle label too small: {pv}")
        if pv["scoreW"] < pv["frameW"] * 0.5 or pv["overflow"] != 0:
            fail(f"highres portrait player layout/overflow: {pv}")
        if errs:
            fail(f"highres portrait viewer errors: {' | '.join(errs[:3])}")
    finally:
        ctx.close()

    # christmas / classic：放大的四角裝飾不可壓住放大後的固定圓鈕與標題
    for width, height, dpr in ((2560, 1440, 1), (3840, 2160, 1), (960, 1600, 1.25), (1600, 960, 1.25)):
        for q, label in (("?theme=1", "new"), ("?theme=2", "classic")):
            ctx = browser.new_context(viewport={"width": width, "height": height},
                                      device_scale_factor=dpr, service_workers="block")
            page = ctx.new_page()
            errs = []
            page.on("pageerror", lambda e: errs.append("pageerror: " + str(e)))
            try:
                page.goto(BASE + q, wait_until="load", timeout=60000)
                wait_app(page)
                dismiss_version_modal(page)
                info = page.evaluate("""() => {
                    const rc = (el) => { const b = el.getBoundingClientRect(); return {x: b.x, y: b.y, r: b.right, b: b.bottom}; };
                    const hit = (a, b) => !(a.r <= b.x || b.r <= a.x || a.b <= b.y || b.b <= a.y);
                    const decos = [...document.querySelectorAll('.christmas-decoration')];
                    const dr = decos.map((d) => rc(d));
                    const btns = [...document.querySelectorAll('.language-button, .history-button')].map(rc);
                    const title = document.querySelector('.main-title');
                    const range = document.createRange(); range.selectNodeContents(title);
                    const tr = rc({ getBoundingClientRect: () => range.getBoundingClientRect() });
                    const overlapBtn = dr.some((d) => btns.some((b) => hit(d, b)));
                    const overlapTitle = dr.some((d) => hit(d, tr));
                    const inside = dr.every((d) => d.x >= -1 && d.y >= -1 && d.r <= innerWidth + 1 && d.b <= innerHeight + 1);
                    return {n: decos.length, svg: decos.filter((d) => d.querySelector('svg')).length,
                            overlapBtn: overlapBtn, overlapTitle: overlapTitle, inside: inside,
                            overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth};
                }""")
                if info["n"] != 4 or info["svg"] != 4 or info["overlapBtn"] or info["overlapTitle"] or not info["inside"] or info["overflow"] != 0:
                    fail(f"highres {width} {label}: corner decorations must clear fixed buttons/title: {info}")
                if errs:
                    fail(f"highres {width} {label} errors: {' | '.join(errs[:3])}")
            finally:
                ctx.close()



def night_mode_checks(browser) -> None:
    """夜间模式：右下角 icon 按钮、全主题深色、持久化、看谱时隐藏不可用。"""
    from pathlib import Path
    import re as _re
    css_text = (Path(__file__).resolve().parent.parent / "assets/css/night.css").read_text(encoding="utf-8")
    css_code = _re.sub(r"/\*.*?\*/", "", css_text, flags=_re.S)
    if ":has(" in css_code or "var(--" in css_code or ":is(" in css_code:
        fail("night.css must stay EdgeHTML-13 friendly (no :has/:is/CSS variables)")

    def need_contrast(label, fg_s, bg_s, minimum=4.5):
        fg, bg = _parse_rgb(fg_s), _parse_rgb(bg_s)
        if not fg or not bg:
            fail(f"night {label}: unparsable colors fg={fg_s!r} bg={bg_s!r}")
            return
        ratio = _contrast(fg, bg)
        if ratio < minimum:
            fail(f"night {label}: contrast {ratio:.2f} < {minimum} (fg={fg_s} bg={bg_s})")

    def need_dark(label, bg_s, max_lum=0.08):
        bg = _parse_rgb(bg_s)
        if not bg:
            fail(f"night {label}: unparsable background {bg_s!r}")
            return
        lum = _rel_lum(bg)
        if lum > max_lum:
            fail(f"night {label}: background too light (lum={lum:.3f}, bg={bg_s})")

    STATE_JS = """() => {
      const style = (sel) => { const el = document.querySelector(sel); if (!el) return null; const cs = getComputedStyle(el); return {color: cs.color, bg: cs.backgroundColor, image: cs.backgroundImage, display: cs.display}; };
      const btn = document.getElementById('nightModeButton');
      if (!btn) return null;
      const br = btn.getBoundingClientRect();
      const bcs = getComputedStyle(btn);
      const moon = btn.querySelector('.night-mode-icon-moon');
      const sun = btn.querySelector('.night-mode-icon-sun');
      return {
        btn: {w: br.width, h: br.height, left: br.left, top: br.top, right: br.right, bottom: br.bottom,
              position: bcs.position, display: bcs.display, bg: bcs.backgroundColor, color: bcs.color,
              text: (btn.textContent || '').trim(), ariaPressed: btn.getAttribute('aria-pressed'),
              ariaLabel: btn.getAttribute('aria-label') || '', title: btn.title || '', hidden: btn.hidden,
              moon: moon ? getComputedStyle(moon).display : null,
              sun: sun ? getComputedStyle(sun).display : null,
              svgs: btn.querySelectorAll('svg').length, imgs: btn.querySelectorAll('img').length},
        vw: innerWidth, vh: innerHeight,
        overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        htmlClass: document.documentElement.className,
        bodyClass: document.body.className,
        dataNight: document.documentElement.getAttribute('data-night'),
        stored: localStorage.getItem('vp_night_mode'),
        body: style('body'), title: style('.main-title'),
        card: style('#categoriesContainer .category-card'),
        cardH2: style('#categoriesContainer .category-card h2'),
        cardP: style('#categoriesContainer .category-card p'),
        search: style('#searchInput'), searchIcon: style('.search-icon'),
        prefSpan: style('#versionPreference span'),
        hist: style('#historyButton'), lang: style('#languageButton')
      };
    }"""

    def check_toggle(st, label, night=False):
        if not st:
            fail(f"night {label}: #nightModeButton missing")
            return
        b = st["btn"]
        if b["position"] != "fixed" or b["display"] == "none" or b["hidden"]:
            fail(f"night {label}: toggle must be visible fixed button: {b}")
        if b["text"] != "" or b["svgs"] < 2 or b["imgs"] != 0:
            fail(f"night {label}: toggle must be an icon-only button (no text): {b}")
        if b["left"] < 0 or b["top"] < 0 or b["right"] > st["vw"] + 0.5 or b["bottom"] > st["vh"] + 0.5:
            fail(f"night {label}: toggle outside viewport: {b}")
        if st["vw"] - b["right"] > 48 or st["vh"] - b["bottom"] > 48:
            fail(f"night {label}: toggle not anchored bottom-right: {b}")
        if not b["ariaLabel"] or not b["title"]:
            fail(f"night {label}: toggle missing accessible label/title: {b}")
        if night:
            if b["moon"] in ("none", None) or b["sun"] != "none":
                fail(f"night {label}: moon icon must show in night mode: {b}")
            if b["ariaPressed"] != "true":
                fail(f"night {label}: aria-pressed must be true at night: {b}")
        else:
            if b["sun"] in ("none", None) or b["moon"] != "none":
                fail(f"night {label}: sun icon must show in day mode: {b}")
            if b["ariaPressed"] != "false":
                fail(f"night {label}: aria-pressed must be false in day mode: {b}")
        if st["overflow"] > 0:
            fail(f"night {label}: toggle adds horizontal overflow {st['overflow']}")

    themes = (("?theme=0", "default"), ("?theme=s12", "s12"), ("?theme=1", "christmas"), ("?theme=2", "classic"))
    for q, label in themes:
        ctx = browser.new_context(viewport={"width": 1280, "height": 900}, service_workers="block")
        page = ctx.new_page()
        errs: list[str] = []
        page.on("pageerror", lambda e: errs.append(str(e)))
        page.goto(BASE + q, wait_until="load", timeout=60000)
        wait_app(page)
        dismiss_version_modal(page)
        day = page.evaluate(STATE_JS)
        check_toggle(day, f"{label} day")
        day_theme_tokens = sorted(t for t in day["bodyClass"].split() if t not in ("night-mode",))
        if day["htmlClass"].find("night-mode") >= 0:
            fail(f"night {label}: night class present before toggle")
        day_img = day["body"]["image"]

        page.click("#nightModeButton")
        page.wait_for_timeout(450)
        n = page.evaluate(STATE_JS)
        check_toggle(n, f"{label} night", True)
        if n is None:
            ctx.close(); continue
        if "night-mode" not in n["htmlClass"] or "night-mode" not in n["bodyClass"]:
            fail(f"night {label}: night class not applied: {n['htmlClass']!r} / {n['bodyClass']!r}")
        if n["dataNight"] != "1" or n["stored"] != "1" or n["btn"]["ariaPressed"] != "true":
            fail(f"night {label}: state not persisted/aria-pressed: {n['dataNight']} {n['stored']} {n['btn']['ariaPressed']}")
        if n["btn"]["sun"] != "none" or n["btn"]["moon"] in ("none", None):
            fail(f"night {label}: moon icon must replace sun at night: {n['btn']}")
        if sorted(t for t in n["bodyClass"].split() if t != "night-mode") != day_theme_tokens:
            fail(f"night {label}: night class must layer over theme, not replace it: {day['bodyClass']!r} -> {n['bodyClass']!r}")
        need_dark(f"{label} body", n["body"]["bg"], 0.05)
        need_contrast(f"{label} body text", n["body"]["color"], n["body"]["bg"], 7.0)
        need_contrast(f"{label} main title", n["title"]["color"], n["body"]["bg"])
        need_dark(f"{label} card", n["card"]["bg"], 0.08)
        need_contrast(f"{label} card h2", n["cardH2"]["color"], n["card"]["bg"])
        need_contrast(f"{label} card p", n["cardP"]["color"], n["card"]["bg"])
        need_dark(f"{label} search input", n["search"]["bg"], 0.10)
        need_contrast(f"{label} search text", n["search"]["color"], n["search"]["bg"])
        need_contrast(f"{label} search icon", n["searchIcon"]["color"], n["search"]["bg"])
        need_contrast(f"{label} version label", n["prefSpan"]["color"], n["body"]["bg"])
        need_dark(f"{label} history button", n["hist"]["bg"], 0.15)
        need_contrast(f"{label} history icon", n["hist"]["color"], n["hist"]["bg"])
        need_contrast(f"{label} language icon", n["lang"]["color"], n["lang"]["bg"])
        need_dark(f"{label} toggle", n["btn"]["bg"], 0.20)
        need_contrast(f"{label} toggle icon", n["btn"]["color"], n["btn"]["bg"])
        if n["body"]["bg"] == day["body"]["bg"] and n["body"]["image"] == day_img:
            fail(f"night {label}: body colors did not change")

        # category page: back button / heading / song pill
        page.locator("#categoriesContainer .category-card").first.click()
        page.wait_for_function("() => getComputedStyle(document.getElementById('category-view')).display === 'block'", timeout=8000)
        page.wait_for_timeout(250)
        cat = page.evaluate("""() => { const st = (sel) => { const el = document.querySelector(sel); if (!el) return null; const cs = getComputedStyle(el); return {color: cs.color, bg: cs.backgroundColor}; };
          return {body: st('body'), title: st('#categoryTitle'), back: st('#backButton'), song: st('#songsContainer .song-item'), num: st('#songsContainer .song-number'), titleText: st('#songsContainer .song-title')}; }""")
        need_dark(f"{label} song pill", cat["song"]["bg"], 0.08)
        need_contrast(f"{label} song title", cat["titleText"]["color"], cat["song"]["bg"])
        need_contrast(f"{label} song number", cat["num"]["color"], cat["song"]["bg"])
        need_dark(f"{label} back button", cat["back"]["bg"], 0.15)
        need_contrast(f"{label} back label", cat["back"]["color"], cat["back"]["bg"])
        need_contrast(f"{label} category title", cat["title"]["color"], cat["body"]["bg"])
        page.click("#backButton")
        page.wait_for_function("() => getComputedStyle(document.getElementById('main-view')).display === 'block'", timeout=8000)
        page.wait_for_timeout(400)

        # history drawer
        page.click("#historyButton")
        page.wait_for_timeout(450)
        hist = page.evaluate("""() => { const st = (sel) => { const el = document.querySelector(sel); if (!el) return null; const cs = getComputedStyle(el); return {color: cs.color, bg: cs.backgroundColor}; };
          return {panel: st('.history-panel-container'), title: st('.history-panel-title'), tab: st('#recentTab'), close: st('#historyPanelClose'), empty: st('#recentlyViewedList .empty-list-message')}; }""")
        if not hist["panel"]:
            fail(f"night {label}: history panel missing")
        else:
            need_dark(f"{label} history panel", hist["panel"]["bg"], 0.08)
            need_contrast(f"{label} history title", hist["title"]["color"], hist["panel"]["bg"])
            need_contrast(f"{label} history tab", hist["tab"]["color"], hist["panel"]["bg"])
            need_dark(f"{label} history close", hist["close"]["bg"], 0.15)
            need_contrast(f"{label} history close icon", hist["close"]["color"], hist["close"]["bg"])
            if hist["empty"]:
                need_contrast(f"{label} empty text", hist["empty"]["color"], hist["panel"]["bg"])
        page.click("#historyPanelClose")
        page.wait_for_timeout(600)

        # version modal
        page.evaluate("document.getElementById('version-modal').style.display = 'flex'")
        page.wait_for_timeout(150)
        modal = page.evaluate("""() => { const st = (sel) => { const el = document.querySelector(sel); if (!el) return null; const cs = getComputedStyle(el); return {color: cs.color, bg: cs.backgroundColor}; };
          return {card: st('.version-modal-card'), title: st('#modalVersionTitle'), btn: st('.modal-version-btn:not(.primary-version-btn)'), primary: st('.modal-version-btn.primary-version-btn')}; }""")
        need_dark(f"{label} modal card", modal["card"]["bg"], 0.08)
        need_contrast(f"{label} modal title", modal["title"]["color"], modal["card"]["bg"])
        need_contrast(f"{label} modal button", modal["btn"]["color"], modal["btn"]["bg"])
        need_contrast(f"{label} modal primary", modal["primary"]["color"], modal["primary"]["bg"])
        page.evaluate("document.getElementById('version-modal').style.display = 'none'")

        # toast
        page.evaluate("showToast('night')")
        page.wait_for_timeout(100)
        toast = page.evaluate("""() => { const el = document.querySelector('.toast-message'); if (!el) return null; const cs = getComputedStyle(el); return {color: cs.color, bg: cs.backgroundColor}; }""")
        if toast:
            need_contrast(f"{label} toast", toast["color"], toast["bg"])
            page.evaluate("document.querySelectorAll('.toast-message').forEach(e => e.remove())")

        # persistence across reload
        page.reload(wait_until="load", timeout=60000)
        wait_app(page)
        dismiss_version_modal(page)
        r = page.evaluate(STATE_JS)
        check_toggle(r, f"{label} reloaded night", True)
        if "night-mode" not in r["bodyClass"] or r["stored"] != "1" or r["btn"]["ariaPressed"] != "true":
            fail(f"night {label}: night mode must persist after reload: {r['bodyClass']} stored={r['stored']}")
        need_dark(f"{label} reloaded body", r["body"]["bg"], 0.05)

        # toggle off restores the day theme
        page.click("#nightModeButton")
        page.wait_for_timeout(650)
        off = page.evaluate(STATE_JS)
        check_toggle(off, f"{label} off")
        if "night-mode" in off["bodyClass"] or "night-mode" in off["htmlClass"] or off["stored"] != "0" or off["btn"]["ariaPressed"] != "false":
            fail(f"night {label}: toggle off state wrong: {off['bodyClass']} stored={off['stored']}")
        if off["body"]["bg"] != day["body"]["bg"] or off["body"]["image"] != day_img:
            fail(f"night {label}: day colors not restored after toggle off")
        if errs:
            fail(f"night {label}: page errors: {' | '.join(errs[:3])}")
        ctx.close()

    # saved setting applies across every theme
    ctx = browser.new_context(viewport={"width": 1280, "height": 900}, service_workers="block")
    page = ctx.new_page()
    errs = []
    page.on("pageerror", lambda e: errs.append(str(e)))
    page.goto(BASE + "?theme=0", wait_until="load", timeout=60000)
    wait_app(page)
    dismiss_version_modal(page)
    page.click("#nightModeButton")
    page.wait_for_timeout(300)
    for q, label in (("?theme=s12", "s12"), ("?theme=1", "christmas"), ("?theme=2", "classic")):
        page.goto(BASE + q, wait_until="load", timeout=60000)
        wait_app(page)
        dismiss_version_modal(page)
        got = page.evaluate(STATE_JS)
        if "night-mode" not in got["bodyClass"]:
            fail(f"night cross-theme {label}: saved night mode not applied to {label}")
        need_dark(f"cross-theme {label} body", got["body"]["bg"], 0.05)
        need_contrast(f"cross-theme {label} body text", got["body"]["color"], got["body"]["bg"], 7.0)
    # EN switching keeps the toggle icon-only and translates its accessible label
    page.goto(BASE + "?theme=s12", wait_until="load", timeout=60000)
    wait_app(page)
    dismiss_version_modal(page)
    page.click("#languageButton")
    page.wait_for_timeout(500)
    lang_btn = page.evaluate("""() => { const b = document.getElementById('nightModeButton'); return {text: (b.textContent || '').trim(), title: b.title, aria: b.getAttribute('aria-label'), pressed: b.getAttribute('aria-pressed'), svgs: b.querySelectorAll('svg').length}; }""")
    if lang_btn["text"] != "" or lang_btn["title"] != "Toggle night mode" or lang_btn["aria"] != "Toggle night mode" or lang_btn["pressed"] != "true":
        fail(f"night EN toggle metadata wrong: {lang_btn}")
    if errs:
        fail("night cross-theme errors: " + " | ".join(errs[:3]))
    ctx.close()

    # admin publish moves theme-s12.css to the end of <head> (after night.css); overrides must still win
    for q, label in (("?theme=s12", "s12"), ("?theme=1", "christmas")):
        ctx = browser.new_context(viewport={"width": 1280, "height": 900}, service_workers="block")
        page = ctx.new_page()
        page.goto(BASE + q, wait_until="load", timeout=60000)
        wait_app(page)
        dismiss_version_modal(page)
        moved = page.evaluate("""() => { const l = document.querySelector('link[href*="theme-s12.css"]'); if (!l) return false; l.parentNode.appendChild(l); return true; }""")
        if not moved:
            fail(f"night order {label}: theme-s12 link missing")
        page.click("#nightModeButton")
        page.wait_for_timeout(400)
        got = page.evaluate(STATE_JS)
        need_dark(f"order {label} body", got["body"]["bg"], 0.05)
        need_dark(f"order {label} card", got["card"]["bg"], 0.08)
        need_contrast(f"order {label} card h2", got["cardH2"]["color"], got["card"]["bg"])
        need_contrast(f"order {label} search", got["search"]["color"], got["search"]["bg"])
        ctx.close()

    # toggle hidden and inert while viewing JSON / image scores; visible again after close
    ctx = browser.new_context(viewport={"width": 1280, "height": 900}, service_workers="block")
    page = ctx.new_page()
    errs = []
    page.on("pageerror", lambda e: errs.append(str(e)))
    page.goto(BASE + "?theme=s12", wait_until="load", timeout=60000)
    wait_app(page)
    dismiss_version_modal(page)
    page.click("#nightModeButton")
    page.wait_for_timeout(300)
    page.goto(BASE + "cl/001", wait_until="load", timeout=60000)
    wait_score_ready(page)
    st = page.evaluate("""() => { const b = document.getElementById('nightModeButton'); return {hidden: b.hidden, display: getComputedStyle(b).display, viewer: getComputedStyle(document.getElementById('viewer-view')).display, night: document.body.classList.contains('night-mode')}; }""")
    if st["viewer"] != "flex" or not st["hidden"] or st["display"] != "none" or not st["night"]:
        fail(f"night JSON viewer: toggle must be hidden/disabled while viewing: {st}")
    page.evaluate("document.getElementById('nightModeButton').click()")
    page.wait_for_timeout(150)
    if not page.evaluate("() => document.body.classList.contains('night-mode')"):
        fail("night JSON viewer: programmatic click while viewing must not toggle night mode")
    page.click("#close-viewer")
    page.wait_for_function("() => getComputedStyle(document.getElementById('viewer-view')).display === 'none'", timeout=8000)
    page.wait_for_timeout(150)
    after = page.evaluate("""() => { const b = document.getElementById('nightModeButton'); return {hidden: b.hidden, display: getComputedStyle(b).display, viewer: getComputedStyle(document.getElementById('viewer-view')).display}; }""")
    if after["hidden"] or after["display"] == "none":
        fail(f"night JSON viewer: toggle must return after closing viewer: {after}")
    page.click("#nightModeButton")
    page.wait_for_timeout(250)
    if page.evaluate("() => document.body.classList.contains('night-mode')"):
        fail("night JSON viewer: toggle must be clickable after closing viewer")
    page.click("#nightModeButton")
    page.wait_for_timeout(250)

    page.goto(BASE + "lz/009", wait_until="load", timeout=60000)
    page.wait_for_function("() => getComputedStyle(document.getElementById('viewer-view')).display === 'flex'", timeout=20000)
    page.wait_for_function("() => { const i = document.getElementById('sheet-image'); return !!(i && i.complete && i.naturalWidth > 0); }", timeout=20000)
    page.wait_for_timeout(200)
    img_st = page.evaluate("""() => { const b = document.getElementById('nightModeButton'); return {hidden: b.hidden, display: getComputedStyle(b).display, viewer: getComputedStyle(document.getElementById('viewer-view')).display, night: document.body.classList.contains('night-mode')}; }""")
    if img_st["viewer"] != "flex" or not img_st["hidden"] or img_st["display"] != "none" or not img_st["night"]:
        fail(f"night image viewer: toggle must be hidden/disabled while viewing image score: {img_st}")
    page.evaluate("document.getElementById('nightModeButton').click()")
    page.wait_for_timeout(150)
    if not page.evaluate("() => document.body.classList.contains('night-mode')"):
        fail("night image viewer: programmatic click while viewing must not toggle night mode")
    page.click("#close-viewer")
    page.wait_for_function("() => getComputedStyle(document.getElementById('viewer-view')).display === 'none'", timeout=8000)
    page.wait_for_timeout(150)
    img_after = page.evaluate("""() => { const b = document.getElementById('nightModeButton'); return {hidden: b.hidden, display: getComputedStyle(b).display}; }""")
    if img_after["hidden"] or img_after["display"] == "none":
        fail(f"night image viewer: toggle must return after closing image viewer: {img_after}")
    if errs:
        fail("night viewer errors: " + " | ".join(errs[:3]))
    ctx.close()

    # mobile / narrow: button inside viewport, no horizontal overflow, clear of christmas decorations, last card not covered
    for q, label in themes:
        for w, h in ((390, 844), (320, 568)):
            ctx = browser.new_context(viewport={"width": w, "height": h}, is_mobile=True, has_touch=True, service_workers="block")
            page = ctx.new_page()
            page.goto(BASE + q, wait_until="load", timeout=60000)
            wait_app(page)
            dismiss_version_modal(page)
            for night in (False, True):
                if night:
                    page.click("#nightModeButton")
                    page.wait_for_timeout(350)
                info = page.evaluate("""() => {
                  const b = document.getElementById('nightModeButton');
                  const r = b.getBoundingClientRect();
                  const br = {l: r.left, t: r.top, r: r.right, b: r.bottom};
                  const hit = (a, c) => !(a.r <= c.l || c.r <= a.l || a.b <= c.t || c.b <= a.t);
                  const decos = [...document.querySelectorAll('.christmas-decoration')].map((d) => { const q = d.getBoundingClientRect(); return {cls: d.className, l: q.left, t: q.top, r: q.right, b: q.bottom}; });
                  return {rect: [r.left, r.top, r.right, r.bottom], display: getComputedStyle(b).display, hidden: b.hidden,
                          inView: r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight,
                          overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
                          decoHits: decos.filter((d) => hit(d, br)).map((d) => d.cls)};
                }""")
                mode = "night" if night else "day"
                if not info["inView"] or info["display"] == "none" or info["hidden"] or info["overflow"] > 0:
                    fail(f"night mobile {label} {w}px {mode}: button/viewport problem: {info}")
                if info["decoHits"]:
                    fail(f"night mobile {label} {w}px {mode}: toggle overlaps christmas decoration: {info['decoHits']}")
            page.evaluate("window.scrollTo(0, document.documentElement.scrollHeight)")
            page.wait_for_timeout(200)
            cover = page.evaluate("""() => {
              const b = document.getElementById('nightModeButton').getBoundingClientRect();
              const cards = [...document.querySelectorAll('#categoriesContainer .category-card')];
              if (!cards.length) return {ok: true};
              const last = cards[cards.length - 1].getBoundingClientRect();
              return {ok: last.bottom <= b.top + 0.5, lastBottom: last.bottom, btnTop: b.top};
            }""")
            if not cover["ok"]:
                fail(f"night mobile {label} {w}px: container bottom padding must keep last card clear of toggle: {cover}")
            ctx.close()


def polish_checks(browser) -> None:
    """圆钮无缝隙 / 中En 字号固定 / 轻触振动 / 查看器开关与切歌过渡。"""
    # --- 圆钮：历史图标单圈、无 border、纸边为 inset 阴影；中/En 用 SVG 固定字号 ---
    ctx = browser.new_context(viewport={"width": 1280, "height": 900}, service_workers="block")
    page = ctx.new_page()
    errs: list[str] = []
    page.on("pageerror", lambda e: errs.append(str(e)))
    page.goto(BASE + "?theme=s12", wait_until="load", timeout=60000)
    wait_app(page)
    dismiss_version_modal(page)
    page.evaluate("document.getElementById('version-modal').style.display = 'none'")
    controls = page.evaluate("""() => {
      const h = document.getElementById('historyButton');
      const svg = h.querySelector('svg');
      const lb = document.getElementById('languageButton');
      const text = lb.querySelector('svg text');
      const box = lb.getBoundingClientRect();
      const tb = text.getBBox();
      return {
        circles: svg.querySelectorAll('circle').length,
        paths: svg.querySelectorAll('path').length,
        hBorder: getComputedStyle(h).borderTopWidth,
        hShadow: getComputedStyle(h).boxShadow,
        langBorder: getComputedStyle(lb).borderTopWidth,
        langShadow: getComputedStyle(lb).boxShadow,
        langSvg: !!text,
        langText: text ? text.textContent : '',
        langW: box.width, langH: box.height,
        textW: tb.width, textH: tb.height,
      };
    }""")
    if controls["circles"] != 1 or controls["paths"] != 1:
        fail(f"history icon must be one circle + clock hands, no concentric ring: {controls}")
    if controls["hBorder"] != "0px" or "inset" not in controls["hShadow"]:
        fail(f"history button ring must be an inset shadow, not a border: {controls}")
    if controls["langBorder"] != "0px" or "inset" not in controls["langShadow"]:
        fail(f"language button ring must be an inset shadow, not a border: {controls}")
    if not controls["langSvg"] or controls["langText"] != "中/En":
        fail(f"language button must lock 中/En in SVG (immune to root font-size): {controls}")
    before = [controls["langW"], controls["langH"], controls["textW"], controls["textH"]]
    style = page.add_style_tag(content="html{font-size:200% !important}")
    page.wait_for_timeout(150)
    after = page.evaluate("""() => {
      const lb = document.getElementById('languageButton');
      const text = lb.querySelector('svg text');
      const box = lb.getBoundingClientRect();
      const tb = text.getBBox();
      return [box.width, box.height, tb.width, tb.height];
    }""")
    style.evaluate("el => el.remove()")
    for a, b in zip(before, after):
        if abs(a - b) > 0.01:
            fail(f"language button must ignore browser font-size changes: {before} -> {after}")
    if errs:
        fail("polish controls page errors: " + " | ".join(errs[:3]))
    ctx.close()

    # --- 轻触振动：主站控件/卡片、后台卡片、去重与 data-no-haptic ---
    STUB_VIBRATE = """Object.defineProperty(navigator, 'vibrate', {
      configurable: true,
      value: function (n) { window.__vibrations = (window.__vibrations || []).concat(n); return true; }
    });"""
    ctx = browser.new_context(viewport={"width": 1280, "height": 900}, service_workers="block")
    ctx.add_init_script(STUB_VIBRATE)
    page = ctx.new_page()
    page.goto(BASE + "?theme=s12", wait_until="load", timeout=60000)
    wait_app(page)
    dismiss_version_modal(page)
    # 清空搜索（div 控件）
    page.evaluate("window.__vibrations = []; document.getElementById('clearSearch').click();")
    page.wait_for_timeout(150)
    if 8 not in (page.evaluate("window.__vibrations || []")):
        fail("tap on #clearSearch must vibrate")
    # 卡片
    page.evaluate("window.__vibrations = []")
    page.locator('#categoriesContainer .category-card').first.click()
    page.wait_for_timeout(300)
    vibs = page.evaluate("window.__vibrations || []")
    if 8 not in vibs:
        fail(f"tap on a card must trigger navigator.vibrate(8): {vibs}")
    # 查看器翻页（div 控件）
    page.locator('#songsContainer .song-item').first.click()
    page.wait_for_timeout(1000)
    page.evaluate("window.__vibrations = []; document.getElementById('next-page').click();")
    page.wait_for_timeout(150)
    if 8 not in (page.evaluate("window.__vibrations || []")):
        fail("tap on #next-page must vibrate")
    page.evaluate("document.getElementById('close-viewer').click()")
    page.wait_for_timeout(500)
    # 60ms 去重：同步两次 click 只振一次
    page.evaluate("""() => {
      window.__vibrations = [];
      const b = document.getElementById('historyButton');
      b.click(); b.click();
    }""")
    page.wait_for_timeout(150)
    if page.evaluate("window.__vibrations || []") != [8]:
        fail("rapid double tap must vibrate exactly once")
    # data-no-haptic 退出
    page.evaluate("""() => {
      window.__vibrations = [];
      const b = document.getElementById('historyButton');
      b.setAttribute('data-no-haptic', '');
      b.click();
      b.removeAttribute('data-no-haptic');
    }""")
    page.wait_for_timeout(120)
    if page.evaluate("window.__vibrations || []"):
        fail("data-no-haptic must suppress vibration")
    ctx.close()

    # 后台：6 类卡片/列表 selector + 真实 dashboard 元素（阻止既有 handler 噪声）
    ctx = browser.new_context(viewport={"width": 1280, "height": 900}, service_workers="block")
    ctx.add_init_script(STUB_VIBRATE)
    page = ctx.new_page()
    page.goto(BASE + "admin/", wait_until="load", timeout=60000)
    page.wait_for_timeout(1200)
    class_hits = page.evaluate("""async () => {
      const wait = (ms) => new Promise((r) => setTimeout(r, ms));
      const probe = (el) => {
        const stop = (e) => e.stopPropagation();
        document.addEventListener('click', stop, true);
        el.click();
        document.removeEventListener('click', stop, true);
      };
      const classes = ['dash-card', 'song-item', 'dcysub-header',
                       'song-selector-cat-header', 'version-dropdown-item', 'uploaded-thumb'];
      const out = {};
      for (const cls of classes) {
        const el = document.createElement('div');
        el.className = cls;
        document.body.appendChild(el);
        window.__vibrations = [];
        probe(el);
        out[cls] = (window.__vibrations || []).slice();
        el.remove();
        await wait(75);  // 越过 60ms 去重窗口
      }
      window.__vibrations = [];
      probe(document.getElementById('dashWeekly'));
      out['#dashWeekly'] = (window.__vibrations || []).slice();
      return out;
    }""")
    for cls, vibs in class_hits.items():
        if 8 not in vibs:
            fail(f"admin selector {cls} must vibrate: {vibs}")
    admin_extra = page.evaluate("""async () => {
      const wait = (ms) => new Promise((r) => setTimeout(r, ms));
      const el = document.createElement('div');
      el.className = 'song-item';
      document.body.appendChild(el);
      await wait(80);
      window.__vibrations = [];
      el.click(); el.click();
      const dbl = (window.__vibrations || []).slice();
      await wait(80);
      window.__vibrations = [];
      el.setAttribute('data-no-haptic', '');
      el.click();
      el.removeAttribute('data-no-haptic');
      const off = (window.__vibrations || []).slice();
      el.remove();
      return {dbl: dbl, off: off};
    }""")
    if admin_extra["dbl"] != [8]:
        fail(f"admin rapid double tap must vibrate exactly once: {admin_extra}")
    if admin_extra["off"]:
        fail(f"admin data-no-haptic must suppress vibration: {admin_extra}")
    ctx.close()

    # vibrate 抛错必须被吞掉，不影响点击
    ctx = browser.new_context(viewport={"width": 1280, "height": 900}, service_workers="block")
    ctx.add_init_script("""Object.defineProperty(navigator, 'vibrate', {
      configurable: true, value: function () { throw new Error('blocked'); }
    });""")
    page = ctx.new_page()
    errs = []
    page.on("pageerror", lambda e: errs.append(str(e)))
    page.goto(BASE + "?theme=s12", wait_until="load", timeout=60000)
    wait_app(page)
    dismiss_version_modal(page)
    page.locator('#categoriesContainer .category-card').first.click()
    page.wait_for_timeout(500)
    if errs:
        fail("vibrate errors must be swallowed: " + " | ".join(errs[:2]))
    if page.locator('#songsContainer .song-item').count() == 0:
        fail("vibrate failure must not block card navigation")
    ctx.close()

    # 播放器 iframe 内按钮也触感
    ctx = browser.new_context(viewport={"width": 1280, "height": 900}, service_workers="block")
    ctx.add_init_script(STUB_VIBRATE)
    page = ctx.new_page()
    page.goto(BASE + "?theme=s12", wait_until="load", timeout=60000)
    wait_app(page)
    dismiss_version_modal(page)
    page.locator('#categoriesContainer .category-card', has_text='垂怜曲').first.click()
    page.wait_for_timeout(500)
    page.locator('#songsContainer .song-item').first.click()
    page.wait_for_function("() => window.VP2UI && VP2UI.state && VP2UI.state.ready", timeout=20000)
    page.wait_for_timeout(600)
    frame = page.frame_locator('#v2Frame')
    frame.locator('body').evaluate(
        "() => { window.__vibrations = []; document.getElementById('stopBtn').click(); }")
    page.wait_for_timeout(200)
    if 8 not in (frame.locator('body').evaluate("window.__vibrations || []")):
        fail("player iframe control must vibrate")
    frame.locator('body').evaluate("""() => {
      window.__vibrations = [];
      const b = document.getElementById('stopBtn');
      b.setAttribute('data-no-haptic', '');
      b.click();
      b.removeAttribute('data-no-haptic');
    }""")
    page.wait_for_timeout(150)
    if frame.locator('body').evaluate("window.__vibrations || []"):
        fail("player data-no-haptic must suppress vibration")
    ctx.close()

    # navigator.vibrate 缺失：不得报错，点击导航照常
    ctx = browser.new_context(viewport={"width": 1280, "height": 900}, service_workers="block")
    ctx.add_init_script("try { delete Navigator.prototype.vibrate; } catch (e) {}")
    page = ctx.new_page()
    errs = []
    page.on("pageerror", lambda e: errs.append(str(e)))
    page.goto(BASE + "?theme=s12", wait_until="load", timeout=60000)
    wait_app(page)
    dismiss_version_modal(page)
    if page.evaluate("'vibrate' in navigator"):
        fail("test setup: navigator.vibrate must be absent in this context")
    page.locator('#categoriesContainer .category-card').first.click()
    page.wait_for_timeout(500)
    if errs:
        fail("missing navigator.vibrate must not raise: " + " | ".join(errs[:2]))
    if page.locator('#songsContainer .song-item').count() == 0:
        fail("missing navigator.vibrate must not block navigation")
    ctx.close()

    # --- 查看器：打开淡入、切歌过渡、关闭淡出后才 display:none ---
    ctx = browser.new_context(viewport={"width": 1280, "height": 900}, service_workers="block")
    page = ctx.new_page()
    page.goto(BASE + "?theme=s12", wait_until="load", timeout=60000)
    wait_app(page)
    dismiss_version_modal(page)
    page.evaluate("""() => {
      window.__vcls = []; window.__ccls = [];
      const v = document.getElementById('viewer-view');
      new MutationObserver(() => window.__vcls.push(v.className))
        .observe(v, {attributes: true, attributeFilter: ['class']});
      const c = document.getElementById('viewerContent');
      new MutationObserver(() => window.__ccls.push(c.className))
        .observe(c, {attributes: true, attributeFilter: ['class']});
    }""")
    page.locator('#categoriesContainer .category-card', has_text='垂怜曲').first.click()
    page.wait_for_timeout(500)
    page.locator('#songsContainer .song-item').first.click()
    page.wait_for_timeout(1000)
    vcls = page.evaluate("window.__vcls")
    if not any('viewer-opening' in c for c in vcls):
        fail(f"viewer open must fade in: {vcls}")
    if 'disabled' not in (page.locator('#next-song').get_attribute('class') or ''):
        page.evaluate("window.__ccls = []")
        page.locator('#next-song').click()
        page.wait_for_timeout(350)
        ccls = page.evaluate("window.__ccls")
        if not any('score-switch-next' in c for c in ccls):
            fail(f"next song must animate the score switch: {ccls}")
    page.evaluate("window.__vcls = []")
    page.click('#close-viewer')
    page.wait_for_function(
        "() => getComputedStyle(document.getElementById('viewer-view')).display === 'none'",
        timeout=3000)
    vcls = page.evaluate("window.__vcls")
    if not any('viewer-closing' in c for c in vcls):
        fail(f"viewer close must fade out before hiding: {vcls}")
    ctx.close()


def main() -> int:
    static_html_checks()
    with sync_playwright() as p:
        browser = p.chromium.launch(args=["--no-sandbox"])

        # 分类页按返回：URL 回到首页，且不重载页面
        ctx = browser.new_context(viewport={"width": 1280, "height": 900}, service_workers="block")
        page = ctx.new_page()
        p_errs: list[str] = []
        page.on("pageerror", lambda e: p_errs.append(str(e)))
        page.goto(BASE, wait_until="load", timeout=60000)
        wait_app(page)
        if page.locator('#version-modal').is_visible():
            page.locator('#modalVersionBtnList .primary-version-btn').click()
            page.wait_for_timeout(250)
        page.evaluate("window.__navMarker = 'alive'")
        page.locator('#categoriesContainer .category-card').first.click()
        page.wait_for_timeout(700)
        cat_url = page.url
        if cat_url.rstrip('/') == BASE.rstrip('/'):
            fail(f"category click did not change URL: {cat_url}")
        page.click('#backButton')
        page.wait_for_timeout(700)
        if page.url.rstrip('/') != BASE.rstrip('/'):
            fail(f"category back: URL {page.url} != home {BASE}")
        if page.evaluate("window.__navMarker") != "alive":
            fail("category back: page reloaded (nav marker lost)")
        if p_errs:
            fail("category back page errors: " + " | ".join(p_errs[:3]))
        # 本周歌曲返回同样应回到首页 URL 且不重载
        page.click('#weeklyButton')
        page.wait_for_timeout(600)
        if not page.url.rstrip('/').endswith('/weekly'):
            fail(f"weekly route: {page.url} not /weekly")
        page.click('#backButtonWeekly')
        page.wait_for_timeout(600)
        if page.url.rstrip('/') != BASE.rstrip('/'):
            fail(f"weekly back: URL {page.url} != home {BASE}")
        if page.evaluate("window.__navMarker") != "alive":
            fail("weekly back: page reloaded (nav marker lost)")
        # 复合流程：分类→歌曲→关闭→页内返回→浏览器后退，网址与视图必须一致
        page.locator('#categoriesContainer .category-card').first.click()
        page.wait_for_timeout(600)
        cat_path = page.url
        page.locator('#songsContainer .song-item').first.click()
        page.wait_for_timeout(2200)
        if page.url == BASE:
            fail("compound: song click did not change URL")
        page.click('#close-viewer')
        page.wait_for_timeout(700)
        if page.url.rstrip('/') != cat_path.rstrip('/'):
            fail(f"compound: closeViewer URL {page.url} != {cat_path}")
        # 直接按浏览器后退：应回到首页网址并同步显示首页视图
        page.go_back()
        page.wait_for_timeout(800)
        views = page.evaluate("""() => ({
          cat: getComputedStyle(document.getElementById('category-view')).display,
          main: getComputedStyle(document.getElementById('main-view')).display })""")
        if page.url.rstrip('/') != BASE.rstrip('/'):
            fail(f"compound: popstate URL {page.url} != home {BASE}")
        if views["main"] != "block" or views["cat"] != "none":
            fail(f"compound: popstate URL {page.url} but views {views}")
        if page.evaluate("window.__navMarker") != "alive":
            fail("compound flow: page reloaded (nav marker lost)")
        if p_errs:
            fail("compound flow page errors: " + " | ".join(p_errs[:3]))
        # 谱内 JSON→JSON 切歌后关闭/浏览器后退：一次退一层，不能重开别的谱
        page.locator('#categoriesContainer .category-card', has_text="垂怜曲").first.click()
        page.wait_for_timeout(500)
        page.locator('#songsContainer .song-item', has_text="001").first.click()
        wait_score_ready(page)
        page.keyboard.press("ArrowDown")
        wait_score_ready(page)
        if "/cl/002" not in page.url:
            fail(f"json song switch: expected /cl/002, got {page.url}")
        sid = page.evaluate("() => document.getElementById('v2Frame').contentWindow.__SCORE.id")
        if sid != "cl002":
            fail(f"json song switch: frame shows {sid!r}")
        page.click('#close-viewer')
        page.wait_for_function("() => location.pathname === '/cl'", timeout=10000)
        page.click('#backButton')
        page.wait_for_function("() => location.pathname === '/'", timeout=10000)
        vs = page.evaluate("""() => ({
          viewer: getComputedStyle(document.getElementById('viewer-view')).display,
          main: getComputedStyle(document.getElementById('main-view')).display })""")
        if vs["viewer"] != "none" or vs["main"] != "block":
            fail(f"json song switch: category back reopened a score {vs}")
        # 同样的 JSON→JSON 切歌后，浏览器后退也应一次回到分类
        page.locator('#categoriesContainer .category-card', has_text="垂怜曲").first.click()
        page.wait_for_timeout(500)
        page.locator('#songsContainer .song-item', has_text="001").first.click()
        wait_score_ready(page)
        page.keyboard.press("ArrowDown")
        wait_score_ready(page)
        page.go_back()
        page.wait_for_function("() => location.pathname === '/cl'", timeout=10000)
        page.wait_for_function(
            "() => getComputedStyle(document.getElementById('viewer-view')).display === 'none'",
            timeout=3000)
        page.click('#backButton')
        page.wait_for_function("() => location.pathname === '/'", timeout=10000)
        # 深链进入：× 关闭 / 页内返回必须能回到首页网址与视图（B1 回归）
        for path, closer in (("cl/001", "#close-viewer"), ("jt", "#backButton"), ("weekly", "#backButtonWeekly")):
            page.goto(BASE + path, wait_until="load", timeout=60000)
            wait_app(page, score=("/" in path))
            page.evaluate("window.__deepMarker = 'alive'")
            if not page.url.rstrip('/').endswith('/' + path):
                fail(f"deep link {path}: unexpected URL {page.url}")
            page.click(closer)
            page.wait_for_timeout(800)
            if page.url.rstrip('/') != BASE.rstrip('/'):
                fail(f"deep link {path}: after close/back URL {page.url} != home {BASE}")
            v = page.evaluate("""() => ({
              main: getComputedStyle(document.getElementById('main-view')).display,
              viewer: getComputedStyle(document.getElementById('viewer-view')).display,
              cat: getComputedStyle(document.getElementById('category-view')).display })""")
            if v["main"] != "block" or v["viewer"] != "none" or v["cat"] != "none":
                fail(f"deep link {path}: views after close/back {v}")
            if page.evaluate("window.__deepMarker") != "alive":
                fail(f"deep link {path}: page reloaded")
        # 深链后按浏览器后退：应留站内并回到首页，不得 about:blank / 离站
        for path in ("cl/001", "cl", "weekly"):
            page.goto(BASE + path, wait_until="load", timeout=60000)
            wait_app(page, score=("/" in path))
            page.evaluate("window.__deepBackMarker = 'alive'")
            page.go_back()
            page.wait_for_timeout(900)
            if page.url.rstrip('/') != BASE.rstrip('/'):
                fail(f"deep link {path}: browser back left site or wrong URL {page.url}")
            if page.evaluate("window.__deepBackMarker") != "alive":
                fail(f"deep link {path}: browser back reloaded/left the app")
            v = page.evaluate("() => getComputedStyle(document.getElementById('main-view')).display")
            if v != "block":
                fail(f"deep link {path}: browser back did not show home view ({v})")
        ctx.close()

        # 顶栏折行断点：421-600 单行，420 以下才换行
        for w in (1920, 600, 560, 500, 430, 421):
            ctx, page, frame, errs = open_score(browser, "cl/001", width=w)
            info = page.evaluate("""() => {
              const bar = document.querySelector('.viewer-topbar');
              const crumb = document.getElementById('viewer-breadcrumb');
              const acts = document.getElementById('v2HeadActions');
              return {tbH: Math.round(bar.getBoundingClientRect().height),
                      wrap: getComputedStyle(bar).flexWrap,
                      crumbY: Math.round(crumb.getBoundingClientRect().y),
                      actY: Math.round(acts.getBoundingClientRect().y)};
            }""")
            if info["wrap"] != "nowrap" or info["crumbY"] != info["actY"] or info["tbH"] > 40:
                fail(f"cl001@{w}: topbar should be one row {info}")
            if errs:
                fail(f"cl001@{w} errors: {' | '.join(errs[:3])}")
            ctx.close()
        for w in (420, 360):
            ctx, page, frame, errs = open_score(browser, "cl/001", width=w)
            info = page.evaluate("""() => {
              const bar = document.querySelector('.viewer-topbar');
              const crumb = document.getElementById('viewer-breadcrumb');
              const acts = document.getElementById('v2HeadActions');
              return {tbH: Math.round(bar.getBoundingClientRect().height),
                      wrap: getComputedStyle(bar).flexWrap,
                      crumbY: Math.round(crumb.getBoundingClientRect().y),
                      actY: Math.round(acts.getBoundingClientRect().y)};
            }""")
            if info["wrap"] != "wrap" or info["actY"] <= info["crumbY"]:
                fail(f"cl001@{w}: narrow topbar should wrap {info}")
            if errs:
                fail(f"cl001@{w} errors: {' | '.join(errs[:3])}")
            ctx.close()

        # 默认不自动换行；旧版本的手动选择一次性迁移，wrapV:4 之后的手动开回保留
        ctx = browser.new_context(viewport={"width": 1280, "height": 900}, service_workers="block")
        page = ctx.new_page()
        page.goto(BASE, wait_until="load", timeout=60000)
        page.evaluate("""() => localStorage.setItem('ys.settings.cl001.v2',
          JSON.stringify({autowrap: true, wrapV: 3}))""")
        page.goto(BASE + "cl/001", wait_until="load", timeout=60000)
        page.wait_for_function("() => window.VP2UI && VP2UI.state && VP2UI.state.ready", timeout=30000)
        page.wait_for_timeout(400)
        migrated = page.evaluate("() => document.getElementById('v2Frame').contentWindow.__hymn.autowrap")
        if migrated is not False:
            fail(f"cl001: wrapV3 old settings should migrate to no-autowrap, got {migrated!r}")
        page.evaluate("""() => localStorage.setItem('ys.settings.cl001.v2',
          JSON.stringify({autowrap: true, wrapV: 4}))""")
        page.reload(wait_until="load")
        page.wait_for_function("() => window.VP2UI && VP2UI.state && VP2UI.state.ready", timeout=30000)
        page.wait_for_timeout(400)
        manual = page.evaluate("() => document.getElementById('v2Frame').contentWindow.__hymn.autowrap")
        if manual is not True:
            fail(f"cl001: wrapV4 manual autowrap on should persist, got {manual!r}")
        ctx.close()

        # single-voice cl001
        ctx, page, frame, errs = open_score(browser, "cl/001")
        if frame.locator("#score .g-voice").count() != 0:
            fail("cl001: single-voice score still shows S/A/T/B gutter label")
        if frame.locator(".slur-layer path").count() < 1:
            fail("cl001: slur layer missing (expected >=1)")
        b7 = norm(frame.locator('.bar[data-bar="6"] .lrow').first.inner_text())
        b8 = norm(frame.locator('.bar[data-bar="7"] .lrow').first.inner_text())
        if b7 != "你 垂":
            fail(f"cl001 bar7 lyrics: {b7!r} != '你 垂'")
        if b8 != "怜":
            fail(f"cl001 bar8 lyrics: {b8!r} != '怜'")
        chords = frame.locator("body").evaluate("""() => {
          const out = {};
          [6,7].forEach(i=>{
            const bar = document.querySelector('.bar[data-bar="'+i+'"]');
            const cs = [...bar.querySelectorAll('.chordrow span')].filter(s=>s.textContent.trim());
            const ts = [...bar.querySelectorAll('.tail')].map(t=>t.getBoundingClientRect().x + t.getBoundingClientRect().width/2);
            out[i] = cs.map(s=>{
              const r=document.createRange(); r.selectNodeContents(s);
              const tr=r.getBoundingClientRect();
              return {name:s.textContent, c:(tr.left+tr.right)/2, tails:ts};
            });
          });
          return out;
        }""")
        for i, name in ((6,'A'), (7,'D')):
            hit = next((x for x in chords[str(i)] if x['name']==name), None)
            if not hit:
                fail(f"cl001 bar{i+1}: {name} chord missing"); continue
            if not any(abs(hit['c']-t) <= 1.5 for t in hit['tails']):
                fail(f"cl001 bar{i+1}: {name} chord center {hit['c']} not aligned to tail {hit['tails']}")
        page.click("#v2MenuBtn")
        page.wait_for_timeout(250)
        display = page.evaluate("""() => {
          const el = document.querySelector('#v2Menu [data-part]');
          const row = el && el.closest('.v2-row');
          return row ? getComputedStyle(row).display : 'missing';
        }""")
        if display != "none":
            fail(f"cl001: single-voice menu 声部 row display={display!r}, expected none")
        page.click("#v2MenuClose")
        meters_nowrap = frame.locator("body").evaluate(r"""() => {
          const sc=document.querySelector('#score'), sr=sc.getBoundingClientRect();
          return {wrap:window.__hymn.autowrap, nowrap:sc.classList.contains('nowrap'),
                  lines:[...document.querySelectorAll('.line')].map(l=>l.querySelectorAll('.bar').length),
                  meters:[...document.querySelectorAll('.bar-meter')].map(m=>{
                    const r=m.getBoundingClientRect();
                    return {txt:m.textContent.replace(/\s+/g,''), top:r.top-sr.top, bottom:r.bottom-sr.top, h:sr.height};
                  })};
        }""")
        expected_meters = ["24","34","24","34","24","34","44"]
        if meters_nowrap["wrap"] or not meters_nowrap["nowrap"] or meters_nowrap["lines"] != [4,4]:
            fail(f"cl001: default must be no-autowrap phrase rows: {meters_nowrap}")
        if [m["txt"] for m in meters_nowrap["meters"]] != expected_meters:
            fail(f"cl001: default no-autowrap lost meter elements: {meters_nowrap['meters']}")
        bad = [m for m in meters_nowrap["meters"] if m["top"] < -0.5 or m["bottom"] > m["h"] + 0.5]
        if bad:
            fail(f"cl001: no-autowrap clips meter elements: {bad}")
        frame.locator("body").evaluate("()=>document.getElementById('wrapBtn').click()")
        page.wait_for_timeout(500)
        meters_on = frame.locator("body").evaluate(r"""() => {
          const sc=document.querySelector('#score'), sr=sc.getBoundingClientRect();
          return {wrap:window.__hymn.autowrap, nowrap:sc.classList.contains('nowrap'),
                  lines:[...document.querySelectorAll('.line')].map(l=>l.querySelectorAll('.bar').length),
                  meters:[...document.querySelectorAll('.bar-meter')].map(m=>{
                    const r=m.getBoundingClientRect();
                    return {txt:m.textContent.replace(/\s+/g,''), top:r.top-sr.top, bottom:r.bottom-sr.top, h:sr.height};
                  })};
        }""")
        if not meters_on["wrap"] or meters_on["nowrap"] or sum(meters_on["lines"]) != 8 or [m["txt"] for m in meters_on["meters"]] != expected_meters:
            fail(f"cl001: autowrap on layout/meters changed: {meters_on}")
        frame.locator("body").evaluate("()=>document.getElementById('wrapBtn').click()")
        page.wait_for_timeout(400)
        meters_back = frame.locator("body").evaluate("""() => ({
          wrap: window.__hymn.autowrap,
          nowrap: document.querySelector('#score').classList.contains('nowrap'),
          lines: [...document.querySelectorAll('.line')].map(l=>l.querySelectorAll('.bar').length)
        })""")
        if meters_back["wrap"] or not meters_back["nowrap"] or meters_back["lines"] != [4,4]:
            fail(f"cl001: autowrap toggle back did not restore no-autowrap layout: {meters_back}")
        if errs:
            fail("cl001 page errors: " + " | ".join(errs[:4]))
        ctx.close()

        # single-voice cl002 + slurs
        ctx, page, frame, errs = open_score(browser, "cl/002")
        if frame.locator("#score .g-voice").count() != 0:
            fail("cl002: single-voice score still shows gutter label")
        n = frame.locator(".slur-layer path").count()
        if n < 20:
            fail(f"cl002: slur paths {n} < 20")
        lab = frame.locator(".line").first.locator(".gutter .g-lyr").inner_text().strip()
        if lab:
            fail(f"cl002 single verse must not carry a verse number, got {lab!r}")
        if errs:
            fail("cl002 page errors: " + " | ".join(errs[:4]))
        ctx.close()

        # narrow autowrap: one-bar lines must still end with a visible barline
        ctx, page, frame, errs = open_score(browser, "cl/002", width=360)
        frame.locator("body").evaluate("()=>document.getElementById('wrapBtn').click()")
        page.wait_for_timeout(500)
        narrow_lines = frame.locator("body").evaluate("""() => {
          return [...document.querySelectorAll('.line')].map(l=>{
            const bars=[...l.querySelectorAll('.bar')];
            const b=bars[bars.length-1], cs=getComputedStyle(b);
            return {n:bars.length, final:b.classList.contains('final'),
                    bg:cs.backgroundImage, pos:cs.backgroundPosition,
                    after:getComputedStyle(b,'::after').backgroundImage};
          });
        }""")
        if len(narrow_lines) != 22 or any(x["n"] != 1 for x in narrow_lines):
            fail(f"cl002@360: expected 22 one-bar lines, got {[x['n'] for x in narrow_lines]}")
        for i, x in enumerate(narrow_lines):
            if x["final"]:
                if "linear-gradient" not in x["after"]:
                    fail(f"cl002@360: final line lost its double barline: {x}")
                continue
            if x["bg"].count("linear-gradient") != 1 or not x["pos"].startswith("100%"):
                fail(f"cl002@360: line {i+1} must have exactly one right barline: {x}")
        frame_geo = frame.locator("body").evaluate("""() => {
          const sc=document.querySelector('#score'), fs=parseFloat(getComputedStyle(sc).fontSize);
          return [...document.querySelectorAll('.line')].map((l,i)=>{
            const bar=l.querySelector('.bar'); bar.classList.add('playing');
            const f=bar.querySelector('.play-frame');
            const br=bar.getBoundingClientRect(), fr=f.getBoundingClientRect();
            const out={line:i+1, cls:bar.className, inset:+(br.right-fr.right).toFixed(2), fs,
                       display:getComputedStyle(f).display};
            bar.classList.remove('playing'); return out;
          });
        }""")
        for x in frame_geo:
            if x["display"] != "block":
                fail(f"cl002@360: line {x['line']} play frame not displayed")
            elif "final" in x["cls"]:
                if x["inset"] < x["fs"]*0.42 - 0.6:
                    fail(f"cl002@360: line {x['line']} frame covers final double barline: {x}")
            elif not (1.2 <= x["inset"] <= 1.6):
                fail(f"cl002@360: line {x['line']} frame covers its right barline: {x}")
        if errs:
            fail("cl002@360 page errors: " + " | ".join(errs[:4]))
        ctx.close()

        # accidental and sustain-dash alignment
        ctx, page, frame, errs = open_score(browser, "lz/020")
        acc = frame.locator("body").evaluate("""() => {
          const a = document.querySelector('.acc'); if (!a) return null;
          const n = a.closest('.num'); const ar = a.getBoundingClientRect(), nr = n.getBoundingClientRect();
          return {pos:getComputedStyle(a).position, right:ar.right, left:nr.left};
        }""")
        if not acc:
            fail("lz020: no accidental found for alignment check")
        elif acc["pos"] != "absolute" or acc["right"] > acc["left"] + 1.5:
            fail(f"lz020: accidental not absolute/left of digit: {acc}")
        if errs:
            fail("lz020 page errors: " + " | ".join(errs[:4]))
        ctx.close()

        # jt/017: verses share the opening text; print one row until they diverge (bar 17)
        ctx, page, frame, errs = open_score(browser, "jt/017")
        for i in range(0, 15):
            n = frame.locator(f'.bar[data-bar="{i}"] .lrow:not(.hum-row)').count()
            if n != 1:
                fail(f"jt017 bar{i+1}: {n} lyric rows, expected 1 (shared opening)")
                break
        for i in range(16, 32):
            n = frame.locator(f'.bar[data-bar="{i}"] .lrow:not(.hum-row)').count()
            if n != 3:
                fail(f"jt017 bar{i+1}: {n} lyric rows, expected 3 after divergence")
                break
        g = frame.locator(".line").first.locator(".gutter .g-lyr").count()
        if g != 1:
            fail(f"jt017 first line gutter lyric labels {g}, expected 1")
        first_label = frame.locator(".line").first.locator(".gutter .g-lyr").inner_text().strip()
        if first_label:
            fail(f"jt017 shared main verse must not carry a verse number, got {first_label!r}")
        split_labels = frame.locator("body").evaluate("""() => {
          const line = [...document.querySelectorAll('.line')].find(l=>l.querySelector('.bar[data-bar="16"]'));
          return line ? [...line.querySelectorAll('.gutter .g-lyr')].map(x=>x.textContent.trim()) : null;
        }""")
        if split_labels != ["1.", "2.", "3."]:
            fail(f"jt017 verse labels after divergence {split_labels!r}, expected ['1.','2.','3.']")
        dc = frame.locator('.bar[data-bar="31"] .dc-mark').inner_text()
        fine = frame.locator('.bar[data-bar="15"] .dc-mark').inner_text()
        if dc != "D.C. al Fine":
            fail(f"jt017 last bar mark {dc!r}, expected 'D.C. al Fine'")
        if fine != "Fine":
            fail(f"jt017 bar16 mark {fine!r}, expected 'Fine'")
        head_dc = frame.locator(".score-head .dc-tag").count()
        if head_dc != 0:
            fail(f"jt017: D.C. mark leaked into score head ({head_dc})")
        if errs:
            fail("jt017 page errors: " + " | ".join(errs[:4]))

        tail = frame.locator("body").evaluate("""() => {
          const bar = document.querySelector('.bar[data-bar="2"]');
          const t = bar.querySelector('.vrow[data-vrow="T"] .cell:last-child .num');
          const b = bar.querySelector('.vrow[data-vrow="B"] .tail');
          if (!t || !b) return null;
          const tr = t.getBoundingClientRect(), br = b.getBoundingClientRect();
          const cs = getComputedStyle(b, '::before');
          return {tc:tr.x+tr.width/2, bc:br.x+br.width/2, pos:cs.position, left:cs.left, transform:cs.transform, bw:br.width};
        }""")
        if not tail:
            fail("jt017 bar3: missing T note or B tail")
        else:
            if abs(tail["tc"] - tail["bc"]) > 1.5:
                fail(f"jt017 bar3: T/B tail center off by {tail['tc']-tail['bc']:.1f}px")
            if tail["pos"] != "absolute" or tail["transform"] == "none":
                fail(f"jt017 bar3: tail pseudo not absolutely centered: {tail}")
            elif abs(float(tail["left"].replace("px", "")) - tail["bw"] / 2) > 1.2:
                fail(f"jt017 bar3: tail pseudo left not half box: {tail}")
        # Hover must stay an affordance, not mimic the yellow playback fill.
        hover_note = frame.locator('.bar[data-bar="1"] .vrow[data-vrow="T"] .cell:last-child .note')
        hover_note.hover()
        hover_bg = hover_note.evaluate("el => getComputedStyle(el).backgroundColor")
        if hover_bg not in ("rgba(0, 0, 0, 0)", "transparent"):
            fail(f"jt017 hover note background {hover_bg!r}, expected transparent")
        frame.locator("body").evaluate("""() => {
          engine.playing = true; engine.tempo = 0; engine.anchorBeat = 4.5;
          engine.anchorTime = engine.clockNow(); highlight(4.5); setPlayUI(true);
        }""")
        page.wait_for_timeout(50)
        playing_hover = hover_note.evaluate("el => ({bg:getComputedStyle(el).backgroundColor, shadow:getComputedStyle(el).boxShadow, hover:el.matches(':hover')})")
        if not playing_hover["hover"]:
            fail(f"jt017 hover test lost pointer before assertion: {playing_hover}")
        elif playing_hover["bg"] not in ("rgba(0, 0, 0, 0)", "transparent") or playing_hover["shadow"] != "none":
            fail(f"jt017 playing hover must be invisible: {playing_hover}")
        frame.locator("body").evaluate("""() => {
          engine.anchorBeat = 7.5; engine.anchorTime = engine.clockNow(); highlight(7.5);
        }""")
        active_hover = None
        for _ in range(20):
            page.wait_for_timeout(25)
            active_hover = hover_note.evaluate("el => ({bg:getComputedStyle(el).backgroundColor, shadow:getComputedStyle(el).boxShadow, hover:el.matches(':hover'), cls:el.className})")
            if active_hover["bg"] not in ("rgba(0, 0, 0, 0)", "transparent") and active_hover["shadow"] != "none":
                break
        if not active_hover["hover"]:
            fail(f"jt017 active-hover test lost pointer: {active_hover}")
        elif active_hover["bg"] in ("rgba(0, 0, 0, 0)", "transparent") or active_hover["shadow"] == "none":
            fail(f"jt017 playback highlight lost while hovered: {active_hover}")
        if errs:
            fail("jt017 page errors: " + " | ".join(errs[:4]))
        ctx.close()

        # 自动缓存已移除：首页不注册 SW、不写 CacheStorage、不预取曲谱
        ctx = browser.new_context(viewport={"width": 1280, "height": 900})
        page = ctx.new_page()
        score_reqs: list[str] = []
        page.on("request", lambda r: score_reqs.append(r.url) if "/data/scores/" in r.url else None)
        page.goto(BASE, wait_until="load", timeout=60000)
        wait_app(page)
        page.wait_for_timeout(600)
        auto = page.evaluate("""async () => ({
          workers: 'serviceWorker' in navigator ? (await navigator.serviceWorker.getRegistrations()).length : 0,
          caches: 'caches' in window ? await caches.keys() : []
        })""")
        if auto["workers"] or auto["caches"]:
            fail(f"auto cache must stay disabled: {auto}")
        if score_reqs:
            fail(f"homepage must not prefetch score data: {score_reqs[:3]}")
        if page.locator('#version-modal').is_visible():
            page.locator('#modalVersionBtnList .primary-version-btn').click()
            page.wait_for_timeout(250)
        page.locator('#categoriesContainer .category-card').first.click()
        page.wait_for_timeout(500)
        page.locator('#songsContainer .song-item', has_text="017").first.click()
        wait_score_ready(page)
        sid = page.evaluate("() => document.getElementById('v2Frame').contentWindow.__SCORE.id")
        if sid != "jintang017":
            fail(f"score opened wrong JSON: {sid!r}")
        bundle_reqs = [u for u in score_reqs if u.split('?')[0].endswith('/data/scores/bundle.json')]
        if not bundle_reqs:
            fail(f"opening a score must fetch bundle on demand: {score_reqs[:3]}")
        ctx.close()

        # 同一可播谱返回后再进：复用 iframe；关闭时挂起；释放后回到完整加载
        ctx = browser.new_context(viewport={"width": 1280, "height": 900})
        page = ctx.new_page()
        reuse_errs: list[str] = []
        page.on("pageerror", lambda e: reuse_errs.append("pageerror: " + str(e)))
        frame_reqs: list[str] = []
        page.on("request", lambda r: frame_reqs.append(r.url) if "player-frame.html" in r.url else None)
        page.goto(BASE + "cl/001", wait_until="load", timeout=60000)
        wait_app(page, score=True)
        if page.locator('#version-modal').is_visible():
            page.locator('#modalVersionBtnList .primary-version-btn').click()
            page.wait_for_timeout(250)
        page.evaluate("() => { document.getElementById('v2Frame').contentWindow.__reuseMarker = 'keep'; }")
        page.click("#close-viewer")
        page.wait_for_function("() => !window.VP2UI.isActive()", timeout=10000)
        page.wait_for_selector('#categoriesContainer .category-card', state='visible', timeout=10000)
        page.locator('#categoriesContainer .category-card', has_text='垂怜曲').first.click()
        page.wait_for_selector('#songsContainer .song-item', state='visible', timeout=10000)
        page.wait_for_function(
            "() => document.getElementById('v2Frame').contentWindow.__hymn.suspended === true",
            timeout=10000,
        )
        n_before = len(frame_reqs)
        page.locator('#songsContainer .song-item', has_text='001').first.click()
        wait_score_ready(page)
        page.wait_for_function(
            "() => !document.getElementById('v2Frame').contentWindow.__hymn.suspended",
            timeout=10000,
        )
        marker = page.evaluate("() => document.getElementById('v2Frame').contentWindow.__reuseMarker")
        if marker != "keep":
            fail("reuse: same score reloaded the player document")
        if len(frame_reqs) != n_before:
            fail(f"reuse: unexpected player-frame navigation {frame_reqs[n_before:]}")
        overlay = page.evaluate("() => getComputedStyle(document.getElementById('loadingOverlay')).display")
        if overlay != "none":
            fail(f"reuse: loading overlay visible ({overlay})")
        # 释放后必须回到完整加载路径
        page.click("#close-viewer")
        page.wait_for_function("() => !window.VP2UI.isActive()", timeout=10000)
        page.wait_for_selector('#songsContainer .song-item', state='visible', timeout=10000)
        page.wait_for_timeout(300)
        page.evaluate("() => VP2UI.releaseFrame()")
        page.wait_for_function(
            "() => { try { return document.getElementById('v2Frame').contentWindow.location.href === 'about:blank'; } catch (e) { return false; } }",
            timeout=10000,
        )
        page.locator('#songsContainer .song-item', has_text='001').first.click()
        wait_score_ready(page)
        marker = page.evaluate("() => document.getElementById('v2Frame').contentWindow.__reuseMarker")
        sid = page.evaluate("() => document.getElementById('v2Frame').contentWindow.__SCORE.id")
        if marker is not None:
            fail("release: released frame must reload")
        if sid != "cl001":
            fail(f"release: wrong score after reload {sid!r}")
        if len(frame_reqs) <= n_before:
            fail("release: expected a new player-frame navigation")
        if reuse_errs:
            fail("reuse page errors: " + " | ".join(reuse_errs[:3]))
        ctx.close()

        # 失败谱不得被当成可复用播放器：恢复网络后再进必须重新取 bundle
        ctx = browser.new_context(viewport={"width": 1280, "height": 900})
        page = ctx.new_page()
        bundle_reqs: list[str] = []
        page.on("request", lambda r: bundle_reqs.append(r.url) if "/data/scores/bundle.json" in r.url else None)
        page.route("**/data/scores/bundle.json", lambda route: route.abort())
        page.route("**/data/scores/cl/001.json", lambda route: route.abort())
        page.goto(BASE + "cl/001", wait_until="load", timeout=60000)
        wait_app(page, score=True)
        sid = page.evaluate("() => document.getElementById('v2Frame').contentWindow.__SCORE.id")
        if sid != "__error__":
            fail(f"error score: expected __error__, got {sid!r}")
        page.unroute("**/data/scores/bundle.json")
        page.unroute("**/data/scores/cl/001.json")
        page.click("#close-viewer")
        page.wait_for_function("() => !window.VP2UI.isActive()", timeout=10000)
        page.wait_for_selector('#categoriesContainer .category-card', state='visible', timeout=10000)
        page.locator('#categoriesContainer .category-card', has_text='垂怜曲').first.click()
        page.wait_for_selector('#songsContainer .song-item', state='visible', timeout=10000)
        before_bundle = len(bundle_reqs)
        page.locator('#songsContainer .song-item', has_text='001').first.click()
        wait_score_ready(page)
        sid = page.evaluate("() => document.getElementById('v2Frame').contentWindow.__SCORE.id")
        if sid != "cl001":
            fail(f"error score retry: expected cl001, got {sid!r}")
        if len(bundle_reqs) <= before_bundle:
            fail(f"error score retry: bundle was not refetched {bundle_reqs}")
        ctx.close()

        # 图片谱切换返回保留阅读位置；从列表再进才回顶部
        ctx = browser.new_context(viewport={"width": 390, "height": 844})
        page = ctx.new_page()
        page.goto(BASE + "jt/017", wait_until="load", timeout=60000)
        wait_app(page, score=True)
        if page.locator('#version-modal').is_visible():
            page.locator('#modalVersionBtnList .primary-version-btn').click()
            page.wait_for_timeout(250)
        page.evaluate("() => document.getElementById('v2Frame').contentWindow.scrollTo(0, 200)")
        page.wait_for_function("() => document.getElementById('v2Frame').contentWindow.scrollY > 0", timeout=10000)
        y1 = page.evaluate("() => document.getElementById('v2Frame').contentWindow.scrollY")
        page.click('#v2ImageBtn')
        page.wait_for_function("() => VP2UI.isImage() === true", timeout=10000)
        page.click('#v2ImageBtn')
        page.wait_for_function("() => VP2UI.isImage() === false", timeout=10000)
        page.wait_for_timeout(300)
        y2 = page.evaluate("() => document.getElementById('v2Frame').contentWindow.scrollY")
        if abs(y2 - y1) > 2:
            fail(f"image mode must keep score scroll ({y1} -> {y2})")
        page.click("#close-viewer")
        page.wait_for_function("() => !window.VP2UI.isActive()", timeout=10000)
        page.wait_for_selector('#categoriesContainer .category-card', state='visible', timeout=10000)
        page.locator('#categoriesContainer .category-card', has_text='进堂咏').first.click()
        page.wait_for_selector('#songsContainer .song-item', state='visible', timeout=10000)
        page.locator('#songsContainer .song-item', has_text='天上的耶路撒冷').first.click()
        wait_score_ready(page)
        page.wait_for_timeout(300)
        y3 = page.evaluate("() => document.getElementById('v2Frame').contentWindow.scrollY")
        if y3 != 0:
            fail(f"re-enter from list must reset score scroll, got {y3}")
        ctx.close()

        # 本周预加载：可播谱补 score 预热；进入已预热谱不再请求 bundle
        ctx = browser.new_context(viewport={"width": 1280, "height": 900})
        page = ctx.new_page()
        reqs: list[str] = []
        page.on("request", lambda r: reqs.append(r.url))
        page.goto(BASE, wait_until="load", timeout=60000)
        wait_app(page)
        if page.locator('#version-modal').is_visible():
            page.locator('#modalVersionBtnList .primary-version-btn').click()
            page.wait_for_timeout(250)
        page.click('#weeklyButton')
        page.wait_for_selector('#weeklySongsContainer .song-item', state='visible', timeout=10000)
        playable = page.evaluate("""() => songsData.weeklySongs.songs
            .filter(it => window.VP2UI.has(it.category, it.id))
            .map(it => ({cat: it.category, id: it.id,
                         title: songsData.categories[it.category].songs[it.id].title}))""")
        if playable:
            page.evaluate("() => { weeklySongsPreloaded = false; preloadWeeklySongs(); }")
            page.wait_for_function("() => weeklySongsPreloaded === true", timeout=30000)
            bundle = []
            for _ in range(50):
                bundle = [u for u in reqs if u.split("?")[0].endswith("/data/scores/bundle.json")]
                if bundle:
                    break
                page.wait_for_timeout(100)
            if not bundle:
                fail("weekly preload: playable score bundle was not prefetched")
            before = len(bundle)
            item = playable[0]
            page.locator('#weeklySongsContainer .song-item', has_text=item["title"]).first.click()
            wait_score_ready(page)
            bundle2 = [u for u in reqs if u.split("?")[0].endswith("/data/scores/bundle.json")]
            if len(bundle2) != before:
                fail(f"weekly preload: prefetched score refetched bundle {bundle2[before:]}")
        ctx.close()

        # every score: last bar = final double barline; repeat dots only when a repeat ends there;
        # single-voice (one staff) must not draw the system bracket line in the gutter
        import json as _json
        import urllib.request as _url

        def _get_json(rel):
            with _url.urlopen(BASE + rel, timeout=20) as r:
                return _json.load(r)

        mapping = _get_json("data/v2-scores.json")
        for key, ent in mapping.get("scores", {}).items():
            score = _get_json(ent["file"])
            last = len(score["bars"]) - 1
            rep = score.get("repeat")
            expect_repeat = bool(rep and rep.get("to") == last)
            ctx, page, frame, errs = open_score(browser, key)
            expected_id = score.get("id")
            page.wait_for_function(
                """(id) => {
                  try {
                    const w = document.getElementById('v2Frame').contentWindow;
                    return !!(w && w.__SCORE && w.__SCORE.id === id);
                  } catch (e) { return false; }
                }""",
                arg=expected_id,
                timeout=20000,
            )
            bar = frame.locator(f'.bar[data-bar="{last}"]')
            cls = (bar.get_attribute("class") or "").split()
            if ("repeat-end" in cls) != expect_repeat:
                fail(f"{key}: last bar repeat-end={('repeat-end' in cls)}, expected {expect_repeat}")
            dots = css_value(page, bar, "el=>getComputedStyle(el,'::before').backgroundImage")
            if expect_repeat and dots == "none":
                fail(f"{key}: repeat end has no repeat dots")
            if not expect_repeat and dots != "none":
                dbg = frame.locator("body").evaluate("""() => {
                  const bars = [...document.querySelectorAll('#score .bar')];
                  const b = bars[bars.length - 1];
                  return {scoreId: window.__SCORE && window.__SCORE.id,
                          scoreRepeat: window.__SCORE && window.__SCORE.repeat,
                          bars: bars.length,
                          lastBar: b && b.dataset.bar,
                          lastCls: b && b.className,
                          before: b && getComputedStyle(b, '::before').backgroundImage};
                }""")
                fail(f"{key}: last bar shows repeat dots but no repeat ends there (dots={dots!r}, {dbg})")
            if "endbar" not in score["bars"][-1]:
                endline = css_value(page, bar, "el=>getComputedStyle(el,'::after').backgroundImage")
                if endline == "none":
                    fail(f"{key}: last bar has no final double barline")
            single = score.get("voices") == ["S"]
            root_cls = (frame.locator("#score").get_attribute("class") or "").split()
            if ("single-voice" in root_cls) != single:
                fail(f"{key}: single-voice class {('single-voice' in root_cls)}, expected {single}")
            n_lines = frame.locator(".line").count()
            n_first = frame.locator(".bar.line-first").count()
            if n_first != n_lines:
                fail(f"{key}: line-first bars {n_first}, lines {n_lines}")
            n_brackets = frame.locator(".sys-bracket").count()
            if single:
                if n_brackets:
                    fail(f"{key}: single-voice score draws {n_brackets} system brackets")
                bw = css_value(page, frame.locator(".gutter").first, "el=>getComputedStyle(el).borderRightWidth")
                if bw not in ("0px", "0"):
                    fail(f"{key}: single-voice gutter still draws bracket line ({bw})")
                fl = frame.locator("body").evaluate("""() => {
                  const line=[...document.querySelectorAll('.line')].find(l=>l.querySelectorAll('.bar').length>1);
                  if (!line) return "skip";
                  return getComputedStyle(line.querySelector('.bar')).backgroundImage;
                }""")
                if fl not in ("skip","none"):
                    fail(f"{key}: single-voice line start still draws a left line ({fl[:30]})")
            else:
                if n_brackets != n_lines:
                    fail(f"{key}: system brackets {n_brackets}, lines {n_lines}")
                geo = frame.locator("body").evaluate("""() => {
                  const line = document.querySelector('.line');
                  const sv = line.querySelector('.sys-bracket');
                  const bar = line.querySelector('.bar');
                  const rows = bar.querySelectorAll('.vrow');
                  if (!sv || !rows.length) return null;
                  const sr = sv.getBoundingClientRect(), br = bar.getBoundingClientRect();
                  const rect = sv.querySelector('rect').getBoundingClientRect();
                  const tr = rows[0].getBoundingClientRect(), er = rows[rows.length-1].getBoundingClientRect();
                  return {top: tr.top - sr.top, bottom: sr.bottom - er.bottom,
                          rectGap: br.left - rect.right, rectW: rect.width,
                          reach: sr.right - br.left,
                          fs: parseFloat(getComputedStyle(document.querySelector('#score')).fontSize)};
                }""")
                if not geo:
                    fail(f"{key}: system bracket/rows missing")
                else:
                    fs = geo["fs"]
                    if abs(geo["top"]) > 1.2:
                        fail(f"{key}: bracket hook top not at thin-line top ({geo['top']:.1f}px)")
                    if abs(geo["bottom"]) > 1.2:
                        fail(f"{key}: bracket hook bottom not at thin-line bottom ({geo['bottom']:.1f}px)")
                    if not (fs*0.08 <= geo["rectGap"] <= fs*0.25):
                        fail(f"{key}: bracket bar to first barline {geo['rectGap']:.1f}px (fs={fs:.1f})")
                    if geo["rectW"] < 2:
                        fail(f"{key}: bracket bar too thin ({geo['rectW']:.1f}px)")
                    if geo["reach"] < 3:
                        fail(f"{key}: bracket flags do not reach the staff ({geo['reach']:.1f}px)")
                fl = css_value(page, frame.locator(".bar.line-first").first, "el=>getComputedStyle(el).backgroundImage")
                if "linear-gradient" not in fl:
                    fail(f"{key}: multi-voice first bar lost its thin barline")

            # playing frame must not cover the bar's own right barline (line-end / final / repeat / endbar)
            frames = frame.locator("body").evaluate("""() => {
              const sc=document.querySelector('#score'), fs=parseFloat(getComputedStyle(sc).fontSize);
              return [...document.querySelectorAll('#score .bar')].map(bar=>{
                bar.classList.add('playing');
                const f=bar.querySelector('.play-frame');
                const br=bar.getBoundingClientRect(), fr=f.getBoundingClientRect();
                const special=bar.matches('.final,.endbar-thin-thick,.endbar-double-thin,.repeat-end');
                const last=bar.matches(':last-child');
                const out={bi:+bar.dataset.bar, display:getComputedStyle(f).display,
                           inset:+(br.right-fr.right).toFixed(2), fs,
                           special, last,
                           ownLine:getComputedStyle(bar).backgroundImage.includes('linear-gradient'),
                           pos:getComputedStyle(bar).backgroundPosition,
                           after:getComputedStyle(bar,'::after').backgroundImage.includes('linear-gradient')};
                bar.classList.remove('playing');
                return out;
              });
            }""")
            for fr_ in frames:
                if fr_["display"] != "block":
                    fail(f"{key}: bar {fr_['bi']} play frame not displayed")
                if fr_["special"]:
                    if fr_["inset"] < fr_["fs"]*0.42 - 0.6:
                        fail(f"{key}: bar {fr_['bi']} play frame covers its end barline (inset {fr_['inset']})")
                elif fr_["last"]:
                    if not (1.2 <= fr_["inset"] <= 1.6) or not fr_["ownLine"] or "100%" not in fr_["pos"]:
                        fail(f"{key}: bar {fr_['bi']} play frame covers the line-end barline ({fr_})")
                elif abs(fr_["inset"]) > 0.5:
                    fail(f"{key}: bar {fr_['bi']} play frame right edge must sit on the bar edge ({fr_})")

            if key == "cl/001":
                mc = css_value(page, frame.locator(".bar-meter").first, "el=>getComputedStyle(el).color")
                if mc != "rgb(0, 0, 0)":
                    fail(f"cl001: bar meter must be pure black, got {mc}")
                bn = frame.locator(".bar .bnum").count()
                bars = frame.locator(".bar").count()
                if bn != bars:
                    fail(f"cl001: {bn} bar numbers for {bars} bars (meter changes must not hide numbers)")
            if key == "lz/020":
                if frame.locator('.bar[data-bar="0"] .btag').count():
                    fail("lz020: 弱起 tag should be removed")
                g = frame.locator("body").evaluate("""() => {
                  const bar = document.querySelector('.bar[data-bar="7"]');
                  const span = [...bar.querySelectorAll('.chordrow span')].find(s=>s.textContent.trim()==='G');
                  const tail = bar.querySelectorAll('.vrow[data-vrow="S"] .cell')[3].querySelector('.tail');
                  if (!span || !tail) return null;
                  const r=document.createRange(); r.selectNodeContents(span);
                  const sr=r.getBoundingClientRect(), tr=tail.getBoundingClientRect();
                  return {c:(sr.left+sr.right)/2, t:(tr.left+tr.right)/2};
                }""")
                if not g:
                    fail("lz020 bar8: G chord or beat4 tail missing")
                elif abs(g["c"] - g["t"]) > 1.5:
                    fail(f"lz020 bar8 G chord center {g['c']:.1f} != beat4 dash {g['t']:.1f}")
            if key == "cl/002":
                g = frame.locator("body").evaluate("""() => {
                  const bar = document.querySelector('.bar[data-bar="1"]');
                  const num = bar.querySelector('.bnum');
                  const chord = bar.querySelector('.chordrow');
                  if (!num || !chord) return null;
                  return {nb: num.getBoundingClientRect().bottom, cb: chord.getBoundingClientRect().bottom,
                          bg: getComputedStyle(bar).backgroundImage};
                }""")
                if not g:
                    fail("cl002 bar2: number band missing")
                else:
                    if g["nb"] > g["cb"] + 1:
                        fail(f"cl002 bar2: bar number extends below its band ({g['nb']:.1f} > {g['cb']:.1f})")
                    if "linear-gradient" not in g["bg"]:
                        fail("cl002 bar2: barline background missing")
            if key == "jt/017":
                needed = [[2,'A',2,3],[2,'A',2,4],[2,'B',2,3],[2,'S',2,3],[2,'S',2,4],
                          [2,'T',2,3],[2,'T',2,4],[6,'A',2,3],[6,'B',2,3],[6,'S',2,3],[6,'T',2,3],
                          [10,'A',2,3],[10,'B',2,3],[10,'S',2,3],[10,'T',2,3],
                          [12,'B',1,2],[12,'S',1,2],[14,'S',0,1],[14,'S',0,2],[15,'T',0,16,'T',0],[23,'T',0,24,'T',0],[31,'T',0,0,'T',0]]
                missing = [x for x in needed if x not in score.get("slurs", [])]
                if missing:
                    fail(f"jt/017: missing slurs {missing}")
                if [14,'S',0,1] not in score.get("slurs", []) or [14,'S',0,2] not in score.get("slurs", []):
                    fail("jt/017 bar15: both 3→first-beat-2 and 3→second-beat-2 slurs are required")
                tie_play = frame.locator("body").evaluate("""() => {
                  const h=window.__hymn, start=h.BAR_START[14];
                  const evs=h.engine.events.filter(e=>e.bar===14 && e.voice==='S');
                  const a=evs.find(e=>Math.abs(e.beat-(start+0.5))<1e-6);
                  const b=evs.find(e=>Math.abs(e.beat-(start+1))<1e-6);
                  return {a:a?{dur:a.dur,midi:a.midi}:null, b:!!b};
                }""")
                if not tie_play["a"] or abs(tie_play["a"]["dur"] - 1.5) > 1e-6 or tie_play["b"]:
                    fail(f"jt017 bar15: tied 2 must sustain 1.5 beats without re-attack, got {tie_play}")
                order = frame.locator("body").evaluate("""() => {
                  const line=[...document.querySelectorAll('.line')].find(l=>l.querySelector('.bar[data-bar="14"]'));
                  const bar=line && line.querySelector('.bar[data-bar="14"]');
                  if(!line || !bar) return null;
                  const base=line.getBoundingClientRect();
                  const notes=[...bar.querySelectorAll('.vrow[data-vrow="S"] .note .num')].slice(0,3).map(n=>{
                    const r=n.getBoundingClientRect(); return r.left+r.width/2-base.left;
                  });
                  const paths=[...line.querySelectorAll('.slur-layer path')].map(p=>{
                    const a=p.getAttribute('d').match(/-?[0-9]+(?:[.][0-9]+)?/g).map(Number);
                    return {x1:a[0],y1:a[1],x2:a[a.length-2],y2:a[a.length-1]};
                  });
                  const find=(x1,x2)=>paths.find(p=>Math.abs(p.x1-x1)<2 && Math.abs(p.x2-x2)<2);
                  return {long:find(notes[0],notes[2]), short:find(notes[0],notes[1]), notes};
                }""")
                if not order or not order["long"] or not order["short"]:
                    fail(f"jt017 bar15: long/short slur paths not found: {order}")
                elif order["long"]["y1"] >= order["short"]["y1"]:
                    fail(f"jt017 bar15: long slur must be above short tie: {order}")
                bad7 = [x for x in score.get("slurs", []) if x[:3] in ([6,'S',1],[6,'A',1],[6,'T',1],[6,'B',1]) and x[3]==2]
                if bad7:
                    fail(f"jt/017: bar7 first pair is a beam, not a slur: {bad7}")
                needed_ties = [[[15,'B',0],[16,'B',0]],[[14,'S',1],[14,'S',2],'playonly'],[[11,'T',0],[12,'T',0]],[[11,'B',0],[12,'B',0]],
                               [[17,'S',2],[18,'S',0]],[[18,'S',3],[19,'S',0]],[[21,'S',2],[22,'S',0]],
                               [[17,'T',0],[18,'T',0]],[[19,'T',0],[20,'T',0]],[[21,'T',0],[22,'T',0]],
                               [[25,'T',0],[26,'T',0]],[[27,'T',0],[28,'T',0]],[[29,'T',0],[30,'T',0]],
                               [[25,'S',2],[26,'S',0]],[[26,'S',3],[27,'S',0]],[[29,'S',2],[30,'S',0]],
                               [[17,'B',0],[18,'B',0]],[[19,'B',0],[20,'B',0]],[[21,'B',0],[22,'B',0]],
                               [[23,'B',0],[24,'B',0]],[[25,'B',0],[26,'B',0]],[[27,'B',0],[28,'B',0]],
                               [[29,'B',0],[30,'B',0]],[[31,'B',0],[0,'B',0]]]
                mt = [t for t in needed_ties if t not in score.get("ties", [])]
                if mt:
                    fail(f"jt/017: missing ties {mt}")
                bn = frame.locator("body").evaluate("""() => {
                  const bar = document.querySelector('.bar[data-bar="1"]');
                  const num = bar.querySelector('.bnum');
                  const chord = bar.querySelector('.chordrow');
                  if (!num || !chord) return null;
                  const nr = num.getBoundingClientRect(), br = bar.getBoundingClientRect(), cr = chord.getBoundingClientRect();
                  return {dx: (nr.left + nr.width/2) - br.left,
                          ncy: nr.top + nr.height/2, ccy: cr.top + cr.height/2,
                          pos: getComputedStyle(num).position};
                }""")
                if not bn:
                    fail("jt017 bar2: bar number / chord row missing")
                else:
                    if abs(bn["dx"]) > 3:
                        fail(f"jt017 bar2: bar number center is {bn['dx']:.1f}px from the barline")
                    if abs(bn["ncy"] - bn["ccy"]) > 3:
                        fail(f"jt017 bar2: bar number not vertically aligned with chord row ({bn['ncy']:.1f} vs {bn['ccy']:.1f})")
                    if bn["pos"] != "absolute":
                        fail(f"jt017 bar2: bar number is not absolutely positioned ({bn['pos']})")
                    colors = frame.locator("body").evaluate("""() => {
                      const els = [...document.querySelectorAll('.score-head .kt'), document.querySelector('.score-tempo')].filter(Boolean);
                      return els.map(e => getComputedStyle(e).color);
                    }""")
                    if any(c != "rgb(0, 0, 0)" for c in colors):
                        fail(f"jt017: score key/meter/tempo must be pure black, got {colors}")
                    first_s = frame.locator('.bar[data-bar="0"] .vrow[data-vrow="S"] .cell').first.inner_text().strip()
                    first_a = frame.locator('.bar[data-bar="0"] .vrow[data-vrow="A"] .cell').first.inner_text().strip()
                    if first_s != "0" or first_a != "0":
                        fail(f"jt017 bar1: rests at beat 1 must show 0 (S={first_s!r}, A={first_a!r})")
                    t0 = frame.locator('.bar[data-bar="0"] .vrow[data-vrow="T"] .note').first
                    if t0.locator(".dot").count():
                        fail("jt017 bar1 T 7: octave dot should be suppressed (original has none)")
                    s_last = frame.locator('.bar[data-bar="0"] .vrow[data-vrow="S"] .note').last
                    if s_last.locator(".dot").count() != 1:
                        fail("jt017 bar1 S 7: low octave dot missing")
                    frame.locator('body').evaluate("()=>document.querySelector('.bar').classList.add('sel')")
                    selbg = css_value(page, frame.locator('.bar').first, "el=>getComputedStyle(el).backgroundImage")
                    if "linear-gradient" not in selbg:
                        fail("selected bar lost its barline background image")
                    frame.locator('body').evaluate("()=>document.querySelector('.bar').classList.remove('sel')")
                    pf = frame.locator('body').evaluate("""() => {
                      const bar=document.querySelector('.bar'); bar.classList.add('playing');
                      const f=bar.querySelector('.play-frame');
                      const cs=getComputedStyle(f);
                      const out={d:cs.display,l:parseFloat(cs.left),r:parseFloat(cs.right)};
                      bar.classList.remove('playing');
                      return out;
                    }""")
                    if pf["d"] != "block" or pf["l"] < 1.2 or pf["l"] > 1.4 or pf["r"] > 0.5:
                        fail(f"playing frame must hug barlines (left~1.3, right~0): {pf}")
                    # 播放器会因 ResizeObserver / fonts.ready 延迟重渲染；若读到旧 DOM
                    # 节点，getComputedStyle 会返回空串，误报小节线丢失。等到节点已连接
                    # 且样式已计算再取快照。
                    eb16 = frame.locator('body').evaluate("""() => new Promise(resolve => {
                      const deadline = performance.now() + 3000;
                      const tick = () => {
                        const el = document.querySelector('.bar[data-bar="15"]');
                        if (el && el.isConnected) {
                          const after = getComputedStyle(el, '::after');
                          if (el.isConnected && after.backgroundImage.includes('linear-gradient')) {
                            resolve({cls: el.className, bg: after.backgroundImage});
                            return;
                          }
                        }
                        if (performance.now() >= deadline) { resolve(null); return; }
                        requestAnimationFrame(tick);
                      };
                      tick();
                    })""")
                    if not eb16:
                        fail("jt017 bar16 endbar thinThick timed out")
                    elif "endbar-thin-thick" not in eb16["cls"] or "linear-gradient" not in eb16["bg"]:
                        fail(f"jt017 bar16 endbar thinThick missing: {eb16}")
                    eb32 = frame.locator('body').evaluate("""() => new Promise(resolve => {
                      const deadline = performance.now() + 3000;
                      const tick = () => {
                        const el = document.querySelector('.bar[data-bar="31"]');
                        if (el && el.isConnected) {
                          const self = getComputedStyle(el);
                          const after = getComputedStyle(el, '::after');
                          if (el.isConnected && self.backgroundImage && after.backgroundColor) {
                            resolve({cls: el.className, bg: after.backgroundImage,
                                     bc: after.backgroundColor, bgi: self.backgroundImage});
                            return;
                          }
                        }
                        if (performance.now() >= deadline) { resolve(null); return; }
                        requestAnimationFrame(tick);
                      };
                      tick();
                    })""")
                    if not eb32:
                        fail("jt017 bar32 barline snapshot timed out")
                    elif "endbar-double-thin" not in eb32["cls"] or "final" in eb32["cls"].split():
                        fail(f"jt017 bar32 endbar doubleThin/final wrong: {eb32}")
                    elif eb32["bc"] in ("rgba(0, 0, 0, 0)", "transparent"):
                        fail(f"jt017 bar32 double-thin inner line missing: {eb32}")
                    elif eb32["bgi"].count("linear-gradient") < 2:
                        fail(f"jt017 bar32 lost its right thin barline: {eb32}")
                    capo_val = page.locator("#v2Capo").input_value() if page.locator("#v2Capo").count() else "0"
                    if capo_val != "0":
                        fail(f"jt017: capo must default to 0, got {capo_val}")
                    capo_badge = frame.locator("#scoreCapo").inner_text().strip()
                    if capo_badge:
                        fail(f"jt017: capo badge should be empty by default, got {capo_badge!r}")
                    a11 = frame.locator('.bar[data-bar="10"] .vrow[data-vrow="A"] .note').first.inner_text().strip()
                    if a11 != "1":
                        fail(f"jt017 bar11 A first note {a11!r}, expected 1")
                    b13 = " ".join(frame.locator('.bar[data-bar="12"] .vrow[data-vrow="B"]').inner_text().split())
                    if b13 != "6 – – 6 5":
                        fail(f"jt017 bar13 B row {b13!r}, expected '6 – – 6 5'")
                    st = frame.locator('.bar[data-bar="1"]').evaluate("""el=>{
                      const cs=getComputedStyle(el);
                      return {bw:cs.borderLeftWidth, bg:cs.backgroundImage};
                    }""")
                    if st["bw"] not in ("0px", "0"):
                        fail(f"jt017 bar2: barline still uses a full-height border ({st['bw']})")
                    if "linear-gradient" not in st["bg"]:
                        fail("jt017 bar2: barline background missing")
            if key == "jt/017":
                l15 = " ".join(frame.locator('.bar[data-bar="14"] .lrow:not(.hum-row)').first.inner_text().split())
                l16 = " ".join(frame.locator('.bar[data-bar="15"] .lrow:not(.hum-row)').first.inner_text().split())
                if l15 != "耶 路 撒" or "冷" in l15:
                    fail(f"jt017 bar15 lyrics {l15!r}, expected '耶 路 撒' with 路 on beat 3")
                if l16 != "冷":
                    fail(f"jt017 bar16 lyrics {l16!r}, expected '冷'")
                h18 = " ".join(frame.locator('.bar[data-bar="17"] .hum-row').inner_text().split())
                h19 = " ".join(frame.locator('.bar[data-bar="18"] .hum-row').inner_text().split())
                if h18 != "呜" or h19:
                    fail(f"jt017 hum bars: bar18={h18!r}, bar19={h19!r} (expected 呜 then blank)")
                n_hum = frame.locator('.hum-row').evaluate_all("els=>els.filter(e=>e.textContent.trim()==='呜').length")
                if n_hum != 8:
                    fail(f"jt017: hum count {n_hum}, expected 8 (bars 18,20,22,24,26,28,30,32)")
                hum_bars = frame.locator(".bar").evaluate_all("""bars=>bars.filter(b=>{
                  const h=b.querySelector('.hum-row'); return h && h.textContent.trim()==='呜';
                }).map(b=>+b.dataset.bar+1)""")
                if hum_bars != [18,20,22,24,26,28,30,32]:
                    fail(f"jt017 hum bars {hum_bars}, expected even 18..32")
                bad_s = [x for x in score.get("slurs", []) if len(x) == 6 and x[1] == "S" and x[0] != x[3]]
                if bad_s:
                    fail(f"jt017: unexpected S cross-bar slurs {bad_s}")
                cross = frame.locator("body").evaluate("""() => {
                  const lines = [...document.querySelectorAll('.line')];
                  const l1 = lines.findIndex(l=>l.querySelector('.bar[data-bar="25"]'));
                  const l2 = lines.findIndex(l=>l.querySelector('.bar[data-bar="26"]'));
                  if (l1 < 0 || l2 < 0) return null;
                  return {same: l1===l2,
                          p1: lines[l1].querySelectorAll('.slur-layer path').length,
                          p2: lines[l2].querySelectorAll('.slur-layer path').length};
                }""")
                if not cross:
                    fail("jt017: bars 26/27 not found for cross-line slur check")
                elif not cross["same"] and (cross["p1"] < 1 or cross["p2"] < 1):
                    fail(f"jt017: cross-line slur missing a half (line paths {cross['p1']}/{cross['p2']})")
                dark = frame.locator("body").evaluate("""() => {
                  const lyr = document.querySelector('.lrow');
                  const kt = document.querySelector('.score-head .kt');
                  const bar = document.querySelector('.bar');
                  document.documentElement.dataset.theme = 'dark';
                  const out = {
                    ly: getComputedStyle(lyr).color,
                    kt: kt ? getComputedStyle(kt).color : null,
                    bg: getComputedStyle(bar).backgroundImage
                  };
                  document.documentElement.dataset.theme = 'light';
                  return out;
                }""")
                if dark["ly"] != "rgb(236, 227, 212)" or (dark["kt"] and dark["kt"] != "rgb(236, 227, 212)"):
                    fail(f"jt017 dark mode: lyrics/meta must be light, got {dark}")
                if "rgb(236, 227, 212)" not in dark["bg"]:
                    fail("jt017 dark mode: barline must be light")
                y0 = frame.locator("body").evaluate("()=>window.scrollY")
                page.keyboard.press("PageDown"); page.wait_for_timeout(700)
                y1 = frame.locator("body").evaluate("()=>window.scrollY")
                if y1 <= y0:
                    fail("PageDown did not scroll the score iframe")
                page.keyboard.press("PageUp"); page.wait_for_timeout(700)
                y2 = frame.locator("body").evaluate("()=>window.scrollY")
                if y2 >= y1:
                    fail(f"PageUp did not scroll back (y={y2}, was {y1})")
                page.keyboard.press("End"); page.wait_for_timeout(500)
                yEnd = frame.locator("body").evaluate("()=>window.scrollY")
                if yEnd <= y2:
                    fail(f"End did not jump to the score bottom (y={yEnd}, was {y2})")
                page.keyboard.press("Home"); page.wait_for_timeout(500)
                yHome = frame.locator("body").evaluate("()=>window.scrollY")
                if yHome > 2:
                    fail(f"Home did not jump to the score top (y={yHome})")
                frame.locator("body").evaluate("""()=>{
                  let i=document.getElementById('__testInp');
                  if(!i){ i=document.createElement('input'); i.id='__testInp'; i.style.position='fixed'; i.style.top='-50px'; document.body.appendChild(i); }
                  i.focus();
                }""")
                yi = frame.locator("body").evaluate("()=>window.scrollY")
                for k in ("End", "Home", "PageDown"):
                    page.keyboard.press(k); page.wait_for_timeout(150)
                    if frame.locator("body").evaluate("()=>window.scrollY") != yi:
                        fail(f"{k} hijacked a focused input and scrolled the score")
                        break
                frame.locator("body").evaluate("""()=>{
                  const i=document.getElementById('__testInp'); if(i) i.remove();
                  if(document.activeElement && document.activeElement.blur) document.activeElement.blur();
                }""")

            if errs:
                fail(f"{key} page errors: " + " | ".join(errs[:3]))
            ctx.close()

        # lz008 吉他版：仍是四声部，只把和弦换成原图手写 Capo 3 形状 +3 半音的实际音高
        ctx, page, frame, errs = open_score(browser, "lz/008")
        page.click(".version-toggle-button"); page.wait_for_timeout(250)
        page.click('.version-button:has-text("吉他")'); wait_score_reload(page)
        g8 = page.evaluate("VP2UI.isImage()")
        info8 = frame.locator("body").evaluate("""() => ({
          chords: [...document.querySelectorAll('.chordrow span')].filter(s=>s.textContent.trim()).map(s=>s.textContent),
          marks: [...document.querySelectorAll('.fret-mark')].filter(s=>s.textContent.trim()).length,
          clickable: document.querySelectorAll('.chordrow span[data-chord]').length,
          voices: document.querySelectorAll('.vrow').length,
          bars: document.querySelectorAll('.bar').length,
          capo: (document.getElementById('scoreCapo')||{}).textContent || '' })""")
        if g8:
            fail("lz008 吉他: has JSON, must not fall back to the image")
        if info8["chords"][:3] != ["Eb", "Bb/Ab", "Eb/G"]:
            fail(f"lz008 吉他: first chords {info8['chords'][:4]} != ['Eb','Bb/Ab','Eb/G']")
        if info8["marks"]:
            fail("lz008 吉他: guitar version must not render fret marks")
        if info8["clickable"] < 15:
            fail(f"lz008 吉他: chords should be clickable ({info8['clickable']})")
        if info8["voices"] < 4 or info8["bars"] != 8:
            fail(f"lz008 吉他: must keep SATB rows and 8 bars ({info8['voices']} voices/{info8['bars']} bars)")
        if info8["capo"]:
            fail(f"lz008 吉他: capo must default to 0 (badge {info8['capo']!r})")
        # Capo 3 时必须显示回原图手写形状（根音与斜杠低音一起回退，降号记法保持）
        page.click("#v2MenuBtn"); page.wait_for_timeout(250)
        page.select_option("#v2Capo", "3"); page.wait_for_timeout(900)
        shapes = frame.locator("body").evaluate("""() => [...document.querySelectorAll('.chordrow span')]
              .map(s=>s.textContent.trim()).filter(Boolean)""")
        want = ["C", "G/F", "C/E", "G/D", "C", "G/B", "C", "Am7", "D/F#", "G",
                "C/E", "F/A", "C/G", "F6", "Bb/F", "C/E", "F/A", "C", "G", "C"]
        if shapes != want:
            fail(f"lz008 吉他 capo 3: shapes {shapes} != printed chart {want}")
        page.select_option("#v2Capo", "0"); page.wait_for_timeout(500)
        page.click("#v2MenuBtn"); page.wait_for_timeout(250)
        page.click(".version-toggle-button"); page.wait_for_timeout(250)
        page.click('.version-button:has-text("原谱")'); wait_score_reload(page)
        if page.evaluate("VP2UI.isImage()"):
            fail("lz008: switching back to 原谱 should stay in JSON mode")
        if "v=" in page.url:
            fail(f"lz008: switching back to 原谱 leaves version in URL ({page.url})")
        if errs:
            fail("lz008 吉他 page errors: " + " | ".join(errs[:3]))
        ctx.close()

        # cl001 贝司版：12 个弦.品记号，无和弦弹窗
        ctx, page, frame, errs = open_score(browser, "cl/001?v=b")
        b1 = frame.locator("body").evaluate("""() => ({
          chords: [...document.querySelectorAll('.chordrow span')].filter(s=>s.textContent.trim()).map(s=>s.textContent),
          marks: [...document.querySelectorAll('.fret-mark')].filter(s=>s.textContent.trim()).length,
          clickable: [...document.querySelectorAll('.chordrow span[data-chord]')].filter(s=>s.textContent.trim()).length,
          bars: document.querySelectorAll('.bar').length })""")
        if b1["marks"] != 12:
            fail(f"cl001?v=b: expected 12 fret marks, got {b1['marks']}")
        if b1["clickable"]:
            fail(f"cl001?v=b: fret marks must not open the chord popup ({b1['clickable']})")
        if b1["chords"][:2] != ["2x", "3x"] or "3.2" not in b1["chords"]:
            fail(f"cl001?v=b: marks {b1['chords'][:4]} != ['2x','3x',...,'3.2']")
        if any("X" in x for x in b1["chords"]):
            fail(f"cl001?v=b: x must be lowercase: {b1['chords']}")
        if b1["bars"] != 8:
            fail(f"cl001?v=b: expected 8 bars, got {b1['bars']}")
        # 贝司记号随变调夹保音高换算：Capo 3 后 2x→3.2、3x→4.2、4.3→4x
        page.click("#v2MenuBtn"); page.wait_for_timeout(250)
        page.select_option("#v2Capo", "3"); page.wait_for_timeout(900)
        conv = frame.locator("body").evaluate("""() => [...document.querySelectorAll('.fret-mark')]
              .map(s=>s.textContent.trim()).filter(Boolean)""")
        want3 = ["3.2", "4.2", "4.4", "4x", "4.2", "4.2", "4.2", "4x", "4x", "4.2", "4.2", "3.2"]
        if conv != want3:
            fail(f"cl001?v=b capo 3: marks {conv} != {want3}")
        page.select_option("#v2Capo", "0"); page.wait_for_timeout(600)
        back = frame.locator("body").evaluate("""() => [...document.querySelectorAll('.fret-mark')]
              .map(s=>s.textContent.trim()).filter(Boolean)""")
        if back != b1["chords"]:
            fail(f"cl001?v=b capo 0 restore: {back} != {b1['chords']}")
        if errs:
            fail("cl001?v=b page errors: " + " | ".join(errs[:3]))
        ctx.close()

        # 纯图片谱（无 JSON 原谱）底栏不应有「标注」「自动换行」
        ctx, page, frame, errs = open_score(browser, "lz/009")
        bar = page.evaluate("""() => ({
          imgMode: !VP2UI.isActive(),
          imgLoaded: (document.getElementById('sheet-image')||{}).naturalWidth > 0,
          cls: document.body.classList.contains('v2-image-mode'),
          annot: getComputedStyle(document.getElementById('v2AnnotBarBtn')).display,
          wrap: getComputedStyle(document.getElementById('v2WrapBarBtn')).display })""")
        if not bar["imgMode"] or not bar["imgLoaded"]:
            fail(f"lz/009: should be a plain image score, got {bar}")
        img_src = page.evaluate("() => (document.getElementById('sheet-image') || {}).getAttribute ? document.getElementById('sheet-image').getAttribute('src') : ''")
        if "?v=" not in img_src:
            fail(f"lz/009: image URL must carry the publish version, got {img_src!r}")
        if not page.evaluate("VP2UI.isImage()"):
            fail("lz/009: VP2UI.isImage() should be true for an image-only score")
        if not bar["cls"] or bar["annot"] != "none" or bar["wrap"] != "none":
            fail(f"lz/009: bottom bar must hide 标注/自动换行: {bar}")
        # JSON 谱则应正常显示这两个按钮
        page.goto(BASE + "cl/001", wait_until="load", timeout=60000); wait_score_ready(page)
        vis = page.evaluate("""() => ({
          annot: getComputedStyle(document.getElementById('v2AnnotBarBtn')).display,
          wrap: getComputedStyle(document.getElementById('v2WrapBarBtn')).display })""")
        if vis["annot"] == "none" or vis["wrap"] == "none":
            fail(f"cl/001 JSON: bottom bar should show 标注/自动换行: {vis}")
        if errs:
            fail("image-score bar page errors: " + " | ".join(errs[:3]))
        ctx.close()

        # 图片谱查看器：打开时锁住背后列表，第一次上滑就滚谱面（不能先滚背景）；
        # 关闭后解除锁定。iOS Safari 会把滑动交给背后可滚动页面，故必须锁文档。
        ctx = browser.new_context(
            viewport={"width": 390, "height": 500}, is_mobile=True, has_touch=True,
            device_scale_factor=2, service_workers="block")
        page = ctx.new_page()
        page.goto(BASE + "lc/016", wait_until="load", timeout=60000)
        page.wait_for_function(
            "() => { const i = document.getElementById('sheet-image');"
            " return !!(i && i.complete && i.naturalWidth > 0); }",
            timeout=20000)
        page.wait_for_timeout(200)
        locked = page.evaluate("""() => ({
          y: window.scrollY,
          bodyPos: getComputedStyle(document.body).position,
          htmlOverflow: getComputedStyle(document.documentElement).overflow,
          vcTop: document.querySelector('.viewer-content').scrollTop })""")
        if locked["y"] != 0 or locked["bodyPos"] != "fixed" or locked["htmlOverflow"] != "hidden":
            fail(f"image viewer: page behind must be scroll-locked on open, got {locked}")
        touch_swipe(page, 195, 420, 180)
        after = page.evaluate("""() => ({
          y: window.scrollY,
          vcTop: document.querySelector('.viewer-content').scrollTop })""")
        if after["y"] != 0:
            fail(f"image viewer: swipe must not scroll the page behind, got {after}")
        if after["vcTop"] <= 0:
            fail(f"image viewer: the first swipe should scroll the score, got {after}")
        layout = page.evaluate("""() => {
          const sc = document.querySelector('.sheet-container');
          const vc = document.querySelector('.viewer-content');
          return { ov: getComputedStyle(sc).overflowX, ta: getComputedStyle(sc).touchAction,
                   vcOvX: getComputedStyle(vc).overflowX };
        }""")
        if layout["ov"] != "visible" or layout["ta"] != "pan-y" or layout["vcOvX"] != "hidden":
            fail(f"image viewer: normal mode must not use a horizontal scroll layer, got {layout}")
        page.click("#fitModeBtn")
        page.wait_for_timeout(300)
        fit_layout = page.evaluate("""() => {
          const sc = document.querySelector('.sheet-container');
          return { ov: getComputedStyle(sc).overflowX, ta: getComputedStyle(sc).touchAction,
                   cls: sc.classList.contains('fit-height') };
        }""")
        if not fit_layout["cls"] or fit_layout["ov"] != "auto" or fit_layout["ta"] != "auto":
            fail(f"image viewer: fit-height must enable horizontal pan, got {fit_layout}")
        fit_icons = page.evaluate("""() => ({
          expand: getComputedStyle(document.getElementById('fitModeIconExpand')).display,
          collapse: getComputedStyle(document.getElementById('fitModeIconCollapse')).display })""")
        if fit_icons["expand"] != "none" or fit_icons["collapse"] == "none":
            fail(f"image viewer: fit-height must show the collapse icon: {fit_icons}")
        page.click("#fitModeBtn")
        page.wait_for_timeout(300)
        normal_icons = page.evaluate("""() => ({
          expand: getComputedStyle(document.getElementById('fitModeIconExpand')).display,
          collapse: getComputedStyle(document.getElementById('fitModeIconCollapse')).display })""")
        if normal_icons["expand"] == "none" or normal_icons["collapse"] != "none":
            fail(f"image viewer: normal mode must show the expand icon: {normal_icons}")
        page.click("#close-viewer")
        page.wait_for_timeout(500)
        unlocked = page.evaluate("""() => ({
          bodyPos: getComputedStyle(document.body).position,
          htmlCls: document.documentElement.classList.contains('v2-viewer-open'),
          bodyCls: document.body.classList.contains('v2-viewer-open') })""")
        if unlocked["bodyPos"] == "fixed" or unlocked["htmlCls"] or unlocked["bodyCls"]:
            fail(f"image viewer: scroll lock must be released on close, got {unlocked}")
        ctx.close()

        # 从列表中部打开图片谱再关闭：列表滚动位置应保留
        ctx = browser.new_context(
            viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True,
            device_scale_factor=2, service_workers="block")
        page = ctx.new_page()
        page.goto(BASE + "lc", wait_until="load", timeout=60000)
        page.wait_for_selector("#songsContainer .song-item", state="attached", timeout=20000)
        page.wait_for_timeout(400)
        page.evaluate("window.scrollTo(0, 400)")
        page.wait_for_timeout(200)
        idx = page.evaluate("""() => [...document.querySelectorAll('#songsContainer .song-item')]
          .findIndex(e => { const r = e.getBoundingClientRect(); return r.top > 100 && r.bottom < 700; })""")
        if idx < 0:
            fail("image viewer: no visible song item to open at scroll 400")
        else:
            page.evaluate("(i) => document.querySelectorAll('#songsContainer .song-item')[i].click()", idx)
            page.wait_for_timeout(800)
            page.evaluate("document.getElementById('close-viewer').click()")
            page.wait_for_timeout(600)
            restored = page.evaluate("window.scrollY")
            if abs(restored - 400) > 2:
                fail(f"image viewer: list scroll position should be restored, got {restored}")
        ctx.close()

        # WebKit/Safari 引擎（本机有 WebKit 时）：关闭查看器后列表位置不能被
        # showCategory 的 scrollTo(0,0) 或浏览器原生 history 恢复覆盖。
        try:
            wk_browser = p.webkit.launch()
        except Exception:
            wk_browser = None
        if wk_browser is not None:
            ctx = wk_browser.new_context(viewport={"width": 390, "height": 844}, service_workers="block")
            page = ctx.new_page()
            page.goto(BASE + "lc", wait_until="load", timeout=60000)
            page.wait_for_selector("#songsContainer .song-item", state="attached", timeout=20000)
            page.wait_for_timeout(400)
            page.evaluate("window.scrollTo(0, 500)")
            page.wait_for_timeout(200)
            page.evaluate("document.querySelectorAll('#songsContainer .song-item')[2].click()")
            page.wait_for_function(
                "() => getComputedStyle(document.getElementById('viewer-view')).display === 'flex'",
                timeout=10000)
            page.wait_for_timeout(500)
            wk_layout = page.evaluate("""() => {
              const sc = document.querySelector('.sheet-container');
              const vc = document.querySelector('.viewer-content');
              return { ov: getComputedStyle(sc).overflowX, ta: getComputedStyle(sc).touchAction,
                       vcOvX: getComputedStyle(vc).overflowX };
            }""")
            if wk_layout["ov"] != "visible" or wk_layout["ta"] != "pan-y" or wk_layout["vcOvX"] != "hidden":
                fail(f"image viewer (webkit): normal mode must not use a horizontal scroll layer, got {wk_layout}")
            page.click("#close-viewer")
            page.wait_for_timeout(1000)
            wk_restored = page.evaluate("window.scrollY")
            if abs(wk_restored - 500) > 2:
                fail(f"image viewer (webkit): list scroll should be restored, got {wk_restored}")
            ctx.close()
            wk_browser.close()

        # 版本没有 JSON 的模式：把 versionScore 临时置空，点「吉他」应回落图片谱
        ctx, page, frame, errs = open_score(browser, "cl/002")
        page.evaluate("VP2UI.versionScore = () => null")
        page.click(".version-toggle-button"); page.wait_for_timeout(250)
        page.click('.version-button:has-text("吉他")')
        try:
            page.wait_for_function("VP2UI.isImage() === true", timeout=8000)
        except Exception:
            fail("version fallback: image mode never became active")
        fb = page.evaluate("""() => ({
          image: VP2UI.isImage(),
          src: (document.getElementById('sheet-image') || {}).getAttribute ? document.getElementById('sheet-image').getAttribute('src') : '' })""")
        if not fb["image"] or "垂怜曲_002" not in fb["src"] or "吉他" not in fb["src"]:
            fail(f"version without JSON: should fall back to the version image, got {fb}")
        hb = page.evaluate("""() => ({
          annot: getComputedStyle(document.getElementById('v2AnnotBarBtn')).display,
          wrap: getComputedStyle(document.getElementById('v2WrapBarBtn')).display })""")
        if hb["annot"] != "none" or hb["wrap"] != "none":
            fail(f"version image fallback: bottom bar must hide 标注/自动换行: {hb}")
        if errs:
            fail("version fallback page errors: " + " | ".join(errs[:3]))
        ctx.close()

        # version JSONs: 吉他 / 贝司 与原谱同一旋律，和弦改为实际音高 / 弦.品记号
        for vkey, label, expect_chord in (("g", "吉他", "Cm"), ("b", "贝司", None)):
            ctx, page, frame, errs = open_score(browser, f"cl/002?v={vkey}")
            info = frame.locator("body").evaluate("""() => ({
              chords: [...document.querySelectorAll('.chordrow span')].filter(s=>s.textContent.trim()).map(s=>s.textContent),
              marks: [...document.querySelectorAll('.fret-mark')].filter(s=>s.textContent.trim()).length,
              clickable: document.querySelectorAll('.chordrow span[data-chord]').length,
              first_clickable: !!(document.querySelector('.chordrow span[data-chord]')||{}).getAttribute,
              capo: document.getElementById('scoreCapo') ? document.getElementById('scoreCapo').textContent : ''
            })""")
            if label == "吉他":
                if not info["chords"] or info["chords"][0] != expect_chord:
                    fail(f"cl002?v=g: first chord {info['chords'][:2]} != {expect_chord}")
                if info["marks"]:
                    fail("cl002?v=g: guitar version must not render fret marks")
                if not info["first_clickable"]:
                    fail("cl002?v=g: chords are not clickable")
            else:
                if info["marks"] != 40 or info["clickable"]:
                    fail(f"cl002?v=b: expected 40 fret marks and no clickable chords ({info})")
                if info["chords"] and info["chords"][0] != "3.3":
                    fail(f"cl002?v=b: first mark {info['chords'][:2]} != '3.3'")
                if any("X" in x for x in info["chords"]):
                    fail(f"cl002?v=b: x must be lowercase: {info['chords'][:6]}")
                page.click("#v2MenuBtn"); page.wait_for_timeout(250)
                page.select_option("#v2Capo", "3"); page.wait_for_timeout(900)
                c3 = frame.locator("body").evaluate("""() => [...document.querySelectorAll('.fret-mark')]
                      .map(s=>s.textContent.trim()).filter(Boolean)""")
                if len(c3) != 40 or c3[:5] != ["3x", "3x", "3x", "4.1", "4x"]:
                    fail(f"cl002?v=b capo 3: {c3[:6]} (n={len(c3)})")
                page.select_option("#v2Capo", "0"); page.wait_for_timeout(500)
            if info["capo"]:
                fail(f"cl002?v={vkey}: capo must default to 0 (badge {info['capo']!r})")
            if errs:
                fail(f"cl002?v={vkey} page errors: " + " | ".join(errs[:3]))
            ctx.close()

        # version switch in the UI: 原谱 -> 吉他 (chords change, URL ?v=g) -> 原谱 (chords gone)
        ctx, page, frame, errs = open_score(browser, "cl/002")
        page.click(".version-toggle-button"); page.wait_for_timeout(250)
        page.click('.version-button:has-text("吉他")'); wait_score_reload(page)
        g = frame.locator("body").evaluate("""() => ({
          first: (document.querySelector('.chordrow span')||{}).textContent || '',
          marks: document.querySelectorAll('.fret-mark').length })""")
        if g["first"] != "Cm" or g["marks"]:
            fail(f"cl002 version switch to 吉他: {g}")
        if "v=g" not in page.url:
            fail(f"cl002 version switch: URL missing ?v=g ({page.url})")
        page.click(".version-toggle-button"); page.wait_for_timeout(250)
        page.click('.version-button:has-text("原谱")'); wait_score_reload(page)
        o = frame.locator("body").evaluate("""() => [...document.querySelectorAll('.chordrow span[data-chord]')]
              .filter(s=>s.textContent.trim()).length""")
        if o:
            fail(f"cl002 switch back to 原谱: still renders {o} chords")
        if "v=" in page.url:
            fail(f"cl002 switch back to 原谱: URL still has version ({page.url})")
        if errs:
            fail("cl002 version switch page errors: " + " | ".join(errs[:3]))
        ctx.close()

        # capo transposes sounding chords back to the printed shapes (Eb - 3 = C)
        ctx, page, frame, errs = open_score(browser, "cl/002?v=g")
        page.click("#v2MenuBtn"); page.wait_for_timeout(250)
        page.select_option("#v2Capo", "3"); page.wait_for_timeout(900)
        capo = frame.locator("body").evaluate("""() => ({
          first: (document.querySelector('.chordrow span')||{}).textContent || '',
          badge: (document.getElementById('scoreCapo')||{}).textContent || '' })""")
        if capo["first"] != "Am" or "Capo 3" not in capo["badge"]:
            fail(f"capo 3 should show the printed capo-3 shape (Am) with badge, got {capo}")
        page.select_option("#v2Capo", "0"); page.wait_for_timeout(500)
        ctx.close()

        # 英文模式：音色选单的群组和选项都应是英文
        ctx, page, frame, errs = open_score(browser, "cl/001")
        page.evaluate("localStorage.setItem('fhj_language','en')")
        page.reload(wait_until="load", timeout=60000)
        page.wait_for_function("() => document.querySelectorAll('#v2Timbre option').length > 0", timeout=20000)
        page.wait_for_timeout(500)
        en_list = page.evaluate(r"""() => ({
          groups: [...document.querySelectorAll('#v2Timbre optgroup')].map(g => g.label),
          opts: [...document.querySelectorAll('#v2Timbre option')].map(o => o.textContent) })""")
        cjk = r"[\u4e00-\u9fff]"
        import re as _re
        bad = [x for x in en_list["groups"] + en_list["opts"] if _re.search(cjk, x)]
        if bad or not en_list["opts"]:
            fail(f"English timbre list should contain no Chinese: {bad[:5]} (n={len(en_list['opts'])})")
        if not any("Piano" in g for g in en_list["groups"]):
            fail(f"English timbre group names missing: {en_list['groups'][:4]}")
        page.evaluate("localStorage.setItem('fhj_language','zh')")
        page.reload(wait_until="load", timeout=60000)
        page.wait_for_function("() => document.querySelectorAll('#v2Timbre option').length > 0", timeout=20000)
        zh_first = page.evaluate("() => document.querySelector('#v2Timbre optgroup').label")
        if zh_first != "钢琴":
            fail(f"Chinese timbre list should return to 钢琴, got {zh_first!r}")
        if errs:
            fail("timbre i18n page errors: " + " | ".join(errs[:3]))
        ctx.close()

        # 优先显示贝司但曲目没有贝司版时，应回落到吉他版；有贝司仍用贝司；无版本用原谱
        ctx, page, frame, errs = open_score(browser, "jt/017")
        for cat, sid, path, want in (("领主咏", "008", "lz/008", "吉他"),
                                     ("垂怜曲", "001", "cl/001", "贝司"),
                                     ("进堂咏", "017", "jt/017", "原谱")):
            page.evaluate("() => { currentState.preferredVersion = '贝司'; }")
            page.evaluate("""([cat, id]) => {
              showSong(cat, Object.assign({}, songsData.categories[cat].songs[id], {id}));
            }""", [cat, sid])
            wait_score_reload(page)
            got = page.evaluate("currentState.currentVersion")
            if got != want:
                fail(f"preferred 贝司 on {path}: currentVersion {got!r} != {want!r}")
            want_v = {"吉他": "?v=g", "贝司": "?v=b", "原谱": ""}[want]
            if want_v not in page.url:
                fail(f"preferred 贝司 on {path}: URL {page.url} missing {want_v!r}")
        if errs:
            fail("preferred fallback page errors: " + " | ".join(errs[:3]))
        ctx.close()

        # 弥撒时段防误触：播放键/点音符在时段内须先确认，非时段不弹确认
        def mass_ctx(fake_iso):
            c = browser.new_context(viewport={"width": 1280, "height": 900}, service_workers="block")
            c.add_init_script(
                "const __R=Date; class __F extends __R { constructor(...a){ "
                "if(a.length===0) super('" + fake_iso + "'); else super(...a); } "
                "static now(){ return new __F().getTime(); } } window.Date=__F;"
            )
            return c

        # 周一至周六 07:30–08:30（2026-11-18 是周三）
        cases = [
            ("weekday 07:45", "2026-11-18T07:45:00", True, True, "#v2QuickPauseBtn"),
            ("sunday 09:15", "2026-11-22T09:15:00", True, True, ".note"),
            ("sunday 20:15", "2026-11-22T20:15:00", True, True, "#v2QuickPauseBtn"),
            ("weekday 08:30 boundary", "2026-11-18T08:30:00", False, False, "#v2QuickPauseBtn"),
            ("weekday noon", "2026-11-18T12:00:00", False, False, "#v2QuickPauseBtn"),
        ]
        for name, iso, quiet, want_dialog, sel in cases:
            ctx = mass_ctx(iso)
            page = ctx.new_page()
            dialogs: list[str] = []
            page.on("dialog", lambda d: (dialogs.append(d.message), d.accept()))
            page.goto(BASE + "cl/001", wait_until="load", timeout=60000)
            wait_score_ready(page)
            fr = page.frame_locator("#v2Frame")
            got = fr.locator("body").evaluate("() => window.__hymn.isMassQuietHour()")
            if got != quiet:
                fail(f"mass guard {name}: isMassQuietHour={got} != {quiet}")
            if sel == ".note":
                fr.locator(sel).first.click(timeout=8000)
            else:
                page.locator(sel).click(timeout=8000)
            page.wait_for_timeout(1000)
            if bool(dialogs) != want_dialog:
                fail(f"mass guard {name}: dialogs={dialogs} want_dialog={want_dialog}")
            if quiet and dialogs and "彌撒" not in dialogs[0]:
                fail(f"mass guard {name}: unexpected confirm text {dialogs[0]!r}")
            ctx.close()

        # 取消确认：不得开始播放
        ctx = mass_ctx("2026-11-18T07:45:00")
        page = ctx.new_page()
        page.on("dialog", lambda d: d.dismiss())
        page.goto(BASE + "cl/001", wait_until="load", timeout=60000)
        wait_score_ready(page)
        page.locator("#v2QuickPauseBtn").click(timeout=8000)
        page.wait_for_timeout(900)
        if page.frame_locator("#v2Frame").locator("body").evaluate("() => window.__hymn.engine.playing"):
            fail("mass guard: dismissed confirm must not start playback")
        ctx.close()

        # 杂志主题：切换、双列/单列布局、查看器控件、与圣诞/默认主题互斥
        legacy_edge_checks(browser)
        highres_checks(browser)
        theme_checks(browser)
        scheme_checks(browser)
        s12_surface_checks(browser)
        polish_checks(browser)
        night_mode_checks(browser)

        browser.close()

    if errors:
        print("FAIL: UI checks")
        for e in errors:
            print(" -", e)
        return 1
    print("OK: UI checks (single voice, slurs, lyrics, accidental, dash)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
