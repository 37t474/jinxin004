/**
 * 功能名称：server.js —— 闲鱼三级项目后端服务入口
 * 功能简介：Express 服务器（端口 8530）：静态站点挂载 /530jx/ 路径（网址带 530jx），
 *           统一响应格式 {code, message, data}；批次2 商品接口，批次4 登录注册（bcrypt+JWT），
 *           批次5 三实体 CRUD + /stats 仪表盘统计（全部 token 鉴权），
 *           后续批次追加 LLM 接口。
 * 作者：金鑫 24001010530 计算机24005
 * 建立时间：2026-12-07  使用模型：GLM-5.3-Flash
 */
require('dotenv').config();
const jx530_express = require('express');
const jx530_path = require('path');
const jx530_fs = require('fs');                  // 批次20：图片上传落盘
const jx530_mysql = require('mysql2/promise');
const jx530_bcrypt = require('bcryptjs');        // 批次4：密码加密（加分项）
const jx530_jwt = require('jsonwebtoken');       // 批次4：登录 token 签发与校验
const jx530_ai = require('./models/jx530_ai_model'); // 批次6：大模型转发（密钥仅存后端）

const jx530_app = jx530_express();
const jx530_port = process.env.PORT || 8530;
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
jx530_app.use(jx530_express.json({ limit: '8mb' }));  // 解析 JSON 请求体（批次20 放宽到 8MB：图片以 dataURL 随 JSON 上传）
jx530_app.use('/530jx/', jx530_express.static(jx530_path.join(__dirname, '..', 'frontend'))); // 静态站点挂载：/530jx/ → xianyu530 目录（网址带 530jx）

// 功能名称：jx530_static_530jx —— 静态站点主路由：访问 http://localhost:8530/530jx/ 重定向到首页
// （批次10结构调整后页面在 frontend/html/ 子目录，重定向保证页面相对路径 ../images、../css 正确解析）
jx530_app.get('/530jx/', (jx530_req, jx530_res) => {
  jx530_res.redirect('/530jx/html/index.html');
});

