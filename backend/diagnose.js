// MongoDB 连接诊断脚本
// 使用方法: node diagnose.js

require('dotenv').config();

console.log('========================================');
console.log('  MongoDB 连接诊断工具');
console.log('========================================');
console.log('');

// 检查环境变量
console.log('[1] 检查环境变量...');
console.log(`MONGODB_URI: ${process.env.MONGODB_URI || '未设置'}`);
console.log(`NODE_ENV: ${process.env.NODE_ENV || '未设置'}`);
console.log('');

// 检查 MongoDB 服务
console.log('[2] 检查 MongoDB 服务...');
const { execSync } = require('child_process');

try {
  const status = execSync('systemctl status mongod', { encoding: 'utf8', timeout: 5000 });
  if (status.includes('active (running)')) {
    console.log('✅ MongoDB 服务正在运行');
  } else {
    console.log('❌ MongoDB 服务未运行');
    console.log('请执行: sudo systemctl start mongod');
  }
} catch (e) {
  console.log('❌ 无法检查 MongoDB 服务状态');
  console.log('请执行: sudo systemctl status mongod');
}
console.log('');

// 测试 MongoDB 连接
console.log('[3] 测试 MongoDB 连接...');
const mongoose = require('mongoose');

mongoose.set('debug', true);

const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/tennis_gear';

mongoose.connect(uri, {
  serverSelectionTimeoutMS: 5000,
  socketTimeoutMS: 10000
}).then(async () => {
  console.log('✅ MongoDB 连接成功');
  console.log('');
  
  // 检查数据库
  console.log('[4] 检查数据库...');
  const db = mongoose.connection.db;
  const collections = await db.listCollections().toArray();
  console.log(`数据库中的集合: ${collections.map(c => c.name).join(', ')}`);
  console.log('');
  
  // 检查球员数据
  console.log('[5] 检查球员数据...');
  const Player = require('./models/Player');
  const totalPlayers = await Player.countDocuments();
  console.log(`球员总数: ${totalPlayers}`);
  
  if (totalPlayers > 0) {
    const samplePlayer = await Player.findOne().sort({ updatedAt: -1 });
    console.log('');
    console.log('最新更新的球员:');
    console.log(`  姓名: ${samplePlayer.name}`);
    console.log(`  英文名: ${samplePlayer.nameEn}`);
    console.log(`  排名: ${samplePlayer.currentRanking}`);
    console.log(`  积分: ${samplePlayer.points}`);
    console.log(`  胜率: ${samplePlayer.winRate || 0}%`);
    console.log(`  胜负: ${samplePlayer.wins || 0}-${samplePlayer.losses || 0}`);
    console.log(`  更新时间: ${samplePlayer.updatedAt}`);
    console.log('');
    
    // 检查是否有赛季统计数据
    const playersWithStats = await Player.countDocuments({ 
      $or: [
        { winRate: { $gt: 0 } },
        { wins: { $gt: 0 } },
        { losses: { $gt: 0 } }
      ]
    });
    console.log(`有赛季统计数据的球员: ${playersWithStats}/${totalPlayers}`);
    
    if (playersWithStats === 0) {
      console.log('');
      console.log('⚠️  警告: 没有球员有赛季统计数据');
      console.log('可能原因:');
      console.log('  1. BSD API 返回的数据中没有赛季统计字段');
      console.log('  2. syncService.js 的数据解析逻辑有问题');
      console.log('  3. 数据库写入失败');
      console.log('');
      console.log('建议:');
      console.log('  1. 检查后台"执行日志"中的调试信息');
      console.log('  2. 查看 BSD API 原始数据');
      console.log('  3. 检查 syncService.js 中的字段映射');
    }
  } else {
    console.log('⚠️  数据库中没有球员数据');
    console.log('请执行: 在后台管理页面点击"球员数据同步"');
  }
  
  console.log('');
  console.log('========================================');
  console.log('  诊断完成');
  console.log('========================================');
  
  process.exit(0);
}).catch(err => {
  console.log('');
  console.log('❌ MongoDB 连接失败');
  console.log(`错误信息: ${err.message}`);
  console.log('');
  console.log('可能原因:');
  console.log('  1. MongoDB 服务未启动');
  console.log('  2. 连接字符串错误');
  console.log('  3. 网络问题');
  console.log('');
  console.log('解决方法:');
  console.log('  1. 启动 MongoDB: sudo systemctl start mongod');
  console.log('  2. 检查 .env 文件中的 MONGODB_URI');
  console.log('  3. 测试连接: mongosh');
  
  process.exit(1);
});
