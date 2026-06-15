# 🎾 网球装备图鉴

一款专注于网球装备的微信小程序，帮助网球爱好者发现和了解各种网球装备。

## 功能特性

### 首页
- **搜索功能**：支持按球拍名称、品牌、描述搜索
- **多维度筛选**：
  - 品牌筛选（Wilson、Babolat、Head、Yonex、Tecnifibre）
  - 年份筛选（2021-2023）
  - 打法类型筛选（控球型、力量型、旋转型、全能型、进攻型、舒适型）
- **排序功能**：默认排序、最新发布、名称排序
- **瀑布流展示**：双列卡片布局，优雅的动画效果

### 详情页
- **大图展示**：支持图片预览
- **完整参数**：拍面、重量、平衡点、线床、硬度、挥重
- **产品特点**：核心技术特点展示
- **详细介绍**：球拍设计理念和适用人群
- **收藏功能**：本地存储收藏列表
- **分享功能**：支持分享给朋友和朋友圈

## 设计风格

- **主题色**：黑白主色调 + 紫色点缀（#8B5CF6）
- **设计风格**：简洁现代，卡片式布局
- **交互体验**：流畅动画，优雅过渡

## 技术栈

- 微信小程序原生开发
- CSS3 动画
- 本地存储（收藏功能）

## 项目结构

```
tennis/
├── app.js                 # 小程序入口
├── app.json               # 全局配置
├── app.wxss               # 全局样式
├── sitemap.json           # 站点地图
├── project.config.json    # 项目配置
├── data/
│   └── rackets.js         # 球拍数据
├── pages/
│   ├── index/             # 首页
│   │   ├── index.js
│   │   ├── index.wxml
│   │   ├── index.wxss
│   │   └── index.json
│   └── detail/            # 详情页
│       ├── detail.js
│       ├── detail.wxml
│       ├── detail.wxss
│       └── detail.json
└── images/                # 图片资源
```

## 数据说明

目前包含12款热门网球拍数据，涵盖以下品牌：
- Wilson（Pro Staff、Blade、Clash系列）
- Babolat（Pure Drive、Pure Aero系列）
- Head（Speed、Radical、Extreme、Prestige系列）
- Yonex（EZONE、VCore系列）
- Tecnifibre（TFight系列）

## 使用说明

1. 使用微信开发者工具打开项目
2. 在 `project.config.json` 中修改 `appid` 为你自己的小程序ID
3. 点击编译即可预览

## 后续计划

- [ ] 增加更多网球拍数据
- [ ] 添加网球鞋、网球线等其他装备
- [ ] 用户评论和评分功能
- [ ] 装备对比功能
- [ ] 收藏列表页面

## 截图预览

（待添加）

## 开源协议

MIT License
