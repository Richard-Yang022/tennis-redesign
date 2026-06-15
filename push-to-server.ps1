# 在服务器上执行此脚本拉取最新代码
# 用法: .\push-to-server.ps1

$server = "你的服务器IP或域名"
$username = "你的用户名"
$remotePath = "/opt/tennis-gear"

Write-Host "============================================" -ForegroundColor Cyan
Write-Host "  Tennis Gear 代码部署脚本" -ForegroundColor Cyan
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""

# 检查本地git状态
Write-Host "[1/5] 检查本地Git状态..." -ForegroundColor Yellow
$status = git status --porcelain
if ($status) {
    Write-Host "警告: 本地有未提交的更改" -ForegroundColor Red
    Write-Host $status
    $continue = Read-Host "是否继续? (y/n)"
    if ($continue -ne "y") { exit }
}

# 确保本地提交
Write-Host "[2/5] 确保所有更改已提交..." -ForegroundColor Yellow
$localCommits = git rev-list --count origin/main..main
if ($localCommits -gt 0) {
    Write-Host "本地有 $localCommits 个提交待推送" -ForegroundColor Yellow
    
    # 尝试推送到GitHub
    Write-Host "尝试推送到GitHub..." -ForegroundColor Yellow
    git push origin main
    if ($LASTEXITCODE -eq 0) {
        Write-Host "GitHub推送成功!" -ForegroundColor Green
    } else {
        Write-Host "GitHub推送失败，将直接部署到服务器..." -ForegroundColor Red
    }
} else {
    Write-Host "本地与GitHub同步" -ForegroundColor Green
}

# 使用SCP直接复制文件到服务器
Write-Host "[3/5] 复制文件到服务器..." -ForegroundColor Yellow

# 排除的文件和目录
$exclude = @(
    ".git",
    "node_modules",
    "*.log",
    ".env",
    "uploads/*"
)

# 创建排除参数
$excludeParams = $exclude | ForEach-Object { "--exclude=$_" }

# 使用rsync或scp
Write-Host "正在同步文件到 ${username}@${server}:${remotePath}..." -ForegroundColor Gray

# 如果你使用SSH密钥
# scp -r -i ~/.ssh/id_rsa ./backend ./web ${username}@${server}:${remotePath}

Write-Host "请手动执行以下命令部署到服务器:" -ForegroundColor Cyan
Write-Host ""
Write-Host "  ssh ${username}@${server}" -ForegroundColor White
Write-Host "  cd ${remotePath}" -ForegroundColor White
Write-Host "  git pull origin main" -ForegroundColor White
Write-Host "  # 或者如果GitHub推送失败，手动上传zip文件并解压" -ForegroundColor Gray
Write-Host ""

Write-Host "[4/5] 创建部署包..." -ForegroundColor Yellow
$timestamp = Get-Date -Format "yyyyMMdd_HHmmss"
$zipFile = "tennis-gear-deploy-${timestamp}.zip"

# 创建临时目录并复制文件
$tempDir = "temp-deploy-${timestamp}"
New-Item -ItemType Directory -Path $tempDir -Force | Out-Null

# 复制需要的目录
Copy-Item -Path "backend" -Destination "$tempDir/backend" -Recurse -Force
Copy-Item -Path "web" -Destination "$tempDir/web" -Recurse -Force
Copy-Item -Path "VERSION.md" -Destination "$tempDir/" -Force

# 创建zip
Compress-Archive -Path "$tempDir/*" -DestinationPath $zipFile -Force

# 清理临时目录
Remove-Item -Path $tempDir -Recurse -Force

Write-Host "部署包已创建: $zipFile" -ForegroundColor Green
Write-Host ""
Write-Host "[5/5] 部署说明" -ForegroundColor Yellow
Write-Host "============================================" -ForegroundColor Cyan
Write-Host "由于当前环境的网络限制，Git推送无法完成。" -ForegroundColor Yellow
Write-Host ""
Write-Host "请使用以下方法之一部署到服务器:" -ForegroundColor White
Write-Host ""
Write-Host "方法1 - GitHub拉取 (推荐):" -ForegroundColor Green
Write-Host "  1. 在有正常Git访问的机器上推送代码到GitHub" -ForegroundColor Gray
Write-Host "  2. 在服务器执行: git pull origin main" -ForegroundColor Gray
Write-Host ""
Write-Host "方法2 - 手动上传:" -ForegroundColor Green
Write-Host "  1. 上传 $zipFile 到服务器" -ForegroundColor Gray
Write-Host "  2. 解压并覆盖 /opt/tennis-gear 目录" -ForegroundColor Gray
Write-Host ""
Write-Host "方法3 - SCP直接复制:" -ForegroundColor Green
Write-Host "  scp -r backend web ${username}@${server}:${remotePath}" -ForegroundColor Gray
Write-Host ""
Write-Host "============================================" -ForegroundColor Cyan

Read-Host "按Enter键退出"
