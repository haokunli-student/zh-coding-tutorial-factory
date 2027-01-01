#!/usr/bin/env python3
"""Pure-stdlib helper for Xiaohongshu self-hosted GitHub Actions workflow.

Mirrors scripts/channels_ci_helper.py: prepare (issue meta + release assets
+ 3:4 cover with series badge), run-publish (headed local publisher),
comment (result back to the review Issue). One episode per run.
"""

import argparse
import json
import os
import pathlib
import re
import subprocess
import sys
import urllib.error
import urllib.request

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from channels_ci_helper import (  # noqa: E402  (shared GitHub API plumbing)
    api_download,
    api_get_json,
    api_post_json,
    require_env,
)

SERIES_BY_PREFIX = {
    "pandas-": "Pandas精讲",
    "numpy-": "NumPy精讲",
    "math-": "数理基础精讲",
    "sklearn-": "机器学习精讲",
}


def fit_title(title: str, limit: int = 20) -> str:
    t = re.sub(r"\s+", " ", str(title)).strip()
    t = re.sub(r"^【[^】]*】", "", t).strip()
    if len(t) <= limit:
        return t
    cut = t[:limit]
    for sep in ("：", ":", "，", ",", "、", " "):
        idx = cut.rfind(sep)
        if idx >= 8:
            return cut[:idx].strip()
    return cut.strip()


def series_for(ep_id: str, meta: dict) -> str:
    collection = str(meta.get("collection", "")).strip()
    if collection:
        return collection
    for prefix, name in SERIES_BY_PREFIX.items():
        if ep_id.startswith(prefix):
            return name
    return ""


def ep_badge(ep_id: str, series: str) -> str:
    m = re.search(r"ep0*(\d+)$", ep_id)
    num = f"EP.{int(m.group(1)):02d}" if m else ep_id
    return f"{series} · {num}" if series else num


