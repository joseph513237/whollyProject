// 通用错误处理工具

const { DEFAULT_LOCATION } = require('./constants');
const { checkDomainWhitelist } = require('../config/api');

/**
 * 通用网络请求错误处理
 * @param {Object} error - 错误对象
 * @param {string} url - 请求URL
 * @param {string} operation - 操作名称
 * @returns {Object} 处理后的错误信息
 */
function handleNetworkError(error, url, operation) {
  console.error(`${operation}请求失败:`, error);
  
  // 检查是否为域名白名单问题
  if (error.errMsg && error.errMsg.includes('不在以下 request 合法域名列表中')) {
    return {
      type: 'DOMAIN_WHITELIST',
      message: '域名未加入白名单',
      suggestion: '请在微信小程序后台添加以下域名到request合法域名列表：\n' + 
                 '• https://api.qweather.com（和风天气-标准订阅）\n' +
                 '• https://devapi.qweather.com（和风天气-免费订阅）\n' +
                 '• https://api.map.baidu.com（百度地图，用于地理位置）',
      showDialog: true
    };
  }
  
  // 检查网络连接
  if (error.errMsg && error.errMsg.includes('network')) {
    return {
      type: 'NETWORK_ERROR',
      message: '网络连接失败',
      suggestion: '请检查网络连接后重试',
      showDialog: false
    };
  }
  
  // 检查API密钥
  if (error.errMsg && error.errMsg.includes('key')) {
    return {
      type: 'API_KEY_ERROR',
      message: 'API密钥错误',
      suggestion: '请检查API密钥配置',
      showDialog: false
    };
  }
  
  // 默认错误
  return {
    type: 'UNKNOWN_ERROR',
    message: `${operation}失败`,
    suggestion: '请稍后重试',
    showDialog: false
  };
}

/**
 * 显示错误对话框
 * @param {Object} errorInfo - 错误信息
 */
function showErrorDialog(errorInfo) {
  if (!errorInfo.showDialog) {
    wx.showToast({
      title: errorInfo.message,
      icon: 'none',
      duration: 2000
    });
    return;
  }
  
  wx.showModal({
    title: '配置提示',
    content: `${errorInfo.message}\n\n${errorInfo.suggestion}`,
    confirmText: '我知道了',
    showCancel: false,
    success: () => {
      console.log('用户已查看错误提示');
    }
  });
}

/**
 * 安全的网络请求封装
 * @param {Object} options - 请求选项
 * @returns {Promise} 请求结果
 */
function safeRequest(options) {
  return new Promise((resolve, reject) => {
    // 检查域名白名单
    if (!checkDomainWhitelist(options.url)) {
      const error = {
        errMsg: '域名不在白名单中'
      };
      const errorInfo = handleNetworkError(error, options.url, options.operation || '请求');
      showErrorDialog(errorInfo);
      reject(errorInfo);
      return;
    }
    
    // 确保使用HTTPS
    if (!options.url.startsWith('https://')) {
      console.warn('请求URL未使用HTTPS:', options.url);
    }
    
    // 构建请求配置
    const requestConfig = {
      url: options.url,
      method: options.method || 'GET',
      header: options.header || {},
      timeout: options.timeout || 10000,
      success: (res) => {
        resolve(res);
      },
      fail: (error) => {
        const errorInfo = handleNetworkError(error, options.url, options.operation || '请求');
        showErrorDialog(errorInfo);
        reject(errorInfo);
      }
    };
    
    // 对于GET请求，如果URL已包含参数，不使用data；否则使用data作为查询参数
    if (requestConfig.method === 'GET') {
      if (options.url.includes('?')) {
        // URL已包含参数，不添加data
        console.log('GET请求URL已包含参数，不使用data字段');
      } else if (options.data && Object.keys(options.data).length > 0) {
        // URL未包含参数，使用data作为查询参数
        requestConfig.data = options.data;
      }
    } else {
      // POST等其他方法使用data作为请求体
      requestConfig.data = options.data;
    }
    
    console.log('发送请求:', requestConfig.method, requestConfig.url);
    if (requestConfig.data) {
      console.log('请求参数:', requestConfig.data);
    }
    
    wx.request(requestConfig);
  });
}

/**
 * 检查定位权限并引导用户
 * @returns {Promise<boolean>} 是否有权限
 */
function checkLocationPermission() {
  return new Promise((resolve) => {
    wx.getSetting({
      success: (res) => {
        if (res.authSetting['scope.userLocation']) {
          resolve(true);
        } else if (res.authSetting['scope.userLocation'] === false) {
          // 已拒绝，引导用户开启
          console.error('定位权限未开启，引导用户开启权限');
          wx.showModal({
            title: '定位权限未开启',
            content: '请在微信设置中开启定位权限后重试',
            confirmText: '去设置',
            cancelText: '取消',
            success: (modalRes) => {
              if (modalRes.confirm) {
                wx.openSetting({
                  success: (settingRes) => {
                    console.log('用户已前往设置页面，权限状态:', settingRes.authSetting['scope.userLocation']);
                    resolve(settingRes.authSetting['scope.userLocation'] || false);
                  },
                  fail: () => {
                    console.error('打开设置页面失败');
                    resolve(false);
                  }
                });
              } else {
                console.log('用户取消开启定位权限');
                resolve(false);
              }
            }
          });
        } else {
          // 未询问，直接请求
          resolve(true);
        }
      },
      fail: () => {
        resolve(false);
      }
    });
  });
}

/**
 * 获取默认位置（定位失败时的fallback机制）
 * 仅在定位权限被拒绝或定位失败时使用，不是模拟数据
 * @returns {Object} 默认位置信息
 */
function getMockLocation() {
  return {
    latitude: DEFAULT_LOCATION.latitude,
    longitude: DEFAULT_LOCATION.longitude,
    address: '北京市东城区天安门广场（默认位置）',
    isMock: true // 标记为fallback位置，不是真实定位
  };
}

module.exports = {
  handleNetworkError,
  showErrorDialog,
  safeRequest,
  checkLocationPermission,
  getMockLocation
};
