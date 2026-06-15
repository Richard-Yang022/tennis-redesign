# 网球装备图鉴 - 后端管理系统

## 项目简介

这是一个完整的网球装备图鉴后端系统，提供 RESTful API 接口和管理后台，支持球拍数据的管理和维护。

## 技术栈

- **运行环境**: Node.js 18+
- **框架**: Express.js
- **数据库**: MongoDB
- **认证**: JWT (JSON Web Token)

## 功能特性

### API 接口
- ✅ 球拍数据 CRUD 操作
- ✅ 品牌、打法类型筛选
- ✅ 热度统计和浏览量追踪
- ✅ 图片上传功能
- ✅ JWT 身份认证

### 管理后台
- ✅ 数据概览仪表盘
- ✅ 球拍列表管理
- ✅ 管理员账号管理
- ✅ 响应式设计

### 安全性
- ✅ JWT Token 认证
- ✅ 角色权限控制（superadmin, admin, editor）
- ✅ 请求限流
- ✅ 输入验证
- ✅ 密码加密存储

## 快速开始

### 1. 环境要求

- Node.js 18+
- MongoDB 4.4+
- npm 或 yarn

### 2. 安装依赖

```bash
cd backend
npm install
```

### 3. 配置环境变量

复制 `.env.example` 为 `.env` 并修改配置：

```bash
cp .env.example .env
```

主要配置项：
```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/tennis_gear
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
ADMIN_USERNAME=admin
ADMIN_PASSWORD=admin123
```

### 4. 启动 MongoDB

确保 MongoDB 服务正在运行：

```bash
# macOS (使用 Homebrew)
brew services start mongodb-community

# Linux
sudo systemctl start mongod

# Windows
# 使用 MongoDB Compass 或手动启动服务
```

### 5. 初始化数据（可选）

首次运行时，系统会自动创建默认管理员账号。你也可以导入初始数据：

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

服务器启动后：
- API 地址: http://localhost:3000/api
- 管理后台: http://localhost:3000/admin/index.html
- 健康检查: http://localhost:3000/api/health

## 默认账号

首次启动后，使用以下账号登录管理后台：

- **用户名**: admin
- **密码**: admin123

⚠️ **重要**: 请在首次登录后立即修改默认密码！

## API 文档

### 认证接口

#### 登录
```http
POST /api/auth/login
Content-Type: application/json

{
  "username": "admin",
  "password": "admin123"
}
```

响应：
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "admin": {
      "id": "...",
      "username": "admin",
      "role": "superadmin"
    }
  }
}
```

### 球拍接口（公开）

#### 获取所有球拍
```http
GET /api/rackets/public?brand=Wilson&playStyle=控球型&sortBy=heat
```

#### 获取单个球拍
```http
GET /api/rackets/public/:id
```

### 球拍接口（需认证）

在请求头中添加 Token：
```http
Authorization: Bearer <your-token>
```

#### 获取所有球拍（管理）
```http
GET /api/rackets?page=1&limit=10
```

#### 创建球拍
```http
POST /api/rackets
Content-Type: application/json

{
  "seriesName": "Pro Staff",
  "brand": "Wilson",
  "description": "传奇系列...",
  "playStyle": "控球型",
  "playerType": "进阶/专业"
}
```

#### 更新球拍
```http
PUT /api/rackets/:id
Content-Type: application/json

{
  "seriesName": "Pro Staff v2"
}
```

#### 删除球拍（软删除）
```http
DELETE /api/rackets/:id
```

### 图片上传

```http
POST /api/upload/image
Content-Type: multipart/form-data

file: <image-file>
```

## 角色权限

| 角色 | 查看数据 | 编辑数据 | 删除数据 | 管理管理员 |
|------|---------|---------|---------|-----------|
| editor | ✅ | ✅ | ❌ | ❌ |
| admin | ✅ | ✅ | ✅ | ❌ |
| superadmin | ✅ | ✅ | ✅ | ✅ |

## 项目结构

```
backend/
├── server.js              # 应用入口
├── package.json           # 依赖配置
├── .env.example          # 环境变量示例
├── models/               # 数据模型
│   ├── Racket.js         # 球拍模型
│   └── Admin.js          # 管理员模型
├── routes/               # 路由
│   ├── auth.js           # 认证路由
│   ├── rackets.js        # 球拍路由
│   ├── admin.js          # 管理员路由
│   └── upload.js         # 上传路由
├── middleware/           # 中间件
│   ├── auth.js           # 认证中间件
│   ├── errorHandler.js   # 错误处理
│   └── upload.js         # 文件上传
├── scripts/              # 脚本
│   ├── init.js           # 初始化脚本
│   └── seed.js           # 数据导入
└── admin/                # 管理后台
    └── index.html        # 管理页面
```

## 后续优化建议

1. **部署优化**
   - 使用 PM2 管理进程
   - 配置 Nginx 反向代理
   - 启用 HTTPS

2. **数据库优化**
   - 添加数据库索引
   - 实现缓存机制（Redis）
   - 定期备份数据

3. **功能扩展**
   - 添加更多网球装备类型（球鞋、球线等）
   - 评论和评分功能
   - 球拍对比功能

4. **安全增强**
   - 实现刷新 Token
   - 添加操作日志
   - IP 白名单

## 许可证

MIT License
