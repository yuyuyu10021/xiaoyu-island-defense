#!/usr/bin/env python3
"""
《小鱼岛守卫战 · Word Knight》Playwright 5 场景全端自动化验收脚本
- 支持 --url (默认 http://127.0.0.1:8915) 与 --file 开关
- 校验 file:/// 直开、桌面 1280x800、iPad 1024x768、手机横屏 844x390、手机竖屏 390x844
- 捕获 console error / pageerror / HTTP >= 400 / requestfailed
- 截图输出至 D:\\aijiaoyu\\xiaoyu-island-defense\\verify_shots\\
"""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path
from typing import Any

from playwright.sync_api import Browser, BrowserContext, Page, sync_playwright

EDGE_PATH = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
PROJECT_DIR = Path(__file__).resolve().parent
SHOTS_DIR = PROJECT_DIR / "verify_shots"


def attach_error_listeners(page: Page, bucket: dict[str, list[str]]) -> None:
    page.on(
        "console",
        lambda msg: bucket["console_errors"].append(msg.text)
        if msg.type == "error"
        else None,
    )
    page.on("pageerror", lambda err: bucket["page_errors"].append(str(err)))
    page.on(
        "response",
        lambda res: bucket["http_errors"].append(f"{res.status} {res.url}")
        if res.status >= 400
        else None,
    )
    page.on(
        "requestfailed",
        lambda req: bucket["request_failed"].append(
            f"{req.url} ({req.failure or 'failed'})"
        ),
    )


def new_error_bucket() -> dict[str, list[str]]:
    return {
        "console_errors": [],
        "page_errors": [],
        "http_errors": [],
        "request_failed": [],
    }


def has_any_errors(bucket: dict[str, list[str]]) -> bool:
    return any(len(v) > 0 for v in bucket.values())


def check_no_horizontal_overflow(page: Page) -> dict[str, Any]:
    return page.evaluate(
        """() => {
            const sw = document.documentElement.scrollWidth;
            const iw = window.innerWidth;
            return { scrollWidth: sw, innerWidth: iw, ok: sw <= iw + 1 };
        }"""
    )


def check_hud_layout(page: Page) -> dict[str, Any]:
    return page.evaluate(
        """() => {
            const ids = ['hud-left-card', 'hud-center-card', 'hud-right-card'];
            const rects = {};
            for (const id of ids) {
                const el = document.getElementById(id);
                if (!el) continue;
                const r = el.getBoundingClientRect();
                if (r.width > 0 && r.height > 0) {
                    rects[id] = {
                        left: Math.round(r.left),
                        top: Math.round(r.top),
                        right: Math.round(r.right),
                        bottom: Math.round(r.bottom),
                        width: Math.round(r.width),
                        height: Math.round(r.height),
                    };
                }
            }
            const names = Object.keys(rects);
            const overlaps = [];
            for (let i = 0; i < names.length; i++) {
                for (let j = i + 1; j < names.length; j++) {
                    const a = rects[names[i]];
                    const b = rects[names[j]];
                    const overlapX = Math.min(a.right, b.right) - Math.max(a.left, b.left);
                    const overlapY = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
                    if (overlapX > 0 && overlapY > 0) {
                        overlaps.push(`${names[i]}<->${names[j]} (${overlapX}x${overlapY})`);
                    }
                }
            }
            const outOfBounds = [];
            for (const [id, r] of Object.entries(rects)) {
                if (r.left < -1 || r.top < -1 || r.right > window.innerWidth + 1 || r.bottom > window.innerHeight + 1) {
                    outOfBounds.push(id);
                }
            }
            return {
                rects,
                overlaps,
                outOfBounds,
                ok: overlaps.length === 0 && outOfBounds.length === 0,
            };
        }"""
    )


