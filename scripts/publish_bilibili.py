"""Publish a rendered episode MP4 + 16:9 cover to Bilibili via biliup CLI."""

import argparse
import json
import os
import re
import subprocess
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CONFIG_PATH = ROOT / "episode.config.json"

SECRET_PATTERNS = [
    r"ghp_[A-Za-z0-9]{20,}",
    r"gho_[A-Za-z0-9]{20,}",
    r"sk-[A-Za-z0-9]{20,}",
    r"SESSDATA=",
    r"bili_jct=",
]


def direct_env() -> dict[str, str]:
    env = dict(os.environ)
    for k in ("http_proxy", "https_proxy", "all_proxy", "HTTP_PROXY", "HTTPS_PROXY", "ALL_PROXY"):
        env.pop(k, None)
    env.setdefault("no_proxy", "*")
    env.setdefault("NO_PROXY", "*")
    return env


def load_metadata(issue_body_file: str | None) -> dict:
    if issue_body_file:
        body_path = Path(issue_body_file)
        if body_path.exists():
            text = body_path.read_text(encoding="utf-8")
            m = re.search(r"```json\s+bili-meta\s*\r?\n([\s\S]*?)\r?\n```", text)
            if m:
                print("Loaded Bilibili metadata from Review Issue body.")
                return json.loads(m.group(1))
    print("Loaded Bilibili metadata from episode.config.json.")
    cfg = json.loads(CONFIG_PATH.read_text(encoding="utf-8"))
    bili = dict(cfg.get("bilibili", {}))
    bili.setdefault("episodeId", cfg["episodeId"])
    return bili


def validate_metadata(meta: dict) -> tuple[str, int, int, list[str], str]:
    title = str(meta.get("title", "")).strip()
    if not title:
        raise ValueError("Missing bilibili.title")
    if len(title) > 80:
        raise ValueError(f"Title too long ({len(title)} > 80 chars): {title}")

    tid = int(meta.get("tid", 230))
    copyright_flag = int(meta.get("copyright", 1))
    if copyright_flag not in (1, 2):
        raise ValueError(f"Invalid copyright flag: {copyright_flag} (must be 1 or 2)")

    tags = [str(t).strip() for t in meta.get("tags", []) if str(t).strip()]
    if len(tags) > 10:
        raise ValueError(f"Too many tags ({len(tags)} > 10)")

    desc = str(meta.get("desc", "")).strip()

    # Basic secret leak guard
    combined = "\n".join([title, desc, ",".join(tags)])
    for pat in SECRET_PATTERNS:
        if re.search(pat, combined):
            raise ValueError(f"Blocked upload: metadata matched sensitive pattern `{pat}`")

    return title, tid, copyright_flag, tags, desc


def build_upload_cmd(
    cookie: Path,
    video: Path,
    cover: Path,
    title: str,
    tid: int,
    desc: str,
    tags: list[str],
    copyright_flag: int,
    submit_mode: str,
) -> list[str]:
    return [
        "biliup",
        "--yes",
        "-u",
        str(cookie),
        "upload",
        str(video),
        "--submit",
        submit_mode,
        "--title",
        title,
        "--tid",
        str(tid),
        "--desc",
        desc,
        "--tag",
        ",".join(tags),
        "--cover",
        str(cover),
        "--copyright",
        str(copyright_flag),
    ]


def run_upload(cmd: list[str]) -> tuple[int, str]:
    res = subprocess.run(
        cmd,
        env=direct_env(),
        capture_output=True,
        text=True,
        check=False,
    )
    output = ((res.stdout or "") + "\n" + (res.stderr or "")).strip()
    if output:
        print(output)
    return res.returncode, output


def main() -> None:
    parser = argparse.ArgumentParser(description="Publish video to Bilibili using biliup")
    parser.add_argument("--issue-body-file", help="Path to GitHub Issue markdown body")
    parser.add_argument("--video", required=True, help="Path to final MP4")
    parser.add_argument("--cover", required=True, help="Path to 16:9 cover PNG/JPG")
    parser.add_argument("--cookie", required=True, help="Path to biliup cookies.json")
    parser.add_argument(
        "--submit",
        default="web",
        choices=["web", "b-cut-android", "app", "client"],
        help="Bilibili submit API channel (default: web to avoid 21566)",
    )
    parser.add_argument("--dry-run", action="store_true", help="Validate and print command only")
    args = parser.parse_args()

    meta = load_metadata(args.issue_body_file)
    title, tid, copyright_flag, tags, desc = validate_metadata(meta)

    video = Path(args.video)
    cover = Path(args.cover)
    cookie = Path(args.cookie)

    if not args.dry_run:
        for label, p in (("video", video), ("cover", cover), ("cookie", cookie)):
            if not p.exists():
                raise FileNotFoundError(f"Missing {label}: {p}")

    cmd = build_upload_cmd(
        cookie=cookie,
        video=video,
        cover=cover,
        title=title,
        tid=tid,
        desc=desc,
        tags=tags,
        copyright_flag=copyright_flag,
        submit_mode=args.submit,
    )

    print("=== Bilibili Publish Summary ===")
    print(f"Title     : {title}")
    print(f"TID       : {tid}")
    print(f"Copyright : {copyright_flag}")
    print(f"Submit    : {args.submit}")
    print(f"Tags ({len(tags):2d}) : {','.join(tags)}")
    print(f"Video     : {video}")
    print(f"Cover     : {cover}")

    if args.dry_run:
        print("DRY-RUN command:")
        print(" ".join(cmd))
        return

    rc, output = run_upload(cmd)
    if rc != 0 and "21566" in output and args.submit != "b-cut-android":
        print(
            f"\nDetected Bilibili risk-control code 21566 with submit='{args.submit}'. "
            "Waiting 5s and retrying with --submit b-cut-android..."
        )
        time.sleep(5)
        fallback_cmd = build_upload_cmd(
            cookie=cookie,
            video=video,
            cover=cover,
            title=title,
            tid=tid,
            desc=desc,
            tags=tags,
            copyright_flag=copyright_flag,
            submit_mode="b-cut-android",
        )
        rc, output = run_upload(fallback_cmd)

    if rc != 0:
        sys.exit(rc)

    bv = re.search(r"BV[0-9A-Za-z]{10}", output)
    if bv:
        print(f"SUCCESS_BVID={bv.group(0)}")


if __name__ == "__main__":
    main()
