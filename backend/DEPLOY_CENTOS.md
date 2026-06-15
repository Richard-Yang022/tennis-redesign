# 腾讯云 CentOS 服务器部署指南

## 一、连接服务器

```bash
# Windows PowerShell 或 Git Bash
ssh root@你的服务器IP

# 或使用密钥
ssh -i ~/.ssh/your-key.pem root@你的服务器IP
```

## 二、系统更新

```bash
yum update -y
```

## 三、安装必要软件

### 1. 安装 Node.js 18 LTS

```bash
# 安装 NodeSource 源
curl -fsSL https://rpm.nodesource.com/setup_18.x | bash -

# 安装 Node.js
yum install -y nodejs

# 验证安装
node -v
npm -v
```

### 2. 安装 MongoDB 6.0

```bash
# 创建 MongoDB 源文件
cat > /etc/yum.repos.d/mongodb-org-6.0.repo << 'EOF'
[mongodb-org-6.0]
name=MongoDB 6.0 Repository
baseurl=https://repo.mongodb.org/yum/redhat/8/mongodb-org/6.0/x86_64/
gpgcheck=1
enabled=1
gpgkey=https://www.mongodb.org/static/pgp/server-6.0.asc
EOF

# 安装 MongoDB
yum install -y mongodb-org

# 启动并设置开机自启
systemctl start mongod
systemctl enable mongod

# 验证
systemctl status mongod
mongosh --eval "db.version()"
```

### 3. 安装 Nginx

```bash
# 安装 EPEL 源
yum install -y epel-release

# 安装 Nginx
yum install -y nginx

# 启动并设置开机自启
systemctl start nginx
systemctl enable nginx

# 验证
systemctl status nginx
```

### 4. 安装 Git

```bash
yum install -y git
```

### 5. 安装 PM2（Node.js 进程管理器）

```bash
npm install -g pm2
```

## 四、部署项目

### 1. 创建项目目录

```bash
mkdir -p /opt/tennis-gear
cd /opt/tennis-gear
```

### 2. 上传代码

**方式一：使用 Git（推荐）**
```bash
git clone https://github.com/your-username/tennis-gear.git .
cd backend
```

**方式二：使用 SCP 从本地上传**
```bash
# 在本地 PowerShell 执行
scp -r backend root@你的服务器IP:/opt/tennis-gear/
```

**方式三：使用 SFTP 工具**
- 使用 FileZilla、WinSCP 等工具上传 `backend` 文件夹到 `/opt/tennis-gear/`

### 3. 安装依赖

```bash
cd /opt/tennis-gear/backend
npm install
```

### 4. 配置环境变量

```bash
cat > .env << 'EOF'
PORT=3000
NODE_ENV=production
MONGODB_URI=mongodb://localhost:27017/tennis_gear
JWT_SECRET=your-super-secret-jwt-key-change-this-2024
ADMIN_USERNAME=admin
ADMIN_PASSWORD=YourStrongPassword123!
UPLOAD_PATH=./uploads
EOF
```

**⚠️ 重要：修改以下配置**
- `JWT_SECRET`: 改为随机字符串（至少32位）
- `ADMIN_PASSWORD`: 改为强密码

### 5. 创建上传目录

```bash
mkdir -p uploads
chmod 755 uploads
```

### 6. 导入初始数据（可选）

```bash
npm run seed
```

### 7. 使用 PM2 启动服务

```bash
# 启动应用
pm2 start server.js --name tennis-backend

# 查看状态
pm2 status

# 查看日志
pm2 logs tennis-backend

# 设置开机自启
pm2 startup systemd
pm2 save
```

## 五、配置 Nginx 反向代理

### 1. 创建配置文件

```bash
cat > /etc/nginx/conf.d/tennis.conf << 'EOF'
server {
    listen 80;
    server_name _;  # 使用 _ 表示接受所有域名/IP

    # 管理后台静态页面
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

    # 上传的文件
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

### 2. 测试并重载配置

```bash
# 测试配置语法
nginx -t

# 重载 Nginx
systemctl reload nginx
```

## 六、配置防火墙

### 1. 使用 firewalld（CentOS 默认）

```bash
# 开放 HTTP 端口
firewall-cmd --permanent --add-service=http

# 开放 HTTPS 端口（后续配置 SSL 使用）
firewall-cmd --permanent --add-service=https

# 重载防火墙
firewall-cmd --reload

