#!/usr/bin/env python3
"""Xiaohongshu （小红书） creator-center publisher — local headed Playwright.

Same pattern as tools/weixin-channels/web_publisher.py: runs ONLY on Cruz's
local Windows self-hosted runner with a local login profile
(~/.easel-browser-profiles/XiaohongshuProfile), headed mode, one publish
per run, triggered by an owner Issue comment (/publish-xhs).

Risk controls (see docs/xiaohongshu-publishing.md):
- Headed only for login/publish; never run/login from cloud or CI IPs.
- No engagement automation: no like/comment/follow/browse actions, ever.
- Human pacing between fields; exactly one publish click per run.
- Abort (never retry blindly) on captcha / risk warning / login redirect /
  duplicate title already present / cover not confirmed / uncertain result.
- First run for a new UI state: use --stop-before-submit to calibrate.

Usage (local Windows, from repo root or this folder):
  python web_publisher.py login   --platform xiaohongshu
  python web_publisher.py whoami  --platform xiaohongshu
  python web_publisher.py publish --platform xiaohongshu --media ep.mp4 \
      --cover cover-3x4.png --title "标题≤20字" --desc "正文" \
      --tags "#Python #数据分析" --headed --exec
"""

from __future__ import annotations

import argparse
import json
import os
import random
import re
import sys
import time
from pathlib import Path

CREATOR_HOME = "https://creator.xiaohongshu.com/"
PUBLISH_URL = "https://creator.xiaohongshu.com/publish/publish?source=official"
NOTE_MANAGER_URL = "https://creator.xiaohongshu.com/creator/content"
PROFILE_NAME = "XiaohongshuProfile"
TITLE_LIMIT = 20

RISK_MARKERS = (
    "安全验证", "验证码", "滑块验证", "账号异常", "操作频繁", "操作太频繁",
    "账号已被限制", "限制发布", "禁言", "风险提示", "请完成验证",
    "环境异常", "登录异常",
)
LOGIN_MARKERS = ("扫码登录", "短信登录", "手机号登录", "登录小红书")
SUCCESS_MARKERS = ("发布成功", "笔记发布成功", "已发布")


def pace(lo: float, hi: float) -> None:
    if os.environ.get("EASEL_PACE_SKIP") == "1":
        return
    time.sleep((random.uniform(lo, hi) + random.uniform(lo, hi)) / 2)


def die(msg: str, code: int = 1) -> "SystemExit":
    print(f"❌ {msg}", flush=True)
    raise SystemExit(code)


def profile_dir(base: str | None) -> Path:
    root = Path(base).expanduser() if base else Path.home() / ".easel-browser-profiles"
    return root / PROFILE_NAME


def fit_title(title: str) -> str:
    """Xiaohongshu note titles are capped at 20 chars; cut at a clause break."""
    t = re.sub(r"\s+", " ", title).strip()
    t = re.sub(r"^【[^】]*】", "", t).strip()
    if len(t) <= TITLE_LIMIT:
        return t
    cut = t[:TITLE_LIMIT]
    for sep in ("：", ":", "，", ",", "、", " "):
        idx = cut.rfind(sep)
        if idx >= 8:
            return cut[:idx].strip()
    return cut.strip()


def page_text(page) -> str:
    try:
        return page.evaluate("() => document.body ? document.body.innerText : ''") or ""
    except Exception:
        return ""


def check_risk(page, stage: str) -> None:
    text = page_text(page)
    for marker in RISK_MARKERS:
        if marker in text:
            die(f"检测到风控/验证提示「{marker}」（{stage}），立即中止，不重试。"
                "请人工在创作服务平台确认账号状态后再决定是否继续。", 3)


