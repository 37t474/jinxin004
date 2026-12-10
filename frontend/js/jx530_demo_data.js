/**
 * 功能名称：jx530_demo_data.js —— 演示模式数据层（批次12）
 * 功能简介：为静态部署（GitHub Pages / 静态托管）提供内置演示数据：
 *           后端接口不可达时，jx530_auth.js 的请求封装自动路由到这里，
 *           用内存数据模拟全部接口（商品列表/详情/登录/发布/后台增删改查/统计/消息），
 *           页面效果与真实运行一致；数据保存在内存，页面刷新后重置。
 * 作者：金鑫 24001010530 计算机24005
 * 建立时间：2026-12-10  使用模型：GLM-5.3-Flash
 */

// ---------- 演示用户（密码统一 123456，admin 为管理员） ----------
var JX530_DEMO_USERS = [
  { id: 1, username: 'jinxin',  password: '123456', nickname: '金鑫的小摊',   avatar: 'images/youketouxiang.jpg', phone: '13800001053', role: 'user',  created_at: '2026-12-01 09:00:00' },
  { id: 2, username: 'xiaobai', password: '123456', nickname: '小小手机配件', avatar: 'images/wode.jpg',          phone: '13800001054', role: 'user',  created_at: '2026-12-02 10:00:00' },
  { id: 3, username: 'laowang', password: '123456', nickname: '三信旧行',     avatar: 'images/xiaoxi.jpg',        phone: '13800001055', role: 'user',  created_at: '2026-12-03 11:00:00' },
  { id: 4, username: 'masha',   password: '123456', nickname: '马莎莎becky',  avatar: 'images/wode.jpg',          phone: '13800001056', role: 'user',  created_at: '2026-12-04 12:00:00' },
  { id: 5, username: 'admin',   password: '123456', nickname: '平台管理员',   avatar: 'images/wode.jpg',          phone: '13800000000', role: 'admin', created_at: '2026-12-01 08:00:00' }
];

