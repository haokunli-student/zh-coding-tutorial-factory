#!/usr/bin/env python3
"""Batch-publish NumPy EP.01-06 to Xiaohongshu from the local Downloads folder.

Local Windows only, headed, reuses web_publisher.cmd_publish per episode.
- Scans %USERPROFILE%\\Downloads (override with --dir) for .mp4 files whose
  name contains "numpy" (case-insensitive), maps them to EP.01-06.
- Titles/bodies/hashtags: xiaohongshu-manual-pack.md NumPy section.
- Already-published titles are skipped; captcha/risk/login/uncertain
  result aborts the whole batch immediately (no retry).
- Human pacing between episodes. No engagement automation.
- Default is dry-run listing; pass --exec to actually publish.

Usage (PowerShell, repo root):
  python tools/xiaohongshu/batch_numpy.py            # list only
  python tools/xiaohongshu/batch_numpy.py --exec     # publish all 6
  python tools/xiaohongshu/batch_numpy.py --exec --only 1,2
"""
from __future__ import annotations

import argparse
import os
import random
import re
import sys
import time
from pathlib import Path
from types import SimpleNamespace

sys.path.insert(0, str(Path(__file__).resolve().parent))
import web_publisher as wp  # noqa: E402

EPISODES = {
    1: ("NumPy入门：ndarray一次讲清",
        "NumPy精讲第1集，3 分钟讲清一个卡点👇\n"
        "✅ ndarray 创建与 dtype\n✅ shape/ndim/size 三件套\n✅ 为什么 NumPy 比 list 快\n\n"
        "全程代码实演，结尾有速查卡，建议收藏慢慢敲。\n"
        "NumPy精讲共 6 集，关注我按顺序追更，下一集见！",
        "#NumPy #Python #数据分析 #编程入门"),
    2: ("索引切片别再写混了",
        "NumPy精讲第2集，3 分钟讲清一个卡点👇\n"
        "✅ 基本切片与步长\n✅ 布尔索引筛选\n✅ 花式索引 vs 切片的拷贝差异\n\n"
        "全程代码实演，结尾有速查卡，建议收藏慢慢敲。\n"
        "NumPy精讲共 6 集，关注我按顺序追更，下一集见！",
        "#NumPy #Python #数据分析 #避坑指南"),
    3: ("广播机制：形状对齐全打通",
        "NumPy精讲第3集，3 分钟讲清一个卡点👇\n"
        "✅ 广播三规则\n✅ (n,1) 与 (n,) 的坑\n✅ 用广播消灭 for 循环\n\n"
        "全程代码实演，结尾有速查卡，建议收藏慢慢敲。\n"
        "NumPy精讲共 6 集，关注我按顺序追更，下一集见！",
        "#NumPy #Python #向量化 #数据分析"),
    4: ("向量化运算与聚合统计",
        "NumPy精讲第4集，3 分钟讲清一个卡点👇\n"
        "✅ ufunc 逐元素运算\n✅ axis=0/1 别搞反\n✅ mean/std/argmax 常用聚合\n\n"
        "全程代码实演，结尾有速查卡，建议收藏慢慢敲。\n"
        "NumPy精讲共 6 集，关注我按顺序追更，下一集见！",
        "#NumPy #Python #数据分析 #效率提升"),
    5: ("随机数与线性代数实操",
        "NumPy精讲第5集，3 分钟讲清一个卡点👇\n"
        "✅ default_rng 随机抽样\n✅ 矩阵乘法 @ 与 matmul\n✅ solve/eig 线性代数入口\n\n"
        "全程代码实演，结尾有速查卡，建议收藏慢慢敲。\n"
        "NumPy精讲共 6 集，关注我按顺序追更，下一集见！",
        "#NumPy #Python #线性代数 #机器学习"),
    6: ("NumPy实战收官：向量化流水线",
        "NumPy精讲第6集，3 分钟讲清一个卡点👇\n"
        "✅ 综合实战：数据清洗+统计\n✅ 性能对比：循环 vs 向量化\n✅ 速查卡总结\n\n"
        "全程代码实演，结尾有速查卡，建议收藏慢慢敲。\n"
        "NumPy精讲共 6 集，关注我按顺序追更，下一集见！",
        "#NumPy #Python #数据分析 #编程教程"),
}

CN_NUM = {"一": 1, "二": 2, "三": 3, "四": 4, "五": 5, "六": 6}


def episode_of(name: str) -> int | None:
    n = name.lower()
    for pat in (r"ep[-_ ]?0?([1-6])\b", r"episode[-_ ]?0?([1-6])\b",
                r"numpy[^0-9]{0,12}0?([1-6])\b", r"[-_ ]0([1-6])[-_ .]"):
        m = re.search(pat, n)
        if m:
            return int(m.group(1))
    m = re.search(r"第([一二三四五六1-6])集", name)
    if m:
        return CN_NUM.get(m.group(1), None) or int(m.group(1))
    return None


