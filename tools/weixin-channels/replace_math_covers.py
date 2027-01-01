#!/usr/bin/env python3
"""Replace covers of published 数理基础精讲 EP.01-06 on WeChat Channels.

Local headed Playwright, reuses ChannelsProfile + cover-upload flow from
web_publisher.py. Dry-run by default; --exec to actually edit.

Covers: new beautified 3:4 covers from templates/covers-manifest.json,
rendered to out/covers/math-ep0X-cover-3x4.png (auto-rendered if missing).
"""
import argparse
import json
import random
import subprocess
import sys
import urllib.request
from datetime import datetime, timezone
import time
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent
sys.path.insert(0, str(HERE))

EPISODES = [
    ("ep01", "math-ep01", ["EP.01", "概率分布", "期望"]),
    ("ep02", "math-ep02", ["EP.02", "协方差", "贝叶斯"]),
    ("ep03", "math-ep03", ["EP.03", "线性代数", "特征分解"]),
    ("ep04", "math-ep04", ["EP.04", "OLS", "正则化"]),
    ("ep05", "math-ep05", ["EP.05", "实战", "抽样"]),
    ("ep06", "math-ep06", ["EP.06", "实战", "OLS"]),
]
STATE_FILE = Path.home() / ".easel-browser-profiles" / "channels-cover-replace-state.json"
RISK_WORDS = ["验证码", "安全验证", "账号异常", "操作频繁", "请先登录", "扫码登录"]


def load_state() -> dict:
    try:
        return json.loads(STATE_FILE.read_text(encoding="utf-8"))
    except Exception:
        return {}


def save_state(state: dict) -> None:
    STATE_FILE.parent.mkdir(parents=True, exist_ok=True)
    STATE_FILE.write_text(json.dumps(state, ensure_ascii=False, indent=2), encoding="utf-8")


FONT_URL = "https://github.com/google/fonts/raw/main/ofl/notosanssc/NotoSansSC%5Bwght%5D.ttf"
RELEASE_API = "https://api.github.com/repos/haokunli-student/zh-coding-tutorial-factory/releases/tags/ep-{eid}"


def ensure_font() -> bool:
    """public/fonts/NotoSansSC-VF.ttf 不在仓库里（CI 现下载）；缺失时本地补下，
    否则 Remotion 渲染 404、封面中文可能变小方块。"""
    font = ROOT / "public" / "fonts" / "NotoSansSC-VF.ttf"
    if font.is_file() and font.stat().st_size > 1_000_000:
        return True
    print("⚠️ public/fonts/NotoSansSC-VF.ttf 缺失，正在下载（与 CI 同源）…")
    try:
        font.parent.mkdir(parents=True, exist_ok=True)
        urllib.request.urlretrieve(FONT_URL, font)
        ok = font.is_file() and font.stat().st_size > 1_000_000
        print("✅ 字体下载完成" if ok else "⚠️ 字体下载不完整，封面可能有小方块")
        return ok
    except Exception as e:
        print(f"⚠️ 字体下载失败（{e}），本地渲染封面中文可能变小方块，请渲染后目检")
        return False


def try_release_cover(covers_dir: Path, eid: str) -> bool:
    """Release 上的预渲染封面若比 covers-manifest 新则直接下载用；旧版不用。"""
    manifest = ROOT / "templates" / "covers-manifest.json"
    try:
        req = urllib.request.Request(RELEASE_API.format(eid=eid),
                                     headers={"Accept": "application/vnd.github+json",
                                              "User-Agent": "replace-math-covers"})
        with urllib.request.urlopen(req, timeout=20) as r:
            data = json.load(r)
        asset = next((a for a in data.get("assets", [])
                      if a["name"] == f"{eid}-cover-3x4.png"), None)
        if not asset:
            return False
        updated = datetime.fromisoformat(asset["updated_at"].replace("Z", "+00:00"))
        manifest_mtime = datetime.fromtimestamp(manifest.stat().st_mtime, timezone.utc)
        if updated <= manifest_mtime:
            print(f"  {eid} Release 封面为旧版（{asset['updated_at']}），不用，本地渲染新版")
            return False
        dest = covers_dir / f"{eid}-cover-3x4.png"
        dest.parent.mkdir(parents=True, exist_ok=True)
        urllib.request.urlretrieve(asset["browser_download_url"], dest)
        print(f"✅ {eid} 已下载 Release 新封面（{asset['updated_at']}）")
        return dest.is_file()
    except Exception as e:
        print(f"  {eid} Release 封面检查失败（{e}），走本地渲染")
        return False


