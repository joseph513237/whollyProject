// 数据收集工具 - 封装风险输入数据收集和自动获取逻辑

const { getWeatherApiConfig, getBaiduMapApiConfig } = require('../config/api');
const { safeRequest, checkLocationPermission, getMockLocation } = require('./errorHandler');
const { WEATHER_TEXT_MAP } = require('./constants');

/**
 * 收集风险输入数据
 * @param {Object} formData - 表单数据
 * @param {Object} autoData - 自动获取的数据
 * @returns {Object} 完整的数据对象
 */
function collectRiskInputData(formData, autoData) {
  return {
    // 车辆信息
    vehicle: {
      vehicleType: formData.vehicleType || '', // 车辆类型
      seatbeltUsed: formData.vehicleSeatbelt !== undefined ? formData.vehicleSeatbelt : true, // 是否使用安全带
      rollover: formData.rollover !== undefined ? formData.rollover : false, // 是否侧翻
      overspeed: formData.overspeed !== undefined ? formData.overspeed : false // 是否超速
    },
    // 人员信息
    person: {
      gender: formData.gender || '', // 性别
      age: formData.age || 0, // 年龄
      seatbeltUsed: formData.personSeatbelt !== undefined ? formData.personSeatbelt : true, // 人员安全带使用
      alcoholInvolved: formData.alcohol !== undefined ? formData.alcohol : false // 是否涉及酒精
    },
    // 道路情况
    road: {
      isHighway: autoData.isHighway !== undefined ? autoData.isHighway : false, // 是否高速（自动判断）
      roadShape: autoData.roadShape || '直线', // 道路线形（自动推断或用户编辑）
      roadType: autoData.roadType || '城市道路', // 道路类型（自动分类）
      roadName: autoData.roadName || '未知道路' // 道路名称（自动获取）
    },
    // 环境信息
    environment: {
      daylight: autoData.daylight !== undefined ? autoData.daylight : true, // 光照条件（白天/夜间）
      workingDay: autoData.workingDay !== undefined ? autoData.workingDay : true, // 是否工作日
      weather: autoData.weather || '晴朗' // 天气情况（API获取或用户编辑）
    }
  };
}

/**
 * 自动获取环境数据（时间、工作日等）
 * @returns {Object} 环境数据
 */
function getAutoEnvironmentData() {
  const now = new Date();
  const hour = now.getHours();
  const dayOfWeek = now.getDay();
  
  return {
    // 根据时间判断光照条件（6-18点为白天）
    daylight: hour >= 6 && hour < 18,
    
    // 根据日期判断是否工作日（周六、周日为非工作日）
    workingDay: dayOfWeek >= 1 && dayOfWeek <= 5,
    
    // 默认天气（实际应用中从天气API获取）
    weather: '晴朗'
  };
}


/**
 * 获取天气信息（使用和风天气API）
 * 参考官方文档：https://dev.qweather.com/docs/api/weather/weather-now/
 * @param {number} latitude - 纬度
 * @param {number} longitude - 经度（注意：和风天气要求经度在前，纬度在后）
 * @returns {Promise<String>} 天气情况
 */