def check_canvas_aspect(page: Page) -> dict[str, Any]:
    return page.evaluate(
        """() => {
            const stage = document.getElementById('canvas-stage');
            const canvas = document.getElementById('game-canvas');
            if (!stage || !canvas) return { ok: false, reason: 'missing canvas' };
            const sr = stage.getBoundingClientRect();
            const cr = canvas.getBoundingClientRect();
            const stageRatio = sr.width / Math.max(1, sr.height);
            const canvasRatio = cr.width / Math.max(1, cr.height);
            const internalRatio = canvas.width / Math.max(1, canvas.height);
            const diffCssPct = (Math.abs(stageRatio - canvasRatio) / Math.max(0.01, stageRatio)) * 100;
            const diffBufPct = (Math.abs(canvasRatio - internalRatio) / Math.max(0.01, canvasRatio)) * 100;
            return {
                stage: [Math.round(sr.width), Math.round(sr.height)],
                canvasCss: [Math.round(cr.width), Math.round(cr.height)],
                canvasBuf: [canvas.width, canvas.height],
                diffCssPct: Number(diffCssPct.toFixed(2)),
                diffBufPct: Number(diffBufPct.toFixed(2)),
                ok: diffCssPct < 3 && diffBufPct < 3,
            };
        }"""
    )


def run_file_scenario(browser: Browser) -> dict[str, Any]:
    bucket = new_error_bucket()
    context = browser.new_context(viewport={"width": 1280, "height": 800})
    page = context.new_page()
    attach_error_listeners(page, bucket)

    file_url = (PROJECT_DIR / "index.html").resolve().as_uri()
    page.goto(file_url, wait_until="load")
    page.wait_for_timeout(450)

    audio_map_size = page.evaluate("() => window.__xiaoyuDebug?.getWordAudioMapSize?.() || 0")
    portrait_ok = page.evaluate(
        """() => {
            const img = document.querySelector('.hero-portrait');
            return Boolean(img && img.complete && img.naturalWidth > 0);
        }"""
    )
    overflow = check_no_horizontal_overflow(page)

    page.click("#btn-start-game")
    page.wait_for_timeout(550)

    play_active = page.evaluate("() => document.getElementById('screen-play')?.classList.contains('active')")
    snap = page.evaluate("() => window.__xiaoyuDebug?.getSnapshot?.() || null")

    context.close()
    passed = (
        audio_map_size == 133
        and portrait_ok
        and overflow["ok"]
        and bool(play_active)
        and snap is not None
        and not has_any_errors(bucket)
    )
    return {
        "name": "1_file_protocol_1280x800",
        "passed": passed,
        "wordAudioMapSize": audio_map_size,
        "portraitLoaded": portrait_ok,
        "overflow": overflow,
        "playActive": play_active,
        "phase": snap.get("phase") if isinstance(snap, dict) else None,
        "errors": bucket,
    }