def ensure_covers(covers_dir: Path, wanted: list) -> None:
    missing = [eid for _, eid, _ in wanted if not (covers_dir / f"{eid}-cover-3x4.png").is_file()]
    if not missing:
        return
    missing = [eid for eid in missing if not try_release_cover(covers_dir, eid)]
    if not missing:
        return
    ensure_font()
    print(f"渲染缺失的新封面: {', '.join(missing)}")
    subprocess.run(
        [sys.executable, str(ROOT / "scripts" / "render_batch_covers.py"),
         "--episodes", ",".join(missing)],
        cwd=ROOT, check=True,
    )
    still = [e for e in missing if not (covers_dir / f"{e}-cover-3x4.png").is_file()]
    if still:
        raise SystemExit(f"封面渲染后仍缺失: {still}（检查 npm/remotion 环境）")


def check_risk(page) -> str | None:
    for fr in page.frames:
        try:
            txt = fr.evaluate("() => document.body ? document.body.innerText.slice(0, 4000) : ''")
        except Exception:
            continue
        for w in RISK_WORDS:
            if w in (txt or ""):
                return w
    return None


def find_episode_card(page, keywords: list[str]) -> dict:
    """Locate unique published-post card matching EP tag + keywords.

    Returns {count, titles} and tags the matched card's edit affordance
    with data-cover-replace-target for a real mouse click.
    """
    js = """(keywords) => {
        const vis = el => { const r = el.getBoundingClientRect();
            const s = getComputedStyle(el);
            return s.display !== 'none' && s.visibility !== 'hidden' && r.width > 0 && r.height > 0; };
        document.querySelectorAll('[data-cover-replace-target]').forEach(
            e => e.removeAttribute('data-cover-replace-target'));
        const epTag = keywords[0];
        const hits = [];
        const all = [...document.querySelectorAll('div, li, article')];
        for (const el of all) {
            const t = el.innerText || '';
            if (!t.includes(epTag) || t.length > 600) continue;
            const kw = keywords.slice(1).filter(k => t.includes(k)).length;
            if (kw < 1) continue;
            // prefer smallest container that still holds an action area
            hits.push({el, len: t.length, kw, title: t.split('\\n').filter(Boolean)[0] || ''});
        }
        hits.sort((a, b) => b.kw - a.kw || a.len - b.len);
        const best = hits[0];
        if (!best) return {count: 0, titles: []};
        // uniqueness: other cards with same epTag but different title line
        const titles = [...new Set(hits.filter(h => h.kw === best.kw).map(h => h.title))];
        let node = best.el;
        let target = null;
        for (let depth = 0; depth < 8 && node; depth++) {
            const btns = [...node.querySelectorAll('button, a, span, div')]
                .filter(b => vis(b) && ['编辑', '修改'].includes((b.innerText || '').trim()));
            if (btns.length) { target = btns[0]; break; }
            const more = [...node.querySelectorAll('button, span, div, i')]
                .filter(b => vis(b) && ['...', '···', '更多'].includes((b.innerText || '').trim()));
            if (more.length && depth > 1) { target = more[0]; break; }
            node = node.parentElement;
        }
        if (target) target.setAttribute('data-cover-replace-target', '1');
        return {count: titles.length, titles, hasTarget: !!target,
                targetText: target ? (target.innerText || '').trim() : ''};
    }"""
    for fr in page.frames:
        try:
            r = fr.evaluate(js, keywords)
        except Exception:
            continue
        if r and r.get("count"):
            r["frame"] = fr
            return r
    return {"count": 0, "titles": []}


def _main_content_ready(page) -> bool:
    """主区域是否有稿件列表内容（白屏时只有侧边栏，文本很短）。"""
    for fr in page.frames:
        try:
            txt = fr.evaluate("() => document.body ? document.body.innerText : ''") or ""
        except Exception:
            continue
        if len(txt) > 300 and any(k in txt for k in ("EP.", "内容管理", "全部", "已发表", "视频")):
            return True
    return False