// ============================================================
// 接口一：GET /api/jx530_goods —— 商品列表（含分类筛选 + 关键词搜索 + 分页）
// 查询参数：page（默认1）、pageSize（默认8）、category（可选）、keyword（可选）
// ============================================================
// 功能名称：jx530_getGoods —— 商品列表接口：按条件查询并分页返回 {list,total,page,pageSize}
// 后台模式：请求带 all=1 且 Authorization token 合法时包含下架商品（后台管理用）
async function jx530_getGoods(jx530_req, jx530_res) {
  try {
    const jx530_page = Math.max(1, parseInt(jx530_req.query.page) || 1);
    const jx530_pageSize = Math.min(50, Math.max(1, parseInt(jx530_req.query.pageSize) || 8));
    const jx530_category = (jx530_req.query.category || '').trim();
    const jx530_keyword = (jx530_req.query.keyword || '').trim();

    // 校验 all=1 是否携带合法 token，决定是否启用后台模式
    let jx530_adminMode = false;
    if (jx530_req.query.all === '1') {
      const jx530_header = jx530_req.headers.authorization || '';
      const jx530_token = jx530_header.startsWith('Bearer ') ? jx530_header.slice(7) : '';
      try {
        const jx530_payload = jx530_jwt.verify(jx530_token, jx530_jwt_secret);
        jx530_adminMode = jx530_payload.role === 'admin';   // 仅管理员可看下架商品
      } catch (jx530_e) { /* token 无效按前台处理 */ }
    }

    // 动态拼 WHERE：1=1 占位便于追加条件，参数化查询防注入
    let jx530_where = jx530_adminMode ? ' WHERE 1=1' : ' WHERE g.status = 1';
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

    // 当前页数据（联卖家表取昵称与头像，首页卡片展示卖家头像用）
    const [jx530_list] = await jx530_pool.query(
      `SELECT g.id, g.title, g.description, g.price, g.original_price, g.category,
              g.image, g.location, g.want_count, g.status, g.created_at,
              u.nickname AS seller_nickname, u.avatar AS seller_avatar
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
    jx530_ok(jx530_res, {
      service: 'jx530-xianyu-backend',
      db: 'connected',
      llm_configured: jx530_ai.jx530_llm_configured()   // 批次6：前端据此显示真实/演示模式
    });
  } catch (jx530_err) {
    jx530_fail(jx530_res, `数据库连接失败：${jx530_err.message}`);
  }
}
jx530_app.get('/api/jx530_health', jx530_health);

// ============================================================
// 接口十八：POST /api/jx530_ai_chat —— LLM 对话转发（批次6，密钥仅存后端）
// 请求体：{ jx_messages: [{role,content}...], jx_platform?: 'qiniu'|'siliconflow' }
// 响应 data：{ jx_reply: '模型回复文本' }
// ============================================================
// 功能名称：jx530_aiChat —— AI 对话接口：校验消息数组后转发大模型，统一响应包装
async function jx530_aiChat(jx530_req, jx530_res) {
  try {
    const jx530_messages = jx530_req.body.jx_messages;
    if (!Array.isArray(jx530_messages) || jx530_messages.length === 0 ||
        jx530_messages.some(m => !m || typeof m.content !== 'string')) {
      return jx530_fail(jx530_res, 'jx_messages 需为非空的消息数组');
    }
    // 限制上下文长度，防止请求体过大
    if (jx530_messages.length > 40) {
      return jx530_fail(jx530_res, '对话上下文过长（最多 40 条）');
    }
    const jx530_reply = await jx530_ai.jx530_chat_completion(
      jx530_messages, jx530_req.body.jx_platform
    );
    jx530_ok(jx530_res, { jx_reply: jx530_reply });
  } catch (jx530_err) {
    jx530_fail(jx530_res, `AI 调用失败：${jx530_err.message}`);
  }
}
jx530_app.post('/api/jx530_ai_chat', jx530_aiChat);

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
    jx530_req.user = jx530_jwt.verify(jx530_token, jx530_jwt_secret); // {id, username, role}
    jx530_next();
  } catch (jx530_err) {
    jx530_fail(jx530_res, '登录已过期，请重新登录', 401);
  }
}

// 功能名称：jx530_adminOnly —— 管理员校验中间件：仅 role=admin 可通过（后台增删改查接口专用）
// 普通用户访问后台数据接口返回业务码 403，实现「用户使用前台、管理员管理后台」的角色隔离
function jx530_adminOnly(jx530_req, jx530_res, jx530_next) {
  if (jx530_req.user.role !== 'admin') {
    return jx530_fail(jx530_res, '仅管理员可访问后台接口', 403);
  }
  jx530_next();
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
      'SELECT id, username, password, nickname, avatar, role FROM jx530_users WHERE username = ?',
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

    // 签发 JWT：载荷含 id/username/role，7 天过期（role 供管理员中间件校验）
    const jx530_token = jx530_jwt.sign(
      { id: jx530_user.id, username: jx530_user.username, role: jx530_user.role },
      jx530_jwt_secret,
      { expiresIn: '7d' }
    );
    jx530_ok(jx530_res, {
      token: jx530_token,
      user: { id: jx530_user.id, username: jx530_user.username, nickname: jx530_user.nickname, avatar: jx530_user.avatar, role: jx530_user.role }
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
      'SELECT id, username, nickname, avatar, phone, role, created_at FROM jx530_users WHERE id = ?',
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

// ============================================================
// 接口七：POST /api/jx530_goods —— 发布商品（token 鉴权，发布页提交）
// ============================================================
// 功能名称：jx530_addGoods —— 发布商品接口：校验标题/分类/价格后入库，卖家为当前登录用户
async function jx530_addGoods(jx530_req, jx530_res) {
  try {
    const jx530_title = String(jx530_req.body.title || '').trim();
    const jx530_category = String(jx530_req.body.category || '').trim();
    const jx530_price = parseFloat(jx530_req.body.price);
    const jx530_image = String(jx530_req.body.image || 'images/shoumaishangpin1.jpg').trim();

    // 基础校验：标题 2-50 字、价格必须为非负数字、分类限定五类
    const jx530_cats = ['数码', '手机', '玩车', '户外', '穿搭', '母婴', '宠植', '技能服务', '企业闲置', '家电', '图书', '服饰', '其他'];
    if (jx530_title.length < 2 || jx530_title.length > 50) {
      return jx530_fail(jx530_res, '标题需为 2-50 个字');
    }
    if (!jx530_cats.includes(jx530_category)) {
      return jx530_fail(jx530_res, '分类不正确（数码/家电/图书/服饰/其他）');
    }
    if (isNaN(jx530_price) || jx530_price < 0) {
      return jx530_fail(jx530_res, '价格需为不小于 0 的数字');
    }

    const [jx530_ret] = await jx530_pool.query(
      `INSERT INTO jx530_goods (title, description, price, original_price, category, image, seller_id, location)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        jx530_title,
        String(jx530_req.body.description || '').trim(),
        jx530_price,
        parseFloat(jx530_req.body.original_price) || null,
        jx530_category,
        jx530_image,
        jx530_req.user.id,
        String(jx530_req.body.location || '校内').trim() || '校内'
      ]
    );
    jx530_ok(jx530_res, { id: jx530_ret.insertId, title: jx530_title }, '发布成功');
  } catch (jx530_err) {
    jx530_fail(jx530_res, `发布失败：${jx530_err.message}`);
  }
}
jx530_app.post('/api/jx530_goods', jx530_auth, jx530_addGoods);

