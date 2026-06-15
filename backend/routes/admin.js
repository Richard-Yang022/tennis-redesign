const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const { Admin } = require('../models');
const { auth, checkRole, generateToken } = require('../middleware/auth');

// 获取所有管理员（仅超级管理员）
router.get('/', [auth, checkRole('superadmin')], async (req, res) => {
  try {
    const admins = await Admin.find()
      .select('-password')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: admins.length,
      data: admins
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// 创建管理员（仅超级管理员）
router.post('/', [
  auth,
  checkRole('superadmin'),
  body('username').trim().isLength({ min: 3, max: 20 }).withMessage('用户名长度3-20位'),
  body('password').isLength({ min: 6 }).withMessage('密码至少6位'),
  body('role').isIn(['admin', 'editor']).withMessage('无效的角色')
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

    const { username, password, role } = req.body;

    const admin = new Admin({
      username,
      password,
      role
    });

    await admin.save();

    res.status(201).json({
      success: true,
      message: '管理员创建成功',
      data: {
        id: admin._id,
        username: admin.username,
        role: admin.role,
        createdAt: admin.createdAt
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// 更新管理员状态（仅超级管理员）
router.put('/:id/status', [auth, checkRole('superadmin')], async (req, res) => {
  try {
    const { isActive } = req.body;
    
    // 不能禁用自己的账号
    if (req.params.id === req.admin._id.toString()) {
      return res.status(400).json({
        success: false,
        message: '不能禁用自己的账号'
      });
    }

    const admin = await Admin.findByIdAndUpdate(
      req.params.id,
      { isActive },
      { new: true }
    ).select('-password');

    if (!admin) {
      return res.status(404).json({
        success: false,
        message: '管理员不存在'
      });
    }

    res.json({
      success: true,
      message: `管理员已${isActive ? '启用' : '禁用'}`,
      data: admin
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// 删除管理员（仅超级管理员）
router.delete('/:id', [auth, checkRole('superadmin')], async (req, res) => {
  try {
    // 不能删除自己的账号
    if (req.params.id === req.admin._id.toString()) {
      return res.status(400).json({
        success: false,
        message: '不能删除自己的账号'
      });
    }

    const admin = await Admin.findByIdAndDelete(req.params.id);

    if (!admin) {
      return res.status(404).json({
        success: false,
        message: '管理员不存在'
      });
    }

    res.json({
      success: true,
      message: '管理员已删除'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// 重置管理员密码（仅超级管理员）
router.put('/:id/reset-password', [auth, checkRole('superadmin')], async (req, res) => {
  try {
    const { newPassword } = req.body;
    
    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: '新密码至少6位'
      });
    }

    const admin = await Admin.findById(req.params.id);

    if (!admin) {
      return res.status(404).json({
        success: false,
        message: '管理员不存在'
      });
    }

    admin.password = newPassword;
    await admin.save();

    res.json({
      success: true,
      message: '密码重置成功'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// 获取统计数据
router.get('/stats/overview', auth, async (req, res) => {
  try {
    const { Racket } = require('../models');
    
    const [
      totalRackets,
      activeRackets,
      totalAdmins,
      brandStats
    ] = await Promise.all([
      Racket.countDocuments(),
      Racket.countDocuments({ isActive: true }),
      Admin.countDocuments(),
      Racket.aggregate([
        { $match: { isActive: true } },
        { $group: { _id: '$brand', count: { $sum: 1 } } },
        { $sort: { count: -1 } }
      ])
    ]);

    res.json({
      success: true,
      data: {
        totalRackets,
        activeRackets,
        inactiveRackets: totalRackets - activeRackets,
        totalAdmins,
        brandStats: brandStats.reduce((acc, curr) => {
          acc[curr._id] = curr.count;
          return acc;
        }, {})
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
