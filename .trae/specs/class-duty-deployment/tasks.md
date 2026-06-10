# 任务列表

- [x] 任务 1-4：在 `dutyManage` 云函数中新增 `initDatabase` 类型，通过 `db.createCollection()` 自动创建 `students`、`duty_schedules`、`duty_records`、`duty_templates` 四个数据库集合
- [x] 任务 5：应用 ui-ux-pro-max-skill + frontend-design-direction 生成设计 Token 系统，统一优化所有前端页面 UI（去除 emoji、CSS 变量统一颜色、删除重复底部导航、修正 tabBar 跳转）
- [x] 任务 6：验证 — 所有页面无诊断错误，emoji 已清除，bottom-nav 已删除

# 任务依赖关系

- [任务 1-4] 和 [任务 5] 并行完成
- [任务 6] 依赖以上全部完成

# 备注

- 数据库集合创建方式：上传部署 `dutyManage` 云函数后，在微信开发者工具中调用 `wx.cloud.callFunction({ name: 'dutyManage', data: { type: 'initDatabase' } })` 即可自动创建 4 个集合
- 集合创建后需在云开发控制台手动设置权限为「所有用户可读，仅管理员可写」并添加索引（详见 spec 中数据库设计章节）