// ============================================================
// 接口八：PUT /api/jx530_goods/:id —— 修改商品（token 鉴权，后台管理）
// ============================================================
// 功能名称：jx530_updateGoods —— 修改商品接口：按 id 更新标题/价格/分类/描述等字段
async function jx530_updateGoods(jx530_req, jx530_res) {
  try {
    const jx530_id = jx530_req.params.id;
    const [jx530_rows] = await jx530_pool.query('SELECT id FROM jx530_goods WHERE id = ?', [jx530_id]);
    if (jx530_rows.length === 0) {
      return jx530_fail(jx530_res, `商品不存在（id=${jx530_id}）`, 404);
    }

    await jx530_pool.query(
      `UPDATE jx530_goods SET title = ?, description = ?, price = ?, original_price = ?,
              category = ?, image = ?, location = ? WHERE id = ?`,
      [
        String(jx530_req.body.title || '').trim() || '未命名商品',
        String(jx530_req.body.description || '').trim(),
        parseFloat(jx530_req.body.price) || 0,
        parseFloat(jx530_req.body.original_price) || null,
        String(jx530_req.body.category || '其他').trim(),
        String(jx530_req.body.image || 'images/shoumaishangpin1.jpg').trim(),
        String(jx530_req.body.location || '校内').trim() || '校内',
        jx530_id
      ]
    );
    jx530_ok(jx530_res, { id: Number(jx530_id) }, '修改成功');
  } catch (jx530_err) {
    jx530_fail(jx530_res, `修改失败：${jx530_err.message}`);
  }
}
jx530_app.put('/api/jx530_goods/:id', jx530_auth, jx530_adminOnly, jx530_updateGoods);

// ============================================================
// 接口九：DELETE /api/jx530_goods/:id —— 下架商品（token 鉴权，后台管理，软删除）
// 批次20 违规管理增强：请求体可带 { reason: '违规原因' }，带原因时以系统名义
// 给卖家发一条站内通知消息（违规下架闭环：下架 + 告知卖家原因）
// ============================================================
// 功能名称：jx530_deleteGoods —— 下架商品接口：置 status=0（软删除，保留数据）；
//          管理员填写违规原因时同步站内通知卖家
async function jx530_deleteGoods(jx530_req, jx530_res) {
  try {
    const jx530_id = jx530_req.params.id;
    const [jx530_rows] = await jx530_pool.query(
      'SELECT id, seller_id, title FROM jx530_goods WHERE id = ?', [jx530_id]
    );
    if (jx530_rows.length === 0) {
      return jx530_fail(jx530_res, `商品不存在（id=${jx530_id}）`, 404);
    }
    const [jx530_ret] = await jx530_pool.query(
      'UPDATE jx530_goods SET status = 0 WHERE id = ?', [jx530_id]
    );
    if (jx530_ret.affectedRows === 0) {
      return jx530_fail(jx530_res, `下架失败（id=${jx530_id}）`, 404);
    }
    // 违规原因通知：填写了原因才发（普通下架不打扰卖家）
    const jx530_reason = String(jx530_req.body.reason || '').trim();
    let jx530_notified = false;
    if (jx530_reason) {
      await jx530_pool.query(
        `INSERT INTO jx530_messages (from_user_id, to_user_id, goods_id, content)
         VALUES (1, ?, ?, ?)`,      // 发送方固定为 1 号管理员账号（与系统消息一致）
        [jx530_rows[0].seller_id, jx530_rows[0].id,
         `您的商品「${jx530_rows[0].title}」因违规被管理员下架，原因：${jx530_reason}。如有疑问请联系平台客服申诉。`]
      );
      jx530_notified = true;
    }
    jx530_ok(jx530_res, { id: Number(jx530_id), notified: jx530_notified },
      jx530_notified ? '已下架并通知卖家' : '已下架');
  } catch (jx530_err) {
    jx530_fail(jx530_res, `下架失败：${jx530_err.message}`);
  }
}
jx530_app.delete('/api/jx530_goods/:id', jx530_auth, jx530_adminOnly, jx530_deleteGoods);

