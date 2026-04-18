Page({
  data: {
    username: '',
    phone: '',
    password: '',
    confirmPassword: '',
    showPassword: false,
    showConfirmPassword: false,
    agreeTerms: false,
    canRegister: false
  },

  // 用户名输入
  onUsernameInput(e) {
    this.setData({
      username: e.detail.value
    })
    this.checkCanRegister()
  },

  // 手机号输入
  onPhoneInput(e) {
    this.setData({
      phone: e.detail.value
    })
    this.checkCanRegister()
  },

  // 密码输入
  onPasswordInput(e) {
    this.setData({
      password: e.detail.value
    })
    this.checkCanRegister()
  },

  // 确认密码输入
  onConfirmPasswordInput(e) {
    this.setData({
      confirmPassword: e.detail.value
    })
    this.checkCanRegister()
  },

  // 切换密码显示
  togglePassword() {
    this.setData({
      showPassword: !this.data.showPassword
    })
  },

  // 切换确认密码显示
  toggleConfirmPassword() {
    this.setData({
      showConfirmPassword: !this.data.showConfirmPassword
    })
  },

  // 协议勾选状态改变
  onAgreeChange(e) {
    this.setData({
      agreeTerms: e.detail.value
    })
    this.checkCanRegister()
  },

  // 检查是否可以注册
  checkCanRegister() {
    const { username, phone, password, confirmPassword, agreeTerms } = this.data
    
    const canRegister = username.trim() && 
                       phone.trim() && 
                       password.trim() && 
                       confirmPassword.trim() && 
                       agreeTerms
    
    this.setData({
      canRegister
    })
  },

  // 注册
  register() {
    const { username, phone, password, confirmPassword } = this.data
    
    // 验证用户名
    if (username.trim().length < 2) {
      wx.showToast({
        title: '用户名至少2个字符',
        icon: 'none'
      })
      return
    }
    
    // 验证手机号
    const phoneRegex = /^1[3-9]\d{9}$/
    if (!phoneRegex.test(phone)) {
      wx.showToast({
        title: '请输入正确的手机号',
        icon: 'none'
      })
      return
    }
    
    // 验证密码
    if (password.length < 6) {
      wx.showToast({
        title: '密码至少6位',
        icon: 'none'
      })
      return
    }
    
    // 验证确认密码
    if (password !== confirmPassword) {
      wx.showToast({
        title: '两次密码输入不一致',
        icon: 'none'
      })
      return
    }

    wx.showLoading({
      title: '注册中...'
    })
    
    // TODO: 调用真实注册API
    // 暂时显示成功提示（待后端API接入后替换）
    try {
      wx.hideLoading();
      wx.showToast({
        title: '注册成功',
        icon: 'success'
      });
      
      // 注册成功后跳转到登录页面
      setTimeout(() => {
        wx.navigateBack();
      }, 1500);
    } catch (error) {
      wx.hideLoading();
      wx.showToast({
        title: '注册失败，请重试',
        icon: 'none'
      });
      console.error('注册失败:', error);
    }
  },

  // 显示用户协议
  showTerms() {
    wx.showModal({
      title: '用户协议',
      content: '这里是用户协议的内容...',
      showCancel: false
    })
  },

  // 显示隐私政策
  showPrivacy() {
    wx.showModal({
      title: '隐私政策',
      content: '这里是隐私政策的内容...',
      showCancel: false
    })
  },

  // 返回上一页
  goBack() {
    wx.navigateBack()
  },

  // 跳转到登录页面
  goToLogin() {
    wx.navigateBack()
  }
})
