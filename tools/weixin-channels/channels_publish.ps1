param(
  [Parameter(Mandatory = $true)]
  [string]$Media,
  [string]$Cover = "",
  [string]$Title = "",
  [string]$Desc = "",
  [string]$Tags = "#Pandas #Python #数据分析 #编程教程",
  [string]$Collection = "Pandas精讲",
  [string]$Activity = "AI科普",
  [switch]$Exec
)

$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $MyInvocation.MyCommand.Path
$wp = "$Root\web_publisher.py"

$commonArgs = @(
  "--platform", "weixin-channels",
  "--media", $Media,
  "--title", $Title,
  "--desc", $Desc,
  "--tags", $Tags,
  "--original",
  "--collection", $Collection,
  "--activity", $Activity,
  "--no-location"
)
if ($Cover) {
  $commonArgs += @("--cover", $Cover)
}

if ($Exec) {
  Write-Host ">>> 正在以有头模式（--headed）发布到微信视频号..." -ForegroundColor Green
  python $wp publish @commonArgs --exec --headed
} else {
  Write-Host ">>> Dry-run 步骤预览模式（加 -Exec 才会真正发布）" -ForegroundColor Yellow
  python $wp plan @commonArgs
}