// ============================================================
// 接口二十三：PUT /api/jx530_goods/:id/restore —— 恢复上架（批次20，管理员专用）
// 误下架或卖家申诉通过后，管理员可把下架商品重新置回在售（status 0 → 1）
// ============================================================
// 功能名称：jx530_restoreGoods —— 恢复上架接口：status 置回 1
async function jx530_restoreGoods(jx530_req, jx530_res) {
  try {
    const [jx530_ret] = await jx530_pool.query(
      'UPDATE jx530_goods SET status = 1 WHERE id = ?', [jx530_req.params.id]
    );
    if (jx530_ret.affectedRows === 0) {
      return jx530_fail(jx530_res, `商品不存在（id=${jx530_req.params.id}）`, 404);
    }
    jx530_ok(jx530_res, { id: Number(jx530_req.params.id) }, '已恢复上架');
  } catch (jx530_err) {
    jx530_fail(jx530_res, `恢复上架失败：${jx530_err.message}`);
  }
}
jx530_app.put('/api/jx530_goods/:id/restore', jx530_auth, jx530_adminOnly, jx530_restoreGoods);

// ============================================================
// 接口二十二：POST /api/jx530_upload —— 商品图片上传（批次20，管理员专用）
// 前端把本地图片读成 dataURL 随 JSON 提交，后端解码存入 frontend/images/uploads/，
// 返回存库标准路径 images/uploads/xxx.jpg（与内置图片路径格式一致，商品表 image 字段直接可用）
// ============================================================
// 功能名称：jx530_upload —— 图片上传接口：校验 dataURL → base64 解码 → 落盘 → 返回相对路径
async function jx530_upload(jx530_req, jx530_res) {
  try {
    const jx530_dataUrl = String(jx530_req.body.jx_data || '');
    const jx530_match = jx530_dataUrl.match(/^data:image\/(jpeg|jpg|png|webp|gif);base64,(.+)$/);
    if (!jx530_match) {
      return jx530_fail(jx530_res, '仅支持 jpg / png / webp / gif 格式图片');
    }
    const jx530_buf = Buffer.from(jx530_match[2], 'base64');
    if (jx530_buf.length === 0 || jx530_buf.length > 5 * 1024 * 1024) {
      return jx530_fail(jx530_res, '图片大小需在 5MB 以内');
    }
    const jx530_dir = jx530_path.join(__dirname, '..', 'frontend', 'images', 'uploads');
    jx530_fs.mkdirSync(jx530_dir, { recursive: true });   // 目录不存在则自动创建
    const jx530_name = `jx530_upload_${Date.now()}_${Math.random().toString(36).slice(2, 6)}.${jx530_match[1]}`;
    jx530_fs.writeFileSync(jx530_path.join(jx530_dir, jx530_name), jx530_buf);
    console.log(`[上传] 保存图片 ${jx530_name}（${(jx530_buf.length / 1024).toFixed(1)}KB）`);
    jx530_ok(jx530_res, { image: 'images/uploads/' + jx530_name }, '上传成功');
  } catch (jx530_err) {
    jx530_fail(jx530_res, `上传失败：${jx530_err.message}`);
  }
}
jx530_app.post('/api/jx530_upload', jx530_auth, jx530_adminOnly, jx530_upload);

