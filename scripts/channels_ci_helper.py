#!/usr/bin/env python3
"""Pure-stdlib helper for WeChat Channels self-hosted GitHub Actions workflow."""

import argparse
import json
import os
import pathlib
import re
import subprocess
import sys
import urllib.error
import urllib.request


def api_headers(token: str, accept: str = "application/vnd.github+json") -> dict:
    return {
        "Authorization": f"Bearer {token}",
        "Accept": accept,
        "X-GitHub-Api-Version": "2022-11-28",
        "User-Agent": "zh-coding-tutorial-factory-channels-helper",
    }


def api_get_json(url: str, token: str) -> dict:
    req = urllib.request.Request(url, headers=api_headers(token))
    with urllib.request.urlopen(req, timeout=30) as resp:
        return json.loads(resp.read().decode("utf-8"))


def api_download(url: str, token: str, dest: pathlib.Path) -> None:
    req = urllib.request.Request(
        url,
        headers=api_headers(token, accept="application/octet-stream"),
    )
    with urllib.request.urlopen(req, timeout=300) as resp, dest.open("wb") as fh:
        while True:
            chunk = resp.read(1024 * 1024)
            if not chunk:
                break
            fh.write(chunk)


def api_post_json(url: str, token: str, payload: dict) -> dict:
    data = json.dumps(payload, ensure_ascii=False).encode("utf-8")
    headers = api_headers(token)
    headers["Content-Type"] = "application/json; charset=utf-8"
    req = urllib.request.Request(url, data=data, headers=headers, method="POST")
    with urllib.request.urlopen(req, timeout=30) as resp:
        return json.loads(resp.read().decode("utf-8"))


def require_env(name: str) -> str:
    val = os.environ.get(name, "").strip()
    if not val:
        raise SystemExit(f"Missing required environment variable: {name}")
    return val


