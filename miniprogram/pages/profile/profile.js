// pages/profile/profile.js
const app = getApp();

Page({
  data: {
    followedPlayers: []
  },

  async onShow() {
    await this.loadFollowedPlayers();
  },

  async loadFollowedPlayers() {
    const followedIds = app.globalData.followedPlayers;
    
    if (followedIds.length === 0) {
      this.setData({ followedPlayers: [] });
      return;
    }

    try {
      // 加载所有球员数据
      const [wtaRes, atpRes] = await Promise.all([
        wx.request({ url: `${app.globalData.apiUrl}/players/rankings?gender=W`, method: 'GET' }),
        wx.request({ url: `${app.globalData.apiUrl}/players/rankings?gender=M`, method: 'GET' })
      ]);

      const allPlayers = [
        ...(wtaRes && wtaRes.data && wtaRes.data.success ? wtaRes.data.data : []),
        ...(atpRes && atpRes.data && atpRes.data.success ? atpRes.data.data : [])
      ];

      const followed = allPlayers.filter(p => followedIds.includes(p._id));
      this.setData({ followedPlayers: followed });
    } catch (error) {
      console.error('加载失败:', error);
    }
  },

  unfollow(e) {
    const id = e.currentTarget.dataset.id;
    app.toggleFollowPlayer(id);
    this.loadFollowedPlayers();
    wx.showToast({ title: '已取消关注', icon: 'none' });
  },

  goPlayerDetail(e) {
    wx.navigateTo({ url: `/pages/player-detail/player-detail?id=${e.currentTarget.dataset.id}` });
  },

  goToPlayers() {
    wx.switchTab({ url: '/pages/players/players' });
  }
});
