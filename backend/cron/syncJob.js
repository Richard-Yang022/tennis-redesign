const cron = require('node-cron');
const { syncAllData } = require('../services/syncService');

// 每6小时同步一次数据
// 0 */6 * * * 表示每6小时的第0分钟执行
const syncJob = cron.schedule('0 */6 * * *', async () => {
  console.log(`[${new Date().toISOString()}] 开始定时同步任务...`);
  try {
    const result = await syncAllData();
    console.log(`[${new Date().toISOString()}] 定时同步完成:`, result);
  } catch (error) {
    console.error(`[${new Date().toISOString()}] 定时同步失败:`, error.message);
  }
}, {
  scheduled: false // 默认不启动，在server.js中控制
});

module.exports = syncJob;
