/**
 * 功能名称：server.js —— 闲鱼三级项目后端服务入口
 * 功能简介：Express 服务器（端口 8600）：静态站点挂载 /530jx/ 路径（网址带 530jx），
 *           统一响应格式 {code, message, data}；批次2 商品列表/详情/健康检查，
 *           批次3 无后端改动，批次4 注册/登录（bcrypt+JWT）/个人中心（token 鉴权），
 *           后续批次追加消息/收藏/后台管理/LLM 接口。
 * 作者：金鑫 24001010530 计算机24005
 * 建立时间：2026-12-07  使用模型：GLM-5.3-Flash
 */
require('dotenv').config();
const jx530_express = require('express');
const jx530_path = require('path');
const jx530_mysql = require('mysql2/promise');
const jx530_bcrypt = require('bcryptjs');        // 批次4：密码加密（加分项）
const jx530_jwt = require('jsonwebtoken');       // 批次4：登录 token 签发与校验

const jx530_app = jx530_express();
const jx530_port = process.env.PORT || 8600;
const jx530_jwt_secret = process.env.JWT_SECRET || 'jx530_default_secret';

// ---------- MySQL 连接池（全站复用） ----------
const jx530_pool = jx530_mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'jx530_sanji',
  waitForConnections: true,
  connectionLimit: 10
});

// ---------- 统一响应封装（指导书要求 {code,message,data}，code=0 成功） ----------
// 功能名称：jx530_ok —— 成功响应
function jx530_ok(jx530_res, jx530_data, jx530_msg = 'success') {
  jx530_res.json({ code: 0, message: jx530_msg, data: jx530_data });
}

// 功能名称：jx530_fail —— 失败响应（HTTP 状态仍 200，业务码区分）
function jx530_fail(jx530_res, jx530_msg, jx530_code = 1) {
  jx530_res.json({ code: jx530_code, message: jx530_msg, data: null });
}

// ---------- 中间件 ----------
jx530_app.use(jx530_express.json());                                        // 解析 JSON 请求体
jx530_app.use('/530jx/', jx530_express.static(jx530_path.join(__dirname, '..'))); // 静态站点挂载：/530jx/ → xianyu530 目录（网址带 530jx）

// 功能名称：jx530_static_530jx —— 静态站点主路由：访问 http://localhost:8600/530jx/ 即首页
jx530_app.get('/530jx/', (jx530_req, jx530_res) => {
  jx530_res.sendFile(jx530_path.join(__dirname, '..', 'index.html'));
});

// ============================================================
// 接口一：GET /api/jx530_goods —— 商品列表（含分类筛选 + 关键词搜索 + 分页）
// 查询参数：page（默认1）、pageSize（默认8）、category（可选）、keyword（可选）
// ============================================================
// 功能名称：jx530_getGoods —— 商品列表接口：按条件查询并分页返回 {list,total,page,pageSize}
async function jx530_getGoods(jx530_req, jx530_res) {
  try {
    const jx530_page = Math.max(1, parseInt(jx530_req.query.page) || 1);
    const jx530_pageSize = Math.min(50, Math.max(1, parseInt(jx530_req.query.pageSize) || 8));
    const jx530_category = (jx530_req.query.category || '').trim();
    const jx530_keyword = (jx530_req.query.keyword || '').trim();

    // 动态拼 WHERE：1=1 占位便于追加条件，参数化查询防注入
    let jx530_where = ' WHERE g.status = 1';
    const jx530_params = [];
    if (jx530_category) {
      jx530_where += ' AND g.category = ?';
      jx530_params.push(jx530_category);
    }
    if (jx530_keyword) {
      jx530_where += ' AND (g.title LIKE ? OR g.description LIKE ?)';
      jx530_params.push(`%${jx530_keyword}%`, `%${jx530_keyword}%`);
    }

    // 总数（分页用）
    const [jx530_countRows] = await jx530_pool.query(
      `SELECT COUNT(*) AS total FROM jx530_goods g${jx530_where}`, jx530_params
    );
    const jx530_total = jx530_countRows[0].total;

    // 当前页数据（联卖家表取昵称）
    const [jx530_list] = await jx530_pool.query(
      `SELECT g.id, g.title, g.description, g.price, g.original_price, g.category,
              g.image, g.location, g.want_count, g.created_at,
              u.nickname AS seller_nickname
         FROM jx530_goods g
         JOIN jx530_users u ON u.id = g.seller_id
        ${jx530_where}
        ORDER BY g.created_at DESC, g.id DESC
        LIMIT ? OFFSET ?`,
      [...jx530_params, jx530_pageSize, (jx530_page - 1) * jx530_pageSize]
    );

    jx530_ok(jx530_res, { list: jx530_list, total: jx530_total, page: jx530_page, pageSize: jx530_pageSize });
  } catch (jx530_err) {
    jx530_fail(jx530_res, `商品列表查询失败：${jx530_err.message}`);
  }
}
jx530_app.get('/api/jx530_goods', jx530_getGoods);