def cmd_prepare(args: argparse.Namespace) -> None:
    token = require_env("GITHUB_TOKEN")
    repo = require_env("GITHUB_REPOSITORY")
    issue_num = require_env("ISSUE_NUM")

    issue = api_get_json(f"https://api.github.com/repos/{repo}/issues/{issue_num}", token)
    body = issue.get("body") or ""

    m = re.search(r"<!--\s*episode_id:\s*([A-Za-z0-9._-]+)\s*-->", body)
    if not m:
        raise SystemExit("Could not extract episode_id marker from issue body")
    ep_id = m.group(1)

    mb = re.search(r"```json\s+bili-meta\s*\r?\n([\s\S]*?)\r?\n```", body)
    meta = json.loads(mb.group(1)) if mb else {}

    title = str(meta.get("title", ep_id)).strip()[:22]
    desc_raw = str(meta.get("desc", "")).strip()
    desc = desc_raw.splitlines()[0][:200] if desc_raw else ""
    tags_list = meta.get("tags", [])
    tags = " ".join(
        "#" + str(t).strip()
        for t in tags_list[:5]
        if str(t).strip()
    )

    collection = str(meta.get("collection", "")).strip()
    if not collection:
        if ep_id.startswith("pandas-"):
            collection = "Pandas精讲"
        elif ep_id.startswith("numpy-"):
            collection = "NumPy精讲"
        elif ep_id.startswith("math-"):
            collection = "数理基础精讲"
        elif ep_id.startswith("ml-alpha-"):
            collection = "量化ML精讲"

    release_tag = f"ep-{ep_id}"
    release = api_get_json(
        f"https://api.github.com/repos/{repo}/releases/tags/{release_tag}",
        token,
    )
    assets = {a["name"]: a for a in release.get("assets", [])}

    out_dir = pathlib.Path(args.out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)

    video_name = f"{ep_id}-final.mp4"
    cover_name = f"{ep_id}-cover-3x4.png"

    if video_name not in assets:
        raise SystemExit(f"Release {release_tag} is missing required asset: {video_name}")
    if cover_name not in assets:
        raise SystemExit(f"Release {release_tag} is missing required asset: {cover_name}")

    video_path = out_dir / video_name
    cover_path = out_dir / cover_name

    print(f"Downloading {video_name} from release {release_tag}...")
    api_download(assets[video_name]["url"], token, video_path)
    if make_channels_cover(ep_id, cover_path):
        pass
    else:
        print(f"Downloading {cover_name} from release {release_tag}...")
        api_download(assets[cover_name]["url"], token, cover_path)

    meta_out = {
        "episode_id": ep_id,
        "title": title,
        "desc": desc,
        "tags": tags,
        "collection": collection,
        "activity": str(meta.get("activity", "AI科普")).strip(),
        "video": str(video_path),
        "cover": str(cover_path),
    }
    meta_out_path = pathlib.Path(args.meta_out)
    meta_out_path.parent.mkdir(parents=True, exist_ok=True)
    meta_out_path.write_text(json.dumps(meta_out, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Prepared metadata: {meta_out_path}")
    print(f"  episode_id={ep_id}, title={title}, collection={collection or '(none)'}")


COVER_DATA = {
    "math-ep01": ("EP.01", "分布看形状", "期望看中心", ("PDF 高度", "不是概率"), ("PDF 面积", "才是概率"), "概率分布 · 期望方差 · 极限定理"),
    "math-ep02": ("EP.02", "不相关", "不等于独立", ("ρ = 0", "只说明不线性相关"), ("相互独立", "是整个分布无关"), "协方差 · 相关性 · 贝叶斯基础"),
    "math-ep03": ("EP.03", "投影找最近", "特征找方向", ("正交投影", "误差最小的那一点"), ("特征向量", "只伸缩，不转向"), "向量投影 · 矩阵性质 · 特征分解"),
}


def make_channels_cover(ep_id: str, out: pathlib.Path) -> bool:
    """Generate a dedicated WeChat Channels 3:4 cover (1080x1440) with series name."""
    data = COVER_DATA.get(ep_id)
    if not data:
        return False
    try:
        from PIL import Image, ImageDraw, ImageFont
    except ImportError:
        import subprocess, sys
        subprocess.run([sys.executable, "-m", "pip", "install", "--quiet", "Pillow"], check=False)
        try:
            from PIL import Image, ImageDraw, ImageFont
        except ImportError:
            print("Pillow unavailable, falling back to release cover")
            return False
    bold_candidates = [
        "C:/Windows/Fonts/msyhbd.ttc",
        "/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc",
    ]
    reg_candidates = [
        "C:/Windows/Fonts/msyh.ttc",
        "/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc",
    ]
    bold = next((c for c in bold_candidates if pathlib.Path(c).exists()), None)
    reg = next((c for c in reg_candidates if pathlib.Path(c).exists()), bold)
    if not bold:
        print("No CJK font found, falling back to release cover")
        return False

    def F(path, size):
        return ImageFont.truetype(path, size, index=0)

    num, l1, l2, c1, c2, foot = data
    BG, TXT, MUT, AMB, CARD, BORD = (6, 11, 22), (248, 250, 252), (148, 163, 184), (251, 191, 36), (15, 23, 42), (51, 65, 85)
    im = Image.new("RGB", (1080, 1440), BG)
    d = ImageDraw.Draw(im)
    for x in range(60, 1080, 60):
        for y in range(60, 1440, 60):
            d.ellipse([x - 2, y - 2, x + 2, y + 2], fill=(30, 41, 59))
    badge = f"数理基础精讲 · {num}"
    bf = F(bold, 44)
    tw = d.textlength(badge, font=bf)
    d.rounded_rectangle([72, 84, 72 + tw + 56, 168], radius=42, fill=(30, 27, 12), outline=AMB, width=3)
    d.text((100, 102), badge, font=bf, fill=AMB)
    tf = F(bold, 168)
    d.text((72, 300), l1, font=tf, fill=TXT)
    d.text((72, 500), l2, font=tf, fill=AMB)
    d.rectangle([76, 730, 276, 744], fill=AMB)
    y = 820
    for i, (h, sub) in enumerate([c1, c2]):
        x = 72 + i * 488
        d.rounded_rectangle([x, y, x + 448, y + 300], radius=28, fill=CARD, outline=AMB if i == 1 else BORD, width=4 if i == 1 else 2)
        d.text((x + 36, y + 44), h, font=F(bold, 58), fill=AMB if i == 1 else TXT)
        sf = F(reg, 42)
        line, yy = "", y + 140
        for ch in sub:
            if d.textlength(line + ch, font=sf) > 376:
                d.text((x + 36, yy), line, font=sf, fill=MUT)
                yy += 58
                line = ch
            else:
                line += ch
        d.text((x + 36, yy), line, font=sf, fill=MUT)
    d.text((72, 1240), foot, font=F(reg, 44), fill=MUT)
    d.text((72, 1320), "lihaokun7", font=F(bold, 40), fill=(100, 116, 139))
    im.save(out)
    print(f"Generated Channels 3:4 cover: {out}")
    return True


def cmd_comment(args: argparse.Namespace) -> None:
    token = require_env("GITHUB_TOKEN")
    repo = require_env("GITHUB_REPOSITORY")
    issue_num = require_env("ISSUE_NUM")

    if args.missing_profile:
        comment_body = (
            f"⚠️ 本机 Self-Hosted Runner 未检测到微信视频号登录态（`{args.missing_profile}`）。"
            "请先在本机运行 `channels_login.ps1` 扫码登录后再评论 `/publish-channels` 重试。"
        )
    elif args.body:
        comment_body = args.body
    else:
        log_tail = ""
        if args.log_file:
            p = pathlib.Path(args.log_file)
            if p.exists():
                text = p.read_text(encoding="utf-8", errors="replace")
                lines = text.splitlines()[-40:]
                log_tail = "\n".join(lines)
        ep_id = args.episode_id or "unknown"
        if args.outcome == "success":
            comment_body = (
                f"✅ `{ep_id}` 已自动发布至微信视频号！（via 本机 Self-Hosted Runner）\n\n"
                f"```text\n{log_tail}\n```"
            )
        else:
            comment_body = (
                f"❌ `{ep_id}` 微信视频号自动发布失败（Issue 保持打开状态，排查后可再次评论 `/publish-channels` 重试）：\n\n"
                f"```text\n{log_tail}\n```"
            )

    api_post_json(
        f"https://api.github.com/repos/{repo}/issues/{issue_num}/comments",
        token,
        {"body": comment_body},
    )
    print(f"Posted comment to issue #{issue_num}.")


def cmd_run_publish(args: argparse.Namespace) -> None:
    meta_path = pathlib.Path(args.meta)
    meta = json.loads(meta_path.read_text(encoding="utf-8"))
    cmd = [
        sys.executable,
        "tools/weixin-channels/web_publisher.py",
        "publish",
        "--platform",
        "weixin-channels",
        "--media",
        str(meta["video"]),
        "--cover",
        str(meta["cover"]),
        "--title",
        str(meta.get("title", "")),
        "--desc",
        str(meta.get("desc", "")),
        "--tags",
        str(meta.get("tags", "")),
        "--original",
        "--no-location",
        "--profile-base",
        str(args.profile_base),
        # 有头模式：headless 下封面弹窗内容 rect 全为 0x0（确认按钮不可点），
        # 本机 runner 在用户桌面会话中，可直接有头运行。
        "--headed",
        "--exec",
    ]
    collection = str(meta.get("collection", "")).strip()
    if collection:
        cmd.extend(["--collection", collection])
    activity = str(meta.get("activity", "")).strip()
    if activity:
        cmd.extend(["--activity", activity])
    if getattr(args, "stop_before_submit", False):
        cmd.append("--stop-before-submit")

    log_path = pathlib.Path(args.log_file)
    log_path.parent.mkdir(parents=True, exist_ok=True)
    # Strip proxy env vars so local WeChat Channels requests always connect directly
    env = dict(os.environ)
    for key in ("http_proxy", "https_proxy", "all_proxy", "HTTP_PROXY", "HTTPS_PROXY", "ALL_PROXY"):
        env.pop(key, None)
    env["no_proxy"] = "*"
    env["NO_PROXY"] = "*"
    env["PYTHONUTF8"] = "1"
    env["PYTHONIOENCODING"] = "utf-8"

    print(f"Running web_publisher.py for {meta.get('episode_id', '')}...", flush=True)
    with log_path.open("w", encoding="utf-8") as log_fh:
        proc = subprocess.Popen(
            cmd,
            stdout=subprocess.PIPE,
            stderr=subprocess.STDOUT,
            text=True,
            encoding="utf-8",
            errors="replace",
            env=env,
        )
        assert proc.stdout is not None
        for line in proc.stdout:
            sys.stdout.write(line)
            sys.stdout.flush()
            log_fh.write(line)
            log_fh.flush()
        rc = proc.wait()
    if rc != 0:
        raise SystemExit(rc)


def main() -> None:
    # Ensure Windows GBK consoles never crash when streaming UTF-8 emoji/symbols
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    if hasattr(sys.stderr, "reconfigure"):
        sys.stderr.reconfigure(encoding="utf-8", errors="replace")

    parser = argparse.ArgumentParser(description="WeChat Channels CI helper")
    sub = parser.add_subparsers(dest="cmd", required=True)

    p_prep = sub.add_parser("prepare", help="Fetch issue metadata and download release assets")
    p_prep.add_argument("--out-dir", required=True)
    p_prep.add_argument("--meta-out", required=True)
    p_prep.set_defaults(func=cmd_prepare)

    p_pub = sub.add_parser("run-publish", help="Run web_publisher.py from UTF-8 meta.json")
    p_pub.add_argument("--meta", required=True)
    p_pub.add_argument("--profile-base", required=True)
    p_pub.add_argument("--log-file", required=True)
    p_pub.add_argument("--stop-before-submit", action="store_true")
    p_pub.set_defaults(func=cmd_run_publish)

    p_cmt = sub.add_parser("comment", help="Post result comment to the GitHub issue")
    p_cmt.add_argument("--outcome", default="failure")
    p_cmt.add_argument("--episode-id", default="")
    p_cmt.add_argument("--log-file", default="")
    p_cmt.add_argument("--body", default="")
    p_cmt.add_argument("--missing-profile", default="")
    p_cmt.set_defaults(func=cmd_comment)

    args = parser.parse_args()
    try:
        args.func(args)
    except urllib.error.HTTPError as exc:
        err_body = exc.read().decode("utf-8", errors="replace")
        raise SystemExit(f"GitHub API HTTP {exc.code}: {err_body}")


if __name__ == "__main__":
    main()
