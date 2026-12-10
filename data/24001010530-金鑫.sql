-- MySQL dump 10.13  Distrib 8.0.43, for Win64 (x86_64)
--
-- Host: localhost    Database: jx530_sanji
-- ------------------------------------------------------
-- Server version	8.0.43

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `jx530_goods`
--

DROP TABLE IF EXISTS `jx530_goods`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `jx530_goods` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '商品ID（详情页 URL ?id= 传参用）',
  `title` varchar(100) NOT NULL COMMENT '商品标题',
  `description` text COMMENT '商品描述',
  `price` decimal(10,2) NOT NULL COMMENT '售价（元）',
  `original_price` decimal(10,2) DEFAULT NULL COMMENT '原价（元）',
  `category` varchar(30) NOT NULL COMMENT '分类：数码/其他（与列表页筛选标签一致）',
  `image` varchar(255) NOT NULL COMMENT '商品图（本站本地 images/ 路径）',
  `seller_id` int NOT NULL COMMENT '卖家ID（关联 jx530_users.id）',
  `location` varchar(100) DEFAULT '校内' COMMENT '发货地/距离描述',
  `want_count` int DEFAULT '0' COMMENT '想要人数',
  `status` tinyint DEFAULT '1' COMMENT '1在售 0下架',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT '发布时间',
  PRIMARY KEY (`id`),
  KEY `fk_jx530_goods_seller` (`seller_id`),
  CONSTRAINT `fk_jx530_goods_seller` FOREIGN KEY (`seller_id`) REFERENCES `jx530_users` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=18 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='二手商品表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `jx530_goods`
--

