const express = require('express');
const router = express.Router();
const Player = require('../models/Player');
const { getCountryISOCode } = require('../services/rankingScraper');

// 获取球星排名列表
router.get('/rankings', async (req, res) => {
  try {
    const { gender = 'W', page = 1, limit = 100, search } = req.query;
    
    let query = { isActive: true };
    
    // 性别筛选
    if (gender) {
      query.gender = gender;
    }
    
    // 搜索
    if (search) {
      query.name = new RegExp(search, 'i');
    }
    
    // 获取总数
    const total = await Player.countDocuments(query);
    
    // 获取数据（按排名排序）
    const players = await Player.find(query)
      .sort({ currentRanking: 1 })
      .skip((parseInt(page) - 1) * parseInt(limit))
      .limit(parseInt(limit))
      .select('-rankingHistory -recentMatches');
    
    // 为每个球员添加ISO国家代码
    const playersWithISO = players.map(p => {
      const playerObj = p.toObject();
      playerObj.countryISOCode = getCountryISOCode(p.countryCode);
      return playerObj;
    });
    
    res.json({
      success: true,
      data: playersWithISO,
      count: total,
      lastUpdate: new Date().toLocaleDateString('zh-CN')
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// 获取所有球员列表（用于管理后台）
router.get('/', async (req, res) => {
  try {
    const { gender } = req.query;
    
    let query = { isActive: true };
    
    // 性别筛选
    if (gender && gender !== 'all') {
      query.gender = gender;
    }
    
    const players = await Player.find(query)
      .sort({ currentRanking: 1 })
      .select('-rankingHistory -recentMatches');
    
    res.json({
      success: true,
      data: players
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// 搜索球星（放在/:id之前，避免路由冲突）
router.get('/search/:keyword', async (req, res) => {
  try {
    const { keyword } = req.params;
    
    const players = await Player.find({
      isActive: true,
      name: new RegExp(keyword, 'i')
    })
    .sort({ currentRanking: 1 })
    .limit(20)
    .select('-rankingHistory -recentMatches');
    
    res.json({
      success: true,
      data: players
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// 获取球星详情
router.get('/:id', async (req, res) => {
  try {
    // 验证ID格式
    const mongoose = require('mongoose');
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: '无效的球员ID'
      });
    }
    
    const player = await Player.findById(req.params.id);
    
    if (!player) {
      return res.status(404).json({
        success: false,
        message: '球星不存在'
      });
    }
    
    res.json({
      success: true,
      data: player
    });
  } catch (error) {
    console.error('获取球员详情失败:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// 创建球员
router.post('/', async (req, res) => {
  try {
    const playerData = req.body;
    
    // 设置默认值
    playerData.isActive = true;
    playerData.rankChange = 0;
    
    const player = new Player(playerData);
    await player.save();
    
    res.json({
      success: true,
      data: player,
      message: '创建成功'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// 更新球员
router.put('/:id', async (req, res) => {
  try {
    const playerData = req.body;
    
    const player = await Player.findByIdAndUpdate(
      req.params.id,
      playerData,
      { new: true }
    );
    
    if (!player) {
      return res.status(404).json({
        success: false,
        message: '球员不存在'
      });
    }
    
    res.json({
      success: true,
      data: player,
      message: '更新成功'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// 删除球员
router.delete('/:id', async (req, res) => {
  try {
    const player = await Player.findByIdAndDelete(req.params.id);
    
    if (!player) {
      return res.status(404).json({
        success: false,
        message: '球员不存在'
      });
    }
    
    res.json({
      success: true,
      message: '删除成功'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = router;
