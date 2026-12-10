/**
 * 功能名称：jx530_auth.js —— 登录态共享组件（批次4，批次12 增加演示模式）
 * 功能简介：全站共用的登录态管理：token 与用户信息存 localStorage 保持登录态，
 *           提供 POST/带鉴权 GET 请求封装（Authorization: Bearer <token>），
 *           登录/注册/个人中心三页复用，退出登录一键清除；
 *           批次12 增加网络失败兜底：接口不可达自动切演示模式；
 *           批次14 增加网络失败提示：首次兜底时弹「网络出差了」横幅与轻提示；
 *           批次15 轻提示文案灵活化：未登录弹欢迎语（带马上登录按钮），已登录弹网络出错。
 *           批次12：接口不可达（静态部署无后端）时自动切换演示模式，
 *           由 jx530_demo_data.js 用内置数据模拟接口返回，页面效果与真实运行一致。
 * 作者：金鑫 24001010530 计算机24005
 * 建立时间：2026-12-07  使用模型：GLM-5.3-Flash
 */

// localStorage 键名（带项目前缀，避免与浏览器其他站点冲突）
var JX530_TOKEN_KEY = 'jx530_token';
var JX530_USER_KEY = 'jx530_user';

// 功能名称：jx530_getToken —— 读取本地保存的登录 token，未登录返回 null
function jx530_getToken() {
  return localStorage.getItem(JX530_TOKEN_KEY);
}

// 功能名称：jx530_getLoginUser —— 读取本地保存的登录用户信息（JSON），未登录返回 null
function jx530_getLoginUser() {
  try {
    return JSON.parse(localStorage.getItem(JX530_USER_KEY));
  } catch (jx530_e) {
    return null;
  }
}

// 功能名称：jx530_isLogin —— 判断当前是否处于登录态（token 与用户信息都存在）
function jx530_isLogin() {
  return !!(jx530_getToken() && jx530_getLoginUser());
}

// 功能名称：jx530_saveLogin —— 登录/注册成功后保存 token 与用户信息到 localStorage
function jx530_saveLogin(jx530_token, jx530_user) {
  localStorage.setItem(JX530_TOKEN_KEY, jx530_token);
  localStorage.setItem(JX530_USER_KEY, JSON.stringify(jx530_user));
}

// 功能名称：jx530_clearLogin —— 退出登录：清除本地 token 与用户信息
function jx530_clearLogin() {
  localStorage.removeItem(JX530_TOKEN_KEY);
  localStorage.removeItem(JX530_USER_KEY);
}

// 功能名称：jx530_imgUrl —— 图片路径归一化（frontend/html/ 子目录版专用）
// 数据库/接口存的图片路径是 images/xxx.jpg（相对站点根），
// 页面在 html/ 子目录下渲染时统一补 ../ 前缀指向 frontend/images/；
// 已带 ../、http(s)、data: 前缀的路径原样返回，空值回退默认头像
function jx530_imgUrl(jx530_p) {
  if (!jx530_p) {
    return '../images/youketouxiang.jpg';
  }
  if (jx530_p.indexOf('../') === 0 || jx530_p.indexOf('http') === 0 || jx530_p.indexOf('data:') === 0) {
    return jx530_p;
  }
  return '../' + jx530_p;
}

// 功能名称：JX530_API_BASE —— 接口基地址（批次17）：
//           本机/同源部署（8530 后端）时留空，请求走相对路径 /api/...；
//           GitHub Pages 等静态托管（*.github.io）上打开时自动指向本机后端
//           http://localhost:8530，实现「线上前端 + 本地后端」跨域联调，
//           本机后端未启动时请求失败仍自动回退演示模式，页面照常可用
var JX530_API_BASE = (function () {
  if (location.protocol === 'https:' && location.hostname.indexOf('.github.io') >= 0) {
    return 'http://localhost:8530';
  }
  return '';
})();

