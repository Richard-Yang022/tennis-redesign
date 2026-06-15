const express = require('express');
const router = express.Router();
const { body, param, validationResult } = require('express-validator');
const { Racket } = require('../models');
const { auth, checkRole } = require('../middleware/auth');

// 获取所有球拍（公开接口 - 小程序用）
router.get('/public', async (req, res) => {
  try {
    const { brand, playStyle, sortBy = 'heat', order = 'desc' } = req.query;
    
    // 构建查询条件
    const query = { isActive: true };
    if (brand) query.brand = brand;
    if (playStyle) query.playStyle = playStyle;

    // 构建排序
    const sortOptions = {};
    if (sortBy === 'heat') {
      sortOptions.heat = order === 'asc' ? 1 : -1;
    } else if (sortBy === 'name') {
      sortOptions.seriesName = order === 'asc' ? 1 : -1;
    } else {
      sortOptions.createdAt = -1;
    }

    const rackets = await Racket.find(query)
      .sort(sortOptions)
      .select('-__v');

    res.json({
      success: true,
      count: rackets.length,
      data: rackets
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// 获取单个球拍详情（公开接口）
router.get('/public/:id', async (req, res) => {
  try {
    const racket = await Racket.findById(req.params.id);
    
    if (!racket || !racket.isActive) {
      return res.status(404).json({
        success: false,
        message: '球拍不存在'
      });
    }

    // 增加热度（浏览量）
    racket.heat += 1;
    await racket.save();

    res.json({
      success: true,
      data: racket
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// ===== 以下接口需要管理员权限 =====

// 获取所有球拍（管理后台用）
router.get('/', auth, async (req, res) => {
  try {
    const { page = 1, limit = 10, brand, playStyle, isActive } = req.query;
    
    const query = {};
    if (brand) query.brand = brand;
    if (playStyle) query.playStyle = playStyle;
    if (isActive !== undefined) query.isActive = isActive === 'true';

    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const [rackets, total] = await Promise.all([
      Racket.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit))
        .select('-__v'),
      Racket.countDocuments(query)
    ]);

    res.json({
      success: true,
      count: rackets.length,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / parseInt(limit)),
      data: rackets
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// 获取单个球拍（管理后台用）
router.get('/:id', auth, async (req, res) => {
  try {
    const racket = await Racket.findById(req.params.id);
    
    if (!racket) {
      return res.status(404).json({
        success: false,
        message: '球拍不存在'
      });
    }

    res.json({
      success: true,
      data: racket
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// 创建球拍
router.post('/', [
  auth,
  checkRole('superadmin', 'admin', 'editor'),
  body('seriesName').trim().notEmpty().withMessage('系列名称不能为空'),
  body('brand').isIn(['Wilson', 'Babolat', 'Head', 'Yonex', 'Tecnifibre', 'Prince', 'Dunlop']).withMessage('无效的品牌'),
  body('description').trim().notEmpty().withMessage('描述不能为空'),
  body('playStyle').isIn(['控球型', '力量型', '旋转型', '全能型', '进攻型', '舒适型']).withMessage('无效的打法类型'),
  body('playerType').notEmpty().withMessage('适合人群不能为空')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: '输入验证失败',
        errors: errors.array()
      });
    }

    const racket = new Racket(req.body);
    await racket.save();

    res.status(201).json({
      success: true,
      message: '球拍创建成功',
      data: racket
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// 更新球拍
router.put('/:id', [
  auth,
  checkRole('superadmin', 'admin', 'editor'),
  param('id').isMongoId().withMessage('无效的ID')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: '输入验证失败',
        errors: errors.array()
      });
    }

    const racket = await Racket.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );

    if (!racket) {
      return res.status(404).json({
        success: false,
        message: '球拍不存在'
      });
    }

    res.json({
      success: true,
      message: '球拍更新成功',
      data: racket
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// 删除球拍（软删除）
router.delete('/:id', [auth, checkRole('superadmin', 'admin')], async (req, res) => {
  try {
    const racket = await Racket.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );

    if (!racket) {
      return res.status(404).json({
        success: false,
        message: '球拍不存在'
      });
    }

    res.json({
      success: true,
      message: '球拍已删除'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// 彻底删除球拍（仅超级管理员）
router.delete('/:id/permanent', [auth, checkRole('superadmin')], async (req, res) => {
  try {
    const racket = await Racket.findByIdAndDelete(req.params.id);

    if (!racket) {
      return res.status(404).json({
        success: false,
        message: '球拍不存在'
      });
    }

    res.json({
      success: true,
      message: '球拍已彻底删除'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = router;
