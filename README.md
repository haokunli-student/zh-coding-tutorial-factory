# zh-coding-tutorial-factory

面向 **Gemini C 端 App + GitHub MCP** 的中文编程教程视频云端工厂（Remotion 1080p 30fps + `edge-tts` `WordBoundary` 字幕 + 纯标准库四和弦 BGM + 两遍 `-14 LUFS` 响度归一化 + `3:4` 封面）。

仓库自带完整的 **Pandas 第 01 集** 作为参考模板（已将全部硬编码帧号重构为 `cueFrame()` 按词自动对齐）。

## 云端工作流

```text
Gemini App (手机/网页)
  ── GitHub MCP push `episode.config.json` + `src/scenes/*.tsx` + `src/Cover3x4.tsx` ──▶
GitHub Actions (`ubuntu-latest`)
  1. 下载/缓存 `NotoSansSC-VF.ttf`
  2. `scripts/build_sfx_bgm.py` 生成 16s 四和弦 BGM 与音效
  3. `scripts/build_audio.py` 生成 `edge-tts` 配音（保护 xíng 多音字，`行 → 航` 映射并还原）
  4. `npx tsc --noEmit` 类型检查
  5. `scripts/render_previews.py` 导出 3:4 封面与各场景预览帧
  6. `npx remotion render MainVideo` + `scripts/master_audio.py`（两遍 `-14 LUFS`）
  7. 上传 Workflow Artifacts 并发布/更新 GitHub Release (`ep-<episodeId>`)
```

## 目录结构

- `episode.config.json`：本集元数据、声音参数、`xingWords` 多音字保护词与 6 段口播稿
- `src/utils/cue.ts`：`cueFrame(words, needle, fallback, occurrence)` 自动按词查帧号工具
- `src/MainVideo.tsx`：主合成（自动从 `captionsData.ts` 读取 `SERIES_LABEL`）
- `src/Cover3x4.tsx`：`1080×1440` 3:4 封面（Remotion `Still`）
- `src/components/`：`CodeWindow`、`KineticCaptions`、`Backdrop`、`ColorGrade`
- `src/scenes/`：6 个演示场景（已全部使用 `cueFrame`）
- `scripts/`：跨平台 Python 流水线脚本（`build_sfx_bgm.py`、`build_audio.py`、`render_previews.py`、`master_audio.py`）
- `.github/workflows/render.yml`：云端自动渲染并发布 Release 工作流
- `GEMINI_PROMPT.md`：可直接复制给 Gemini C 端 App 的操作提示词

## 本地快速验证

```powershell
pip install edge-tts
npm install
python scripts/build_sfx_bgm.py
python scripts/build_audio.py
npx tsc --noEmit
python scripts/render_previews.py
```

二进制素材（`node_modules/`、`out/`、`public/audio/*.{mp3,wav}`、`public/fonts/*.ttf`）均已列入 `.gitignore`，仓库保持轻量纯文本。
