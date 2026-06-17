# 检查清单

## 前端参数修复验证
- [x] `students/index.js` 中 `loadStudents` 调用使用 `type: 'getStudentList'`
- [x] `students/index.js` 中 `submitForm` 添加学生使用 `type: 'addStudent'`，字段名为 `student_no`、`group_name`
- [x] `students/index.js` 中 `submitForm` 编辑学生使用 `type: 'updateStudent'`，字段名对齐
- [x] `students/index.js` 中 `deleteStudent` 使用 `type: 'deleteStudent'`
- [x] `students/index.js` 中 `toggleActive` 参数结构正确（`_id` 在 `data` 内）
- [x] `students/index.js` 中 `submitBatchImport` 使用 `type: 'addStudentsBatch'`，参数为 `{ students: [{ name }] }`
- [x] `record/index.js` 中 `checkIn` 参数名使用 `record_id`，且传递的是 `duty_records._id` 而非 `schedule_id`
- [x] `record/index.js` 中 `confirmComplete` 参数名使用 `record_id`，且传递的是 `duty_records._id` 而非 `schedule_id`
- [x] `record/index.js` 中 `getRecordsByDate` 调用参数结构正确，且增加了 `record_id` 匹配逻辑
- [x] `record/index.js` 中 `getMyRecords` 调用参数结构正确
- [x] `history/index.js` 中 `getScheduleByDateRange` 调用参数正确，无分页参数
- [x] `my/index.js` 中 `getStatistics` 调用参数结构正确
- [x] `my/index.js` 中 `getMyRecords` 调用参数结构正确

## 数据库集合验证
- [ ] `students` 集合已创建，权限为「所有用户可读，仅管理员可写」
- [ ] `students` 集合已添加索引：`is_active`（升序）、`name`（升序）
- [ ] `duty_schedules` 集合已创建，权限为「所有用户可读，仅管理员可写」
- [ ] `duty_schedules` 集合已添加索引：`date`（升序）、`week_number`（升序）、`date+weekday`（复合索引）
- [ ] `duty_records` 集合已创建，权限为「所有用户可读，仅管理员可写」
- [ ] `duty_records` 集合已添加索引：`student_id+date`（复合索引）、`schedule_id`（升序）、`status`（升序）

## 云函数部署验证
- [ ] `studentManage` 云函数已部署
- [ ] `dutyManage` 云函数已部署
- [ ] `dutyRecord` 云函数已部署

## 功能验证
- [ ] 学生管理页面能正常加载学生列表
- [ ] 学生管理页面能添加学生
- [ ] 学生管理页面能编辑学生
- [ ] 学生管理页面能删除学生
- [ ] 学生管理页面能切换学生激活状态
- [ ] 学生管理页面能批量导入学生
- [ ] 首页能正常加载今日排班
- [ ] 首页能正常加载本周概览
- [ ] 排班管理页面能正常加载日历和排班
- [ ] 排班管理页面能自动生成排班
- [ ] 排班管理页面能编辑排班
- [ ] 排班管理页面能删除排班
- [ ] 值日记录页面能正常加载今日值日列表
- [ ] 值日记录页面能签到
- [ ] 值日记录页面能确认完成
- [ ] 值日记录页面能查看我的记录
- [ ] 历史记录页面能按时间范围筛选
- [ ] 历史记录页面能搜索学生姓名
- [ ] 个人中心页面能显示值日统计
- [ ] 换设备登录后数据仍然存在
