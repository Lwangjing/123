# 班级值日小程序 - 云开发联机功能升级方案 Spec

## Why
当前小程序已具备基本页面结构和云函数代码，但前端页面与云函数之间存在参数不匹配问题（字段命名、操作类型不一致），导致数据无法正常读写。需要修复这些问题，完成云开发数据库和后端联机功能的集成，满足第二次课"实用工具"方向的要求。

## What Changes
- 修复前端页面与云函数之间的参数不匹配问题
- 统一字段命名规范（前端使用 camelCase，云函数使用 snake_case）
- 创建并配置数据库集合（students、duty_schedules、duty_records）
- 设置数据库集合权限和索引
- 确保数据能正确写入云数据库，换设备登录数据仍在

## Impact
- Affected specs: 班级值日排班系统
- Affected code:
  - `miniprogram/pages/students/index.js` — 学生管理页面（参数修复）
  - `miniprogram/pages/record/index.js` — 值日记录页面（参数修复）
  - `miniprogram/pages/history/index.js` — 历史记录页面（参数修复）
  - `miniprogram/pages/my/index.js` — 个人中心页面（参数修复）
  - `cloudfunctions/studentManage/index.js` — 学生管理云函数
  - `cloudfunctions/dutyManage/index.js` — 排班管理云函数
  - `cloudfunctions/dutyRecord/index.js` — 值日记录云函数

## ADDED Requirements

### Requirement: 数据库集合创建与配置
系统需在微信云开发控制台创建以下三个数据库集合，并配置正确的权限和索引。

#### Scenario: 创建 students 集合
- **WHEN** 开发者在云开发控制台创建集合
- **THEN** 创建 `students` 集合，权限设置为「所有用户可读，仅管理员可写」
- **AND** 添加索引：`is_active`（升序）、`name`（升序）

#### Scenario: 创建 duty_schedules 集合
- **WHEN** 开发者在云开发控制台创建集合
- **THEN** 创建 `duty_schedules` 集合，权限设置为「所有用户可读，仅管理员可写」
- **AND** 添加索引：`date`（升序）、`week_number`（升序）、`date+weekday`（复合索引，升序+升序）

#### Scenario: 创建 duty_records 集合
- **WHEN** 开发者在云开发控制台创建集合
- **THEN** 创建 `duty_records` 集合，权限设置为「所有用户可读，仅管理员可写」
- **AND** 添加索引：`student_id+date`（复合索引，升序+升序）、`schedule_id`（升序）、`status`（升序）

### Requirement: 添加功能（表单页面）
用户能输入内容并提交到云数据库。

#### Scenario: 添加学生
- **WHEN** 用户在学生管理页面填写表单并提交
- **THEN** 数据通过 `studentManage` 云函数写入 `students` 集合
- **AND** 提交成功后列表自动刷新

#### Scenario: 批量导入学生
- **WHEN** 用户在学生管理页面使用批量导入功能
- **THEN** 多个学生数据通过 `studentManage` 云函数批量写入 `students` 集合

#### Scenario: 自动排班
- **WHEN** 用户在排班管理页面点击自动排班
- **THEN** 系统通过 `dutyManage` 云函数生成排班数据写入 `duty_schedules` 集合
- **AND** 同时为每个学生创建值日记录写入 `duty_records` 集合

### Requirement: 列表展示（从云数据库读取）
列表页面能从云数据库读取并展示所有记录。

#### Scenario: 学生列表
- **WHEN** 用户进入学生管理页面
- **THEN** 页面调用 `studentManage` 云函数从 `students` 集合读取所有学生并展示

#### Scenario: 今日值日看板
- **WHEN** 用户进入首页
- **THEN** 页面调用 `dutyManage` 云函数从 `duty_schedules` 集合读取今日排班并展示

#### Scenario: 值日记录列表
- **WHEN** 用户进入值日记录页面
- **THEN** 页面调用 `dutyRecord` 云函数从 `duty_records` 集合读取记录并展示

#### Scenario: 历史记录列表
- **WHEN** 用户进入历史记录页面
- **THEN** 页面调用 `dutyManage` 云函数按日期范围从 `duty_schedules` 集合读取排班记录并展示

### Requirement: 数据上云（换设备不丢失）
所有数据写入云数据库，换设备登录数据仍在。

#### Scenario: 数据持久化
- **WHEN** 用户添加学生、创建排班、签到打卡
- **THEN** 所有数据写入微信云开发数据库
- **AND** 换设备登录后数据仍然存在

### Requirement: 删除/编辑已有记录（加分项）
用户能删除和编辑已有记录。

#### Scenario: 编辑学生
- **WHEN** 用户点击学生列表中的编辑按钮
- **THEN** 弹出编辑表单，修改后通过 `studentManage` 云函数更新 `students` 集合

#### Scenario: 删除学生
- **WHEN** 用户点击学生列表中的删除按钮并确认
- **THEN** 通过 `studentManage` 云函数从 `students` 集合删除该学生

#### Scenario: 编辑排班
- **WHEN** 用户在排班详情中点击编辑按钮
- **THEN** 通过 `dutyManage` 云函数更新 `duty_schedules` 集合中的排班记录

