// app.js
App({
  globalData: {
    apiUrl: 'https://www.tennisgood.cn/api',
    userInfo: null,
    followedPlayers: []
  },

  onLaunch() {
    // 从本地存储加载关注球员
    const followed = wx.getStorageSync('followedPlayers') || [];
    this.globalData.followedPlayers = followed;
  },

  // 切换关注状态
  toggleFollowPlayer(playerId) {
    let followed = this.globalData.followedPlayers;
    const index = followed.indexOf(playerId);
    
    if (index > -1) {
      followed.splice(index, 1);
    } else {
      followed.push(playerId);
    }
    
    this.globalData.followedPlayers = followed;
    wx.setStorageSync('followedPlayers', followed);
    return index === -1; // 返回是否新关注
  }
})
