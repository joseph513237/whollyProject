// pages/index/index.js
// 道路事故风险评估系统 - 首页逻辑
const CommonUtils = require('../../utils/common.js');
const dataCollector = require('../../utils/dataCollector');
const { WEATHER_ICONS } = require('../../utils/constants');

Page({
  data: {
    // 地图相关数据
    longitude: 116.397128,
    latitude: 39.916527,
    scale: 16,
    markers: [],

    // 天气信息 (顶部浮层)
    weatherIcon: '☀️',
    weatherText: '晴朗',
    temperature: 22,

    // 天气测试相关
    weatherTestResult: null, // 存放测试结果
    isTestingWeather: false,

    // 交通状况
    trafficStatus: '畅通',
    trafficStatusClass: 'traffic-smooth',

    // 道路信息
    currentRoad: '三环路',
    roadStatus: 'safe',
    roadStatusClass: 'road-status-safe',
    roadStatusIcon: '✅',
    roadStatusText: '安全',
    roadCondition: '良好'
  },

  onLoad() {
    // 检查登录状态
    if (CommonUtils && typeof CommonUtils.checkLoginStatus === 'function') {
        if (!CommonUtils.checkLoginStatus()) return;
    }

    // 初始化定位
    this.getLocation();
    this.getTrafficData();
  },

  // --- 核心功能：获取位置 ---
  async getLocation() {
    try {
      const location = await new Promise((resolve, reject) => {
        // 5秒超时机制
        const timer = setTimeout(() => reject(new Error('定位超时')), 5000);
        wx.getLocation({
          type: 'gcj02',
          success: (res) => { clearTimeout(timer); resolve(res); },
          fail: (err) => { clearTimeout(timer); reject(err); }
        });
      });

      this.setData({
        longitude: location.longitude,
        latitude: location.latitude
      });

      // 更新周边信息
      this.getRoadInfo(location.longitude, location.latitude);
      this.getWeatherData();
    } catch (error) {
      console.warn('首页定位失败，使用默认位置:', error);
      this.getWeatherData(); // 即使定位失败也尝试加载默认天气
    }
  },

  // --- 获取天气 (顶部显示用) ---
  async getWeatherData() {
    try {
      const lat = this.data.latitude || 39.9042;
      const lon = this.data.longitude || 116.4074;

      const weather = await dataCollector.getWeatherInfo(lat, lon);

      this.setData({
        weatherText: weather,
        weatherIcon: this.getWeatherIcon(weather),
        temperature: 22 // 模拟温度
      });
    } catch (error) {
      console.warn('天气加载失败:', error);
    }
  },

  // --- 模拟交通/道路数据 ---
  getTrafficData() {
    this.setData({
      trafficStatus: '畅通',
      trafficStatusClass: 'traffic-smooth'
    });
  },

  async getRoadInfo(lng, lat) {
    try {
      const roadInfo = await dataCollector.getRoadInfoFromBaiduMap(lat, lng);
      this.setData({
        currentRoad: roadInfo.roadName || '未知道路',
        roadStatus: roadInfo.isHighway ? 'warning' : 'safe',
        roadStatusClass: roadInfo.isHighway ? 'road-status-warning' : 'road-status-safe',
        roadStatusIcon: roadInfo.isHighway ? '⚠️' : '✅',
        roadStatusText: roadInfo.isHighway ? '注意' : '安全'
      });
    } catch (error) {
      console.warn('道路信息获取失败');
    }
  },

  // --- 🚨【核心修复】测试天气查询功能 ---
  async testWeatherQuery() {
    if (this.data.isTestingWeather) return;

    this.setData({
        isTestingWeather: true,
        weatherTestResult: null // 清空旧结果
    });

    wx.showLoading({ title: '查询中...', mask: true });

    try {
      // 1. 获取位置
      const location = await new Promise((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error('定位超时')), 5000);
        wx.getLocation({
          type: 'gcj02',
          success: (res) => { clearTimeout(timer); resolve(res); },
          fail: (err) => { clearTimeout(timer); reject(err); }
        });
      });

      // 2. 查询天气
      const weather = await dataCollector.getWeatherInfo(location.latitude, location.longitude);

      // 3. 更新 UI (显示悬浮卡片)
      this.setData({
        weatherText: weather,
        weatherIcon: this.getWeatherIcon(weather),
        weatherTestResult: {
          success: true,
          weather: weather,
          location: {
            latitude: location.latitude.toFixed(4),
            longitude: location.longitude.toFixed(4)
          },
          timestamp: new Date().toLocaleString()
        }
      });

      // 4. 仅使用 Toast 提示成功
      wx.showToast({ title: '查询成功', icon: 'success' });

    } catch (error) {
      console.error('测试失败:', error);

      this.setData({
        weatherTestResult: {
          success: false,
          error: error.errMsg || error.message || '未知错误',
          timestamp: new Date().toLocaleString()
        }
      });

      wx.showToast({ title: '查询失败', icon: 'none' });

    } finally {
      // 5. 确保 Loading 关闭
      wx.hideLoading();
      this.setData({ isTestingWeather: false });
    }
  },

  // --- 关闭悬浮卡片 ---
  closeTestResult() {
    this.setData({
      weatherTestResult: null
    });
  },

  // --- 页面跳转 ---
  startRiskDetection() { wx.navigateTo({ url: '/pages/risk-input/risk-input' }); },
  goHistory() { wx.navigateTo({ url: '/pages/history/history' }); },
  goSettings() { wx.navigateTo({ url: '/pages/settings/settings' }); },
  goHelp() { wx.navigateTo({ url: '/pages/help/help' }); },

  logout() {
    if (CommonUtils && typeof CommonUtils.logout === 'function') {
        CommonUtils.logout();
    } else {
        wx.showToast({ title: '退出功能未配置', icon: 'none' });
    }
  },

  onMapRegionChange(e) {},
  onMapTap(e) {},

  // 工具：获取图标
  getWeatherIcon(weather) {
    if (!weather) return '☀️';
    if (WEATHER_ICONS && WEATHER_ICONS[weather]) return WEATHER_ICONS[weather];
    const map = { '阴': '☁️', '雨': '🌧️', '雪': '❄️', '雾': '🌫️' };
    for (let k in map) if (weather.includes(k)) return map[k];
    return '☀️';
  }
});