def run_desktop_http_scenario(browser: Browser, url: str) -> dict[str, Any]:
    bucket = new_error_bucket()
    context = browser.new_context(viewport={"width": 1280, "height": 800})
    page = context.new_page()
    attach_error_listeners(page, bucket)

    mp3_responses: list[dict[str, Any]] = []
    page.on(
        "response",
        lambda res: mp3_responses.append({"url": res.url, "status": res.status})
        if ".mp3" in res.url.lower()
        else None,
    )

    page.goto(url, wait_until="networkidle")
    page.wait_for_timeout(350)
    lobby_overflow = check_no_horizontal_overflow(page)
    page.screenshot(path=str(SHOTS_DIR / "01_lobby_desktop.png"))

    # 点击开始守岛冒险，等待 550ms 断言开局静默不吵
    page.click("#btn-start-game")
    page.wait_for_timeout(550)
    silent_audio = page.evaluate("() => window.__xiaoyuDebug?.getAudioState?.() || {}")
    silent_ok = silent_audio.get("speakCount", -1) == 0
    page.screenshot(path=str(SHOTS_DIR / "02_day_battle_desktop.png"))

    # 点击「听发音」按钮，断言触发 .mp3 HTTP 200/206 且 speakCount >= 1
    page.click("#btn-speak-word")
    page.wait_for_timeout(650)
    after_speak_audio = page.evaluate("() => window.__xiaoyuDebug?.getAudioState?.() || {}")
    speak_ok = after_speak_audio.get("speakCount", 0) >= 1 and any(
        r["status"] in (200, 206) for r in mp3_responses
    )

    # 连续命中正确目标以验证木/晶/连击即时增长，并攒够建造+升级资源
    before_snap = page.evaluate("() => window.__xiaoyuDebug.getSnapshot()")
    before_wood = before_snap.get("wood", 0)
    before_crystal = before_snap.get("crystal", 0)

    for _ in range(3):
        page.evaluate("() => window.__xiaoyuDebug.hitTarget('correct')")
        page.wait_for_timeout(200)

    after_correct_snap = page.evaluate("() => window.__xiaoyuDebug.getSnapshot()")
    collect_ok = (
        after_correct_snap.get("wood", 0) > before_wood
        and after_correct_snap.get("crystal", 0) > before_crystal
        and after_correct_snap.get("combo", 0) >= 1
    )

    # 故意命中错误目标 1 次，断言出现错词反馈提示且错词数 >= 1
    page.evaluate("() => window.__xiaoyuDebug.hitTarget('wrong')")
    page.wait_for_timeout(260)
    wrong_banner_visible = page.evaluate(
        "() => !document.getElementById('wrong-feedback-banner')?.classList.contains('hidden')"
    )
    mem_stats = page.evaluate("() => window.__xiaoyuDebug.getMemoryStats()")
    wrong_ok = bool(wrong_banner_visible) and mem_stats.get("wrongCount", 0) >= 1

    # 再补 3 次正确词确保木/晶充足，随后传送至 3 个基座建造并升级
    for _ in range(3):
        page.evaluate("() => window.__xiaoyuDebug.hitTarget('correct')")
        page.wait_for_timeout(180)

    page.evaluate("() => window.__xiaoyuDebug.teleport(1200, 560)")
    page.wait_for_timeout(140)
    page.keyboard.press("2")
    page.wait_for_timeout(220)

    page.evaluate("() => window.__xiaoyuDebug.teleport(1200, 1040)")
    page.wait_for_timeout(140)
    page.keyboard.press("1")
    page.wait_for_timeout(220)

    page.evaluate("() => window.__xiaoyuDebug.teleport(1010, 620)")
    page.wait_for_timeout(140)
    page.keyboard.press("3")
    page.wait_for_timeout(220)
    page.keyboard.press("e")
    page.wait_for_timeout(260)

    build_snap = page.evaluate("() => window.__xiaoyuDebug.getSnapshot()")
    buildings = build_snap.get("buildings", []) if isinstance(build_snap, dict) else []
    build_ok = len(buildings) >= 3
    page.screenshot(path=str(SHOTS_DIR / "03_build_and_day_desktop.png"))

    # 切入第 1 夜
    page.evaluate("() => window.__xiaoyuDebug.forcePhase(1, 'night')")
    page.wait_for_timeout(2000)
    night1_snap = page.evaluate("() => window.__xiaoyuDebug.getSnapshot()")
    page.screenshot(path=str(SHOTS_DIR / "04_night_defense_desktop.png"))

    # 切入第 3 夜 Boss 战
    page.evaluate("() => window.__xiaoyuDebug.forcePhase(3, 'night')")
    page.wait_for_timeout(900)
    page.screenshot(path=str(SHOTS_DIR / "05_boss_night3_desktop.png"))

    # 击倒 Boss 与夜3余怪触发胜利结算弹窗
    for _ in range(30):
        modal_open = page.evaluate(
            "() => !document.getElementById('modal-result')?.classList.contains('hidden')"
        )
        if modal_open:
            break
        hit_boss = page.evaluate("() => window.__xiaoyuDebug.hitTarget('boss')")
        if not hit_boss:
            page.evaluate("() => window.__xiaoyuDebug.hitTarget('enemy')")
        page.wait_for_timeout(160)

    page.wait_for_timeout(350)
    victory_modal_open = page.evaluate(
        "() => !document.getElementById('modal-result')?.classList.contains('hidden')"
    )
    wrong_cards_count = page.evaluate(
        "() => document.querySelectorAll('#result-wrong-list .wrong-word-card').length"
    )
    page.screenshot(path=str(SHOTS_DIR / "06_victory_result_desktop.png"))

    context.close()
    passed = (
        lobby_overflow["ok"]
        and silent_ok
        and speak_ok
        and collect_ok
        and wrong_ok
        and build_ok
        and night1_snap.get("phase") == "night"
        and bool(victory_modal_open)
        and wrong_cards_count >= 1
        and not has_any_errors(bucket)
    )
    return {
        "name": "2_desktop_http_1280x800",
        "passed": passed,
        "lobbyOverflow": lobby_overflow,
        "silentStartOk": silent_ok,
        "speakOk": speak_ok,
        "mp3Statuses": [r["status"] for r in mp3_responses],
        "collectOk": collect_ok,
        "wrongOk": wrong_ok,
        "buildCount": len(buildings),
        "victoryModalOpen": victory_modal_open,
        "resultWrongCards": wrong_cards_count,
        "errors": bucket,
    }