// 功能名称：jx530_fetchApi —— 统一 fetch + JSON 解析：网络失败或响应不是接口 JSON 时返回 null（交给演示模式兜底）
async function jx530_fetchApi(jx530_url, jx530_opts) {
  var jx530_resp, jx530_json;
  try {
    jx530_resp = await fetch(JX530_API_BASE + jx530_url, jx530_opts);
    jx530_json = await jx530_resp.json();
  } catch (jx530_e) {
    return null;                       // 静态部署无后端 / 网络异常 → 演示模式
  }
  if (!jx530_json || typeof jx530_json.code === 'undefined') {
    return null;                       // 响应不是统一格式（如静态托管的 404 页面）→ 演示模式
  }
  return jx530_json;
}

// 功能名称：jx530_demoOrThrow —— 演示模式统一出口：标记演示态，code!=0 抛错，否则返回 data
function jx530_demoOrThrow(jx530_json) {
  window.JX530_DEMO_MODE = true;       // 供页面提示当前处于演示模式
  jx530_showOfflineNotice();           // 批次14：网络失败首次兜底时给出「网络出差了」提示
  if (jx530_json.code === 401) {
    throw Object.assign(new Error(jx530_json.message || '请先登录'), { jx530_code: 401 });
  }
  if (jx530_json.code !== 0) {
    throw new Error(jx530_json.message || '接口返回失败');
  }
  return jx530_json.data;
}

// 功能名称：jx530_showOfflineNotice —— 网络失败提示（批次14/15）：首次进入离线演示模式时，
//           轻提示文案按场景灵活区分——未登录弹「欢迎来到闲鱼~ 赶快登录打开新世界吧」
//           （随机从欢迎语库挑一条，toast 内带「马上登录」按钮，点击跳登录页）；
//           已登录弹「网络出错啦」类提示；同时在页面顶部挂「网络出差了」常驻横幅，
//           连上后端刷新页面后自动恢复真实数据，横幅与提示不再出现
function jx530_showOfflineNotice() {
  if (window.JX530_OFFLINE_SHOWN || !document.body) return;
  window.JX530_OFFLINE_SHOWN = true;

  // 顶部常驻横幅：告知当前是离线演示数据
  var jx530_banner = document.createElement('div');
  jx530_banner.className = 'jx530-offline-banner';
  jx530_banner.innerHTML = '<strong>⚠ 网络出差了～</strong>当前展示的是内置演示数据，页面功能照常可用；' +
    '连上后端后刷新即可恢复真实数据';
  document.body.appendChild(jx530_banner);

  // 轻提示文案按登录状态区分（批次15）：同一场景内随机挑一条，避免每次都一样
  var jx530_isGuest = !jx530_isLogin();
  var jx530_msgs = jx530_isGuest
    ? [ '欢迎来到闲鱼~ 赶快登录打开新世界吧',
        '这里全是同学的好宝贝~ 登录后也能发布哦',
        '先逛逛也挺好~ 登录后能砍价、能领闲鱼币' ]
    : [ '网络出错啦，已为您切换离线演示模式',
        '网络开小差了~ 先用演示数据逛着，稍后恢复' ];
  var jx530_msg = jx530_msgs[Math.floor(Math.random() * jx530_msgs.length)];

  var jx530_toast = document.createElement('div');
  jx530_toast.className = 'jx530-offline-toast' + (jx530_isGuest ? ' jx530-offline-toast-welcome' : '');
  jx530_toast.innerHTML = '<span>' + jx530_msg + '</span>' +
    // 未登录场景：toast 内嵌「马上登录」按钮（仿真闲鱼），点击跳登录页
    (jx530_isGuest ? '<a class="jx530-offline-toast-btn" href="login.html?redirect=' +
      location.pathname.split('/').pop() + '">马上登录</a>' : '');
  document.body.appendChild(jx530_toast);
  setTimeout(function () {
    jx530_toast.classList.add('jx530-offline-toast-hide');
    setTimeout(function () { jx530_toast.remove(); }, 500);
  }, 3500);
}