def scan(folder: Path) -> dict[int, Path]:
    found: dict[int, list[Path]] = {}
    for f in sorted(folder.iterdir()):
        if f.is_file() and f.suffix.lower() == ".mp4" and "numpy" in f.name.lower():
            ep = episode_of(f.name)
            if ep:
                found.setdefault(ep, []).append(f)
    chosen = {}
    for ep, files in found.items():
        # Prefer *final*, then largest file.
        files.sort(key=lambda p: ("final" in p.name.lower(), p.stat().st_size),
                   reverse=True)
        if len(files) > 1:
            print(f"  EP.0{ep} 有多个候选，选 {files[0].name}，其余忽略: "
                  + ", ".join(p.name for p in files[1:]))
        chosen[ep] = files[0]
    return chosen


def find_cover(video: Path, ep: int) -> Path | None:
    for f in sorted(video.parent.iterdir()):
        n = f.name.lower()
        if (f.suffix.lower() in (".png", ".jpg", ".jpeg") and "numpy" in n
                and "cover" in n and episode_of(f.name) == ep):
            return f
    return None


def already_published(title: str) -> bool:
    """True if note manager already lists this exact title. Aborts on risk."""
    from playwright.sync_api import sync_playwright
    profile = wp.profile_dir(None)
    if not profile.exists():
        wp.die(f"未检测到小红书登录态 {profile}，先在本机 login 扫码。", 2)
    with sync_playwright() as p:
        ctx = wp.launch(p, profile, headed=True)
        page = ctx.pages[0] if ctx.pages else ctx.new_page()
        try:
            page.goto(wp.NOTE_MANAGER_URL, wait_until="domcontentloaded",
                      timeout=60000)
            page.wait_for_timeout(4000)
            wp.check_risk(page, "笔记管理")
            wp.check_logged_in(page, "笔记管理")
            return title in wp.page_text(page)
        finally:
            ctx.close()


def main() -> int:
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    ap = argparse.ArgumentParser(description="NumPy EP.01-06 批量发小红书")
    ap.add_argument("--dir", default=str(Path.home() / "Downloads"),
                    help="视频目录（默认 %%USERPROFILE%%\\Downloads）")
    ap.add_argument("--exec", action="store_true", help="真正发布（默认只列清单）")
    ap.add_argument("--only", help="只发指定集，如 1,2,3")
    ap.add_argument("--allow-partial", action="store_true",
                    help="找不到全部 6 集也继续发找到的")
    a = ap.parse_args()

    folder = Path(os.path.expandvars(a.dir)).expanduser()
    if not folder.is_dir():
        print(f"❌ 目录不存在: {folder}")
        return 1
    videos = scan(folder)
    print(f"扫描 {folder}，找到 NumPy 视频 {len(videos)}/6 集:")
    for ep in range(1, 7):
        v = videos.get(ep)
        cover = find_cover(v, ep) if v else None
        print(f"  EP.0{ep}: {v.name if v else '❌ 未找到'}"
              f"{'  封面=' + cover.name if cover else '  (无封面图，用默认帧)'}"
              f"  标题={EPISODES[ep][0]}")
    missing = [ep for ep in range(1, 7) if ep not in videos]
    if missing and not a.allow_partial:
        print(f"❌ 缺 EP.{missing}，中止。文件名需含 numpy 和 ep01 这类集数标记；"
              "确认无误后加 --allow-partial 只发找到的。")
        return 1
    if not a.exec:
        print("dry-run 结束。确认清单无误后加 --exec 发布。")
        return 0

    only = {int(x) for x in a.only.split(",")} if a.only else set(range(1, 7))
    todo = [ep for ep in range(1, 7) if ep in videos and ep in only]
    for i, ep in enumerate(todo):
        title, body, tags = EPISODES[ep]
        print(f"\n=== [{i + 1}/{len(todo)}] EP.0{ep} {title} ===", flush=True)
        if already_published(title):
            print(f"⏭️ 已存在同标题笔记，跳过 EP.0{ep}")
            continue
        cover = find_cover(videos[ep], ep)
        args = SimpleNamespace(
            platform="xiaohongshu", profile_base=None,
            media=str(videos[ep]), cover=str(cover) if cover else None,
            title=title, desc=body, tags=tags,
            headed=True, exec=True, stop_before_submit=False)
        try:
            wp.cmd_publish(args)
        except SystemExit as e:
            print(f"🛑 EP.0{ep} 中止（exit {e.code}），整批停止，不重试。"
                  "处理完问题后重跑本脚本，已发的会自动跳过。")
            return int(e.code or 1)
        if i < len(todo) - 1:
            wait = random.uniform(45, 90)
            print(f"⏳ 间隔 {wait:.0f} 秒再发下一集…", flush=True)
            time.sleep(wait)
    print("\n✅ NumPy 批量发布完成。去笔记管理核对 6 集，再建「NumPy精讲」合集。")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
