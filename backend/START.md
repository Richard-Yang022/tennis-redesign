# 后端启动指南

## 环境要求

1. **Node.js 18+** 
   - 下载地址: https://nodejs.org/
   - 选择 LTS 版本

2. **MongoDB**
   - 下载地址: https://www.mongodb.com/try/download/community
   - 或者使用 MongoDB Atlas 云服务

## 启动步骤

### 1. 安装 Node.js
下载并安装 Node.js，安装完成后验证：
```bash
node -v
npm -v
```

### 2. 安装 MongoDB
- **Windows**: 下载 MSI 安装包，按向导安装
- **macOS**: `brew tap mongodb/brew && brew install mongodb-community`
- **Linux**: 参考官方文档

启动 MongoDB 服务：
```bash
# Windows (以管理员身份运行)
net start MongoDB

# macOS
brew services start mongodb-community

# Linux
sudo systemctl start mongod
```

### 3. 安装项目依赖
在 `backend` 目录下打开终端，执行：
```bash
npm install
```

### 4. 配置环境变量
复制 `.env.example` 为 `.env`：
```bash
cp .env.example .env
```

编辑 `.env` 文件，确保配置正确：
```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/tennis_gear
JWT_SECRET=your-secret-key-here
ADMIN_USERNAME=admin
ADMIN_PASSWORD=admin123
```

### 5. 导入初始数据（可选）
```bash
npm run seed
```

### 6. 启动服务器
```bash
# 开发模式（热重载）
npm run dev

# 生产模式
npm start
```

看到以下输出表示启动成功：
```
MongoDB 连接成功: localhost
✅ 默认管理员创建成功
   用户名: admin
   密码: admin123
   请登录后立即修改默认密码！
服务器运行在端口 3000
环境: development
```

### 7. 访问管理后台
浏览器打开: http://localhost:3000/admin/index.html

默认账号：
- 用户名: `admin`
- 密码: `admin123`

## 常见问题

### 1. 端口被占用
修改 `.env` 中的 `PORT` 为其他端口，如 `3001`

### 2. MongoDB 连接失败
- 检查 MongoDB 服务是否启动
- 检查连接字符串是否正确
- 如果 MongoDB 有认证，修改连接字符串格式：
  ```
  mongodb://username:password@localhost:27017/tennis_gear
  ```

### 3. 跨域问题
如果前端和后端运行在不同端口，确保 CORS 配置正确。默认已配置允许 `localhost:3001` 和 `localhost:8080`。

### 4. 图片上传失败
确保 `uploads` 目录存在且有写入权限：
```bash
mkdir uploads
```

## API 测试

启动后可以用浏览器或 Postman 测试：

1. **健康检查**
   ```
   GET http://localhost:3000/api/health
   ```

2. **登录**
   ```
   POST http://localhost:3000/api/auth/login
   Content-Type: application/json
   
   {
     "username": "admin",
     "password": "admin123"
   }
   ```

3. **获取球拍列表**
   ```
   GET http://localhost:3000/api/rackets/public
   ```

## 部署到生产环境

### 使用 PM2 管理进程
```bash
npm install -g pm2
pm2 start server.js --name tennis-backend
```

### 配置 Nginx 反向代理
```nginx
server {
    listen 80;
    server_name your-domain.com;
    
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

### 使用云服务
- **Vercel**: 适合前端部署
- **Railway/Render**: 适合 Node.js 后端
- **MongoDB Atlas**: 云数据库