// 功能名称：jx530_showLoginPrompt —— 未登录操作引导弹层（批次16）：
//           未登录点击商品卡片等需要登录的操作时弹出居中弹层引导登录，
//           「马上登录」跳登录页并带 redirect 登录成功后回到原目标页；
//           「先逛逛」或点遮罩空白处关闭弹层
function jx530_showLoginPrompt(jx530_redirect) {
  if (document.getElementById('jx530_prompt_mask')) return;   // 避免重复弹出
  var jx530_mask = document.createElement('div');
  jx530_mask.className = 'jx530-prompt-mask';
  jx530_mask.id = 'jx530_prompt_mask';
  jx530_mask.innerHTML =
    '<div class="jx530-prompt-card">' +
      '<p class="jx530-prompt-emoji">🐟</p>' +
      '<p class="jx530-prompt-title">登录后才能查看商品详情哦</p>' +
      '<p class="jx530-prompt-desc">登录后可以联系卖家、砍价、发布宝贝</p>' +
      '<a class="jx530-prompt-btn-primary" href="login.html?redirect=' +
        encodeURIComponent(jx530_redirect || 'index.html') + '">马上登录</a>' +
      '<a class="jx530-prompt-btn-plain" href="register.html">没有账号？先去注册</a>' +
      '<button class="jx530-prompt-cancel" id="jx530_prompt_cancel">先逛逛</button>' +
    '</div>';
  document.body.appendChild(jx530_mask);
  // 点遮罩空白处或「先逛逛」关闭；马上登录/注册链接走自身 href 跳转
  jx530_mask.addEventListener('click', function (jx530_ev) {
    if (jx530_ev.target === this || jx530_ev.target.id === 'jx530_prompt_cancel') {
      jx530_mask.remove();
    }
  });
}

// 功能名称：jx530_apiPost —— 封装 POST 请求：JSON 请求体 + 解析统一响应 {code,message,data}
async function jx530_apiPost(jx530_url, jx530_body) {
  const jx530_json = await jx530_fetchApi(jx530_url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(jx530_body)
  });
  if (jx530_json === null) {
    return jx530_demoOrThrow(jx530_demoHandle('POST', jx530_url, jx530_body || {}));
  }
  if (jx530_json.code !== 0) {
    throw new Error(jx530_json.message || '接口返回失败');
  }
  return jx530_json.data;
}

// 功能名称：jx530_apiRequest —— 通用带鉴权请求封装（GET/POST/PUT/DELETE，后台管理用）
// 返回 data；code=401 自动清登录态并跳登录页（带 redirect 回跳参数）
async function jx530_apiRequest(jx530_method, jx530_url, jx530_body) {
  const jx530_opts = {
    method: jx530_method,
    headers: { 'Authorization': 'Bearer ' + (jx530_getToken() || '') }
  };
  if (jx530_body !== undefined) {
    jx530_opts.headers['Content-Type'] = 'application/json';
    jx530_opts.body = JSON.stringify(jx530_body);
  }
  const jx530_json = await jx530_fetchApi(jx530_url, jx530_opts);
  if (jx530_json === null) {
    return jx530_demoOrThrow(jx530_demoHandle(jx530_method, jx530_url, jx530_body || {}));
  }
  if (jx530_json.code === 401) {
    jx530_clearLogin();
    location.href = 'login.html?redirect=' + location.pathname.split('/').pop();
    throw new Error('请先登录');
  }
  if (jx530_json.code !== 0) {
    throw new Error(jx530_json.message || '接口返回失败');
  }
  return jx530_json.data;
}

// 功能名称：jx530_apiGetAuth —— 封装带 token 鉴权的 GET 请求（个人中心等需登录接口）
async function jx530_apiGetAuth(jx530_url) {
  const jx530_json = await jx530_fetchApi(jx530_url, {
    headers: { 'Authorization': 'Bearer ' + (jx530_getToken() || '') }
  });
  if (jx530_json === null) {
    // 演示模式：把本地登录用户传给演示层，用于个人中心数据计算
    return jx530_demoOrThrow(jx530_demoHandle('GET', jx530_url, jx530_getLoginUser() || {}));
  }
  // 401 = 未登录/token 过期：清掉本地登录态，让页面回到未登录展示
  if (jx530_json.code === 401) {
    jx530_clearLogin();
    throw new Error(jx530_json.message || '请先登录');
  }
  if (jx530_json.code !== 0) {
    throw new Error(jx530_json.message || '接口返回失败');
  }
  return jx530_json.data;
}
