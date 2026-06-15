const express = require('express');
const router = express.Router();
const { syncAllData } = require('../services/syncService');

// 手动触发同步
router.post('/sync', async (req, res) => {
  try {
    console.log('收到手动同步请求...');
    const result = await syncAllData();
    
    if (result.success) {
      res.json({
        success: true,
        message: '数据同步完成',
        data: result
      });
    } else {
      res.status(500).json({
        success: false,
        message: '同步失败',
        data: result
      });
    }
  } catch (error) {
    console.error('同步接口错误:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// 获取同步状态
router.get('/sync-status', async (req, res) => {
  try {
    const Player = require('../models/Player');
    const totalPlayers = await Player.countDocuments({ isActive: true });
    const atpPlayers = await Player.countDocuments({ gender: 'M', isActive: true });
    const wtaPlayers = await Player.countDocuments({ gender: 'W', isActive: true });
    
    // 统计有胜率数据的球员数量
    const playersWithWinRate = await Player.countDocuments({ 
      isActive: true, 
      winRate: { $gt: 0 } 
    });
    
    // 获取最近更新的球员
    const latestUpdate = await Player.findOne().sort({ updatedAt: -1 }).select('updatedAt');
    
    res.json({
      success: true,
      data: {
        totalPlayers,
        atpPlayers,
        wtaPlayers,
        playersWithWinRate,
        lastSync: latestUpdate ? latestUpdate.updatedAt : null
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = router;
