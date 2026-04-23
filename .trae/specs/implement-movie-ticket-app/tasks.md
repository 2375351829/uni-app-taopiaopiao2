# Tasks

## Phase 0: 文档一致性校验

- [x] Task 0.1: 执行设计文档一致性校验
  - [x] SubTask 0.1.1: 校验数据模型与 API 接口字段名/类型一致性
  - [x] SubTask 0.1.2: 校验选座购票流程与订单状态流转逻辑一致性
  - [x] SubTask 0.1.3: 校验配色/间距/圆角规范在各页面描述中的一致性
  - [x] SubTask 0.1.4: 校验 RBAC 权限矩阵与菜单/按钮权限定义的一致性
  - [x] SubTask 0.1.5: 校验测试数据与数据库表结构的匹配度
  - [x] SubTask 0.1.6: 输出校验报告，记录发现的问题与调整方案

## Phase 1: 项目基础架构搭建

- [x] Task 1.1: 迁移静态资源到 static/ 目录
  - [x] SubTask 1.1.1: 创建 static/ 子目录结构（posters/、cinemas/、icons/、banners/、actors/、directors/、still_photos/）
  - [x] SubTask 1.1.2: 复制设计文档 assets/ 下所有图片素材到对应 static/ 子目录
  - [x] SubTask 1.1.3: 验证所有资源文件路径可正确访问

- [x] Task 1.2: 配置全局主题与样式体系
  - [x] SubTask 1.2.1: 修改 uni.scss，定义品牌主色、辅助色、点缀色、中性色、功能色变量
  - [x] SubTask 1.2.2: 定义全局渐变规范变量（首页头部渐变、购票按钮渐变等）
  - [x] SubTask 1.2.3: 定义全局间距、圆角、阴影规范变量
  - [x] SubTask 1.2.4: 修改 App.vue，引入全局公共样式

- [x] Task 1.3: 配置页面路由与 TabBar
  - [x] SubTask 1.3.1: 修改 pages.json，注册所有页面路由（首页、影片列表/详情、影院列表/详情、选座购票流程页、我的、搜索、订单等）
  - [x] SubTask 1.3.2: 配置底部 TabBar（电影、影院、发现、我的），设置图标路径与选中色
  - [x] SubTask 1.3.3: 配置全局导航栏样式

- [x] Task 1.4: 配置 manifest.json
  - [x] SubTask 1.4.1: 配置微信小程序 appid 与权限
  - [x] SubTask 1.4.2: 配置腾讯地图 SDK 权限声明
  - [x] SubTask 1.4.3: 配置定位权限声明

- [x] Task 1.5: 建立项目目录结构
  - [x] SubTask 1.5.1: 创建 pages/ 子目录（movie/、cinema/、discover/、mine/、search/、order/、seat/）
  - [x] SubTask 1.5.2: 创建 components/ 目录（common/、movie/、cinema/、order/）
  - [x] SubTask 1.5.3: 创建 api/ 目录（modules/ 子目录按业务模块划分）
  - [x] SubTask 1.5.4: 创建 store/ 目录（Vuex/Pinia 状态管理）
  - [x] SubTask 1.5.5: 创建 utils/ 目录（request.js、auth.js、location.js、format.js 等）

- [x] Task 1.6: 搭建基础工具模块
  - [x] SubTask 1.6.1: 实现 api/request.js（统一请求封装，含 Token 拦截、错误处理）
  - [x] SubTask 1.6.2: 实现 utils/auth.js（Token 存取、登录状态判断）
  - [x] SubTask 1.6.3: 实现 utils/location.js（定位获取、默认坐标、缓存策略）
  - [x] SubTask 1.6.4: 实现 utils/format.js（日期格式化、距离格式化、金额格式化）
  - [x] SubTask 1.6.5: 实现 store/index.js（全局状态管理，含用户信息、定位信息）

## Phase 2: 公共组件开发

- [x] Task 2.1: 开发导航栏组件
  - [x] SubTask 2.1.1: 实现渐变导航栏组件（城市选择+搜索框+日签/消息图标）
  - [x] SubTask 2.1.2: 实现吸顶效果（滚动超过阈值切换精简模式，白色背景固定顶部）
  - [x] SubTask 2.1.3: 实现过渡动画（300ms 平滑切换）

