# Gemini C 端 App + GitHub MCP 投产提示词

将以下指令连同你的选题直接发给 **已连接 GitHub MCP 的 Gemini App**，它只需提交代码到 `main`，GitHub Actions 就会自动完成 `edge-tts` 配音、Remotion 渲染、`-14 LUFS` 响度归一化并上传到 GitHub Release。

---

## 直接复制给 Gemini App 的模板

```text
请使用 GitHub MCP 操作仓库 `haokunli-student/zh-coding-tutorial-factory`，为我制作下一集 1080p 中文编程教程视频并推送到 `main` 分支（push 会自动触发 GitHub Actions 云端渲染并发布 Release）：

【本集选题】
- episodeId：pandas-ep02
- seriesLabel：PANDAS SERIES · EP.02
- 主题：2. 索引自动对齐、多表合并与数据重塑
- 核心知识点：（填写本集要点）
- 下集预告：（填写下集标题）

【必须修改的文件】
1. `episode.config.json`：更新 episodeId、seriesLabel、scenes（6 个场景口播稿；`xingWords` 中保留读 xíng 的词如 执行/运行/可行/银行/行业/行为，脚本会自动把其余表行列的“行”映射为“航”送入 edge-tts 并在字幕里还原为“行”）。
2. `src/scenes/Scene1..6.tsx`：重写 6 个场景可视化与 `<CodeWindow>` 内容。
   - **禁止硬编码帧号**！一律使用 `cueFrame(SCENES_AUDIO[idx].words, "台词关键词", fallback)` 实现按词自动对齐。
   - **保持 `src/MainVideo.tsx` 中的 `SCENE_COMPONENTS` 与场景文件名一致**（若改了文件名需同步更新 `MainVideo.tsx`）。
3. `src/Cover3x4.tsx`：更新 `1080×1440` 3:4 封面，每行主标题必须加 `whiteSpace: "nowrap"`，三行合计 ≤ 25 字，严禁出现任何 URL。
4. `src/theme.ts`：更新 `CRIMSON_TERMS` / `EMERALD_TERMS` / `CYAN_TERMS` / `AMBER_TERMS` 语义高亮关键词（长词/安全词优先判断）。

【质量护栏（严禁违反）】
- 克制动效：背景网格保持静止，禁止持续 `Math.sin` 浮动或循环滚动箭头。
- 字幕安全区：主内容必须留在 `bottom >= 185px`（`y <= 835px` on 1080p）上方，避免被底部跳动字幕遮挡。
- 代码窗口：使用 `<CodeWindow>` 的 `visibleLines` 逐行显现和 `activeLines` 聚光高亮（非当前行自动变暗）。
- 封面规范：输出 3 组 `ah-xhs-cover-title` 风格标题 + 三行封面文案（标明钩子代号与推荐理由）。

【提交与追踪】
- 提交推送到 `main` 后，帮我确认 GitHub Actions `Render Chinese Coding Tutorial Video` 工作流已触发；
- 渲染完成后给我 Release 下载链接（tag 为 `ep-<episodeId>`）。
```

---

## 常见问题排查
- **只想快速检查排版和封面？** 在 GitHub Actions 手动运行 `workflow_dispatch` 时勾选 `preview_only: true`，只生成 `cover_3x4.png` 与 `s1.png..s6.png`（约 2–3 分钟）。
- **想覆盖重跑同一集？** 重新触发即可，workflow 会用 `gh release upload --clobber` 自动覆盖同 tag 下的 MP4 和封面。
- **台词里出现新的 `xíng` 读音词？** 直接把它加入 `episode.config.json` 的 `xingWords` 数组即可，无需改 Python 脚本。
