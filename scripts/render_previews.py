"""Render 3:4 cover, one 65%-mark preview still per scene, and a combined QA contact sheet."""

import json
import os
import re
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CAPTIONS_TS = ROOT / "src" / "captionsData.ts"
OUT_DIR = ROOT / "out"


def npx_cmd() -> str:
    return "npx.cmd" if os.name == "nt" else "npx"


def build_qa_sheet(cover_path: Path, scene_paths: list[Path], out_path: Path) -> None:
    """Compose Cover3x4 (left, 810x1080) + 2x3 scene grid (right, 1280x1080) = 2090x1080."""
    if len(scene_paths) != 6:
        print(f"Skipping qa_sheet.png (expected 6 scenes, got {len(scene_paths)})")
        return

    cmd = ["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-i", str(cover_path)]
    for p in scene_paths:
        cmd.extend(["-i", str(p)])

    filter_complex = (
        "[0:v]scale=810:1080[cov];"
        "[1:v]scale=640:360[s1];"
        "[2:v]scale=640:360[s2];"
        "[3:v]scale=640:360[s3];"
        "[4:v]scale=640:360[s4];"
        "[5:v]scale=640:360[s5];"
        "[6:v]scale=640:360[s6];"
        "[s1][s2]hstack=inputs=2[r1];"
        "[s3][s4]hstack=inputs=2[r2];"
        "[s5][s6]hstack=inputs=2[r3];"
        "[r1][r2][r3]vstack=inputs=3[grid];"
        "[cov][grid]hstack=inputs=2[out]"
    )
    cmd.extend(["-filter_complex", filter_complex, "-map", "[out]", "-frames:v", "1", str(out_path)])
    subprocess.run(cmd, cwd=ROOT, check=True)
    print(f"Composed QA contact sheet -> {out_path.relative_to(ROOT)}")


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    text = CAPTIONS_TS.read_text(encoding="utf-8")
    m = re.search(r"SCENES_AUDIO:\s*SceneAudioData\[\]\s*=\s*(\[[\s\S]*\]);", text)
    if not m:
        raise RuntimeError("Could not parse SCENES_AUDIO from src/captionsData.ts")
    scenes = json.loads(m.group(1))
    npx = npx_cmd()

    # Render 3:4 cover
    cover_out = OUT_DIR / "cover_3x4.png"
    print(f"Rendering Cover3x4 -> {cover_out.relative_to(ROOT)}")
    subprocess.run(
        [npx, "remotion", "still", "Cover3x4", str(cover_out), "--overwrite"],
        cwd=ROOT,
        check=True,
    )

    # Render one preview still per scene at 65% mark
    offset = 0
    scene_paths: list[Path] = []
    for idx, sc in enumerate(scenes, start=1):
        dur = int(sc["durationFrames"])
        frame = offset + int(dur * 0.65)
        out_path = OUT_DIR / f"s{idx}.png"
        print(f"Rendering scene {idx} ({sc['title']}) @ frame {frame} -> {out_path.relative_to(ROOT)}")
        subprocess.run(
            [npx, "remotion", "still", "MainVideo", str(out_path), f"--frame={frame}", "--overwrite"],
            cwd=ROOT,
            check=True,
        )
        scene_paths.append(out_path)
        offset += dur

    # Compose single-image QA contact sheet (Cover + 6 scenes)
    qa_out = OUT_DIR / "qa_sheet.png"
    build_qa_sheet(cover_out, scene_paths, qa_out)
    print("All preview stills rendered successfully.")


if __name__ == "__main__":
    main()