- [x] Task 2.2: 开发影片卡片组件
  - [x] SubTask 2.2.1: 实现热映影片卡片（海报+名称+评分+购票渐变按钮）
  - [x] SubTask 2.2.2: 实现即将上映影片卡片（海报+名称+上映日期+想看人数+想看渐变按钮）
  - [x] SubTask 2.2.3: 实现影片列表卡片（横向海报+影片信息+评分+购票/想看按钮）

- [x] Task 2.3: 开发影院卡片组件
  - [x] SubTask 2.3.1: 实现影院列表卡片（封面+名称+评分+地址+距离+在映影片标签）

- [x] Task 2.4: 开发通用 UI 组件
  - [x] SubTask 2.4.1: 实现渐变按钮组件（支持多种渐变方案）
  - [x] SubTask 2.4.2: 实现评分显示组件（数字评分+星级）
  - [x] SubTask 2.4.3: 实现搜索框组件（半透明胶囊形+搜索图标）
  - [x] SubTask 2.4.4: 实现加载状态组件（品牌粉色加载动画）
  - [x] SubTask 2.4.5: 实现空状态组件（无数据提示）
  - [x] SubTask 2.4.6: 实现标签组件（影片类型标签、状态标签）

## Phase 3: 核心 Tab 页面开发

- [x] Task 3.1: 开发首页（电影 Tab）
  - [x] SubTask 3.1.1: 实现首页整体纵向滚动布局
  - [x] SubTask 3.1.2: 实现 Banner 轮播区（自动循环+手势滑动+指示器）
  - [x] SubTask 3.1.3: 实现功能金刚区（2行宫格8个入口，面性图标+文字标签）
  - [x] SubTask 3.1.4: 实现正在热映区（横向滑动卡片列表+购票按钮）
  - [x] SubTask 3.1.5: 实现即将上映区（横向滑动卡片列表+想看按钮）
  - [x] SubTask 3.1.6: 实现影视互动/动态内容区
  - [x] SubTask 3.1.7: 实现精选推荐区（换一换功能）
  - [x] SubTask 3.1.8: 实现下拉刷新交互
  - [x] SubTask 3.1.9: 接入首页 API 数据（轮播图、热映列表、即将上映列表）

- [x] Task 3.2: 开发影院列表页（影院 Tab）
  - [x] SubTask 3.2.1: 实现影院列表布局（区域筛选+影院卡片列表）
  - [x] SubTask 3.2.2: 实现地图视图模式（腾讯地图组件+影院标记+底部卡片联动）
  - [x] SubTask 3.2.3: 实现列表/地图视图切换
  - [x] SubTask 3.2.4: 实现距离排序（基于定位计算距离）
  - [x] SubTask 3.2.5: 接入影院列表 API 数据

- [x] Task 3.3: 开发发现页（发现 Tab）
  - [x] SubTask 3.3.1: 实现发现页布局（影评精选+热门话题+影视资讯信息流）
  - [x] SubTask 3.3.2: 实现内容卡片（封面图+标题+摘要+互动数据）
  - [x] SubTask 3.3.3: 接入发现页 API 数据

- [x] Task 3.4: 开发我的页面（我的 Tab）
  - [x] SubTask 3.4.1: 实现用户信息卡片（渐变头部+头像+昵称+VIP标识）
  - [x] SubTask 3.4.2: 实现功能入口列表（我的订单、优惠券、想看列表、观影记录、意见反馈、关于我们、设置）
  - [x] SubTask 3.4.3: 实现未登录状态展示与登录引导
  - [x] SubTask 3.4.4: 实现管理入口按钮（超级用户可见）

## Phase 4: 功能页面开发

- [x] Task 4.1: 开发影片列表页
  - [x] SubTask 4.1.1: 实现分类筛选（类型：动作/喜剧/科幻等）
  - [x] SubTask 4.1.2: 实现排序方式切换（热度/评分/上映时间）
  - [x] SubTask 4.1.3: 实现影片卡片列表（分页加载）
  - [x] SubTask 4.1.4: 接入影片列表 API 数据

