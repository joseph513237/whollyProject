// pages/risk-input/risk-input.js
const app = getApp();
// ⚠️ 请确保地址正确 (模拟器 127.0.0.1, 真机用局域网IP)

//const API_URL = 'http://127.0.0.1:5001/predict';
const API_URL = 'http://192.168.50.33:5001/predict';
Page({
  data: {
    // --- 选项索引 ---
    indices: {
      age: 0, body_typ: 0, mod_year: 1, man_coll: 0, vspd_lim: 1,
      vnum_lan: 0, lgt_cond: 0, weather: 0, hour: 1, month: 0
    },
    isWorkday: true,

    // --- 数据字典 (严格对应文档) ---
    // 1=Young, 2=Middle, 3=Old
    ageOptions: [{ label: '青年 (<25岁)', value: 1 }, { label: '中年 (25-60岁)', value: 2 }, { label: '老年 (>60岁)', value: 3 }],
    // 1=Auto, 2=Utility, 3=Truck
    vehicleOptions: [{ label: '小轿车', value: 1 }, { label: 'SUV/客车/摩托', value: 2 }, { label: '货车/卡车', value: 3 }],
    // 1=<3, 2=3-8, 3=8-13, 4=>13
    vehicleAgeOptions: [{ label: '准新车 (<3年)', value: 1 }, { label: '次新车 (3-8年)', value: 2 }, { label: '旧车 (8-13年)', value: 3 }, { label: '老龄车 (>13年)', value: 4 }],
    // 1=Non, 2=Angle, 3=Side, 4=Other
    collOptions: [{ label: '单车事故/非碰撞', value: 1 }, { label: '角度碰撞', value: 2 }, { label: '侧面刮擦', value: 3 }, { label: '其他/追尾', value: 4 }],
    // 1=<=30, 2=30-60, 3=>60
    speedLimitOptions: [{ label: '低速路 (≤30mph)', value: 1 }, { label: '中速路 (30-60mph)', value: 2 }, { label: '高速路 (>60mph)', value: 3 }],
    // 1=<=2, 2=3, 3=>3
    laneOptions: [{ label: '双车道及以下', value: 1 }, { label: '三车道', value: 2 }, { label: '四车道及以上', value: 3 }],
    // 1=Day, 2=Dawn/Dusk, 3=Dark
    lightOptions: [{ label: '白天', value: 1 }, { label: '黎明/黄昏', value: 2 }, { label: '夜间/黑暗', value: 3 }],
    // 1=Clear, 2=Cloudy, 3=Rain/Snow
    weatherOptions: [{ label: '晴朗', value: 1 }, { label: '多云/阴', value: 2 }, { label: '雨/雪/雾', value: 3 }],
    // 1=Bedawn, 2=Morn, 3=Aft, 4=Eve
    hourOptions: [{ label: '深夜 (22:00-04:00)', value: 1 }, { label: '上午 (05:00-11:00)', value: 2 }, { label: '下午 (12:00-17:00)', value: 3 }, { label: '晚上 (18:00-21:00)', value: 4 }],
    // 1=Spring, 2=Summer, 3=Autumn, 4=Winter
    seasonOptions: [{ label: '春季 (3-5月)', value: 1 }, { label: '夏季 (6-8月)', value: 2 }, { label: '秋季 (9-11月)', value: 3 }, { label: '冬季 (12-2月)', value: 4 }],

    // --- 核心数据 (默认值) ---
    formData: {
      gender: 1, age: 1, alcohol: 2, // 2=No
      body_typ: 1, mod_year: 2,
      restraint: 0, // 0=No Misuse
      rollover: 2, // 2=No
      speedrel: 2, // 2=No
      man_coll: 1, urbanicity: 1,
      int_hwy: 0, // 0=Not Hwy
      vspd_lim: 2, vnum_lan: 1,
      vtrafcon: 2, // 2=No
      wrk_zone: 0, // 0=No
      lgt_cond: 1, weather: 1, hour: 2, month: 1,
      day_week: 2 // 2=Monday
    }
  },

  onLoad() {
    this.autoFillTime();
  },

  autoFillTime() {
    const now = new Date();
    const h = now.getHours();
    let hVal = 2, hIdx = 1;

    // 映射当前时间到 1-4
    if (h >= 22 || h <= 4) { hVal = 1; hIdx = 0; }
    else if (h >= 5 && h <= 11) { hVal = 2; hIdx = 1; }
    else if (h >= 12 && h <= 17) { hVal = 3; hIdx = 2; }
    else { hVal = 4; hIdx = 3; }

    const isWeekend = (now.getDay() === 0 || now.getDay() === 6);
    const m = now.getMonth() + 1;
    let sVal = 1, sIdx = 0;
    if (m >= 3 && m <= 5) { sVal = 1; sIdx = 0; }
    else if (m >= 6 && m <= 8) { sVal = 2; sIdx = 1; }
    else if (m >= 9 && m <= 11) { sVal = 3; sIdx = 2; }
    else { sVal = 4; sIdx = 3; }

    // 初始化时也执行一次逻辑联动
    const lVal = (hVal === 1 || hVal === 4) ? 3 : 1; // 深夜默认黑
    const lIdx = (hVal === 1 || hVal === 4) ? 2 : 0;

    this.setData({
      'indices.hour': hIdx,
      'indices.month': sIdx,
      'indices.lgt_cond': lIdx,
      isWorkday: !isWeekend,
      'formData.hour': hVal,
      'formData.month': sVal,
      'formData.lgt_cond': lVal,
      'formData.day_week': isWeekend ? 1 : 2 // 1=Sun, 2=Mon
    });
  },

  // --- Picker 变更 ---
  onPickerChange(e) {
    const key = e.currentTarget.dataset.key;
    const idx = parseInt(e.detail.value);

    let optionsName = key + 'Options';
    if (key === 'body_typ') optionsName = 'vehicleOptions';
    if (key === 'mod_year') optionsName = 'vehicleAgeOptions';
    if (key === 'man_coll') optionsName = 'collOptions';
    if (key === 'vspd_lim') optionsName = 'speedLimitOptions';
    if (key === 'vnum_lan') optionsName = 'laneOptions';
    if (key === 'lgt_cond') optionsName = 'lightOptions';
    if (key === 'month') optionsName = 'seasonOptions';

    const val = this.data[optionsName][idx].value;

    this.setData({
      [`indices.${key}`]: idx,
      [`formData.${key}`]: val
    });

    // === 🚨 逻辑自洽性联动 (Fix Logic) ===

    // 1. 时间 -> 光照联动
    if (key === 'hour') {
      let lVal = 1, lIdx = 0;
      // 深夜(1) 或 晚上(4) -> 必定黑暗(3)
      if (val === 1 || val === 4) {
        lVal = 3; lIdx = 2;
      }
      // 上午(2) 或 下午(3) -> 默认白天(1)
      else {
        lVal = 1; lIdx = 0;
      }
      this.setData({
        'indices.lgt_cond': lIdx,
        'formData.lgt_cond': lVal
      });
    }

    // 2. 天气 -> 光照联动 (微调)
    if (key === 'weather') {
      // 如果选了雨雪(3)，且当前是白天，可能光线变差(黎明黄昏 2)
      if (val === 3 && this.data.formData.hour !== 1 && this.data.formData.hour !== 4) {
        this.setData({
          'indices.lgt_cond': 1, // 黎明/黄昏
          'formData.lgt_cond': 2
        });
      }
    }
  },

  // --- 开关变更 ---
  onSwitchChange(e) {
    const key = e.currentTarget.dataset.key;
    const isChecked = e.detail.value;
    let val;

    if (key === 'wrk_zone') val = isChecked ? 1 : 0;
    else val = isChecked ? 1 : 2; // 默认 1=Yes, 2=No

    this.setData({ [`formData.${key}`]: val });

    // === 🚨 逻辑自洽性联动 ===
    // 高速 -> 限速联动
    if (key === 'int_hwy' && isChecked) {
      // 如果是高速(1)，强制限速为 >60mph (3)
      this.setData({
        'indices.vspd_lim': 2, // 对应 >60mph 的索引
        'formData.vspd_lim': 3
      });
    }
  },

  updateData(e) {
    const key = e.currentTarget.dataset.key;
    const val = parseInt(e.currentTarget.dataset.val);
    this.setData({ [`formData.${key}`]: val });
  },

  onSeatbeltChange(e) {
    this.setData({ 'formData.restraint': e.detail.value ? 0 : 1 });
  },

  onWorkdayChange(e) {
    const isWork = e.detail.value;
    this.setData({
      isWorkday: isWork,
      'formData.day_week': isWork ? 2 : 1 // 2=Mon, 1=Sun
    });
  },

  // --- 提交 ---
  submitPredict() {
    wx.showLoading({ title: 'AI 评估中...', mask: true });

    // 发送前最后检查
    const d = this.data.formData;
    console.log(`📤 逻辑检查: 时间=${d.hour}, 光照=${d.lgt_cond}, 高速=${d.int_hwy}, 限速=${d.vspd_lim}`);

    wx.request({
      url: API_URL,
      method: 'POST',
      data: d,
      header: { 'content-type': 'application/json' },
      success: (res) => {
        wx.hideLoading();
        if (res.statusCode === 200 && res.data.code === 200) {
          const result = res.data.data;
          const navData = {
            predictedData: {
              riskLevel: result.risk_level,
              riskName: result.risk_name,
              confidence: result.confidence,
              probs: result.probs,
              fullTime: new Date().toLocaleString()
            },
            collectedData: {
              formData: this.data.formData,
              autoData: {
                weather: this.data.weatherOptions[this.data.indices.weather].label,
                daylight: this.data.formData.lgt_cond === 1
              }
            }
          };
          wx.navigateTo({
            url: `/pages/risk-result/risk-result?data=${encodeURIComponent(JSON.stringify(navData))}`
          });
        } else {
          wx.showToast({ title: '服务异常', icon: 'none' });
        }
      },
      fail: (err) => {
        wx.hideLoading();
        wx.showModal({ title: '连接失败', content: '请检查后端服务', showCancel: false });
      }
    });
  }
});