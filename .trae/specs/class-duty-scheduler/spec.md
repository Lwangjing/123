# 班级值日排班微信小程序 — 设计方案

> **云环境 ID**：`cloud1-d8grrzh8f803ee86c`
> 项目根目录：`c:\Users\Administrator\Desktop\123`

---

## 一、项目概述

基于微信小程序云开发能力，构建一个班级值日排班管理工具。支持学生管理、自动/手动排班、值日签到、排班日历查看等功能，方便班级值日工作的安排与追踪。

## 二、技术栈

| 层级 | 技术选型 |
|------|----------|
| 前端框架 | 微信小程序原生框架（WXML + WXSS + JS） |
| 后端 | 微信云开发（云函数 + 云数据库 + 云存储） |
| 基础库版本 | >= 2.20.1 |
| 云环境 ID | `cloud1-d8grrzh8f803ee86c` |

## 三、整体功能结构

```
班级值日排班小程序
├── 首页（值日看板）
│   ├── 今日值日展示
│   ├── 本周值日概览
│   └── 快速签到入口
├── 排班管理
│   ├── 自动排班（随机/轮换）
│   ├── 手动排班（拖拽调整）
│   └── 排班日历查看
├── 学生管理
│   ├── 学生列表
│   ├── 添加/导入学生
│   └── 编辑/删除学生
├── 值日记录
│   ├── 签到打卡
│   ├── 完成确认
│   └── 历史记录查询
└── 个人中心
    ├── 我的值日统计
    └── 设置管理
```

## 四、页面路由设计

| 页面路径 | 页面名称 | 功能说明 |
|----------|----------|----------|
| `pages/index/index` | 首页 | 今日值日看板、本周概览 |
| `pages/schedule/schedule` | 排班管理 | 查看/生成/编辑排班表 |
| `pages/students/students` | 学生管理 | 增删改查班级学生 |
| `pages/record/record` | 值日记录 | 签到打卡、完成确认 |
| `pages/history/history` | 历史记录 | 查看历史排班与值日记录 |
| `pages/my/my` | 个人中心 | 个人值日统计与设置 |

## 五、数据库设计

### 5.1 集合：`students`（学生表）

| 字段名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| `_id` | string | 自动 | 记录ID |
| `name` | string | 是 | 学生姓名 |
| `gender` | string | 否 | 性别 |
| `student_no` | string | 否 | 学号 |
| `group_name` | string | 否 | 所属小组（如第1组） |
| `avatar_url` | string | 否 | 头像URL |
| `is_active` | boolean | 是 | 是否参与排班（默认true） |
| `remark` | string | 否 | 备注 |
| `created_at` | date | 自动 | 创建时间 |
| `updated_at` | date | 自动 | 更新时间 |

**权限设置**：
- 所有用户可读（`read: true`）
- 仅管理员可写（`write: false`）— 通过云函数写入

**索引**：
| 索引名称 | 字段 | 方向 | 说明 |
|----------|------|------|------|
| `idx_is_active` | `is_active` | 1 | 查询活跃学生 |
| `idx_group_name` | `group_name` | 1 | 按小组查询 |
| `idx_created_at` | `created_at` | -1 | 按创建时间排序 |

### 5.2 集合：`duty_schedules`（排班表）

| 字段名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| `_id` | string | 自动 | 记录ID |
| `date` | string | 是 | 排班日期（格式：YYYY-MM-DD） |
| `weekday` | number | 是 | 星期几（1-7） |
| `week_number` | number | 否 | 学年周次 |
| `duty_type` | string | 是 | 值日类型（如"打扫教室""擦黑板""倒垃圾"） |
| `student_ids` | array | 是 | 值日学生ID列表 \[`student_id1`, `student_id2`] |
| `student_names` | array | 是 | 值日学生姓名列表 \[`name1`, `name2`] |
| `group_name` | string | 否 | 所属小组 |
| `created_by` | string | 自动 | 创建者openid |
| `created_at` | date | 自动 | 创建时间 |
| `updated_at` | date | 自动 | 更新时间 |

