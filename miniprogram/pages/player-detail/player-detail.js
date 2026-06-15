// pages/player-detail/player-detail.js
const app = getApp();

Page({
  data: {
    player: null,
    isFollowed: false
  },

  async onLoad(options) {
    if (!options.id) return;
    this.setData({ isFollowed: app.globalData.followedPlayers.includes(options.id) });
    await this.loadDetail(options.id);
  },

  async loadDetail(id) {
    try {
      const res = await wx.request({
        url: `${app.globalData.apiUrl}/players/${id}`,
        method: 'GET'
      });

      if (res && res.data && res.data.success) {
        const player = res.data.data;
        const recentMatches = player && player.recentMatches ? player.recentMatches : [];
        const rankingHistory = player && player.rankingHistory ? player.rankingHistory : [];

        this.setData({
          player: {
            ...player,
            recentMatches,
            rankingHistory
          }
        });
      }
    } catch (error) {
      wx.showToast({ title: '加载失败', icon: 'none' });
    }
  },

  toggleFollow() {
    const id = this.data.player._id;
    const isNew = app.toggleFollowPlayer(id);
    this.setData({ isFollowed: isNew });
    wx.showToast({ title: isNew ? '关注成功' : '已取消关注', icon: 'none' });
  },

  goBack() {
    wx.navigateBack();
  }
});
