// 交通事故严重程度检测 - 登录页面逻辑
const CommonUtils = require('../../utils/common.js');

Page({
  data: {
    phoneNumber: '',
    password: '',
    showPassword: false
  },

  onLoad() {
    // 页面加载时的初始化
    console.log('登录页面加载完成');
  },

  // 手机号输入
  onPhoneInput(e) {
    this.setData({
      phoneNumber: e.detail.value
    });
  },

  // 密码输入
  onPasswordInput(e) {
    this.setData({
      password: e.detail.value
    });
  },

  // 切换密码显示/隐藏
  togglePassword() {
    this.setData({
      showPassword: !this.data.showPassword
    });
  },

  // 立即进入按钮点击
  handleLogin() {
    const { phoneNumber, password } = this.data;
    
    // 表单验证
    if (!this.validateForm(phoneNumber, password)) {
      return;
    }

    // 显示加载状态
    CommonUtils.showLoading('登录中...');

    // TODO: 调用真实登录API
    // 暂时保存登录状态（待后端API接入后替换）
    try {
      // 保存登录状态
      wx.setStorageSync('isLoggedIn', true);
      wx.setStorageSync('userInfo', {
        phoneNumber: phoneNumber,
        loginTime: new Date().getTime()
      });
      
      CommonUtils.hideLoading();
      
      wx.showToast({
        title: '登录成功',
        icon: 'success',
        duration: 1500
      });
      
      // 跳转到首页
      setTimeout(() => {
        this.goToHome();
      }, 1500);
    } catch (error) {
      CommonUtils.hideLoading();
      CommonUtils.showError('登录失败，请重试');
      console.error('登录失败:', error);
    }
  },

  // 表单验证
  validateForm(phoneNumber, password) {
    if (!phoneNumber.trim()) {
      wx.showToast({
        title: '请输入手机号或微信号',
        icon: 'none',
        duration: 2000
      });
      return false;
    }

    if (phoneNumber.length < 6) {
      wx.showToast({
        title: '请输入正确的手机号或微信号',
        icon: 'none',
        duration: 2000
      });
      return false;
    }

    if (!password.trim()) {
      wx.showToast({
        title: '请输入密码',
        icon: 'none',
        duration: 2000
      });
      return false;
    }

    if (password.length < 6) {
      wx.showToast({
        title: '密码长度不能少于6位',
        icon: 'none',
        duration: 2000
      });
      return false;
    }

    return true;
  },

  // 微信一键登录
  async wechatLogin() {
    CommonUtils.showLoading('微信登录中...');
    const that = this;

    try {
      // 获取微信用户信息
      const userProfile = await this.getWechatUserProfile();
      
      // 保存登录状态和用户信息
      wx.setStorageSync('isLoggedIn', true);
      const userInfo = {
        loginType: 'wechat',
        loginTime: new Date().getTime(),
        nickname: userProfile.nickName,
        avatarUrl: userProfile.avatarUrl,
        ...userProfile
      };
      wx.setStorageSync('userInfo', userInfo);
      
      // 更新全局用户信息
      const app = getApp();
      if (app) {
        app.setUserInfo(userInfo);
      }
      
      CommonUtils.hideLoading();
      
      wx.showToast({
        title: '微信登录成功',
        icon: 'success',
        duration: 1500
      });
      
      // 跳转到首页
      setTimeout(() => {
        that.goToHome();
      }, 1500);
    } catch (error) {
      CommonUtils.hideLoading();
      console.error('微信登录失败:', error);
      
        // 如果用户拒绝授权，提示稍后手动完善
      if (error.errMsg && error.errMsg.includes('deny')) {
        wx.showToast({
          title: '授权已取消，稍后可手动完善资料',
          icon: 'none',
          duration: 2500
        });
      } else {
        wx.showToast({
          title: '微信登录失败，请重试',
          icon: 'none'
        });
      }
    }
  },

  // 获取微信用户信息
  getWechatUserProfile() {
    return new Promise((resolve, reject) => {
      wx.getUserProfile({
        desc: '用于完善用户资料', // 必须填写
        success: (res) => {
          // 成功获取用户信息
          resolve(res.userInfo);
        },
        fail: (error) => {
          // 用户拒绝授权
          reject(error);
        }
      });
    });
  },

  // 跳转到注册页面
  goToRegister() {
    wx.navigateTo({
      url: '/pages/register/register'
    });
  },

  // 跳转到首页
  goToHome() {
    wx.reLaunch({
      url: '/pages/index/index'
    });
  },

  // 页面分享
  onShareAppMessage() {
    return {
      title: '交通事故严重程度检测',
      path: '/pages/login/login',
      imageUrl: '/images/share-login.jpg'
    };
  }
});
  