// ============================================================
// 接口二：GET /api/jx530_goods/:id —— 商品详情（详情页 URL ?id= 传参配套接口）
// ============================================================
// 功能名称：jx530_getGoodsById —— 商品详情接口：按 id 查询，含卖家昵称，不存在返回业务码 404
async function jx530_getGoodsById(jx530_req, jx530_res) {
  try {
    const [jx530_rows] = await jx530_pool.query(
      `SELECT g.*, u.nickname AS seller_nickname, u.avatar AS seller_avatar
         FROM jx530_goods g
         JOIN jx530_users u ON u.id = g.seller_id
        WHERE g.id = ? AND g.status = 1`,
      [jx530_req.params.id]
    );
    if (jx530_rows.length === 0) {
      return jx530_fail(jx530_res, `商品不存在（id=${jx530_req.params.id}）`, 404);
    }
    jx530_ok(jx530_res, jx530_rows[0]);
  } catch (jx530_err) {
    jx530_fail(jx530_res, `商品详情查询失败：${jx530_err.message}`);
  }
}
jx530_app.get('/api/jx530_goods/:id', jx530_getGoodsById);

// ============================================================
// 接口三：GET /api/jx530_health —— 健康检查（验证服务与数据库连通）
// ============================================================
// 功能名称：jx530_health —— 健康检查接口：SELECT 1 验证数据库连通性
async function jx530_health(jx530_req, jx530_res) {
  try {
    await jx530_pool.query('SELECT 1');
    jx530_ok(jx530_res, { service: 'jx530-xianyu-backend', db: 'connected' });
  } catch (jx530_err) {
    jx530_fail(jx530_res, `数据库连接失败：${jx530_err.message}`);
  }
}
jx530_app.get('/api/jx530_health', jx530_health);

// ============================================================
// 批次4 公共部分：token 鉴权中间件（个人中心等需登录接口复用）
// 前端请求头传 Authorization: Bearer <token>，校验失败返回业务码 401
// ============================================================
// 功能名称：jx530_auth —— JWT 鉴权中间件：解析 token 并把用户信息挂到 req.user
function jx530_auth(jx530_req, jx530_res, jx530_next) {
  const jx530_header = jx530_req.headers.authorization || '';
  const jx530_token = jx530_header.startsWith('Bearer ') ? jx530_header.slice(7) : '';
  if (!jx530_token) {
    return jx530_fail(jx530_res, '未登录，请先登录', 401);
  }
  try {
    jx530_req.user = jx530_jwt.verify(jx530_token, jx530_jwt_secret); // {id, username}
    jx530_next();
  } catch (jx530_err) {
    jx530_fail(jx530_res, '登录已过期，请重新登录', 401);
  }
}

// ============================================================
// 接口四：POST /api/jx530_register —— 注册（用户名查重 + 正则校验 + bcrypt 加密）
// 请求体：{ username, password, nickname?, phone? }
// ============================================================
// 功能名称：jx530_register —— 注册接口：正则校验账号密码手机号，bcrypt 加密后入库
async function jx530_register(jx530_req, jx530_res) {
  try {
    const jx530_username = String(jx530_req.body.username || '').trim();
    const jx530_password = String(jx530_req.body.password || '');
    const jx530_nickname = String(jx530_req.body.nickname || '').trim() || jx530_username;
    const jx530_phone = String(jx530_req.body.phone || '').trim();

    // 正则校验（指导书要求）：账号 4-20 位字母数字下划线；密码 6-20 位；
    // 手机号 11 位且 1 开头第二位 3-9
    const jx530_userRe = /^[a-zA-Z0-9_]{4,20}$/;
    const jx530_passRe = /^.{6,20}$/;
    const jx530_phoneRe = /^1[3-9]\d{9}$/;
    if (!jx530_userRe.test(jx530_username)) {
      return jx530_fail(jx530_res, '用户名需为 4-20 位字母、数字或下划线');
    }
    if (!jx530_passRe.test(jx530_password)) {
      return jx530_fail(jx530_res, '密码长度需为 6-20 位');
    }
    if (jx530_phone && !jx530_phoneRe.test(jx530_phone)) {
      return jx530_fail(jx530_res, '手机号格式不正确（11 位，1 开头）');
    }

    // 用户名查重
    const [jx530_dup] = await jx530_pool.query(
      'SELECT id FROM jx530_users WHERE username = ?', [jx530_username]
    );
    if (jx530_dup.length > 0) {
      return jx530_fail(jx530_res, '用户名已存在，请换一个');
    }

    // bcrypt 加密（10 轮盐）后插入，新用户默认头像
    const jx530_hash = await jx530_bcrypt.hash(jx530_password, 10);
    const [jx530_ret] = await jx530_pool.query(
      `INSERT INTO jx530_users (username, password, nickname, avatar, phone)
       VALUES (?, ?, ?, 'images/wode.jpg', ?)`,
      [jx530_username, jx530_hash, jx530_nickname, jx530_phone || null]
    );
    jx530_ok(jx530_res, { id: jx530_ret.insertId, username: jx530_username, nickname: jx530_nickname }, '注册成功');
  } catch (jx530_err) {
    jx530_fail(jx530_res, `注册失败：${jx530_err.message}`);
  }
}
jx530_app.post('/api/jx530_register', jx530_register);

