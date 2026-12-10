/**
 * 功能名称：jx530_admin_login.js —— 管理员登录页脚本（批次11）
 * 功能简介：调 POST /api/jx530_login 登录后校验返回角色：
 *           role=admin 才保存登录态并跳转数据后台 admin.html；
 *           普通用户（role=user）登录成功也立即清除登录态并提示走用户登录页，
 *           实现「管理员登录入口与普通用户分离」。
 * 作者：金鑫 24001010530 计算机24005
 * 建立时间：2026-12-10  使用模型：GLM-5.3-Flash
 */

// 功能名称：jx530_showAdminError —— 在管理员登录表单下方显示红色错误提示
function jx530_showAdminError(jx530_msg) {
  document.getElementById('jx530_admin_error').textContent = jx530_msg || '';
}

// 功能名称：jx530_validateAdminForm —— 管理员登录表单前端正则校验（与后端规则一致），通过返回 true
function jx530_validateAdminForm(jx530_username, jx530_password) {
  const jx530_userRe = /^[a-zA-Z0-9_]{4,20}$/;
  const jx530_passRe = /^.{6,20}$/;
  if (!jx530_userRe.test(jx530_username)) {
    jx530_showAdminError('账号需为 4-20 位字母、数字或下划线');
    return false;
  }
  if (!jx530_passRe.test(jx530_password)) {
    jx530_showAdminError('密码长度需为 6-20 位');
    return false;
  }
  return true;
}

// 功能名称：jx530_handleAdminLoginSubmit —— 管理员登录提交：校验 → 登录 → 角色校验 → 跳后台
async function jx530_handleAdminLoginSubmit(jx530_ev) {
  jx530_ev.preventDefault();
  const jx530_username = document.getElementById('jx530_admin_username').value.trim();
  const jx530_password = document.getElementById('jx530_admin_password').value;

  jx530_showAdminError('');
  if (!jx530_validateAdminForm(jx530_username, jx530_password)) {
    return;
  }

  const jx530_btn = document.getElementById('jx530_admin_submitBtn');
  jx530_btn.disabled = true;
  jx530_btn.textContent = '验证中…';
  try {
    const jx530_data = await jx530_apiPost('/api/jx530_login', {
      username: jx530_username,
      password: jx530_password
    });

    // 角色校验：非管理员登录成功也立即清除登录态，拒绝进入后台
    if (jx530_data.user.role !== 'admin') {
      jx530_showAdminError('该账号不是管理员，请前往用户登录页使用前台功能');
      jx530_btn.disabled = false;
      jx530_btn.textContent = '登 录 后 台';
      return;
    }

    // 管理员：保存登录态并进入数据后台
    jx530_saveLogin(jx530_data.token, jx530_data.user);
    alert('管理员登录成功，欢迎回来 ' + jx530_data.user.nickname + '！');
    location.href = 'admin.html';
  } catch (jx530_err) {
    jx530_showAdminError(jx530_err.message);
    jx530_btn.disabled = false;
    jx530_btn.textContent = '登 录 后 台';
  }
}

// 功能名称：jx530_initAdminLoginPage —— 页面初始化：绑定提交事件；已是管理员登录态直接进后台
function jx530_initAdminLoginPage() {
  if (jx530_isLogin()) {
    // 已登录且是管理员 → 直接进后台；普通用户登录态不算数，留在本页
    if (jx530_getLoginUser().role === 'admin') {
      location.href = 'admin.html';
      return;
    }
    jx530_clearLogin();
  }
  document.getElementById('jx530_adminLoginForm').addEventListener('submit', jx530_handleAdminLoginSubmit);
}

jx530_initAdminLoginPage();
