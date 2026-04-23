require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') })
const bcrypt = require('bcryptjs')
const { sequelize, Role, Permission, RolePermission, Admin, User, Movie, Director, Actor, MovieDirector, MovieActor, MovieImage, Cinema, Hall, Seat, Schedule, ScheduleSeat, Banner, Coupon, UserCoupon, Review, WishList, OperationLog } = require('../models')

const init = async () => {
  try {
    await sequelize.sync({ force: true })
    console.log('数据库表创建完成')

    const roles = await Role.bulkCreate([
      { role_name: '普通用户', role_code: 'USER', description: '基础浏览与购票权限' },
      { role_name: 'VIP用户', role_code: 'VIP', description: '享受票价折扣与专属活动' },
      { role_name: '超级用户', role_code: 'SUPER_USER', description: '具备部分管理侧入口权限' },
      { role_name: '影视管理员', role_code: 'MOVIE_ADMIN', description: '影视内容与排片管理' },
      { role_name: '管理员', role_code: 'ADMIN', description: '系统基础管理与用户管理' },
      { role_name: '超级管理员', role_code: 'SUPER_ADMIN', description: '最高权限，完全控制' }
    ])

    const permissions = await Permission.bulkCreate([
      { permission_name: '仪表盘', permission_code: 'dashboard:view', type: 1, sort_order: 1 },
      { permission_name: '影视管理', permission_code: 'movie:view', type: 1, sort_order: 2 },
      { permission_name: '添加电影', permission_code: 'movie:add', type: 2, parent_id: 2 },
      { permission_name: '编辑电影', permission_code: 'movie:edit', type: 2, parent_id: 2 },
      { permission_name: '删除电影', permission_code: 'movie:delete', type: 2, parent_id: 2 },
      { permission_name: '影院管理', permission_code: 'cinema:view', type: 1, sort_order: 3 },
      { permission_name: '添加影院', permission_code: 'cinema:add', type: 2, parent_id: 6 },
      { permission_name: '编辑影院', permission_code: 'cinema:edit', type: 2, parent_id: 6 },
      { permission_name: '删除影院', permission_code: 'cinema:delete', type: 2, parent_id: 6 },
      { permission_name: '排片管理', permission_code: 'schedule:view', type: 1, sort_order: 4 },
      { permission_name: '添加排片', permission_code: 'schedule:add', type: 2, parent_id: 10 },
      { permission_name: '订单管理', permission_code: 'order:view', type: 1, sort_order: 5 },
      { permission_name: '订单退款', permission_code: 'order:refund', type: 2, parent_id: 12 },
      { permission_name: '用户管理', permission_code: 'user:view', type: 1, sort_order: 6 },
      { permission_name: '编辑用户', permission_code: 'user:edit', type: 2, parent_id: 14 },
      { permission_name: '营销活动', permission_code: 'marketing:view', type: 1, sort_order: 7 },
      { permission_name: '添加优惠券', permission_code: 'coupon:add', type: 2, parent_id: 16 },
      { permission_name: '编辑优惠券', permission_code: 'coupon:edit', type: 2, parent_id: 16 },
      { permission_name: '删除优惠券', permission_code: 'coupon:delete', type: 2, parent_id: 16 },
      { permission_name: '系统管理', permission_code: 'system:view', type: 1, sort_order: 8 },
      { permission_name: '角色管理', permission_code: 'system:role', type: 2, parent_id: 20 },
      { permission_name: '管理员管理', permission_code: 'system:admin', type: 2, parent_id: 20 }
    ])

    const superAdminRole = roles[5]
    const allPermIds = permissions.map(p => p.id)
    for (const pid of allPermIds) {
      await RolePermission.create({ role_id: superAdminRole.id, permission_id: pid })
    }

    const adminRole = roles[4]
    const adminPermIds = permissions.filter(p =>
      ['dashboard:view', 'movie:view', 'movie:add', 'movie:edit', 'movie:delete',
        'cinema:view', 'cinema:add', 'cinema:edit', 'cinema:delete',
        'schedule:view', 'schedule:add', 'order:view', 'order:refund',
        'user:view', 'user:edit', 'marketing:view', 'coupon:add', 'coupon:edit', 'coupon:delete'].includes(p.permission_code)
    ).map(p => p.id)
    for (const pid of adminPermIds) {
      await RolePermission.create({ role_id: adminRole.id, permission_id: pid })
    }

    const movieAdminRole = roles[3]
    const movieAdminPermIds = permissions.filter(p =>
      ['dashboard:view', 'movie:view', 'movie:add', 'movie:edit', 'movie:delete',
        'schedule:view', 'schedule:add', 'marketing:view', 'coupon:add', 'coupon:edit', 'coupon:delete'].includes(p.permission_code)
    ).map(p => p.id)
    for (const pid of movieAdminPermIds) {
      await RolePermission.create({ role_id: movieAdminRole.id, permission_id: pid })
    }

    const hashedPassword = await bcrypt.hash('admin123', 10)
    await Admin.create({ username: 'superadmin', password: hashedPassword, real_name: '超级管理员', role_id: superAdminRole.id })
    await Admin.create({ username: 'admin', password: hashedPassword, real_name: '管理员', role_id: adminRole.id })
    await Admin.create({ username: 'movieadmin', password: hashedPassword, real_name: '影视管理员', role_id: movieAdminRole.id })

    const userHashedPassword = await bcrypt.hash('Test@123456', 10)
    await User.bulkCreate([
      { phone: '13800138001', password: userHashedPassword, nickname: '影迷小王', gender: 1, birthday: '1995-06-15', status: 1 },
      { phone: '13800138002', password: userHashedPassword, nickname: '电影达人', gender: 1, birthday: '1990-03-22', is_vip: 1, vip_expire_time: '2027-03-22', status: 1 },
      { phone: '13800138003', password: userHashedPassword, nickname: 'VIP张三', gender: 2, birthday: '1988-11-08', is_vip: 1, vip_expire_time: '2027-11-08', status: 1 }
    ])

    await Director.bulkCreate([
      { name: '韩寒', nationality: '中国', avatar_url: 'assets/directors/韩寒_头像.jpg', notable_works: '飞驰人生系列、后会无期、乘风破浪', sort_id: 1 },
      { name: '张艺谋', nationality: '中国', avatar_url: 'assets/directors/张艺谋_头像.jpg', notable_works: '活着、英雄、满城尽带黄金甲、影', sort_id: 2 },
      { name: '袁和平', nationality: '中国（香港）', avatar_url: 'assets/directors/袁和平_头像.jpg', notable_works: '卧虎藏龙、黑客帝国、功夫', sort_id: 3 },
      { name: '菲尔·罗德', nationality: '美国', notable_works: '乐高大电影、龙虎少年队', sort_id: 4 },
      { name: '克里斯托弗·米勒', nationality: '美国', notable_works: '乐高大电影、蜘蛛侠：平行宇宙', sort_id: 5 },
      { name: '肖麓西', nationality: '中国', sort_id: 6 },
      { name: '亚伦·霍瓦斯', nationality: '美国', notable_works: '超级马力欧兄弟大电影', sort_id: 7 },
      { name: '迈克尔·杰勒尼克', nationality: '美国', notable_works: '超级马力欧兄弟大电影', sort_id: 8 },
      { name: '大卫·弗兰科尔', nationality: '美国', notable_works: '穿普拉达的女王、时尚女魔头', sort_id: 9 },
      { name: '梁乐民', nationality: '中国（香港）', notable_works: '寒战系列、赤道', sort_id: 10 },
      { name: '郑执', nationality: '中国', sort_id: 11 },
      { name: '季竹青', nationality: '中国', sort_id: 12 },
      { name: '赵建平', nationality: '中国', sort_id: 13 },
      { name: '伍松', nationality: '中国', sort_id: 14 },
      { name: '张淑平', nationality: '中国', sort_id: 15 }
    ])

    await Actor.bulkCreate([
      { name: '沈腾', gender: 1, nationality: '中国', avatar_url: 'assets/actors/沈腾_头像.jpg', notable_works: '夏洛特烦恼、飞驰人生、独行月球', sort_id: 1 },
      { name: '尹正', gender: 1, nationality: '中国', notable_works: '夏洛特烦恼、麻雀', sort_id: 2 },
      { name: '黄景瑜', gender: 1, nationality: '中国', notable_works: '红海行动、结爱·千岁大人的初恋', sort_id: 3 },
      { name: '吴京', gender: 1, nationality: '中国', avatar_url: 'assets/actors/吴京_头像.jpg', notable_works: '战狼系列、流浪地球、长津湖', sort_id: 4 },
      { name: '谢霆锋', gender: 1, nationality: '中国（香港）', notable_works: '新警察故事、线人、怒火·重案', sort_id: 5 },
      { name: '于适', gender: 1, nationality: '中国', notable_works: '封神第一部、长空之王', sort_id: 6 },
      { name: '易烊千玺', gender: 1, nationality: '中国', avatar_url: 'assets/actors/易烊千玺_头像.jpg', notable_works: '少年的你、送你一朵小红花、长津湖', sort_id: 7 },
      { name: '朱一龙', gender: 1, nationality: '中国', notable_works: '人生大事、消失的她、河边的错误', sort_id: 8 },
      { name: '宋佳', gender: 2, nationality: '中国', notable_works: '悬崖之上、风中有朵雨做的云', sort_id: 9 },
      { name: '瑞恩·高斯林', gender: 1, nationality: '美国', notable_works: '爱乐之城、银翼杀手2049、芭比', sort_id: 10 },
      { name: '桑德拉·惠勒', gender: 2, nationality: '德国', notable_works: '坠落的审判、Anatomy of a Fall', sort_id: 11 },
      { name: '马思纯', gender: 2, nationality: '中国', avatar_url: 'assets/actors/马思纯_头像.jpg', notable_works: '七月与安生、将军在上、左耳', sort_id: 12 },
      { name: '白客', gender: 1, nationality: '中国', notable_works: '万万没想到、后会无期', sort_id: 13 },
      { name: '黄明昊', gender: 1, nationality: '中国', sort_id: 14 },
      { name: '克里斯·帕拉特', gender: 1, nationality: '美国', notable_works: '银河护卫队、侏罗纪世界', sort_id: 15 },
      { name: '安雅·泰勒-乔伊', gender: 2, nationality: '美国', notable_works: '后翼弃兵、疯狂的麦克斯：狂暴女神', sort_id: 16 },
      { name: '梅丽尔·斯特里普', gender: 2, nationality: '美国', notable_works: '穿普拉达的女王、铁娘子', sort_id: 17 },
      { name: '安妮·海瑟薇', gender: 2, nationality: '美国', notable_works: '穿普拉达的女王、星际穿越', sort_id: 18 },
      { name: '艾米莉·布朗特', gender: 2, nationality: '英国', notable_works: '穿普拉达的女王、寂静之地', sort_id: 19 },
      { name: '吴彦祖', gender: 1, nationality: '美国', notable_works: '新警察故事、窃听风云', sort_id: 20 },
      { name: '刘俊谦', gender: 1, nationality: '中国（香港）', sort_id: 21 },
      { name: '吴慷仁', gender: 1, nationality: '中国（台湾）', sort_id: 22 },
      { name: '于和伟', gender: 1, nationality: '中国', notable_works: '觉醒年代、悬崖之上', sort_id: 23 },
      { name: '高圆圆', gender: 2, nationality: '中国', notable_works: '咱们结婚吧、搜索', sort_id: 24 },
      { name: '韩庚', gender: 1, nationality: '中国', notable_works: '前任攻略、长城', sort_id: 25 },
      { name: '马丽', gender: 2, nationality: '中国', notable_works: '夏洛特烦恼、羞羞的铁拳', sort_id: 26 },
      { name: '范丞丞', gender: 1, nationality: '中国', sort_id: 27 },
      { name: '乔杉', gender: 1, nationality: '中国', notable_works: '缝纫机乐队、来电狂响', sort_id: 28 },
      { name: '王俊东', gender: 1, nationality: '中国', sort_id: 29 },
      { name: '卢海华', gender: 1, nationality: '中国', sort_id: 30 },
      { name: '寇振海', gender: 1, nationality: '中国', notable_works: '情深深雨濛濛、金粉世家', sort_id: 31 }
    ])

    await Movie.bulkCreate([
      { title: '飞驰人生3', subtitle: 'Pegasus 3', poster_url: 'assets/posters/飞驰人生3_海报.jpg', cover_url: 'assets/still_photos/飞驰人生3_剧照1.jpg', genres: '剧情,喜剧', duration: 126, release_date: '2026-02-17', country: '中国', language: '国语', rating: 7.3, rating_count: 128500, box_office: 3256000000, status: 2, sort_id: 1, synopsis: '张驰受命担任国家队队长征战国际赛事，遭黑幕后倾家荡产以个人身份参赛，再证自我。' },
      { title: '镖人：风起大漠', subtitle: 'The Courier', poster_url: 'assets/posters/镖人风起大漠_海报.jpg', cover_url: 'assets/still_photos/镖人风起大漠_剧照1.jpg', genres: '动作,武侠', duration: 126, release_date: '2026-02-17', country: '中国', language: '国语', rating: 7.5, rating_count: 95200, box_office: 2890000000, status: 2, sort_id: 2, synopsis: '大业三年，镖客刀马行走西域大漠接下护镖任务，一路危机四伏，各方势力抢镖厮杀。' },
      { title: '惊蛰无声', subtitle: 'Silent Awakening', poster_url: 'assets/posters/惊蛰无声_海报.jpg', cover_url: 'assets/still_photos/惊蛰无声_剧照1.jpg', genres: '谍战,剧情', duration: 104, release_date: '2026-02-17', country: '中国', language: '国语', rating: 6.0, rating_count: 67800, box_office: 1560000000, status: 2, sort_id: 3, synopsis: '我国最新战机涉密信息外泄，国安小组迅速行动抓捕间谍，在信任与背叛中展开惊心博弈。' },
      { title: '挽救计划', subtitle: 'Project Hail Mary', poster_url: 'assets/posters/挽救计划_海报.jpg', cover_url: 'assets/still_photos/挽救计划_剧照1.jpg', genres: '科幻,冒险', duration: 157, release_date: '2026-03-20', country: '美国', language: '英语（中文字幕）', rating: 8.5, rating_count: 45600, box_office: 980000000, status: 2, sort_id: 4, synopsis: '地球教师格雷斯被送往太空执行拯救任务，与外星工程师洛基跨物种合作，拯救两个濒危文明。' },
      { title: '我的妈耶', subtitle: 'Oh My Mother', poster_url: 'assets/posters/我的妈耶_海报.jpg', genres: '剧情,喜剧,家庭', duration: 121, release_date: '2026-04-03', country: '中国', language: '国语', rating: 6.9, rating_count: 32100, box_office: 520000000, status: 2, sort_id: 5, synopsis: '叛逆少年翻开亡母日记，跟随母亲成长经历，重新认识她短暂却向阳的一生，感受深沉母爱。' },
      { title: '超级马力欧银河大电影', subtitle: 'Super Mario Galaxy', poster_url: 'assets/posters/超级马力欧银河大电影_海报.jpg', genres: '喜剧,动画,冒险', duration: 98, release_date: '2026-04-03', country: '美国/日本', language: '英语（中文字幕）', rating: 7.2, rating_count: 28900, box_office: 410000000, status: 2, sort_id: 6, synopsis: '酷霸Jr.掳走罗莎塔公主，马力欧与路易吉搭档耀西踏上星际救援之路，穿梭星球展开冒险。' },
      { title: '穿普拉达的女王2', subtitle: 'The Devil Wears Prada 2', poster_url: 'assets/posters/穿普拉达的女王2_海报.jpg', genres: '时尚,剧情,喜剧', duration: 120, release_date: '2026-04-30', country: '美国', language: '英语（中文字幕）', rating: 0, rating_count: 0, box_office: 0, status: 1, sort_id: 1, synopsis: '时隔20年回归，杂志面临财务危机，米兰达向昔日助理求助，艾米莉已成高管，身份反转博弈升级。' },
      { title: '寒战1994', subtitle: 'Cold War 1994', poster_url: 'assets/posters/寒战1994_海报.jpg', genres: '犯罪,剧情', duration: 0, release_date: '2026-05-01', country: '中国香港', language: '粤语（中文字幕）', rating: 0, rating_count: 0, box_office: 0, status: 1, sort_id: 2, synopsis: '1994年香港回归前夕，一宗富商绑架案掀起暗涌，英方、警界、富商、黑道四方势力权斗，揭开"寒战"起源。' },
      { title: '森中有林', subtitle: 'Forest Within Forest', poster_url: 'assets/posters/森中有林_海报.jpg', genres: '剧情,犯罪,爱情', duration: 117, release_date: '2026-05-01', country: '中国', language: '国语', rating: 0, rating_count: 0, box_office: 0, status: 1, sort_id: 3, synopsis: '下岗狱警与昔日爱人重逢，意外卷入一场被掩盖的凶案，两个家庭三代人陷入数十年恩怨纠葛。' },
      { title: '千金不换', subtitle: 'Priceless', poster_url: 'assets/posters/千金不换_海报.jpg', genres: '剧情,喜剧', duration: 0, release_date: '2026-05-01', country: '中国', language: '国语', rating: 0, rating_count: 0, box_office: 0, status: 1, sort_id: 4, synopsis: '单亲妈妈帮助自闭症儿子完成马拉松梦想，三人在训练中发生啼笑皆非的故事，笑泪交织。' },
      { title: '浴血困牛山', subtitle: 'Bloody Mount Guniu', poster_url: 'assets/posters/浴血困牛山_海报.jpg', genres: '剧情,战争', duration: 103, release_date: '2026-05-04', country: '中国', language: '国语', rating: 0, rating_count: 0, box_office: 0, status: 1, sort_id: 5, synopsis: '1934年红军百余名战士为掩护主力突围，宁死不伤百姓，集体跳崖牺牲，谱写千古壮歌。' }
    ])

    await MovieDirector.bulkCreate([
      { movie_id: 1, director_id: 1 },
      { movie_id: 2, director_id: 3 },
      { movie_id: 3, director_id: 2 },
      { movie_id: 4, director_id: 4 },
      { movie_id: 4, director_id: 5 },
      { movie_id: 5, director_id: 6 },
      { movie_id: 6, director_id: 7 },
      { movie_id: 6, director_id: 8 },
      { movie_id: 7, director_id: 9 },
      { movie_id: 8, director_id: 10 },
      { movie_id: 9, director_id: 11 },
      { movie_id: 10, director_id: 12 },
      { movie_id: 11, director_id: 13 },
      { movie_id: 11, director_id: 14 },
      { movie_id: 11, director_id: 15 }
    ])

    await MovieActor.bulkCreate([
      { movie_id: 1, actor_id: 1, role_name: '张驰', sort_order: 1 },
      { movie_id: 1, actor_id: 2, role_name: '孙宇强', sort_order: 2 },
      { movie_id: 1, actor_id: 3, role_name: '林臻东', sort_order: 3 },
      { movie_id: 2, actor_id: 4, role_name: '刀马', sort_order: 1 },
      { movie_id: 2, actor_id: 5, sort_order: 2 },
      { movie_id: 2, actor_id: 6, sort_order: 3 },
      { movie_id: 3, actor_id: 7, sort_order: 1 },
      { movie_id: 3, actor_id: 8, sort_order: 2 },
      { movie_id: 3, actor_id: 9, sort_order: 3 },
      { movie_id: 4, actor_id: 10, role_name: '格雷斯', sort_order: 1 },
      { movie_id: 4, actor_id: 11, sort_order: 2 },
      { movie_id: 5, actor_id: 12, sort_order: 1 },
      { movie_id: 5, actor_id: 13, sort_order: 2 },
      { movie_id: 5, actor_id: 14, sort_order: 3 },
      { movie_id: 6, actor_id: 15, role_name: '马力欧', sort_order: 1 },
      { movie_id: 6, actor_id: 16, role_name: '碧琪公主', sort_order: 2 },
      { movie_id: 7, actor_id: 17, role_name: '米兰达', sort_order: 1 },
      { movie_id: 7, actor_id: 18, role_name: '安迪', sort_order: 2 },
      { movie_id: 7, actor_id: 19, role_name: '艾米莉', sort_order: 3 },
      { movie_id: 8, actor_id: 20, sort_order: 1 },
      { movie_id: 8, actor_id: 21, sort_order: 2 },
      { movie_id: 8, actor_id: 22, sort_order: 3 },
      { movie_id: 9, actor_id: 23, sort_order: 1 },
      { movie_id: 9, actor_id: 24, sort_order: 2 },
      { movie_id: 9, actor_id: 25, sort_order: 3 },
      { movie_id: 10, actor_id: 26, sort_order: 1 },
      { movie_id: 10, actor_id: 27, sort_order: 2 },
      { movie_id: 10, actor_id: 28, sort_order: 3 },
      { movie_id: 11, actor_id: 29, sort_order: 1 },
      { movie_id: 11, actor_id: 30, sort_order: 2 },
      { movie_id: 11, actor_id: 31, sort_order: 3 }
    ])

    await MovieImage.bulkCreate([
      { movie_id: 1, image_url: 'assets/posters/飞驰人生3_海报.jpg', type: 1, sort_order: 1 },
      { movie_id: 1, image_url: 'assets/still_photos/飞驰人生3_剧照1.jpg', type: 2, sort_order: 1 },
      { movie_id: 2, image_url: 'assets/posters/镖人风起大漠_海报.jpg', type: 1, sort_order: 1 },
      { movie_id: 2, image_url: 'assets/still_photos/镖人风起大漠_剧照1.jpg', type: 2, sort_order: 1 },
      { movie_id: 3, image_url: 'assets/posters/惊蛰无声_海报.jpg', type: 1, sort_order: 1 },
      { movie_id: 3, image_url: 'assets/still_photos/惊蛰无声_剧照1.jpg', type: 2, sort_order: 1 },
      { movie_id: 4, image_url: 'assets/posters/挽救计划_海报.jpg', type: 1, sort_order: 1 },
      { movie_id: 4, image_url: 'assets/still_photos/挽救计划_剧照1.jpg', type: 2, sort_order: 1 },
      { movie_id: 5, image_url: 'assets/posters/我的妈耶_海报.jpg', type: 1, sort_order: 1 },
      { movie_id: 6, image_url: 'assets/posters/超级马力欧银河大电影_海报.jpg', type: 1, sort_order: 1 },
      { movie_id: 7, image_url: 'assets/posters/穿普拉达的女王2_海报.jpg', type: 1, sort_order: 1 },
      { movie_id: 8, image_url: 'assets/posters/寒战1994_海报.jpg', type: 1, sort_order: 1 },
      { movie_id: 9, image_url: 'assets/posters/森中有林_海报.jpg', type: 1, sort_order: 1 },
      { movie_id: 10, image_url: 'assets/posters/千金不换_海报.jpg', type: 1, sort_order: 1 },
      { movie_id: 11, image_url: 'assets/posters/浴血困牛山_海报.jpg', type: 1, sort_order: 1 }
    ])

    await Cinema.bulkCreate([
      { name: '金逸影城（兰亭IMAX店）', address: '重庆市两江新区兴科大道322号兰亭新都汇4层', city: '重庆市', district: '两江新区', latitude: 29.6661810, longitude: 106.6102570, phone: '023-67388066', business_hours: '09:30-24:00', rating: 9.2, services: '停车场,WIFI,无障碍,3D眼镜', cover_url: 'assets/cinemas/金逸影城_封面.jpg', status: 1, sort_id: 1 },
      { name: 'CGV影城（源著IMAX店）', address: '重庆市两江新区福康路25号源著天街5层', city: '重庆市', district: '两江新区', latitude: 29.6685200, longitude: 106.6158300, phone: '023-67650022', business_hours: '10:00-23:30', rating: 9.0, services: '停车场,WIFI,无障碍,3D眼镜,卖品部', cover_url: 'assets/cinemas/CGV影城_封面.jpg', status: 1, sort_id: 2 },
      { name: '沃美影城（协信星光天地店）', address: '重庆市两江新区金开大道70号协信星光天地3楼', city: '重庆市', district: '两江新区', latitude: 29.6598000, longitude: 106.6054000, phone: '023-67390099', business_hours: '10:00-23:30', rating: 8.8, services: '停车场,WIFI,3D眼镜,卖品部,休息区', cover_url: 'assets/cinemas/沃美影城_封面.jpg', status: 1, sort_id: 3 },
      { name: '完美RGB全激光影城（泰山大道店）', address: '重庆市两江新区天宫殿街道泰山大道东段62号动力国际商业3层', city: '重庆市', district: '两江新区', latitude: 29.6721000, longitude: 106.6189000, phone: '023-63021750', business_hours: '10:00-00:30', rating: 8.5, services: '停车场,WIFI,3D眼镜', cover_url: 'assets/cinemas/完美RGB影城_封面.jpg', status: 1, sort_id: 4 },
      { name: '红星太平洋影城（重庆渝北LUXE巨幕店）', address: '重庆市两江新区金开大道1003号爱琴海购物公园5F', city: '重庆市', district: '两江新区', latitude: 29.6543000, longitude: 106.5987000, phone: '023-63080818', business_hours: '10:00-24:00', rating: 9.1, services: '停车场,WIFI,无障碍,3D眼镜,卖品部,休息区', cover_url: 'assets/cinemas/红星太平洋影城_封面.jpg', status: 1, sort_id: 5 },
      { name: '万达影城（汽博厚品店）', address: '重庆市两江新区金童路9号叠彩城三期3楼', city: '重庆市', district: '两江新区', latitude: 29.6612000, longitude: 106.6128000, business_hours: '10:00-23:00', rating: 8.9, services: '停车场,WIFI,3D眼镜,卖品部', status: 1, sort_id: 6 },
      { name: '越界国际影城（两江店）', address: '重庆市两江新区康美街道大竹林金通大道506号附37号B区3楼', city: '重庆市', district: '两江新区', latitude: 29.6589000, longitude: 106.6032000, business_hours: '10:00-23:00', rating: 8.3, services: '停车场,WIFI,3D眼镜', status: 1, sort_id: 7 },
      { name: 'IEC影城（N37月光之城店）', address: '重庆市两江新区金开大道1218号附68号N37月光之城', city: '重庆市', district: '两江新区', latitude: 29.6556000, longitude: 106.6071000, business_hours: '10:00-22:00', rating: 8.0, services: '停车场,WIFI,3D眼镜', status: 1, sort_id: 8 }
    ])

    await Hall.bulkCreate([
      { cinema_id: 1, name: '1号IMAX厅', hall_type: 'IMAX', total_rows: 12, total_cols: 20, total_seats: 236, status: 1 },
      { cinema_id: 1, name: '2号杜比激光巨幕厅', hall_type: '杜比全景声', total_rows: 10, total_cols: 18, total_seats: 172, status: 1 },
      { cinema_id: 1, name: '3号激光厅', hall_type: '普通', total_rows: 8, total_cols: 16, total_seats: 122, status: 1 },
      { cinema_id: 1, name: '4号激光厅', hall_type: '普通', total_rows: 8, total_cols: 16, total_seats: 122, status: 1 },
      { cinema_id: 1, name: '5号SONY激光双机厅', hall_type: '普通', total_rows: 10, total_cols: 18, total_seats: 172, status: 1 },
      { cinema_id: 1, name: '6号激光厅', hall_type: '普通', total_rows: 8, total_cols: 16, total_seats: 122, status: 1 },
      { cinema_id: 1, name: '7号激光厅', hall_type: '普通', total_rows: 8, total_cols: 16, total_seats: 122, status: 1 },
      { cinema_id: 1, name: '8号激光厅', hall_type: '普通', total_rows: 8, total_cols: 16, total_seats: 122, status: 1 }
    ])

    const seats = []
    for (let hallId = 1; hallId <= 8; hallId++) {
      const hall = await Hall.findByPk(hallId)
      if (!hall) continue
      for (let r = 1; r <= hall.total_rows; r++) {
        for (let c = 1; c <= hall.total_cols; c++) {
          let seatType = 1
          if (hallId === 3 && r === 8 && (c === 2 || c === 3)) seatType = 2
          seats.push({ hall_id: hallId, row_num: r, col_num: c, seat_type: seatType, status: 1 })
        }
      }
    }
    await Seat.bulkCreate(seats)
    console.log(`已生成 ${seats.length} 个座位数据`)

    await Schedule.bulkCreate([
      { movie_id: 1, cinema_id: 1, hall_id: 1, show_date: '2026-04-16', show_time: '10:30', end_time: '12:36', language_version: '国语2D', price: 68.00, vip_price: 58.00, status: 1 },
      { movie_id: 1, cinema_id: 1, hall_id: 3, show_date: '2026-04-16', show_time: '13:00', end_time: '15:06', language_version: '国语2D', price: 45.00, vip_price: 38.00, status: 1 },
      { movie_id: 2, cinema_id: 1, hall_id: 1, show_date: '2026-04-16', show_time: '14:00', end_time: '16:06', language_version: '国语2D', price: 68.00, vip_price: 58.00, status: 1 },
      { movie_id: 4, cinema_id: 1, hall_id: 2, show_date: '2026-04-16', show_time: '15:30', end_time: '18:07', language_version: '英语3D', price: 75.00, vip_price: 65.00, status: 1 },
      { movie_id: 3, cinema_id: 1, hall_id: 5, show_date: '2026-04-16', show_time: '16:00', end_time: '17:44', language_version: '国语2D', price: 45.00, vip_price: 38.00, status: 1 },
      { movie_id: 5, cinema_id: 1, hall_id: 3, show_date: '2026-04-16', show_time: '18:00', end_time: '20:01', language_version: '国语2D', price: 39.90, vip_price: 34.00, status: 1 },
      { movie_id: 6, cinema_id: 1, hall_id: 4, show_date: '2026-04-16', show_time: '10:00', end_time: '11:38', language_version: '英语2D', price: 35.00, vip_price: 30.00, status: 1 },
      { movie_id: 4, cinema_id: 2, hall_id: 1, show_date: '2026-04-16', show_time: '19:00', end_time: '21:37', language_version: '英语3D', price: 72.00, vip_price: 62.00, status: 1 },
      { movie_id: 1, cinema_id: 2, hall_id: 5, show_date: '2026-04-16', show_time: '20:00', end_time: '22:06', language_version: '国语2D', price: 88.00, vip_price: 75.00, status: 1 },
      { movie_id: 3, cinema_id: 3, hall_id: 1, show_date: '2026-04-16', show_time: '14:30', end_time: '16:14', language_version: '国语2D', price: 42.00, vip_price: 36.00, status: 1 }
    ])

    await Banner.bulkCreate([
      { title: '热映推荐', image_url: 'assets/banners/banner_热映推荐.jpg', link_type: 0, link_value: 'status=2', sort_order: 1, status: 1, start_time: '2026-04-01', end_time: '2026-04-30' },
      { title: '五一档特惠', image_url: 'assets/banners/banner_五一档特惠.jpg', link_type: 0, link_value: 'may-day-sale', sort_order: 2, status: 1, start_time: '2026-04-20', end_time: '2026-05-05' }
    ])

    await Coupon.bulkCreate([
      { name: '新用户注册券', type: 1, value: 15.00, min_amount: 50.00, valid_start: '2026-01-01', valid_end: '2026-12-31', total_count: 10000, remain_count: 6750, status: 1, description: '新用户注册即送，满50减15', sort_id: 1 },
      { name: '五一特惠券', type: 1, value: 20.00, min_amount: 80.00, valid_start: '2026-04-20', valid_end: '2026-05-05', total_count: 5000, remain_count: 5000, status: 1, description: '五一档活动，满80减20', sort_id: 2 },
      { name: 'IMAX专享折扣', type: 2, value: 8.5, min_amount: 0, valid_start: '2026-04-01', valid_end: '2026-06-30', total_count: 3000, remain_count: 2110, status: 1, description: 'IMAX影厅8.5折优惠', sort_id: 3 },
      { name: '会员日半价券', type: 2, value: 5.0, min_amount: 0, valid_start: '2026-04-01', valid_end: '2026-12-31', total_count: 2000, remain_count: 1550, status: 1, description: '每周三会员日半价', sort_id: 4 },
      { name: '首单立减券', type: 3, value: 10.00, min_amount: 30.00, valid_start: '2026-01-01', valid_end: '2026-12-31', total_count: 8000, remain_count: 5900, status: 1, description: '首单立减10元，满30可用', sort_id: 5 }
    ])

    console.log('测试数据初始化完成')
    process.exit(0)
  } catch (error) {
    console.error('初始化失败:', error)
    process.exit(1)
  }
}

init()
