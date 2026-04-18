// pages/risk-result/risk-result.js
Page({
  data: {
    prediction: null,
    inputSnapshot: null,
    riskClass: '',
    riskIcon: '',
    riskColor: '',
    suggestions: [],
    loading: true
  },

  onLoad(options) {
    if (options.data) {
      try {
        const pageData = JSON.parse(decodeURIComponent(options.data));
        console.log("📊 结果页接收数据:", pageData);

        const pred = pageData.predictedData;
        const inputs = pageData.collectedData;

        // === 🛠️ 【修复点】在这里提前把数字格式化为字符串 ===
        // WXML 不支持 .toFixed，所以我们在 JS 里处理好
        if (pred) {
          // 1. 处理置信度
          pred.confidenceStr = (pred.confidence * 100).toFixed(1);

          // 2. 处理概率详情
          if (pred.probs) {
            pred.probs.severeStr = (pred.probs.severe * 100).toFixed(1);
            pred.probs.minorStr = (pred.probs.minor * 100).toFixed(1);
            pred.probs.noInjuryStr = (pred.probs.no_injury * 100).toFixed(1);
          }
        }
        // ================================================

        const style = this.getRiskStyle(pred.riskLevel);
        const suggestions = this.generateSuggestions(inputs.formData);

        this.setData({
          prediction: pred, // 现在的 pred 里包含了 xxxStr 字段
          inputSnapshot: inputs,
          riskClass: style.className,
          riskIcon: style.icon,
          riskColor: style.color,
          suggestions: suggestions,
          loading: false
        });

      } catch (e) {
        console.error("解析失败:", e);
        wx.showToast({ title: '数据加载错误', icon: 'none' });
      }
    }
  },

  getRiskStyle(level) {
    switch (parseInt(level)) {
      case 0: return { className: 'risk-low', icon: '✅', color: '#07c160' };
      case 1: return { className: 'risk-medium', icon: '⚠️', color: '#ffba00' };
      case 2: return { className: 'risk-high', icon: '🚨', color: '#fa5151' };
      default: return { className: 'risk-unknown', icon: '❓', color: '#999' };
    }
  },

  generateSuggestions(formData) {
    const list = [];
    if (formData.restraint === 1) list.push({ icon: '🔒', text: '检测到未系安全带，请立即系好！' });
    if (formData.alcohol === 1) list.push({ icon: '🍺', text: '涉及酒精，严禁驾驶！请找代驾。' });
    if (formData.speedrel === 1) list.push({ icon: '🚀', text: '车速过快，请减速慢行。' });
    if (formData.hour === 1) list.push({ icon: '🌙', text: '深夜视线不佳，请提高警惕。' });
    if (formData.weather === 3) list.push({ icon: '🌧️', text: '雨雪天气路滑，注意加大车距。' });
    if (list.length === 0) list.push({ icon: '👍', text: '您的驾驶习惯良好，请继续保持。' });
    return list;
  },

  goHome() {
    wx.reLaunch({ url: '/pages/risk-input/risk-input' });
  },

  rePredict() {
    wx.navigateBack();
  },

  onShareAppMessage() {
    return {
      title: `我的驾驶风险等级：${this.data.prediction.riskName}`,
      path: '/pages/risk-input/risk-input'
    };
  }
});