def check_logged_in(page, stage: str) -> None:
    url = page.url or ""
    text = page_text(page)
    if "login" in url or any(m in text for m in LOGIN_MARKERS):
        die(f"小红书未登录（{stage} 被重定向到登录页）。"
            "请在本机运行: python web_publisher.py login --platform xiaohongshu 扫码后重试。"
            "切勿在云端/其他设备登录顶掉本机登录态。", 2)


def launch(playwright, profile: Path, headed: bool):
    profile.mkdir(parents=True, exist_ok=True)
    return playwright.chromium.launch_persistent_context(
        str(profile),
        headless=not headed,
        locale="zh-CN",
        viewport={"width": 1440, "height": 960},
        args=["--disable-blink-features=AutomationControlled"],
    )


def cmd_login(a) -> int:
    from playwright.sync_api import sync_playwright

    profile = profile_dir(a.profile_base)
    with sync_playwright() as p:
        ctx = launch(p, profile, headed=True)
        page = ctx.pages[0] if ctx.pages else ctx.new_page()
        page.goto(CREATOR_HOME, wait_until="domcontentloaded", timeout=60000)
        print(f"已打开小红书创作服务平台，请扫码登录。登录态保存在 {profile}")
        print("登录后等后台完全加载、再多等几秒，然后关闭浏览器窗口即可。")
        deadline = time.time() + 600
        while time.time() < deadline:
            if not ctx.pages:
                break
            page.wait_for_timeout(2000)
            text = page_text(page)
            if "创作服务平台" in text and not any(m in text for m in LOGIN_MARKERS):
                print("✅ 已检测到登录成功，等待 5 秒保存登录态后自动关闭…")
                page.wait_for_timeout(5000)
                break
        ctx.close()
    print("login done. Verify with: python web_publisher.py whoami --platform xiaohongshu")
    return 0


def cmd_whoami(a) -> int:
    from playwright.sync_api import sync_playwright

    profile = profile_dir(a.profile_base)
    if not profile.exists():
        print(json.dumps({"loggedIn": False, "reason": "profile missing"}, ensure_ascii=False))
        return 1
    with sync_playwright() as p:
        ctx = launch(p, profile, headed=False)
        page = ctx.pages[0] if ctx.pages else ctx.new_page()
        try:
            page.goto(CREATOR_HOME, wait_until="domcontentloaded", timeout=60000)
            page.wait_for_timeout(4000)
            text = page_text(page)
            logged = "login" not in (page.url or "") and not any(
                m in text for m in LOGIN_MARKERS)
            name = ""
            m = re.search(r"([^\n]{1,30})\n(?:小红书号|创作服务平台)", text)
            if m:
                name = m.group(1).strip()
            print(json.dumps({"loggedIn": logged, "name": name, "url": page.url},
                             ensure_ascii=False))
            return 0 if logged else 1
        finally:
            ctx.close()


def _first_visible(page, selectors: list[str]):
    for sel in selectors:
        try:
            loc = page.locator(sel)
            for i in range(min(loc.count(), 8)):
                el = loc.nth(i)
                if el.is_visible():
                    return el
        except Exception:
            continue
    return None


def _click_text(page, texts: list[str], timeout_ms: int = 8000) -> bool:
    for t in texts:
        try:
            loc = page.get_by_text(t, exact=True)
            for i in range(min(loc.count(), 8)):
                el = loc.nth(i)
                if el.is_visible():
                    el.scroll_into_view_if_needed(timeout=3000)
                    pace(0.6, 1.6)
                    el.click(timeout=timeout_ms)
                    return True
        except Exception:
            continue
    return False


def check_duplicate(page, title: str) -> None:
    """Abort if a note with the exact same title already exists."""
    try:
        page.goto(NOTE_MANAGER_URL, wait_until="domcontentloaded", timeout=60000)
        page.wait_for_timeout(4000)
        check_risk(page, "笔记管理")
        check_logged_in(page, "笔记管理")
        if title and title in page_text(page):
            die(f"笔记管理中已存在同标题笔记「{title}」，中止以防重复发布。"
                "确认不是重复后改标题再触发。", 4)
    except SystemExit:
        raise
    except Exception as exc:  # page shape changed: do not guess, abort
        die(f"无法核对已有笔记（{exc}），中止发布，先人工确认笔记管理页。", 4)


