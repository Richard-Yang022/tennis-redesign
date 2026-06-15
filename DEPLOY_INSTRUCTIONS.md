# 网球谷 v1.4.1 部署说明

## 问题

Git 推送在当前环境中不稳定，导致代码无法同步到 GitHub。

## 解决方案

使用部署包直接上传到服务器。

## 部署步骤

### 1. 下载部署包

部署包已创建：`tennis-gear-deploy-v1.4.1-20260428_175904.zip`

### 2. 上传到服务器

```bash
# 在本地执行（Windows PowerShell）
scp tennis-gear-deploy-v1.4.1-*.zip root@你的服务器IP:/opt/

# 或者使用其他方式上传到服务器 /opt/ 目录
```

### 3. 在服务器上解压并部署

```bash
# SSH 到服务器
ssh root@你的服务器IP

# 进入 /opt 目录
cd /opt

# 备份当前项目（重要！）
cp -r tennis-gear tennis-gear-backup-$(date +%Y%m%d_%H%M%S)

# 解压部署包
unzip -o tennis-gear-deploy-v1.4.1-*.zip -d tennis-gear-new/

# 复制新文件到项目目录
cp -r tennis-gear-new/backend/* tennis-gear/backend/
cp -r tennis-gear-new/web/* tennis-gear/web/
cp tennis-gear-new/VERSION.md tennis-gear/

# 清理临时文件
rm -rf tennis-gear-new
rm tennis-gear-deploy-v1.4.1-*.zip

# 进入项目目录
cd tennis-gear

# 重启服务
pm2 restart tennis-backend --update-env

# 查看服务状态
pm2 status
```

### 4. 验证部署

```bash
# 检查 syncService.js 是否有调试日志
grep -c "DEBUG" backend/services/syncService.js

# 检查 player-detail.html 是否有新样式
grep -c "player-hero" web/player-detail.html

# 检查 main.js 是否有排序逻辑
grep -c "currentRanking" web/js/main.js
```

### 5. 执行数据同步

1. 访问后台管理页面：`http://www.gravsport.tech/admin/index.html`
2. 进入"数据同步"页面
3. 点击"执行基础爬取"
4. 查看执行日志，确认有调试信息输出
5. 进入"球员管理"页面，检查赛季统计数据

## 文件变更说明

### v1.4.1 更新内容

1. **backend/services/syncService.js**
   - 添加调试日志
   - 修复赛季统计字段读取逻辑
   - 修复数据库写入逻辑

2. **backend/services/bsdTennisApi.js**
   - 添加分页逻辑，获取100条数据

3. **backend/services/rankingScraper.js**
   - 改用 BSD API 获取数据

4. **web/js/main.js**
   - 添加按排名排序逻辑

5. **web/player-detail.html**
   - 添加赛季统计卡片
   - 添加数据更新时间显示

6. **backend/admin/index.html**
   - 添加赛季统计字段显示

## 如果仍然有问题

请检查：
1. MongoDB 服务是否运行：`systemctl status mongod`
2. 环境变量是否正确：`cat backend/.env | grep BSD_TENNIS`
3. 服务日志：`pm2 logs tennis-backend --lines 50`
