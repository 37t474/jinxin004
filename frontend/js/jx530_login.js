/**
 * 功能名称：jx530_login.js —— 登录页脚本（批次4）
 * 功能简介：前端正则校验用户名/密码 → POST /api/jx530_login → 保存 token 与用户信息
 *           到 localStorage（保持登录态）→ 按 ?redirect= 参数跳回原页面或个人中心。
 * 作者：金鑫 24001010530 计算机24005
 * 建立时间：2026-12-07  使用模型：GLM-5.3-Flash
 */

// 功能名称：jx530_showError —— 在表单下方显示红色错误提示
function jx530_showError(jx530_msg) {
  document.getElementById('jx530_error').textContent = jx530_msg || '';
}

// 功能名称：jx530_validateLoginForm —— 登录表单前端正则校验，通过返回 true
function jx530_validateLoginForm(jx530_username, jx530_password) {
  // 与后端一致的规则：账号 4-20 位字母数字下划线；密码 6-20 位
  const jx530_userRe = /^[a-zA-Z0-9_]{4,20}$/;
  const jx530_passRe = /^.{6,20}$/;
  if (!jx530_userRe.test(jx530_username)) {
    jx530_showError('用户名需为 4-20 位字母、数字或下划线');
    return false;
  }
  if (!jx530_passRe.test(jx530_password)) {
    jx530_showError('密码长度需为 6-20 位');
    return false;
  }
  return true;
}

// 功能名称：jx530_getRedirectTarget —— 解析 URL ?redirect= 参数，限定只能站内页面防外链跳转
//           批次16：允许带查询参数（如 detail.html?id=4），登录后可直达具体商品详情页
function jx530_getRedirectTarget() {
  const jx530_target = new URLSearchParams(location.search).get('redirect');
  // 只允许站内 .html 相对路径（可带 ?key=value 查询参数），防止开放跳转
  if (jx530_target && /^[\w-]+\.html(\?[\w=&%-]*)?$/.test(jx530_target)) {
    return jx530_target;
  }
  return 'profile.html';
}

// 功能名称：jx530_handleLoginSubmit —— 登录提交处理：校验 → 调接口 → 保存登录态 → 跳转
async function jx530_handleLoginSubmit(jx530_ev) {
  jx530_ev.preventDefault();
  const jx530_username = document.getElementById('jx530_username').value.trim();
  const jx530_password = document.getElementById('jx530_password').value;

  jx530_showError('');
  if (!jx530_validateLoginForm(jx530_username, jx530_password)) {
    return;
  }

  const jx530_btn = document.getElementById('jx530_submitBtn');
  jx530_btn.disabled = true;
  jx530_btn.textContent = '登录中…';
  try {
    const jx530_data = await jx530_apiPost('/api/jx530_login', {
      username: jx530_username,
      password: jx530_password
    });
    // 保存登录态：token + 用户信息都进 localStorage，刷新/关浏览器后仍保持登录
    jx530_saveLogin(jx530_data.token, jx530_data.user);
    alert('登录成功，欢迎回来 ' + jx530_data.user.nickname + '！');
    location.href = jx530_getRedirectTarget();
  } catch (jx530_err) {
    jx530_showError(jx530_err.message);
    jx530_btn.disabled = false;
    jx530_btn.textContent = '登 录';
  }
}

// 功能名称：jx530_initLoginPage —— 页面初始化：绑定提交事件；已登录则直接跳转个人中心
function jx530_initLoginPage() {
  if (jx530_isLogin()) {
    location.href = jx530_getRedirectTarget();
    return;
  }
  document.getElementById('jx530_loginForm').addEventListener('submit', jx530_handleLoginSubmit);
}

jx530_initLoginPage();