**权限设置**：
- 所有用户可读（`read: true`）
- 仅管理员可写（`write: false`）— 通过云函数写入

**索引**：
| 索引名称 | 字段 | 方向 | 说明 |
|----------|------|------|------|
| `idx_date` | `date` | -1 | 按日期查询排班（复合查询关键字段） |
| `idx_week_number` | `week_number` | 1 | 按周次查询 |
| `idx_date_duty_type` | `date` + `duty_type` | 1, 1 | 复合索引：按日期+值日类型查询 |
| `idx_student_ids` | `student_ids` | 1 | 按值日学生查询 |

### 5.3 集合：`duty_records`（值日记录/签到表）

| 字段名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| `_id` | string | 自动 | 记录ID |
| `schedule_id` | string | 是 | 关联的排班ID |
| `student_id` | string | 是 | 学生ID |
| `date` | string | 是 | 值日日期（YYYY-MM-DD） |
| `duty_type` | string | 是 | 值日类型 |
| `status` | string | 是 | 状态：`pending`/`checked_in`/`completed`/`absent` |
| `check_in_time` | date | 否 | 签到时间 |
| `complete_time` | date | 否 | 完成时间 |
| `remark` | string | 否 | 备注 |
| `created_at` | date | 自动 | 创建时间 |
| `updated_at` | date | 自动 | 更新时间 |

**权限设置**：
- 所有用户可读（`read: true`）
- 用户可写入自己的签到记录（`write: true`）
- 通过云函数创建初始记录

**索引**：
| 索引名称 | 字段 | 方向 | 说明 |
|----------|------|------|------|
| `idx_schedule_id` | `schedule_id` | 1 | 按排班ID查询 |
| `idx_student_id_date` | `student_id` + `date` | 1, -1 | 复合索引：查询某学生的值日记录 |
| `idx_date_status` | `date` + `status` | -1, 1 | 复合索引：按日期和状态查询 |
| `idx_status` | `status` | 1 | 按状态过滤 |

### 5.4 集合：`duty_templates`（排班模板 — 可选）

| 字段名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| `_id` | string | 自动 | 记录ID |
| `name` | string | 是 | 模板名称 |
| `duty_types` | array | 是 | 值日类型列表 |
| `students_per_duty` | number | 是 | 每项值日人数 |
| `cycle_type` | string | 是 | 轮换类型：`daily`/`weekly` |
| `is_default` | boolean | 否 | 是否为默认模板 |
| `created_by` | string | 自动 | 创建者openid |
| `created_at` | date | 自动 | 创建时间 |

**权限设置**：同 students 表，所有用户可读，仅管理员通过云函数可写。

## 六、云函数设计

### 6.1 云函数列表

| 云函数名称 | 说明 | 主要功能 |
|------------|------|----------|
| `dutyManage` | 排班管理云函数 | 生成排班、查询排班、编辑排班 |
| `studentManage` | 学生管理云函数 | 增删改查学生 |
| `dutyRecord` | 值日记录云函数 | 签到、完成确认、查询记录 |
| `getOpenId` | 获取用户身份 | 获取当前用户openid |

### 6.2 云函数 `dutyManage`

```javascript
// 入口：根据 event.type 分发
// type: 'generateSchedule'  — 自动生成排班
// type: 'getScheduleByDate' — 按日期查询排班
// type: 'getScheduleByWeek' — 按周次查询排班
// type: 'updateSchedule'    — 手动编辑排班
// type: 'deleteSchedule'    — 删除排班
```

### 6.3 云函数 `studentManage`

```javascript
// 入口：根据 event.type 分发
// type: 'getStudentList'    — 获取学生列表
// type: 'addStudent'        — 添加学生
// type: 'addStudentsBatch'  — 批量导入学生
// type: 'updateStudent'     — 编辑学生信息
// type: 'deleteStudent'     — 删除学生
// type: 'toggleActive'      — 切换学生排班参与状态
```

### 6.4 云函数 `dutyRecord`