// ============================================================
// 接口五：POST /api/jx530_login —— 登录（bcrypt 比对密码，签发 JWT token）
// 请求体：{ username, password }　响应 data：{ token, user }
// ============================================================
// 功能名称：jx530_login —— 登录接口：校验密码后签发 7 天有效的 JWT token
async function jx530_login(jx530_req, jx530_res) {
  try {
    const jx530_username = String(jx530_req.body.username || '').trim();
    const jx530_password = String(jx530_req.body.password || '');
    if (!jx530_username || !jx530_password) {
      return jx530_fail(jx530_res, '请输入用户名和密码');
    }

    const [jx530_rows] = await jx530_pool.query(
      'SELECT id, username, password, nickname, avatar FROM jx530_users WHERE username = ?',
      [jx530_username]
    );
    if (jx530_rows.length === 0) {
      return jx530_fail(jx530_res, '用户不存在，请先注册');
    }
    const jx530_user = jx530_rows[0];

    // bcrypt 比对（数据库存的是哈希，种子数据也已改为哈希）
    const jx530_match = await jx530_bcrypt.compare(jx530_password, jx530_user.password);
    if (!jx530_match) {
      return jx530_fail(jx530_res, '密码错误，请重试');
    }

    // 签发 JWT：载荷只放 id/username，7 天过期
    const jx530_token = jx530_jwt.sign(
      { id: jx530_user.id, username: jx530_user.username },
      jx530_jwt_secret,
      { expiresIn: '7d' }
    );
    jx530_ok(jx530_res, {
      token: jx530_token,
      user: { id: jx530_user.id, username: jx530_user.username, nickname: jx530_user.nickname, avatar: jx530_user.avatar }
    }, '登录成功');
  } catch (jx530_err) {
    jx530_fail(jx530_res, `登录失败：${jx530_err.message}`);
  }
}
jx530_app.post('/api/jx530_login', jx530_login);

// ============================================================
// 接口六：GET /api/jx530_profile —— 个人中心信息（token 鉴权）
// 响应 data：用户基本信息 + 统计（发布商品数/收到消息数/累计想要人数）
// ============================================================
// 功能名称：jx530_profile —— 个人中心接口：按 token 中的用户 id 查询信息与统计
async function jx530_profile(jx530_req, jx530_res) {
  try {
    const jx530_uid = jx530_req.user.id;

    // 用户基本信息（不返回密码哈希）
    const [jx530_rows] = await jx530_pool.query(
      'SELECT id, username, nickname, avatar, phone, created_at FROM jx530_users WHERE id = ?',
      [jx530_uid]
    );
    if (jx530_rows.length === 0) {
      return jx530_fail(jx530_res, '用户不存在', 404);
    }

    // 三个统计：在售商品数 / 收到消息数 / 累计想要人数
    const [[jx530_goodsCnt]] = await jx530_pool.query(
      'SELECT COUNT(*) AS n FROM jx530_goods WHERE seller_id = ? AND status = 1', [jx530_uid]
    );
    const [[jx530_msgCnt]] = await jx530_pool.query(
      'SELECT COUNT(*) AS n FROM jx530_messages WHERE to_user_id = ?', [jx530_uid]
    );
    const [[jx530_wantSum]] = await jx530_pool.query(
      'SELECT COALESCE(SUM(want_count), 0) AS n FROM jx530_goods WHERE seller_id = ?', [jx530_uid]
    );

    jx530_ok(jx530_res, {
      user: jx530_rows[0],
      stats: {
        goods_count: jx530_goodsCnt.n,               // 我发布的（在售）
        message_count: jx530_msgCnt.n,               // 收到的消息
        want_total: Number(jx530_wantSum.n) || 0     // 商品累计想要人数（SUM 返回字符串，转数字）
      }
    });
  } catch (jx530_err) {
    jx530_fail(jx530_res, `个人中心查询失败：${jx530_err.message}`);
  }
}
jx530_app.get('/api/jx530_profile', jx530_auth, jx530_profile);

// ---------- 404 与错误兜底 ----------
// 功能名称：jx530_notFound —— 未匹配路由统一返回 JSON 404
jx530_app.use((jx530_req, jx530_res) => {
  jx530_res.status(404).json({ code: 404, message: `接口不存在：${jx530_req.method} ${jx530_req.path}`, data: null });
});

// 功能名称：jx530_errorHandler —— 全局错误兜底，避免堆栈泄露给前端
jx530_app.use((jx530_err, jx530_req, jx530_res, jx530_next) => {
  console.error('服务器错误：', jx530_err.message);
  jx530_res.status(500).json({ code: 500, message: '服务器内部错误', data: null });
});

// 功能名称：jx530_listen —— 启动服务并打印访问地址
jx530_app.listen(jx530_port, () => {
  console.log(`== 闲鱼三级项目后端已启动 ==`);
  console.log(`   静态站点：http://localhost:${jx530_port}/530jx/index.html`);
  console.log(`   健康检查：http://localhost:${jx530_port}/api/jx530_health`);
});
