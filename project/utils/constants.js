// 常量定义文件 - 统一管理应用中的常量

/**
 * 风险等级相关常量
 */
const RISK_LEVELS = {
  LOW: 'low',
  MEDIUM: 'medium', 
  HIGH: 'high'
};

const RISK_LEVEL_TEXTS = {
  [RISK_LEVELS.LOW]: '低风险',
  [RISK_LEVELS.MEDIUM]: '中风险',
  [RISK_LEVELS.HIGH]: '高风险'
};

const RISK_LEVEL_ICONS = {
  [RISK_LEVELS.LOW]: '✅',
  [RISK_LEVELS.MEDIUM]: '⚠️',
  [RISK_LEVELS.HIGH]: '🚨'
};

/**
 * 默认位置坐标（北京）
 */
const DEFAULT_LOCATION = {
  latitude: 39.9042,
  longitude: 116.4074
};

/**
 * 天气相关常量
 */
const WEATHER_TYPES = {
  SUNNY: '晴朗',
  CLOUDY: '多云',
  RAINY: '小雨',
  HEAVY_RAIN: '大雨',
  FOGGY: '雾'
};

const WEATHER_ICONS = {
  [WEATHER_TYPES.SUNNY]: '☀️',
  [WEATHER_TYPES.CLOUDY]: '⛅',
  [WEATHER_TYPES.RAINY]: '🌧️',
  [WEATHER_TYPES.HEAVY_RAIN]: '🌧️',
  [WEATHER_TYPES.FOGGY]: '🌫️',
  // 扩展的天气图标映射
  '晴朗': '☀️',
  '多云': '⛅',
  '阴天': '☁️',
  '小雨': '🌦️',
  '中雨': '🌧️',
  '大雨': '⛈️',
  '暴雨': '🌊',
  '雾': '🌫️',
  '霾': '😷',
  '雪': '❄️',
  '雨夹雪': '🌨️'
};

/**
 * 天气文本标准化映射（用于统一不同API返回的天气文本格式）
 */
const WEATHER_TEXT_MAP = {
  '晴': '晴朗',
  '晴间多云': '多云',
  '多云': '多云',
  '阴': '阴天',
  '小雨': '小雨',
  '中雨': '中雨',
  '大雨': '大雨',
  '暴雨': '暴雨',
  '大暴雨': '暴雨',
  '雾': '雾',
  '霾': '霾',
  '雪': '雪',
  '小雪': '雪',
  '中雪': '雪',
  '大雪': '雪',
  '雨夹雪': '雨夹雪'
};

/**
 * 道路状态常量
 */
const ROAD_STATUS = {
  SAFE: 'safe',
  WARNING: 'warning',
  DANGER: 'danger'
};

const ROAD_STATUS_CONFIG = {
  [ROAD_STATUS.SAFE]: { class: 'road-status-safe', icon: '✅', text: '安全' },
  [ROAD_STATUS.WARNING]: { class: 'road-status-warning', icon: '⚠️', text: '注意' },
  [ROAD_STATUS.DANGER]: { class: 'road-status-danger', icon: '🚨', text: '危险' }
};

/**
 * 事故严重程度常量
 */
const SEVERITY_LEVELS = {
  MINOR: '轻微',
  MODERATE: '轻伤', 
  SEVERE: '重伤'
};

const SEVERITY_ICONS = {
  [SEVERITY_LEVELS.MINOR]: '🩹',
  [SEVERITY_LEVELS.MODERATE]: '🩺',
  [SEVERITY_LEVELS.SEVERE]: '🚑'
};

module.exports = {
  RISK_LEVELS,
  RISK_LEVEL_TEXTS,
  RISK_LEVEL_ICONS,
  DEFAULT_LOCATION,
  WEATHER_TYPES,
  WEATHER_ICONS,
  WEATHER_TEXT_MAP,
  ROAD_STATUS,
  ROAD_STATUS_CONFIG,
  SEVERITY_LEVELS,
  SEVERITY_ICONS
};
