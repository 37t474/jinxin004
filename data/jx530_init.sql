-- ============================================================
-- 高级网页设计I 三级项目 · 数据库初始化脚本
-- 数据库：jx530_sanji（金鑫 24001010530 计算机24005）
-- 内容：建库 + 三张实体表（用户/商品/消息）+ 测试种子数据
-- 使用：cd xianyu530/backend && npm run init-db
-- ============================================================

-- ---------- 建库（utf8mb4 支持中文与表情） ----------
CREATE DATABASE IF NOT EXISTS jx530_sanji DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE jx530_sanji;

-- ---------- 用户表 ----------
DROP TABLE IF EXISTS jx530_messages;
DROP TABLE IF EXISTS jx530_goods;
DROP TABLE IF EXISTS jx530_users;

CREATE TABLE jx530_users (
  id          INT AUTO_INCREMENT PRIMARY KEY COMMENT '用户ID',
  username    VARCHAR(50)  NOT NULL UNIQUE  COMMENT '登录账号',
  password    VARCHAR(100) NOT NULL         COMMENT '密码（bcrypt 加密哈希）',
  nickname    VARCHAR(50)  NOT NULL         COMMENT '昵称',
  avatar      VARCHAR(255) DEFAULT NULL     COMMENT '头像图片路径（本站本地 images/ 路径）',
  phone       VARCHAR(20)  DEFAULT NULL     COMMENT '手机号',
  role        VARCHAR(20)  NOT NULL DEFAULT 'user' COMMENT '角色：user普通用户（前台使用） admin管理员（数据后台增删改查）',
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '注册时间'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户表';

-- ---------- 商品表 ----------
CREATE TABLE jx530_goods (
  id             INT AUTO_INCREMENT PRIMARY KEY COMMENT '商品ID（详情页 URL ?id= 传参用）',
  title          VARCHAR(100) NOT NULL          COMMENT '商品标题',
  description    TEXT                           COMMENT '商品描述',
  price          DECIMAL(10,2) NOT NULL         COMMENT '售价（元）',
  original_price DECIMAL(10,2) DEFAULT NULL     COMMENT '原价（元）',
  category       VARCHAR(30)  NOT NULL          COMMENT '分类：数码/其他（与列表页筛选标签一致）',
  image          VARCHAR(255) NOT NULL          COMMENT '商品图（本站本地 images/ 路径）',
  seller_id      INT          NOT NULL          COMMENT '卖家ID（关联 jx530_users.id）',
  location       VARCHAR(100) DEFAULT '校内'    COMMENT '发货地/距离描述',
  want_count     INT DEFAULT 0                  COMMENT '想要人数',
  status         TINYINT DEFAULT 1              COMMENT '1在售 0下架',
  created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '发布时间',
  CONSTRAINT fk_jx530_goods_seller FOREIGN KEY (seller_id) REFERENCES jx530_users(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='二手商品表';

-- ---------- 消息表 ----------
CREATE TABLE jx530_messages (
  id           INT AUTO_INCREMENT PRIMARY KEY COMMENT '消息ID',
  from_user_id INT NOT NULL                   COMMENT '发送方用户ID',
  to_user_id   INT NOT NULL                   COMMENT '接收方用户ID',
  goods_id     INT DEFAULT NULL               COMMENT '关联商品ID（可空=系统消息）',
  content      VARCHAR(500) NOT NULL          COMMENT '消息内容',
  is_read      TINYINT DEFAULT 0              COMMENT '0未读 1已读',
  created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '发送时间',
  CONSTRAINT fk_jx530_msg_from FOREIGN KEY (from_user_id) REFERENCES jx530_users(id),
  CONSTRAINT fk_jx530_msg_to   FOREIGN KEY (to_user_id)   REFERENCES jx530_users(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='私信消息表';

-- ============================================================
-- 种子数据（测试用）
-- ============================================================

-- 用户：4 个普通用户 + 1 个管理员（密码统一 123456，批次4 已改为 bcrypt 哈希存储，登录接口用 bcrypt.compare 校验）
-- 批次9：昵称对齐闲鱼参考截图（小小手机配件/三信旧行/马莎莎becky），新增第 4 个卖家账号
-- 批次10：新增 role 角色字段区分用户/管理员——admin 账号可进数据后台，其余仅前台使用
INSERT INTO jx530_users (id, username, password, nickname, avatar, phone, role) VALUES
(1, 'jinxin',  '$2b$10$gton0jANXEbhrINKLARD/eVzJ83uDk78p9Aemp1cxoLBZgxQr7xhy', '金鑫的小摊',   '../images/youketouxiang.jpg', '13800001053', 'user'),
(2, 'xiaobai', '$2b$10$gton0jANXEbhrINKLARD/eVzJ83uDk78p9Aemp1cxoLBZgxQr7xhy', '小小手机配件', '../images/wode.jpg',          '13800001054', 'user'),
(3, 'laowang', '$2b$10$gton0jANXEbhrINKLARD/eVzJ83uDk78p9Aemp1cxoLBZgxQr7xhy', '三信旧行',     '../images/xiaoxi.jpg',        '13800001055', 'user'),
(4, 'masha',   '$2b$10$gton0jANXEbhrINKLARD/eVzJ83uDk78p9Aemp1cxoLBZgxQr7xhy', '马莎莎becky',  '../images/wode.jpg',          '13800001056', 'user'),
(5, 'admin',   '$2b$10$gton0jANXEbhrINKLARD/eVzJ83uDk78p9Aemp1cxoLBZgxQr7xhy', '平台管理员',   '../images/wode.jpg',          '13800000000', 'admin');

-- 商品：16 个（批次9：前 4 个改为参考截图同款手机商品，图片 shouji1-4.jpg 全部本地）
-- 卡片描述采用「品牌 | 成色说明」格式，与闲鱼参考图卡片副标题一致
INSERT INTO jx530_goods (title, description, price, original_price, category, image, seller_id, location, want_count) VALUES
('魅族手机 魅蓝note5 拆机件', 'Meizu/魅族 | 无任何维修。主板完好屏幕无裂，电池已老化，适合配件党或维修备用，附拆机实拍图', 18.00, 599.00, '手机', '../images/shouji1.jpg', 2, '1.2km 西岗区', 35),
('苹果iPhone X 256G 国行', 'Apple/苹果 | 无任何维修。关于本机实拍，256G 全网通，电池提示服务但功能一切正常', 725.00, 8399.00, '手机', '../images/shouji2.jpg', 1, '校内 2 号楼', 21),
('海信经典翻盖手机 老古董', 'Hisense/海信 | 无任何维修。千禧年翻盖功能机，收藏怀旧两相宜，按键手感依旧清脆', 88.00, 299.00, '手机', '../images/shouji3.jpg', 3, '8.9km 西岗区', 9),
('荣耀 HONOR 400 全新未拆', 'HONOR/荣耀 | 仅拆封验机。全新未激活 MagicOS，包装配件齐全，支持同城面交验货', 2199.00, 2699.00, '手机', '../images/shouji4.jpg', 4, '5.2km 沙河口区', 14),
('组装台机 i5 独显', '自用组装台式机，i5-12400 + RTX3060，吃鸡无压力', 2999.00, 4500.00, '数码', '../images/zuzhuangtaiji.jpg', 3, '3.8km 皇姑区', 28),
('MacBook Air M2 95新', 'M2 芯片 8+256，电池循环 52 次，含原装充电器', 6599.00, 8999.00, '数码', '../images/bijibendiannao.jpg', 1, '校内 5 号楼', 66),
('iPad 第九代 64G', '上课记笔记神器，贴膜带壳使用，无划痕', 1688.00, 2499.00, '数码', '../images/pingbandiannao.jpg', 2, '1.2km 铁西区', 33),
('RTX 3060 显卡', '矿难无关，个人自用，双风扇，测试正常', 1299.00, 2299.00, '数码', '../images/diannaoxianka.jpg', 3, '6.0km 沈河区', 19),
('手机壳 收集党转让', '各种手机壳 20 个打包出，iPhone 13/14 通用', 39.90, 99.00, '数码', '../images/shoujike,jpg.jpg', 2, '校内 1 号楼', 5),
('蓝牙耳机 降噪豆', '主动降噪，续航 30 小时，耳机套全新', 299.00, 599.00, '数码', '../images/lanyaerji.jpg', 1, '2.0km 和平区', 51),
('智能手表 运动版', '心率监测/睡眠分析，表带全新，包装齐全', 459.00, 899.00, '数码', '../images/zhinengshoubiao.jpg', 2, '4.2km 大东区', 17),
('机械键盘 87 键', '青轴手感，RGB 背光，键帽无打油', 189.00, 349.00, '数码', '../images/jianpan.jpg', 3, '校内 7 号楼', 9),
('PS5 游戏光盘 3 张', '战神/蜘蛛侠/对马岛，9 成新，可单出', 260.00, 468.00, '其他', '../images/youxiguangpan.jpg', 2, '3.0km 皇姑区', 14),
('台式机内存条 16G', 'DDR4 3200MHz 8Gx2 套条，运行稳定', 329.00, 559.00, '数码', '../images/diannaoneicun.jpg', 3, '1.5km 铁西区', 8),
('微单相机 索尼 a6400', '旅游vlog神器，含 1655 套机镜头，快门数 8000', 4899.00, 6799.00, '数码', '../images/xiangji.jpg', 1, '5.5km 沈河区', 72),
('品牌台机 i7 高配', 'i7-12700 + 32G + 1T 固态，设计剪辑流畅', 4599.00, 6999.00, '数码', '../images/pinpaidiannao.jpg', 3, '2.8km 和平区', 21);

-- 消息：5 条（含系统消息与买家私信；批次9 同步前 4 条商品改动）
INSERT INTO jx530_messages (from_user_id, to_user_id, goods_id, content, is_read) VALUES
(2, 1, 6, '你好，MacBook 可以刀一点吗？6500 面交', 0),
(3, 1, 3, '海信翻盖手机还能正常开机吗？想收来收藏', 0),
(1, 2, 2, 'iPhone X 今天下午能发货吗？', 1),
(2, 3, 8, '显卡跑了甜甜圈吗？想看看烤机图', 0),
(1, 3, NULL, '欢迎来到闲鱼，祝你交易愉快！', 1);
