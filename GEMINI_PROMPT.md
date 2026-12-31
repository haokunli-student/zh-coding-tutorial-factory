# Gemini C 端 App + GitHub MCP 投产提示词

将以下指令连同你的选题直接发给 **已连接 GitHub MCP 的 Gemini App**，它只需提交代码到 `main`，GitHub Actions 就会自动完成 `edge-tts` 配音、`verify_episode.py` 质检、Remotion 渲染、`-14 LUFS` 响度归一化、生成 `qa_sheet.png` 审片总览图，上传到 GitHub Release，并自动把完整构建体检报告写入 **Build Status Report** Issue 供 MCP 读取自愈。

---

## 直接复制给 Gemini App 的模板

```text
请使用 GitHub MCP 操作仓库 `haokunli-student/zh-coding-tutorial-factory`，为我制作下一集 1080p 中文编程教程视频并推送到 `main` 分支（push 会自动触发 GitHub Actions 云端渲染并发布 Release）：

【本集选题】
- episodeId：pandas-ep03
- seriesLabel：PANDAS SERIES · EP.03
- 主题：3. 分组聚合（groupby）、透视统计与窗口函数
- 核心知识点：（填写本集要点）
- 下集预告：（填写下集标题）

【必须修改的文件（固定文件名，直接原地覆盖）】
1. `episode.config.json`：更新 `episodeId`、`seriesLabel`、`scenes`（6 个场景口播稿；`xingWords` 保护读 xíng 的词）以及可选的 `bilibili` 对象（`title` ≤80 字、`tid`、`copyright`、`tags` ≤10 个、`desc`；未填章节时 CI 会自动按真实时长追加 `【本集章节】`）。
2. `src/scenes/Scene1.tsx` ~ `Scene6.tsx`：原地覆盖 6 个场景（`Scene1..5` 统一包裹 `<SceneLayout>` 强制字幕安全区）。
   - **禁止硬编码帧号**！一律使用 `cueFrame(SCENES_AUDIO[idx].words, "台词关键词", fallback)` 实现按词自动对齐。
   - **不要改场景文件名**，保持 `Scene1.tsx` ~ `Scene6.tsx`，仅需同步更新 `src/MainVideo.tsx` 中的 `warningCue` / `sheetCue` 关键词。
3. `src/Cover3x4.tsx`：更新 `1080×1440` 3:4 封面，每行主标题必须加 `whiteSpace: "nowrap"`，三行合计 ≤ 25 字，严禁出现任何 URL。
4. `src/theme.ts`：更新 `CRIMSON_TERMS` / `EMERALD_TERMS` / `CYAN_TERMS` / `AMBER_TERMS` 语义高亮关键词（长词/安全词优先判断）。

【质量护栏（严禁违反）】
- 克制动效：背景网格保持静止，禁止持续 `Math.sin` 浮动或循环滚动箭头。
- 字幕安全区：`Scene1..5` 使用 `<SceneLayout>`（自动锁定 `bottom >= 185px`）；`Scene6` 居中内容保持 `paddingBottom >= 140`。
- 代码窗口：使用 `<CodeWindow>`（内置超长行字号自适应 `autoFit`），配合 `visibleLines` 逐行显现和 `activeLines` 聚光高亮。
- 封面规范：输出 3 组 `ah-xhs-cover-title` 风格标题 + 三行封面文案（标明钩子代号与推荐理由）。

【提交与追踪】
- 提交推送到 `main` 后，给我 Actions 链接与 Release 下载链接（tag 为 `ep-<episodeId>`，内含 MP4、3:4 封面与 `qa_sheet.png` 审片拼图）；
- 渲染结束后，你可以让我读取仓库 `Build Status Report` Issue 的最新评论，自动检查 `cueFrame` 命中率、TypeScript 报错和响度结果；同时会自动创建 `[Review] Publish <episodeId> to Bilibili` 审核 Issue，我核对无误后评论 `/publish`（或贴 `approved` 标签）即可自动投稿 B 站。
```

---

## 常见问题排查
- **如何用 Gemini App 自动排查渲染失败或音画微瑕？** 直接对 Gemini 说：“读取 `Build Status Report` Issue 的最新一条评论，如果有 TypeScript 报错或 `cueFrame` 走了 FALLBACK，帮我直接修好重推”。
- **只想快速检查排版和封面？** 在 GitHub Actions 手动运行 `workflow_dispatch` 时勾选 `preview_only: true`，只生成 `cover_3x4.png`、`s1..s6.png` 与 `qa_sheet.png`（约 2–3 分钟）。
- **想覆盖重跑同一集？** 重新触发即可，workflow 会用 `gh release upload --clobber` 自动覆盖同 tag 下的 MP4、封面与审片拼图。
