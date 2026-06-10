// pages/record/index.js
Page({
  data: {
    currentTab: 'today',
    todayList: [],
    myRecords: [],
    todayDate: '',
  },

  onLoad() {
    const now = new Date();
    const dateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    this.setData({ todayDate: dateStr });
    this.loadTodaySchedule(dateStr);
  },

  onShow() {
    if (this.data.currentTab === 'today') {
      this.loadTodaySchedule(this.data.todayDate);
    } else {
      this.loadMyRecords();
    }
  },

  // 将排班数据扁平化为每个学生一条记录
  flattenSchedule(schedules) {
    const items = [];
    schedules.forEach((s) => {
      (s.student_names || []).forEach((name) => {
        items.push({
          _id: s._id,
          schedule_id: s._id,
          student_name: name,
          duty_type: s.duty_type,
          date: s.date,
          status: 'pending', // 默认待签到
          student_ids: s.student_ids,
        });
      });
    });
    return items;
  },

  loadTodaySchedule(dateStr) {
    wx.showLoading({ title: '加载中...' });
    wx.cloud.callFunction({
      name: 'dutyManage',
      data: { type: 'getScheduleByDate', date: dateStr },
    })
    .then((resp) => {
      const schedules = resp.result.data || [];
      // 同时查询该天的值日记录以获取状态
      wx.cloud.callFunction({
        name: 'dutyRecord',
        data: { type: 'getRecordsByDate', date: dateStr },
      }).then((recordResp) => {
        const records = recordResp.result.data || [];
        // 构建记录状态映射: schedule_id -> { student_name: status }
        const statusMap = {};
        records.forEach((r) => {
          if (!statusMap[r.schedule_id]) statusMap[r.schedule_id] = {};
          statusMap[r.schedule_id][r.student_name || r.student_id] = r.status;
        });

        // 扁平化并合并状态
        const items = [];
        schedules.forEach((s) => {
          (s.student_names || []).forEach((name) => {
            const scheduleStatusMap = statusMap[s._id] || {};
            // 尝试用姓名或索引匹配状态
            const matchedStatus = scheduleStatusMap[name];
            items.push({
              _id: s._id + '_' + name,
              schedule_id: s._id,
              student_name: name,
              duty_type: s.duty_type,
              date: s.date,
              status: matchedStatus || 'pending',
            });
          });
        });

        this.setData({ todayList: items });
        wx.hideLoading();
      }).catch(() => {
        // 即使记录查询失败也展示排班
        const items = this.flattenSchedule(schedules);
        this.setData({ todayList: items });
        wx.hideLoading();
      });
    })
    .catch((e) => {
      wx.hideLoading();
      wx.showToast({ title: '加载失败', icon: 'none' });
      console.error(e);
    });
  },

  loadMyRecords() {
    wx.showLoading({ title: '加载中...' });
    wx.cloud.callFunction({
      name: 'dutyRecord',
      data: { type: 'getMyRecords' },
    })
    .then((resp) => {
      const list = resp.result.data || [];
      this.setData({ myRecords: list });
      wx.hideLoading();
    })
    .catch((e) => {
      wx.hideLoading();
      wx.showToast({ title: '加载失败', icon: 'none' });
      console.error(e);
    });
  },

  switchTab(e) {
    const tab = e.currentTarget.dataset.tab;
    this.setData({ currentTab: tab });
    if (tab === 'today') {
      this.loadTodaySchedule(this.data.todayDate);
    } else {
      this.loadMyRecords();
    }
  },

  checkIn(e) {
    const item = e.currentTarget.dataset.item;
    wx.showLoading({ title: '签到中...' });
    wx.cloud.callFunction({
      name: 'dutyRecord',
      data: { type: 'checkIn', data: { recordId: item.schedule_id } },
    })
    .then(() => {
      wx.showToast({ title: '签到成功' });
      this.loadTodaySchedule(this.data.todayDate);
    })
    .catch((e) => {
      wx.showToast({ title: '签到失败', icon: 'none' });
      console.error(e);
    })
    .finally(() => { wx.hideLoading(); });
  },

  confirmComplete(e) {
    const item = e.currentTarget.dataset.item;
    wx.showLoading({ title: '提交中...' });
    wx.cloud.callFunction({
      name: 'dutyRecord',
      data: { type: 'confirmComplete', data: { recordId: item.schedule_id } },
    })
    .then(() => {
      wx.showToast({ title: '已完成' });
      this.loadTodaySchedule(this.data.todayDate);
    })
    .catch((e) => {
      wx.showToast({ title: '操作失败', icon: 'none' });
      console.error(e);
    })
    .finally(() => { wx.hideLoading(); });
  },

  getStatusText(status) {
    const map = { pending: '待签到', checked_in: '已签到', completed: '已完成', absent: '缺席' };
    return map[status] || '未知';
  },

  getStatusClass(status) {
    return 'status-' + (status || 'pending');
  },
});