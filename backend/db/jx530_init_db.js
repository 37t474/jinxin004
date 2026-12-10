/**
 * 功能名称：jx530_init_db.js —— 数据库初始化脚本
 * 功能简介：读取 data/jx530_init.sql（建库建表+种子数据），通过 mysql2 一次性执行，
 *           终端打印每步结果；重复执行安全（SQL 内含 DROP+CREATE，会重置数据）。
 * 作者：金鑫 24001010530 计算机24005
 * 建立时间：2026-12-07  使用模型：GLM-5.3-Flash
 */
require('dotenv').config();
const jx530_fs = require('fs');
const jx530_path = require('path');
const jx530_mysql = require('mysql2/promise');

// 功能名称：jx530_main —— 连接 MySQL 并执行建库建表 SQL，成功/失败均打印中文日志
async function jx530_main() {
  const jx530_sqlFile = jx530_path.join(__dirname, '..', '..', 'data', 'jx530_init.sql');
  const jx530_sql = jx530_fs.readFileSync(jx530_sqlFile, 'utf8');

  // 先不指定数据库连接（SQL 内部会 CREATE DATABASE / USE）
  const jx530_conn = await jx530_mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    multipleStatements: true                // 允许一次执行多语句
  });

  try {
    console.log('== 开始初始化数据库 jx530_sanji ==');
    const [jx530_results] = await jx530_conn.query(jx530_sql);

    // 打印每个语句的结果（建库/建表/插入）
    jx530_results.forEach((jx530_r, jx530_i) => {
      if (jx530_r.affectedRows !== undefined) {
        console.log(`  语句${jx530_i + 1}: 影响行数 ${jx530_r.affectedRows}`);
      }
    });

    // 校验：查询三张表的行数
    const [jx530_rows] = await jx530_conn.query(`
      SELECT
        (SELECT COUNT(*) FROM jx530_sanji.jx530_users)    AS users,
        (SELECT COUNT(*) FROM jx530_sanji.jx530_goods)    AS goods,
        (SELECT COUNT(*) FROM jx530_sanji.jx530_messages) AS messages
    `);
    console.log(`== 初始化完成：用户 ${jx530_rows[0].users} 条 / 商品 ${jx530_rows[0].goods} 条 / 消息 ${jx530_rows[0].messages} 条 ==`);
  } finally {
    await jx530_conn.end();
  }
}

jx530_main().catch(jx530_err => {
  console.error('初始化失败：', jx530_err.message);
  process.exit(1);
});