function getWeatherInfo(latitude, longitude) {
  return new Promise((resolve) => {
    const config = getWeatherApiConfig();
    
    // 检查API密钥是否有效
    if (!config.key || config.key === 'YOUR_QWEATHER_KEY') {
      console.warn('和风天气API密钥未配置或无效，使用默认天气');
      resolve('晴朗');
      return;
    }
    
    // 检查位置参数
    if (!latitude || !longitude) {
      console.warn('位置参数无效，使用默认天气');
      resolve('晴朗');
      return;
    }
    
    // 和风天气API要求：location参数格式为"经度,纬度"（注意顺序）
    const location = `${longitude},${latitude}`;
    const url = `${config.url}?location=${location}&key=${config.key}`;
    
    console.log('开始获取天气信息（和风天气），位置:', location);
    console.log('请求URL:', url.replace(config.key, '***'));
    
    safeRequest({
      url: url,
      method: 'GET',
      operation: '获取天气信息'
    })
    .then((res) => {
      console.log('和风天气API响应:', res.data);
      
      // 检查HTTP状态码（403等错误）
      if (res.statusCode === 403 || (res.data && res.data.error)) {
        const errorInfo = res.data && res.data.error ? res.data.error : {};
        const errorType = errorInfo.type || '';
        const errorDetail = errorInfo.detail || errorInfo.title || '请求被拒绝';
        
        console.error('❌ 和风天气API 403错误:', {
          status: errorInfo.status,
          type: errorType,
          detail: errorDetail,
          fullError: errorInfo
        });
        
        // 判断是否为Host错误（免费订阅密钥使用了标准订阅Host，或反之）
        if (errorType.includes('error-host') || errorDetail.includes('HOST') || errorDetail.includes('subscription')) {
          console.warn('⚠️ 检测到Host错误，尝试切换到devapi.qweather.com（免费订阅）');
          
          // 尝试使用免费订阅的Host
          const freeApiUrl = `https://devapi.qweather.com/v7/weather/now?location=${location}&key=${config.key}`;
          console.log('尝试使用免费订阅Host:', freeApiUrl.replace(config.key, '***'));
          
          return safeRequest({
            url: freeApiUrl,
            method: 'GET',
            operation: '获取天气信息（免费订阅Host）'
          });
        } else {
          // 其他403错误
          wx.showModal({
            title: '天气API配置错误',
            content: `错误：${errorDetail}\n\n请检查：\n1. API密钥是否正确\n2. 是否已在微信小程序后台配置合法域名\n3. 密钥类型与Host是否匹配`,
            showCancel: false,
            confirmText: '我知道了'
          });
          resolve('晴朗');
          return Promise.reject('403错误');
        }
      }
      
      // 检查响应状态
      if (res.data && res.data.code === '200') {
        const now = res.data.now;
        if (now && now.text) {
          let weather = now.text.trim();
          
          // 使用统一的天气映射表标准化天气文本
          const originalWeather = weather;
          weather = WEATHER_TEXT_MAP[weather] || weather || '晴朗';
          
          if (originalWeather !== weather) {
            console.log('天气文本已标准化:', originalWeather, '→', weather);
          }
          
          console.log('✅ 最终解析结果 - 天气:', weather, 
                     '温度:', now.temp || '未获取',
                     '体感温度:', now.feelsLike || '未获取');
          
          resolve(weather);
        } else {
          console.warn('⚠️ API返回数据中缺少天气文本');
          resolve('晴朗');
        }
      } else {
        // 处理API错误
        const code = res.data ? res.data.code : 'unknown';
        const errorMsg = res.data ? (res.data.refer || res.data.code || '未知错误') : '未知错误';
        console.error('❌ 和风天气API返回错误:', code, errorMsg);
        
        // 根据错误码提供友好提示
        let toastMsg = '天气获取失败';
        if (code === '401') {
          toastMsg = 'API密钥无效，请检查配置';
        } else if (code === '403') {
          toastMsg = '服务被禁用，请检查API配置';
        }
        
        wx.showToast({
          title: toastMsg,
          icon: 'none',
          duration: 2000
        });
        
        resolve('晴朗');
      }
    })
    .catch((error) => {
      console.error('❌ 天气查询失败:', error);
      resolve('晴朗');
    });
  });
}

/**
 * 从百度地图获取道路信息（增强版）
 * @param {number} latitude - 纬度
 * @param {number} longitude - 经度
 * @returns {Promise<Object>} 道路信息
 */
function getRoadInfoFromBaiduMap(latitude, longitude) {
  return new Promise((resolve) => {
    const config = getBaiduMapApiConfig();
    
    // 使用安全的网络请求（safeRequest返回Promise，使用.then()和.catch()）
    safeRequest({
      url: config.url,
      data: {
        ak: config.ak,
        output: 'json',
        coordtype: 'gcj02ll',
        location: `${latitude},${longitude}`
      },
      operation: '获取道路信息'
    })
    .then((res) => {
      if (res.data && res.data.status === 0) {
        const result = res.data.result;
        const addressComponent = result.addressComponent;
        
        // 解析道路类型和线形
        const roadInfo = analyzeRoadInfo(result, addressComponent);
        
        console.log('获取道路信息成功:', roadInfo);
        resolve(roadInfo);
      } else {
        console.warn('百度地图API返回错误:', res.data);
        resolve({ isHighway: false, roadShape: '直线', roadType: '城市道路' });
      }
    })
    .catch((error) => {
      console.error('百度地图API调用失败:', error);
      resolve({ isHighway: false, roadShape: '直线', roadType: '城市道路' });
    });
  });
}

