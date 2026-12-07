/**
 * 功能名称：jx530_index.js —— 首页脚本（index.html）
 * 功能简介：首页商品区从静态写死改为接口驱动——调用 GET /api/jx530_goods 渲染推荐商品卡片
 *           （两列瀑布样式，点击进详情页）；顶部搜索栏提交后跳转 search.html?keyword= 关键词。
 * 作者：金鑫 24001010530 计算机24005
 * 建立时间：2026-12-07  使用模型：GLM-5.3-Flash
 */

// 功能名称：jx530_buildIndexCard —— 把一条商品数据拼成首页两列卡片 HTML（沿用 .jx-product-card 结构）
function jx530_buildIndexCard(jx530_item) {
  return `
    <div class="jx-product-card" data-jx530-id="${jx530_item.id}">
      <div class="product-img-wrap">
        <img src="${jx530_escapeHtml(jx530_item.image)}" alt="${jx530_escapeHtml(jx530_item.title)}">
        <span class="tag-baoyou">包邮</span>
      </div>
      <div class="product-info">
        <p class="product-title">${jx530_escapeHtml(jx530_item.title)}</p>
        <p class="product-desc">${jx530_escapeHtml(jx530_item.location)}</p>
        <p class="product-price">¥${jx530_escapeHtml(jx530_item.price)} <span class="want-count">${jx530_escapeHtml(jx530_item.want_count)}人想要</span></p>
        <div class="product-seller">
          <span class="seller-name">${jx530_escapeHtml(jx530_item.seller_nickname)}</span>
          <span class="star">★★★★★</span>
        </div>
      </div>
    </div>`;
}

// 功能名称：jx530_loadIndexGoods —— 加载首页推荐商品（第1页4条）并渲染，同时绑定卡片点击跳详情
async function jx530_loadIndexGoods() {
  const jx530_box = document.getElementById('jx530_index_goods');
  jx530_box.innerHTML = '<p class="jx530-empty">加载中…</p>';
  try {
    const jx530_data = await jx530_apiGet('/api/jx530_goods?page=1&pageSize=4');
    jx530_box.innerHTML = jx530_data.total === 0
      ? '<p class="jx530-empty">暂无在售商品，快去发布一件吧</p>'
      : jx530_data.list.map(jx530_buildIndexCard).join('');

    jx530_box.addEventListener('click', function (jx530_ev) {
      const jx530_card = jx530_ev.target.closest('.jx-product-card');
      if (jx530_card) {
        location.href = 'detail.html?id=' + jx530_card.dataset.jx530Id;
      }
    });
  } catch (jx530_err) {
    jx530_box.innerHTML = '<p class="jx530-empty">后端未启动或接口异常：' + jx530_escapeHtml(jx530_err.message) + '</p>';
  }
}

// 功能名称：jx530_bindSearch —— 首页搜索栏：输入关键词回车或点按钮跳转搜索页并带 keyword 参数
function jx530_bindSearch() {
  const jx530_input = document.getElementById('jx530_index_search');
  function jx530_go() {
    const jx530_kw = jx530_input.value.trim();
    location.href = jx530_kw ? 'search.html?keyword=' + encodeURIComponent(jx530_kw) : 'search.html';
  }
  jx530_input.addEventListener('keydown', function (jx530_ev) {
    if (jx530_ev.key === 'Enter') jx530_go();
  });
  document.querySelector('.search-bar .search-btn').addEventListener('click', jx530_go);
}

// 功能名称：jx530_indexMain —— 首页入口：加载接口商品 + 绑定搜索跳转
function jx530_indexMain() {
  jx530_loadIndexGoods();
  jx530_bindSearch();
}

jx530_indexMain();
