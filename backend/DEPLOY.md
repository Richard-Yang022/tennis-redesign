# 腾讯云服务器部署指南

## 一、服务器环境准备

### 1. 连接服务器
```bash
# 使用 SSH 连接（Windows 可用 PowerShell 或 Git Bash）
ssh root@你的服务器IP

# 或使用密钥
ssh -i ~/.ssh/your-key.pem root@你的服务器IP
```

### 2. 系统更新
```bash
# CentOS/RHEL
yum update -y

# Ubuntu/Debian
apt update && apt upgrade -y
```

---

## 二、安装必要软件

### 1. 安装 Node.js 18+

**CentOS/RHEL:**
```bash
# 安装 NodeSource 源
curl -fsSL https://rpm.nodesource.com/setup_18.x | bash -

# 安装 Node.js
yum install -y nodejs

# 验证
node -v
npm -v
```

**Ubuntu/Debian:**
```bash
# 安装 NodeSource 源
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -

# 安装 Node.js
apt-get install -y nodejs

# 验证
node -v
npm -v
```

### 2. 安装 MongoDB

**CentOS/RHEL:**
```bash
# 添加 MongoDB 源
cat > /etc/yum.repos.d/mongodb-org-6.0.repo << 'EOF'
[mongodb-org-6.0]
name=MongoDB Repository
baseurl=https://repo.mongodb.org/yum/redhat/$releasever/mongodb-org/6.0/x86_64/
gpgcheck=1
enabled=1
gpgkey=https://www.mongodb.org/static/pgp/server-6.0.asc
EOF

# 安装
yum install -y mongodb-org

# 启动服务
systemctl start mongod
systemctl enable mongod
```

**Ubuntu 20.04:**
```bash
# 导入公钥
wget -qO - https://www.mongodb.org/static/pgp/server-6.0.asc | sudo apt-key add -

# 添加源
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/6.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-6.0.list

# 更新并安装
apt-get update
apt-get install -y mongodb-org

# 启动服务
systemctl start mongod
systemctl enable mongod
```

**验证 MongoDB:**
```bash
# 检查状态
systemctl status mongod

# 进入 MongoDB shell
mongosh

# 创建数据库（可选）
use tennis_gear
exit
```

### 3. 安装 Nginx（反向代理）

**CentOS/RHEL:**
```bash
yum install -y epel-release
yum install -y nginx

systemctl start nginx
systemctl enable nginx
```

**Ubuntu/Debian:**
```bash
apt install -y nginx

systemctl start nginx
systemctl enable nginx
```

### 4. 安装 PM2（进程管理）
```bash
npm install -g pm2
```

### 5. 安装 Git（用于拉取代码）
```bash
# CentOS/RHEL
yum install -y git

# Ubuntu/Debian
apt install -y git
```

---

## 三、部署后端项目

### 1. 上传代码到服务器

**方式一：使用 Git（推荐）**
```bash
# 在服务器上克隆代码
cd /opt
git clone https://github.com/your-repo/tennis-gear.git
cd tennis-gear/backend
```

**方式二：使用 SCP 上传**
```bash
# 在本地执行
scp -r backend root@你的服务器IP:/opt/tennis-gear/
```

**方式三：使用 SFTP 工具**
- 使用 FileZilla、WinSCP 等工具上传

### 2. 安装依赖
```bash
cd /opt/tennis-gear/backend
npm install
```

### 3. 配置环境变量
```bash
# 创建 .env 文件
cat > .env << 'EOF'
PORT=3000
NODE_ENV=production
MONGODB_URI=mongodb://localhost:27017/tennis_gear
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
ADMIN_USERNAME=admin
ADMIN_PASSWORD=your-strong-password-here
UPLOAD_PATH=./uploads
EOF
```

**注意：**
- 修改 `JWT_SECRET` 为随机字符串
- 修改 `ADMIN_PASSWORD` 为强密码
- 如果 MongoDB 有认证，修改 `MONGODB_URI`

### 4. 创建上传目录
```bash
mkdir -p uploads
chmod 755 uploads
```

### 5. 导入初始数据（可选）
```bash
npm run seed
```

### 6. 使用 PM2 启动服务
```bash
# 启动
pm2 start server.js --name tennis-backend

# 查看状态
pm2 status

# 查看日志
pm2 logs tennis-backend

# 设置开机自启
pm2 startup
pm2 save
```

---

## 四、配置 Nginx 反向代理

### 1. 创建 Nginx 配置文件

