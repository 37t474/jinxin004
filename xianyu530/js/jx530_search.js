/**
 * 功能名称：jx530_search.js —— 搜索页脚本（search.html）
 * 功能简介：搜索框输入关键词（支持从 URL ?keyword= 带入），热门关键词一键填充，
 *           调用 GET /api/jx530_goods?keyword= 搜索接口渲染结果，卡片点击进详情。
 * 作者：金鑫 24001010530 计算机24005
 * 建立时间：2026-12-07  使用模型：GLM-5.3-Flash
 */

const jx530_hotKeys = ['相机', '笔记本', '耳机', '手表', '显卡', 'Switch'];   // 热门搜索词

// 功能名称：jx530_renderHot —— 渲染热门关键词标签
function jx530_renderHot() {
  document.getElementById('jx530_hot_keys').innerHTML = jx530_hotKeys
    .map(jx530_k => `<span class="jx530-hot-key">${jx530_k}</span>`)
    .join('');
}

// 功能名称：jx530_doSearch —— 执行搜索：取输入框关键词调用接口，结果渲染为商品卡片列表
async function jx530_doSearch() {
  const jx530_keyword = document.getElementById('jx530_search_input').value.trim();
  const jx530_resultEl = document.getElementById('jx530_search_result');
  const jx530_tipEl = document.getElementById('jx530_result_tip');

  if (!jx530_keyword) {
    jx530_tipEl.textContent = '请输入想找的宝贝关键词';
    jx530_resultEl.innerHTML = '';
    return;
  }

  jx530_resultEl.innerHTML = '<p class="jx530-empty">搜索中…</p>';
  try {
    const jx530_data = await jx530_apiGet('/api/jx530_goods?pageSize=50&keyword=' + encodeURIComponent(jx530_keyword));
    jx530_tipEl.textContent = `“${jx530_keyword}” 共找到 ${jx530_data.total} 件宝贝`;
    jx530_resultEl.innerHTML = jx530_data.total === 0
      ? '<p class="jx530-empty">没有找到相关宝贝，换个关键词试试</p>'
      : jx530_data.list.map(jx530_buildGoodsCard).join('');
  } catch (jx530_err) {
    jx530_resultEl.innerHTML = '<p class="jx530-empty">后端未启动或接口异常：' + jx530_escapeHtml(jx530_err.message) + '</p>';
  }
}

// 功能名称：jx530_searchMain —— 搜索页入口：渲染热词、绑定搜索框回车/按钮/热词点击，并按 URL 参数自动搜索
function jx530_searchMain() {
  jx530_renderHot();

  const jx530_input = document.getElementById('jx530_search_input');
  const jx530_urlKeyword = new URLSearchParams(location.search).get('keyword');
  if (jx530_urlKeyword) {
    jx530_input.value = jx530_urlKeyword;    // 首页搜索栏跳转带入的关键词
    jx530_doSearch();
  }

  document.getElementById('jx530_search_btn').addEventListener('click', jx530_doSearch);
  jx530_input.addEventListener('keydown', function (jx530_ev) {
    if (jx530_ev.key === 'Enter') jx530_doSearch();
  });

  document.getElementById('jx530_hot_keys').addEventListener('click', function (jx530_ev) {
    const jx530_key = jx530_ev.target.closest('.jx530-hot-key');
    if (!jx530_key) return;
    jx530_input.value = jx530_key.textContent;
    jx530_doSearch();
  });

  jx530_bindCardClick(document.getElementById('jx530_search_result'));
}

jx530_searchMain();
