// pages/schedule/index.js
const WEEK_NAMES = ['日', '一', '二', '三', '四', '五', '六'];

Page({
  data: {
    // 日历数据
    currentYear: 0,
    currentMonth: 0,
    calendarDays: [],
    monthLabel: '',
    selectedDay: null,
    selectedDaySchedules: [],
    // 自动排班弹窗
    showAutoModal: false,
    autoMode: 'random', // random | rotation
    // 排班参数表单
    showParamsModal: false,
    paramsDate: '',
    paramsDutyTypes: '',
    paramsStudentsPerDuty: '2',
    // 编辑弹窗
    showEditModal: false,
    editingSchedule: null,
    editStudentNames: '',
    editDutyType: '',
    // 日期详情弹窗
    showDetailModal: false,
    detailDate: '',
    detailSchedules: [],
  },

  onLoad() {
    const now = new Date();
    this.setData({
      currentYear: now.getFullYear(),
      currentMonth: now.getMonth() + 1,
    });
    this.buildCalendar(this.data.currentYear, this.data.currentMonth);
  },

  onShow() {
    // 每次进入页面刷新日历数据
    this.loadMonthSchedules();
  },

  // 构建日历数据
  buildCalendar(year, month) {
    const firstDay = new Date(year, month - 1, 1);
    const lastDay = new Date(year, month, 0);
    const daysInMonth = lastDay.getDate();
    const startWeekday = firstDay.getDay(); // 0=周日

    const days = [];
    // 填充空白
    for (let i = 0; i < startWeekday; i++) {
      days.push({ empty: true });
    }
    // 填充日期
    const now = new Date();
    const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      days.push({
        day: d,
        date: dateStr,
        isToday: dateStr === todayStr,
        hasSchedule: false,
        scheduleSummary: '',
      });
    }

    this.setData({
      calendarDays: days,
      monthLabel: `${year}年${month}月`,
    });

    this.loadMonthSchedules();
  },

  // 加载当前月份所有排班
  loadMonthSchedules() {
    const { currentYear, currentMonth } = this.data;
    const startDate = `${currentYear}-${String(currentMonth).padStart(2, '0')}-01`;
    const lastDay = new Date(currentYear, currentMonth, 0).getDate();
    const endDate = `${currentYear}-${String(currentMonth).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`;

    wx.cloud.callFunction({
      name: 'dutyManage',
      data: {
        type: 'getScheduleByDateRange',
        startDate,
        endDate,
      },
    }).then((resp) => {
      const schedules = resp.result.data || [];
      // 按日期分组
      const dateMap = {};
      schedules.forEach((s) => {
        if (!dateMap[s.date]) dateMap[s.date] = [];
        dateMap[s.date].push(s);
      });

      const days = this.data.calendarDays.map((day) => {
        if (day.empty) return day;
        const daySchedules = dateMap[day.date] || [];
        const summary = daySchedules.map((s) => s.duty_type).join('、');
        return {
          ...day,
          hasSchedule: daySchedules.length > 0,
          scheduleSummary: summary,
        };
      });

      this.setData({ calendarDays: days });
    }).catch((err) => {
      console.error('获取月排班失败', err);
    });
  },

  // 上个月
  prevMonth() {
    let { currentYear, currentMonth } = this.data;
    currentMonth--;
    if (currentMonth < 1) {
      currentMonth = 12;
      currentYear--;
    }
    this.setData({ currentYear, currentMonth, selectedDay: null, selectedDaySchedules: [] });
    this.buildCalendar(currentYear, currentMonth);
  },

  // 下个月
  nextMonth() {
    let { currentYear, currentMonth } = this.data;
    currentMonth++;
    if (currentMonth > 12) {
      currentMonth = 1;
      currentYear++;
    }
    this.setData({ currentYear, currentMonth, selectedDay: null, selectedDaySchedules: [] });
    this.buildCalendar(currentYear, currentMonth);
  },

  // 点击某天查看详情
  onDayClick(e) {
    const { day } = e.currentTarget.dataset;
    if (!day) return;
    const dayData = this.data.calendarDays.find((d) => d.day === day);
    if (!dayData || dayData.empty) return;

    const date = dayData.date;
    wx.cloud.callFunction({
      name: 'dutyManage',
      data: {
        type: 'getScheduleByDate',
        date,
      },
    }).then((resp) => {
      const schedules = resp.result.data || [];
      this.setData({
        selectedDay: day,
        detailDate: date,
        detailSchedules: schedules,
        showDetailModal: true,
      });
    }).catch((err) => {
      console.error('获取该日排班失败', err);
      wx.showToast({ title: '获取排班失败', icon: 'none' });
    });
  },

  // 关闭详情弹窗
  closeDetailModal() {
    this.setData({ showDetailModal: false });
  },

  preventClose() {},

  // 打开编辑弹窗
  openEditModal(e) {
    const { schedule } = e.currentTarget.dataset;
    this.setData({
      showDetailModal: false,
      editingSchedule: schedule,
      editStudentNames: (schedule.student_names || []).join('、'),
      editDutyType: schedule.duty_type || '',
      showEditModal: true,
    });
  },

  // 编辑输入
  onEditStudentInput(e) {
    this.setData({ editStudentNames: e.detail.value });
  },

  onEditDutyTypeInput(e) {
    this.setData({ editDutyType: e.detail.value });
  },

  // 保存编辑
  saveEdit() {
    const { editingSchedule, editStudentNames, editDutyType } = this.data;
    if (!editStudentNames.trim()) {
      wx.showToast({ title: '请填写学生姓名', icon: 'none' });
      return;
    }
    if (!editDutyType.trim()) {
      wx.showToast({ title: '请填写值日类型', icon: 'none' });
      return;
    }

    const studentNames = editStudentNames.split(/[、,，\s]+/).filter(Boolean);

    wx.showLoading({ title: '保存中...' });
    wx.cloud.callFunction({
      name: 'dutyManage',
      data: {
        type: 'updateSchedule',
        _id: editingSchedule._id,
        student_names: studentNames,
        duty_type: editDutyType.trim(),
      },
    }).then((resp) => {
      if (resp.result.success) {
        wx.showToast({ title: '保存成功' });
        this.setData({
          showEditModal: false,
          editingSchedule: null,
        });
        this.loadMonthSchedules();
      } else {
        wx.showToast({ title: resp.result.errMsg || '保存失败', icon: 'none' });
      }
    }).catch((err) => {
      console.error('编辑排班失败', err);
      wx.showToast({ title: '保存失败', icon: 'none' });
    }).finally(() => {
      wx.hideLoading();
    });
  },

  // 取消编辑
  cancelEdit() {
    this.setData({
      showEditModal: false,
      editingSchedule: null,
    });
  },

  // 删除排班
  deleteSchedule(e) {
    const { schedule } = e.currentTarget.dataset;
    wx.showModal({
      title: '确认删除',
      content: `确定删除 ${schedule.date} 的「${schedule.duty_type}」排班吗？`,
      success: (res) => {
        if (res.confirm) {
          wx.showLoading({ title: '删除中...' });
          wx.cloud.callFunction({
            name: 'dutyManage',
            data: {
              type: 'deleteSchedule',
              _id: schedule._id,
            },
          }).then((resp) => {
            if (resp.result.success) {
              wx.showToast({ title: '删除成功' });
              this.setData({
                showDetailModal: false,
                selectedDay: null,
                selectedDaySchedules: [],
              });
              this.loadMonthSchedules();
            } else {
              wx.showToast({ title: resp.result.errMsg || '删除失败', icon: 'none' });
            }
          }).catch((err) => {
            console.error('删除排班失败', err);
            wx.showToast({ title: '删除失败', icon: 'none' });
          }).finally(() => {
            wx.hideLoading();
          });
        }
      },
    });
  },

  // 打开自动排班弹窗
  openAutoModal() {
    this.setData({ showAutoModal: true, autoMode: 'random' });
  },

  // 关闭自动排班弹窗
  closeAutoModal() {
    this.setData({ showAutoModal: false });
  },

  // 选择排班模式
  selectAutoMode(e) {
    const { mode } = e.currentTarget.dataset;
    this.setData({ autoMode: mode });
  },

  // 执行自动排班
  confirmAutoSchedule() {
    const { autoMode } = this.data;
    const now = new Date();
    const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    this.setData({
      showAutoModal: false,
      showParamsModal: true,
      paramsDate: todayStr,
      paramsDutyTypes: '打扫教室,擦黑板,倒垃圾,整理桌椅',
      paramsStudentsPerDuty: '2',
    });
  },

  // 排班参数输入
  onParamsDateInput(e) {
    this.setData({ paramsDate: e.detail.value });
  },

  onParamsDutyTypesInput(e) {
    this.setData({ paramsDutyTypes: e.detail.value });
  },

  onParamsStudentsPerDutyInput(e) {
    this.setData({ paramsStudentsPerDuty: e.detail.value });
  },

  // 关闭参数弹窗
  closeParamsModal() {
    this.setData({ showParamsModal: false });
  },

  // 确认执行自动排班
  doAutoSchedule() {
    const { autoMode, paramsDate, paramsDutyTypes, paramsStudentsPerDuty } = this.data;
    if (!paramsDate) {
      wx.showToast({ title: '请选择日期', icon: 'none' });
      return;
    }
    const dutyTypes = paramsDutyTypes.split(/[,，\s]+/).filter(Boolean);
    if (dutyTypes.length === 0) {
      wx.showToast({ title: '请填写值日类型', icon: 'none' });
      return;
    }
    const studentsPerDuty = parseInt(paramsStudentsPerDuty) || 2;

    const now = new Date(paramsDate);
    const weekday = now.getDay() || 7;
    const weekNumber = this.getWeekNumber(now);

    wx.showLoading({ title: '自动排班中...' });
    wx.cloud.callFunction({
      name: 'dutyManage',
      data: {
        type: 'generateSchedule',
        date: paramsDate,
        weekday,
        week_number: weekNumber,
        duty_types: dutyTypes,
        students_per_duty: studentsPerDuty,
        mode: autoMode,
      },
    }).then((resp) => {
      if (resp.result.success) {
        wx.showToast({ title: '排班成功' });
        this.setData({ showParamsModal: false });
        this.loadMonthSchedules();
      } else {
        wx.showToast({ title: resp.result.errMsg || '排班失败', icon: 'none' });
      }
    }).catch((err) => {
      console.error('自动排班失败', err);
      wx.showToast({ title: '排班失败', icon: 'none' });
    }).finally(() => {
      wx.hideLoading();
    });
  },

  // 获取周次
  getWeekNumber(d) {
    const startOfYear = new Date(d.getFullYear(), 0, 1);
    const diff = d - startOfYear;
    const oneWeek = 7 * 24 * 60 * 60 * 1000;
    return Math.ceil((diff + 1) / oneWeek);
  },

  // 底部导航跳转
  goHome() {
    wx.switchTab({ url: '/pages/index/index' });
  },

  goStudents() {
    wx.navigateTo({ url: '/pages/students/index' });
  },

  goMy() {
    wx.switchTab({ url: '/pages/my/index' });
  },
});