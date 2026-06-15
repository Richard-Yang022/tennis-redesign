// pages/players/players.js
const app = getApp();

Page({
  data: {
    keyword: '',
    gender: 'W',
    players: [],
    lastUpdate: ''
  },

  onLoad() {
    this.loadPlayers();
  },

  async loadPlayers() {
    try {
      const res = await wx.request({
        url: `${app.globalData.apiUrl}/players/rankings?gender=${this.data.gender}`,
        method: 'GET'
      });

      if (res && res.data && res.data.success) {
        this.setData({
          players: res.data.data,
          lastUpdate: res.data.lastUpdate
        });
      }
    } catch (error) {
      wx.showToast({ title: '加载失败', icon: 'none' });
    }
  },

  switchGender(e) {
    this.setData({ gender: e.currentTarget.dataset.gender });
    this.loadPlayers();
  },

  onSearch(e) {
    this.setData({ keyword: e.detail.value });
    // 前端搜索
    if (!this.data.keyword) {
      this.loadPlayers();
    } else {
      const filtered = this.data.players.filter(p => 
        p.name.toLowerCase().includes(this.data.keyword.toLowerCase()) ||
        p.nationality.toLowerCase().includes(this.data.keyword.toLowerCase())
      );
      this.setData({ players: filtered });
    }
  },

  goDetail(e) {
    wx.navigateTo({ url: `/pages/player-detail/player-detail?id=${e.currentTarget.dataset.id}` });
  }
});