def upload_cover(page, cover: Path) -> None:
    """Set the 3:4 cover. Abort if it cannot be confirmed (Channels lesson)."""
    if not _click_text(page, ["编辑封面", "设置封面", "更换封面", "上传封面"]):
        # Some layouts expose the cover card directly; click it once.
        card = _first_visible(page, [".cover-card", "[class*='cover'] img",
                                     "img[class*='cover']"])
        if card is None:
            die("找不到封面编辑入口，中止（不用默认帧发布）。"
                "先 --stop-before-submit 校准界面。", 5)
        card.click(timeout=8000)
    pace(1.2, 2.5)
    file_input = None
    try:
        inputs = page.locator("input[type='file'][accept*='image']")
        if inputs.count():
            file_input = inputs.last
    except Exception:
        pass
    if file_input is None:
        die("封面弹窗里找不到图片上传控件，中止发布。", 5)
    file_input.set_input_files(str(cover))
    pace(2.0, 4.0)
    _click_text(page, ["确定", "确认", "完成", "保存"])
    pace(1.5, 3.0)
    check_risk(page, "封面上传")
    print(f"封面已上传: {cover.name}")


def cmd_publish(a) -> int:
    if not a.exec:
        print("dry-run（未加 --exec，不打开浏览器、不发布）")
        print(f"  title={fit_title(a.title or '')!r} media={a.media} cover={a.cover}")
        return 0
    if not a.headed:
        die("小红书发布只允许有头模式（--headed），拒绝 headless。", 2)
    media = Path(a.media).expanduser()
    if not media.exists():
        die(f"视频文件不存在: {media}")
    cover = Path(a.cover).expanduser() if a.cover else None
    if cover and not cover.exists():
        die(f"封面文件不存在: {cover}")
    title = fit_title(a.title or "")
    if not title:
        die("标题为空，中止。")
    body = (a.desc or "").strip()
    tags = (a.tags or "").strip()
    full_body = (body + ("\n\n" + tags if tags else "")).strip()

    from playwright.sync_api import sync_playwright

    profile = profile_dir(a.profile_base)
    if not profile.exists():
        die(f"未检测到小红书登录态 {profile}，先在本机 login 扫码。", 2)

    with sync_playwright() as p:
        ctx = launch(p, profile, headed=True)
        page = ctx.pages[0] if ctx.pages else ctx.new_page()
        try:
            check_duplicate(page, title)

            page.goto(PUBLISH_URL, wait_until="domcontentloaded", timeout=60000)
            page.wait_for_timeout(4000)
            check_risk(page, "发布页")
            check_logged_in(page, "发布页")
            pace(1.8, 4.0)

            # Video tab, then upload.
            _click_text(page, ["上传视频", "发布视频", "视频"])
            pace(1.0, 2.5)
            video_input = None
            inputs = page.locator("input[type='file']")
            for i in range(inputs.count()):
                accept = inputs.nth(i).get_attribute("accept") or ""
                if "video" in accept or "mp4" in accept:
                    video_input = inputs.nth(i)
                    break
            if video_input is None and inputs.count():
                video_input = inputs.first
            if video_input is None:
                die("发布页找不到视频上传控件，中止。先 --stop-before-submit 校准。", 5)
            video_input.set_input_files(str(media))
            print(f"视频上传中: {media.name}，等待转码/上传完成…")

            # Wait until title input appears / upload progress finishes.
            title_el = None
            deadline = time.time() + 600
            while time.time() < deadline:
                check_risk(page, "视频上传")
                title_el = _first_visible(page, [
                    "input[placeholder*='标题']", "textarea[placeholder*='标题']",
                    ".title-input input", "[class*='title'] input",
                ])
                text = page_text(page)
                uploading = any(k in text for k in ("上传中", "转码中", "处理中"))
                if title_el is not None and not uploading:
                    break
                page.wait_for_timeout(5000)
            if title_el is None:
                die("视频上传后标题输入框未出现，中止（未发布）。", 5)
            pace(1.8, 4.0)

            title_el.click(timeout=8000)
            title_el.fill(title)
            pace(0.8, 1.8)

            body_el = _first_visible(page, [
                "div[contenteditable='true']",
                "textarea[placeholder*='正文']", "textarea[placeholder*='描述']",
                ".ql-editor", "[class*='editor'] [contenteditable]",
            ])
            if body_el is None:
                die("找不到正文编辑器，中止（未发布）。", 5)
            body_el.click(timeout=8000)
            page.keyboard.type(full_body, delay=random.randint(15, 45))
            pace(1.2, 3.0)
            check_risk(page, "填稿")

            if cover:
                upload_cover(page, cover)

            # Verify filled values before the single publish click.
            if title not in page_text(page):
                die("复核失败：页面上看不到标题，中止（未发布）。", 5)

            if a.stop_before_submit:
                shot = Path.cwd() / "xhs-stop-before-submit.png"
                page.screenshot(path=str(shot), full_page=True)
                print(f"--stop-before-submit：已填稿未发布，截图 {shot}，浏览器保持打开 60 秒。")
                page.wait_for_timeout(60000)
                return 0

            pace(2.5, 5.0)  # review pause before commit
            if not _click_text(page, ["发布", "立即发布"]):
                die("找不到发布按钮，中止（未发布）。", 5)
            print("已点击发布（仅一次），等待结果确认…")

            deadline = time.time() + 180
            while time.time() < deadline:
                page.wait_for_timeout(4000)
                check_risk(page, "发布后")
                text = page_text(page)
                if any(m in text for m in SUCCESS_MARKERS) or \
                        "creator/content" in (page.url or ""):
                    print(f"✅ 小红书发布成功: {title} ({page.url})")
                    return 0
            die("发布结果不确定（未看到成功标志）。不要直接重试："
                "先人工到笔记管理确认是否已发布，避免重复。", 6)
        finally:
            ctx.close()