def make_xhs_cover(src: pathlib.Path, out: pathlib.Path, badge: str) -> bool:
    """Full-frame 3:4 cover: release cover + series badge top-left (Channels style)."""
    try:
        from PIL import Image, ImageDraw, ImageFont
    except ImportError:
        subprocess.run([sys.executable, "-m", "pip", "install", "--quiet", "Pillow"],
                       check=False)
        try:
            from PIL import Image, ImageDraw, ImageFont
        except ImportError:
            print("Pillow unavailable, using release cover as-is")
            return False
    bold = next((c for c in (
        "C:/Windows/Fonts/msyhbd.ttc",
        "/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc",
    ) if pathlib.Path(c).exists()), None)
    if not bold or not badge:
        print("No CJK font/badge, using release cover as-is")
        return False
    im = Image.open(src).convert("RGB")
    if im.size != (1080, 1440):
        im = im.resize((1080, 1440))
    d = ImageDraw.Draw(im)
    font = ImageFont.truetype(bold, 44, index=0)
    tw = d.textlength(badge, font=font)
    d.rounded_rectangle([72, 84, 72 + tw + 56, 168], radius=42,
                        fill=(30, 27, 12), outline=(251, 191, 36), width=3)
    d.text((100, 102), badge, font=font, fill=(251, 191, 36))
    im.save(out)
    print(f"Generated Xiaohongshu 3:4 cover with badge「{badge}」: {out}")
    return True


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

    def block(name: str) -> dict:
        mb = re.search(r"```json\s+" + name + r"\s*\r?\n([\s\S]*?)\r?\n```", body)
        return json.loads(mb.group(1)) if mb else {}

    xhs = block("xhs-meta")
    bili = block("bili-meta")
    meta = {**bili, **xhs}  # xhs-meta wins; old issues without it still work

    title = fit_title(meta.get("title", ep_id))
    desc = str(meta.get("desc", meta.get("body", ""))).strip()
    # Strip Bilibili chapter block from fallback desc.
    desc = desc.split("【本集章节】")[0].strip()[:900]
    tags_list = meta.get("tags", [])
    if isinstance(tags_list, str):
        tags = tags_list.strip()
    else:
        tags = " ".join("#" + str(t).strip().lstrip("#")
                        for t in tags_list[:8] if str(t).strip())
    series = series_for(ep_id, meta)

    release_tag = f"ep-{ep_id}"
    release = api_get_json(
        f"https://api.github.com/repos/{repo}/releases/tags/{release_tag}", token)
    assets = {a["name"]: a for a in release.get("assets", [])}

    out_dir = pathlib.Path(args.out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    video_name = f"{ep_id}-final.mp4"
    cover_name = f"{ep_id}-cover-3x4.png"
    for name in (video_name, cover_name):
        if name not in assets:
            raise SystemExit(f"Release {release_tag} is missing required asset: {name}")

    video_path = out_dir / video_name
    raw_cover = out_dir / cover_name
    xhs_cover = out_dir / f"{ep_id}-xhs-cover-3x4.png"
    print(f"Downloading {video_name} from release {release_tag}...")
    api_download(assets[video_name]["url"], token, video_path)
    print(f"Downloading {cover_name} from release {release_tag}...")
    api_download(assets[cover_name]["url"], token, raw_cover)
    cover_path = xhs_cover if make_xhs_cover(
        raw_cover, xhs_cover, ep_badge(ep_id, series)) else raw_cover

    meta_out = {
        "episode_id": ep_id,
        "title": title,
        "desc": desc,
        "tags": tags,
        "series": series,
        "video": str(video_path),
        "cover": str(cover_path),
    }
    meta_out_path = pathlib.Path(args.meta_out)
    meta_out_path.parent.mkdir(parents=True, exist_ok=True)
    meta_out_path.write_text(json.dumps(meta_out, ensure_ascii=False, indent=2),
                             encoding="utf-8")
    print(f"Prepared metadata: {meta_out_path}")
    print(f"  episode_id={ep_id}, title={title}, series={series or '(none)'}")


def cmd_run_publish(args: argparse.Namespace) -> None:
    meta = json.loads(pathlib.Path(args.meta).read_text(encoding="utf-8"))
    cmd = [
        sys.executable,
        "tools/xiaohongshu/web_publisher.py",
        "publish",
        "--platform", "xiaohongshu",
        "--media", str(meta["video"]),
        "--cover", str(meta["cover"]),
        "--title", str(meta.get("title", "")),
        "--desc", str(meta.get("desc", "")),
        "--tags", str(meta.get("tags", "")),
        "--profile-base", str(args.profile_base),
        "--headed",  # headed only: risk control + cover dialog needs real layout
        "--exec",
    ]
    if getattr(args, "stop_before_submit", False):
        cmd.append("--stop-before-submit")

    log_path = pathlib.Path(args.log_file)
    log_path.parent.mkdir(parents=True, exist_ok=True)
    env = dict(os.environ)
    for key in ("http_proxy", "https_proxy", "all_proxy",
                "HTTP_PROXY", "HTTPS_PROXY", "ALL_PROXY"):
        env.pop(key, None)
    env["no_proxy"] = "*"
    env["NO_PROXY"] = "*"
    env["PYTHONUTF8"] = "1"
    env["PYTHONIOENCODING"] = "utf-8"

    print(f"Running xiaohongshu web_publisher.py for {meta.get('episode_id', '')}...",
          flush=True)
    with log_path.open("w", encoding="utf-8") as log_fh:
        proc = subprocess.Popen(cmd, stdout=subprocess.PIPE,
                                stderr=subprocess.STDOUT, text=True,
                                encoding="utf-8", errors="replace", env=env)
        assert proc.stdout is not None
        for line in proc.stdout:
            sys.stdout.write(line)
            sys.stdout.flush()
            log_fh.write(line)
            log_fh.flush()
        rc = proc.wait()
    if rc != 0:
        raise SystemExit(rc)


def cmd_comment(args: argparse.Namespace) -> None:
    token = require_env("GITHUB_TOKEN")
    repo = require_env("GITHUB_REPOSITORY")
    issue_num = require_env("ISSUE_NUM")

    if args.missing_profile:
        comment_body = (
            f"⚠️ 本机 Self-Hosted Runner 未检测到小红书登录态（`{args.missing_profile}`）。"
            "请先在本机仓库目录运行 "
            "`python tools/xiaohongshu/web_publisher.py login --platform xiaohongshu` "
            "扫码登录，再评论 `/publish-xhs` 重试。切勿在云端登录小红书。"
        )
    elif args.body:
        comment_body = args.body
    else:
        log_tail = ""
        if args.log_file:
            p = pathlib.Path(args.log_file)
            if p.exists():
                log_tail = "\n".join(
                    p.read_text(encoding="utf-8", errors="replace").splitlines()[-40:])
        ep_id = args.episode_id or "unknown"
        if args.outcome == "success":
            comment_body = (
                f"✅ `{ep_id}` 已发布至小红书！（via 本机 Self-Hosted Runner，有头模式）\n\n"
                f"```text\n{log_tail}\n```"
            )
        else:
            comment_body = (
                f"❌ `{ep_id}` 小红书发布未完成（Issue 保持打开）。"
                "若日志提示结果不确定/风控，先人工到小红书笔记管理确认，"
                "不要直接重试以防重复或加重风控：\n\n"
                f"```text\n{log_tail}\n```"
            )

    api_post_json(
        f"https://api.github.com/repos/{repo}/issues/{issue_num}/comments",
        token, {"body": comment_body})
    print(f"Posted comment to issue #{issue_num}.")


def main() -> None:
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    if hasattr(sys.stderr, "reconfigure"):
        sys.stderr.reconfigure(encoding="utf-8", errors="replace")

    parser = argparse.ArgumentParser(description="Xiaohongshu CI helper")
    sub = parser.add_subparsers(dest="cmd", required=True)

    p = sub.add_parser("prepare", help="Fetch issue metadata and download release assets")
    p.add_argument("--out-dir", required=True)
    p.add_argument("--meta-out", required=True)
    p.set_defaults(func=cmd_prepare)

    p = sub.add_parser("run-publish", help="Run web_publisher.py from UTF-8 meta.json")
    p.add_argument("--meta", required=True)
    p.add_argument("--profile-base", required=True)
    p.add_argument("--log-file", required=True)
    p.add_argument("--stop-before-submit", action="store_true")
    p.set_defaults(func=cmd_run_publish)

    p = sub.add_parser("comment", help="Post result comment to the GitHub issue")
    p.add_argument("--outcome", default="failure")
    p.add_argument("--episode-id", default="")
    p.add_argument("--log-file", default="")
    p.add_argument("--body", default="")
    p.add_argument("--missing-profile", default="")
    p.set_defaults(func=cmd_comment)

    args = parser.parse_args()
    try:
        args.func(args)
    except urllib.error.HTTPError as exc:
        raise SystemExit(
            f"GitHub API HTTP {exc.code}: {exc.read().decode('utf-8', errors='replace')}")


if __name__ == "__main__":
    main()
