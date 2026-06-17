// pages/students/index.js
Page({
  data: {
    students: [],
    showForm: false,
    showBatchImport: false,
    formMode: 'add',
    formData: {
      _id: '',
      name: '',
      gender: '',
      studentId: '',
      group: '',
      remark: '',
    },
    batchInput: '',
  },

  onLoad() {
    this.loadStudents();
  },

  onShow() {
    this.loadStudents();
  },

  loadStudents() {
    wx.showLoading({ title: '加载中...' });
    wx.cloud.callFunction({
      name: 'studentManage',
      data: { type: 'getStudentList' },
    })
    .then((resp) => {
      const result = resp.result || {};
      this.setData({ students: result.data || [] });
      wx.hideLoading();
    })
    .catch((e) => {
      wx.hideLoading();
      wx.showToast({ title: '加载失败', icon: 'none' });
      console.error(e);
    });
  },

  showAddForm() {
    this.setData({
      showForm: true,
      formMode: 'add',
      formData: { _id: '', name: '', gender: '', studentId: '', group: '', remark: '' },
    });
  },

  showEditForm(e) {
    const student = e.currentTarget.dataset.student;
    this.setData({
      showForm: true,
      formMode: 'edit',
      formData: {
        _id: student._id,
        name: student.name,
        gender: student.gender,
        studentId: student.studentId,
        group: student.group,
        remark: student.remark,
      },
    });
  },

  hideForm() {
    this.setData({ showForm: false });
  },

  preventClose() {},

  onFieldInput(e) {
    const field = e.currentTarget.dataset.field;
    const value = e.detail.value;
    this.setData({ [`formData.${field}`]: value });
  },

  onGenderChange(e) {
    this.setData({ 'formData.gender': e.detail.value });
  },

  submitForm() {
    const { formMode, formData } = this.data;
    if (!formData.name || !formData.studentId) {
      wx.showToast({ title: '姓名和学号必填', icon: 'none' });
      return;
    }
    wx.showLoading({ title: '提交中...' });
    const params = {
      name: 'studentManage',
      data: formMode === 'add'
        ? {
            type: 'addStudent',
            name: formData.name,
            gender: formData.gender,
            student_no: formData.studentId,
            group_name: formData.group,
            remark: formData.remark,
          }
        : {
            type: 'updateStudent',
            _id: formData._id,
            name: formData.name,
            gender: formData.gender,
            student_no: formData.studentId,
            group_name: formData.group,
            remark: formData.remark,
          },
    };
    wx.cloud.callFunction(params)
      .then((resp) => {
        const result = resp.result || {};
        if (result.success) {
          wx.showToast({ title: formMode === 'add' ? '添加成功' : '更新成功' });
          this.hideForm();
          this.loadStudents();
        } else {
          wx.showToast({ title: result.errMsg || '操作失败', icon: 'none' });
        }
      })
      .catch((e) => {
        wx.showToast({ title: '操作失败', icon: 'none' });
        console.error(e);
      })
      .finally(() => { wx.hideLoading(); });
  },

  deleteStudent(e) {
    const student = e.currentTarget.dataset.student;
    wx.showModal({
      title: '确认删除',
      content: `确定要删除学生「${student.name}」吗？`,
      success: (res) => {
        if (res.confirm) {
          wx.showLoading({ title: '删除中...' });
          wx.cloud.callFunction({
            name: 'studentManage',
            data: { type: 'deleteStudent', _id: student._id },
          })
          .then((resp) => {
            const result = resp.result || {};
            if (result.success) {
              wx.showToast({ title: '删除成功' });
              this.loadStudents();
            } else {
              wx.showToast({ title: result.errMsg || '删除失败', icon: 'none' });
            }
          })
          .catch((e) => {
            wx.showToast({ title: '删除失败', icon: 'none' });
            console.error(e);
          })
          .finally(() => { wx.hideLoading(); });
        }
      },
    });
  },

  toggleActive(e) {
    const student = e.currentTarget.dataset.student;
    const newActive = !student.isActive;
    wx.cloud.callFunction({
      name: 'studentManage',
      data: { type: 'toggleActive', _id: student._id },
    })
    .then((resp) => {
      const result = resp.result || {};
      if (result.success) {
        const students = this.data.students.map((s) => {
          if (s._id === student._id) s.isActive = newActive;
          return s;
        });
        this.setData({ students });
      } else {
        wx.showToast({ title: result.errMsg || '操作失败', icon: 'none' });
      }
    })
    .catch((e) => {
      wx.showToast({ title: '操作失败', icon: 'none' });
      console.error(e);
    });
  },

  showBatchImport() {
    this.setData({ showBatchImport: true, batchInput: '' });
  },

  hideBatchImport() {
    this.setData({ showBatchImport: false });
  },

  onBatchInput(e) {
    this.setData({ batchInput: e.detail.value });
  },

  submitBatchImport() {
    const { batchInput } = this.data;
    if (!batchInput.trim()) {
      wx.showToast({ title: '请输入学生姓名', icon: 'none' });
      return;
    }
    const names = batchInput.split('\n').map((n) => n.trim()).filter((n) => n);
    if (names.length === 0) {
      wx.showToast({ title: '请输入有效姓名', icon: 'none' });
      return;
    }
    wx.showLoading({ title: '导入中...' });
    wx.cloud.callFunction({
      name: 'studentManage',
      data: { type: 'addStudentsBatch', students: names.map((name) => ({ name })) },
    })
    .then((resp) => {
      const result = resp.result || {};
      if (result.success) {
        wx.showToast({ title: `成功导入 ${names.length} 名学生` });
        this.hideBatchImport();
        this.loadStudents();
      } else {
        wx.showToast({ title: result.errMsg || '导入失败', icon: 'none' });
      }
    })
    .catch((e) => {
      wx.showToast({ title: '导入失败', icon: 'none' });
      console.error(e);
    })
    .finally(() => { wx.hideLoading(); });
  },
});