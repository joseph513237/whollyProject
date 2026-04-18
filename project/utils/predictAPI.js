// utils/predictAPI.js

// ============================================================
// 1. 接口地址配置
// ============================================================
// 如果是【微信开发者工具模拟器】，使用 127.0.0.1
// 如果是【真机预览】，请修改为你的电脑局域网 IP (例如 http://192.168.1.5:5001)

//const API_BASE_URL = 'http://127.0.0.1:5001';
const API_BASE_URL = 'http://192.168.50.33:5001';

/**
 * 执行风险预测 (纯净版)
 * 职责：只负责发送数据和接收结果，不修改数据内容
 * * @param {Object} formData - 已经在 risk-input.js 中格式化好的完美数据
 * @returns {Promise} 返回后端计算结果
 */
const performRiskPrediction = (formData) => {
  return new Promise((resolve, reject) => {

    // 1. 简单检查（防止空数据发送）
    if (!formData) {
      reject(new Error('请求数据为空'));
      return;
    }

    console.log('🚀 [API] 正在请求后端:', `${API_BASE_URL}/predict`);
    console.log('📦 [API] 发送载荷:', formData);

    // 2. 发起网络请求
    wx.request({
      url: `${API_BASE_URL}/predict`,
      method: 'POST',
      data: formData, // 直接发送，不做任何转换
      header: {
        'content-type': 'application/json'
      },
      timeout: 10000, // 10秒超时

      success(res) {
        // 3. 处理 HTTP 响应
        if (res.statusCode === 200) {
          // 4. 处理业务逻辑响应
          if (res.data.code === 200) {
            const result = res.data.data;
            console.log('✅ [API] 预测成功:', result);

            // 成功：返回标准化结果
            resolve({
              success: true,
              // 核心数据
              riskLevel: result.risk_level, // 0, 1, 2
              riskName: result.risk_name,   // "重伤/死亡"
              confidence: result.confidence, // 0.85
              probs: result.probs,          // {no_injury:..., severe:...}

              // 辅助展示数据
              description: `预测置信度 ${(result.confidence * 100).toFixed(1)}%`,
              fullTime: new Date().toLocaleString()
            });
          } else {
            // 业务错误 (如字段缺失)
            console.error('❌ [API] 业务错误:', res.data.msg);
            reject(new Error(res.data.msg || '后端服务异常'));
          }
        } else {
          // HTTP 错误 (如 404, 500)
          console.error('❌ [API] HTTP错误:', res.statusCode);
          reject(new Error(`服务器连接失败 (HTTP ${res.statusCode})`));
        }
      },

      fail(err) {
        // 网络错误 (如断网、连接被拒)
        console.error('❌ [API] 网络请求失败:', err);
        let errorMsg = '网络连接失败';

        if (err.errMsg.includes('connect')) {
          errorMsg = '无法连接到服务器，请检查：\n1. Python后端是否启动\n2. IP地址是否正确\n3. 是否勾选"不校验合法域名"';
        } else if (err.errMsg.includes('timeout')) {
          errorMsg = '请求超时，服务器响应太慢';
        }

        reject(new Error(errorMsg));
      }
    });
  });
};

module.exports = {
  performRiskPrediction
};