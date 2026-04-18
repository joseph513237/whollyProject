// API配置文件 - 管理所有外部API的配置

/**
 * API配置
 */
const API_CONFIG = {
  // 和风天气API配置
  QWEATHER: {
    // 实时天气API
    // 注意：免费订阅使用 devapi.qweather.com，标准订阅使用 api.qweather.com
    // 如果遇到403错误，请检查您的订阅类型并切换对应的Host
    WEATHER_NOW_URL: 'https://devapi.qweather.com/v7/weather/now',  // 免费订阅Host
    // WEATHER_NOW_URL: 'https://api.qweather.com/v7/weather/now',  // 标准订阅Host
    // API密钥
    KEY: 'CA1F0A9C1A084510823C4FC6FF2C6CB8'
  },

  // 百度地图API配置（仅用于地理位置获取，不用于天气）
  BAIDU_MAP: {
    // 逆地理编码API（用于获取道路信息）
    REVERSE_GEOCODING_URL: 'https://api.map.baidu.com/reverse_geocoding/v3/',
    // API密钥
    AK: 'PitytVa1SIV7tuplPEYhnNgPPLqOsvqu'
  },

  // 后端预测接口配置
  BACKEND: {
    // 预测接口URL（待部署）
    PREDICT_URL: 'https://your-backend-domain.com/api/predictRisk',
    // 是否启用后端预测
    ENABLED: false,
    // 请求超时时间（毫秒）
    TIMEOUT: 10000,
    // 重试次数
    RETRY_COUNT: 3
  }
};

/**
 * 获取天气API配置（使用和风天气）
 * @returns {Object} 天气API配置
 */
function getWeatherApiConfig() {
  const config = API_CONFIG.QWEATHER;
  return {
    url: config.WEATHER_NOW_URL,
    key: config.KEY
  };
}

/**
 * 获取百度地图API配置
 * @returns {Object} 百度地图API配置
 */
function getBaiduMapApiConfig() {
  return {
    url: API_CONFIG.BAIDU_MAP.REVERSE_GEOCODING_URL,
    ak: API_CONFIG.BAIDU_MAP.AK
  };
}

/**
 * 获取后端预测API配置
 * @returns {Object} 后端API配置
 */
function getBackendApiConfig() {
  return {
    url: API_CONFIG.BACKEND.PREDICT_URL,
    enabled: API_CONFIG.BACKEND.ENABLED
  };
}

/**
 * 检查API密钥是否已配置
 * @returns {Object} 检查结果
 */
function checkApiKeys() {
  const weatherConfig = getWeatherApiConfig();
  const baiduConfig = getBaiduMapApiConfig();
  
  return {
    weather: weatherConfig.key && weatherConfig.key !== 'YOUR_QWEATHER_KEY',
    baiduMap: baiduConfig.ak !== 'YOUR_BAIDU_MAP_AK',
    backend: API_CONFIG.BACKEND.ENABLED,
    allConfigured: weatherConfig.key && weatherConfig.key !== 'YOUR_QWEATHER_KEY' && 
                   baiduConfig.ak !== 'YOUR_BAIDU_MAP_AK'
  };
}

/**
 * 检查域名白名单
 * @param {string} url - 请求URL
 * @returns {boolean} 是否在白名单中
 */
function checkDomainWhitelist(url) {
  const whitelist = [
    'https://api.qweather.com',      // 和风天气API（标准订阅）
    'https://devapi.qweather.com',   // 和风天气API（免费订阅）
    'https://api.map.baidu.com'      // 百度地图API（仅用于地理位置）
  ];
  
  return whitelist.some(domain => url.startsWith(domain));
}

module.exports = {
  API_CONFIG,
  getWeatherApiConfig,
  getBaiduMapApiConfig,
  getBackendApiConfig,
  checkApiKeys,
  checkDomainWhitelist
};
