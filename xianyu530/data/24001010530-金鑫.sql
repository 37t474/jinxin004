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
-- Current Database: `jx530_sanji`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `jx530_sanji` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `jx530_sanji`;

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
) ENGINE=InnoDB AUTO_INCREMENT=19 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='二手商品表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `jx530_goods`
--

LOCK TABLES `jx530_goods` WRITE;
/*!40000 ALTER TABLE `jx530_goods` DISABLE KEYS */;
INSERT INTO `jx530_goods` VALUES (1,'松下 fx33 藕粉色 数码相机','Panasonic/松下 卡片机，成色 9 成新，功能完好，送 2G SD 卡',389.00,962.00,'数码','images/shoumaishangpin1.jpg',2,'7.3km 西岗区',90,1,'2026-12-07 06:41:42'),(2,'品牌手机壳 16pm 全新','Apple/苹果 16 Pro Max 手机壳，仅拆封未使用，轻微使用痕迹',158.00,188.00,'数码','images/shoumaishangpin2.jpg',1,'校内 3 号楼',3,1,'2026-12-07 06:41:42'),(3,'Switch 游戏机 带两盘卡带','任天堂 Switch 国行，双卡带（塞尔达/马里奥），可同城面交',1150.00,2099.00,'数码','images/shoumaishangpin3.jpg',3,'5.1km 大东区',45,1,'2026-12-07 06:41:42'),(4,'联想小新笔记本 16G512G','办公学习流畅，i5 处理器，成色好，无拆修',3399.00,4899.00,'数码','images/shoumaishangpin4.jpg',3,'2.5km 和平区',12,1,'2026-12-07 06:41:42'),(5,'组装台机 i5 独显','自用组装台式机，i5-12400 + RTX3060，吃鸡无压力',2999.00,4500.00,'数码','images/zuzhuangtaiji.jpg',3,'3.8km 皇姑区',28,1,'2026-12-07 06:41:42'),(6,'MacBook Air M2 95新','M2 芯片 8+256，电池循环 52 次，含原装充电器',6599.00,8999.00,'数码','images/bijibendiannao.jpg',1,'校内 5 号楼',66,1,'2026-12-07 06:41:42'),(7,'iPad 第九代 64G','上课记笔记神器，贴膜带壳使用，无划痕',1688.00,2499.00,'数码','images/pingbandiannao.jpg',2,'1.2km 铁西区',33,1,'2026-12-07 06:41:42'),(8,'RTX 3060 显卡','矿难无关，个人自用，双风扇，测试正常',1299.00,2299.00,'数码','images/diannaoxianka.jpg',3,'6.0km 沈河区',19,1,'2026-12-07 06:41:42'),(9,'手机壳 收集党转让','各种手机壳 20 个打包出，iPhone 13/14 通用',39.90,99.00,'数码','images/shoujike,jpg.jpg',2,'校内 1 号楼',5,1,'2026-12-07 06:41:42'),(10,'蓝牙耳机 降噪豆','主动降噪，续航 30 小时，耳机套全新',299.00,599.00,'数码','images/lanyaerji.jpg',1,'2.0km 和平区',51,1,'2026-12-07 06:41:42'),(11,'智能手表 运动版','心率监测/睡眠分析，表带全新，包装齐全',459.00,899.00,'数码','images/zhinengshoubiao.jpg',2,'4.2km 大东区',17,1,'2026-12-07 06:41:42'),(12,'机械键盘 87 键','青轴手感，RGB 背光，键帽无打油',189.00,349.00,'数码','images/jianpan.jpg',3,'校内 7 号楼',9,1,'2026-12-07 06:41:42'),(13,'PS5 游戏光盘 3 张','战神/蜘蛛侠/对马岛，9 成新，可单出',260.00,468.00,'其他','images/youxiguangpan.jpg',2,'3.0km 皇姑区',14,1,'2026-12-07 06:41:42'),(14,'台式机内存条 16G','DDR4 3200MHz 8Gx2 套条，运行稳定',329.00,559.00,'数码','images/diannaoneicun.jpg',3,'1.5km 铁西区',8,1,'2026-12-07 06:41:42'),(15,'微单相机 索尼 a6400','旅游vlog神器，含 1655 套机镜头，快门数 8000',4899.00,6799.00,'数码','images/xiangji.jpg',1,'5.5km 沈河区',72,1,'2026-12-07 06:41:42'),(16,'品牌台机 i7 高配','i7-12700 + 32G + 1T 固态，设计剪辑流畅',4599.00,6999.00,'数码','images/pinpaidiannao.jpg',3,'2.8km 和平区',21,1,'2026-12-07 06:41:42'),(17,'批次5测试商品-已改价','修改后的描述',179.00,299.00,'数码','images/lanyaerji.jpg',1,'校内 9 号楼',0,0,'2026-12-07 06:59:24'),(18,'浏览器实测宝贝','',88.88,NULL,'数码','images/shoumaishangpin1.jpg',1,'校内',0,1,'2026-12-07 08:14:51');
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
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='私信消息表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `jx530_messages`
--

