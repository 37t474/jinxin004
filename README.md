# 闲鱼二手交易网站 —— 高级网页设计I 三级项目

> 金鑫　24001010530　计算机24005　《高级网页设计I》三级项目
> 前后端分离的移动端仿闲鱼二手交易网站：前台 12 页 + 后台管理 + Node/Express/MySQL 接口 + 大模型 AI 交易助理「鱼小智」。

## 项目简介
把移动端风格的闲鱼页面整合为一个完整的前后端分离网站：
- **前台**（`frontend/html/`，12 页）：首页、商品列表、商品详情、搜索、登录、注册、个人中心、卖闲置发布、消息、AI 助理、同城、设置
- **后台**（`admin.html` + `admin-login.html`）：商品/用户/消息三实体增删改查（搜索+分页）+ ECharts 仪表盘
- **后端**（`backend/`）：Node.js + Express，21 个 RESTful 接口，统一 `{code,message,data}` 响应
- **数据库**（MySQL `jx530_sanji`）：jx530_users / jx530_goods / jx530_messages 三表，utf8mb4

## 技术架构
- **前端**：原生 HTML5 + CSS3 + JavaScript（ES6+，无 UI 库、无 CDN，图片/图标/字体全本地）
- **样式**：全站统一引用 `frontend/css/jinxin530.css`（文件名为姓名全拼）
- **图标**：iconfont 字体图标 + SVG Symbol 两种技术（`frontend/fonts/` 本地文件）
- **后端**：Node.js + Express（`backend/server.js`，端口 8530）
- **数据库**：MySQL 8.0，表名/字段名 `jx530_` 前缀，密码 bcrypt 哈希，查询全参数化
- **登录态**：JWT token 存 localStorage，请求头 Bearer 携带，401 统一拦截跳登录
- **AI**：后端中间层转发大模型 API（密钥仅存 `backend/.env`，不入库），前端离线自动降级演示模式

## 目录结构
```
├── frontend/                 # 前端（前后端分离）
│   ├── html/                 # 14 个页面（前台 12 页 + 后台 2 页）
│   ├── css/jinxin530.css     # 全站唯一外部样式表（姓名全拼命名）
│   ├── js/                   # 页面脚本 + 本地 echarts.min.js + 登录态组件 jx530_auth.js
│   ├── images/               # 图片素材（本地）
│   └── fonts/                # iconfont 字体 + SVG Symbol（本地）
├── backend/                  # Node/Express 后端
│   ├── server.js             # 21 个接口（含鉴权中间件）
│   ├── .env                  # 本地配置（数据库密码/密钥，不入库，提供 .env.example）
│   └── .env.example          # 配置模板
├── data/                     # 文档与数据
│   ├── 24001010530-金鑫-interface.md    # 接口文档（请求/响应示例）
│   ├── 24001010530-金鑫-database.md     # 数据库文档
│   ├── 24001010530-金鑫-prompt.md       # 提示词记录（20+ 条）
│   ├── 24001010530-金鑫.sql             # 数据库导出（可据此重建库）
│   └── jx530_init.sql                   # 建表初始化 SQL
├── agents.md                 # 项目协作约定（命名/目录/代码风格）
└── README.md                 # 本文件
```

## 本地运行步骤
1. **环境要求**：Node.js 18+、MySQL 8.0。
2. **建库**：MySQL 中执行 `data/jx530_init.sql`（或导入 `data/24001010530-金鑫.sql`），得到 `jx530_sanji` 库与种子数据（用户 jinxin/laowang/admin，密码 123456）。
3. **配置后端**：复制 `backend/.env.example` 为 `backend/.env`，填入本机 MySQL 账号密码（DB_HOST/DB_USER/DB_PASSWORD/DB_NAME）。
4. **启动后端**：
   ```
   cd backend
   npm install
   npm start
   ```
5. **访问**：浏览器打开 `http://localhost:8530/530jx/`（自动跳转首页）；后台管理 `http://localhost:8530/530jx/html/admin-login.html`（管理员账号 admin / 123456）。
6. **在线预览**（纯前端演示数据模式，无后端）：https://37t474.github.io/jinxin004/frontend/html/index.html

## 页面互链
底部导航五项互链：首页 `index.html` ↔ 同城 `tongcheng.html` ↔ 卖闲置 `publish.html`（中间凸起按钮）
↔ 消息 `xiaoxi.html`（→ AI 助理 `xiaoxi-ai.html`）↔ 我的 `profile.html`。

## 发布
- GitHub：https://github.com/37t474/jinxin004 （公开仓库，分批次提交）
- Gitee：https://gitee.com/jin-jinjinjin/gaojiwangye-sanjixiangmu （公开仓库）
- GitHub Pages：https://37t474.github.io/jinxin004/
- Netlify：https://tubular-sunflower-25697c.netlify.app

## 开发批次
1. 基建迁移：目录、素材、6 页迁移、统一 CSS、agents/README
2. MySQL 建库 + Express 接口（列表/详情/搜索/登录/注册，统一 `{code,message,data}`）
3. 前台补全：list 列表页、detail 详情页（URL 传参 id）、search 搜索页、首页接口驱动
4. 登录注册（正则校验、JWT token 保持、bcrypt 密码加密）+ 个人中心对接
5. 后台管理：3 实体 CRUD + 搜索分页 + 未登录拦截 + ECharts 仪表盘
6. LLM 集成（/api/jx530_ai_chat 同源转发，Key 仅存后端）+ 无 CDN 自查
7. 文档三件套（提示词记录/接口文档/数据库文档）+ 演示视频 + 项目报告
8. 网络容错（离线横幅/轻提示/演示数据兜底）+ 未登录访问控制 + AI 页导航样式修复
9. 后台补齐消息「改」（PUT 标记已读）与用户「增」（POST 后台新增用户）
10. 批次19：发布页 AI 润色 + 商品收藏/想要互动
