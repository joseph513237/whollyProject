Page({
  data: {
    latitude: 39.909604, // 默认北京天安门
    longitude: 116.397228,
    locationName: '',
    currentTime: '',
    showCurrentLocation: false,
    currentRoad: { name: "未知路段", risk: 0 },
    advice: "正在获取路况信息...",
    riskLevelClass: "low",
    riskPercent: 0,
    markers: [],

    // 路况数据（待集成真实API）
    roadData: []
  },

  onLoad() {
    this.updateTime()
    this.getCurrentLocation()
    
    // 每分钟更新时间
    setInterval(() => {
      this.updateTime()
    }, 60000)
  },

  // 更新当前时间
  updateTime() {
    const now = new Date()
    const timeString = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`
    this.setData({
      currentTime: timeString
    })
  },

  // 获取当前位置
  getCurrentLocation() {
    wx.showLoading({
      title: '定位中...'
    })

    wx.getLocation({
      type: 'gcj02',
      success: (res) => {
        wx.hideLoading()
        this.setData({
          latitude: res.latitude,
          longitude: res.longitude,
          showCurrentLocation: true,
          locationName: '当前位置'
        })
        
        // 添加当前位置标记
        this.setData({
          markers: [{
            id: 0,
            latitude: res.latitude,
            longitude: res.longitude,
            iconPath: '/images/location.png',
            width: 30,
            height: 30,
            title: '我的位置'
          }]
        })
        
        this.getRiskInfo()
      },
      fail: () => {
        wx.hideLoading()
        wx.showToast({ 
          title: '获取位置失败，使用默认位置', 
          icon: 'none' 
        })
        this.setData({
          locationName: '默认位置'
        })
        this.getRiskInfo()
      }
    })
  },

  // 获取风险信息（待集成真实API）
  getRiskInfo() {
    // TODO: 集成真实路况和风险API
    // 暂时使用默认值
    this.setData({
      currentRoad: { name: "未知路段", risk: 0 },
      advice: "路况信息获取中...",
      riskLevelClass: "low",
      riskPercent: 0
    });
  },

  // 跳转到帮助页面
  goToHelp() {
    wx.navigateTo({
      url: '/pages/help/help'
    })
  },

  // 跳转到快速报警页面
  goToMedical() {
    wx.navigateTo({
      url: '/pages/emergency/emergency'
    })
  }
})
  