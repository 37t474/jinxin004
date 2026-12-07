# 闲鱼二手交易网站 —— 高级网页设计I 三级项目

> 金鑫　24001010530　计算机24005　指导教师项目：《高级网页设计I》三级项目
> 本项目是前期闲鱼 APP 页面作业（xianyu / xianyu2 / xianyu3 / xiaoxi / xiaoxi-ai）的整合与延伸。

## 项目简介
把移动端风格的闲鱼页面整合为一个完整的前后端分离网站：前端 6 个基础页面 + 后续批次的
列表/详情/搜索/登录/注册/个人中心 + Node/Express/MySQL 后端接口 + 后台管理 + ECharts 仪表盘
+ 大模型 AI 交易助理「鱼小智」。

## 技术架构
- **前端**：原生 HTML5 + CSS3 + JavaScript（无 UI 库、无外部 CDN，图片/图标/字体全本地）
- **样式**：全站统一引用 `css/jinxin530.css`（文件名为姓名全拼）
- **图标**：iconfont 字体图标 + SVG Symbol 两种技术（`fonts/` 本地文件）
- **后端**：Node.js + Express（批次2 起，`backend/`，端口 8600）
- **数据库**：MySQL，表名 `jx530_` 前缀
- **AI**：后端中间层调用大模型 API（Key 仅存后端），前端 AI 助理页降级可用

## 目录结构
```
xianyu530/
├── index.html        首页（原 xianyu3.html，商品区接口驱动）
├── publish.html      卖闲置发布页（原 xianyu.html）
├── profile.html      我的/个人中心（原 xianyu2.html）
├── xiaoxi.html       消息页（SVG Symbol 导航版）
├── xiaoxi-ai.html    AI 交易助理「鱼小智」（大模型调用）
├── tongcheng.html    同城页
├── list.html         商品列表页（批次3：分类筛选+搜索+分页，接口驱动）
├── detail.html       商品详情页（批次3：URL ?id= 传参）
├── search.html       搜索页（批次3：关键词搜索）
├── login.html        登录页（批次4：正则校验+token 保持登录态）
├── register.html     注册页（批次4：双重校验，成功后自动登录）
├── admin.html        后台管理页（批次5：ECharts 仪表盘 + 商品/用户/消息 CRUD）
├── css/              jinxin530.css 全站统一样式
├── js/               页面脚本（含本地 echarts.min.js、登录态共享组件 jx530_auth.js、后台管理脚本）
├── images/           图片素材（本地）
├── fonts/            iconfont 字体 + SVG Symbol（本地）
├── backend/          Node/Express 后端（批次2 起）
└── data/             数据库 SQL、接口文档与种子数据
```

## 运行步骤
1. **纯前端预览**（批次1 即可看，网址带 530jx）：在仓库根 `d:\qianduan` 启动
   ```
   python -m http.server 8022
   ```
   浏览器打开 `http://localhost:8022/530jx/xianyu530/index.html`（网址含 530jx）。
2. **前后端联调**（批次2 后）：先启动 MySQL 并导入 `data/` 下 SQL，再
   ```
   cd xianyu530/backend
   npm install
   npm start
   ```
   后端监听 8600 端口，静态站点挂载在 `http://localhost:8600/530jx/` 路径下（网址同样含 530jx）；
   AI 助理页批次6 起同源调用 `/api/jx530_ai_chat`（大模型密钥仅存 backend/.env），未启动后端时自动演示模式。

## 页面互链
底部导航五项互链：首页 `index.html` ↔ 同城 `tongcheng.html` ↔ 卖闲置 `publish.html`（中间凸起按钮）
↔ 消息 `xiaoxi.html`（→ AI 助理 `xiaoxi-ai.html`）↔ 我的 `profile.html`。

## 发布
- GitHub：https://github.com/37t474/jinxin004 （本目录随 530jx 仓库分批提交）
- GitHub Pages：https://37t474.github.io/jinxin004/
- Netlify：https://tubular-sunflower-25697c.netlify.app

## 开发批次
1. 基建迁移（本批次）：目录、素材、6 页迁移、统一 CSS、agents/README
2. MySQL 建库 + Express 接口（列表/详情/搜索/登录/注册，统一 `{code,message,data}`）
3. 前台补全：list 列表页、detail 详情页（URL 传参 id）、search 搜索页、首页接口驱动
4. 登录注册（正则校验、JWT token 保持、bcrypt 密码加密）+ 个人中心对接（已完成）
5. 后台管理：3 实体 CRUD + 搜索分页 + 未登录拦截 + ECharts 仪表盘（已完成）
6. LLM 集成（/api/jx530_ai_chat 同源转发，Key 仅存后端）+ 无 CDN 自查（已完成）
7. 文档三件套（提示词记录/接口文档/数据库文档）+ 演示视频 + 项目报告