```bash
cat > /etc/nginx/conf.d/tennis.conf << 'EOF'
server {
    listen 80;
    server_name your-domain.com;  # 修改为你的域名或服务器IP

    # 管理后台
    location /admin {
        alias /opt/tennis-gear/backend/admin;
        index index.html;
        try_files $uri $uri/ =404;
    }

    # API 接口
    location /api {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # 上传文件
    location /uploads {
        alias /opt/tennis-gear/backend/uploads;
        expires 30d;
        add_header Cache-Control "public, immutable";
    }

    # 健康检查
    location /health {
        proxy_pass http://localhost:3000/api/health;
    }
}
EOF
```

### 2. 测试并重载 Nginx
```bash
# 测试配置
nginx -t

# 重载配置
systemctl reload nginx
```

---

## 五、配置防火墙

### 1. 开放必要端口

**使用 firewalld (CentOS/RHEL):**
```bash
# 开放 HTTP
firewall-cmd --permanent --add-service=http

# 开放 HTTPS（后续配置 SSL 时使用）
firewall-cmd --permanent --add-service=https

# 重载防火墙
firewall-cmd --reload

# 查看状态
firewall-cmd --list-all
```

**使用 ufw (Ubuntu/Debian):**
```bash
# 开放 HTTP
ufw allow 80/tcp

# 开放 HTTPS
ufw allow 443/tcp

# 启用防火墙
ufw enable

# 查看状态
ufw status
```

### 2. 腾讯云安全组配置

在腾讯云控制台：
1. 进入「云服务器」→「安全组」
2. 选择对应的安全组，点击「修改规则」
3. 添加入站规则：
   - 端口：80，来源：0.0.0.0/0
   - 端口：443，来源：0.0.0.0/0（HTTPS）
   - 端口：22，来源：你的IP（SSH，限制访问）

---

## 六、配置 HTTPS（SSL 证书）

### 使用 Certbot 免费证书

```bash
# 安装 Certbot
# CentOS
yum install -y certbot python3-certbot-nginx

# Ubuntu
apt install -y certbot python3-certbot-nginx

# 申请证书（按提示操作）
certbot --nginx -d your-domain.com

# 自动续期测试
certbot renew --dry-run
```

---

## 七、验证部署

### 1. 检查服务状态
```bash
# 检查 PM2
pm2 status

# 检查 Nginx
systemctl status nginx

# 检查 MongoDB
systemctl status mongod
```

### 2. 测试访问
```bash
# 本地测试
curl http://localhost/api/health

# 外部访问（替换为你的服务器IP或域名）
curl http://your-server-ip/api/health
```

### 3. 浏览器访问
- 管理后台：http://your-server-ip/admin/index.html
- API 接口：http://your-server-ip/api/rackets/public

---

## 八、常用维护命令

```bash
# 查看应用日志
pm2 logs tennis-backend

# 重启应用
pm2 restart tennis-backend

# 停止应用
pm2 stop tennis-backend

# 查看 MongoDB 日志
tail -f /var/log/mongodb/mongod.log

# 查看 Nginx 日志
tail -f /var/log/nginx/access.log
tail -f /var/log/nginx/error.log

# 备份 MongoDB
mongodump --db tennis_gear --out /backup/$(date +%Y%m%d)

# 恢复 MongoDB
mongorestore --db tennis_gear /backup/20240101/tennis_gear
```

---

## 九、故障排查

### 1. 无法访问网站
- 检查安全组规则
- 检查防火墙设置
- 检查 Nginx 配置：`nginx -t`
- 检查应用是否运行：`pm2 status`

### 2. 数据库连接失败
- 检查 MongoDB 状态：`systemctl status mongod`
- 检查连接字符串
- 检查 MongoDB 端口：27017

### 3. 端口被占用
```bash
# 查看端口占用
netstat -tlnp | grep 3000

# 杀掉进程
kill -9 <PID>
```

### 4. 权限问题
```bash
# 修改目录权限
chown -R root:root /opt/tennis-gear
chmod -R 755 /opt/tennis-gear
```

---

## 十、性能优化建议

1. **启用 Gzip 压缩**（Nginx 配置中添加）
2. **配置 Redis 缓存**（高频数据）
3. **使用 CDN**（静态资源）
4. **数据库索引优化**
5. **定期清理日志文件**

---

## 参考文档

- [Node.js 官方文档](https://nodejs.org/docs/)
- [MongoDB 官方文档](https://docs.mongodb.com/)
- [Nginx 官方文档](https://nginx.org/en/docs/)
- [PM2 官方文档](https://pm2.keymetrics.io/docs/usage/quick-start/)
