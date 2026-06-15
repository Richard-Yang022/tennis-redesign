# 版本记录

## v1.4.0 (2026-04-28)
- 集成BSD Tennis API (tennis.bzzoiro.com)
  - 添加API服务层 (bsdTennisApi.js)
  - 扩展Player模型：胜率、胜负场次、冠军数、ACE球、双误、一发得分率、破发点转化率
  - 创建数据同步服务 (syncService.js)
  - 创建手动同步API接口 (/api/sync/sync)
  - 创建同步状态查询接口 (/api/sync/sync-status)
- 定时任务改造
  - 修改scheduler.js同时支持原有爬取和BSD API同步
  - BSD同步每6小时执行一次
- 前端列表页重新设计
  - 显示真实胜率（替代随机数据）
  - 添加近期状态标签（火热/良好/平稳/低迷）
  - 显示赛季胜负记录
- 前端球员详情页重新设计
  - Hero区域添加胜率展示
  - 新增赛季统计卡片（胜率高亮、冠军、ACE、双误、一发得分率、破发点转化）
  - 显示数据更新时间

## v1.3.0 (2026-04-24)
- 修复底部footer贴底样式问题
  - 添加flex布局使footer始终贴底
- 对调tab位置：球员在前，装备在后
  - 修改index.html PC端和移动端导航
  - 修改players.html、rackets.html、profile.html底部导航

## v1.2.0 (2026-04-24)
- 修复球员详情页无法加载数据的问题
  - 修复innerHTML覆盖img元素导致null错误
  - 移除重复声明的playerNameMap导致SyntaxError
  - 添加main.js引用以提供getPlayerChineseName函数
  - 调整后端路由顺序避免路由冲突
  - 添加MongoDB ObjectId格式验证
- 修复球员列表显示问题
  - 导出getCountryISOCode函数修复API 500错误
  - 修复移动端头像显示问题
  - 修复球员ID传递问题

## v1.1.0 (2026-04-24)
- 添加国旗图片显示（使用flagcdn.com）
- 修复express-rate-limit验证错误
- 修复git推送credential helper冲突

## v1.0.0 (初始版本)
- 基础功能实现
