/**
 * 功能名称：jx530_auth.js —— 登录态共享组件（批次4，批次12 增加演示模式）
 * 功能简介：全站共用的登录态管理：token 与用户信息存 localStorage 保持登录态，
 *           提供 POST/带鉴权 GET 请求封装（Authorization: Bearer <token>），
 *           登录/注册/个人中心三页复用，退出登录一键清除；
 *           批次12 增加网络失败兜底：接口不可达自动切演示模式；
 *           批次14 增加网络失败提示：首次兜底时弹「网络出差了」横幅与轻提示。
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

// 功能名称：jx530_fetchApi —— 统一 fetch + JSON 解析：网络失败或响应不是接口 JSON 时返回 null（交给演示模式兜底）
async function jx530_fetchApi(jx530_url, jx530_opts) {
  var jx530_resp, jx530_json;
  try {
    jx530_resp = await fetch(jx530_url, jx530_opts);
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

// 功能名称：jx530_offlineToastText —— 随机抽取一条提示文案（批次14）：
//           每次进入离线演示模式时从文案池随机选一条，体验灵活不重复
function jx530_offlineToastText() {
  var JX530_TOAST_POOL = [
    '网络出错啦，已为您切换离线演示模式',
    '欢迎来到闲鱼～赶快登录打开新世界吧',
    '哎呀，网络开小差了，先逛逛演示数据吧',
    '加载失败啦～已切换离线模式，随时可恢复'
  ];
  var jx530_i = Math.floor(Math.random() * JX530_TOAST_POOL.length);
  return JX530_TOAST_POOL[jx530_i];
}

// 功能名称：jx530_showOfflineNotice —— 网络失败提示（批次14）：首次进入离线演示模式时，
//           弹出「网络出错啦」等随机轻提示（3 秒后自动消失），并在页面顶部挂一条
//           「网络出差了」常驻横幅，连上后端刷新页面后自动恢复真实数据不再出现
function jx530_showOfflineNotice() {
  if (window.JX530_OFFLINE_SHOWN || !document.body) return;
  window.JX530_OFFLINE_SHOWN = true;

  // 顶部常驻横幅：告知当前是离线演示数据
  var jx530_banner = document.createElement('div');
  jx530_banner.className = 'jx530-offline-banner';
  jx530_banner.innerHTML = '<strong>⚠ 网络出差了～</strong>当前展示的是内置演示数据，页面功能照常可用；' +
    '连上后端后刷新即可恢复真实数据';
  document.body.appendChild(jx530_banner);

  // 轻提示 toast：文案随机，3 秒自动淡出
  var jx530_toast = document.createElement('div');
  jx530_toast.className = 'jx530-offline-toast';
  jx530_toast.textContent = jx530_offlineToastText();
  document.body.appendChild(jx530_toast);
  setTimeout(function () {
    jx530_toast.classList.add('jx530-offline-toast-hide');
    setTimeout(function () { jx530_toast.remove(); }, 500);
  }, 3000);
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
