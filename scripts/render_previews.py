"""Render 3:4 cover and one 65%-mark preview still per scene."""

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
        offset += dur

    print("All preview stills rendered successfully.")


if __name__ == "__main__":
    main()
