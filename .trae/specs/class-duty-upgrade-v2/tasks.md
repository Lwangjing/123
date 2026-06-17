# 任务列表

- [x] 任务 1：修复 `students/index.js` 前端与 `studentManage` 云函数的参数不匹配
  - [x] 1.1 修复 `loadStudents`：`type: 'list'` → `type: 'getStudentList'`，适配返回数据结构
  - [x] 1.2 修复 `submitForm` 添加学生：`type: 'add'` → `type: 'addStudent'`，字段名 `studentId` → `student_no`、`group` → `group_name`，参数结构对齐
  - [x] 1.3 修复 `submitForm` 编辑学生：`type: 'update'` → `type: 'updateStudent'`，字段名对齐
  - [x] 1.4 修复 `deleteStudent`：`type: 'delete'` → `type: 'deleteStudent'`，参数结构对齐
  - [x] 1.5 修复 `toggleActive`：参数结构对齐（`_id` 放在 `data` 内）
  - [x] 1.6 修复 `submitBatchImport`：`type: 'batchAdd'` → `type: 'addStudentsBatch'`，参数结构 `{ students: [{ name }] }` 对齐

- [x] 任务 2：修复 `record/index.js` 前端与 `dutyRecord` 云函数的参数不匹配
  - [x] 2.1 修复 `checkIn`：参数名 `recordId` → `record_id`，参数结构对齐，修复传递 schedule_id 而非 record_id 的 bug
  - [x] 2.2 修复 `confirmComplete`：参数名 `recordId` → `record_id`，参数结构对齐，修复传递 schedule_id 而非 record_id 的 bug
  - [x] 2.3 修复 `loadTodaySchedule` 中 `getRecordsByDate` 调用：参数结构对齐，增加 record_id 匹配逻辑
  - [x] 2.4 修复 `loadMyRecords`：参数结构对齐

- [x] 任务 3：修复 `history/index.js` 前端与 `dutyManage` 云函数的参数不匹配
  - [x] 3.1 确认 `getScheduleByDateRange` 调用参数正确（`startDate`、`endDate`）
  - [x] 3.2 移除前端分页参数（云函数不支持分页），改为全量获取后前端分组

- [x] 任务 4：修复 `my/index.js` 前端与 `dutyRecord` 云函数的参数不匹配
  - [x] 4.1 确认 `getStatistics` 调用参数结构正确
  - [x] 4.2 确认 `getMyRecords` 调用参数结构正确

- [ ] 任务 5：创建数据库集合（引导用户在云开发控制台操作）
  - [ ] 5.1 引导创建 `students` 集合，设置权限和索引
  - [ ] 5.2 引导创建 `duty_schedules` 集合，设置权限和索引
  - [ ] 5.3 引导创建 `duty_records` 集合，设置权限和索引

- [ ] 任务 6：部署云函数
  - [ ] 6.1 部署 `studentManage` 云函数
  - [ ] 6.2 部署 `dutyManage` 云函数
  - [ ] 6.3 部署 `dutyRecord` 云函数

- [ ] 任务 7：验证 — 所有页面功能正常，数据能正确读写云数据库

# 任务依赖关系

- [任务 1、2、3、4] 可并行执行（各自修复不同页面的参数）
- [任务 5] 需用户手动在云开发控制台操作
- [任务 6] 依赖 [任务 1、2、3、4] 代码修复完成
- [任务 7] 依赖 [任务 5、6] 全部完成

# 备注

- 数据库集合需在微信开发者工具 → 云开发控制台 → 数据库中手动创建
- 所有云函数需在微信开发者工具中右键目录 → 「上传并部署-云端安装依赖」
- APPID：wxe4cb560b275e3778，云环境ID：cloud1-d8grrzh8f803ee86c