def run_ipad_scenario(browser: Browser, url: str) -> dict[str, Any]:
    bucket = new_error_bucket()
    context = browser.new_context(viewport={"width": 1024, "height": 768})
    page = context.new_page()
    attach_error_listeners(page, bucket)

    page.goto(url, wait_until="networkidle")
    page.wait_for_timeout(300)
    lobby_overflow = check_no_horizontal_overflow(page)

    page.click("#btn-start-game")
    page.wait_for_timeout(450)
    play_overflow = check_no_horizontal_overflow(page)
    hud = check_hud_layout(page)
    page.screenshot(path=str(SHOTS_DIR / "07_ipad_play.png"))

    context.close()
    passed = lobby_overflow["ok"] and play_overflow["ok"] and hud["ok"] and not has_any_errors(bucket)
    return {
        "name": "3_ipad_1024x768",
        "passed": passed,
        "lobbyOverflow": lobby_overflow,
        "playOverflow": play_overflow,
        "hud": hud,
        "errors": bucket,
    }


def run_mobile_landscape_scenario(browser: Browser, url: str) -> dict[str, Any]:
    bucket = new_error_bucket()
    context = browser.new_context(viewport={"width": 844, "height": 390}, has_touch=True)
    page = context.new_page()
    attach_error_listeners(page, bucket)

    page.goto(url, wait_until="networkidle")
    page.wait_for_timeout(300)
    page.click("#btn-start-game")
    page.wait_for_timeout(450)

    play_overflow = check_no_horizontal_overflow(page)
    hud = check_hud_layout(page)

    touch_check = page.evaluate(
        """() => {
            const tc = document.getElementById('touch-controls');
            const visible = tc && !tc.classList.contains('hidden');
            const btns = ['btn-touch-attack', 'btn-touch-roll', 'btn-touch-build', 'btn-touch-speak'];
            const outOfView = [];
            for (const id of btns) {
                const r = document.getElementById(id)?.getBoundingClientRect();
                if (!r || r.width === 0) {
                    outOfView.push(id + ':hidden');
                } else if (r.left < 0 || r.top < 0 || r.right > window.innerWidth + 1 || r.bottom > window.innerHeight + 1) {
                    outOfView.push(id + ':oob');
                }
            }
            return { visible, outOfView, ok: Boolean(visible) && outOfView.length === 0 };
        }"""
    )

    before = page.evaluate("() => window.__xiaoyuDebug.getSnapshot()?.hero")
    # 拖动左下角摇杆区（左半屏）验证坐标变化
    box = page.evaluate(
        """() => {
            const r = document.getElementById('joystick-base').getBoundingClientRect();
            return { cx: r.left + r.width / 2, cy: r.top + r.height / 2 };
        }"""
    )
    page.mouse.move(box["cx"], box["cy"])
    page.mouse.down()
    page.mouse.move(box["cx"] + 36, box["cy"] - 18, steps=6)
    page.wait_for_timeout(380)
    page.screenshot(path=str(SHOTS_DIR / "08_mobile_landscape.png"))
    page.mouse.up()

    after = page.evaluate("() => window.__xiaoyuDebug.getSnapshot()?.hero")
    moved = False
    if before and after:
        dx = abs((after.get("x", 0)) - (before.get("x", 0)))
        dy = abs((after.get("y", 0)) - (before.get("y", 0)))
        moved = (dx + dy) > 8

    context.close()
    passed = (
        play_overflow["ok"]
        and hud["ok"]
        and touch_check["ok"]
        and moved
        and not has_any_errors(bucket)
    )
    return {
        "name": "4_mobile_landscape_844x390",
        "passed": passed,
        "playOverflow": play_overflow,
        "hud": hud,
        "touchCheck": touch_check,
        "heroMovedByJoystick": moved,
        "beforeHero": before,
        "afterHero": after,
        "errors": bucket,
    }


