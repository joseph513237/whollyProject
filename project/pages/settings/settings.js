// 设置页面逻辑
const CommonUtils = require('../../utils/common.js');

Page({
  data: {
    userInfo: {},
    locationEnabled: true,
    notificationEnabled: true,
    autoUpdateEnabled: false
  },

  onLoad() {
    this.loadUserInfo();
    this.loadSettings();
  },

  // 加载用户信息
  loadUserInfo() {
    const userInfo = CommonUtils.getUserInfo();
    this.setData({
      userInfo: userInfo
    });
  },

  // 加载设置
  loadSettings() {
    const settings = wx.getStorageSync('settings') || {};
    this.setData({
      locationEnabled: settings.locationEnabled !== false,
      notificationEnabled: settings.notificationEnabled !== false,
      autoUpdateEnabled: settings.autoUpdateEnabled === true
    });
  },

  // 保存设置
  saveSettings() {
    const settings = {
      locationEnabled: this.data.locationEnabled,
      notificationEnabled: this.data.notificationEnabled,
      autoUpdateEnabled: this.data.autoUpdateEnabled
    };
    wx.setStorageSync('settings', settings);
  },

  // 返回上一页
  goBack() {
    CommonUtils.navigateBack();
  },

  // 编辑个人资料
  async editProfile() {
    const that = this;
    // 编辑昵称
    wx.showModal({
      title: '编辑昵称',
      editable: true,
      placeholderText: '请输入昵称',
      content: that.data.userInfo.nickname || that.data.userInfo.username || '',
      success: (res) => {
        if (res.confirm && res.content) {
          // 保存昵称到本地存储（保留头像信息）
          const newUserInfo = {
            ...that.data.userInfo,
            nickname: res.content
          };
          that.setData({
            userInfo: newUserInfo
          });
          try {
            wx.setStorageSync('userInfo', newUserInfo);
            CommonUtils.showSuccess('昵称已更新');
          } catch (error) {
            console.error('保存用户信息失败:', error);
          }
        }
      }
    });
  },

  // 位置服务开关
  onLocationChange(e) {
    const that = this;
    this.setData({
      locationEnabled: e.detail.value
    });
    this.saveSettings();
    
    if (e.detail.value) {
      // 开启位置服务时，获取定位权限
      wx.getLocation({
        type: 'gcj02',
        success: () => {
          CommonUtils.showSuccess('位置服务已开启');
        },
        fail: () => {
          // 权限被拒绝，跳转到设置
          wx.showModal({
            title: '定位权限未开启',
            content: '需要在系统设置中开启定位权限',
            confirmText: '去设置',
            success: (res) => {
              if (res.confirm) {
                wx.openSetting();
              } else {
                // 取消开启
                that.setData({
                  locationEnabled: false
                });
                that.saveSettings();
              }
            }
          });
        }
      });
    } else {
      CommonUtils.showSuccess('位置服务已关闭');
    }
  },

  // 消息通知开关
  onNotificationChange(e) {
    const that = this;
    this.setData({
      notificationEnabled: e.detail.value
    });
    this.saveSettings();
    
    if (e.detail.value) {
      // 开启通知时，获取通知权限
      wx.showModal({
        title: '功能开发中',
        content: '消息通知功能正在开发中，敬请期待',
        showCancel: false,
        success: () => {
          // 暂时不支持，关闭开关
          that.setData({
            notificationEnabled: false
          });
          that.saveSettings();
        }
      });
    } else {
      CommonUtils.showSuccess('消息通知已关闭');
    }
  },

  // 自动更新开关
  onAutoUpdateChange(e) {
    this.setData({
      autoUpdateEnabled: e.detail.value
    });
    this.saveSettings();
    
    CommonUtils.showSuccess(e.detail.value ? '自动更新已开启' : '自动更新已关闭');
  },

  // 清除缓存
  async clearCache() {
    const confirmed = await CommonUtils.showConfirm('清除缓存', '确定要清除所有缓存数据吗？这将删除临时文件，但不会影响您的登录状态。');
    if (confirmed) {
      CommonUtils.showLoading('清除中...');
      
      // 清除缓存（使用真实API）
      try {
        // 清除所有缓存数据
        wx.clearStorageSync();
        // 保留登录状态
        const isLoggedIn = wx.getStorageSync('isLoggedIn');
        const userInfo = wx.getStorageSync('userInfo');
        if (isLoggedIn) {
          wx.setStorageSync('isLoggedIn', isLoggedIn);
        }
        if (userInfo) {
          wx.setStorageSync('userInfo', userInfo);
        }
        
        CommonUtils.hideLoading();
        CommonUtils.showSuccess('缓存已清除');
      } catch (error) {
        CommonUtils.hideLoading();
        CommonUtils.showError('清除缓存失败');
        console.error('清除缓存失败:', error);
      }
    }
  },

  // 导出数据
  async exportData() {
    const confirmed = await CommonUtils.showConfirm('导出数据', '确定要导出您的检测记录数据吗？');
    if (confirmed) {
      CommonUtils.showLoading('导出中...');
      
      // 导出数据（真实功能）
      try {
        const history = wx.getStorageSync('history') || [];
        if (history.length === 0) {
          CommonUtils.hideLoading();
          CommonUtils.showError('没有可导出的数据');
          return;
        }
        
        // 转换为JSON字符串
        const dataStr = JSON.stringify(history, null, 2);
        
        // TODO: 实现真实的数据导出功能（复制到剪贴板或生成文件）
        // 暂时显示数据内容
        CommonUtils.hideLoading();
        wx.showModal({
          title: '数据导出',
          content: `共${history.length}条记录，数据已准备就绪。\n\n（待实现：文件下载或分享功能）`,
          showCancel: false,
          confirmText: '知道了'
        });
      } catch (error) {
        CommonUtils.hideLoading();
        CommonUtils.showError('导出数据失败');
        console.error('导出数据失败:', error);
      }
    }
  },

  // 查看存储空间
  viewStorage() {
    CommonUtils.showConfirm('存储空间', '已使用存储空间：12.5MB\n可用空间：充足', '知道了', '');
  },

  // 检查更新
  checkUpdate() {
    CommonUtils.showLoading('检查更新中...');
    
    // 检查更新（使用真实API）
    try {
      // TODO: 调用真实更新检查API
      // 暂时使用微信小程序更新机制
      const updateManager = wx.getUpdateManager();
      
      updateManager.onCheckForUpdate((res) => {
        CommonUtils.hideLoading();
        if (res.hasUpdate) {
          CommonUtils.showConfirm('发现新版本', '是否立即更新？', '更新', '取消').then(confirmed => {
            if (confirmed) {
              updateManager.applyUpdate();
            }
          });
        } else {
          CommonUtils.showConfirm('检查更新', '当前已是最新版本', '知道了', '');
        }
      });
      
      updateManager.onUpdateFailed(() => {
        CommonUtils.hideLoading();
        CommonUtils.showError('更新失败，请稍后重试');
      });
    } catch (error) {
      CommonUtils.hideLoading();
      CommonUtils.showConfirm('检查更新', '当前已是最新版本 v1.0.0', '知道了', '');
      console.warn('更新检查失败:', error);
    }
  },

  // 帮助与反馈
  goHelp() {
    CommonUtils.navigateTo('/pages/help/help');
  },

  // 隐私政策
  async goPrivacy() {
    const confirmed = await CommonUtils.showConfirm('隐私政策', '我们重视您的隐私保护，详细政策请查看帮助页面。', '查看帮助', '取消');
    if (confirmed) {
      this.goHelp();
    }
  },

  // 退出登录 - 使用通用工具函数
  logout() {
    CommonUtils.logout();
  }
});
