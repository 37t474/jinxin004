/**
 * 功能名称：server.js —— 闲鱼三级项目后端服务入口
 * 功能简介：Express 服务器（端口 8600）：静态站点挂载 /530jx/ 路径（网址带 530jx），
 *           统一响应格式 {code, message, data}；批次2 提供商品列表/详情/搜索三个基础接口，
 *           后续批次追加登录注册/消息/收藏/后台管理/LLM 接口。
 * 作者：金鑫 24001010530 计算机24005
 * 建立时间：2026-12-07  使用模型：GLM-5.3-Flash
 */
require('dotenv').config();
const jx530_express = require('express');
const jx530_path = require('path');
const jx530_mysql = require('mysql2/promise');

const jx530_app = jx530_express();
const jx530_port = process.env.PORT || 8600;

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