LOCK TABLES `jx530_messages` WRITE;
/*!40000 ALTER TABLE `jx530_messages` DISABLE KEYS */;
INSERT INTO `jx530_messages` VALUES (1,2,1,6,'你好，MacBook 可以刀一点吗？6500 面交',0,'2026-12-07 06:41:42'),(2,3,1,3,'Switch 的塞尔达卡带单独卖吗？',0,'2026-12-07 06:41:42'),(3,1,2,2,'手机壳今天下午能发货吗？',1,'2026-12-07 06:41:42'),(4,2,3,8,'显卡跑了甜甜圈吗？想看看烤机图',0,'2026-12-07 06:41:42'),(5,1,3,NULL,'欢迎来到闲鱼，祝你交易愉快！',1,'2026-12-07 06:41:42'),(6,1,2,NULL,'批次5系统消息测试',0,'2026-12-07 06:59:37');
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
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT '注册时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `username` (`username`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='用户表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `jx530_users`
--

LOCK TABLES `jx530_users` WRITE;
/*!40000 ALTER TABLE `jx530_users` DISABLE KEYS */;
INSERT INTO `jx530_users` VALUES (1,'jinxin','$2b$10$gton0jANXEbhrINKLARD/eVzJ83uDk78p9Aemp1cxoLBZgxQr7xhy','金鑫的小摊','images/youketouxiang.jpg','13800001053','2026-12-07 06:41:42'),(2,'xiaobai','$2b$10$gton0jANXEbhrINKLARD/eVzJ83uDk78p9Aemp1cxoLBZgxQr7xhy','小白的果冻','images/wode.jpg','13800001054','2026-12-07 06:41:42'),(3,'laowang','$2b$10$gton0jANXEbhrINKLARD/eVzJ83uDk78p9Aemp1cxoLBZgxQr7xhy','老王二手数码','images/xiaoxi.jpg','13800001055','2026-12-07 06:41:42'),(4,'test530','$2b$10$HtO/n5dhtbKITJlI0P9zRe2N5hg8h/.9lr7.4VCp7MW3bu/zB1IVu','测试同学改','images/wode.jpg','13899990000','2026-12-07 06:46:15'),(5,'student530','$2b$10$EHHMt0yFti3z7VPkeENlxOhYws3DkqnYgJ7.dpRFNn/Z7e0JGiWTy','测试同学','images/wode.jpg','13911112222','2026-12-07 06:50:20'),(6,'530jx','$2b$10$dexG20q3CWPPfHgja40IHuhBoX1Ne1FJqT0py9CH5SJl0k.6J6bTe','530jx','images/wode.jpg',NULL,'2026-12-07 08:34:29');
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

-- Dump completed on 2026-12-07 16:39:43
