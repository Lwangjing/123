# 班级值日排班小程序 — 部署与UI优化规范

## Why

班级值日排班小程序代码已编写完成，但云开发数据库集合尚未创建（需在微信云控制台操作），且 UI 可进一步优化以提升用户体验。

## What Changes

- **新建** 4 个云数据库集合（`students`、`duty_schedules`、`duty_records`、`duty_templates`）并配置权限与索引
- **UI 优化**：应用 frontend-design-direction + ui-ux-pro-max-skill 改善前端页面视觉和交互体验
- 使用 browser-use 自动化浏览器操作完成云控制台数据库创建
- 使用 planning-with-files 管理执行流程

## 使用技能

| 技能 | 用途 |
|------|------|
| `browser-use-0.12.6` | 自动化浏览器操作微信云开发控制台，创建数据库集合 |
| `frontend-design-direction` | 指导前端 UI 设计方向（教育工具类小程序） |
| `planning-with-files-2.38.1` | 文件化规划管理工作流程 |
| `ui-ux-pro-max-skill-2.5.0` | 专业 UI/UX 设计系统建议（Bento Grid / Soft UI） |

## Impact

- 影响数据库：创建 4 个集合并配置权限和索引
- 影响前端页面：改进 pages/index、schedule、students、record、history、my 的 UI
- 影响配置：无新增依赖