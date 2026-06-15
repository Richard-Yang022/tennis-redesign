#!/bin/bash
# 网球谷 v1.4.1 服务器部署脚本
# 使用方法: bash deploy.sh 或 source deploy.sh

echo "============================================"
echo "  网球谷 Tennis Gear 部署脚本 v1.4.1"
echo "============================================"
echo ""

PROJECT_DIR="/opt/tennis-gear"
ZIP_FILE="tennis-gear-deploy-v1.4.1-*.zip"

# 检查当前目录
cd $PROJECT_DIR || exit 1

echo "[1/6] 检查当前版本..."
cat VERSION.md | head -3

echo ""
echo "[2/6] 拉取最新代码..."
git pull origin main
if [ $? -ne 0 ]; then
    echo "Git 拉取失败，尝试使用部署包..."
    # 这里可以上传 zip 文件并解压
fi

echo ""
echo "[3/6] 验证文件是否更新..."
echo "检查 syncService.js 是否有调试日志:"
grep -c "DEBUG" backend/services/syncService.js
if [ $? -ne 0 ]; then
    echo "警告: syncService.js 可能未更新"
fi

echo ""
echo "检查 player-detail.html 是否有新样式:"
grep -c "player-hero" web/player-detail.html
if [ $? -ne 0 ]; then
    echo "警告: player-detail.html 可能未更新"
fi

echo ""
echo "[4/6] 检查 MongoDB 连接..."
node -e "
try {
  require('dotenv').config();
  const mongoose = require('mongoose');
  mongoose.connect(process.env.MONGODB_URI, {
    serverSelectionTimeoutMS: 5000
  }).then(() => {
    console.log('MongoDB 连接成功');
    process.exit(0);
  }).catch(err => {
    console.error('MongoDB 连接失败:', err.message);
    process.exit(1);
  });
} catch(e) {
  console.error('错误:', e.message);
  process.exit(1);
}
"

echo ""
echo "[5/6] 重启服务..."
pm2 restart tennis-backend --update-env
if [ $? -eq 0 ]; then
    echo "服务重启成功"
else
    echo "服务重启失败，尝试手动启动..."
    pm2 delete tennis-backend 2>/dev/null
    cd backend && pm2 start server.js --name tennis-backend
    cd ..
fi

echo ""
echo "[6/6] 查看服务状态..."
pm2 status

echo ""
echo "============================================"
echo "  部署完成！"
echo "============================================"
echo ""
echo "接下来请执行以下操作："
echo "1. 访问后台管理页面: http://www.gravsport.tech/admin/index.html"
echo "2. 进入'数据同步'页面，执行'球员数据同步'"
echo "3. 查看执行日志，确认是否有调试信息输出"
echo "4. 进入'球员管理'页面，检查赛季统计数据"
echo "5. 访问球员详情页: http://www.gravsport.tech/player-detail.html?id=球员ID"
echo ""
