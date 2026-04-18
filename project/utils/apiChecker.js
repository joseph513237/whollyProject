// API密钥检查和配置工具
// 用于检查和修复API配置问题

const { checkApiKeys, getWeatherApiConfig, getBaiduMapApiConfig } = require('../config/api');

/**
 * 检查所有API配置状态
 * @returns {Object} 配置检查结果
 */
function checkAllApiConfigs() {
  const configs = checkApiKeys();
  
  console.log('=== API配置检查 ===');
  console.log('天气API配置:', configs.weather ? '✅ 已配置' : '❌ 未配置');
  console.log('百度地图API配置:', configs.baiduMap ? '✅ 已配置' : '❌ 未配置');
  console.log('后端预测API配置:', configs.backend ? '✅ 已启用' : '❌ 未启用');
  console.log('整体配置状态:', configs.allConfigured ? '✅ 完整' : '❌ 不完整');
  
  return configs;
}

/**
 * 检查天气API密钥有效性（使用和风天气API）
 * @returns {Promise<boolean>} 是否有效
 */
function checkWeatherApiKey() {
  return new Promise((resolve) => {
    const config = getWeatherApiConfig();
    
    if (!config.key || config.key === 'YOUR_QWEATHER_KEY') {
      console.warn('和风天气API密钥未配置');
      resolve(false);
      return;
    }
    
    // 使用北京天安门坐标测试（经度,纬度）
    const location = '116.4074,39.9042';
    const url = `${config.url}?location=${location}&key=${config.key}`;
    
    console.log('检查和风天气API密钥有效性');
    
    wx.request({
      url: url,
      method: 'GET',
      success: (res) => {
        console.log('和风天气API检查响应:', res.data);
        if (res.data && res.data.code === '200' && res.data.now) {
          console.log('✅ 和风天气API密钥有效');
          resolve(true);
        } else {
          const code = res.data ? res.data.code : 'unknown';
          console.warn('❌ 和风天气API密钥无效:', code);
          resolve(false);
        }
      },
      fail: (error) => {
        console.error('和风天气API密钥检查失败:', error);
        resolve(false);
      }
    });
  });
}

/**
 * 检查百度地图API密钥有效性（仅用于地理位置，不用于天气）
 * @returns {Promise<boolean>} 是否有效
 */
function checkBaiduMapApiKey() {
  return new Promise((resolve) => {
    const config = getBaiduMapApiConfig();
    
    if (!config.ak || config.ak === 'YOUR_BAIDU_MAP_AK') {
      console.warn('百度地图API密钥未配置');
      resolve(false);
      return;
    }
    
    // 使用测试坐标检查API密钥
    wx.request({
      url: config.url,
      data: {
        ak: config.ak,
        output: 'json',
        coordtype: 'gcj02ll',
        location: '39.9042,116.4074' // 北京天安门
      },
      success: (res) => {
        if (res.data && res.data.status === 0) {
          console.log('百度地图API密钥有效');
          resolve(true);
        } else {
          console.warn('百度地图API密钥无效:', res.data);
          resolve(false);
        }
      },
      fail: (error) => {
        console.error('百度地图API密钥检查失败:', error);
        resolve(false);
      }
    });
  });
}

/**
 * 显示API配置问题提示
 * @param {Object} configs - 配置检查结果
 */
function showApiConfigAlert(configs) {
  let message = 'API配置检查结果：\n\n';
  
  if (!configs.weather) {
    message += '❌ 天气API密钥未配置\n';
  }
  
  if (!configs.baiduMap) {
    message += '❌ 百度地图API密钥未配置\n';
  }
  
  if (!configs.backend) {
    message += '⚠️ 后端预测API未启用（使用本地规则）\n';
  }
  
  if (configs.allConfigured) {
    message += '✅ 所有API配置正常';
  } else {
    message += '\n请检查API密钥配置';
  }
  
  wx.showModal({
    title: 'API配置检查',
    content: message,
    showCancel: false,
    confirmText: '我知道了'
  });
}

/**
 * 自动修复API配置问题
 * @returns {Promise<Object>} 修复结果
 */
async function autoFixApiConfigs() {
  console.log('开始自动修复API配置...');
  
  const weatherValid = await checkWeatherApiKey();
  const baiduMapValid = await checkBaiduMapApiKey();
  
  const result = {
    weather: weatherValid,
    baiduMap: baiduMapValid,
    backend: false, // 后端API暂时不启用
    fixed: false
  };
  
  if (!weatherValid || !baiduMapValid) {
    console.warn('API配置存在问题，建议手动检查');
    showApiConfigAlert(result);
  } else {
    console.log('API配置检查完成，所有密钥有效');
  }
  
  return result;
}

/**
 * 获取API配置建议
 * @returns {Object} 配置建议
 */
function getApiConfigSuggestions() {
  return {
    weather: {
      issue: '和风天气API返回错误',
      solution: '请检查API密钥是否正确，或申请新的API密钥',
      url: 'https://dev.qweather.com/',
      steps: [
        '1. 访问和风天气开放平台',
        '2. 注册账号并创建应用',
        '3. 获取API Key',
        '4. 在config/api.js中替换KEY'
      ]
    },
    baiduMap: {
      issue: '百度地图API可能无效',
      solution: '请检查AK是否正确',
      url: 'https://lbsyun.baidu.com/',
      steps: [
        '1. 访问百度地图开放平台',
        '2. 注册账号并创建应用',
        '3. 获取AK（Access Key）',
        '4. 在config/api.js中替换AK'
      ]
    },
    backend: {
      issue: '后端预测API未启用',
      solution: '当前使用本地规则预测，可正常使用',
      note: '如需启用后端预测，请部署后端服务并修改配置'
    }
  };
}

module.exports = {
  checkAllApiConfigs,
  checkWeatherApiKey,
  checkBaiduMapApiKey,
  showApiConfigAlert,
  autoFixApiConfigs,
  getApiConfigSuggestions
};
