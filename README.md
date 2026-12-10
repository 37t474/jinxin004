# 闲鱼二手交易网站 —— 高级网页设计I 三级项目

> 金鑫　24001010530　计算机24005　《高级网页设计I》三级项目
> 前后端分离：原生 HTML/CSS/JS 前端 + Node/Express/MySQL 后端 + 管理后台 + AI 交易助理「鱼小智」

## 在其他电脑上运行（与本机效果一致）

### 环境要求
| 软件 | 要求 | 说明 |
| --- | --- | --- |
| Node.js | 18 及以上 | 后端运行环境 |
| MySQL | 8.x | 数据库，需知道本机 root 密码 |

### 启动步骤（4 步）
```bash
# 1. 克隆仓库后，安装后端依赖
cd backend
npm install

# 2. 配置数据库连接：复制 .env.example 为 .env，把 DB_PASSWORD 改成本机 MySQL 的 root 密码
#    （Windows 下可用：copy .env.example .env）
cp .env.example .env

# 3. 初始化数据库（自动建库 jx530_sanji + 建表 + 导入测试数据，可重复执行）
npm run init-db

# 4. 启动后端（端口固定 8600）
npm start
```
浏览器打开 **http://localhost:8600/530jx/** 即可（首页会自动跳转到 `html/index.html`）。

> 端口固定为 8600（`.env` 中 `PORT=8600`），所有电脑一致，页面接口均为同源 `/api/` 请求，无端口冲突问题。

### 测试账号
| 角色 | 账号 | 密码 | 权限 |
| --- | --- | --- | --- |
| 管理员 | admin | 123456 | 数据后台增删改查（ECharts 仪表盘 + 商品/用户/消息管理） |
| 普通用户 | jinxin | 123456 | 前台使用：浏览/发布/搜索/消息/个人中心 |

- 管理员登录入口：http://localhost:8600/530jx/html/admin-login.html（普通用户登录会被拒绝）
- 普通用户登录入口：http://localhost:8600/530jx/html/login.html
- 后台接口双重校验（登录 + 管理员角色），普通用户访问返回 403

### AI 助理（可选）
「鱼小智」AI 交易助理走后端转发大模型 API，密钥只在 `backend/.env` 配置（`LLM_API_KEY` 等，
参考 `.env.example` 注释）。不配置也能打开 AI 页，自动进入本地演示模式，不影响其他功能。

## 目录结构
```
├── frontend/          前端（纯静态，无构建工具）
│   ├── html/          14 个页面：index/tongcheng/publish/xiaoxi/xiaoxi-ai/profile/
│   │                  list/detail/search/login/register/settings/admin/admin-login
│   ├── css/           jinxin530.css（全站唯一外部样式表，姓名全拼命名）
│   ├── js/            页面脚本 + 本地 echarts.min.js + 登录态共享组件 jx530_auth.js
│   ├── images/        图片素材（107 张，全本地无 CDN）
│   └── fonts/         iconfont 字体图标
├── backend/           Node/Express 后端（端口 8600）
│   ├── server.js      全部接口：商品/用户/消息 CRUD + 登录注册(JWT+bcrypt) + 管理员校验 + AI 转发
│   ├── db/            数据库初始化脚本（npm run init-db 调用）
│   └── models/        AI 模型中间层
└── data/              数据库交付物
    ├── 24001010530-金鑫.sql           数据库导出（附录B命名）
    ├── jx530_init.sql                 初始化脚本（建库+建表+种子数据）
    └── 24001010530-金鑫-interface.md  接口文档（含 403 角色权限约定）
```

## 页面互链
底部导航五项互链：首页 `index.html` ↔ 同城 `tongcheng.html` ↔ 卖闲置 `publish.html`（中间凸起按钮）
↔ 消息 `xiaoxi.html`（→ AI 助理 `xiaoxi-ai.html`）↔ 我的 `profile.html`（→ 设置 `settings.html`）。

## 发布记录
- Gitee：https://gitee.com/jin-jinjinjin/gaojiwangye-sanjixiangmu
- GitHub：https://github.com/37t474/jinxin004
