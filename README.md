# 淘票票风格电影购票小程序（uni-app）

基于 uni-app 开发的电影购票小程序，复刻淘票票主要购票流程，包含移动端与 Node.js 服务端。

## 功能

- 首页、电影列表、电影详情、影院列表、选座购票
- 服务端 API：Express + Sequelize + MySQL，含 JWT 鉴权与后台管理页面

## 目录结构

| 路径 | 说明 |
| --- | --- |
| `pages/` | 页面（首页、电影、影院、购票） |
| `components/` | 公共组件 |
| `api/` | 接口封装 |
| `store/` | 状态管理 |
| `server/` | Node.js 服务端（Express + MySQL） |
| `uniCloud-aliyun/` | uniCloud 云函数 |
| `淘票票风格电影购票小程序设计文档/` | 设计文档 |

## 运行

1. 用 HBuilderX 导入项目，运行到微信开发者工具
2. 启动服务端：

```bash
cd server
npm install
cp .env.example .env   # 按实际情况配置数据库
npm run init-db
npm run dev
```
