const cron = require('node-cron');
const { scrapeAllRankings } = require('./rankingScraper');
const { syncAllData } = require('./syncService');

// 定时任务配置
const SCHEDULE_CONFIG = {
  // 每天凌晨3点执行
  daily: '0 3 * * *',
  // 每周一凌晨3点执行
  weekly: '0 3 * * 1',
  // 每小时执行一次（测试用）
  hourly: '0 * * * *',
  // 每6小时执行一次（BSD API同步）
  every6Hours: '0 */6 * * *'
};

let isRunning = false;
let bsdSyncRunning = false;

/**
 * 执行爬取任务（原有BALLDONTLIE数据源）
 */
async function runScrapeTask() {
  if (isRunning) {
    console.log('爬取任务正在执行中，跳过本次...');
    return;
  }

  isRunning = true;
  console.log(`[${new Date().toLocaleString()}] 开始执行定时爬取任务...`);

  try {
    const result = await scrapeAllRankings();
    if (result.success) {
      console.log('定时爬取任务完成:', result.message);
    } else {
      console.error('定时爬取任务失败:', result.message);
    }
  } catch (error) {
    console.error('定时爬取任务异常:', error.message);
  } finally {
    isRunning = false;
  }
}

/**
 * 执行BSD Tennis API同步任务
 */
async function runBsdSyncTask() {
  if (bsdSyncRunning) {
    console.log('BSD同步任务正在执行中，跳过本次...');
    return;
  }

  bsdSyncRunning = true;
  console.log(`[${new Date().toLocaleString()}] 开始执行BSD Tennis API数据同步...`);

  try {
    const result = await syncAllData();
    if (result.success) {
      console.log('BSD Tennis API同步完成:', result);
    } else {
      console.error('BSD Tennis API同步失败:', result);
    }
  } catch (error) {
    console.error('BSD Tennis API同步异常:', error.message);
  } finally {
    bsdSyncRunning = false;
  }
}

/**
 * 启动定时任务
 */
function startScheduler(schedule = SCHEDULE_CONFIG.daily) {
  console.log(`启动定时任务，执行频率: ${schedule}`);

  // 验证cron表达式
  if (!cron.validate(schedule)) {
    console.error('无效的cron表达式:', schedule);
    return false;
  }

  // 创建原有爬取定时任务（每天凌晨3点）
  const task = cron.schedule(schedule, runScrapeTask, {
    scheduled: true,
    timezone: 'Asia/Shanghai'
  });

  // 创建BSD API同步定时任务（每6小时）
  const bsdTask = cron.schedule(SCHEDULE_CONFIG.every6Hours, runBsdSyncTask, {
    scheduled: true,
    timezone: 'Asia/Shanghai'
  });

  console.log('定时任务已启动（爬取任务 + BSD API同步任务）');
  return { task, bsdTask };
}

/**
 * 停止定时任务
 */
function stopScheduler(tasks) {
  if (tasks && tasks.task) {
    tasks.task.stop();
    console.log('爬取定时任务已停止');
  }
  if (tasks && tasks.bsdTask) {
    tasks.bsdTask.stop();
    console.log('BSD同步定时任务已停止');
  }
}

/**
 * 立即执行一次爬取（手动触发）
 */
async function runScrapeNow() {
  console.log('手动触发爬取任务...');
  return await runScrapeTask();
}

/**
 * 立即执行一次BSD同步（手动触发）
 */
async function runBsdSyncNow() {
  console.log('手动触发BSD Tennis API同步...');
  return await runBsdSyncTask();
}

module.exports = {
  startScheduler,
  stopScheduler,
  runScrapeNow,
  runBsdSyncNow,
  SCHEDULE_CONFIG,
  get isRunning() { return isRunning; },
  get bsdSyncRunning() { return bsdSyncRunning; }
};