- [x] Task 4.2: 开发影片详情页
  - [x] SubTask 4.2.1: 实现基础信息区（海报+名称+评分+时长+类型+上映日期）
  - [x] SubTask 4.2.2: 实现演职人员区（导演+主演横向滑动列表）
  - [x] SubTask 4.2.3: 实现剧情简介区（展开/收起交互）
  - [x] SubTask 4.2.4: 实现剧照画廊区（横向滑动）
  - [x] SubTask 4.2.5: 实现用户短评列表
  - [x] SubTask 4.2.6: 实现想看按钮（渐变样式+状态切换）
  - [x] SubTask 4.2.7: 实现立即购票按钮（渐变样式+跳转选影院页）
  - [x] SubTask 4.2.8: 接入影片详情 API 数据

- [x] Task 4.3: 开发选座购票流程页面
  - [x] SubTask 4.3.1: 实现选择影院页（按距离排序影院列表+今日排片概览）
  - [x] SubTask 4.3.2: 实现选择场次页（横向日期滑动7天+场次列表+影厅类型+票价）
  - [x] SubTask 4.3.3: 实现选座页（银幕指示+座位矩阵图+已选信息+总价+确认按钮）
  - [x] SubTask 4.3.4: 实现座位矩阵交互（可选/已售/已选/不可选状态+最多4座+情侣座逻辑）
  - [x] SubTask 4.3.5: 实现确认订单页（影片摘要+影院场次+座位+票价明细+优惠券选择+手机号+提交按钮）
  - [x] SubTask 4.3.6: 实现模拟支付流程（15分钟倒计时+支付成功+取票码生成）
  - [x] SubTask 4.3.7: 接入选座购票相关 API 数据

- [x] Task 4.4: 开发影院详情页
  - [x] SubTask 4.4.1: 实现影院基本信息区（名称+地址+电话+营业时间+评分）
  - [x] SubTask 4.4.2: 实现影厅配置列表
  - [x] SubTask 4.4.3: 实现在映影片列表（各影片当日排片场次）
  - [x] SubTask 4.4.4: 实现影院地图定位与一键导航
  - [x] SubTask 4.4.5: 实现影院服务设施标签
  - [x] SubTask 4.4.6: 接入影院详情 API 数据

- [x] Task 4.5: 开发搜索页面
  - [x] SubTask 4.5.1: 实现搜索框与搜索交互
  - [x] SubTask 4.5.2: 实现搜索历史（本地缓存+清除功能）
  - [x] SubTask 4.5.3: 实现热门搜索标签
  - [x] SubTask 4.5.4: 实现搜索结果页（影片结果+影院结果 Tab 切换）
  - [x] SubTask 4.5.5: 接入搜索 API 数据

- [x] Task 4.6: 开发订单相关页面
  - [x] SubTask 4.6.1: 实现订单列表页（多状态 Tab：待支付/待使用/已完成/退款）
  - [x] SubTask 4.6.2: 实现订单详情页（影片信息+场次+座位+金额明细+取票码）
  - [x] SubTask 4.6.3: 实现取消订单与退款操作
  - [x] SubTask 4.6.4: 接入订单 API 数据

- [x] Task 4.7: 开发用户认证页面
  - [x] SubTask 4.7.1: 实现登录页（手机号+密码/验证码登录）
  - [x] SubTask 4.7.2: 实现注册页（手机号+验证码+密码）
  - [x] SubTask 4.7.3: 接入认证 API（登录/注册/Token 管理）

- [x] Task 4.8: 开发我的子页面
  - [x] SubTask 4.8.1: 实现优惠券列表页（可用/已过期 Tab）
  - [x] SubTask 4.8.2: 实现想看列表页
  - [x] SubTask 4.8.3: 实现个人信息修改页
  - [x] SubTask 4.8.4: 实现设置页（退出登录+管理入口）

## Phase 5: 后端 API 服务开发

- [x] Task 5.1: 搭建后端项目基础
  - [x] SubTask 5.1.1: 初始化 Node.js 项目（package.json + Express + 基础中间件）
  - [x] SubTask 5.1.2: 配置数据库连接（MySQL + Sequelize ORM）
  - [x] SubTask 5.1.3: 实现统一响应格式与错误处理中间件
  - [x] SubTask 5.1.4: 实现 JWT 鉴权中间件
  - [x] SubTask 5.1.5: 实现 CORS 跨域配置
  - [x] SubTask 5.1.6: 实现文件上传中间件（multer）