// ============================================================
// 接口二十一：POST /api/jx530_goods/:id/want —— 商品想要人数 +1（批次19，需登录）
// 详情页「我想要」配套接口：仅登录即可（不需管理员），商品必须是在售（status=1）
// 响应 data：{ id, want_count: 累计后的新值 }
// ============================================================
// 功能名称：jx530_addWant —— 想要接口：登录用户对在售商品想要人数 +1，返回累计新值
async function jx530_addWant(jx530_req, jx530_res) {
  try {
    const [jx530_ret] = await jx530_pool.query(
      'UPDATE jx530_goods SET want_count = want_count + 1 WHERE id = ? AND status = 1',
      [jx530_req.params.id]
    );
    if (jx530_ret.affectedRows === 0) {
      return jx530_fail(jx530_res, `商品不存在（id=${jx530_req.params.id}）`, 404);
    }
    const [[jx530_row]] = await jx530_pool.query(
      'SELECT want_count FROM jx530_goods WHERE id = ?', [jx530_req.params.id]
    );
    jx530_ok(jx530_res, { id: Number(jx530_req.params.id), want_count: jx530_row.want_count }, '已标记想要');
  } catch (jx530_err) {
    jx530_fail(jx530_res, `想要操作失败：${jx530_err.message}`);
  }
}
jx530_app.post('/api/jx530_goods/:id/want', jx530_auth, jx530_addWant);

// ============================================================
// 接口十：GET /api/jx530_users —— 用户列表（token 鉴权，后台管理，搜索+分页）
// ============================================================
// 功能名称：jx530_getUsers —— 用户列表接口：keyword 模糊搜用户名/昵称，分页返回，不返回密码
async function jx530_getUsers(jx530_req, jx530_res) {
  try {
    const jx530_page = Math.max(1, parseInt(jx530_req.query.page) || 1);
    const jx530_pageSize = Math.min(50, Math.max(1, parseInt(jx530_req.query.pageSize) || 8));
    const jx530_keyword = (jx530_req.query.keyword || '').trim();

    let jx530_where = ' WHERE 1=1';
    const jx530_params = [];
    if (jx530_keyword) {
      jx530_where += ' AND (username LIKE ? OR nickname LIKE ?)';
      jx530_params.push(`%${jx530_keyword}%`, `%${jx530_keyword}%`);
    }

    const [jx530_countRows] = await jx530_pool.query(
      `SELECT COUNT(*) AS total FROM jx530_users${jx530_where}`, jx530_params
    );
    const [jx530_list] = await jx530_pool.query(
      `SELECT id, username, nickname, avatar, phone, created_at
         FROM jx530_users${jx530_where}
        ORDER BY id ASC
        LIMIT ? OFFSET ?`,
      [...jx530_params, jx530_pageSize, (jx530_page - 1) * jx530_pageSize]
    );
    jx530_ok(jx530_res, { list: jx530_list, total: jx530_countRows[0].total, page: jx530_page, pageSize: jx530_pageSize });
  } catch (jx530_err) {
    jx530_fail(jx530_res, `用户列表查询失败：${jx530_err.message}`);
  }
}
jx530_app.get('/api/jx530_users', jx530_auth, jx530_adminOnly, jx530_getUsers);

// ============================================================
// 接口十一：PUT /api/jx530_users/:id —— 修改用户昵称/手机号（token 鉴权，后台管理）
// ============================================================
// 功能名称：jx530_updateUser —— 修改用户接口：仅更新昵称与手机号（密码不动）
async function jx530_updateUser(jx530_req, jx530_res) {
  try {
    const jx530_id = jx530_req.params.id;
    const jx530_nickname = String(jx530_req.body.nickname || '').trim();
    const jx530_phone = String(jx530_req.body.phone || '').trim();
    if (!jx530_nickname) {
      return jx530_fail(jx530_res, '昵称不能为空');
    }
    if (jx530_phone && !/^1[3-9]\d{9}$/.test(jx530_phone)) {
      return jx530_fail(jx530_res, '手机号格式不正确（11 位，1 开头）');
    }
    const [jx530_ret] = await jx530_pool.query(
      'UPDATE jx530_users SET nickname = ?, phone = ? WHERE id = ?',
      [jx530_nickname, jx530_phone || null, jx530_id]
    );
    if (jx530_ret.affectedRows === 0) {
      return jx530_fail(jx530_res, `用户不存在（id=${jx530_id}）`, 404);
    }
    jx530_ok(jx530_res, { id: Number(jx530_id) }, '修改成功');
  } catch (jx530_err) {
    jx530_fail(jx530_res, `修改失败：${jx530_err.message}`);
  }
}
jx530_app.put('/api/jx530_users/:id', jx530_auth, jx530_adminOnly, jx530_updateUser);

