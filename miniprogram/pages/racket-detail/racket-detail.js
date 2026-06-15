// pages/racket-detail/racket-detail.js
const app = getApp();

Page({
  data: {
    racket: null,
    model: {},
    features: []
  },

  async onLoad(options) {
    if (!options.id) return;
    await this.loadDetail(options.id);
  },

  async loadDetail(id) {
    try {
      const res = await wx.request({
        url: `${app.globalData.apiUrl}/rackets/public/${id}`,
        method: 'GET'
      });

      if (res && res.data && res.data.success) {
        const racket = res.data.data;
        const versions = racket.versions || {};
        const latestVersion = Object.values(versions)[0] || {};
        const model = latestVersion && latestVersion.models ? latestVersion.models[0] : {};
        const features = latestVersion && latestVersion.features ? latestVersion.features : [];
        const images = latestVersion && latestVersion.images ? latestVersion.images : [];

        this.setData({
          racket: {
            ...racket,
            image: images.length > 0 ? images[0] : '',
            versionName: latestVersion && latestVersion.name ? latestVersion.name : racket.seriesName,
            year: latestVersion && latestVersion.year ? latestVersion.year : ''
          },
          model,
          features
        });
      }
    } catch (error) {
      wx.showToast({ title: '加载失败', icon: 'none' });
    }
  },

  goBack() {
    wx.navigateBack();
  }
});
