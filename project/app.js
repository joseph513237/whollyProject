App({
  globalData: {
    userInfo: null,
    isLogin: false,
    currentLocation: null
  },

  onLaunch() {
    // 应用启动时执行
    console.log('路况安全预警系统启动')
    
    // 检查登录状态
    this.checkLoginStatus()
  },

  // 检查登录状态
  checkLoginStatus() {
    const token = wx.getStorageSync('userToken')
    if (token) {
      this.globalData.isLogin = true
    }
  },

  // 设置用户信息
  setUserInfo(userInfo) {
    this.globalData.userInfo = userInfo
    this.globalData.isLogin = true
    // TODO: 从真实登录API获取token
    // 暂时使用时间戳作为临时token（待后端API接入后替换）
    wx.setStorageSync('userToken', 'temp_token_' + Date.now())
  },

  // 清除用户信息
  clearUserInfo() {
    this.globalData.userInfo = null
    this.globalData.isLogin = false
    wx.removeStorageSync('userToken')
  },

  // 设置当前位置
  setCurrentLocation(location) {
    this.globalData.currentLocation = location
  }
})
  