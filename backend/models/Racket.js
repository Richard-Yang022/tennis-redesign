const mongoose = require('mongoose');

// 型号参数 Schema（带通俗说明）
const ModelSpecSchema = new mongoose.Schema({
  modelName: {
    type: String,
    required: true,
    trim: true
  },
  headSize: {
    type: String,
    required: true
  },
  headSizeDesc: {
    type: String,
    default: ''
  },
  weight: {
    type: String,
    required: true
  },
  weightDesc: {
    type: String,
    default: ''
  },
  balance: {
    type: String,
    required: true
  },
  balanceDesc: {
    type: String,
    default: ''
  },
  stringPattern: {
    type: String,
    required: true
  },
  stringPatternDesc: {
    type: String,
    default: ''
  },
  stiffness: {
    type: String,
    required: true
  },
  stiffnessDesc: {
    type: String,
    default: ''
  },
  gripSize: {
    type: String,
    default: ''
  },
  gripSizeDesc: {
    type: String,
    default: ''
  },
  swingweight: {
    type: String,
    default: ''
  }
});

// 年份版本 Schema
const VersionSchema = new mongoose.Schema({
  year: {
    type: Number,
    required: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  images: [{
    type: String
  }],
  priceMin: {
    type: Number,
    required: true
  },
  priceMax: {
    type: Number,
    required: true
  },
  models: [ModelSpecSchema],
  features: [{
    type: String,
    trim: true
  }],
  priceRange: {
    type: String,
    default: ''
  }
});

// 相关球员 Schema
const RelatedPlayerSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  avatar: {
    type: String,
    required: true
  }
});

// 球拍系列主 Schema
const RacketSchema = new mongoose.Schema({
  seriesName: {
    type: String,
    required: true,
    trim: true,
    index: true
  },
  brand: {
    type: String,
    required: true,
    enum: ['Wilson', 'Babolat', 'Head', 'Yonex', 'Tecnifibre', 'Prince', 'Teloon', 'Dunlop'],
    index: true
  },
  description: {
    type: String,
    required: true
  },
  playStyle: {
    type: String,
    required: true,
    enum: ['控球型', '力量型', '旋转型', '全能型', '进攻型', '舒适型'],
    index: true
  },
  playerType: {
    type: String,
    required: true,
    enum: ['入门级', '初中级', '进阶', '专业', '进阶/专业', '初中级/进阶'],
    index: true
  },
  priceMin: {
    type: Number,
    required: true,
    index: true
  },
  priceMax: {
    type: Number,
    required: true
  },
  relatedPlayers: [RelatedPlayerSchema],
  heat: {
    type: Number,
    default: 0,
    index: true
  },
  versions: {
    type: Map,
    of: VersionSchema
  },
  isNew: {
    type: Boolean,
    default: false,
    index: true
  },
  isActive: {
    type: Boolean,
    default: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// 更新时自动更新 updatedAt
RacketSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// 虚拟字段：获取年份列表
RacketSchema.virtual('yearList').get(function() {
  return Array.from(this.versions.keys()).sort((a, b) => b - a);
});

// 虚拟字段：获取最新版本
RacketSchema.virtual('latestVersion').get(function() {
  const years = this.yearList;
  return years.length > 0 ? this.versions.get(years[0]) : null;
});

// 索引优化
RacketSchema.index({ brand: 1, playStyle: 1 });
RacketSchema.index({ heat: -1 });
RacketSchema.index({ priceMin: 1, priceMax: 1 });

module.exports = mongoose.model('Racket', RacketSchema);
