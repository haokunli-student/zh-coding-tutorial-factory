"""Cross-platform two-pass ffmpeg loudnorm (-14 LUFS, TP <= -1.0 dBTP)."""

import json
import re
import subprocess
import sys
from pathlib import Path


def main() -> None:
    if len(sys.argv) < 3:
        print("Usage: python scripts/master_audio.py <input_raw.mp4> <output_final.mp4>")
        sys.exit(1)

    src = Path(sys.argv[1])
    dst = Path(sys.argv[2])
    dst.parent.mkdir(parents=True, exist_ok=True)

    # Pass 1: measure loudness
    p1 = subprocess.run(
        [
            "ffmpeg",
            "-hide_banner",
            "-i",
            str(src),
            "-af",
            "loudnorm=I=-14:TP=-1:LRA=11:print_format=json",
            "-f",
            "null",
            "-",
        ],
        capture_output=True,
        text=True,
        check=False,
    )
    combined = (p1.stdout or "") + "\n" + (p1.stderr or "")
    m = re.search(r'\{[\s\S]*?"target_offset"\s*:\s*"[^"]+"\s*\}', combined)
    if not m:
        raise RuntimeError(f"Failed to parse loudnorm JSON from ffmpeg output:\n{combined}")
    stats = json.loads(m.group(0))
    print(
        f"Pass 1 measured: I={stats['input_i']}, TP={stats['input_tp']}, "
        f"LRA={stats['input_lra']}, thresh={stats['input_thresh']}, offset={stats['target_offset']}"
    )

    # Pass 2: apply linear loudnorm
    af = (
        f"loudnorm=I=-14:TP=-1:LRA=11:"
        f"measured_I={stats['input_i']}:"
        f"measured_TP={stats['input_tp']}:"
        f"measured_LRA={stats['input_lra']}:"
        f"measured_thresh={stats['input_thresh']}:"
        f"offset={stats['target_offset']}:linear=true"
    )
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-hide_banner",
            "-loglevel",
            "error",
            "-i",
            str(src),
            "-af",
            af,
            "-c:v",
            "copy",
            "-c:a",
            "aac",
            "-b:a",
            "192k",
            "-movflags",
            "+faststart",
            str(dst),
        ],
        check=True,
    )

    # Verify with ebur128 & ffprobe
    ebur = subprocess.run(
        [
            "ffmpeg",
            "-hide_banner",
            "-nostats",
            "-i",
            str(dst),
            "-af",
            "ebur128=peak=true",
            "-f",
            "null",
            "-",
        ],
        capture_output=True,
        text=True,
        check=False,
    )
    eout = (ebur.stdout or "") + "\n" + (ebur.stderr or "")
    sm = re.search(r"Summary:[\s\S]*?Peak:.*", eout)
    if sm:
        print(sm.group(0))

    probe = subprocess.run(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "format=duration,size",
            "-show_entries",
            "stream=codec_name,width,height,r_frame_rate",
            "-of",
            "default=noprint_wrappers=1",
            str(dst),
        ],
        capture_output=True,
        text=True,
        check=True,
    )
    print(probe.stdout.strip())


if __name__ == "__main__":
    main()
