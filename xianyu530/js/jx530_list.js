/**
 * 功能名称：jx530_list.js —— 商品列表页脚本（list.html）
 * 功能简介：读取 URL 参数 category/keyword，渲染分类筛选标签；点击标签切换分类，
 *           调用 GET /api/jx530_goods 接口分页加载商品（上一页/下一页），卡片点击进详情。
 * 作者：金鑫 24001010530 计算机24005
 * 建立时间：2026-12-07  使用模型：GLM-5.3-Flash
 */

const jx530_categories = ['全部', '数码', '其他'];   // 与数据库 category 字段一致
let jx530_curCategory = '';                          // 当前分类（'' = 全部）
let jx530_curPage = 1;                               // 当前页码
let jx530_pageSize = 8;                              // 每页条数
let jx530_totalPages = 1;                            // 总页数（接口 total 计算得出）

// 功能名称：jx530_initFromUrl —— 从 URL ?category= 初始化选中分类（支持从首页分类入口跳转）
function jx530_initFromUrl() {
  const jx530_urlCat = new URLSearchParams(location.search).get('category') || '全部';
  jx530_curCategory = jx530_categories.includes(jx530_urlCat) ? jx530_urlCat : '全部';
}

// 功能名称：jx530_renderFilter —— 渲染分类筛选标签条，先清除全部选中再设置当前选中
function jx530_renderFilter() {
  const jx530_bar = document.getElementById('jx530_filter_bar');
  jx530_bar.innerHTML = jx530_categories
    .map(jx530_c => `<span class="jx530-filter-item${jx530_c === jx530_curCategory ? ' jx530-filter-active' : ''}" data-jx530-cat="${jx530_c}">${jx530_c}</span>`)
    .join('');
}

// 功能名称：jx530_loadList —— 调用商品列表接口（带分类/分页参数）并渲染卡片与分页状态
async function jx530_loadList() {
  const jx530_listEl = document.getElementById('jx530_goods_list');
  jx530_listEl.innerHTML = '<p class="jx530-empty">加载中…</p>';
  try {
    const jx530_params = new URLSearchParams({
      page: jx530_curPage,
      pageSize: jx530_pageSize
    });
    if (jx530_curCategory !== '全部') {
      jx530_params.set('category', jx530_curCategory);
    }
    const jx530_data = await jx530_apiGet('/api/jx530_goods?' + jx530_params.toString());

    jx530_totalPages = Math.max(1, Math.ceil(jx530_data.total / jx530_pageSize));
    jx530_listEl.innerHTML = jx530_data.total === 0
      ? '<p class="jx530-empty">该分类暂无在售商品</p>'
      : jx530_data.list.map(jx530_buildGoodsCard).join('');
    document.getElementById('jx530_page_info').textContent = `第 ${jx530_data.page} 页 / 共 ${jx530_totalPages} 页（${jx530_data.total} 件）`;
    document.getElementById('jx530_btn_prev').disabled = jx530_data.page <= 1;
    document.getElementById('jx530_btn_next').disabled = jx530_data.page >= jx530_totalPages;
  } catch (jx530_err) {
    jx530_listEl.innerHTML = '<p class="jx530-empty">后端未启动或接口异常：' + jx530_escapeHtml(jx530_err.message) + '</p>';
  }
}

// 功能名称：jx530_bindEvents —— 绑定筛选标签点击（先清全部选中再设当前）与翻页按钮事件
function jx530_bindEvents() {
  document.getElementById('jx530_filter_bar').addEventListener('click', function (jx530_ev) {
    const jx530_item = jx530_ev.target.closest('.jx530-filter-item');
    if (!jx530_item) return;
    jx530_curCategory = jx530_item.dataset.jx530Cat;
    jx530_curPage = 1;
    jx530_renderFilter();          // 先清除所有选中再设置当前元素的选中状态
    jx530_loadList();
  });

  document.getElementById('jx530_btn_prev').addEventListener('click', function () {
    if (jx530_curPage > 1) { jx530_curPage--; jx530_loadList(); }
  });
  document.getElementById('jx530_btn_next').addEventListener('click', function () {
    if (jx530_curPage < jx530_totalPages) { jx530_curPage++; jx530_loadList(); }
  });

  jx530_bindCardClick(document.getElementById('jx530_goods_list'));
}

// 功能名称：jx530_listMain —— 列表页入口：初始化分类 → 渲染筛选条 → 绑定事件 → 首次加载
function jx530_listMain() {
  jx530_initFromUrl();
  jx530_renderFilter();
  jx530_bindEvents();
  jx530_loadList();
}

jx530_listMain();
