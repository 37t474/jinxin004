/**
 * 功能名称：jx530_detail.js —— 商品详情页脚本（detail.html）
 * 功能简介：解析 URL 查询参数 ?id=（指导书要求的 URL 传参），调用 GET /api/jx530_goods/:id
 *           渲染商品大图/价格/描述/卖家信息；「想要」按钮点击高亮计数，「联系卖家」跳消息页。
 * 作者：金鑫 24001010530 计算机24005
 * 建立时间：2026-12-07  使用模型：GLM-5.3-Flash
 */

// 功能名称：jx530_renderDetail —— 把接口返回的商品详情渲染进页面各节点
function jx530_renderDetail(jx530_g) {
  document.title = '闲鱼 - ' + jx530_g.title;
  document.getElementById('jx530_detail_img').src = jx530_imgUrl(jx530_g.image);
  document.getElementById('jx530_detail_img').alt = jx530_g.title;
  document.getElementById('jx530_detail_price').textContent = '¥' + jx530_g.price;
  document.getElementById('jx530_detail_origin').textContent = jx530_g.original_price ? '原价 ¥' + jx530_g.original_price : '';
  document.getElementById('jx530_detail_title').textContent = jx530_g.title;
  document.getElementById('jx530_detail_desc').textContent = jx530_g.description || '卖家很懒，没有填写描述';
  document.getElementById('jx530_detail_meta').innerHTML =
    `<span>${jx530_escapeHtml(jx530_g.category)}</span>` +
    `<span>${jx530_escapeHtml(jx530_g.location)}</span>` +
    `<span>${jx530_escapeHtml(jx530_g.want_count)} 人想要</span>` +
    `<span>发布于 ${new Date(jx530_g.created_at).toLocaleDateString('zh-CN')}</span>`;
  document.getElementById('jx530_detail_seller_name').textContent = jx530_g.seller_nickname || '匿名卖家';
  document.getElementById('jx530_detail_seller_img').src = jx530_imgUrl(jx530_g.seller_avatar);
  document.getElementById('jx530_contact_link').href = 'xiaoxi.html';
}

// 功能名称：jx530_loadDetail —— 按 URL id 调详情接口；id 缺失或商品不存在时给出提示
async function jx530_loadDetail() {
  const jx530_id = new URLSearchParams(location.search).get('id');
  const jx530_bodyEl = document.getElementById('jx530_detail_body');

  if (!jx530_id) {
    jx530_bodyEl.innerHTML = '<p class="jx530-empty">缺少商品 id 参数，请从<a href="list.html">列表页</a>进入</p>';
    return;
  }

  try {
    const jx530_g = await jx530_apiGet('/api/jx530_goods/' + jx530_id);
    jx530_renderDetail(jx530_g);
  } catch (jx530_err) {
    jx530_bodyEl.innerHTML = '<p class="jx530-empty">' + jx530_escapeHtml(jx530_err.message) + '，去<a href="list.html">列表页</a>逛逛吧</p>';
  }
}

// 功能名称：jx530_bindWant —— 「想要」按钮：点击后高亮并把想要人数 +1（前端演示交互）
function jx530_bindWant() {
  const jx530_btn = document.getElementById('jx530_btn_want');
  jx530_btn.addEventListener('click', function () {
    if (jx530_btn.classList.contains('jx530-wanted')) return;   // 已点过不再累计
    jx530_btn.classList.add('jx530-wanted');
    jx530_btn.textContent = '已想要';
    const jx530_meta = document.getElementById('jx530_detail_meta');
    const jx530_span = jx530_meta.querySelectorAll('span')[2];
    if (jx530_span) {
      const jx530_count = parseInt(jx530_span.textContent) || 0;
      jx530_span.textContent = (jx530_count + 1) + ' 人想要';
    }
  });
}

// 功能名称：jx530_detailMain —— 详情页入口：加载数据 + 绑定按钮事件
function jx530_detailMain() {
  jx530_loadDetail();
  jx530_bindWant();
}

jx530_detailMain();
