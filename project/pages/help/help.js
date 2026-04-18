Page({
  // 返回上一页
  goBack() {
    wx.navigateBack()
  },

  // 返回主页
  goBackToMap() {
    wx.navigateBack()
  },

  // 拨打客服电话
  callService() {
    wx.showModal({
      title: '拨打客服电话',
      content: '是否拨打客服电话 400-123-4567？',
      success: (res) => {
        if (res.confirm) {
          wx.makePhoneCall({
            phoneNumber: '400-123-4567',
            fail: () => {
              wx.showToast({
                title: '拨打失败',
                icon: 'none'
              })
            }
          })
        }
      }
    })
  }
})