def run_mobile_portrait_scenario(browser: Browser, url: str) -> dict[str, Any]:
    bucket = new_error_bucket()
    context = browser.new_context(viewport={"width": 390, "height": 844}, has_touch=True)
    page = context.new_page()
    attach_error_listeners(page, bucket)

    page.goto(url, wait_until="networkidle")
    page.wait_for_timeout(300)
    lobby_overflow = check_no_horizontal_overflow(page)
    page.screenshot(path=str(SHOTS_DIR / "09_mobile_portrait_lobby.png"))

    page.click("#btn-start-game")
    page.wait_for_timeout(450)
    play_overflow = check_no_horizontal_overflow(page)
    hud = check_hud_layout(page)
    aspect = check_canvas_aspect(page)
    page.screenshot(path=str(SHOTS_DIR / "10_mobile_portrait_play.png"))

    context.close()
    passed = (
        lobby_overflow["ok"]
        and play_overflow["ok"]
        and hud["ok"]
        and aspect["ok"]
        and not has_any_errors(bucket)
    )
    return {
        "name": "5_mobile_portrait_390x844",
        "passed": passed,
        "lobbyOverflow": lobby_overflow,
        "playOverflow": play_overflow,
        "hud": hud,
        "canvasAspect": aspect,
        "errors": bucket,
    }


def main() -> int:
    parser = argparse.ArgumentParser(description="小鱼岛守卫战 Playwright 全端验收脚本")
    parser.add_argument("--url", default="http://127.0.0.1:8915", help="本地 HTTP 服务地址")
    parser.add_argument(
        "--file",
        action="store_true",
        help="显式包含/仅运行 file:/// 校验（默认同时跑全 5 场景）",
    )
    parser.add_argument(
        "--file-only",
        action="store_true",
        help="只跑 file:/// 离线直开场景",
    )
    args = parser.parse_args()

    SHOTS_DIR.mkdir(parents=True, exist_ok=True)
    results: list[dict[str, Any]] = []

    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=EDGE_PATH, headless=True)
        try:
            results.append(run_file_scenario(browser))
            if not args.file_only:
                results.append(run_desktop_http_scenario(browser, args.url))
                results.append(run_ipad_scenario(browser, args.url))
                results.append(run_mobile_landscape_scenario(browser, args.url))
                results.append(run_mobile_portrait_scenario(browser, args.url))
        finally:
            browser.close()

    all_passed = all(r.get("passed") for r in results)
    summary = {
        "allPassed": all_passed,
        "totalScenarios": len(results),
        "passedCount": sum(1 for r in results if r.get("passed")),
        "shotsDir": str(SHOTS_DIR),
        "scenarios": results,
    }
    print(json.dumps(summary, ensure_ascii=False, indent=2))
    return 0 if all_passed else 1


if __name__ == "__main__":
    sys.exit(main())