def load_post_list(page, eid: str) -> None:
    """健壮加载内容管理列表：先首页热身，再列表页；白屏 15s 刷新一次，
    最长等 90s；仍无内容则截图到 out/ 并明确报错中止。"""
    for url in ("https://channels.weixin.qq.com/platform/",
                "https://channels.weixin.qq.com/platform/post/list"):
        try:
            page.goto(url, wait_until="domcontentloaded", timeout=60000)
        except Exception as e:
            print(f"  打开 {url} 超时/异常（{e}），继续等待内容…")
        try:
            page.wait_for_load_state("networkidle", timeout=20000)
        except Exception:
            pass
    deadline = time.time() + 90
    reloaded = False
    start = time.time()
    while time.time() < deadline:
        if _main_content_ready(page):
            return
        if not reloaded and time.time() - start > 15:
            print("  列表页主区域仍为空（白屏），刷新一次…")
            reloaded = True
            try:
                page.reload(wait_until="domcontentloaded", timeout=60000)
            except Exception:
                pass
            try:
                page.wait_for_load_state("networkidle", timeout=20000)
            except Exception:
                pass
        page.wait_for_timeout(2000)
    shot_dir = ROOT / "out"
    shot_dir.mkdir(parents=True, exist_ok=True)
    shot = shot_dir / f"channels-list-fail-{eid}-{int(time.time())}.png"
    try:
        page.screenshot(path=str(shot), full_page=True)
    except Exception:
        shot = None
    raise SystemExit(
        f"❌ {eid} 内容管理列表 90 秒未加载出稿件（主区域白屏），已中止、未做任何修改。"
        + (f"截图: {shot}。" if shot else "")
        + "请确认网络/代理后重跑；若浏览器里手动打开也白屏，先在视频号助手里刷新或重新扫码登录。")



def open_editor(page, keywords: list[str]) -> None:
    """From post list, open edit page for the uniquely matched episode."""
    deadline = time.time() + 60
    while time.time() < deadline:
        r = find_episode_card(page, keywords)
        if r["count"] > 1:
            raise RuntimeError(f"匹配到多条稿件 {r['titles']}，无法唯一确定，中止")
        if r["count"] == 1 and r.get("hasTarget"):
            fr = r["frame"]
            el = fr.query_selector("[data-cover-replace-target]")
            if el:
                el.scroll_into_view_if_needed()
                page.wait_for_timeout(random.randint(800, 1500))
                el.click()
                page.wait_for_timeout(2500)
                # if a menu opened, click 编辑 inside it
                for f2 in page.frames:
                    try:
                        clicked = f2.evaluate("""() => {
                            const vis = el => { const r = el.getBoundingClientRect();
                                return r.width > 0 && r.height > 0; };
                            const item = [...document.querySelectorAll('button, li, div, span')]
                                .find(b => vis(b) && (b.innerText || '').trim() === '编辑');
                            if (item) { item.click(); return true; }
                            return false;
                        }""")
                    except Exception:
                        clicked = False
                    if clicked:
                        break
                return
        page.wait_for_timeout(2000)
        # lazy list: scroll to load more
        try:
            page.mouse.wheel(0, 1200)
        except Exception:
            pass
    raise RuntimeError(f"内容管理里没找到稿件 {keywords}（或无编辑入口），中止")


def wait_editor_frame(page, timeout_s: int = 90):
    deadline = time.time() + timeout_s
    while time.time() < deadline:
        for fr in page.frames:
            if "micro/content/post/" not in (fr.url or ""):
                continue
            try:
                if fr.evaluate("() => !!document.querySelector('.vertical-cover-wrap')"):
                    return fr
            except Exception:
                continue
        page.wait_for_timeout(2000)
    return None