// ---------- 演示商品（与数据库种子数据一致，16 条） ----------
var JX530_DEMO_GOODS = [
  { id: 1,  title: '魅族手机 魅蓝note5 拆机件', description: 'Meizu/魅族 | 无任何维修。主板完好屏幕无裂，电池已老化，适合配件党或维修备用，附拆机实拍图', price: 18.00, original_price: 599.00, category: '手机', image: 'images/shouji1.jpg', seller_id: 2, location: '1.2km 西岗区', want_count: 35, status: 1, created_at: '2026-12-05 09:00:00' },
  { id: 2,  title: '苹果iPhone X 256G 国行', description: 'Apple/苹果 | 无任何维修。关于本机实拍，256G 全网通，电池提示服务但功能一切正常', price: 725.00, original_price: 8399.00, category: '手机', image: 'images/shouji2.jpg', seller_id: 1, location: '校内 2 号楼', want_count: 21, status: 1, created_at: '2026-12-05 10:00:00' },
  { id: 3,  title: '海信经典翻盖手机 老古董', description: 'Hisense/海信 | 无任何维修。千禧年翻盖功能机，收藏怀旧两相宜，按键手感依旧清脆', price: 88.00, original_price: 299.00, category: '手机', image: 'images/shouji3.jpg', seller_id: 3, location: '8.9km 西岗区', want_count: 9, status: 1, created_at: '2026-12-05 11:00:00' },
  { id: 4,  title: '荣耀 HONOR 400 全新未拆', description: 'HONOR/荣耀 | 仅拆封验机。全新未激活 MagicOS，包装配件齐全，支持同城面交验货', price: 2199.00, original_price: 2699.00, category: '手机', image: 'images/shouji4.jpg', seller_id: 4, location: '5.2km 沙河口区', want_count: 14, status: 1, created_at: '2026-12-05 12:00:00' },
  { id: 5,  title: '组装台机 i5 独显', description: '自用组装台式机，i5-12400 + RTX3060，吃鸡无压力', price: 2999.00, original_price: 4500.00, category: '数码', image: 'images/zuzhuangtaiji.jpg', seller_id: 3, location: '3.8km 皇姑区', want_count: 28, status: 1, created_at: '2026-12-06 09:00:00' },
  { id: 6,  title: 'MacBook Air M2 95新', description: 'M2 芯片 8+256，电池循环 52 次，含原装充电器', price: 6599.00, original_price: 8999.00, category: '数码', image: 'images/bijibendiannao.jpg', seller_id: 1, location: '校内 5 号楼', want_count: 66, status: 1, created_at: '2026-12-06 10:00:00' },
  { id: 7,  title: 'iPad 第九代 64G', description: '上课记笔记神器，贴膜带壳使用，无划痕', price: 1688.00, original_price: 2499.00, category: '数码', image: 'images/pingbandiannao.jpg', seller_id: 2, location: '1.2km 铁西区', want_count: 33, status: 1, created_at: '2026-12-06 11:00:00' },
  { id: 8,  title: 'RTX 3060 显卡', description: '矿难无关，个人自用，双风扇，测试正常', price: 1299.00, original_price: 2299.00, category: '数码', image: 'images/diannaoxianka.jpg', seller_id: 3, location: '6.0km 沈河区', want_count: 19, status: 1, created_at: '2026-12-06 12:00:00' },
  { id: 9,  title: '手机壳 收集党转让', description: '各种手机壳 20 个打包出，iPhone 13/14 通用', price: 39.90, original_price: 99.00, category: '数码', image: 'images/shoujike,jpg.jpg', seller_id: 2, location: '校内 1 号楼', want_count: 5, status: 1, created_at: '2026-12-07 09:00:00' },
  { id: 10, title: '机械键盘 青轴87键', description: 'Cherry 青轴，键帽无打油，附送键线分离数据线', price: 159.00, original_price: 399.00, category: '数码', image: 'images/jianpan.jpg', seller_id: 1, location: '校内 3 号楼', want_count: 12, status: 1, created_at: '2026-12-07 10:00:00' },
  { id: 11, title: '微单相机 索尼 a6400', description: '旅游vlog神器，含 1655 套机镜头，快门数 8000', price: 4899.00, original_price: 6799.00, category: '数码', image: 'images/xiangji.jpg', seller_id: 1, location: '5.5km 沈河区', want_count: 72, status: 1, created_at: '2026-12-07 11:00:00' },
  { id: 12, title: '智能手表 Watch 4', description: '血氧心率监测，续航 7 天，表盘无划痕', price: 699.00, original_price: 1299.00, category: '数码', image: 'images/zhinengshoubiao.jpg', seller_id: 4, location: '2.2km 中山区', want_count: 8, status: 1, created_at: '2026-12-07 12:00:00' },
  { id: 13, title: '蓝牙耳机 降噪豆', description: '主动降噪，单次续航 8 小时，充电盒无破损', price: 299.00, original_price: 999.00, category: '数码', image: 'images/lanyaerji.jpg', seller_id: 2, location: '校内 4 号楼', want_count: 41, status: 1, created_at: '2026-12-08 09:00:00' },
  { id: 14, title: '品牌台机 i7 高配', description: 'i7-12700 + 32G + 1T 固态，设计剪辑流畅', price: 4599.00, original_price: 6999.00, category: '数码', image: 'images/pinpaidiannao.jpg', seller_id: 3, location: '2.8km 和平区', want_count: 21, status: 1, created_at: '2026-12-08 10:00:00' },
  { id: 15, title: '考研全套资料 数学+英语', description: '2026 考研全套，笔记工整，附赠真题册', price: 45.00, original_price: 120.00, category: '图书', image: 'images/shouxie.jpg', seller_id: 1, location: '校内 2 号楼', want_count: 16, status: 1, created_at: '2026-12-08 11:00:00' },
  { id: 16, title: '冬季羽绒服 9成新', description: '波司登女款 L 码，只穿过一冬，无污渍', price: 199.00, original_price: 899.00, category: '服饰', image: 'images/shouji2.jpg', seller_id: 4, location: '4.4km 沙河口区', want_count: 27, status: 1, created_at: '2026-12-09 09:00:00' }
];

