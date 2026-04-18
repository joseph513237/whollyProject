// 历史记录页面逻辑
const CommonUtils = require('../../utils/common.js');
const { RISK_LEVELS, RISK_LEVEL_TEXTS, RISK_LEVEL_ICONS } = require('../../utils/constants');
const { sortByTimeDesc, formatTime } = require('../../utils/timeUtils');

Page({
  data: {
    // 搜索条件
    selectedDate: '',
    selectedRiskIndex: 0,
    selectedRiskClass: '',
    selectedRiskIcon: '⚠️',
    riskLevelOptions: ['全部', RISK_LEVEL_TEXTS[RISK_LEVELS.LOW], RISK_LEVEL_TEXTS[RISK_LEVELS.MEDIUM], RISK_LEVEL_TEXTS[RISK_LEVELS.HIGH]],
    riskLevelIcons: ['⚠️', RISK_LEVEL_ICONS[RISK_LEVELS.LOW], RISK_LEVEL_ICONS[RISK_LEVELS.MEDIUM], RISK_LEVEL_ICONS[RISK_LEVELS.HIGH]],
    
    // 记录列表
    allRecords: [],
    filteredRecords: []
  },

  onLoad() {
    this.loadHistoryRecords();
  },

  onShow() {
    this.loadHistoryRecords();
  },

  // 加载历史记录
  loadHistoryRecords() {
    // 从本地存储获取真实数据
    try {
      const records = wx.getStorageSync('history') || [];
      console.log('加载历史记录:', records.length, '条');
      
      // 按时间排序（最新的在前）
      const sortedRecords = sortByTimeDesc(records, 'timestamp');
      
      // 格式化时间显示
      const formattedRecords = sortedRecords.map(record => {
        const timeFormatted = formatTime(record.timestamp || record.id);
        return {
          ...record,
          displayTime: timeFormatted.time,
          displayDate: timeFormatted.date,
          displayFullTime: timeFormatted.full
        };
      });
      
      this.setData({
        allRecords: formattedRecords,
        filteredRecords: formattedRecords
      });
      
      console.log('历史记录加载完成，已按时间排序');
    } catch (error) {
      console.error('加载历史记录失败:', error);
      this.setData({
        allRecords: [],
        filteredRecords: []
      });
    }
  },

  // 查看记录详情
  viewRecord(e) {
    // 点击记录项，暂时不执行任何操作
    // 可以在这里添加其他功能，如展开详情等
  },

  // 删除记录
  async deleteRecord(e) {
    const id = e.currentTarget.dataset.id;
    
    const confirmed = await CommonUtils.showConfirm('确认删除', '确定要删除这条记录吗？删除后无法恢复。');
    if (confirmed) {
      this.deleteRecordById(id);
    }
  },

  // 删除记录
  deleteRecordById(id) {
    const { allRecords, filteredRecords } = this.data;
    
    // 通过id删除记录
    const newAllRecords = allRecords.filter(record => record.id != id);
    const newFilteredRecords = filteredRecords.filter(record => record.id != id);
    
    this.setData({
      allRecords: newAllRecords,
      filteredRecords: newFilteredRecords
    });

    // 删除后重新存库并刷新
    try {
      wx.setStorageSync('history', newAllRecords);
      console.log('记录删除成功，ID:', id);
      
      // 显示删除成功提示
      wx.showToast({
        title: '删除成功',
        icon: 'success',
        duration: 1500
      });
    } catch (error) {
      console.error('保存历史记录失败:', error);
      wx.showToast({
        title: '删除失败',
        icon: 'error',
        duration: 1500
      });
    }
  },

  // 开始检测
  startDetection() {
    wx.navigateTo({
      url: '/pages/risk-input/risk-input'
    });
  },

  // 返回首页
  goBack() {
    wx.reLaunch({
      url: '/pages/index/index'
    });
  },

  // 日期选择器变化
  onDateChange(e) {
    const selectedDate = e.detail.value;
    
    this.setData({
      selectedDate: selectedDate
    });
  },

  // 风险等级选择器变化
  onRiskLevelChange(e) {
    const selectedIndex = e.detail.value;
    const riskClasses = ['', 'risk-low', 'risk-medium', 'risk-high'];
    const riskIcons = ['⚠️', '✅', '⚠️', '🚨'];
    
    this.setData({
      selectedRiskIndex: selectedIndex,
      selectedRiskClass: riskClasses[selectedIndex],
      selectedRiskIcon: riskIcons[selectedIndex]
    });
  },

  // 执行搜索
  performSearch() {
    this.filterRecords();
  },

  // 重置历史记录
  resetRecords() {
    CommonUtils.showConfirm('重置历史记录', '确定要重置历史记录吗？这将清空所有记录并重新生成。', '确定重置', '取消').then((confirmed) => {
      if (confirmed) {
        CommonUtils.showLoading('正在重置...');
        
        // 清空所有记录，不再生成假数据
        const emptyRecords = [];
        
        this.setData({
          allRecords: emptyRecords,
          filteredRecords: emptyRecords,
          selectedDate: '',
          selectedRiskIndex: 0,
          selectedRiskClass: '',
          selectedRiskIcon: '⚠️'
        });
        
        // 保存空记录到本地存储
        try {
          wx.setStorageSync('history', emptyRecords);
        } catch (error) {
          console.error('保存历史记录失败:', error);
        }
        
        CommonUtils.hideLoading();
        CommonUtils.showSuccess('历史记录已清空');
      }
    });
  },

  // 筛选记录
  filterRecords() {
    const { allRecords, selectedDate, selectedRiskIndex, riskLevelOptions } = this.data;
    let filtered = [...allRecords];

    // 按日期筛选
    if (selectedDate) {
      filtered = filtered.filter(record => {
        const recordDate = record.date;
        return recordDate === selectedDate;
      });
    }

    // 按风险等级筛选
    if (selectedRiskIndex > 0) {
      const riskLevel = riskLevelOptions[selectedRiskIndex];
      filtered = filtered.filter(record => {
        return record.riskText === riskLevel;
      });
    }

    this.setData({
      filteredRecords: filtered
    });
    
    CommonUtils.showSuccess(`找到 ${filtered.length} 条记录`);
  },

  // 格式化日期
  formatDate(dateString) {
    const date = new Date(dateString);
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${month}-${day}`;
  }
});
