// 时间格式化工具
// 统一处理时间显示格式，解决iOS与Android显示差异

/**
 * 格式化时间为 YYYY-MM-DD HH:mm 格式
 * @param {Date|number|string} time - 时间对象、时间戳或时间字符串
 * @returns {Object} 格式化后的时间对象
 */
function formatTime(time) {
  let date;
  
  // 处理不同类型的时间输入
  if (typeof time === 'number') {
    // 时间戳
    date = new Date(time);
  } else if (typeof time === 'string') {
    // 时间字符串
    date = new Date(time);
  } else if (time instanceof Date) {
    // Date对象
    date = time;
  } else {
    // 默认当前时间
    date = new Date();
  }
  
  // 检查时间是否有效
  if (isNaN(date.getTime())) {
    console.warn('无效的时间格式:', time);
    date = new Date(); // 使用当前时间作为fallback
  }
  
  // 格式化为 YYYY-MM-DD HH:mm
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  
  return {
    // 完整时间格式
    full: `${year}-${month}-${day} ${hours}:${minutes}`,
    // 日期部分
    date: `${year}-${month}-${day}`,
    // 时间部分
    time: `${hours}:${minutes}`,
    // 中文格式
    chinese: `${year}年${month}月${day}日 ${hours}:${minutes}`,
    // 时间戳
    timestamp: date.getTime(),
    // 原始Date对象
    dateObject: date
  };
}

/**
 * 获取当前时间戳
 * @returns {number} 当前时间戳
 */
function getCurrentTimestamp() {
  return Date.now();
}

/**
 * 格式化当前时间
 * @returns {Object} 当前时间的格式化对象
 */
function getCurrentTimeFormatted() {
  return formatTime(new Date());
}

/**
 * 比较两个时间的先后顺序
 * @param {Date|number|string} time1 - 第一个时间
 * @param {Date|number|string} time2 - 第二个时间
 * @returns {number} -1: time1 < time2, 0: time1 = time2, 1: time1 > time2
 */
function compareTime(time1, time2) {
  const date1 = new Date(time1);
  const date2 = new Date(time2);
  
  if (isNaN(date1.getTime()) || isNaN(date2.getTime())) {
    console.warn('比较时间时发现无效格式:', { time1, time2 });
    return 0;
  }
  
  if (date1 < date2) return -1;
  if (date1 > date2) return 1;
  return 0;
}

/**
 * 按时间排序数组（降序，最新的在前）
 * @param {Array} items - 包含时间字段的对象数组
 * @param {string} timeField - 时间字段名，默认为'timestamp'
 * @returns {Array} 排序后的数组
 */
function sortByTimeDesc(items, timeField = 'timestamp') {
  return items.sort((a, b) => {
    const timeA = a[timeField] || a.id || 0; // 使用timestamp或id作为排序依据
    const timeB = b[timeField] || b.id || 0;
    return compareTime(timeB, timeA); // 降序排列
  });
}

/**
 * 验证时间格式是否正确
 * @param {any} time - 要验证的时间
 * @returns {boolean} 是否为有效时间
 */
function isValidTime(time) {
  const date = new Date(time);
  return !isNaN(date.getTime());
}

module.exports = {
  formatTime,
  getCurrentTimestamp,
  getCurrentTimeFormatted,
  compareTime,
  sortByTimeDesc,
  isValidTime
};
