const { Admin } = require('../models');

// 创建默认管理员
const createDefaultAdmin = async () => {
  try {
    const adminCount = await Admin.countDocuments();
    
    if (adminCount === 0) {
      const defaultAdmin = new Admin({
        username: process.env.ADMIN_USERNAME || 'admin',
        password: process.env.ADMIN_PASSWORD || 'admin123',
        role: 'superadmin'
      });
      
      await defaultAdmin.save();
      console.log('✅ 默认管理员创建成功');
      console.log(`   用户名: ${defaultAdmin.username}`);
      console.log(`   密码: ${process.env.ADMIN_PASSWORD || 'admin123'}`);
      console.log('   请登录后立即修改默认密码！');
    }
  } catch (error) {
    console.error('创建默认管理员失败:', error.message);
  }
};

module.exports = {
  createDefaultAdmin
};