// ---------- 演示消息（5 条，与数据库种子数据一致） ----------
var JX530_DEMO_MESSAGES = [
  { id: 1, from_user_id: 1, to_user_id: 2, goods_id: 1,  content: '你好，魅蓝note5 主板还在吗？可以面交看看吗', is_read: 0, created_at: '2026-12-09 10:00:00' },
  { id: 2, from_user_id: 2, to_user_id: 1, goods_id: 2,  content: 'iPhone X 电池效率还有多少？', is_read: 0, created_at: '2026-12-09 11:00:00' },
  { id: 3, from_user_id: 3, to_user_id: 1, goods_id: 6,  content: 'MacBook 能便宜点吗？可以同城自提', is_read: 1, created_at: '2026-12-09 12:00:00' },
  { id: 4, from_user_id: 5, to_user_id: 1, goods_id: null, content: '【系统】欢迎来到闲鱼，祝您交易愉快！', is_read: 1, created_at: '2026-12-09 13:00:00' },
  { id: 5, from_user_id: 4, to_user_id: 3, goods_id: 3,  content: '海信翻盖机是原装的吗？', is_read: 0, created_at: '2026-12-09 14:00:00' }
];

// ---------- 演示模式运行时状态（内存，刷新重置） ----------
var JX530_DEMO_STATE = {
  goods: null,             // 惰性初始化：第一次用到时深拷贝种子数据
  messages: null,
  users: null,
  nextId: { goods: 100, messages: 100, users: 100 },
  currentUser: null        // 演示登录态（与 localStorage 登录态联动）
};

// 功能名称：jx530_demoClone —— 深拷贝，避免演示数据被页面逻辑意外修改种子
function jx530_demoClone(jx530_obj) {
  return JSON.parse(JSON.stringify(jx530_obj));
}

// 功能名称：jx530_demoInit —— 惰性初始化演示内存表（首次访问时从种子拷贝）
function jx530_demoInit() {
  if (!JX530_DEMO_STATE.goods) {
    JX530_DEMO_STATE.goods = jx530_demoClone(JX530_DEMO_GOODS);
    JX530_DEMO_STATE.messages = jx530_demoClone(JX530_DEMO_MESSAGES);
    JX530_DEMO_STATE.users = jx530_demoClone(JX530_DEMO_USERS);
  }
}

// 功能名称：jx530_demoSeller —— 给商品补卖家昵称与头像（联表效果）
function jx530_demoSeller(jx530_g) {
  jx530_demoInit();
  var jx530_u = JX530_DEMO_STATE.users.find(function (x) { return x.id === jx530_g.seller_id; });
  jx530_g.seller_nickname = jx530_u ? jx530_u.nickname : '匿名卖家';
  jx530_g.seller_avatar = jx530_u ? jx530_u.avatar : 'images/youketouxiang.jpg';
  return jx530_g;
}