```javascript
// 入口：根据 event.type 分发
// type: 'checkIn'           — 签到
// type: 'confirmComplete'   — 确认完成
// type: 'getMyRecords'      — 查询我的值日记录
// type: 'getRecordsByDate'  — 按日期查询记录
// type: 'getStatistics'     — 获取值日统计
```

### 6.5 云函数 `getOpenId`

复用已有模板中的 getOpenId 逻辑，获取当前用户的 openid 用于身份识别。

## 七、排班算法逻辑

### 7.1 自动排班（随机模式）
1. 获取所有 `is_active = true` 的学生列表
2. 根据模板配置的 `duty_types` 和 `students_per_duty` 确定每项值日人数
3. 从学生列表中随机抽取，不重复分配
4. 如果学生总数 > 所有值日岗位数，未被分配的学生轮空
5. 生成并写入 `duty_schedules` 和 `duty_records`

### 7.2 自动排班（轮换模式）
1. 获取所有活跃学生列表和已排班历史
2. 优先分配上次未排班或排班次数最少的学生
3. 根据周期（日/周）自动轮换
4. 生成并写入数据库

## 八、tabBar 配置

```json
{
  "tabBar": {
    "color": "#999999",
    "selectedColor": "#07c160",
    "backgroundColor": "#ffffff",
    "list": [
      {
        "pagePath": "pages/index/index",
        "text": "值日看板",
        "iconPath": "images/icons/home.png",
        "selectedIconPath": "images/icons/home-active.png"
      },
      {
        "pagePath": "pages/schedule/schedule",
        "text": "排班管理",
        "iconPath": "images/icons/schedule.png",
        "selectedIconPath": "images/icons/schedule-active.png"
      },
      {
        "pagePath": "pages/my/my",
        "text": "我的",
        "iconPath": "images/icons/my.png",
        "selectedIconPath": "images/icons/my-active.png"
      }
    ]
  }
}
```

## 九、小程序配置文件变更

### app.json 新增页面
```json
{
  "pages": [
    "pages/index/index",
    "pages/schedule/schedule",
    "pages/students/students",
    "pages/record/record",
    "pages/history/history",
    "pages/my/my"
  ]
}
```

### app.js 环境配置
```javascript
// 云环境 ID 配置
env: "cloud1-d8grrzh8f803ee86c"
```

## 十、实施步骤（引导）

### 第1步：开通云开发
在微信开发者工具中，点击顶部工具栏「云开发」按钮，开通云开发能力。

### 第2步：创建数据库集合
在云开发控制台 → 数据库模块，创建以下集合：
1. `students` — 设置权限为「所有用户可读，仅管理员可写」
2. `duty_schedules` — 设置权限为「所有用户可读，仅管理员可写」
3. `duty_records` — 设置权限为「所有用户可读，仅管理员可写」
4. `duty_templates` — 设置权限为「所有用户可读，仅管理员可写」

### 第3步：创建并上传云函数
在 `cloudfunctions/` 目录下创建：
1. `dutyManage/` — 排班管理云函数
2. `studentManage/` — 学生管理云函数
3. `dutyRecord/` — 值日记录云函数

每个云函数包含 `index.js`、`package.json`、`config.json`，右键选择「上传并部署-云端安装依赖」。

### 第4步：编写小程序前端页面
按页面路由设计依次实现各页面。

### 第5步：配置 app.js 中的云环境 ID
将 `miniprogram/app.js` 中 `globalData.env` 设置为 `wxe4cb560b275e3778`。

## 十一、What Changes

- 新建 3 个云函数：`dutyManage`、`studentManage`、`dutyRecord`
- 新建 4 个数据库集合：`students`、`duty_schedules`、`duty_records`、`duty_templates`
- 新建 5 个页面：`schedule`、`students`、`record`、`history`、`my`
- 修改 `app.json`：添加页面路由和 tabBar 配置
- 修改 `app.js`：配置云环境 ID
- 复用已有 `getOpenId` 逻辑

## 十二、Impact

- 影响页面：首页 `pages/index/index` 需要改造为值日看板
- 影响配置：`app.json`、`app.js`
- 新增依赖：无（全部使用微信云开发原生 API）