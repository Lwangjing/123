// pages/index/index.js
const WEEK_NAMES = ['', '周一', '周二', '周三', '周四', '周五', '周六', '周日'];

Page({
  data: {
    today: '',
    todayWeekday: '',
    todayDisplay: '',
    todaySchedules: [],
    weekOverview: [],
    loading: true,
  },

  onLoad() {
    this.loadTodaySchedule();
    this.loadWeekOverview();
  },

  onShow() {
    // 每次显示页面时刷新数据
    this.loadTodaySchedule();
    this.loadWeekOverview();
  },

  // 获取今天日期字符串 YYYY-MM-DD
  getTodayStr() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    const weekDay = now.getDay() || 7; // 将周日 0 转为 7
    const weekDayName = WEEK_NAMES[weekDay];
    return {
      dateStr: `${y}-${m}-${d}`,
      display: `${y}年${now.getMonth() + 1}月${now.getDate()}日`,
      weekDay,
      weekDayName,
    };
  },

  // 获取本周起止日期
  getWeekDateRange() {
    const now = new Date();
    const dayOfWeek = now.getDay() || 7; // 1=周一, 7=周日
    const mondayOffset = 1 - dayOfWeek;
    const monday = new Date(now);
    monday.setDate(now.getDate() + mondayOffset);
    const sunday = new Date(monday);
    sunday.setDate(monday.getDate() + 6);

    const fmt = (d) => {
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      return `${y}-${m}-${day}`;
    };

    // 生成本周每天的日期列表
    const days = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      days.push({
        date: fmt(d),
        weekday: i + 1,
        weekdayName: WEEK_NAMES[i + 1],
        isToday: fmt(d) === fmt(now),
      });
    }

    return { startDate: fmt(monday), endDate: fmt(sunday), days };
  },

  // 加载今日排班
  loadTodaySchedule() {
    const { dateStr, display, weekDay, weekDayName } = this.getTodayStr();
    this.setData({
      today: dateStr,
      todayDisplay: display,
      todayWeekday: weekDayName,
    });

    wx.cloud.callFunction({
      name: 'dutyManage',
      data: {
        type: 'getScheduleByDate',
        date: dateStr,
      },
    }).then((resp) => {
      const schedules = resp.result.data || [];
      this.setData({
        todaySchedules: schedules,
        loading: false,
      });
    }).catch((err) => {
      console.error('获取今日排班失败', err);
      this.setData({
        todaySchedules: [],
        loading: false,
      });
    });
  },

  // 加载本周值日概览
  loadWeekOverview() {
    const { startDate, endDate, days } = this.getWeekDateRange();

    wx.cloud.callFunction({
      name: 'dutyManage',
      data: {
        type: 'getScheduleByDateRange',
        startDate,
        endDate,
      },
    }).then((resp) => {
      const schedules = resp.result.data || [];
      // 为每一天填充排班摘要
      const overview = days.map((day) => {
        const daySchedules = schedules.filter((s) => s.date === day.date);
        const summary = daySchedules.map((s) => `${s.duty_type}: ${(s.student_names || []).join('、')}`).join('；');
        return {
          ...day,
          hasSchedule: daySchedules.length > 0,
          summary: summary || '暂无排班',
        };
      });
      this.setData({ weekOverview: overview });
    }).catch((err) => {
      console.error('获取本周排班失败', err);
      const overview = days.map((day) => ({
        ...day,
        hasSchedule: false,
        summary: '暂无排班',
      }));
      this.setData({ weekOverview: overview });
    });
  },

  // 点击学生卡片跳转到签到页
  goRecord(e) {
    const { schedule } = e.currentTarget.dataset;
    wx.navigateTo({
      url: `/pages/record/index?date=${this.data.today}&duty_type=${schedule.duty_type}`,
    });
  },

  // 底部导航跳转
  goSchedule() {
    wx.switchTab({
      url: '/pages/schedule/index',
    });
  },

  goStudents() {
    wx.navigateTo({
      url: '/pages/students/index',
    });
  },

  goMy() {
    wx.switchTab({
      url: '/pages/my/index',
    });
  },
});