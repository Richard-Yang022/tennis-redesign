// pages/rackets/rackets.js
const app = getApp();

Page({
  data: {
    keyword: '',
    brands: ['全部品牌', 'Wilson', 'Babolat', 'Head', 'Yonex', 'Prince', 'Teloon', 'Tecnifibre', 'Dunlop'],
    brandIndex: 0,
    prices: ['全部价格', '<500元', '500-1000元', '1000-2000元', '>2000元'],
    priceIndex: 0,
    headSizes: ['全部', '<95 sq.in', '95-100 sq.in', '100-105 sq.in', '>105 sq.in'],
    headSizeIndex: 0,
    weights: ['全部', '<260g', '260-280g', '280-300g', '>300g'],
    weightIndex: 0,
    sortType: 'heat',
    rackets: [],
    allRackets: []
  },

  async onLoad() {
    await this.loadRackets();
  },

  async loadRackets() {
    try {
      const res = await wx.request({
        url: `${app.globalData.apiUrl}/rackets/public`,
        method: 'GET'
      });

      if (res && res.data && res.data.success) {
        const data = res.data.data.map(r => {
          const latestVersion = r.versions ? Object.values(r.versions)[0] : null;
          const model = latestVersion && latestVersion.models ? latestVersion.models[0] : {};
          const images = latestVersion && latestVersion.images ? latestVersion.images : [];
          const image = images.length > 0 ? images[0] : (latestVersion && latestVersion.image ? latestVersion.image : '');
          
          return {
            ...r,
            image,
            headSize: model.headSize || '',
            weight: model.weight || '',
            latestVersion
          };
        });
        this.setData({ allRackets: data, rackets: data });
        this.applyFilters();
      }
    } catch (error) {
      wx.showToast({ title: '加载失败', icon: 'none' });
    }
  },

  onSearch(e) {
    this.setData({ keyword: e.detail.value });
    this.applyFilters();
  },

  onBrandChange(e) {
    this.setData({ brandIndex: e.detail.value });
    this.applyFilters();
  },

  onPriceChange(e) {
    this.setData({ priceIndex: e.detail.value });
    this.applyFilters();
  },

  onHeadSizeChange(e) {
    this.setData({ headSizeIndex: e.detail.value });
    this.applyFilters();
  },

  onWeightChange(e) {
    this.setData({ weightIndex: e.detail.value });
    this.applyFilters();
  },

  changeSort(e) {
    this.setData({ sortType: e.currentTarget.dataset.sort });
    this.applyFilters();
  },

  applyFilters() {
    const { keyword, brandIndex, priceIndex, headSizeIndex, weightIndex, sortType, allRackets } = this.data;
    const brand = brandIndex > 0 ? this.data.brands[brandIndex] : '';
    const priceRange = this.data.prices[priceIndex];
    const headSize = this.data.headSizes[headSizeIndex];
    const weight = this.data.weights[weightIndex];

    let filtered = allRackets.filter(r => {
      if (brand && r.brand !== brand) return false;
      
      if (priceRange && priceRange !== '全部价格') {
        if (priceRange === '<500元' && r.priceMin >= 500) return false;
        if (priceRange === '500-1000元' && (r.priceMax < 500 || r.priceMin > 1000)) return false;
        if (priceRange === '1000-2000元' && (r.priceMax < 1000 || r.priceMin > 2000)) return false;
        if (priceRange === '>2000元' && r.priceMax <= 2000) return false;
      }

      if (headSize && headSize !== '全部' && r.headSize) {
        const size = parseInt(r.headSize);
        if (headSize === '<95 sq.in' && size >= 95) return false;
        if (headSize === '95-100 sq.in' && (size < 95 || size > 100)) return false;
        if (headSize === '100-105 sq.in' && (size < 100 || size > 105)) return false;
        if (headSize === '>105 sq.in' && size <= 105) return false;
      }

      if (weight && weight !== '全部' && r.weight) {
        const w = parseInt(r.weight);
        if (weight === '<260g' && w >= 260) return false;
        if (weight === '260-280g' && (w < 260 || w > 280)) return false;
        if (weight === '280-300g' && (w < 280 || w > 300)) return false;
        if (weight === '>300g' && w <= 300) return false;
      }

      if (keyword && !r.seriesName.toLowerCase().includes(keyword.toLowerCase()) && 
          !r.brand.toLowerCase().includes(keyword.toLowerCase())) return false;

      return true;
    });

    // 排序
    if (sortType === 'heat') filtered.sort((a, b) => (b.heat || 0) - (a.heat || 0));
    else if (sortType === 'price-asc') filtered.sort((a, b) => (a.priceMin || 0) - (b.priceMin || 0));
    else if (sortType === 'price-desc') filtered.sort((a, b) => (b.priceMax || 0) - (a.priceMax || 0));

    this.setData({ rackets: filtered });
  },

  goDetail(e) {
    wx.navigateTo({ url: `/pages/racket-detail/racket-detail?id=${e.currentTarget.dataset.id}` });
  }
});
