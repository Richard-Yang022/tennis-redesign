const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');
require('dotenv').config();

const { errorHandler, notFound } = require('./middleware/errorHandler');
const { auth } = require('./middleware/auth');

// 导入路由
const authRoutes = require('./routes/auth');
const racketRoutes = require('./routes/rackets');
const playerRoutes = require('./routes/players');
const adminRoutes = require('./routes/admin');
const uploadRoutes = require('./routes/upload');
const scraperRoutes = require('./routes/scraper');
const syncRoutes = require('./routes/sync');

// 导入初始化脚本
const { createDefaultAdmin } = require('./scripts/init');

// 导入定时任务
const { startScheduler } = require('./services/scheduler');

const app = express();

// 安全中间件
app.use(helmet());

// 限流配置（trustProxy在配置中处理，避免与全局trust proxy冲突）
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15分钟
  max: 100, // 每个IP限制100个请求
  message: {
    success: false,
    message: '请求过于频繁，请稍后再试'
  },
  trustProxy: false // 禁用trustProxy验证，避免与Nginx反向代理冲突
});
app.use(limiter);

// CORS配置 - 允许特定域名
const allowedOrigins = [
  'http://localhost:8080',
  'http://localhost:3000',
  'http://127.0.0.1:8080',
  'https://www.gravsport.tech',
  'http://www.gravsport.tech',
  'https://gravsport.tech',
  'http://gravsport.tech',
  'https://www.tennisgood.cn',
  'http://www.tennisgood.cn',
  'https://tennisgood.cn',
  'http://tennisgood.cn'
];

app.use(cors({
  origin: function(origin, callback) {
    // 允许没有 origin 的请求（如移动应用或 curl）
    if (!origin) return callback(null, true);
    if (allowedOrigins.indexOf(origin) === -1) {
      console.log(`[CORS] 拒绝来源: ${origin}`);
      return callback(new Error('CORS policy: Origin not allowed'), false);
    }
    console.log(`[CORS] 允许来源: ${origin}`);
    return callback(null, true);
  },
  credentials: true
}));

// 解析JSON请求体
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// 静态文件服务
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// 管理后台静态页面
app.use('/admin', express.static(path.join(__dirname, 'admin')));

// 数据库连接
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/tennis_gear', {
      // 这些选项在 Mongoose 6+ 中已设为默认值，可以省略
      // useNewUrlParser: true,
      // useUnifiedTopology: true,
    });
    console.log(`MongoDB 连接成功: ${conn.connection.host}`);
    
    // 创建默认管理员
    await createDefaultAdmin();
  } catch (error) {
    console.error('MongoDB 连接失败:', error.message);
    process.exit(1);
  }
};

// API路由
app.use('/api/auth', authRoutes);
app.use('/api/rackets', racketRoutes);
app.use('/api/players', playerRoutes);
app.use('/api/admin', auth, adminRoutes);
app.use('/api/upload', auth, uploadRoutes);
app.use('/api/scraper', auth, scraperRoutes);
app.use('/api/sync', syncRoutes);

// 健康检查
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: '服务运行正常',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// 404处理
app.use(notFound);

// 全局错误处理
app.use(errorHandler);

// 启动服务器
const PORT = process.env.PORT || 3000;

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`服务器运行在端口 ${PORT}`);
    console.log(`环境: ${process.env.NODE_ENV || 'development'}`);
    
    // 启动定时任务（每天凌晨3点执行）
    startScheduler('0 3 * * *');
  });
});

// 未捕获的异常处理
process.on('unhandledRejection', (err) => {
  console.error('未处理的 Promise 拒绝:', err);
  // 在生产环境中，这里可以发送告警通知
});

process.on('uncaughtException', (err) => {
  console.error('未捕获的异常:', err);
  process.exit(1);
});
