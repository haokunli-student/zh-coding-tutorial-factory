# 选题工作流评估：先评估 → 做工作流 → 用工作流做视频

每集/每个选题开工前，先评估它能不能变成可复用工作流；能，就先把工作流做出来推到 GitHub，再用工作流生成这一集。不要先手工做完一集再回头抽象。

## 流程顺序

1. **选题评估**：按下面 6 个维度打分，结论写进选题规格 JSON 的 `workflow` 字段。
2. **工作流构建/扩展**：结论为「扩展」时，先改脚手架/模板/发布脚本并推送 GitHub（单独提交，不混入本集内容）；结论为「直接复用」跳过此步。
3. **用工作流做视频**：`scripts/scaffold_episode.py <spec.json>` 生成 `episode.config.json` + `Scene1..6.tsx` + `Cover3x4.tsx`，推送触发渲染。
4. **渲染与发布**：沿用既有规则——封面两行大标题+对照双卡、落在 16:9 中心裁切安全带内；等宽字体中文回退防小方块；B 站逐集串行发布；视频号合集未选中中止发布；发布前查平台已有集数防重复。

## 评估维度（每项 0–2 分）

| 维度 | 字段 | 2 分 | 1 分 | 0 分 |
|---|---|---|---|---|
| 场景结构可模板化 | `sceneTemplate` | 套 4 讲解+速查+预告 | 需改 1–2 个场景类型 | 全新叙事结构 |
| 配置可参数化 | `paramConfig` | 标题/标签/合集/系列名全是参数 | 部分写死需改代码 | 每集改源码逻辑 |
| 内容可生成 | `generatableContent` | 口播稿/公式卡/代码可由规格 JSON 生成 | 半手工拼装 | 依赖实拍/外部素材 |
| 封面可模板化 | `coverTemplate` | 双行标题+对照双卡套模板 | 需新构图但可沉淀 | 一次性设计 |
| 发布可复用 | `publishCollection` | 合集/标签/双平台流程现成 | 需新合集或新平台适配 | 手工发布 |
| 复用次数 | `reuseCount` | 后续 ≥3 集同构 | 后续 1–2 集 | 只此一集 |

## 结论分级（总分 12）

- **≥9 `reuse` 直接复用**：写规格 JSON，跑脚手架生成，推送渲染。
- **6–8 `extend` 扩展工作流后做**：先把缺的模板/参数/脚本补进脚手架并推送 GitHub，再生成本集。扩展要服务于后续同类选题，不为单集写死。
- **≤5 `oneoff` 一次性手工做**：在 `workflow.rationale` 写明为什么不值得抽象，做完后复盘是否有可沉淀的零件。

## 评估记录位置

- 选题规格 JSON 的 `workflow: {scores, rationale}`（见 `templates/math-ep04.spec.json`）。
- 脚手架生成时把评估结论（分数/总分/结论）写入 `episode.config.json` 的 `workflow` 字段，随本集一起进仓库历史。
- 未填 `workflow.scores` 时脚手架拒绝生成，强制先评估。

## 脚手架用法

```bash
# 只看评估结论，不写文件
python3 scripts/scaffold_episode.py templates/math-ep04.spec.json --evaluate
# 生成本集骨架到仓库根（默认），随后推送 episode.config.json + src/ 触发渲染
python3 scripts/scaffold_episode.py templates/math-ep04.spec.json
# 预览将写哪些文件 / 生成到别处验证（不触发渲染）
python3 scripts/scaffold_episode.py templates/math-ep04.spec.json --dry-run
python3 scripts/scaffold_episode.py templates/math-ep04.spec.json --out /tmp/scaffold-test
```

规格 JSON 字段：`episodeId/ep/seriesName/seriesLabel/collection/workflow/biliTitle/tags/desc/cover{line1a,line1b,line2a,line2b,leftFormula,leftDesc,rightFormula,rightDesc,footer}/scenes[6]`。前 4 个场景含 `badge/titleA/titleB/titleC/subtitle/text/cues[4]/cards[4]/codeTitle/codeBadge/code/output`，第 5 个速查含 `cheatTitle/cheatSub/cheat[4]/cues[4]`，第 6 个结尾含 `outroTitle/nextTitle/nextDesc`。口播稿公式用中文读法，且必须包含每个 cue 词组原文。

注意：改脚手架/文档/README 不在 `render.yml` 触发路径内，不会误触发重渲染；只有推送生成的 `episode.config.json` + `src/**` 才触发渲染。
