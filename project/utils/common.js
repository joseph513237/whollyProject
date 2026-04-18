// 通用工具函数
const CommonUtils = {
  
  // 显示加载提示
  showLoading(title = '加载中...') {
    wx.showLoading({
      title: title,
      mask: true
    });
  },

  // 隐藏加载提示
  hideLoading() {
    wx.hideLoading();
  },

  // 显示成功提示
  showSuccess(title, duration = 2000) {
    wx.showToast({
      title: title,
      icon: 'success',
      duration: duration
    });
  },

  // 显示错误提示
  showError(title, duration = 2000) {
    wx.showToast({
      title: title,
      icon: 'none',
      duration: duration
    });
  },

  // 显示确认对话框
  showConfirm(title, content, confirmText = '确定', cancelText = '取消') {
    return new Promise((resolve) => {
      wx.showModal({
        title: title,
        content: content,
        confirmText: confirmText,
        cancelText: cancelText,
        success: (res) => {
          resolve(res.confirm);
        },
        fail: () => {
          resolve(false);
        }
      });
    });
  },

  // 退出登录通用函数
  async logout() {
    const confirmed = await this.showConfirm('确认退出', '确定要退出登录吗？');
    if (confirmed) {
      // 清除登录状态
      wx.removeStorageSync('isLoggedIn');
      wx.removeStorageSync('userInfo');
      
      this.showSuccess('已退出登录');
      
      // 跳转到登录页
      setTimeout(() => {
        wx.reLaunch({
          url: '/pages/login/login'
        });
      }, 1000);
    }
  },

  // 检查登录状态
  checkLoginStatus() {
    const isLoggedIn = wx.getStorageSync('isLoggedIn');
    if (!isLoggedIn) {
      wx.reLaunch({
        url: '/pages/login/login'
      });
      return false;
    }
    return true;
  },

  // 获取用户信息
  getUserInfo() {
    return wx.getStorageSync('userInfo') || {};
  },

  // 保存用户信息
  saveUserInfo(userInfo) {
    wx.setStorageSync('userInfo', userInfo);
  },

  // 页面跳转
  navigateTo(url) {
    wx.navigateTo({ url });
  },

  // 页面重定向
  reLaunch(url) {
    wx.reLaunch({ url });
  },

  // 返回上一页
  navigateBack(delta = 1) {
    wx.navigateBack({ delta });
  },

  // 获取系统信息
  getSystemInfo() {
    return new Promise((resolve) => {
      wx.getSystemInfo({
        success: resolve,
        fail: () => resolve({})
      });
    });
  },

  // 格式化时间（已迁移到timeUtils.js）

  // 防抖函数
  debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  },

  // 节流函数
  throttle(func, limit) {
    let inThrottle;
    return function() {
      const args = arguments;
      const context = this;
      if (!inThrottle) {
        func.apply(context, args);
        inThrottle = true;
        setTimeout(() => inThrottle = false, limit);
      }
    };
  }
};

// 导出工具函数
module.exports = CommonUtils;
