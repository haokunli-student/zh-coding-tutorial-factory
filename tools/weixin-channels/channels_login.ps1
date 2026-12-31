$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $MyInvocation.MyCommand.Path
$wp = "$Root\web_publisher.py"

Write-Host "正在打开有头 Chromium，请使用微信扫码登录视频号助手..." -ForegroundColor Cyan
Write-Host "登录态将持久化保存到：~/.easel-browser-profiles/ChannelsProfile" -ForegroundColor DarkGray
python $wp login --platform weixin-channels