LOCK TABLES `jx530_goods` WRITE;
/*!40000 ALTER TABLE `jx530_goods` DISABLE KEYS */;
INSERT INTO `jx530_goods` VALUES (1,'魅族手机 魅蓝note5 拆机件','Meizu/魅族 | 无任何维修。主板完好屏幕无裂，电池已老化，适合配件党或维修备用，附拆机实拍图',18.00,599.00,'手机','../images/shouji1.jpg',2,'1.2km 西岗区',35,1,'2026-12-10 06:03:12'),(2,'苹果iPhone X 256G 国行','Apple/苹果 | 无任何维修。关于本机实拍，256G 全网通，电池提示服务但功能一切正常',725.00,8399.00,'手机','../images/shouji2.jpg',1,'校内 2 号楼',21,1,'2026-12-10 06:03:12'),(3,'海信经典翻盖手机 老古董','Hisense/海信 | 无任何维修。千禧年翻盖功能机，收藏怀旧两相宜，按键手感依旧清脆',88.00,299.00,'手机','../images/shouji3.jpg',3,'8.9km 西岗区',9,1,'2026-12-10 06:03:12'),(4,'荣耀 HONOR 400 全新未拆','HONOR/荣耀 | 仅拆封验机。全新未激活 MagicOS，包装配件齐全，支持同城面交验货',2199.00,2699.00,'手机','../images/shouji4.jpg',4,'5.2km 沙河口区',14,1,'2026-12-10 06:03:12'),(5,'组装台机 i5 独显','自用组装台式机，i5-12400 + RTX3060，吃鸡无压力',2999.00,4500.00,'数码','../images/zuzhuangtaiji.jpg',3,'3.8km 皇姑区',28,1,'2026-12-10 06:03:12'),(6,'MacBook Air M2 95新','M2 芯片 8+256，电池循环 52 次，含原装充电器',6599.00,8999.00,'数码','../images/bijibendiannao.jpg',1,'校内 5 号楼',66,1,'2026-12-10 06:03:12'),(7,'iPad 第九代 64G','上课记笔记神器，贴膜带壳使用，无划痕',1688.00,2499.00,'数码','../images/pingbandiannao.jpg',2,'1.2km 铁西区',33,1,'2026-12-10 06:03:12'),(8,'RTX 3060 显卡','矿难无关，个人自用，双风扇，测试正常',1299.00,2299.00,'数码','../images/diannaoxianka.jpg',3,'6.0km 沈河区',19,1,'2026-12-10 06:03:12'),(9,'手机壳 收集党转让','各种手机壳 20 个打包出，iPhone 13/14 通用',39.90,99.00,'数码','../images/shoujike,jpg.jpg',2,'校内 1 号楼',5,1,'2026-12-10 06:03:12'),(10,'蓝牙耳机 降噪豆','主动降噪，续航 30 小时，耳机套全新',299.00,599.00,'数码','../images/lanyaerji.jpg',1,'2.0km 和平区',51,1,'2026-12-10 06:03:12'),(11,'智能手表 运动版','心率监测/睡眠分析，表带全新，包装齐全',459.00,899.00,'数码','../images/zhinengshoubiao.jpg',2,'4.2km 大东区',17,1,'2026-12-10 06:03:12'),(12,'机械键盘 87 键','青轴手感，RGB 背光，键帽无打油',189.00,349.00,'数码','../images/jianpan.jpg',3,'校内 7 号楼',9,1,'2026-12-10 06:03:12'),(13,'PS5 游戏光盘 3 张','战神/蜘蛛侠/对马岛，9 成新，可单出',260.00,468.00,'其他','../images/youxiguangpan.jpg',2,'3.0km 皇姑区',14,1,'2026-12-10 06:03:12'),(14,'台式机内存条 16G','DDR4 3200MHz 8Gx2 套条，运行稳定',329.00,559.00,'数码','../images/diannaoneicun.jpg',3,'1.5km 铁西区',8,1,'2026-12-10 06:03:12'),(15,'微单相机 索尼 a6400','旅游vlog神器，含 1655 套机镜头，快门数 8000',4899.00,6799.00,'数码','../images/xiangji.jpg',1,'5.5km 沈河区',72,1,'2026-12-10 06:03:12'),(16,'品牌台机 i7 高配','i7-12700 + 32G + 1T 固态，设计剪辑流畅',4599.00,6999.00,'数码','../images/pinpaidiannao.jpg',3,'2.8km 和平区',21,1,'2026-12-10 06:03:12'),(17,'测试普通用户发布手机','',99.90,NULL,'手机','../images/shoumaishangpin1.jpg',1,'校内',0,0,'2026-12-10 06:04:20');
/*!40000 ALTER TABLE `jx530_goods` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `jx530_messages`
--

DROP TABLE IF EXISTS `jx530_messages`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `jx530_messages` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '消息ID',
  `from_user_id` int NOT NULL COMMENT '发送方用户ID',
  `to_user_id` int NOT NULL COMMENT '接收方用户ID',
  `goods_id` int DEFAULT NULL COMMENT '关联商品ID（可空=系统消息）',
  `content` varchar(500) NOT NULL COMMENT '消息内容',
  `is_read` tinyint DEFAULT '0' COMMENT '0未读 1已读',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT '发送时间',
  PRIMARY KEY (`id`),
  KEY `fk_jx530_msg_from` (`from_user_id`),
  KEY `fk_jx530_msg_to` (`to_user_id`),
  CONSTRAINT `fk_jx530_msg_from` FOREIGN KEY (`from_user_id`) REFERENCES `jx530_users` (`id`),
  CONSTRAINT `fk_jx530_msg_to` FOREIGN KEY (`to_user_id`) REFERENCES `jx530_users` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='私信消息表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `jx530_messages`
--

LOCK TABLES `jx530_messages` WRITE;
/*!40000 ALTER TABLE `jx530_messages` DISABLE KEYS */;
INSERT INTO `jx530_messages` VALUES (1,2,1,6,'你好，MacBook 可以刀一点吗？6500 面交',0,'2026-12-10 06:03:12'),(2,3,1,3,'海信翻盖手机还能正常开机吗？想收来收藏',0,'2026-12-10 06:03:12'),(3,1,2,2,'iPhone X 今天下午能发货吗？',1,'2026-12-10 06:03:12'),(4,2,3,8,'显卡跑了甜甜圈吗？想看看烤机图',0,'2026-12-10 06:03:12'),(5,1,3,NULL,'欢迎来到闲鱼，祝你交易愉快！',1,'2026-12-10 06:03:12');
/*!40000 ALTER TABLE `jx530_messages` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `jx530_users`
--

DROP TABLE IF EXISTS `jx530_users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `jx530_users` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '用户ID',
  `username` varchar(50) NOT NULL COMMENT '登录账号',
  `password` varchar(100) NOT NULL COMMENT '密码（bcrypt 加密哈希）',
  `nickname` varchar(50) NOT NULL COMMENT '昵称',
  `avatar` varchar(255) DEFAULT NULL COMMENT '头像图片路径（本站本地 images/ 路径）',
  `phone` varchar(20) DEFAULT NULL COMMENT '手机号',
  `role` varchar(20) NOT NULL DEFAULT 'user' COMMENT '角色：user普通用户（前台使用） admin管理员（数据后台增删改查）',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT '注册时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `username` (`username`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='用户表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `jx530_users`
--

LOCK TABLES `jx530_users` WRITE;
/*!40000 ALTER TABLE `jx530_users` DISABLE KEYS */;
INSERT INTO `jx530_users` VALUES (1,'jinxin','$2b$10$gton0jANXEbhrINKLARD/eVzJ83uDk78p9Aemp1cxoLBZgxQr7xhy','金鑫的小摊','../images/youketouxiang.jpg','13800001053','user','2026-12-10 06:03:12'),(2,'xiaobai','$2b$10$gton0jANXEbhrINKLARD/eVzJ83uDk78p9Aemp1cxoLBZgxQr7xhy','小小手机配件','../images/wode.jpg','13800001054','user','2026-12-10 06:03:12'),(3,'laowang','$2b$10$gton0jANXEbhrINKLARD/eVzJ83uDk78p9Aemp1cxoLBZgxQr7xhy','三信旧行','../images/xiaoxi.jpg','13800001055','user','2026-12-10 06:03:12'),(4,'masha','$2b$10$gton0jANXEbhrINKLARD/eVzJ83uDk78p9Aemp1cxoLBZgxQr7xhy','马莎莎becky','../images/wode.jpg','13800001056','user','2026-12-10 06:03:12'),(5,'admin','$2b$10$gton0jANXEbhrINKLARD/eVzJ83uDk78p9Aemp1cxoLBZgxQr7xhy','平台管理员','../images/wode.jpg','13800000000','admin','2026-12-10 06:03:12');
/*!40000 ALTER TABLE `jx530_users` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-10 14:05:00
