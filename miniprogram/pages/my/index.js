// pages/my/index.js
Page({
  data: {
    // 统计数据
    statistics: {
      totalCount: 0,
      completedCount: 0,
      completionRate: 0,
      completionRateNum: 0,
      completionRateDisplay: '0%',
    },
    // 最近记录
    recentRecords: [],
    loading: true,
  },

  onLoad() {
    this.loadStatistics();
    this.loadRecentRecords();
  },

  loadStatistics() {
    wx.cloud
      .callFunction({
        name: 'dutyRecord',
        data: {
          type: 'getStatistics',
        },
      })
      .then((resp) => {
        const result = resp.result || {};
        const stats = result.data || {};
        // stats 可能是单个统计对象或数组
        const stat = Array.isArray(stats) ? (stats[0] || {}) : stats;
        const rate = stat.completionRate || '0%';
        const rateNum = parseInt(rate) || 0;
        this.setData({
          statistics: {
            totalCount: stat.total || 0,
            completedCount: stat.completed || 0,
            completionRate: parseFloat(rate) / 100 || 0,
            completionRateNum: rateNum,
            completionRateDisplay: rate,
          },
        });
      })
      .catch((e) => {
        console.error(e);
      });
  },

  loadRecentRecords() {
    wx.showLoading({ title: '加载中...' });
    wx.cloud
      .callFunction({
        name: 'dutyRecord',
        data: {
          type: 'getMyRecords',
        },
      })
      .then((resp) => {
        const result = resp.result || {};
        const records = result.data || [];
        this.setData({ recentRecords: records, loading: false });
        wx.hideLoading();
      })
      .catch((e) => {
        console.error(e);
        this.setData({ loading: false });
        wx.hideLoading();
        wx.showToast({ title: '获取数据失败', icon: 'none' });
      });
  },

  goToHistory() {
    wx.navigateTo({
      url: '/pages/history/index',
    });
  },

  onSettingsTap() {
    wx.showToast({ title: '功能开发中', icon: 'none' });
  },
});