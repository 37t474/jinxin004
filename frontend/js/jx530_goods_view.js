/**
 * 功能名称：jx530_goods_view.js —— 商品卡片渲染共享组件
 * 功能简介：列表页与搜索页共用的商品卡片 HTML 生成、HTML 转义与卡片点击跳转绑定，
 *           已登录卡片点击跳转 detail.html?id=商品ID（详情页 URL 传参，指导书要求）；
 *           批次16 起未登录点击改为弹出登录引导弹层（jx530_auth.js 提供），不直接跳转。
 * 作者：金鑫 24001010530 计算机24005
 * 建立时间：2026-12-07  使用模型：GLM-5.3-Flash
 */

// 功能名称：jx530_escapeHtml —— 转义 HTML 特殊字符，防止接口文本破坏页面结构
function jx530_escapeHtml(jx530_str) {
  return String(jx530_str == null ? '' : jx530_str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// 功能名称：jx530_buildGoodsCard —— 把一条商品数据拼成 .jx530-goods-item 卡片 HTML（含距离/价格/卖家）
function jx530_buildGoodsCard(jx530_item) {
  return `
    <div class="jx530-goods-item" data-jx530-id="${jx530_item.id}">
      <img src="${jx530_escapeHtml(jx530_imgUrl(jx530_item.image))}" alt="${jx530_escapeHtml(jx530_item.title)}">
      <div class="jx530-goods-info">
        <h3>${jx530_escapeHtml(jx530_item.title)}</h3>
        <p class="jx530-goods-dist"><span class="iconfont icon-dingwei"></span>${jx530_escapeHtml(jx530_item.location)} · ${jx530_escapeHtml(jx530_item.seller_nickname)}</p>
        <p class="jx530-goods-price">¥${jx530_escapeHtml(jx530_item.price)} <span class="jx530-card-want">${jx530_escapeHtml(jx530_item.want_count)}人想要</span></p>
      </div>
    </div>`;
}

// 功能名称：jx530_bindCardClick —— 给容器内所有商品卡片绑定点击事件：
//           已登录跳转详情页并带 id 参数；未登录弹出登录引导弹层（批次16），
//           登录成功后经 redirect 参数回到该商品详情页
function jx530_bindCardClick(jx530_container) {
  jx530_container.addEventListener('click', function (jx530_ev) {
    const jx530_card = jx530_ev.target.closest('.jx530-goods-item');
    if (jx530_card) {
      // 批次16：未登录不让直接进详情页，弹出登录引导
      if (!jx530_isLogin()) {
        jx530_showLoginPrompt('detail.html?id=' + jx530_card.dataset.jx530Id);
        return;
      }
      location.href = 'detail.html?id=' + jx530_card.dataset.jx530Id;
    }
  });
}

// 功能名称：jx530_apiGet —— 封装 GET 请求：统一拼接 /api 前缀并解析 {code,message,data} 响应；
//           无后端（静态部署）时自动降级到演示数据（批次12）
async function jx530_apiGet(jx530_url) {
  const jx530_json = await jx530_fetchApi(jx530_url);
  if (jx530_json === null) {
    return jx530_demoOrThrow(jx530_demoHandle('GET', jx530_url, {}));
  }
  if (jx530_json.code !== 0) {
    throw new Error(jx530_json.message || '接口返回失败');
  }
  return jx530_json.data;
}