def main() -> int:
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    parser = argparse.ArgumentParser(description="Xiaohongshu creator-center publisher")
    sub = parser.add_subparsers(dest="cmd", required=True)

    def common(p):
        p.add_argument("--platform", default="xiaohongshu",
                       choices=["xiaohongshu"])
        p.add_argument("--profile-base",
                       help="登录态根目录（默认 ~/.easel-browser-profiles）")

    p = sub.add_parser("login", help="有头浏览器扫码登录并持久化")
    common(p)
    p.set_defaults(func=cmd_login)

    p = sub.add_parser("whoami", help="校验登录态（输出 JSON）")
    common(p)
    p.set_defaults(func=cmd_whoami)

    p = sub.add_parser("publish", help="发布视频笔记（默认 dry-run）")
    common(p)
    p.add_argument("--media", required=True, help="视频文件")
    p.add_argument("--cover", help="3:4 封面图")
    p.add_argument("--title", required=True, help="标题（自动截到 20 字）")
    p.add_argument("--desc", default="", help="正文")
    p.add_argument("--tags", default="", help="话题标签，如 '#Python #数据分析'")
    p.add_argument("--headed", action="store_true", help="有头模式（发布必填）")
    p.add_argument("--exec", action="store_true", help="真正发布（默认 dry-run）")
    p.add_argument("--stop-before-submit", action="store_true",
                   help="填完稿截图停住，不点发布（首次校准用）")
    p.set_defaults(func=cmd_publish)

    args = parser.parse_args()
    return args.func(args)


if __name__ == "__main__":
    raise SystemExit(main())