// 功能名称：jx530_demoHandle —— 演示模式统一入口：按 method+path 模拟接口，返回与真实后端一致的 {code,message,data}
// 网络层失败（fetch reject 或非 JSON 响应）时由 jx530_auth.js 调用
function jx530_demoHandle(jx530_method, jx530_url, jx530_body) {
  jx530_demoInit();
  var jx530_path = jx530_url.split('?')[0];
  var jx530_qs = {};
  (jx530_url.split('?')[1] || '').split('&').forEach(function (jx530_kv) {
    var jx530_p = jx530_kv.split('=');
    if (jx530_p[0]) { jx530_qs[decodeURIComponent(jx530_p[0])] = decodeURIComponent(jx530_p[1] || ''); }
  });
  var jx530_m = jx530_method.toUpperCase();

  // ---- 登录 ----
  if (jx530_m === 'POST' && jx530_path === '/api/jx530_login') {
    var jx530_u = JX530_DEMO_STATE.users.find(function (x) { return x.username === (jx530_body.username || '').trim(); });
    if (!jx530_u) return { code: 1, message: '用户不存在，请先注册（演示模式可用 jinxin/admin，密码 123456）', data: null };
    if (jx530_u.password !== jx530_body.password) return { code: 1, message: '密码错误，请重试', data: null };
    return { code: 0, message: '登录成功', data: {
      token: 'demo-token-' + jx530_u.id,
      user: { id: jx530_u.id, username: jx530_u.username, nickname: jx530_u.nickname, avatar: jx530_u.avatar, role: jx530_u.role }
    } };
  }

  // ---- 注册 ----
  if (jx530_m === 'POST' && jx530_path === '/api/jx530_register') {
    var jx530_name = (jx530_body.username || '').trim();
    if (!/^[a-zA-Z0-9_]{4,20}$/.test(jx530_name)) return { code: 1, message: '用户名需为 4-20 位字母、数字或下划线', data: null };
    if (JX530_DEMO_STATE.users.some(function (x) { return x.username === jx530_name; })) {
      return { code: 1, message: '用户名已存在，请换一个', data: null };
    }
    var jx530_new = { id: JX530_DEMO_STATE.nextId.users++, username: jx530_name, password: jx530_body.password || '', nickname: jx530_body.nickname || jx530_name, avatar: 'images/wode.jpg', phone: jx530_body.phone || '', role: 'user', created_at: '2026-12-10 12:00:00' };
    JX530_DEMO_STATE.users.push(jx530_new);
    return { code: 0, message: '注册成功', data: { id: jx530_new.id, username: jx530_new.username, nickname: jx530_new.nickname } };
  }

  // ---- 个人中心 ----
  if (jx530_m === 'GET' && jx530_path === '/api/jx530_profile') {
    var jx530_cur = JX530_DEMO_STATE.users.find(function (x) { return x.id === (jx530_body && jx530_body.id) || x.username === 'jinxin'; }) || JX530_DEMO_STATE.users[0];
    var jx530_myGoods = JX530_DEMO_STATE.goods.filter(function (g) { return g.seller_id === jx530_cur.id && g.status === 1; });
    return { code: 0, message: 'success', data: {
      user: { id: jx530_cur.id, username: jx530_cur.username, nickname: jx530_cur.nickname, avatar: jx530_cur.avatar, phone: jx530_cur.phone, role: jx530_cur.role, created_at: jx530_cur.created_at },
      stats: {
        goods_count: jx530_myGoods.length,
        message_count: JX530_DEMO_STATE.messages.filter(function (m) { return m.to_user_id === jx530_cur.id; }).length,
        want_total: jx530_myGoods.reduce(function (s, g) { return s + g.want_count; }, 0)
      }
    } };
  }

  // ---- 商品列表 ----
  if (jx530_m === 'GET' && jx530_path === '/api/jx530_goods') {
    var jx530_page = Math.max(1, parseInt(jx530_qs.page) || 1);
    var jx530_size = Math.min(50, Math.max(1, parseInt(jx530_qs.pageSize) || 8));
    var jx530_list = JX530_DEMO_STATE.goods.filter(function (g) {
      if (jx530_qs.all !== '1' && g.status !== 1) return false;
      if (jx530_qs.category && g.category !== jx530_qs.category) return false;
      if (jx530_qs.keyword && (g.title + g.description).indexOf(jx530_qs.keyword) < 0) return false;
      return true;
    }).sort(function (a, b) { return a.id - b.id; }).reverse();
    return { code: 0, message: 'success', data: {
      list: jx530_list.slice((jx530_page - 1) * jx530_size, jx530_page * jx530_size).map(jx530_demoSeller),
      total: jx530_list.length, page: jx530_page, pageSize: jx530_size
    } };
  }

  // ---- 商品详情 ----
  var jx530_gm = jx530_path.match(/^\/api\/jx530_goods\/(\d+)$/);
  if (jx530_gm) {
    var jx530_gid = parseInt(jx530_gm[1]);
    if (jx530_m === 'GET') {
      var jx530_g = JX530_DEMO_STATE.goods.find(function (x) { return x.id === jx530_gid && x.status === 1; });
      return jx530_g ? { code: 0, message: 'success', data: jx530_demoSeller(jx530_g) } : { code: 404, message: '商品不存在或已下架', data: null };
    }
    if (jx530_m === 'PUT') {
      var jx530_gu = JX530_DEMO_STATE.goods.find(function (x) { return x.id === jx530_gid; });
      if (!jx530_gu) return { code: 404, message: '商品不存在', data: null };
      ['title', 'description', 'category', 'image', 'location'].forEach(function (k) { if (jx530_body[k] !== undefined) jx530_gu[k] = jx530_body[k]; });
      if (jx530_body.price !== undefined) jx530_gu.price = parseFloat(jx530_body.price);
      if (jx530_body.original_price !== undefined) jx530_gu.original_price = parseFloat(jx530_body.original_price) || null;
      return { code: 0, message: '修改成功', data: { id: jx530_gu.id } };
    }
    if (jx530_m === 'DELETE') {
      var jx530_gd = JX530_DEMO_STATE.goods.find(function (x) { return x.id === jx530_gid; });
      if (!jx530_gd) return { code: 404, message: '商品不存在', data: null };
      jx530_gd.status = 0;
      return { code: 0, message: '已下架', data: { id: jx530_gd.id } };
    }
  }

  // ---- 发布商品 ----
  if (jx530_m === 'POST' && jx530_path === '/api/jx530_goods') {
    var jx530_cats = ['数码', '手机', '玩车', '户外', '穿搭', '母婴', '宠植', '技能服务', '企业闲置', '家电', '图书', '服饰', '其他'];
    if (!jx530_body.title || jx530_body.title.length < 2 || jx530_body.title.length > 50) return { code: 1, message: '标题需为 2-50 个字', data: null };
    if (jx530_cats.indexOf(jx530_body.category) < 0) return { code: 1, message: '分类不正确', data: null };
    if (isNaN(parseFloat(jx530_body.price)) || parseFloat(jx530_body.price) < 0) return { code: 1, message: '价格需为不小于 0 的数字', data: null };
    var jx530_seller = JX530_DEMO_STATE.users.find(function (x) { return x.username === 'jinxin'; });
    var jx530_ng = {
      id: JX530_DEMO_STATE.nextId.goods++, title: jx530_body.title, description: jx530_body.description || '',
      price: parseFloat(jx530_body.price), original_price: parseFloat(jx530_body.original_price) || null,
      category: jx530_body.category, image: jx530_body.image || 'images/shoumaishangpin1.jpg',
      seller_id: jx530_seller ? jx530_seller.id : 1, location: jx530_body.location || '校内',
      want_count: 0, status: 1, created_at: '2026-12-10 12:00:00'
    };
    JX530_DEMO_STATE.goods.push(jx530_ng);
    return { code: 0, message: '发布成功', data: { id: jx530_ng.id, title: jx530_ng.title } };
  }

  // ---- 用户管理（后台） ----
  if (jx530_path === '/api/jx530_users') {
    var jx530_um = jx530_path.match(/^\/api\/jx530_users\/(\d+)$/);
    if (jx530_m === 'GET' && !jx530_um) {
      var jx530_upage = Math.max(1, parseInt(jx530_qs.page) || 1);
      var jx530_usize = Math.min(50, Math.max(1, parseInt(jx530_qs.pageSize) || 8));
      var jx530_ulist = JX530_DEMO_STATE.users.filter(function (u) {
        if (jx530_qs.keyword && (u.username + u.nickname).indexOf(jx530_qs.keyword) < 0) return false;
        return true;
      }).reverse();
      return { code: 0, message: 'success', data: {
        list: jx530_ulist.slice((jx530_upage - 1) * jx530_usize, jx530_upage * jx530_usize).map(function (u) {
          return { id: u.id, username: u.username, nickname: u.nickname, avatar: u.avatar, phone: u.phone, role: u.role, created_at: u.created_at };
        }),
        total: jx530_ulist.length, page: jx530_upage, pageSize: jx530_usize
      } };
    }
    if (jx530_m === 'PUT' && jx530_um) {
      var jx530_uu = JX530_DEMO_STATE.users.find(function (x) { return x.id === parseInt(jx530_um[1]); });
      if (!jx530_uu) return { code: 404, message: '用户不存在', data: null };
      if (jx530_body.nickname !== undefined) jx530_uu.nickname = jx530_body.nickname;
      if (jx530_body.phone !== undefined) jx530_uu.phone = jx530_body.phone;
      return { code: 0, message: '修改成功', data: { id: jx530_uu.id } };
    }
    if (jx530_m === 'DELETE' && jx530_um) {
      var jx530_uid = parseInt(jx530_um[1]);
      var jx530_ui = JX530_DEMO_STATE.users.findIndex(function (x) { return x.id === jx530_uid; });
      if (jx530_ui < 0) return { code: 404, message: '用户不存在', data: null };
      JX530_DEMO_STATE.users.splice(jx530_ui, 1);
      JX530_DEMO_STATE.goods = JX530_DEMO_STATE.goods.filter(function (g) { return g.seller_id !== jx530_uid; });
      JX530_DEMO_STATE.messages = JX530_DEMO_STATE.messages.filter(function (m) { return m.from_user_id !== jx530_uid && m.to_user_id !== jx530_uid; });
      return { code: 0, message: '删除成功（其商品与消息一并删除）', data: { id: jx530_uid } };
    }
  }

  // ---- 消息管理（后台） ----
  if (jx530_path === '/api/jx530_messages') {
    var jx530_mm = jx530_path.match(/^\/api\/jx530_messages\/(\d+)$/);
    if (jx530_m === 'GET' && !jx530_mm) {
      var jx530_mpage = Math.max(1, parseInt(jx530_qs.page) || 1);
      var jx530_msize = Math.min(50, Math.max(1, parseInt(jx530_qs.pageSize) || 8));
      var jx530_mlist = JX530_DEMO_STATE.messages.filter(function (m) {
        if (jx530_qs.keyword && m.content.indexOf(jx530_qs.keyword) < 0) return false;
        return true;
      }).reverse().map(function (m) {
        var jx530_f = JX530_DEMO_STATE.users.find(function (x) { return x.id === m.from_user_id; });
        var jx530_t = JX530_DEMO_STATE.users.find(function (x) { return x.id === m.to_user_id; });
        return { id: m.id, content: m.content, is_read: m.is_read, created_at: m.created_at, goods_id: m.goods_id, from_nickname: jx530_f ? jx530_f.nickname : '未知', to_nickname: jx530_t ? jx530_t.nickname : '未知' };
      });
      return { code: 0, message: 'success', data: { list: jx530_mlist.slice((jx530_mpage - 1) * jx530_msize, jx530_mpage * jx530_msize), total: jx530_mlist.length, page: jx530_mpage, pageSize: jx530_msize } };
    }
    if (jx530_m === 'POST' && !jx530_mm) {
      var jx530_nm = { id: JX530_DEMO_STATE.nextId.messages++, from_user_id: 5, to_user_id: parseInt(jx530_body.to_user_id), goods_id: null, content: jx530_body.content || '', is_read: 0, created_at: '2026-12-10 12:00:00' };
      JX530_DEMO_STATE.messages.push(jx530_nm);
      return { code: 0, message: '发送成功', data: { id: jx530_nm.id } };
    }
    if (jx530_m === 'DELETE' && jx530_mm) {
      var jx530_mid = parseInt(jx530_mm[1]);
      var jx530_mi = JX530_DEMO_STATE.messages.findIndex(function (x) { return x.id === jx530_mid; });
      if (jx530_mi < 0) return { code: 404, message: '消息不存在', data: null };
      JX530_DEMO_STATE.messages.splice(jx530_mi, 1);
      return { code: 0, message: '删除成功', data: { id: jx530_mid } };
    }
  }

  // ---- 仪表盘统计（字段结构与后端 /api/jx530_stats 完全一致：byCategory/byDate/topWant）----
  if (jx530_m === 'GET' && jx530_path === '/api/jx530_stats') {
    var jx530_onsale = JX530_DEMO_STATE.goods.filter(function (g) { return g.status === 1; });
    var jx530_byCat = {};
    jx530_onsale.forEach(function (g) { jx530_byCat[g.category] = (jx530_byCat[g.category] || 0) + 1; });
    var jx530_byDate = [];
    for (var jx530_i = 6; jx530_i >= 0; jx530_i--) {
      var jx530_d = new Date(Date.now() - jx530_i * 86400000);
      var jx530_day = jx530_d.getFullYear() + '-' + String(jx530_d.getMonth() + 1).padStart(2, '0') + '-' + String(jx530_d.getDate()).padStart(2, '0');
      jx530_byDate.push({ day: jx530_day, value: JX530_DEMO_STATE.goods.filter(function (g) { return (g.created_at || '').indexOf(jx530_day) === 0; }).length });
    }
    return { code: 0, message: 'success', data: {
      totals: { user_total: JX530_DEMO_STATE.users.length, goods_onsale: jx530_onsale.length, goods_offsale: JX530_DEMO_STATE.goods.length - jx530_onsale.length, message_total: JX530_DEMO_STATE.messages.length, want_total: jx530_onsale.reduce(function (s, g) { return s + g.want_count; }, 0) },
      byCategory: Object.keys(jx530_byCat).map(function (k) { return { category: k, value: jx530_byCat[k] }; }),
      byDate: jx530_byDate,
      topWant: jx530_onsale.slice().sort(function (a, b) { return b.want_count - a.want_count; }).slice(0, 5).map(function (g) { return { title: g.title, value: g.want_count }; })
    } };
  }

  // ---- 其余接口（AI 对话等依赖外部服务的）在演示模式给出明确提示 ----
  return { code: 1, message: '演示模式：该功能需要后端服务与外部服务支持，线上演示环境不可用', data: null };
}
