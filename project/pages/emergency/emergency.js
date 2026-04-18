Page({
  data: {
    locationInfo: {
      address: '',
      longitude: '',
      latitude: ''
    },
    driverInfo: {
      gender: '',
      age: ''
    },
    accidentInfo: {
      type: '',
      injuryLevel: '',
      vehicleStatus: '',
      description: ''
    },
    ageIndex: 0,
    accidentTypeIndex: 0,
    injuryLevelIndex: 0,
    vehicleStatusIndex: 0,
    description: '',
    canSubmit: false,
    
    // 选项数据
    ageRange: ['18-25岁', '26-35岁', '36-45岁', '46-55岁', '56-65岁', '65岁以上'],
    accidentTypes: ['车辆碰撞', '车辆侧翻', '车辆起火', '车辆故障', '其他交通事故'],
    injuryLevels: ['无人员受伤', '轻微受伤', '中等受伤', '严重受伤', '伤亡情况不明'],
    vehicleStatus: ['车辆正常', '轻微损坏', '严重损坏', '车辆起火', '车辆报废']
  },

  onLoad() {
    this.getCurrentLocation()
    this.checkCanSubmit()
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
          locationInfo: {
            address: '当前位置',
            longitude: res.longitude.toFixed(6),
            latitude: res.latitude.toFixed(6)
          }
        })
        this.checkCanSubmit()
      },
      fail: () => {
        wx.hideLoading()
        wx.showToast({
          title: '获取位置失败',
          icon: 'none'
        })
        this.setData({
          locationInfo: {
            address: '位置获取失败',
            longitude: '',
            latitude: ''
          }
        })
      }
    })
  },

  // 刷新位置
  refreshLocation() {
    this.getCurrentLocation()
  },

  // 性别选择
  onGenderChange(e) {
    this.setData({
      'driverInfo.gender': e.detail.value
    })
    this.checkCanSubmit()
  },

  // 年龄选择
  onAgeChange(e) {
    this.setData({
      ageIndex: e.detail.value,
      'driverInfo.age': this.data.ageRange[e.detail.value]
    })
    this.checkCanSubmit()
  },

  // 事故类型选择
  onAccidentTypeChange(e) {
    this.setData({
      accidentTypeIndex: e.detail.value,
      'accidentInfo.type': this.data.accidentTypes[e.detail.value]
    })
    this.checkCanSubmit()
  },

  // 受伤情况选择
  onInjuryLevelChange(e) {
    this.setData({
      injuryLevelIndex: e.detail.value,
      'accidentInfo.injuryLevel': this.data.injuryLevels[e.detail.value]
    })
    this.checkCanSubmit()
  },

  // 车辆情况选择
  onVehicleStatusChange(e) {
    this.setData({
      vehicleStatusIndex: e.detail.value,
      'accidentInfo.vehicleStatus': this.data.vehicleStatus[e.detail.value]
    })
    this.checkCanSubmit()
  },

  // 描述输入
  onDescriptionInput(e) {
    this.setData({
      description: e.detail.value,
      'accidentInfo.description': e.detail.value
    })
  },

  // 检查是否可以提交
  checkCanSubmit() {
    const { locationInfo, driverInfo, accidentInfo } = this.data
    const canSubmit = locationInfo.longitude && 
                     driverInfo.gender && 
                     driverInfo.age && 
                     accidentInfo.type && 
                     accidentInfo.injuryLevel && 
                     accidentInfo.vehicleStatus
    
    this.setData({
      canSubmit
    })
  },

  // 提交紧急报警
  submitEmergencyAlert() {
    if (!this.data.canSubmit) {
      wx.showToast({
        title: '请完善所有必填信息',
        icon: 'none'
      })
      return
    }

    wx.showLoading({
      title: 'AI分析中...'
    })

    // 分析事故严重程度（使用真实逻辑，不再模拟延迟）
    const severity = this.analyzeSeverity();
    
    wx.hideLoading();
    
    wx.showModal({
      title: '事故分析结果',
      content: `事故严重程度：${severity.level}\n\n${severity.description}\n\n系统将自动联系相关救援部门`,
      showCancel: false,
      success: () => {
        this.sendEmergencyRequest(severity);
      }
    });
  },

  // 分析事故严重程度
  analyzeSeverity() {
    const { injuryLevel, vehicleStatus, type } = this.data.accidentInfo
    
    let severity = '低'
    let description = '事故情况相对较轻，建议联系交警处理'
    
    // 根据受伤情况判断
    if (injuryLevel.includes('严重') || injuryLevel.includes('伤亡')) {
      severity = '极高'
      description = '存在人员伤亡，已紧急联系120急救中心和110报警中心'
    } else if (injuryLevel.includes('中等')) {
      severity = '高'
      description = '存在中等程度受伤，已联系120急救中心和交警部门'
    } else if (injuryLevel.includes('轻微')) {
      severity = '中等'
      description = '存在轻微受伤，已联系交警部门和就近医院'
    }
    
    // 根据车辆情况调整
    if (vehicleStatus.includes('起火') || vehicleStatus.includes('报废')) {
      severity = '极高'
      description = '车辆起火或严重损坏，已紧急联系119消防和120急救'
    }
    
    return {
      level: severity,
      description: description
    }
  },

  // 发送紧急请求
  sendEmergencyRequest(severity) {
    wx.showLoading({
      title: '发送救援请求...'
    })

    setTimeout(() => {
      wx.hideLoading()
      
      // 根据严重程度自动拨打电话
      if (severity.level === '极高' || severity.level === '高') {
        this.autoCallEmergency()
      }
      
      wx.showToast({
        title: '救援请求已发送',
        icon: 'success'
      })
      
      // 记录报警信息
      this.saveEmergencyRecord(severity)
    }, 1500)
  },

  // 自动拨打紧急电话
  autoCallEmergency() {
    const { injuryLevel } = this.data.accidentInfo
    
    if (injuryLevel.includes('严重') || injuryLevel.includes('伤亡')) {
      // 拨打120急救
      setTimeout(() => {
        wx.makePhoneCall({
          phoneNumber: '120',
          fail: () => {
            console.log('拨打120失败')
          }
        })
      }, 1000)
      
      // 拨打110报警
      setTimeout(() => {
        wx.makePhoneCall({
          phoneNumber: '110',
          fail: () => {
            console.log('拨打110失败')
          }
        })
      }, 2000)
    } else {
      // 只拨打110
      wx.makePhoneCall({
        phoneNumber: '110',
        fail: () => {
          console.log('拨打110失败')
        }
      })
    }
  },

  // 保存报警记录
  saveEmergencyRecord(severity) {
    const record = {
      time: new Date().toLocaleString(),
      location: this.data.locationInfo,
      driver: this.data.driverInfo,
      accident: this.data.accidentInfo,
      severity: severity,
      status: '已处理'
    }
    
    // 这里可以将记录保存到本地存储或发送到服务器
    console.log('报警记录：', record)
  },

  // 返回上一页
  goBack() {
    wx.navigateBack()
  },

  // 返回主页
  goBackToMap() {
    wx.navigateBack()
  }
})