# 查看状态
firewall-cmd --list-all
```

### 2. 腾讯云安全组配置

登录腾讯云控制台：
1. 进入「云服务器」→「安全组」
2. 找到对应的安全组，点击「修改规则」
3. 添加入站规则：

| 类型 | 来源 | 协议端口 | 策略 |
|------|------|---------|------|
| HTTP | 0.0.0.0/0 | TCP:80 | 允许 |
| HTTPS | 0.0.0.0/0 | TCP:443 | 允许 |
| SSH | 你的IP | TCP:22 | 允许 |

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

### 2. 测试接口

```bash
# 本地测试
curl http://localhost:3000/api/health

# 应该返回：
# {"success":true,"message":"服务运行正常",...}
```

### 3. 浏览器访问

- **管理后台**：`http://你的服务器IP/admin/index.html`
- **API 接口**：`http://你的服务器IP/api/rackets/public`

默认登录账号：
- 用户名：`admin`
- 密码：你在 `.env` 中设置的 `ADMIN_PASSWORD`

## 八、配置 HTTPS（SSL 证书）

### 使用 Certbot 免费证书

```bash
# 安装 Certbot
yum install -y certbot python3-certbot-nginx

# 申请证书（按提示输入邮箱、同意协议）
certbot --nginx -d your-domain.com

# 如果没有域名，使用 IP 证书（需手动配置）
```

### 手动配置 IP 证书（无域名时）

```bash
# 生成自签名证书（仅测试使用）
mkdir -p /etc/nginx/ssl
cd /etc/nginx/ssl
openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
  -keyout nginx.key -out nginx.crt \
  -subj "/C=CN/ST=Beijing/L=Beijing/O=MyCompany/CN=你的服务器IP"

# 修改 Nginx 配置启用 HTTPS
cat >> /etc/nginx/conf.d/tennis.conf << 'EOF'

server {
    listen 443 ssl;
    server_name _;
    
    ssl_certificate /etc/nginx/ssl/nginx.crt;
    ssl_certificate_key /etc/nginx/ssl/nginx.key;
    
    # 其他配置同上...
}
EOF

nginx -t
systemctl reload nginx
```

## 九、常用维护命令

```bash
# 查看应用日志
pm2 logs tennis-backend

# 重启应用
pm2 restart tennis-backend

# 停止应用
pm2 stop tennis-backend

# 查看 Nginx 日志
tail -f /var/log/nginx/access.log
tail -f /var/log/nginx/error.log

# 查看 MongoDB 日志
tail -f /var/log/mongodb/mongod.log

# 备份数据库
mkdir -p /backup
mongodump --db tennis_gear --out /backup/$(date +%Y%m%d)

# 恢复数据库
mongorestore --db tennis_gear /backup/20240101/tennis_gear

# 重启所有服务
systemctl restart nginx
systemctl restart mongod
pm2 restart tennis-backend
```

## 十、故障排查

### 问题1：无法访问网站

```bash
# 1. 检查安全组
# 登录腾讯云控制台确认 80 端口已开放

# 2. 检查防火墙
firewall-cmd --list-all

# 3. 检查 Nginx
systemctl status nginx
nginx -t

# 4. 检查应用
pm2 status
curl http://localhost:3000/api/health
```

### 问题2：MongoDB 连接失败

```bash
# 检查 MongoDB 状态
systemctl status mongod

# 查看日志
journalctl -u mongod -n 50

# 如果启动失败，可能是权限问题
chown -R mongod:mongod /var/lib/mongo
chown -R mongod:mongod /var/log/mongodb
systemctl restart mongod
```

### 问题3：端口被占用

```bash
# 查看端口占用
netstat -tlnp | grep 3000

# 或
ss -tlnp | grep 3000

# 杀掉进程
kill -9 <PID>
```

### 问题4：权限不足

```bash
# 修改项目目录权限
chown -R root:root /opt/tennis-gear
chmod -R 755 /opt/tennis-gear

# 确保 uploads 目录可写
chmod 777 /opt/tennis-gear/backend/uploads
```

## 十一、卸载/清理

```bash
# 停止服务
pm2 stop tennis-backend
pm2 delete tennis-backend
systemctl stop nginx
systemctl stop mongod

# 卸载软件
yum remove -y nodejs mongodb-org nginx

# 删除项目
rm -rf /opt/tennis-gear

# 删除数据库（谨慎操作）
rm -rf /var/lib/mongo
```

---

## 参考链接

- [Node.js 官方](https://nodejs.org/)
- [MongoDB CentOS 安装文档](https://www.mongodb.com/docs/manual/tutorial/install-mongodb-on-red-hat/)
- [Nginx 官方](https://nginx.org/)
- [PM2 官方文档](https://pm2.keymetrics.io/)