/**
 * 分析道路信息
 * @param {Object} result - 百度地图API返回结果
 * @param {Object} addressComponent - 地址组件
 * @returns {Object} 道路信息
 */
function analyzeRoadInfo(result, addressComponent) {
  let isHighway = false;
  let roadShape = '直线';
  let roadType = '城市道路';
  
  // 1. 检查是否为高速公路
  const roadName = addressComponent.road || '';
  const address = result.formatted_address || '';
  
  // 高速公路判断规则
  if (roadName.includes('高速') || roadName.includes('G') || roadName.includes('S')) {
    isHighway = true;
    roadType = '高速公路';
  } else if (address.includes('省道') || address.includes('国道')) {
    roadType = '干线道路';
  } else if (address.includes('县道') || address.includes('乡道')) {
    roadType = '乡村道路';
  } else if (roadName.includes('环线') || roadName.includes('环路')) {
    roadType = '环线道路';
  } else if (roadName.includes('快速路') || roadName.includes('高架')) {
    roadType = '快速道路';
  } else if (roadName.includes('主干道') || roadName.includes('大道')) {
    roadType = '主干道';
  } else {
    roadType = '城市道路';
  }
  
  // 2. 检查道路线形
  if (result.roads && result.roads.length > 0) {
    const road = result.roads[0];
    const roadNameLower = road.name.toLowerCase();
    
    if (roadNameLower.includes('弯') || roadNameLower.includes('曲') || 
        roadNameLower.includes('拐') || roadNameLower.includes('转')) {
      roadShape = '弯道';
    } else if (roadNameLower.includes('坡') || roadNameLower.includes('山') || 
               roadNameLower.includes('岭') || roadNameLower.includes('岗')) {
      roadShape = '坡道';
    } else if (roadNameLower.includes('桥') || roadNameLower.includes('隧')) {
      roadShape = '桥梁隧道';
    }
  }
  
  // 3. 基于地址信息进一步判断
  if (address.includes('山区') || address.includes('丘陵')) {
    if (roadShape === '直线') {
      roadShape = '坡道';
    }
  }
  
  // 4. 特殊道路类型判断
  if (roadName.includes('匝道') || roadName.includes('引道')) {
    roadType = '匝道';
    roadShape = '弯道';
  }
  
  return {
    isHighway,
    roadShape,
    roadType,
    roadName: roadName || '未知道路',
    address: address
  };
}

/**
 * 获取当前位置（增强版）
 * @returns {Promise<Object>} 位置信息
 */
function getCurrentLocationEnhanced() {
  return new Promise(async (resolve) => {
    try {
      // 检查定位权限
      const hasPermission = await checkLocationPermission();
      
      if (!hasPermission) {
        console.warn('定位权限被拒绝，使用模拟位置');
        const mockLocation = getMockLocation();
        wx.showToast({
          title: '使用模拟地址数据用于开发测试',
          icon: 'none',
          duration: 2000
        });
        resolve(mockLocation);
        return;
      }
      
      // 获取真实位置
      wx.getLocation({
        type: 'gcj02',
        success: (res) => {
          resolve({
            latitude: res.latitude,
            longitude: res.longitude,
            address: '当前位置',
            isMock: false
          });
        },
        fail: (error) => {
          console.error('定位失败:', error);
          const mockLocation = getMockLocation();
          wx.showToast({
            title: '定位失败，使用模拟地址',
            icon: 'none',
            duration: 2000
          });
          resolve(mockLocation);
        }
      });
    } catch (error) {
      console.error('获取位置失败:', error);
      const mockLocation = getMockLocation();
      resolve(mockLocation);
    }
  });
}


// 导出所有函数
module.exports = {
  collectRiskInputData,
  getAutoEnvironmentData,
  getWeatherInfo,
  getRoadInfoFromBaiduMap,
  getCurrentLocationEnhanced
};

