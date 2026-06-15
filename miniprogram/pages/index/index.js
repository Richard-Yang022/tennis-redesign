// pages/index/index.js
const app = getApp();

Page({
  data: {
    totalRackets: '-',
    hotRackets: [],
    topPlayers: []
  },

  async onLoad() {
    await this.loadData();
  },

  async loadData() {
    try {
      // 加载热门球拍
      const racketsRes = await wx.request({
        url: `${app.globalData.apiUrl}/rackets/public?sortBy=heat`,
        method: 'GET'
      });

      if (racketsRes && racketsRes.data && racketsRes.data.success) {
        const hotRackets = racketsRes.data.data.slice(0, 6).map(r => {
          const latestVersion = r.versions ? Object.values(r.versions)[0] : null;
          const images = latestVersion && latestVersion.images ? latestVersion.images : [];
          const image = latestVersion && latestVersion.image ? latestVersion.image : '';
          return {
            _id: r._id,
            brand: r.brand,
            seriesName: r.seriesName,
            playStyle: r.playStyle,
            heat: r.heat || 0,
            image: images.length > 0 ? images[0] : image,
            latestVersion: latestVersion
          };
        });
        this.setData({
          totalRackets: racketsRes.data.count,
          hotRackets
        });
      }

      // 加载球星排名
      const playersRes = await wx.request({
        url: `${app.globalData.apiUrl}/players/rankings?gender=W&limit=5`,
        method: 'GET'
      });

      if (playersRes && playersRes.data && playersRes.data.success) {
        this.setData({ topPlayers: playersRes.data.data });
      }
    } catch (error) {
      console.error('加载数据失败:', error);
    }
  },

  goToRackets() {
    wx.switchTab({ url: '/pages/rackets/rackets' });
  },

  goToPlayers() {
    wx.switchTab({ url: '/pages/players/players' });
  },

  goRacketDetail(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: `/pages/racket-detail/racket-detail?id=${id}` });
  },

  goPlayerDetail(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({ url: `/pages/player-detail/player-detail?id=${id}` });
  }
});