- [x] Task 5.2: 实现数据库模型与迁移
  - [x] SubTask 5.2.1: 创建全部 24 张数据表的 Sequelize 模型
  - [x] SubTask 5.2.2: 建立模型关联关系（一对多、多对多）
  - [x] SubTask 5.2.3: 编写数据库初始化脚本（建表+预置角色+测试数据导入）

- [x] Task 5.3: 实现用户认证 API
  - [x] SubTask 5.3.1: POST /api/auth/send-code（发送模拟验证码）
  - [x] SubTask 5.3.2: POST /api/auth/register（手机号注册）
  - [x] SubTask 5.3.3: POST /api/auth/login（密码登录）
  - [x] SubTask 5.3.4: POST /api/auth/sms-login（验证码登录）
  - [x] SubTask 5.3.5: POST /api/auth/refresh-token（刷新 Token）

- [x] Task 5.4: 实现电影模块 API
  - [x] SubTask 5.4.1: GET /api/movie/now-playing（热映列表）
  - [x] SubTask 5.4.2: GET /api/movie/coming-soon（即将上映列表）
  - [x] SubTask 5.4.3: GET /api/movie/:id（电影详情）
  - [x] SubTask 5.4.4: GET /api/movie/search（搜索电影）
  - [x] SubTask 5.4.5: GET /api/movie/list（按类型/排序筛选）
  - [x] SubTask 5.4.6: POST /api/movie/:id/wish（想看/取消想看）
  - [x] SubTask 5.4.7: GET/POST /api/movie/:id/reviews（短评列表/提交短评）

- [x] Task 5.5: 实现影院模块 API
  - [x] SubTask 5.5.1: GET /api/cinema/list（影院列表）
  - [x] SubTask 5.5.2: GET /api/cinema/nearby（附近影院+距离计算）
  - [x] SubTask 5.5.3: GET /api/cinema/:id（影院详情）
  - [x] SubTask 5.5.4: GET /api/cinema/:id/schedules（影院排片）
  - [x] SubTask 5.5.5: GET /api/cinema/:id/movies（影院在映影片）

- [x] Task 5.6: 实现排片与选座 API
  - [x] SubTask 5.6.1: GET /api/schedule/list（排片场次列表）
  - [x] SubTask 5.6.2: GET /api/schedule/:id/seats（座位状态）
  - [x] SubTask 5.6.3: POST /api/schedule/:id/seats/lock（锁定座位）
  - [x] SubTask 5.6.4: POST /api/schedule/:id/seats/unlock（释放座位）

- [x] Task 5.7: 实现订单模块 API
  - [x] SubTask 5.7.1: POST /api/order/create（创建订单）
  - [x] SubTask 5.7.2: GET /api/order/available-coupons（可用优惠券）
  - [x] SubTask 5.7.3: POST /api/order/:id/pay（模拟支付）
  - [x] SubTask 5.7.4: POST /api/order/:id/cancel（取消订单）
  - [x] SubTask 5.7.5: GET /api/order/:id（订单详情）
  - [x] SubTask 5.7.6: GET /api/order/list（订单列表）

- [x] Task 5.8: 实现优惠券与首页 API
  - [x] SubTask 5.8.1: GET /api/coupon/my（我的优惠券）
  - [x] SubTask 5.8.2: POST /api/coupon/:id/receive（领取优惠券）
  - [x] SubTask 5.8.3: GET /api/home/banners（轮播图）
  - [x] SubTask 5.8.4: GET /api/home/hot-movies（热映推荐）
  - [x] SubTask 5.8.5: GET /api/home/coming-movies（即将上映推荐）

- [x] Task 5.9: 实现管理后台 API
  - [x] SubTask 5.9.1: 电影管理 CRUD 接口
  - [x] SubTask 5.9.2: 演职人员管理 CRUD 接口
  - [x] SubTask 5.9.3: 排片管理 CRUD + 冲突检测 + 批量排片接口
  - [x] SubTask 5.9.4: 影院管理 CRUD 接口
  - [x] SubTask 5.9.5: 影厅管理 CRUD 接口
  - [x] SubTask 5.9.6: 订单管理接口（列表+详情+退款+统计）
  - [x] SubTask 5.9.7: 用户管理接口（列表+详情+角色分配+状态管理+VIP）
  - [x] SubTask 5.9.8: 营销活动接口（优惠券 CRUD + 轮播图 CRUD + 发放优惠券）
  - [x] SubTask 5.9.9: 系统管理接口（角色+权限+管理员+日志+配置）

