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
        const stats = resp.result?.data || {};
        const rate = stats.completionRate || 0;
        const rateNum = Math.round(rate * 100);
        this.setData({
          statistics: {
            totalCount: stats.totalCount || 0,
            completedCount: stats.completedCount || 0,
            completionRate: rate,
            completionRateNum: rateNum,
            completionRateDisplay: rateNum + '%',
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
          pageSize: 5,
        },
      })
      .then((resp) => {
        const records = resp.result?.data || [];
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