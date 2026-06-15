const express = require('express');
const router = express.Router();
const { scrapeAllRankings } = require('../services/rankingScraper');
const { runScrapeNow, isRunning } = require('../services/scheduler');
const Player = require('../models/Player');

// 执行历史记录（内存存储，重启后清空）
const executionHistory = [];
const MAX_HISTORY = 50;

/**
 * 添加执行记录
 */
function addExecutionRecord(record) {
  executionHistory.unshift(record);
  if (executionHistory.length > MAX_HISTORY) {
    executionHistory.pop();
  }
}

/**
 * @route POST /api/scraper/run
 * @desc 手动触发爬取任务
 * @access Admin
 */
router.post('/run', async (req, res) => {
  try {
    console.log('收到手动爬取请求');
    
    // 检查是否正在运行
    if (isRunning) {
      return res.status(409).json({
        success: false,
        message: '爬取任务正在执行中，请稍后再试'
      });
    }
    
    // 执行爬取
    const startTime = Date.now();
    const result = await scrapeAllRankings();
    const duration = Date.now() - startTime;
    
    const record = {
      id: Date.now().toString(),
      type: 'manual',
      timestamp: new Date().toISOString(),
      success: result.success,
      atpCount: result.atpCount || 0,
      wtaCount: result.wtaCount || 0,
      totalCount: (result.atpCount || 0) + (result.wtaCount || 0),
      duration,
      message: result.message || (result.success ? '执行成功' : '执行失败')
    };
    
    addExecutionRecord(record);
    
    if (result.success) {
      res.json({
        success: true,
        message: '爬取任务执行成功',
        data: record
      });
    } else {
      res.status(500).json({
        success: false,
        message: result.message || '爬取任务执行失败',
        data: record
      });
    }
  } catch (error) {
    console.error('手动爬取失败:', error);
    const record = {
      id: Date.now().toString(),
      type: 'manual',
      timestamp: new Date().toISOString(),
      success: false,
      message: error.message || '服务器内部错误'
    };
    addExecutionRecord(record);
    
    res.status(500).json({
      success: false,
      message: error.message || '服务器内部错误',
      data: record
    });
  }
});

/**
 * @route GET /api/scraper/status
 * @desc 获取爬取任务状态和统计数据
 * @access Admin
 */
router.get('/status', async (req, res) => {
  try {
    // 获取球员统计
    const atpCount = await Player.countDocuments({ gender: 'M' });
    const wtaCount = await Player.countDocuments({ gender: 'W' });
    const chineseCount = await Player.countDocuments({ isChinese: true });
    
    // 获取最近更新的球员
    const lastUpdated = await Player.find()
      .sort({ updatedAt: -1 })
      .limit(5)
      .select('name gender currentRanking updatedAt');
    
    res.json({
      success: true,
      data: {
        isRunning,
        stats: {
          atpCount,
          wtaCount,
          chineseCount,
          totalCount: atpCount + wtaCount
        },
        lastUpdated: lastUpdated.map(p => ({
          name: p.name,
          gender: p.gender,
          ranking: p.currentRanking,
          updatedAt: p.updatedAt
        })),
        history: executionHistory.slice(0, 10)
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

/**
 * @route GET /api/scraper/history
 * @desc 获取执行历史
 * @access Admin
 */
router.get('/history', async (req, res) => {
  try {
    res.json({
      success: true,
      data: executionHistory
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = router;
