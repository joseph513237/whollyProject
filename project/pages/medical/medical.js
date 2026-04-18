Page({
  data: {
    hospitals: [
      {
        id: 1,
        name: '市第一人民医院',
        address: '人民路123号',
        phone: '400-111-1111',
        distance: '2.5公里'
      },
      {
        id: 2,
        name: '市中心医院',
        address: '中心大街456号',
        phone: '400-222-2222',
        distance: '3.2公里'
      },
      {
        id: 3,
        name: '市中医院',
        address: '中医路789号',
        phone: '400-333-3333',
        distance: '4.1公里'
      }
    ],
    emergencyContacts: [
      {
        id: 1,
        name: '张三',
        relation: '配偶',
        phone: '13800138001'
      },
      {
        id: 2,
        name: '李四',
        relation: '父亲',
        phone: '13800138002'
      }
    ],
    firstAidTips: [
      {
        id: 1,
        icon: '🩹',
        title: '外伤止血',
        description: '用干净布料直接压迫伤口止血'
      },
      {
        id: 2,
        icon: '💓',
        title: '心肺复苏',
        description: '胸外按压配合人工呼吸'
      },
      {
        id: 3,
        icon: '🚑',
        title: '骨折固定',
        description: '用夹板固定骨折部位'
      }
    ]
  },

  // 返回上一页
  goBack() {
    wx.navigateBack()
  },

  // 返回主页
  goBackToMap() {
    wx.navigateBack()
  },

  // 拨打急救电话
  callEmergency() {
    wx.makePhoneCall({
      phoneNumber: '120',
      fail: () => {
        wx.showToast({
          title: '拨打失败',
          icon: 'none'
        })
      }
    })
  },

  // 拨打报警电话
  callPolice() {
    wx.makePhoneCall({
      phoneNumber: '110',
      fail: () => {
        wx.showToast({
          title: '拨打失败',
          icon: 'none'
        })
      }
    })
  },

  // 拨打消防电话
  callFire() {
    wx.makePhoneCall({
      phoneNumber: '119',
      fail: () => {
        wx.showToast({
          title: '拨打失败',
          icon: 'none'
        })
      }
    })
  },

  // 拨打医院电话
  callHospital(e) {
    const phone = e.currentTarget.dataset.phone
    wx.makePhoneCall({
      phoneNumber: phone,
      fail: () => {
        wx.showToast({
          title: '拨打失败',
          icon: 'none'
        })
      }
    })
  },

  // 导航到医院
  navigateToHospital(e) {
    const hospital = e.currentTarget.dataset.hospital
    wx.showModal({
      title: '导航到医院',
      content: `是否导航到${hospital.name}？`,
      success: (res) => {
        if (res.confirm) {
          // 这里可以集成地图导航功能
          wx.showToast({
            title: '正在为您导航...',
            icon: 'loading'
          })
        }
      }
    })
  },

  // 拨打紧急联系人
  callContact(e) {
    const phone = e.currentTarget.dataset.phone
    wx.makePhoneCall({
      phoneNumber: phone,
      fail: () => {
        wx.showToast({
          title: '拨打失败',
          icon: 'none'
        })
      }
    })
  },

  // 添加紧急联系人
  addEmergencyContact() {
    wx.showModal({
      title: '添加紧急联系人',
      content: '此功能需要跳转到设置页面，是否继续？',
      success: (res) => {
        if (res.confirm) {
          wx.showToast({
            title: '功能开发中',
            icon: 'none'
          })
        }
      }
    })
  },

  // 跳转到快速报警页面
  goToQuickAlert() {
    wx.navigateTo({
      url: '/pages/emergency/emergency'
    })
  },

  // 显示急救知识详情
  showFirstAidDetail(e) {
    const tip = e.currentTarget.dataset.tip
    wx.showModal({
      title: tip.title,
      content: tip.description + '\n\n更多详细信息请咨询专业医护人员。',
      showCancel: false
    })
  }
})
