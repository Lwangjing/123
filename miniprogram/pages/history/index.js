// pages/history/index.js
Page({
  data: {
    filterType: 'week',
    customStartDate: '',
    customEndDate: '',
    searchKeyword: '',
    groupedSchedules: [],
    loading: false,
    showDetail: false,
    selectedRecord: null,
    hasMore: true,
    page: 1,
    pageSize: 20,
  },

  onLoad() {
    this.loadSchedules();
  },

  // 计算日期范围
  getDateRange(type) {
    const now = new Date();
    const end = this.formatDate(now);
    let start;

    if (type === 'week') {
      const d = new Date(now);
      d.setDate(d.getDate() - 7);
      start = this.formatDate(d);
    } else if (type === 'month') {
      const d = new Date(now);
      d.setMonth(d.getMonth() - 1);
      start = this.formatDate(d);
    } else {
      // custom - use customStartDate/customEndDate
      return {
        start: this.data.customStartDate,
        end: this.data.customEndDate,
      };
    }
    return { start, end };
  },

  formatDate(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  },

  loadSchedules() {
    const { filterType, searchKeyword, page, pageSize } = this.data;
    this.setData({ loading: true });

    const { start, end } = this.getDateRange(filterType);
    if (!start || !end) {
      wx.showToast({ title: '请选择日期范围', icon: 'none' });
      this.setData({ loading: false });
      return;
    }

    wx.showLoading({ title: '加载中...' });
    wx.cloud
      .callFunction({
        name: 'dutyManage',
        data: {
          type: 'getScheduleByDateRange',
          startDate: start,
          endDate: end,
          page,
          pageSize,
          keyword: searchKeyword,
        },
      })
      .then((resp) => {
        const records = resp.result?.data || [];
        const grouped = this.groupByMonth(records);
        this.setData({
          groupedSchedules: grouped,
          hasMore: records.length >= pageSize,
          loading: false,
        });
        wx.hideLoading();
      })
      .catch((e) => {
        console.error(e);
        wx.hideLoading();
        this.setData({ loading: false });
        wx.showToast({ title: '获取数据失败', icon: 'none' });
      });
  },

  // 按月份分组
  groupByMonth(records) {
    const map = {};
    records.forEach((item) => {
      const date = item.date || '';
      const month = date.substring(0, 7); // yyyy-MM
      if (!map[month]) {
        map[month] = {
          month,
          label: this.getMonthLabel(month),
          items: [],
        };
      }
      map[month].items.push(item);
    });
    // 按月份降序排列
    const keys = Object.keys(map).sort((a, b) => b.localeCompare(a));
    return keys.map((k) => map[k]);
  },

  getMonthLabel(month) {
    const now = new Date();
    const currentMonth = this.formatDate(now).substring(0, 7);
    const lastMonth = this.formatDate(new Date(now.getFullYear(), now.getMonth() - 1, 1)).substring(0, 7);
    if (month === currentMonth) return '本月';
    if (month === lastMonth) return '上月';
    return month;
  },

  // 切换筛选类型
  onFilterChange(e) {
    const type = e.currentTarget.dataset.type;
    if (type === 'custom' && !this.data.customStartDate) {
      // 自定义需先选择日期
      return;
    }
    this.setData({ filterType: type, page: 1, groupedSchedules: [] });
    this.loadSchedules();
  },

  // 自定义日期选择
  onCustomStartChange(e) {
    this.setData({ customStartDate: e.detail.value });
  },

  onCustomEndChange(e) {
    this.setData({ customEndDate: e.detail.value });
  },

  onCustomSearch() {
    if (this.data.customStartDate && this.data.customEndDate) {
      this.setData({ filterType: 'custom', page: 1, groupedSchedules: [] });
      this.loadSchedules();
    } else {
      wx.showToast({ title: '请选择起止日期', icon: 'none' });
    }
  },

  // 搜索
  onSearchInput(e) {
    this.setData({ searchKeyword: e.detail.value });
  },

  onSearch() {
    this.setData({ page: 1, groupedSchedules: [] });
    this.loadSchedules();
  },

  // 查看详情
  onItemTap(e) {
    const record = e.currentTarget.dataset.record;
    this.setData({
      selectedRecord: record,
      showDetail: true,
    });
  },

  closeDetail() {
    this.setData({
      showDetail: false,
      selectedRecord: null,
    });
  },

  // 加载更多
  onLoadMore() {
    if (!this.data.hasMore || this.data.loading) return;
    this.setData({ page: this.data.page + 1 });
    this.loadSchedules();
  },
});