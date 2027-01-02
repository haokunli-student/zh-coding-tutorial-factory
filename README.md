# zh-coding-tutorial-factory

[![Render Chinese Coding Tutorial Video](https://github.com/haokunli-student/zh-coding-tutorial-factory/actions/workflows/render.yml/badge.svg)](https://github.com/haokunli-student/zh-coding-tutorial-factory/actions/workflows/render.yml)
[![Publish Approved Issue to Bilibili](https://github.com/haokunli-student/zh-coding-tutorial-factory/actions/workflows/publish-bilibili.yml/badge.svg)](https://github.com/haokunli-student/zh-coding-tutorial-factory/actions/workflows/publish-bilibili.yml)

面向 **Gemini C 端 App + GitHub MCP** 的中文编程教程视频云端工厂（Remotion 1080p 30fps + `edge-tts` `WordBoundary` 字幕 + 纯标准库四和弦 BGM + 两遍 `-14 LUFS` 响度归一化 + `3:4` 封面 + 审片拼图 + Issue 构建回执闭环）。

## 云端工作流

```text
Gemini App (手机/网页)
  ── GitHub MCP push `episode.config.json` + `src/scenes/Scene1..6.tsx` + `src/Cover3x4.tsx` ──▶
GitHub Actions (`ubuntu-latest`)
  1. 下载/缓存 `NotoSansSC-VF.ttf`
  2. `scripts/build_sfx_bgm.py` 生成 16s 四和弦 BGM 与音效
  3. `scripts/build_audio.py` 生成 `edge-tts` 配音（保护 xíng 多音字，`行 → 航` 映射并还原）
  4. `scripts/verify_episode.py` 校验 `cueFrame()` 关键词命中率与封面规范
  5. `npx tsc --noEmit` 类型检查
  6. `scripts/render_previews.py` 导出 3:4 封面、各场景预览帧及 `qa_sheet.png` 单图审片总览
  7. `npx remotion render MainVideo` + `scripts/master_audio.py`（两遍 `-14 LUFS`）
  8. 上传 Artifacts、发布 GitHub Release (`ep-<episodeId>`)
  9. 自动将完整构建体检报告写入 `Build Status Report` Issue（供 Gemini MCP 读取自愈）
  10. `scripts/open_review_issue.py` 自动创建/更新 `[Review] Publish <episodeId> to Bilibili` 审核 Issue（内嵌可编辑 `bili-meta` JSON）
仓库所有者核对无误后在 Issue 评论 `/publish`（或添加 `approved` 标签）
  ── `.github/workflows/publish-bilibili.yml` ──▶
  使用 `BILI_COOKIES_B64` Secret + `biliup-rs` 自动投稿 B 站并回写结果/关闭 Issue
仓库所有者评论 `/publish-channels`（或 `/publish-all`）
  ── `.github/workflows/publish-weixin-channels.yml` ──▶
  在本机 Windows Self-Hosted Runner（标签 `self-hosted, windows, weixin-channels`，需保持在线）上，使用本地浏览器登录态 `~/.easel-browser-profiles/ChannelsProfile`（无需 Secret），经 `scripts/channels_ci_helper.py` 调用 `tools/weixin-channels/web_publisher.py` 自动上传 3:4 封面、设置不显示位置、合集（无则自动创建）与声明原创后发布微信视频号
仓库所有者评论 `/publish-xhs`（单独触发，一次一集；`/publish-all` 不含小红书）
  ── `.github/workflows/publish-xiaohongshu.yml` ──▶
  同一台本机 Windows Runner 上，使用本地登录态 `~/.easel-browser-profiles/XiaohongshuProfile`，经 `scripts/xhs_ci_helper.py` 调用 `tools/xiaohongshu/web_publisher.py` 有头发布小红书（查重复→上传视频→填标题/正文/话题→带系列徽章 3:4 封面→只点一次发布，风控/结果不确定即中止）。首次登录、校准与风险须知见 `docs/xiaohongshu-publishing.md`
```

## 一次性配置 B 站自动投稿 Secret

在本机扫码生成 `cookies.json` 后，执行一次：

```powershell
$b64 = [Convert]::ToBase64String([IO.File]::ReadAllBytes("C:\Users\Haokun LI\.gemini\antigravity\scratch\bili-uploader\cookies.json"))
gh secret set BILI_COOKIES_B64 --repo haokunli-student/zh-coding-tutorial-factory --body $b64
```

## 目录结构

- `episode.config.json`：本集元数据、声音参数、`xingWords` 多音字保护词与 6 段口播稿
- `src/utils/cue.ts`：`cueFrame(words, needle, fallback, occurrence)` 1..6 token 滑窗 + 宽松匹配按词查帧工具
- `src/MainVideo.tsx`：主合成（固定引用 `Scene1` ~ `Scene6`，自动读取 `SERIES_LABEL`）
- `src/Cover3x4.tsx`：`1080×1440` 3:4 封面（Remotion `Still`）
- `src/components/`：`SceneLayout`（字幕安全区统一壳子）、`CodeWindow`（超长行字号自适应）、`KineticCaptions`、`Backdrop`、`ColorGrade`
- `src/scenes/Scene1.tsx..Scene6.tsx`：固定命名的 6 个场景组件（每集原地覆盖，避免旧文件堆积）
- `scripts/`：渲染用 `build_sfx_bgm.py`、`build_audio.py`、`verify_episode.py`、`render_previews.py`、`master_audio.py`、`open_review_issue.py`（review Issue 内嵌 `bili-meta` + `xhs-meta`）；发布用 `publish_bilibili.py`、`channels_ci_helper.py`、`xhs_ci_helper.py`（改发布脚本不会触发重渲染）
- `tools/weixin-channels/`、`tools/xiaohongshu/`：本机有头 Playwright 发布器（视频号 / 小红书），登录态在 `~/.easel-browser-profiles/`
- `.github/workflows/`：`render.yml` 云端自动渲染、发布 Release 与 Issue 回执；`publish-bilibili.yml` / `publish-weixin-channels.yml` / `publish-xiaohongshu.yml` 在审核 Issue 被批准后自动投稿
- `GEMINI_PROMPT.md`：可直接复制给 Gemini C 端 App 的操作提示词