## Phase 6: 管理后台开发

- [x] Task 6.1: 搭建管理后台基础框架
  - [x] SubTask 6.1.1: 实现三栏布局（顶部导航+左侧菜单+右侧内容区）
  - [x] SubTask 6.1.2: 实现登录页与权限验证
  - [x] SubTask 6.1.3: 实现动态菜单渲染（基于角色权限）
  - [x] SubTask 6.1.4: 实现路由守卫与 Token 管理

- [x] Task 6.2: 开发仪表盘
  - [x] SubTask 6.2.1: 实现数据统计卡片（今日票房/订单/观影人次/上座率/活跃用户/新增用户）
  - [x] SubTask 6.2.2: 实现图表区域（折线图+饼图+柱状图+排行榜）

- [x] Task 6.3: 开发影视管理页面
  - [x] SubTask 6.3.1: 电影列表页（搜索+筛选+表格+分页）
  - [x] SubTask 6.3.2: 新增/编辑电影页（表单+图片上传+演职人员关联）
  - [x] SubTask 6.3.3: 导演管理页
  - [x] SubTask 6.3.4: 演员管理页
  - [x] SubTask 6.3.5: 排片管理页（列表+新增+冲突检测+批量排片）

- [x] Task 6.4: 开发影院管理页面
  - [x] SubTask 6.4.1: 影院列表页
  - [x] SubTask 6.4.2: 新增/编辑影院页（含地图选点）
  - [x] SubTask 6.4.3: 影厅管理页（含座位布局编辑器）

- [x] Task 6.5: 开发订单管理页面
  - [x] SubTask 6.5.1: 订单列表页（状态标签页+筛选+表格）
  - [x] SubTask 6.5.2: 订单详情页
  - [x] SubTask 6.5.3: 退款处理弹窗

- [x] Task 6.6: 开发用户管理页面
  - [x] SubTask 6.6.1: 用户列表页
  - [x] SubTask 6.6.2: 用户详情/编辑页（含角色分配弹窗）
  - [x] SubTask 6.6.3: VIP 管理页

- [x] Task 6.7: 开发营销活动页面
  - [x] SubTask 6.7.1: 优惠券管理页（CRUD+发放）
  - [x] SubTask 6.7.2: 轮播图管理页（CRUD）

- [x] Task 6.8: 开发系统管理页面
  - [x] SubTask 6.8.1: 角色管理页（列表+权限树配置）
  - [x] SubTask 6.8.2: 权限管理页
  - [x] SubTask 6.8.3: 管理员账号管理页
  - [x] SubTask 6.8.4: 操作日志页
  - [x] SubTask 6.8.5: 系统设置页

## Phase 7: 联调与优化

- [x] Task 7.1: 前后端联调
  - [x] SubTask 7.1.1: 前端 API 层对接后端接口
  - [x] SubTask 7.1.2: 全流程功能测试（注册登录→浏览→选座→下单→支付→查看订单）
  - [x] SubTask 7.1.3: 管理后台全流程测试

- [x] Task 7.2: 性能与体验优化
  - [x] SubTask 7.2.1: 图片懒加载与压缩
  - [x] SubTask 7.2.2: 列表分页与虚拟滚动优化
  - [x] SubTask 7.2.3: 页面过渡动画调优
  - [x] SubTask 7.2.4: 小程序分包配置

# Task Dependencies

- [Task 1.1 ~ 1.6] 全部依赖 [Task 0.1] 文档校验完成
- [Task 2.1 ~ 2.4] 依赖 [Task 1.2] 主题样式和 [Task 1.5] 目录结构
- [Task 3.1 ~ 3.4] 依赖 [Task 2.1 ~ 2.4] 公共组件
- [Task 4.1 ~ 4.8] 依赖 [Task 3.1 ~ 3.4] Tab 页面和 [Task 2.1 ~ 2.4] 公共组件
- [Task 5.1 ~ 5.9] 可与前端开发并行，但 [Task 7.1] 联调依赖后端完成
- [Task 6.1 ~ 6.8] 依赖 [Task 5.1 ~ 5.9] 后端 API
- [Task 7.1 ~ 7.2] 依赖全部前端和后端任务完成