def save_editor(page, fr) -> bool:
    for label in ("发表", "保存", "完成", "更新"):
        try:
            clicked = fr.evaluate("""(label) => {
                const vis = el => { const r = el.getBoundingClientRect();
                    return r.width > 0 && r.height > 0; };
                const btn = [...document.querySelectorAll('button')]
                    .find(b => vis(b) && (b.innerText || '').trim() === label && !b.disabled);
                if (btn) { btn.click(); return true; }
                return false;
            }""", label)
        except Exception:
            clicked = False
        if clicked:
            print(f"  已点击「{label}」，等待保存结果…")
            break
    else:
        return False
    deadline = time.time() + 60
    while time.time() < deadline:
        if "post/list" in page.url:
            return True
        for f2 in page.frames:
            try:
                txt = f2.evaluate("() => document.body ? document.body.innerText.slice(0,2000) : ''")
            except Exception:
                continue
            if any(w in (txt or "") for w in ("保存成功", "更新成功", "发表成功", "修改成功")):
                return True
        page.wait_for_timeout(2000)
    return False


def run(args) -> int:
    wanted = [e for e in EPISODES if not args.only or e[0] == args.only]
    if not wanted:
        raise SystemExit(f"--only 只支持 ep01..ep06，收到 {args.only}")
    covers_dir = Path(args.covers_dir).expanduser() if args.covers_dir else ROOT / "out" / "covers"
    state = load_state()
    print("视频号数理基础精讲换封面计划：")
    for ep, eid, kw in wanted:
        cover = covers_dir / f"{eid}-cover-3x4.png"
        done = "（已换过，跳过）" if state.get(eid) == "done" and not args.force else ""
        print(f"  {ep} {eid} 关键词={'/'.join(kw)} 封面={cover} {'存在' if cover.is_file() else '缺失(将渲染)'} {done}")
    if not args.exec:
        print("\n[dry-run] 未执行。确认后加 --exec 真跑；单集先试 --only ep01 --exec")
        return 0

    ensure_covers(covers_dir, wanted)
    import web_publisher as wp

    cfg = wp.PLATFORMS["weixin-channels"]
    profile = wp._profile_dir("weixin-channels", args.profile_base)
    from playwright.sync_api import sync_playwright

    with sync_playwright() as pw:
        browser = pw.chromium.launch_persistent_context(
            str(profile), headless=False, **wp._launch_kwargs(cfg, "weixin-channels"))
        wp._block_heavy(browser, "weixin-channels")
        page = browser.pages[0] if browser.pages else browser.new_page()
        for ep, eid, kw in wanted:
            if state.get(eid) == "done" and not args.force:
                print(f"⏭ {eid} 已换过，跳过")
                continue
            print(f"\n=== {eid} 换封面 ===")
            load_post_list(page, eid)
            wp._settle_login(page, cfg)
            if not wp._is_logged_in(page, cfg):
                raise SystemExit("❌ 视频号未登录：先跑 web_publisher.py login --platform weixin-channels 扫码，再重跑本脚本")
            risk = check_risk(page)
            if risk:
                raise SystemExit(f"❌ 检测到风控/验证提示「{risk}」，立即中止，不重试")
            page.wait_for_timeout(random.randint(2500, 4000))
            open_editor(page, kw)
            fr = wait_editor_frame(page)
            if fr is None:
                raise SystemExit(f"❌ {eid} 编辑页未出现封面区，结果不确定，中止（请人工确认该集状态）")
            risk = check_risk(page)
            if risk:
                raise SystemExit(f"❌ 检测到风控/验证提示「{risk}」，立即中止")
            cover = str(covers_dir / f"{eid}-cover-3x4.png")
            if not wp._upload_weixin_channels_cover(page, fr, cover):
                raise SystemExit(f"❌ {eid} 新封面未生效（封面URL未变化），未保存，中止")
            if not save_editor(page, fr):
                raise SystemExit(f"❌ {eid} 保存结果不确定，中止，请人工到内容管理确认")
            state[eid] = "done"
            save_state(state)
            print(f"✅ {eid} 视频号封面更换成功")
            page.wait_for_timeout(random.randint(8000, 15000))
        browser.close()
    print("\n✅ 数理基础精讲视频号封面全部更换完成")
    return 0


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--exec", action="store_true", help="真执行（默认 dry-run）")
    ap.add_argument("--only", default="", help="只处理一集，如 ep01")
    ap.add_argument("--force", action="store_true", help="已换过的也重换")
    ap.add_argument("--covers-dir", default="", help="新封面目录（默认 out/covers）")
    ap.add_argument("--profile-base", default=None, help="浏览器 profile 根目录")
    return run(ap.parse_args())


if __name__ == "__main__":
    raise SystemExit(main())
