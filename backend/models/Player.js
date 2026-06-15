const mongoose = require('mongoose');

// 球星 Schema
const PlayerSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    index: true
  },
  nameEn: {
    type: String,
    trim: true,
    default: ''
  },
  nationality: {
    type: String,
    required: true,
    trim: true
  },
  countryCode: {
    type: String,
    trim: true,
    default: ''
  },
  gender: {
    type: String,
    required: true,
    enum: ['M', 'W'],
    index: true
  },
  avatar: {
    type: String,
    required: true
  },
  age: {
    type: Number,
    required: true
  },
  height: {
    type: String,
    default: ''
  },
  weight: {
    type: String,
    default: ''
  },
  plays: {
    type: String,
    trim: true,
    default: '右手持拍'
  },
  turnedPro: {
    type: Number,
    default: 0
  },
  currentRanking: {
    type: Number,
    required: true,
    index: true
  },
  points: {
    type: Number,
    required: true
  },
  rankChange: {
    type: Number,
    default: 0
  },
  // BSD Tennis API 新增字段
  winRate: {
    type: Number,
    default: 0
  },
  wins: {
    type: Number,
    default: 0
  },
  losses: {
    type: Number,
    default: 0
  },
  titles: {
    type: Number,
    default: 0
  },
  aces: {
    type: Number,
    default: 0
  },
  doubleFaults: {
    type: Number,
    default: 0
  },
  firstServeWinRate: {
    type: Number,
    default: 0
  },
  breakPointConversion: {
    type: Number,
    default: 0
  },
  bsdPlayerId: {
    type: Number,
    default: null
  },
  tournamentsPlayed: {
    type: Number,
    default: 0
  },
  recentMatches: [{
    tournament: {
      type: String,
      required: true
    },
    opponent: {
      type: String,
      required: true
    },
    score: {
      type: String,
      required: true
    },
    result: {
      type: String,
      enum: ['W', 'L'],
      required: true
    }
  }],
  rankingHistory: [{
    date: {
      type: String,
      required: true
    },
    rank: {
      type: Number,
      required: true
    }
  }],
  isChinese: {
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

// 索引优化
PlayerSchema.index({ gender: 1, currentRanking: 1 });
PlayerSchema.index({ nationality: 1 });

// 更新时自动更新 updatedAt
PlayerSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Player', PlayerSchema);