// ============================================================
// 接口十二：DELETE /api/jx530_users/:id —— 删除用户（token 鉴权，后台管理）
// ============================================================
// 功能名称：jx530_deleteUser —— 删除用户接口：先删其商品与相关消息（外键约束），再删用户
async function jx530_deleteUser(jx530_req, jx530_res) {
  try {
    const jx530_id = jx530_req.params.id;
    // 先清关联数据，避免外键约束报错
    await jx530_pool.query('DELETE FROM jx530_goods WHERE seller_id = ?', [jx530_id]);
    await jx530_pool.query(
      'DELETE FROM jx530_messages WHERE from_user_id = ? OR to_user_id = ?', [jx530_id, jx530_id]
    );
    const [jx530_ret] = await jx530_pool.query('DELETE FROM jx530_users WHERE id = ?', [jx530_id]);
    if (jx530_ret.affectedRows === 0) {
      return jx530_fail(jx530_res, `用户不存在（id=${jx530_id}）`, 404);
    }
    jx530_ok(jx530_res, { id: Number(jx530_id) }, '删除成功（其商品与消息一并删除）');
  } catch (jx530_err) {
    jx530_fail(jx530_res, `删除失败：${jx530_err.message}`);
  }
}
jx530_app.delete('/api/jx530_users/:id', jx530_auth, jx530_adminOnly, jx530_deleteUser);

// ============================================================
// 接口二十：POST /api/jx530_users —— 后台新增用户（token 鉴权，管理员专用）
// 请求体：{ username, password, nickname?, phone?, role? }　批次18 补齐用户实体的「增」
// ============================================================
// 功能名称：jx530_addUser —— 后台新增用户接口：复用注册的校验规则，bcrypt 加密后入库
async function jx530_addUser(jx530_req, jx530_res) {
  try {
    const jx530_username = String(jx530_req.body.username || '').trim();
    const jx530_password = String(jx530_req.body.password || '');
    const jx530_nickname = String(jx530_req.body.nickname || '').trim() || jx530_username;
    const jx530_phone = String(jx530_req.body.phone || '').trim();
    const jx530_role = jx530_req.body.role === 'admin' ? 'admin' : 'user';

    // 与注册接口一致的正则校验
    const jx530_userRe = /^[a-zA-Z0-9_]{4,20}$/;
    const jx530_passRe = /^.{6,20}$/;
    if (!jx530_userRe.test(jx530_username)) {
      return jx530_fail(jx530_res, '用户名需为 4-20 位字母、数字或下划线');
    }
    if (!jx530_passRe.test(jx530_password)) {
      return jx530_fail(jx530_res, '密码长度需为 6-20 位');
    }
    if (jx530_phone && !/^1[3-9]\d{9}$/.test(jx530_phone)) {
      return jx530_fail(jx530_res, '手机号格式不正确（11 位，1 开头）');
    }

    // 用户名查重
    const [jx530_dup] = await jx530_pool.query(
      'SELECT id FROM jx530_users WHERE username = ?', [jx530_username]
    );
    if (jx530_dup.length > 0) {
      return jx530_fail(jx530_res, '用户名已存在，请换一个');
    }

    const jx530_hash = await jx530_bcrypt.hash(jx530_password, 10);
    const [jx530_ret] = await jx530_pool.query(
      `INSERT INTO jx530_users (username, password, nickname, avatar, phone, role)
       VALUES (?, ?, ?, 'images/wode.jpg', ?, ?)`,
      [jx530_username, jx530_hash, jx530_nickname, jx530_phone || null, jx530_role]
    );
    jx530_ok(jx530_res, { id: jx530_ret.insertId, username: jx530_username, nickname: jx530_nickname, role: jx530_role }, '新增成功');
  } catch (jx530_err) {
    jx530_fail(jx530_res, `新增用户失败：${jx530_err.message}`);
  }
}
jx530_app.post('/api/jx530_users', jx530_auth, jx530_adminOnly, jx530_addUser);

