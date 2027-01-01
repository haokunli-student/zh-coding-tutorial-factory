"""Create or update a GitHub Review Issue for Bilibili publishing approval."""

import json
import os
import re
import subprocess
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CONFIG_PATH = ROOT / "episode.config.json"
CAPTIONS_PATH = ROOT / "src" / "captionsData.ts"


def load_scenes_timing() -> list[dict]:
    if not CAPTIONS_PATH.exists():
        return []
    txt = CAPTIONS_PATH.read_text(encoding="utf-8")
    m = re.search(r"SCENES_AUDIO:\s*SceneAudioData\[\]\s*=\s*(\[[\s\S]*\]);", txt)
    if not m:
        return []
    return json.loads(m.group(1))


def format_duration_and_chapters(scenes: list[dict], fps: int) -> tuple[str, str]:
    if not scenes:
        return "unknown", ""
    t = 0.0
    lines = []
    for s in scenes:
        mm = int(t // 60)
        ss = int(t % 60)
        lines.append(f"{mm:02d}:{ss:02d} {s.get('title', s.get('id', 'section'))}")
        t += s["durationFrames"] / float(fps)
    dur_str = f"{int(t // 60):02d}:{int(t % 60):02d} ({t:.1f}s)"
    return dur_str, "\n".join(lines)


def main() -> None:
    cfg = json.loads(CONFIG_PATH.read_text(encoding="utf-8"))
    ep_id = cfg["episodeId"]
    fps = int(cfg.get("fps", 30))
    bili = cfg.get("bilibili", {})
    repo = os.environ.get("GITHUB_REPOSITORY", "")
    run_url = os.environ.get("RUN_URL", "")
    tag = f"ep-{ep_id}"
    release_url = f"https://github.com/{repo}/releases/tag/{tag}" if repo else f"tag:{tag}"

    scenes = load_scenes_timing()
    dur_str, chapters_str = format_duration_and_chapters(scenes, fps)

    default_desc = f"{cfg.get('seriesLabel', ep_id)} 1080p 精讲视频。"
    desc = str(bili.get("desc", default_desc)).strip()
    if chapters_str and "【本集章节】" not in desc:
        desc = f"{desc}\n\n【本集章节】\n{chapters_str}"

    meta = {
        "episodeId": ep_id,
        "title": bili.get("title", f"【教程】{cfg.get('seriesLabel', ep_id)}"),
        "tid": int(bili.get("tid", 230)),
        "copyright": int(bili.get("copyright", 1)),
        "tags": list(bili.get("tags", ["Python", "数据分析", "编程教程"]))[:10],
        "desc": desc,
    }

    # Xiaohongshu meta: hook title (<=20 chars), key-point body, hashtags.
    # episode.config.json may override via a "xiaohongshu" block; otherwise
    # derive from bili-meta + scene titles. Old issues without xhs-meta keep
    # working: scripts/xhs_ci_helper.py falls back to bili-meta.
    xhs_cfg = cfg.get("xiaohongshu", {}) or {}
    raw_title = str(xhs_cfg.get("title", meta["title"]))
    raw_title = re.sub(r"^【[^】]*】", "", raw_title).strip()
    if len(raw_title) > 20:
        cut = raw_title[:20]
        for sep in ("：", ":", "，", ",", "、", " "):
            idx = cut.rfind(sep)
            if idx >= 8:
                cut = cut[:idx]
                break
        raw_title = cut.strip()
    scene_titles = [str(s.get("title", "")).strip() for s in scenes
                    if str(s.get("title", "")).strip()]
    key_points = "\n".join(f"✅ {t}" for t in scene_titles[:5])
    xhs_body = str(xhs_cfg.get("desc", xhs_cfg.get("body", ""))).strip()
    if not xhs_body:
        intro = desc.split("【本集章节】")[0].strip()
        xhs_body = intro
        if key_points:
            xhs_body = f"{intro}\n\n本集要点：\n{key_points}\n\n代码和速查卡都在视频里，收藏慢慢看📌"
    xhs_meta = {
        "episodeId": ep_id,
        "title": raw_title,
        "desc": xhs_body[:900],
        "tags": list(xhs_cfg.get("tags", meta["tags"]))[:8],
        "collection": str(xhs_cfg.get("collection", "")),
    }

    body = f"""<!-- episode_id: {ep_id} -->
## 🎬 `{ep_id}` 云端渲染完成，等待核对投稿到 B 站

- **视频时长**：`{dur_str}`
- **Release 下载（含 1080p MP4 / 封面 / `qa-sheet.png` 审片拼图）**：{release_url}
- **Actions 构建与 Artifacts**：{run_url or "(见本次 workflow run)"}

### B 站投稿参数（可直接编辑下方 JSON 后再批准，工作流会以本 Issue 最新内容为准）

```json bili-meta
{json.dumps(meta, ensure_ascii=False, indent=2)}
```

### 小红书投稿参数（标题 ≤20 字，可直接编辑下方 JSON）

```json xhs-meta
{json.dumps(xhs_meta, ensure_ascii=False, indent=2)}
```

### 如何批准自动发布
核对视频、封面、标题、标签、简介无误后，任选其一即可触发自动投稿：
1. 在本 Issue 下方评论 **`/publish`**（B 站）、**`/publish-channels`**（微信视频号）、**`/publish-xhs`**（小红书）或 **`/publish-all`**；或
2. 给本 Issue 添加标签 **`approved`**（B 站）。

> 小红书经本机 Windows runner 有头发布，一次一集；出现风控/结果不确定时脚本会中止，不要直接重试，先人工到笔记管理确认。

> 安全限制：仅仓库所有者本人（`repository_owner`）的评论或标签操作可触发投稿。
"""

    subprocess.run(
        [
            "gh",
            "label",
            "create",
            "bilibili-review",
            "--force",
            "--color",
            "0e8a16",
            "--description",
            "Pending Bilibili publish review",
        ],
        check=False,
    )

    issue_title = f"[Review] Publish {ep_id} to Bilibili"
    existing = subprocess.run(
        [
            "gh",
            "issue",
            "list",
            "--state",
            "open",
            "--search",
            f'"{issue_title}" in:title',
            "--json",
            "number,title",
        ],
        capture_output=True,
        text=True,
        check=True,
    )
    matches = [i for i in json.loads(existing.stdout or "[]") if i.get("title") == issue_title]

    with tempfile.NamedTemporaryFile("w", encoding="utf-8", suffix=".md", delete=False) as tf:
        tf.write(body)
        body_file = tf.name

    try:
        if matches:
            num = str(matches[0]["number"])
            subprocess.run(
                ["gh", "issue", "edit", num, "--body-file", body_file],
                check=True,
            )
            print(f"Updated existing review issue #{num}: {issue_title}")
        else:
            res = subprocess.run(
                [
                    "gh",
                    "issue",
                    "create",
                    "--title",
                    issue_title,
                    "--label",
                    "bilibili-review",
                    "--body-file",
                    body_file,
                ],
                capture_output=True,
                text=True,
                check=True,
            )
            print(f"Created review issue: {res.stdout.strip()}")
    finally:
        Path(body_file).unlink(missing_ok=True)


if __name__ == "__main__":
    main()
