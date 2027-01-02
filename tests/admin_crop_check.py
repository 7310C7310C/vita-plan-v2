#!/usr/bin/env python3
"""Admin image-crop invariants.

- Auto-detection still offers crop only for left/right white margins.
- The modal uses open-source Cropper.js v2 with four edge handles; top/bottom
  handles default to the image edges so vertical cropping is opt-in.
- Applying the crop trims the selected sides and keeps unselected sides intact.
- Esc / keep-original / close resolve the crop promise with null (no hanging).

Usage: python3 tests/admin_crop_check.py http://127.0.0.1:8080/
Requires playwright (pip install playwright && playwright install chromium).
"""
from __future__ import annotations

import re
import sys

from playwright.sync_api import sync_playwright

BASE = (sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8080/").rstrip("/") + "/"
errors: list[str] = []


def check(cond: bool, msg: str) -> None:
    if not cond:
        errors.append(msg)


def open_crop_modal(page, width: int = 600, height: int = 800, left: int = 120, right: int = 480) -> None:
    """Draw a synthetic score (staff lines only between `left` and `right`) and open the crop modal."""
    page.evaluate(
        """async ({width, height, left, right}) => {
            const c = document.createElement('canvas');
            c.width = width;
            c.height = height;
            const ctx = c.getContext('2d');
            ctx.fillStyle = '#fff';
            ctx.fillRect(0, 0, width, height);
            ctx.fillStyle = '#000';
            for (let y = Math.round(height * 0.1); y < height * 0.95; y += 40) {
                ctx.fillRect(left, y, right - left, 2);
            }
            const img = new Image();
            img.src = c.toDataURL('image/png');
            await img.decode();
            window.__cropImg = img;
            window.__cropAuto = imageProcessor.detectCropBounds(img);
            window.__cropPromise = showCropModal(img, window.__cropAuto);
        }""",
        {"width": width, "height": height, "left": left, "right": right},
    )
    page.wait_for_function(
        """() => {
            const sel = document.querySelector('#cropCropper cropper-selection');
            const btn = document.getElementById('cropConfirmBtn');
            return !!(sel && sel.width > 0 && btn && !btn.disabled);
        }""",
        timeout=15000,
    )


def main() -> int:
    with sync_playwright() as p:
        browser = p.chromium.launch(args=["--no-sandbox"])
        page = browser.new_page(viewport={"width": 1400, "height": 1000})
        page.on("pageerror", lambda e: errors.append(f"page error: {e}"))
        page.goto(BASE + "admin/", wait_until="load", timeout=60000)
        page.wait_for_function(
            "() => typeof imageProcessor === 'object' && typeof showCropModal === 'function'"
        )
        check(
            page.evaluate("() => typeof Cropper === 'object' && typeof Cropper.createCropper === 'function'"),
            "Cropper.js must be loaded from the vendored copy",
        )

        # --- 1. Auto-detect: left/right only -------------------------------
        open_crop_modal(page)
        layout = page.evaluate(
            """() => {
                const h = document.getElementById('cropCropper').getBoundingClientRect();
                const c = document.querySelector('.crop-workspace').getBoundingClientRect();
                return {vw: innerWidth, vh: innerHeight,
                        host: {w: h.width, h: h.height, top: h.top, bottom: h.bottom},
                        content: {top: c.top, bottom: c.bottom}};
            }"""
        )
        check(layout["host"]["h"] >= layout["vh"] * 0.9,
              f"crop preview should use almost all viewport height: {layout}")
        check(layout["host"]["w"] >= layout["vw"] * 0.48,
              f"crop preview should be large horizontally too: {layout}")
        check(layout["content"]["top"] >= 0 and layout["content"]["bottom"] <= layout["vh"],
              f"crop modal must fit inside the viewport: {layout}")

        auto = page.evaluate("() => window.__cropAuto")
        check("top" not in auto and "bottom" not in auto, f"auto bounds must not contain top/bottom: {auto}")
        check(100 <= auto.get("left", -1) <= 125, f"auto left unexpected: {auto}")
        check(475 <= auto.get("right", -1) <= 505, f"auto right unexpected: {auto}")
        check(page.evaluate("() => imageProcessor.shouldOfferCrop(window.__cropAuto)") is True,
              "side margins should offer crop")

        # --- 2. Modal: four side handles, top/bottom default at edges --------
        check(page.locator("#cropTopHandle").count() == 0, "legacy top crop handle must be absent")
        check(page.locator("#cropBottomHandle").count() == 0, "legacy bottom crop handle must be absent")
        actions = page.evaluate(
            "() => Array.from(document.querySelectorAll('#cropCropper cropper-handle')).map(h => h.action)"
        )
        check(actions == ["e-resize", "w-resize", "n-resize", "s-resize"],
              f"four side resize handles required: {actions}")
        check(page.locator("#cropCropper .crop-grip").count() == 4,
              "all four handles need a visible grip")
        check(page.locator("#cropCropper .crop-grip-h").count() == 2,
              "top/bottom handles need horizontal grips")
        check(page.evaluate("() => !!document.querySelector('#cropCropper cropper-shade')"),
              "cropper shade must exist")
        info = page.locator("#cropInfo").inner_text()
        check("左 " in info and "上 " in info and "下 " in info, f"crop info unclear: {info!r}")
        default_geom = page.evaluate(
            """() => {
                const s = document.querySelector('#cropCropper cropper-selection');
                const i = document.querySelector('#cropCropper cropper-image');
                const c = document.querySelector('#cropCropper cropper-canvas');
                const ir = i.getBoundingClientRect();
                const cr = c.getBoundingClientRect();
                return {selY: s.y, selH: s.height, imgY: ir.top - cr.top, imgH: ir.height};
            }"""
        )
        check(abs(default_geom["selY"] - default_geom["imgY"]) < 1
              and abs(default_geom["selH"] - default_geom["imgH"]) < 1,
              f"top/bottom must default to the image edges: {default_geom}")

        # --- 3. Drag the full-height left handle (not just center) ----------
        sel_before = page.evaluate(
            "() => { const s=document.querySelector('#cropCropper cropper-selection');"
            " return {x:s.x, y:s.y, w:s.width, h:s.height}; }"
        )
        box = page.locator('#cropCropper cropper-handle[action="w-resize"]').bounding_box()
        check(box is not None and box["width"] >= 30 and box["height"] > 300,
              f"left handle needs a large hit area: {box}")
        if box:
            x = box["x"] + box["width"] / 2
            y = box["y"] + box["height"] * 0.25  # 证明不是只有中点能拖
            page.mouse.move(x, y)
            page.mouse.down()
            page.mouse.move(x + 30, y, steps=6)
            page.mouse.up()
            page.wait_for_timeout(150)
            sel_after = page.evaluate(
                "() => { const s=document.querySelector('#cropCropper cropper-selection');"
                " return {x:s.x, y:s.y, w:s.width, h:s.height}; }"
            )
            check(18 <= sel_before["w"] - sel_after["w"] <= 45,
                  f"drag at 25% height should move ~30px: before={sel_before} after={sel_after}")
            check(abs(sel_after["h"] - sel_before["h"]) < 1,
                  f"side drag must not change height: before={sel_before} after={sel_after}")
            check(abs(sel_after["y"] - sel_before["y"]) < 1,
                  f"side drag must not change y: before={sel_before} after={sel_after}")
            info = page.locator("#cropInfo").inner_text()
            m = re.search(r"左 (\d+)", info)
            scale = page.evaluate(
                "() => document.querySelector('#cropCropper cropper-image').getBoundingClientRect().width / 600"
            )
            check(m is not None and abs(int(m.group(1)) - round(sel_after["x"] / scale)) <= 3,
                  f"crop info should follow drag: {info!r} x={sel_after['x']} scale={scale}")

        # --- 3b. Keyboard fine-tune on the focused handle -------------------
        kb_before = page.evaluate(
            "() => { const s=document.querySelector('#cropCropper cropper-selection');"
            " return {x:s.x, w:s.width, h:s.height}; }"
        )
        page.evaluate(
            """() => document.querySelector('#cropCropper cropper-handle[action="w-resize"]').focus()"""
        )
        page.keyboard.press("ArrowRight")
        page.wait_for_timeout(100)
        kb_after = page.evaluate(
            "() => { const s=document.querySelector('#cropCropper cropper-selection');"
            " return {x:s.x, w:s.width, h:s.height}; }"
        )
        check(abs((kb_after["x"] - kb_before["x"]) - 2) <= 1 and
              abs((kb_before["w"] - kb_after["w"]) - 2) <= 1 and
              abs(kb_after["h"] - kb_before["h"]) < 1,
              f"ArrowRight should nudge left boundary by ~2px: before={kb_before} after={kb_after}")

        # --- 4. Apply: full height, trimmed sides -------------------------
        page.locator("#cropConfirmBtn").click()
        result = page.evaluate(
            """async () => {
                const url = await window.__cropPromise;
                if (!url) return null;
                const img = new Image();
                img.src = url;
                await img.decode();
                return {width: img.width, height: img.height};
            }"""
        )
        check(result is not None, "apply must resolve with a cropped image")
        if result:
            check(result["height"] == 800, f"crop must keep full height, got {result}")
            check(280 <= result["width"] <= 380, f"crop width unexpected: {result}")
        check(page.locator("#cropModal").is_hidden(), "modal must close after apply")
        check(page.evaluate("() => !document.querySelector('#cropCropper cropper-canvas')"),
              "cropper instance must be destroyed after apply")

        # --- 4b. A4 non-integer scale: top/bottom pixels must be intact ----
        page.evaluate(
            """async () => {
                const W = 2480, H = 3508;
                const c = document.createElement('canvas');
                c.width = W; c.height = H;
                const ctx = c.getContext('2d');
                ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H);
                ctx.fillStyle = '#000';
                for (let y = 100; y < 3400; y += 80) ctx.fillRect(200, y, 2080, 4);
                ctx.fillRect(200, 3, 2080, 4);      // 内容顶部黑边
                ctx.fillRect(200, 3500, 2080, 4);   // 内容底部黑边
                const img = new Image();
                img.src = c.toDataURL('image/png');
                await img.decode();
                window.__a4Auto = imageProcessor.detectCropBounds(img);
                window.__a4Promise = showCropModal(img, window.__a4Auto);
            }"""
        )
        page.wait_for_function(
            """() => {
                const sel = document.querySelector('#cropCropper cropper-selection');
                const btn = document.getElementById('cropConfirmBtn');
                return !!(sel && sel.width > 0 && btn && !btn.disabled);
            }""",
            timeout=20000,
        )
        a4 = page.evaluate(
            """async () => {
                const s = document.querySelector('#cropCropper cropper-selection');
                const i = document.querySelector('#cropCropper cropper-image');
                const c = document.querySelector('#cropCropper cropper-canvas');
                const ir = i.getBoundingClientRect();
                const cr = c.getBoundingClientRect();
                const geometry = {y: s.y, h: s.height, imgY: ir.top - cr.top, imgH: ir.height};
                document.getElementById('cropConfirmBtn').click();
                const url = await window.__a4Promise;
                const out = new Image();
                out.src = url;
                await out.decode();
                const cv = document.createElement('canvas');
                cv.width = out.width; cv.height = out.height;
                const cx = cv.getContext('2d');
                cx.drawImage(out, 0, 0);
                const mid = Math.floor(out.width / 2);
                const px = (y) => Array.from(cx.getImageData(mid, y, 1, 1).data);
                return {
                    w: out.width, h: out.height, geometry,
                    top: px(0), topBorder: px(5),
                    bottomBorder: px(3502), last: px(out.height - 1)
                };
            }"""
        )
        check(a4["h"] == 3508, f"A4 crop must keep 3508 rows, got {a4['h']}")
        check(abs(a4["geometry"]["y"] - a4["geometry"]["imgY"]) < 0.6 and
              abs(a4["geometry"]["h"] - a4["geometry"]["imgH"]) < 0.6,
              f"selection must cover the full image height without rounding: {a4['geometry']}")
        check(a4["top"][0] > 200 and a4["top"][1] > 200 and a4["top"][2] > 200,
              f"A4 top row must stay white (no black border): {a4['top']}")
        check(a4["topBorder"][0] < 100, f"A4 top border must be kept: {a4['topBorder']}")
        check(a4["bottomBorder"][0] < 100, f"A4 bottom border must be kept: {a4['bottomBorder']}")
        check(a4["last"][0] > 200 and a4["last"][1] > 200 and a4["last"][2] > 200,
              f"A4 last row must stay white: {a4['last']}")
        check(page.locator("#cropModal").is_hidden(), "A4 modal must close after apply")

        # --- 4c. Drag handles to the image ends: stay inside/visible --------
        open_crop_modal(page)
        wrapper = page.locator("#cropCropper").bounding_box()
        check(wrapper is not None, "cropper wrapper has no box")
        if wrapper:
            # left handle all the way left -> selection stops at image edge, grip visible
            box = page.locator('#cropCropper cropper-handle[action="w-resize"]').bounding_box()
            page.mouse.move(box["x"] + box["width"] / 2, box["y"] + box["height"] / 2)
            page.mouse.down()
            page.mouse.move(box["x"] - 500, box["y"] + box["height"] / 2, steps=10)
            page.mouse.up()
            page.wait_for_timeout(150)
            edge1 = page.evaluate(
                """() => {
                    const s = document.querySelector('#cropCropper cropper-selection');
                    const h = document.querySelector('#cropCropper cropper-handle[action="w-resize"] .crop-grip');
                    return {x: s.x, right: s.x + s.width, grip: h.getBoundingClientRect().toJSON()};
                }"""
            )
            check(abs(edge1["x"]) <= 1, f"left handle must stop at image edge: {edge1}")
            check(edge1["grip"]["left"] >= wrapper["x"] - 1,
                  f"left grip must stay visible at the edge: {edge1} wrapper={wrapper}")

            # right handle all the way right -> full width, grip visible
            box = page.locator('#cropCropper cropper-handle[action="e-resize"]').bounding_box()
            page.mouse.move(box["x"] + box["width"] / 2, box["y"] + box["height"] / 2)
            page.mouse.down()
            page.mouse.move(box["x"] + box["width"] + 500, box["y"] + box["height"] / 2, steps=10)
            page.mouse.up()
            page.wait_for_timeout(150)
            edge2 = page.evaluate(
                """() => {
                    const s = document.querySelector('#cropCropper cropper-selection');
                    const h = document.querySelector('#cropCropper cropper-handle[action="e-resize"] .crop-grip');
                    return {right: s.x + s.width, grip: h.getBoundingClientRect().toJSON()};
                }"""
            )
            check(edge2["grip"]["right"] <= wrapper["x"] + wrapper["width"] + 1,
                  f"right grip must stay visible at the edge: {edge2} wrapper={wrapper}")

            # left handle all the way right -> min width, both grips visible/no overlap
            box = page.locator('#cropCropper cropper-handle[action="w-resize"]').bounding_box()
            page.mouse.move(box["x"] + box["width"] / 2, box["y"] + box["height"] / 2)
            page.mouse.down()
            page.mouse.move(box["x"] + 600, box["y"] + box["height"] / 2, steps=10)
            page.mouse.up()
            page.wait_for_timeout(150)
            narrow = page.evaluate(
                """() => {
                    const s = document.querySelector('#cropCropper cropper-selection');
                    const g = ['e-resize', 'w-resize'].map((action) => {
                        const el = document.querySelector(`#cropCropper cropper-handle[action="${action}"] .crop-grip`);
                        return el.getBoundingClientRect().toJSON();
                    });
                    return {w: s.width, grips: g};
                }"""
            )
            check(narrow["w"] >= 70, f"selection must keep a usable minimum width: {narrow}")
            grips = sorted(narrow["grips"], key=lambda g: g["left"])
            check(len(grips) == 2 and grips[0]["right"] <= grips[1]["left"] + 0.5,
                  f"left/right handles must not overlap at minimum width: {narrow}")
            check(all(g["left"] >= wrapper["x"] - 1 and g["right"] <= wrapper["x"] + wrapper["width"] + 1
                      for g in grips),
                  f"both grips must remain visible at minimum width: {narrow} wrapper={wrapper}")

        page.keyboard.press("Escape")
        page.wait_for_function("() => document.getElementById('cropModal').style.display === 'none'")
        edge_done = page.evaluate("async () => (await window.__cropPromise) === null")
        check(edge_done is True, "edge-drag modal must resolve null on Esc")

        # --- 4d. Vertical handles: default at edges, can crop top/bottom ----
        open_crop_modal(page)
        default_v = page.evaluate(
            """() => {
                const s = document.querySelector('#cropCropper cropper-selection');
                const i = document.querySelector('#cropCropper cropper-image');
                const c = document.querySelector('#cropCropper cropper-canvas');
                const ir = i.getBoundingClientRect();
                const cr = c.getBoundingClientRect();
                return {selY: s.y, selH: s.height, imgY: ir.top - cr.top, imgH: ir.height};
            }"""
        )
        check(abs(default_v["selY"] - default_v["imgY"]) < 1
              and abs(default_v["selH"] - default_v["imgH"]) < 1,
              f"vertical handles must default to the image edges: {default_v}")

        # drag n down 50px at 30% width (horizontal full-width handle)
        box = page.locator('#cropCropper cropper-handle[action="n-resize"]').bounding_box()
        check(box is not None and box["width"] > 300 and box["height"] >= 30,
              f"top handle needs a large horizontal hit area: {box}")
        if box:
            x = box["x"] + box["width"] * 0.3
            y = box["y"] + box["height"] / 2
            page.mouse.move(x, y)
            page.mouse.down()
            page.mouse.move(x, y + 50, steps=8)
            page.mouse.up()
            page.wait_for_timeout(150)
            top_crop = page.evaluate(
                """() => { const s=document.querySelector('#cropCropper cropper-selection');
                    return {y:s.y, h:s.height}; }"""
            )
            check(40 <= top_crop["y"] - default_v["selY"] <= 60,
                  f"top handle should move ~50px: before={default_v} after={top_crop}")
            check(40 <= default_v["selH"] - top_crop["h"] <= 60,
                  f"top drag should shrink height ~50px: before={default_v} after={top_crop}")
            info = page.locator("#cropInfo").inner_text()
            check("上 0" not in info, f"top trim should be shown after drag: {info!r}")

            # drag s up 50px
            box = page.locator('#cropCropper cropper-handle[action="s-resize"]').bounding_box()
            x = box["x"] + box["width"] * 0.7
            y = box["y"] + box["height"] / 2
            page.mouse.move(x, y)
            page.mouse.down()
            page.mouse.move(x, y - 50, steps=8)
            page.mouse.up()
            page.wait_for_timeout(150)
            both_crop = page.evaluate(
                """() => { const s=document.querySelector('#cropCropper cropper-selection');
                    return {y:s.y, h:s.height}; }"""
            )
            check(35 <= top_crop["h"] - both_crop["h"] <= 60,
                  f"bottom drag should shrink height ~50px: before={top_crop} after={both_crop}")

        page.locator("#cropConfirmBtn").click()
        vres = page.evaluate(
            """async () => {
                const url = await window.__cropPromise;
                if (!url) return null;
                const img = new Image();
                img.src = url;
                await img.decode();
                return {width: img.width, height: img.height};
            }"""
        )
        check(vres is not None, "vertical crop must resolve with an image")
        if vres:
            check(650 <= vres["height"] < 800,
                  f"vertical crop height should be reduced: {vres}")
            check(280 <= vres["width"] <= 380, f"vertical crop width should match horizontal selection: {vres}")

        # --- 4e. At min height, left/right handles must still work ---------
        page.set_viewport_size({"width": 1366, "height": 768})
        page.reload(wait_until="load")
        open_crop_modal(page)
        # n down to min, s up to min
        for action, dy in [("n-resize", 500), ("s-resize", -500)]:
            box = page.locator(f'#cropCropper cropper-handle[action="{action}"]').bounding_box()
            x = box["x"] + box["width"] * 0.5
            y = box["y"] + box["height"] / 2
            page.mouse.move(x, y)
            page.mouse.down()
            page.mouse.move(x, y + dy, steps=10)
            page.mouse.up()
            page.wait_for_timeout(150)
        min_h = page.evaluate(
            "() => { const s=document.querySelector('#cropCropper cropper-selection');"
            " return {x:s.x, y:s.y, w:s.width, h:s.height}; }"
        )
        check(abs(min_h["h"] - 118) <= 2, f"vertical minimum should be ~118px: {min_h}")

        # left handle at selection middle must still be draggable
        box = page.locator('#cropCropper cropper-handle[action="w-resize"]').bounding_box()
        x = box["x"] + box["width"] / 2
        y = box["y"] + box["height"] / 2
        page.mouse.move(x, y)
        page.mouse.down()
        page.mouse.move(x + 30, y, steps=6)
        page.mouse.up()
        page.wait_for_timeout(150)
        after_h = page.evaluate(
            "() => { const s=document.querySelector('#cropCropper cropper-selection');"
            " return {x:s.x, y:s.y, w:s.width, h:s.height}; }"
        )
        check(18 <= min_h["w"] - after_h["w"] <= 45,
              f"left handle must still work at min height: before={min_h} after={after_h}")
        check(abs(after_h["h"] - min_h["h"]) < 1 and abs(after_h["y"] - min_h["y"]) < 1,
              f"horizontal drag at min height must not change y/height: before={min_h} after={after_h}")
        page.keyboard.press("Escape")
        page.wait_for_function("() => document.getElementById('cropModal').style.display === 'none'")

        # --- 5. Esc / cancel must resolve null -----------------------------
        check(page.locator("#cropSkipBtn").inner_text().strip() == "取消",
              "bottom bar should offer a clear cancel button")
        open_crop_modal(page)
        page.keyboard.press("Escape")
        page.wait_for_function("() => document.getElementById('cropModal').style.display === 'none'")
        escaped = page.evaluate("async () => (await window.__cropPromise) === null")
        check(escaped is True, "Esc must resolve crop modal with null (keep original)")

        open_crop_modal(page)
        page.locator("#cropSkipBtn").click()
        kept = page.evaluate("async () => (await window.__cropPromise) === null")
        check(kept is True, "cancel button must resolve with null")

        # --- 6. Top/bottom-only white margins must not offer crop ----------
        blank = page.evaluate(
            """async () => {
                const c = document.createElement('canvas');
                c.width = 600;
                c.height = 800;
                const ctx = c.getContext('2d');
                ctx.fillStyle = '#fff';
                ctx.fillRect(0, 0, 600, 800);
                ctx.fillStyle = '#000';
                for (let y = 120; y < 700; y += 40) ctx.fillRect(0, y, 600, 2);
                const img = new Image();
                img.src = c.toDataURL('image/png');
                await img.decode();
                const b = imageProcessor.detectCropBounds(img);
                return {offer: imageProcessor.shouldOfferCrop(b), left: b.left, right: b.right};
            }"""
        )
        check(blank["offer"] is False, f"top/bottom-only margins must not offer crop: {blank}")
        check(blank["left"] == 0 and blank["right"] >= 598,
              f"full-width content must keep left/right untouched: {blank}")

        # --- 7. High-resolution scan: 5px safety margin stays in original px
        hi = page.evaluate(
            """async () => {
                const c = document.createElement('canvas');
                c.width = 3000;
                c.height = 2000;
                const ctx = c.getContext('2d');
                ctx.fillStyle = '#fff';
                ctx.fillRect(0, 0, 3000, 2000);
                ctx.fillStyle = '#000';
                for (let y = 200; y < 1800; y += 50) ctx.fillRect(600, y, 1800, 6);
                const img = new Image();
                img.src = c.toDataURL('image/png');
                await img.decode();
                const b = imageProcessor.detectCropBounds(img);
                const out = imageProcessor.cropImage(img, {
                    left: b.left, right: b.right, top: 0, bottom: img.height
                });
                return {left: b.left, right: b.right, origW: b.origW, origH: b.origH,
                        cropW: out.width, cropH: out.height};
            }"""
        )
        check(hi["left"] == 595,
              f"hi-res left safety margin should be exactly 5px before content: {hi}")
        check(hi["right"] == 2405,
              f"hi-res right edge must include content + 5px (exclusive): {hi}")
        check(hi["cropW"] == 1810 and hi["cropH"] == 2000,
              f"hi-res crop rect should be 2405-595 x 2000: {hi}")

        # --- 8. Short viewports: image + controls must fit inside -----------
        def fit_probe(page):
            return page.evaluate(
                """() => {
                    const c = document.querySelector('.crop-workspace').getBoundingClientRect();
                    const a = document.querySelector('.crop-actions').getBoundingClientRect();
                    const b = document.getElementById('cropConfirmBtn').getBoundingClientRect();
                    const h = document.getElementById('cropCropper').getBoundingClientRect();
                    return {vw: innerWidth, vh: innerHeight,
                            contentTop: c.top, contentBottom: c.bottom,
                            actionsTop: a.top, actionsBottom: a.bottom,
                            buttonTop: b.top, buttonBottom: b.bottom,
                            hostW: h.width, hostH: h.height};
                }"""
            )

        for w, h in [(844, 390), (844, 300), (390, 300), (320, 240)]:
            page.set_viewport_size({"width": w, "height": h})
            page.reload(wait_until="load")
            open_crop_modal(page)
            fit = fit_probe(page)
            tag = f"{w}x{h}"
            check(fit["contentTop"] >= -0.5 and fit["contentBottom"] <= fit["vh"] + 0.5,
                  f"short viewport {tag}: modal content must fit: {fit}")
            check(fit["actionsTop"] >= -0.5 and fit["actionsBottom"] <= fit["vh"] + 0.5,
                  f"short viewport {tag}: actions must be visible: {fit}")
            check(fit["buttonTop"] >= -0.5 and fit["buttonBottom"] <= fit["vh"] + 0.5,
                  f"short viewport {tag}: confirm button must be visible: {fit}")
            check(fit["hostW"] >= 40 and fit["hostH"] >= 40,
                  f"short viewport {tag}: image preview must remain usable: {fit}")
            page.keyboard.press("Escape")

        # --- 9. Resize / orientation: relayout, keep selection inside ------
        page.set_viewport_size({"width": 390, "height": 844})
        page.reload(wait_until="load")
        open_crop_modal(page)
        start_fit = fit_probe(page)
        page.set_viewport_size({"width": 844, "height": 390})
        page.wait_for_function(
            "() => document.getElementById('cropCropper').offsetHeight < 400", timeout=5000
        )
        page.wait_for_timeout(150)
        landscape = page.evaluate(
            """() => {
                const s = document.querySelector('#cropCropper cropper-selection');
                const i = document.querySelector('#cropCropper cropper-image').getBoundingClientRect();
                const c = document.querySelector('#cropCropper cropper-canvas').getBoundingClientRect();
                const a = document.querySelector('.crop-actions').getBoundingClientRect();
                return {vw: innerWidth, vh: innerHeight,
                        actionsBottom: a.bottom,
                        sel: {x: s.x, w: s.width, h: s.height},
                        img: {x: i.left - c.left, w: i.width, h: i.height}};
            }"""
        )
        check(landscape["actionsBottom"] <= landscape["vh"] + 0.5,
              f"resize to landscape: actions must stay visible: {landscape}")
        check(landscape["sel"]["x"] >= landscape["img"]["x"] - 1
              and landscape["sel"]["x"] + landscape["sel"]["w"] <= landscape["img"]["x"] + landscape["img"]["w"] + 1,
              f"resize: selection must stay inside the image: {landscape}")
        check(abs(landscape["sel"]["h"] - landscape["img"]["h"]) <= 1,
              f"resize: selection must still cover full height: {landscape}")

        page.set_viewport_size({"width": 1400, "height": 1000})
        page.wait_for_function(
            "() => document.getElementById('cropCropper').offsetHeight > 700", timeout=5000
        )
        page.wait_for_timeout(150)
        big = fit_probe(page)
        check(big["hostH"] > start_fit["hostH"],
              f"resize larger: preview should grow back: start={start_fit} now={big}")
        check(big["actionsBottom"] <= big["vh"] + 0.5,
              f"resize larger: actions must stay visible: {big}")
        page.keyboard.press("Escape")

        # --- 10. Re-crop after closing: per-image crop button --------------
        page.set_viewport_size({"width": 1400, "height": 1000})
        page.reload(wait_until="load")
        page.wait_for_function("() => typeof renderVersionImageGrid === 'function'")
        page.evaluate(
            """async () => {
                window.updateAddVersionButton = () => {};
                const c = document.createElement('canvas');
                c.width = 1200;
                c.height = 1600;
                const ctx = c.getContext('2d');
                ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, 1200, 1600);
                ctx.fillStyle = '#000';
                for (let y = 160; y < 1520; y += 80) ctx.fillRect(240, y, 720, 4);
                const b64 = c.toDataURL('image/jpeg', 0.9).split(',')[1];
                window.__origB64 = b64;
                window._songEditImages = {'原谱': [b64]};
                window._songEditVersions = ['原谱'];
                const grid = document.createElement('div');
                grid.className = 'image-grid';
                grid.dataset.version = '原谱';
                grid.style.cssText = 'width:360px;position:fixed;top:50px;left:50px;z-index:1;';
                document.body.appendChild(grid);
                renderVersionImageGrid('原谱');
            }"""
        )
        page.wait_for_selector(".slot-crop-btn")
        check(page.locator(".slot-crop-btn").count() == 1, "image slot must offer a crop button")
        check("重新裁剪" in (page.locator(".slot-crop-btn").get_attribute("title") or ""),
              "crop button needs a clear title")
        align = page.evaluate(
            """() => {
                const items = Array.from(document.querySelectorAll('.slot-actions > *'))
                    .map((el) => el.getBoundingClientRect().toJSON());
                return items;
            }"""
        )
        check(len(align) == 3, f"slot actions should have three items: {align}")
        if len(align) == 3:
            check(max(x["top"] for x in align) - min(x["top"] for x in align) <= 1,
                  f"slot action items must share the same top: {align}")
            check(max(x["height"] for x in align) - min(x["height"] for x in align) <= 1,
                  f"slot action items must share the same height: {align}")
            check(max(x["width"] for x in align) - min(x["width"] for x in align) <= 1,
                  f"slot action items must have equal widths: {align}")

        # open, then close accidentally -> image unchanged
        page.locator(".slot-crop-btn").click()
        page.wait_for_function(
            """() => {
                const sel = document.querySelector('#cropCropper cropper-selection');
                const btn = document.getElementById('cropConfirmBtn');
                return !!(sel && sel.width > 0 && btn && !btn.disabled);
            }""",
            timeout=15000,
        )
        crop_info = page.locator("#cropInfo").inner_text()
        check("上 0" in crop_info and "下 0" in crop_info,
              f"re-crop modal should default to full height: {crop_info!r}")
        page.keyboard.press("Escape")
        page.wait_for_function("() => document.getElementById('cropModal').style.display === 'none'")
        unchanged = page.evaluate(
            "() => window._songEditImages['原谱'][0] === window.__origB64"
        )
        check(unchanged is True, "closing the re-crop modal must keep the original image")

        # reopen and crop: thumbnail / stored image should be narrower
        page.locator(".slot-crop-btn").click()
        page.wait_for_function(
            """() => {
                const sel = document.querySelector('#cropCropper cropper-selection');
                const btn = document.getElementById('cropConfirmBtn');
                return !!(sel && sel.width > 0 && btn && !btn.disabled);
            }""",
            timeout=15000,
        )
        page.locator("#cropConfirmBtn").click()
        page.wait_for_function(
            """() => {
                const img = document.querySelector('.image-grid .uploaded-thumb');
                return img && img.complete && img.naturalWidth > 0 && img.naturalWidth < 1200;
            }""",
            timeout=20000,
        )
        recrop = page.evaluate(
            """() => {
                const img = document.querySelector('.image-grid .uploaded-thumb');
                return {w: img.naturalWidth, h: img.naturalHeight,
                        changed: window._songEditImages['原谱'][0] !== window.__origB64};
            }"""
        )
        check(recrop["changed"] is True, f"re-crop must update the stored image: {recrop}")
        check(recrop["w"] < 1200 and recrop["h"] == 1600,
              f"re-crop should trim sides and keep height: {recrop}")

        # --- 11. Async crop race: deleting another image must not miswrite -
        page.set_viewport_size({"width": 1400, "height": 1000})
        page.reload(wait_until="load")
        page.wait_for_function("() => typeof renderVersionImageGrid === 'function'")
        page.evaluate(
            """async () => {
                window.updateAddVersionButton = () => {};
                const make = (color) => {
                    const c = document.createElement('canvas');
                    c.width = 1200; c.height = 1600;
                    const ctx = c.getContext('2d');
                    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, 1200, 1600);
                    ctx.fillStyle = '#000';
                    for (let y = 160; y < 1520; y += 80) ctx.fillRect(240, y, 720, 4);
                    ctx.fillStyle = color; ctx.fillRect(240, 40, 720, 60);
                    return c.toDataURL('image/jpeg', 0.9).split(',')[1];
                };
                const A = make('#d00'), B = make('#0d0'), C = make('#00d');
                window.__A = A; window.__B = B; window.__C = C;
                window._songEditImages = {'原谱': [A, B, C]};
                window._songEditVersions = ['原谱'];
                const orig = imageProcessor.toJpegBlob.bind(imageProcessor);
                imageProcessor.toJpegBlob = async (...args) => {
                    await new Promise((r) => setTimeout(r, 1200));
                    return orig(...args);
                };
                const grid = document.createElement('div');
                grid.className = 'image-grid';
                grid.dataset.version = '原谱';
                grid.style.cssText = 'width:360px;position:fixed;top:50px;left:50px;z-index:1;';
                document.body.appendChild(grid);
                renderVersionImageGrid('原谱');
            }"""
        )
        page.wait_for_selector(".slot-crop-btn")
        # crop second image (B)
        page.locator(".slot-crop-btn").nth(1).click()
        page.wait_for_function(
            """() => {
                const sel = document.querySelector('#cropCropper cropper-selection');
                const btn = document.getElementById('cropConfirmBtn');
                return !!(sel && sel.width > 0 && btn && !btn.disabled);
            }""",
            timeout=15000,
        )
        page.locator("#cropConfirmBtn").click()
        # immediately delete first image (A) while crop compression is delayed
        page.locator(".slot-delete-btn").nth(0).click()
        page.wait_for_selector("#modalConfirm")
        page.locator("#modalConfirm").click()
        page.wait_for_function(
            """() => {
                const l = window._songEditImages['原谱'];
                return !!(l && l.length === 2 && l[1] === window.__C && l[0] !== window.__B);
            }""",
            timeout=15000,
        )
        race = page.evaluate(
            """async () => {
                const l = window._songEditImages['原谱'];
                const dims = async (b64) => {
                    const im = new Image();
                    im.src = 'data:image/jpeg;base64,' + b64;
                    await im.decode();
                    return [im.width, im.height];
                };
                return {n: l.length, first: await dims(l[0]), second: await dims(l[1]),
                        cKept: l[1] === window.__C, bChanged: l[0] !== window.__B};
            }"""
        )
        check(race["n"] == 2 and race["cKept"] is True,
              f"deleting A during crop must keep C, not duplicate B: {race}")
        check(race["bChanged"] is True, f"crop of B must be written: {race}")
        check(race["first"][0] < 1200 and race["first"][1] == 1600,
              f"the cropped B must occupy A's old slot: {race}")
        check(race["second"] == [1200, 1600], f"C must stay untouched: {race}")

        # --- 12. Replace a not-yet-loaded slot while deleting another ------
        page.reload(wait_until="load")
        page.wait_for_function("() => typeof renderVersionImageGrid === 'function'")
        page.evaluate(
            """async () => {
                window.updateAddVersionButton = () => {};
                const make = (color) => {
                    const c = document.createElement('canvas');
                    c.width = 1200; c.height = 1600;
                    const ctx = c.getContext('2d');
                    ctx.fillStyle = color; ctx.fillRect(0, 0, 1200, 1600);
                    return c.toDataURL('image/jpeg', 0.9).split(',')[1];
                };
                const A = make('#d00'), C = make('#00d');
                window.__A = A; window.__C = C;
                window._songEditImages = {'原谱': [A, null, C]};
                window._songEditVersions = ['原谱'];
                const orig = imageProcessor.processFile.bind(imageProcessor);
                imageProcessor.processFile = async (...args) => {
                    await new Promise((r) => setTimeout(r, 1200));
                    return orig(...args);
                };
                const grid = document.createElement('div');
                grid.className = 'image-grid';
                grid.dataset.version = '原谱';
                grid.style.cssText = 'width:360px;position:fixed;top:50px;left:50px;z-index:1;';
                document.body.appendChild(grid);
                renderVersionImageGrid('原谱');

                // prepare a full-width replacement image (no auto-crop prompt)
                const rc = document.createElement('canvas');
                rc.width = 1200; rc.height = 1600;
                const rx = rc.getContext('2d');
                rx.fillStyle = '#0a0'; rx.fillRect(0, 0, 1200, 1600);
                const blob = await new Promise((r) => rc.toBlob(r, 'image/png'));
                const file = new File([blob], 'replace.png', {type: 'image/png'});
                const input = document.querySelectorAll('.slot-file-input')[1];
                const dt = new DataTransfer();
                dt.items.add(file);
                input.files = dt.files;
                input.dispatchEvent(new Event('change', {bubbles: true}));
            }"""
        )
        # delete A while processFile is delayed
        page.locator(".slot-delete-btn").nth(0).click()
        page.wait_for_selector("#modalConfirm")
        page.locator("#modalConfirm").click()
        page.wait_for_function(
            """() => {
                const l = window._songEditImages['原谱'];
                return !!(l && l.length === 2 && l[1] === window.__C
                          && l[0] && l[0] !== window.__A);
            }""",
            timeout=15000,
        )
        replace_race = page.evaluate(
            """async () => {
                const l = window._songEditImages['原谱'];
                const dims = async (b64) => {
                    const im = new Image();
                    im.src = 'data:image/jpeg;base64,' + b64;
                    await im.decode();
                    return [im.width, im.height];
                };
                return {n: l.length, first: await dims(l[0]), second: await dims(l[1]),
                        cKept: l[1] === window.__C};
            }"""
        )
        check(replace_race["n"] == 2 and replace_race["cKept"] is True,
              f"replacing a blank slot must relocate after A deletion, not overwrite C: {replace_race}")
        check(replace_race["first"] == [1200, 1600],
              f"the replacement image should occupy the blank slot: {replace_race}")
        check(replace_race["second"] == [1200, 1600],
              f"C must stay untouched: {replace_race}")

        # --- 5. 站点主题：HTML body class 读写 + 设置下拉 --------------------
        ctx2 = browser.new_context(viewport={"width": 1400, "height": 1000})
        page2 = ctx2.new_page()
        page2.goto(BASE + "admin/", wait_until="load", timeout=60000)
        page2.wait_for_function(
            "() => typeof setThemeInHtml === 'function' && typeof themeFromHtml === 'function'"
        )
        theme_cases = page2.evaluate(
            """() => {
                const cases = [
                    ['<html><body><main></main></body></html>', 'default'],
                    ['<html><body><main></main></body></html>', 'christmas'],
                    ['<html><body><main></main></body></html>', 's12'],
                    ['<html><body class="christmas-theme"><main></main></body></html>', 'default'],
                    ['<html><body class="foo christmas-theme bar"><main></main></body></html>', 'default'],
                    ['<html><body class="foo christmas-theme bar"><main></main></body></html>', 'christmas'],
                    ['<html><body class="magazine-theme"><main></main></body></html>', 'christmas'],
                    ['<html><body class="warm-theme"><main></main></body></html>', 'default'],
                    ['<html><body class="magazine-theme-x"><main></main></body></html>', 'default'],
                    ['<html><body data-x="1" class="foo christmas-theme bar"><main></main></body></html>', 'christmas'],
                    ['<html><body class="scheme-theme scheme-s12"><main></main></body></html>', 'default'],
                    ['<html><body class="scheme-theme scheme-s12"><main></main></body></html>', 's12'],
                    ['<html><body><main></main></body></html>', 'christmas-classic'],
                    ['<html><body class="scheme-theme scheme-s12 christmas-theme"><main></main></body></html>', 'christmas-classic'],
                ];
                return cases.map(([html, theme]) => {
                    const out = setThemeInHtml(html, theme);
                    return {out, back: themeFromHtml(out)};
                });
            }"""
        )
        check([c["back"] for c in theme_cases] ==
              ["default", "christmas", "s12", "default", "default", "christmas", "christmas",
               "default", "default", "christmas", "default", "s12",
               "christmas-classic", "christmas-classic"],
              f"setThemeInHtml/themeFromHtml round-trip failed: {theme_cases}")
        check("scheme-theme scheme-s12" in theme_cases[2]["out"],
              f"s12 theme must add scheme classes: {theme_cases[2]}")
        check("foo bar" in theme_cases[4]["out"] and "christmas-theme" not in theme_cases[4]["out"],
              f"default theme must preserve other classes and remove christmas class: {theme_cases[4]}")
        check("<body>" in theme_cases[3]["out"],
              f"default theme should remove theme class: {theme_cases[3]}")
        check("magazine-theme-x" in theme_cases[8]["out"],
              f"substring class must not be partially removed: {theme_cases[8]}")
        out9 = theme_cases[9]["out"]
        check('data-x="1"' in out9 and "foo bar" in out9 and "scheme-s12" in out9
              and "christmas-theme" in out9,
              f"other body attrs/classes must be preserved and christmas must keep s12 base: {theme_cases[9]}")
        check("magazine-theme" not in theme_cases[6]["out"] and "scheme-s12" not in theme_cases[10]["out"],
              f"old theme classes must be cleared on publish: {theme_cases}")
        check("christmas-theme" in theme_cases[12]["out"] and "scheme-s12" not in theme_cases[12]["out"],
              f"classic christmas must write only christmas-theme: {theme_cases[12]}")
        check("scheme-s12" not in theme_cases[13]["out"] and "christmas-theme" in theme_cases[13]["out"],
              f"classic publish must downgrade a new-christmas body: {theme_cases[13]}")

        prepared = page2.evaluate(
            """() => {
                const staticLink = '    <link rel="stylesheet" href="assets/css/theme-s12.css?v=1">';
                const src = '<!DOCTYPE html><html><head>' + String.fromCharCode(10) + staticLink + String.fromCharCode(10) + '</head><body class="scheme-theme scheme-s12"></body></html>';
                const srcHr = '<!DOCTYPE html><html><head>' + String.fromCharCode(10) + staticLink + String.fromCharCode(10) + '    <link rel="stylesheet" href="assets/css/highres.css?v=2">' + String.fromCharCode(10) + '    <link rel="stylesheet" href="assets/css/night.css?v=1">' + String.fromCharCode(10) + '</head><body class="scheme-theme scheme-s12"></body></html>';
                const hrOut = prepareIndexTheme(srcHr, 's12', '9');
                return {def: prepareIndexTheme(src, 'default', '9'), s12: prepareIndexTheme(src, 's12', '9'),
                        hr: hrOut, hrOrder: hrOut.indexOf('theme-s12.css?v=9') < hrOut.indexOf('highres.css?v=2')};
            }"""
        )
        check(prepared["def"].count('theme-s12.css?v=9') == 1 and 'theme-s12.css?v=1' not in prepared["def"],
              f"default publish must keep exactly one fresh s12 link: {prepared['def']}")
        check(prepared["s12"].count('theme-s12.css?v=9') == 1 and 'theme-s12.css?v=1' not in prepared["s12"],
              f"s12 publish must keep exactly one fresh s12 link: {prepared['s12']}")
        hr_html = prepared["hr"]
        check(prepared["hrOrder"] and hr_html.count('theme-s12.css?v=9') == 1
              and hr_html.count('highres.css?v=2') == 1
              and hr_html.index('highres.css?v=2') < hr_html.index('night.css?v=1'),
              f"publish must keep theme-s12 before highres.css (and highres before night): {hr_html}")

        page2.evaluate(
            """() => {
                document.getElementById('loginView').style.display = 'none';
                const m = document.getElementById('mainView');
                m.style.display = 'block';
                m.classList.add('active');
                const ov = document.getElementById('mainLoadingOverlay');
                if (ov) ov.style.display = 'none';
                appState.originalIndexHtml = '<html><body class="scheme-theme scheme-s12 christmas-theme"></body></html>';
                appState.workingIndexHtml = appState.originalIndexHtml;
                appState.siteTheme = themeFromHtml(appState.originalIndexHtml);
                appState.pendingChanges = [];
                appState.pendingImageOps = [];
                appState.workingSongsData = {weeklySongs: {updateDate: 'x', songs: []}, categories: {}};
                renderSettings();
            }"""
        )
        page2.wait_for_selector("#themeSelect", state="visible", timeout=10000)
        check(page2.input_value("#themeSelect") == "christmas",
              "admin theme select must reflect the current Christmas theme")
        check(page2.evaluate("() => [...document.querySelectorAll('#themeSelect option')].map(o => o.value)") ==
              ["default", "s12", "christmas", "christmas-classic"],
              "admin theme select must offer default/s12/christmas/classic")
        page2.select_option("#themeSelect", "s12")
        page2.wait_for_timeout(250)
        changed = page2.evaluate(
            "() => ({theme: appState.siteTheme, pending: appState.pendingChanges.map(c => c.description)})"
        )
        check(changed["theme"] == "s12", f"admin theme select did not update state: {changed}")
        check(any("圆笺" in d for d in changed["pending"]),
              f"admin theme change missing pending record: {changed}")
        page2.select_option("#themeSelect", "christmas")
        page2.wait_for_timeout(250)
        reverted = page2.evaluate(
            "() => ({theme: appState.siteTheme, pending: appState.pendingChanges.length})"
        )
        check(reverted["theme"] == "christmas" and reverted["pending"] == 0,
              f"admin theme net-zero detection failed: {reverted}")

        # 经典圣诞 HTML 必须读成 christmas-classic，并在下拉中选中
        page2.evaluate("""() => {
            appState.originalIndexHtml = '<html><body class="christmas-theme"></body></html>';
            appState.workingIndexHtml = appState.originalIndexHtml;
            appState.siteTheme = themeFromHtml(appState.originalIndexHtml);
            appState.pendingChanges = [];
            appState.pendingImageOps = [];
            renderSettings();
        }""")
        page2.wait_for_timeout(200)
        check(page2.evaluate("() => appState.siteTheme") == "christmas-classic",
              "classic christmas body must be read as christmas-classic")
        check(page2.input_value("#themeSelect") == "christmas-classic",
              "admin theme select must reflect the classic Christmas theme")

        # 旧版圣诞开关草稿：回退到默认主题时必须清掉 settings:christmas
        page2.evaluate("""() => {
            appState.originalIndexHtml = '<html><body></body></html>';
            appState.workingIndexHtml = appState.originalIndexHtml;
            appState.siteTheme = 'default';
            appState.pendingChanges = [{type: 'settings', description: '开启圣诞主题',
                                        _dedupKey: 'settings:christmas', time: 1}];
            appState.pendingImageOps = [];
            renderSettings();
        }""")
        page2.select_option("#themeSelect", "christmas")
        page2.wait_for_timeout(150)
        page2.select_option("#themeSelect", "default")
        page2.wait_for_timeout(150)
        legacy = page2.evaluate("() => ({theme: appState.siteTheme, pending: appState.pendingChanges})")
        check(legacy["theme"] == "default" and legacy["pending"] == [],
              f"legacy settings:christmas must be cleared on net-zero: {legacy}")

        # 旧草稿 siteTheme 一律归一为默认
        for old_theme in ("magazine", "warm", "serene", "editorial", "amber", "qinglan"):
            page2.evaluate("""(t) => {
                appState.originalIndexHtml = '<html><body></body></html>';
                appState.workingIndexHtml = appState.originalIndexHtml;
                appState.siteTheme = t;
                appState.pendingChanges = [];
                appState.pendingImageOps = [];
                renderSettings();
            }""", old_theme)
            page2.wait_for_timeout(120)
            check(page2.input_value("#themeSelect") == "default",
                  f"legacy siteTheme {old_theme} must display default: {page2.input_value('#themeSelect')}")
        ctx2.close()

        # --- 13. Theme helpers: Christmas is based on s12 -----------------
        page.set_viewport_size({"width": 1400, "height": 1000})
        page.reload(wait_until="load")
        page.wait_for_function(
            "() => typeof themeFromHtml === 'function' && typeof setThemeInHtml === 'function'"
        )
        theme = page.evaluate(
            """() => ({
                fromChristmas: themeFromHtml('<body class="scheme-theme scheme-s12 christmas-theme">'),
                fromClassic: themeFromHtml('<body class="christmas-theme">'),
                fromS12: themeFromHtml('<body class="scheme-theme scheme-s12">'),
                fromDefault: themeFromHtml('<body class="x">'),
                outChristmas: setThemeInHtml('<body class="x">', 'christmas'),
                outClassic: setThemeInHtml('<body class="scheme-theme scheme-s12 christmas-theme">', 'christmas-classic'),
                outS12: setThemeInHtml('<body class="x">', 's12'),
                outDefault: setThemeInHtml('<body class="scheme-theme scheme-s12 christmas-theme">', 'default')
            })"""
        )
        check(theme["fromChristmas"] == "christmas" and theme["fromClassic"] == "christmas-classic"
              and theme["fromS12"] == "s12" and theme["fromDefault"] == "default",
              f"themeFromHtml must distinguish new/classic christmas and s12: {theme}")
        check("scheme-s12" in theme["outChristmas"] and "christmas-theme" in theme["outChristmas"],
              f"publishing christmas must keep the s12 base classes: {theme}")
        check("scheme-s12" not in theme["outClassic"] and "christmas-theme" in theme["outClassic"],
              f"publishing classic christmas must drop the s12 base: {theme}")
        check("scheme-s12" in theme["outS12"] and "christmas-theme" not in theme["outS12"],
              f"publishing s12 must not add christmas-theme: {theme}")
        check("scheme-s12" not in theme["outDefault"] and "christmas-theme" not in theme["outDefault"],
              f"publishing default must remove theme classes: {theme}")

        browser.close()

    if errors:
        print("FAIL: admin crop checks")
        for e in errors:
            print(" -", e)
        return 1
    print("OK: admin crop checks (Cropper.js, four edge handles, default full height, A4 pixels)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
