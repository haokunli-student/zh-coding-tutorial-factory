# 小红书发布（与微信视频号同款工作流）

经本机 Windows self-hosted runner（标签 `self-hosted, windows, weixin-channels`，
与视频号共用同一台 runner）有头运行 Playwright，本地登录态
`~/.easel-browser-profiles/XiaohongshuProfile`，无 Secret、不上云。

## ⚠️ 风险须知（先读）

小红书没有个人官方发布 API，2026 年平台明确治理 AI 托管/自动发布：
自动发布、自动点赞/评论/私信都在治理范围，偶发警告/限流，全自动托管封禁。
本工作流是 Cruz 决定照视频号同款接入后的实现，已内置风控约束，但**不能保证不被风控**：

- 只在本机常用设备/网络有头运行，**切勿在云端或其他设备登录小红书**顶掉/污染登录态；
- 一次只发一集（workflow concurrency 串行），`/publish-all` 不含小红书，须单独触发；
- 零互动自动化：脚本不点赞、不评论、不关注、不浏览养号；
- 出现验证码/安全验证/账号异常/操作频繁等提示，脚本立即中止且不重试；
- 发布结果不确定时脚本中止并提示人工核对，**不要直接重试**（防重复+防加重风控）；
- 频率克制：与 B 站/视频号节奏一致，每周 2–3 条；新号先人工正常使用一段时间；
- 内容如实标识原创/AI 辅助（以创作服务平台页面选项为准，人工确认）。

## 首次登录（本机 Windows，PowerShell）

在 runner 机器的仓库目录执行（路径按本机实际 checkout 调整）：

```powershell
cd C:\Users\Haokun LI\.gemini\antigravity\scratch\actions-runner\_work\zh-coding-tutorial-factory\zh-coding-tutorial-factory
python tools/xiaohongshu/web_publisher.py login --platform xiaohongshu
```

浏览器打开创作服务平台后用小红书 App 扫码；等后台完全加载、再多等几秒，
脚本检测到登录成功会自动关闭。验证登录态：

```powershell
python tools/xiaohongshu/web_publisher.py whoami --platform xiaohongshu
# 期望输出: {"loggedIn": true, "name": "...", ...}
```

依赖：`python -m pip install playwright` 且已 `playwright install chromium`
（与视频号发布共用同一套环境）。

## 首次校准（强烈建议）

小红书创作页 DOM 会变，第一次先只填稿不发布，人工看一遍界面：

```powershell
python tools/xiaohongshu/web_publisher.py publish --platform xiaohongshu `
  --media <某集-final.mp4> --cover <某集-cover-3x4.png> `
  --title "测试标题" --desc "测试正文" --tags "#Python" `
  --headed --exec --stop-before-submit
```

确认视频、3:4 封面（带系列徽章）、标题（≤20 字）、正文+话题都填对后，
再正式触发。校准截图保存在当前目录 `xhs-stop-before-submit.png`。

## 日常发布

1. 渲染完成、review Issue 生成（内含可编辑 `xhs-meta` JSON：标题/正文/标签/合集；
   旧 Issue 无 `xhs-meta` 时自动回退 `bili-meta`）；
2. 核对无误后，仓库所有者在 Issue 评论 **`/publish-xhs`**；
3. `.github/workflows/publish-xiaohongshu.yml` 在本机 runner 上：
   检查登录态 → `scripts/xhs_ci_helper.py prepare` 下载 Release 视频/封面并生成
   带系列徽章的全画幅 3:4 封面 → 有头发布（查重复标题→上传→填稿→封面→复核→只点一次发布）
   → 结果回写 Issue 评论；
4. 发布后到小红书笔记管理回查一遍（审核/限流状态以平台为准）。

## 故障处理

- **未登录/被重定向登录页**：本机重跑上面的 `login` 命令扫码，再 `whoami` 验证后重新评论 `/publish-xhs`。
- **风控/验证提示**：立即停，不要重试、不要换号硬跑；人工正常运营一段时间再评估。
- **结果不确定**：先到笔记管理确认是否已发布；已发布就不要再触发，未发布且无警告再考虑重试。
- **重复标题中止**：笔记管理已有同标题笔记；确认是旧集后改 `xhs-meta` 标题再触发。
- **runner 排队不动**：确认 runner 窗口在线且显示 Listening for Jobs，标签含 `weixin-channels`。
