/**
 * 功能名称：jx530_profile.js —— 个人中心页脚本（批次4）
 * 功能简介：页面加载时判断登录态：未登录展示「去登录/注册」引导；
 *           已登录带 token 调 GET /api/jx530_profile 填充昵称/头像/鱼力值与统计，
 *           token 失效自动清除登录态回到未登录展示；绑定退出登录按钮。
 * 作者：金鑫 24001010530 计算机24005
 * 建立时间：2026-12-07  使用模型：GLM-5.3-Flash
 */

// 功能名称：jx530_renderGuest —— 未登录展示：昵称提示 + 登录/注册引导 + 隐藏退出按钮
function jx530_renderGuest() {
  document.getElementById('jx530_p_nickname').innerHTML = '未登录 <span class="arrow">&gt;</span>';
  document.getElementById('jx530_p_yuli').textContent = '登录后查看鱼力值';
  document.getElementById('jx530_p_guestlink').style.display = '';
  document.getElementById('jx530_p_logout').style.display = 'none';
  document.getElementById('jx530_p_goods').textContent = '-';
  document.getElementById('jx530_p_msgs').textContent = '-';
  document.getElementById('jx530_p_wants').textContent = '-';
}

// 功能名称：jx530_renderLogin —— 已登录展示：接口数据填充昵称/头像/鱼力值与三项统计
function jx530_renderLogin(jx530_data) {
  const jx530_user = jx530_data.user;
  const jx530_stats = jx530_data.stats;
  document.getElementById('jx530_p_avatar').src = jx530_imgUrl(jx530_user.avatar);
  document.getElementById('jx530_p_nickname').textContent = jx530_user.nickname;
  document.getElementById('jx530_p_yuli').textContent = '鱼力值 ' + jx530_stats.want_total;
  document.getElementById('jx530_p_guestlink').style.display = 'none';
  document.getElementById('jx530_p_goods').textContent = jx530_stats.goods_count;
  document.getElementById('jx530_p_msgs').textContent = jx530_stats.message_count;
  document.getElementById('jx530_p_wants').textContent = jx530_stats.want_total;
  document.getElementById('jx530_p_logout').style.display = '';
  // 批次6：后台管理入口已合并到设置页 settings.html，本页不再显示
}

// 功能名称：jx530_handleLogout —— 退出登录：清除本地登录态并刷新回未登录展示
function jx530_handleLogout() {
  if (confirm('确定退出登录吗？')) {
    jx530_clearLogin();
    jx530_renderGuest();
  }
}

// 功能名称：jx530_showLoginChoice —— 打开登录方式选择弹层（批次13：用户登录 / 管理员登录）
function jx530_showLoginChoice() {
  document.getElementById('jx530_login_mask').style.display = 'flex';
}

// 功能名称：jx530_hideLoginChoice —— 关闭登录方式选择弹层（点取消或遮罩空白处）
function jx530_hideLoginChoice() {
  document.getElementById('jx530_login_mask').style.display = 'none';
}

// 批次19：收藏商品在 localStorage 中的键名（JSON 数组，存商品 id 字符串）
const JX530_FAV_KEY = 'jx530_fav_ids';

// 功能名称：jx530_readIdArr —— 读 localStorage 里的 JSON id 数组（收藏通用），异常或非数组返回空数组
function jx530_readIdArr(jx530_key) {
  try {
    const jx530_arr = JSON.parse(localStorage.getItem(jx530_key) || '[]');
    return Array.isArray(jx530_arr) ? jx530_arr : [];
  } catch (jx530_err) {
    return [];
  }
}

