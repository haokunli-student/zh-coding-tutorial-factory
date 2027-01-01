#!/usr/bin/env python3
"""Batch-render upgraded 3:4 covers via Remotion and optionally upload to GitHub Releases.

Examples:
  python scripts/render_batch_covers.py                          # render all in manifest
  python scripts/render_batch_covers.py --style swiss-editorial  # override all with one style
  python scripts/render_batch_covers.py --demo-styles ml-alpha-ep04  # compare all 5 styles side by side
  python scripts/render_batch_covers.py --upload                 # render and overwrite Release covers
"""

import argparse
import json
import os
import pathlib
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "scripts"))
import cover_styles  # noqa: E402

COVER_TSX = ROOT / "src" / "Cover3x4.tsx"
DEFAULT_MANIFEST = ROOT / "templates" / "covers-manifest.json"
OUT_DIR = ROOT / "out" / "covers"


def npx_cmd() -> str:
    return "npx.cmd" if os.name == "nt" else "npx"


def build_gallery(images: list[tuple[str, pathlib.Path]], out_path: pathlib.Path, max_cols: int = 5) -> None:
    """Compose a contact sheet gallery using Pillow."""
    if not images:
        return
    try:
        from PIL import Image
    except ImportError:
        print("Pillow not installed; skipping gallery contact sheet")
        return

    cols = min(max_cols, len(images))
    rows = (len(images) + cols - 1) // cols
    tw, th = 540, 720
    pad = 24
    canvas = Image.new("RGB", (cols * tw + (cols + 1) * pad, rows * th + (rows + 1) * pad), (4, 8, 18))
    for idx, (_, img_path) in enumerate(images):
        r, c = divmod(idx, cols)
        im = Image.open(img_path).convert("RGB").resize((tw, th), Image.Resampling.LANCZOS)
        canvas.paste(im, (pad + c * (tw + pad), pad + r * (th + pad)))
    canvas.save(out_path)
    print(f"Saved gallery -> {out_path.relative_to(ROOT)}")


def upload_to_release(ep_id: str, cover_path: pathlib.Path) -> str:
    tag = f"ep-{ep_id}"
    chk = subprocess.run(["gh", "release", "view", tag], capture_output=True, text=True, check=False)
    if chk.returncode != 0:
        print(f"  [skip] Release {tag} does not exist yet")
        return "missing-release"
    subprocess.run(["gh", "release", "upload", tag, str(cover_path), "--clobber"], check=True)
    print(f"  [uploaded] {cover_path.name} -> release {tag}")
    return "uploaded"


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--manifest", default=str(DEFAULT_MANIFEST))
    ap.add_argument("--episodes", default="", help="Comma-separated episodeIds filter (empty = all)")
    ap.add_argument("--style", default="", choices=[""] + cover_styles.list_styles(),
                    help="Override cover style for all rendered items")
    ap.add_argument("--demo-styles", default="",
                    help="Render one episodeId across all available cover styles into styles-showcase.png")
    ap.add_argument("--upload", action="store_true", help="Upload each cover PNG to its ep-<id> GitHub Release")
    args = ap.parse_args()

    items = json.loads(pathlib.Path(args.manifest).read_text(encoding="utf-8"))
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    original_cover = COVER_TSX.read_text(encoding="utf-8") if COVER_TSX.exists() else None
    rendered: list[tuple[str, pathlib.Path]] = []
    report_rows: list[dict] = []

    try:
        if args.demo_styles.strip():
            target_id = args.demo_styles.strip()
            target = next((it for it in items if it["episodeId"] == target_id), items[-1])
            print(f"Rendering style showcase for {target['episodeId']} across {len(cover_styles.list_styles())} styles...")
            for style_name in cover_styles.list_styles():
                tsx = cover_styles.render_cover_tsx(target, style_override=style_name)
                COVER_TSX.write_text(tsx, encoding="utf-8")
                out_png = OUT_DIR / f"{target['episodeId']}-style-{style_name}.png"
                print(f"  -> {style_name} ({out_png.name})")
                subprocess.run(
                    [npx_cmd(), "remotion", "still", "Cover3x4", str(out_png), "--overwrite"],
                    cwd=ROOT,
                    check=True,
                )
                rendered.append((style_name, out_png))
            build_gallery(rendered, OUT_DIR / "styles-showcase.png", max_cols=5)
            print("Style showcase complete -> out/covers/styles-showcase.png")
            return

        if args.episodes.strip():
            wanted = {x.strip() for x in args.episodes.split(",") if x.strip()}
            items = [it for it in items if it["episodeId"] in wanted]
        if not items:
            raise SystemExit("No matching episodes in manifest.")

        for it in items:
            ep_id = it["episodeId"]
            style_used = args.style or it.get("cover", {}).get("style") or cover_styles.DEFAULT_STYLE
            tsx = cover_styles.render_cover_tsx(it, style_override=args.style or None)
            COVER_TSX.write_text(tsx, encoding="utf-8")
            out_png = OUT_DIR / f"{ep_id}-cover-3x4.png"
            print(f"Rendering {ep_id} [{style_used}] -> {out_png.name} ...")
            subprocess.run(
                [npx_cmd(), "remotion", "still", "Cover3x4", str(out_png), "--overwrite"],
                cwd=ROOT,
                check=True,
            )
            rendered.append((ep_id, out_png))
            status = upload_to_release(ep_id, out_png) if args.upload else "rendered"
            report_rows.append({
                "episodeId": ep_id,
                "style": style_used,
                "file": out_png.name,
                "size": out_png.stat().st_size,
                "status": status,
            })
    finally:
        if original_cover is not None:
            COVER_TSX.write_text(original_cover, encoding="utf-8")

    build_gallery(rendered, OUT_DIR / "covers-gallery.png")
    (OUT_DIR / "report.json").write_text(json.dumps(report_rows, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Batch cover render complete ({len(rendered)} covers).")


if __name__ == "__main__":
    main()