// ============================================================
// 接口十三：GET /api/jx530_messages —— 消息列表（token 鉴权，后台管理，搜索+分页）
// ============================================================
// 功能名称：jx530_getMessages —— 消息列表接口：keyword 搜内容，联双方昵称，分页返回
async function jx530_getMessages(jx530_req, jx530_res) {
  try {
    const jx530_page = Math.max(1, parseInt(jx530_req.query.page) || 1);
    const jx530_pageSize = Math.min(50, Math.max(1, parseInt(jx530_req.query.pageSize) || 8));
    const jx530_keyword = (jx530_req.query.keyword || '').trim();

    let jx530_where = ' WHERE 1=1';
    const jx530_params = [];
    if (jx530_keyword) {
      jx530_where += ' AND m.content LIKE ?';
      jx530_params.push(`%${jx530_keyword}%`);
    }

    const [jx530_countRows] = await jx530_pool.query(
      `SELECT COUNT(*) AS total FROM jx530_messages m${jx530_where}`, jx530_params
    );
    const [jx530_list] = await jx530_pool.query(
      `SELECT m.id, m.content, m.is_read, m.created_at, m.goods_id,
              u1.nickname AS from_nickname, u2.nickname AS to_nickname
         FROM jx530_messages m
         JOIN jx530_users u1 ON u1.id = m.from_user_id
         JOIN jx530_users u2 ON u2.id = m.to_user_id
        ${jx530_where}
        ORDER BY m.created_at DESC, m.id DESC
        LIMIT ? OFFSET ?`,
      [...jx530_params, jx530_pageSize, (jx530_page - 1) * jx530_pageSize]
    );
    jx530_ok(jx530_res, { list: jx530_list, total: jx530_countRows[0].total, page: jx530_page, pageSize: jx530_pageSize });
  } catch (jx530_err) {
    jx530_fail(jx530_res, `消息列表查询失败：${jx530_err.message}`);
  }
}
jx530_app.get('/api/jx530_messages', jx530_auth, jx530_adminOnly, jx530_getMessages);

// ============================================================
// 接口十四：POST /api/jx530_messages —— 发送系统消息（token 鉴权，后台管理）
// ============================================================
// 功能名称：jx530_addMessage —— 发送消息接口：后台以系统名义给指定用户发一条消息
async function jx530_addMessage(jx530_req, jx530_res) {
  try {
    const jx530_to = parseInt(jx530_req.body.to_user_id);
    const jx530_content = String(jx530_req.body.content || '').trim();
    if (!jx530_to) {
      return jx530_fail(jx530_res, '请选择接收用户');
    }
    if (!jx530_content) {
      return jx530_fail(jx530_res, '消息内容不能为空');
    }
    const [jx530_ret] = await jx530_pool.query(
      `INSERT INTO jx530_messages (from_user_id, to_user_id, goods_id, content)
       VALUES (1, ?, NULL, ?)`,      // 发送方固定为 1 号管理员账号
      [jx530_to, jx530_content]
    );
    jx530_ok(jx530_res, { id: jx530_ret.insertId }, '发送成功');
  } catch (jx530_err) {
    jx530_fail(jx530_res, `发送失败：${jx530_err.message}`);
  }
}
jx530_app.post('/api/jx530_messages', jx530_auth, jx530_adminOnly, jx530_addMessage);