// 功能名称：jx530_favBuildCard —— 用 DOM 方式（textContent 防注入）拼一张收藏横向小卡片，
//           图 + 标题 + 价格，整卡为 <a> 直接跳 detail.html?id=x（无需额外点击监听，不重复叠加）
function jx530_favBuildCard(jx530_g) {
  const jx530_a = document.createElement('a');
  jx530_a.className = 'jx530-fav-item';
  jx530_a.href = 'detail.html?id=' + encodeURIComponent(jx530_g.id);
  const jx530_img = document.createElement('img');
  jx530_img.src = jx530_imgUrl(jx530_g.image);
  jx530_img.alt = jx530_g.title;
  const jx530_info = document.createElement('div');
  jx530_info.className = 'jx530-fav-info';
  const jx530_title = document.createElement('p');
  jx530_title.className = 'jx530-fav-title';
  jx530_title.textContent = jx530_g.title;
  const jx530_price = document.createElement('p');
  jx530_price.className = 'jx530-fav-price';
  jx530_price.textContent = '¥' + jx530_g.price;
  jx530_info.appendChild(jx530_title);
  jx530_info.appendChild(jx530_price);
  jx530_a.appendChild(jx530_img);
  jx530_a.appendChild(jx530_info);
  return jx530_a;
}

// 功能名称：jx530_renderFavs —— 我的收藏（批次19）：读 jx530_fav_ids，逐个调详情接口
//           GET /api/jx530_goods/{id} 渲染横向小卡片；空收藏显示引导文案；
//           商品已删除/下架（接口 404）跳过该 id；整体失败时优雅回退提示
async function jx530_renderFavs() {
  const jx530_listEl = document.getElementById('jx530_fav_list');
  if (!jx530_listEl) return;
  const jx530_ids = jx530_readIdArr(JX530_FAV_KEY);
  if (jx530_ids.length === 0) {
    jx530_listEl.innerHTML = '<p class="jx530-fav-empty">还没有收藏的商品，去逛逛吧</p>';
    return;
  }
  const jx530_cards = [];
  for (let jx530_i = 0; jx530_i < jx530_ids.length; jx530_i++) {
    try {
      // 用 auth.js 的请求封装取详情；商品可能已被删除，失败则跳过该 id
      const jx530_g = await jx530_apiGetAuth('/api/jx530_goods/' + jx530_ids[jx530_i]);
      jx530_cards.push(jx530_favBuildCard(jx530_g));
    } catch (jx530_err) {
      // 已下架/已删除的商品跳过，其余收藏继续渲染
    }
  }
  jx530_listEl.innerHTML = '';
  if (jx530_cards.length > 0) {
    jx530_cards.forEach(function (jx530_card) { jx530_listEl.appendChild(jx530_card); });
  } else {
    jx530_listEl.innerHTML = '<p class="jx530-fav-empty">收藏的商品已下架，去逛逛吧</p>';
  }
}

// 功能名称：jx530_initProfilePage —— 页面初始化：按登录态渲染 + 绑定退出按钮与登录入口选择弹层
async function jx530_initProfilePage() {
  document.getElementById('jx530_p_logout').addEventListener('click', jx530_handleLogout);

  // 批次13：未登录时点「去登录」弹出选择弹层，点取消/遮罩关闭
  document.getElementById('jx530_p_loginlink').addEventListener('click', jx530_showLoginChoice);
  document.getElementById('jx530_login_cancel').addEventListener('click', jx530_hideLoginChoice);
  document.getElementById('jx530_login_mask').addEventListener('click', function (jx530_ev) {
    if (jx530_ev.target === this) {
      jx530_hideLoginChoice();
    }
  });

  // 批次19：收藏是纯本地数据（jx530_fav_ids），未登录也展示
  jx530_renderFavs();

  if (!jx530_isLogin()) {
    jx530_renderGuest();
    return;
  }

  try {
    // 带 token 请求个人中心接口，成功则用真实数据渲染
    const jx530_data = await jx530_apiGetAuth('/api/jx530_profile');
    jx530_renderLogin(jx530_data);
  } catch (jx530_err) {
    // token 过期/无效已被 jx530_apiGetAuth 清除登录态，这里回到未登录展示
    jx530_renderGuest();
  }
}

jx530_initProfilePage();
