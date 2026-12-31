"""Static & WordBoundary QA verifier for zh-coding-tutorial-factory."""

import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CONFIG_PATH = ROOT / "episode.config.json"
CAPTIONS_TS = ROOT / "src" / "captionsData.ts"
COVER_TSX = ROOT / "src" / "Cover3x4.tsx"
SCENES_DIR = ROOT / "src" / "scenes"
MAIN_VIDEO_TSX = ROOT / "src" / "MainVideo.tsx"
OUT_REPORT = ROOT / "out" / "verify_report.md"


def norm_strict(s: str) -> str:
    return re.sub(r"\s+", "", s).lower()


def norm_loose(s: str) -> str:
    return re.sub(r"[\s._'\"()（）,，:：=+\-/*]+", "", s).lower()


def resolve_cue(words: list[dict], needle: str, occurrence: int = 1) -> tuple[bool, int | None, str]:
    """Mirror src/utils/cue.ts matching logic."""
    t_strict = norm_strict(needle)
    t_loose = norm_loose(needle)
    if not t_strict or not words:
        return False, None, "empty"

    hits = 0
    for i in range(len(words)):
        for win in range(1, 7):
            if i + win > len(words):
                break
            sl = words[i : i + win]
            plain = norm_strict("".join(w["text"] for w in sl))
            dot = norm_strict(".".join(w["text"] for w in sl))
            if t_strict in plain or t_strict in dot:
                hits += 1
                if hits == occurrence:
                    return True, int(words[i]["startFrame"]), "strict"
                break

    if t_loose:
        hits = 0
        for i in range(len(words)):
            for win in range(1, 7):
                if i + win > len(words):
                    break
                sl = words[i : i + win]
                loose = norm_loose("".join(w["text"] for w in sl))
                if t_loose in loose:
                    hits += 1
                    if hits == occurrence:
                        return True, int(words[i]["startFrame"]), "loose"
                    break

    return False, None, "fallback"


def parse_captions_scenes() -> list[dict]:
    text = CAPTIONS_TS.read_text(encoding="utf-8")
    m = re.search(r"SCENES_AUDIO:\s*SceneAudioData\[\]\s*=\s*(\[[\s\S]*\]);", text)
    if not m:
        raise RuntimeError("Could not parse SCENES_AUDIO from src/captionsData.ts")
    return json.loads(m.group(1))


def scan_cues(scenes: list[dict]) -> list[dict]:
    rows: list[dict] = []
    pattern = re.compile(
        r"""cueFrame\(\s*([^,]+?)\s*,\s*["']([^"']+)["']\s*,\s*(\d+)(?:\s*,\s*(\d+))?\s*\)"""
    )

    files_to_scan = sorted(SCENES_DIR.glob("Scene*.tsx")) + [MAIN_VIDEO_TSX]
    for path in files_to_scan:
        content = path.read_text(encoding="utf-8")
        default_idx = None
        m_scene = re.search(r"Scene(\d+)\.tsx$", path.name)
        if m_scene:
            default_idx = int(m_scene.group(1)) - 1

        for m in pattern.finditer(content):
            arg1, needle, fb_str, occ_str = m.groups()
            fb = int(fb_str)
            occ = int(occ_str) if occ_str else 1
            m_idx = re.search(r"SCENES_AUDIO\[(\d+)\]", arg1)
            idx = int(m_idx.group(1)) if m_idx else default_idx
            if idx is None or idx >= len(scenes):
                rows.append(
                    {
                        "file": path.name,
                        "scene": "?",
                        "needle": needle,
                        "matched": False,
                        "frame": fb,
                        "mode": "unknown-scene",
                    }
                )
                continue
            matched, frame, mode = resolve_cue(scenes[idx]["words"], needle, occ)
            rows.append(
                {
                    "file": path.name,
                    "scene": f"S{idx + 1}",
                    "needle": needle,
                    "matched": matched,
                    "frame": frame if matched else fb,
                    "mode": mode,
                }
            )
    return rows


def check_cover() -> list[str]:
    issues: list[str] = []
    text = COVER_TSX.read_text(encoding="utf-8")
    if re.search(r"https?://", text, re.IGNORECASE):
        issues.append("Cover3x4.tsx contains a URL (http/https) — forbidden by cover spec.")
    if 'whiteSpace: "nowrap"' not in text and "whiteSpace: 'nowrap'" not in text:
        issues.append('Cover3x4.tsx is missing `whiteSpace: "nowrap"` on headline rows.')
    return issues


def main() -> None:
    cfg = json.loads(CONFIG_PATH.read_text(encoding="utf-8"))
    scenes = parse_captions_scenes()
    cue_rows = scan_cues(scenes)
    cover_issues = check_cover()

    total_sec = sum(s["durationSec"] for s in scenes)
    total_frames = sum(s["durationFrames"] for s in scenes)
    missed = [r for r in cue_rows if not r["matched"]]

    lines: list[str] = []
    lines.append(f"### Episode Verification (`{cfg['episodeId']}`)")
    lines.append(f"- **Series Label**: `{cfg['seriesLabel']}`")
    lines.append(f"- **Scenes**: {len(scenes)} | **Total Duration**: `{total_sec:.2f}s` (`{total_frames}` frames @ {cfg.get('fps', 30)}fps)")
    lines.append("")
    lines.append("#### Scene Timings")
    lines.append("| Scene | Title | Duration | Frames | Words |")
    lines.append("| --- | --- | ---: | ---: | ---: |")
    for idx, s in enumerate(scenes, start=1):
        lines.append(
            f"| S{idx} | `{s['title']}` | {s['durationSec']:.2f}s | {s['durationFrames']} | {len(s['words'])} |"
        )
    lines.append("")
    lines.append(
        f"#### `cueFrame()` Sync Check ({len(cue_rows) - len(missed)}/{len(cue_rows)} matched)"
    )
    if cue_rows:
        lines.append("| File | Scene | Keyword | Status | Frame |")
        lines.append("| --- | --- | --- | --- | ---: |")
        for r in cue_rows:
            status = f"✅ {r['mode']}" if r["matched"] else "⚠️ FALLBACK"
            lines.append(f"| `{r['file']}` | {r['scene']} | `{r['needle']}` | {status} | {r['frame']} |")
    lines.append("")
    lines.append("#### Cover Guardrail Check")
    if cover_issues:
        for iss in cover_issues:
            lines.append(f"- ⚠️ {iss}")
    else:
        lines.append("- ✅ `Cover3x4.tsx` passed URL & `nowrap` checks.")

    report = "\n".join(lines) + "\n"
    OUT_REPORT.parent.mkdir(parents=True, exist_ok=True)
    OUT_REPORT.write_text(report, encoding="utf-8")
    print(report)

    if missed:
        print(f"WARNING: {len(missed)} cueFrame keyword(s) fell back to default frames.")


if __name__ == "__main__":
    main()
