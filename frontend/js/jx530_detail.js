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
    // 批次19：渲染完成后初始化「想要/收藏」按钮状态（读 localStorage 已点过想要/已收藏）
    jx530_initActionState(jx530_g);
  } catch (jx530_err) {
    jx530_bodyEl.innerHTML = '<p class="jx530-empty">' + jx530_escapeHtml(jx530_err.message) + '，去<a href="list.html">列表页</a>逛逛吧</p>';
  }
}

// 批次19：收藏/已点想要在 localStorage 中的键名（JSON 数组，存商品 id 字符串）
const JX530_FAV_KEY = 'jx530_fav_ids';
const JX530_WANTED_KEY = 'jx530_wanted_ids';
// 批次19：当前渲染的商品详情（按钮点击时取 id 用）
let jx530_currentGoods = null;

// 功能名称：jx530_readIdArr —— 读 localStorage 里的 JSON id 数组（收藏/想要通用），异常或非数组返回空数组
function jx530_readIdArr(jx530_key) {
  try {
    const jx530_arr = JSON.parse(localStorage.getItem(jx530_key) || '[]');
    return Array.isArray(jx530_arr) ? jx530_arr : [];
  } catch (jx530_e) {
    return [];
  }
}

// 功能名称：jx530_saveIdArr —— 把 id 数组写回 localStorage 指定键
function jx530_saveIdArr(jx530_key, jx530_arr) {
  localStorage.setItem(jx530_key, JSON.stringify(jx530_arr));
}

// 功能名称：jx530_initActionState —— 商品渲染完成后初始化「想要/收藏」按钮状态（批次19）：
//           已收藏（jx530_fav_ids 含该 id）显示 ★ 已收藏 高亮；已点过想要（jx530_wanted_ids
//           含该 id）按钮置灰 disabled；未点过时初始文案带上详情数据里的 want_count 人数
function jx530_initActionState(jx530_g) {
  jx530_currentGoods = jx530_g;
  const jx530_wantBtn = document.getElementById('jx530_btn_want');
  const jx530_favBtn = document.getElementById('jx530_btn_fav');
  if (jx530_readIdArr(JX530_WANTED_KEY).indexOf(String(jx530_g.id)) >= 0) {
    jx530_wantBtn.textContent = '已想要';
    jx530_wantBtn.disabled = true;
    jx530_wantBtn.classList.add('jx530-wanted');
  } else if (jx530_g.want_count !== undefined && jx530_g.want_count !== null) {
    jx530_wantBtn.textContent = '🤝 我想要 · ' + jx530_g.want_count + '人想要';
  }
  if (jx530_readIdArr(JX530_FAV_KEY).indexOf(String(jx530_g.id)) >= 0) {
    jx530_favBtn.textContent = '★ 已收藏';
    jx530_favBtn.classList.add('jx530-faved');
  }
}

// 功能名称：jx530_bindWant —— 「我想要」按钮（批次19）：未登录弹登录引导弹层；已登录且未点过
//           调 POST /api/jx530_goods/:id/want，成功按钮置「已想要·N人想要」并记入 jx530_wanted_ids；
//           已点过直接 return 不再累计
function jx530_bindWant() {
  const jx530_btn = document.getElementById('jx530_btn_want');
  jx530_btn.addEventListener('click', async function () {
    if (jx530_btn.disabled) return;                              // 已点过不再累计
    if (!jx530_isLogin()) {                                      // 未登录弹登录引导
      jx530_showLoginPrompt('detail.html?id=' + (jx530_currentGoods ? jx530_currentGoods.id : ''));
      return;
    }
    if (!jx530_currentGoods) return;
    jx530_btn.disabled = true;                                   // 请求期间防重复点击
    try {
      const jx530_data = await jx530_apiRequest('POST', '/api/jx530_goods/' + jx530_currentGoods.id + '/want', {});
      jx530_btn.classList.add('jx530-wanted');
      jx530_btn.textContent = '已想要 · ' + jx530_data.want_count + '人想要';
      // 同步更新详情信息区的「N 人想要」统计
      const jx530_span = document.querySelectorAll('#jx530_detail_meta span')[2];
      if (jx530_span) {
        jx530_span.textContent = jx530_data.want_count + ' 人想要';
      }
      // 记入 localStorage，下次进入详情页保持已想要状态
      const jx530_arr = jx530_readIdArr(JX530_WANTED_KEY);
      if (jx530_arr.indexOf(String(jx530_currentGoods.id)) < 0) {
        jx530_arr.push(String(jx530_currentGoods.id));
        jx530_saveIdArr(JX530_WANTED_KEY, jx530_arr);
      }
    } catch (jx530_err) {
      jx530_btn.disabled = false;
      alert(jx530_err.message || '操作失败，请稍后再试');
    }
  });
}

// 功能名称：jx530_bindFav —— 「收藏」按钮（批次19）：纯本地交互无需登录，切换 jx530_fav_ids
//           中的商品 id，按钮文字与高亮样式随之切换（☆ 收藏 ↔ ★ 已收藏）
function jx530_bindFav() {
  const jx530_btn = document.getElementById('jx530_btn_fav');
  jx530_btn.addEventListener('click', function () {
    if (!jx530_currentGoods) return;
    const jx530_id = String(jx530_currentGoods.id);
    const jx530_arr = jx530_readIdArr(JX530_FAV_KEY);
    const jx530_idx = jx530_arr.indexOf(jx530_id);
    if (jx530_idx >= 0) {
      jx530_arr.splice(jx530_idx, 1);                            // 已收藏 → 取消
      jx530_btn.textContent = '☆ 收藏';
      jx530_btn.classList.remove('jx530-faved');
    } else {
      jx530_arr.push(jx530_id);                                  // 未收藏 → 加入收藏
      jx530_btn.textContent = '★ 已收藏';
      jx530_btn.classList.add('jx530-faved');
    }
    jx530_saveIdArr(JX530_FAV_KEY, jx530_arr);
  });
}

// 功能名称：jx530_detailMain —— 详情页入口：加载数据 + 绑定想要/收藏按钮事件
function jx530_detailMain() {
  jx530_loadDetail();
  jx530_bindWant();
  jx530_bindFav();
}

jx530_detailMain();
