# agents.md —— 闲鱼三级项目（xianyu530）

> 作者：金鑫　学号：24001010530　班级：计算机24005
> 本文件是《高级网页设计I》三级项目的 AI 协作约定，供后续批次开发时遵守。

## 项目类型
- 前端：静态 HTML/CSS/JS（无构建工具），位于本目录（`xianyu530/`）。
- 后端：Node.js + Express + MySQL（`backend/` 目录，批次2 创建）。
- 所有页面引用**同一个**外部样式表 `css/jinxin530.css`（文件名为姓名全拼，指导书要求）。

## 目录约定
| 目录 | 用途 |
| --- | --- |
| `css/` | 统一外部样式表 `jinxin530.css` |
| `js/` | 页面脚本（如 AI 助理 `jx530_xiaoxi_ai.js`） |
| `images/` | 全部图片素材（本地，禁用图片 CDN） |
| `fonts/` | iconfont 字体文件 + `iconfont.js`（SVG Symbol），目录名不得含空格 |
| `backend/` | Node/Express 后端（接口统一返回 `{code,message,data}`） |
| `data/` | 数据库 SQL 导出、种子数据 |

## 命名约定（必须遵守）
- 新建 CSS 类名、id、JS 变量统一 `jx530_` 前缀（字母开头，CSS/JS 合法）。
- 数据库表名、字段名以 `jx530_` 开头（如 `jx530_goods`、`jx530_category`、`jx530_user`）。
- 存量迁移页面的 `jx-` 前缀类名保留，不回溯改名；页面级样式冲突用容器作用域类
  （`jx-page-publish` / `jx-page-profile`）区分。

## 页面约定
- 页面清单（6 页，后续批次扩展 list/detail/search/login/register/admin）：
  `index.html`（首页）、`publish.html`（卖闲置）、`profile.html`（我的）、
  `xiaoxi.html`（消息）、`xiaoxi-ai.html`（AI 助理）、`tongcheng.html`（同城）。
- 页面互链走底部导航（fixed 固定 + flex 五等分 + 中间凸起卖闲置按钮）。
- 详情页必须通过 URL 传参 `?id=xxx` 接收商品编号。
- 新建 HTML 必须包含返回 `index.html` 的链接。

## 注释约定
- 每个 HTML/JS/CSS 文件头部注释：功能名称、功能简介、作者金鑫、建立时间、使用模型。
- JS **每个函数**上方标注「功能名称及简介」注释。
- 文档统一简体中文；文件路径与代码标识符保留英文。

## 资源与技术约束
- 图片、图标、字体全部本地文件（`images/`、`fonts/`），**禁止**任何形式的外部 CDN。
- ECharts/Swiper/animate.css 允许使用，但必须下载为本地文件。
- LLM 调用：AI 助理页通过后端中间层调用大模型（API Key 只存后端，前端不持有）。
- 后端接口统一前缀 `/api/`，响应格式 `{code, message, data}`。

## 提示词留痕
- 所有提示词追加写入 `../jx530_prompt.md`（只追加，不覆盖历史）。

## Git 提交约定
- 提交信息使用 `feat:` / `fix:` 前缀，分批次提交，禁止一次性打包 push。
- 仓库：GitHub `jinxin004`（SSH），仓库根为 `530jx/`，本项目位于 `xianyu530/` 子目录。