// ============================================================
// 接口十九：PUT /api/jx530_messages/:id —— 修改消息（标记已读/未读，token 鉴权，后台管理）
// 请求体：{ is_read: 0|1 }　批次18 补齐消息实体的「改」，后台可把消息标记为已读/未读
// ============================================================
// 功能名称：jx530_updateMessage —— 修改消息接口：校验 is_read 取值后更新状态字段
async function jx530_updateMessage(jx530_req, jx530_res) {
  try {
    const jx530_isRead = parseInt(jx530_req.body.is_read);
    if (jx530_isRead !== 0 && jx530_isRead !== 1) {
      return jx530_fail(jx530_res, 'is_read 只能为 0（未读）或 1（已读）');
    }
    const [jx530_ret] = await jx530_pool.query(
      'UPDATE jx530_messages SET is_read = ? WHERE id = ?',
      [jx530_isRead, jx530_req.params.id]
    );
    if (jx530_ret.affectedRows === 0) {
      return jx530_fail(jx530_res, `消息不存在（id=${jx530_req.params.id}）`, 404);
    }
    jx530_ok(jx530_res, { id: Number(jx530_req.params.id), is_read: jx530_isRead }, '修改成功');
  } catch (jx530_err) {
    jx530_fail(jx530_res, `修改失败：${jx530_err.message}`);
  }
}
jx530_app.put('/api/jx530_messages/:id', jx530_auth, jx530_adminOnly, jx530_updateMessage);

// ============================================================
// 接口十五：DELETE /api/jx530_messages/:id —— 删除消息（token 鉴权，后台管理）
// ============================================================
// 功能名称：jx530_deleteMessage —— 删除消息接口：物理删除一条消息
async function jx530_deleteMessage(jx530_req, jx530_res) {
  try {
    const [jx530_ret] = await jx530_pool.query(
      'DELETE FROM jx530_messages WHERE id = ?', [jx530_req.params.id]
    );
    if (jx530_ret.affectedRows === 0) {
      return jx530_fail(jx530_res, `消息不存在（id=${jx530_req.params.id}）`, 404);
    }
    jx530_ok(jx530_res, { id: Number(jx530_req.params.id) }, '删除成功');
  } catch (jx530_err) {
    jx530_fail(jx530_res, `删除失败：${jx530_err.message}`);
  }
}
jx530_app.delete('/api/jx530_messages/:id', jx530_auth, jx530_adminOnly, jx530_deleteMessage);

// ============================================================
// 接口十六：GET /api/jx530_stats —— ECharts 仪表盘统计（token 鉴权，真实聚合数据）
// 返回：总量指标 + 分类分布（饼图）+ 近7日发布趋势（柱状图）+ 想要人数TOP5（条形图）
// ============================================================
// 功能名称：jx530_getStats —— 统计接口：五组 SQL 聚合一次性返回仪表盘全部数据
async function jx530_getStats(jx530_req, jx530_res) {
  try {
    // 总量指标：用户数 / 在售商品数 / 下架商品数 / 消息数
    const [[jx530_c]] = await jx530_pool.query(`
      SELECT
        (SELECT COUNT(*) FROM jx530_users)                              AS user_total,
        (SELECT COUNT(*) FROM jx530_goods WHERE status = 1)             AS goods_onsale,
        (SELECT COUNT(*) FROM jx530_goods WHERE status = 0)             AS goods_offsale,
        (SELECT COUNT(*) FROM jx530_messages)                           AS message_total
    `);

    // 分类分布（饼图）：各分类在售商品数
    const [jx530_byCategory] = await jx530_pool.query(
      `SELECT category, COUNT(*) AS value FROM jx530_goods
        WHERE status = 1 GROUP BY category ORDER BY value DESC`
    );

    // 近 7 日发布趋势（柱状图）：按日期统计发布量
    const [jx530_byDate] = await jx530_pool.query(`
      SELECT DATE_FORMAT(created_at, '%m-%d') AS day, COUNT(*) AS value
        FROM jx530_goods
       WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)
       GROUP BY day, DATE(created_at)
       ORDER BY DATE(created_at) ASC
    `);

    // 想要人数 TOP5（条形图）
    const [jx530_topWant] = await jx530_pool.query(
      `SELECT title, want_count AS value FROM jx530_goods
        WHERE status = 1 ORDER BY want_count DESC LIMIT 5`
    );

    jx530_ok(jx530_res, {
      totals: jx530_c,
      byCategory: jx530_byCategory,
      byDate: jx530_byDate,
      topWant: jx530_topWant
    });
  } catch (jx530_err) {
    jx530_fail(jx530_res, `统计查询失败：${jx530_err.message}`);
  }
}
jx530_app.get('/api/jx530_stats', jx530_auth, jx530_adminOnly, jx530_getStats);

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