#### Scenario: 删除排班
- **WHEN** 用户在排班详情中点击删除按钮并确认
- **THEN** 通过 `dutyManage` 云函数从 `duty_schedules` 集合删除排班，同时删除关联的 `duty_records`

### Requirement: 按条件筛选或搜索（加分项）
用户能按条件筛选或搜索记录。

#### Scenario: 按日期范围筛选历史排班
- **WHEN** 用户在历史记录页面选择「近一周」「近一月」或自定义日期范围
- **THEN** 页面调用 `dutyManage` 云函数按日期范围筛选 `duty_schedules` 集合

#### Scenario: 搜索学生姓名
- **WHEN** 用户在历史记录页面输入学生姓名搜索
- **THEN** 页面调用 `dutyManage` 云函数按关键词筛选排班记录

### Requirement: 数据统计展示（加分项）
展示值日统计数据。

#### Scenario: 值日统计
- **WHEN** 用户进入个人中心页面
- **THEN** 页面调用 `dutyRecord` 云函数获取统计数据，展示总值日次数、已完成次数、完成率

## MODIFIED Requirements

### Requirement: 前端与云函数参数对齐
前端页面调用云函数时使用的参数名和类型必须与云函数期望的一致。

**当前问题汇总：**

| 页面 | 云函数 | 问题 |
|------|--------|------|
| students/index.js | studentManage | `type: 'list'` 应为 `type: 'getStudentList'` |
| students/index.js | studentManage | `type: 'add'` 应为 `type: 'addStudent'`，字段名不匹配 |
| students/index.js | studentManage | `type: 'update'` 应为 `type: 'updateStudent'`，字段名不匹配 |
| students/index.js | studentManage | `type: 'delete'` 应为 `type: 'deleteStudent'` |
| students/index.js | studentManage | `type: 'toggleActive'` 参数结构不匹配 |
| students/index.js | studentManage | `type: 'batchAdd'` 应为 `type: 'addStudentsBatch'`，参数结构不匹配 |
| record/index.js | dutyRecord | `type: 'checkIn'` 参数名 `recordId` 应为 `record_id` |
| record/index.js | dutyRecord | `type: 'confirmComplete'` 参数名 `recordId` 应为 `record_id` |
| record/index.js | dutyRecord | `type: 'getRecordsByDate'` 参数传递方式不匹配 |
| record/index.js | dutyRecord | `type: 'getMyRecords'` 参数传递方式不匹配 |
| history/index.js | dutyManage | `getScheduleByDateRange` 缺少分页参数处理 |
| my/index.js | dutyRecord | `getStatistics` 参数传递方式不匹配 |

#### Scenario: 修复学生管理页面参数
- **WHEN** 前端调用 `studentManage` 云函数
- **THEN** 使用正确的 `type` 值和字段名（`student_no`、`group_name`、`is_active`）

#### Scenario: 修复值日记录页面参数
- **WHEN** 前端调用 `dutyRecord` 云函数
- **THEN** 使用正确的参数名（`record_id`、`student_id`）

#### Scenario: 修复历史记录页面参数
- **WHEN** 前端调用 `dutyManage` 云函数的 `getScheduleByDateRange`
- **THEN** 正确传递 `startDate`、`endDate` 参数

## REMOVED Requirements
无移除需求。

## 数据库集合设计

### students 集合
| 字段 | 类型 | 说明 |
|------|------|------|
| _id | String | 自动生成 |
| name | String | 学生姓名 |
| gender | String | 性别（男/女） |
| student_no | String | 学号 |
| group_name | String | 小组名称 |
| is_active | Boolean | 是否参与排班 |
| remark | String | 备注 |
| created_at | Date | 创建时间 |
| updated_at | Date | 更新时间 |

**权限：** 所有用户可读，仅管理员可写
**索引：** `is_active`（升序）、`name`（升序）

### duty_schedules 集合
| 字段 | 类型 | 说明 |
|------|------|------|
| _id | String | 自动生成 |
| date | String | 日期（YYYY-MM-DD） |
| weekday | Number | 星期几（1-7） |
| week_number | Number | 学年周次 |
| duty_type | String | 值日类型 |
| student_ids | Array\<String\> | 学生ID列表 |
| student_names | Array\<String\> | 学生姓名列表 |
| group_name | String | 小组名称 |
| created_by | String | 创建者OpenID |
| created_at | Date | 创建时间 |
| updated_at | Date | 更新时间 |

**权限：** 所有用户可读，仅管理员可写
**索引：** `date`（升序）、`week_number`（升序）、`date+weekday`（复合索引）

### duty_records 集合
| 字段 | 类型 | 说明 |
|------|------|------|
| _id | String | 自动生成 |
| schedule_id | String | 关联排班ID |
| student_id | String | 学生ID |
| student_name | String | 学生姓名 |
| date | String | 值日日期 |
| duty_type | String | 值日类型 |
| status | String | 状态（pending/checked_in/completed/absent） |
| check_in_time | Date | 签到时间 |
| complete_time | Date | 完成时间 |
| created_at | Date | 创建时间 |
| updated_at | Date | 更新时间 |

**权限：** 所有用户可读，仅管理员可写
**索引：** `student_id+date`（复合索引）、`schedule_id`（升序）、`status`（升序）
