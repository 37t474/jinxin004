/**
 * 功能名称：jx530_index.js —— 首页脚本（index.html）
 * 功能简介：首页商品区接口驱动——调用 GET /api/jx530_goods 渲染推荐商品卡片
 *           （批次9 卡片对齐闲鱼参考截图：包邮标签/距离角标/卖家头像）；
 *           顶部搜索栏提交后跳转 search.html?keyword= 关键词。
 * 作者：金鑫 24001010530 计算机24005
 * 建立时间：2026-12-07  使用模型：GLM-5.3-Flash
 */

// 功能名称：jx530_buildIndexCard —— 把一条商品数据拼成首页两列卡片 HTML（批次9 对齐闲鱼参考截图：
//           图片左下距离角标、标题行内包邮标签、品牌成色副标题、卖家头像行）
function jx530_buildIndexCard(jx530_item) {
  return `
    <div class="jx-product-card" data-jx530-id="${jx530_item.id}">
      <div class="product-img-wrap">
        <img src="${jx530_escapeHtml(jx530_imgUrl(jx530_item.image))}" alt="${jx530_escapeHtml(jx530_item.title)}">
        <span class="location-tag"><span class="iconfont icon-dingwei"></span>${jx530_escapeHtml(jx530_item.location)}</span>
      </div>
      <div class="product-info">
        <p class="product-title"><span class="jx530-tag-baoyou-inline">包邮</span>${jx530_escapeHtml(jx530_item.title)}</p>
        <p class="product-desc">${jx530_escapeHtml(jx530_item.description)}</p>
        <p class="product-price">¥${jx530_escapeHtml(jx530_item.price)} <span class="want-count">${jx530_escapeHtml(jx530_item.want_count)}人想要</span></p>
        <div class="product-seller">
          <img class="jx530-seller-avatar" src="${jx530_escapeHtml(jx530_imgUrl(jx530_item.seller_avatar))}" alt="卖家头像">
          <span class="seller-name">${jx530_escapeHtml(jx530_item.seller_nickname)}</span>
        </div>
      </div>
    </div>`;
}

// 功能名称：jx530_loadIndexGoods —— 按当前选中分类加载首页商品（第1页4条）并渲染；
//           卡片点击进详情页用 onclick 赋值绑定（避免分类切换时重复叠加监听）
async function jx530_loadIndexGoods() {
  const jx530_box = document.getElementById('jx530_index_goods');
  jx530_box.innerHTML = '<p class="jx530-empty">加载中…</p>';
  const jx530_cat = document.querySelector('.filter-tabs .filter-active')?.dataset.jx530Cat || '';
  try {
    const jx530_query = jx530_cat ? '&category=' + encodeURIComponent(jx530_cat) : '';
    const jx530_data = await jx530_apiGet('/api/jx530_goods?page=1&pageSize=4' + jx530_query);
    jx530_box.innerHTML = jx530_data.total === 0
      ? '<p class="jx530-empty">该分类暂无商品，快去发布一件吧</p>'
      : jx530_data.list.map(jx530_buildIndexCard).join('');

    jx530_box.onclick = function (jx530_ev) {
      const jx530_card = jx530_ev.target.closest('.jx-product-card');
      if (jx530_card) {
        // 批次16：未登录不让直接进详情页，弹出登录引导；已登录正常跳转
        if (!jx530_isLogin()) {
          jx530_showLoginPrompt('detail.html?id=' + jx530_card.dataset.jx530Id);
          return;
        }
        location.href = 'detail.html?id=' + jx530_card.dataset.jx530Id;
      }
    };
  } catch (jx530_err) {
    jx530_box.innerHTML = '<p class="jx530-empty">后端未启动或接口异常：' + jx530_escapeHtml(jx530_err.message) + '</p>';
  }
}

// 功能名称：jx530_bindTabs —— 分类 Tab 选项卡：点击切换选中态并按新分类重新拉取商品
function jx530_bindTabs() {
  document.querySelectorAll('.filter-tabs a').forEach(function (jx530_tab) {
    jx530_tab.addEventListener('click', function () {
      if (jx530_tab.classList.contains('filter-active')) return;
      document.querySelector('.filter-tabs .filter-active').classList.remove('filter-active');
      jx530_tab.classList.add('filter-active');
      jx530_loadIndexGoods();
    });
  });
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
  document.getElementById('jx530_index_searchbtn').addEventListener('click', jx530_go);
}

// 功能名称：jx530_indexMain —— 首页入口：按分类加载接口商品 + 绑定搜索跳转与 Tab 切换
function jx530_indexMain() {
  jx530_loadIndexGoods();
  jx530_bindTabs();
  jx530_bindSearch();
}

jx530_indexMain();
