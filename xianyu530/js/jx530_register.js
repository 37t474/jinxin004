/**
 * 功能名称：jx530_register.js —— 注册页脚本（批次4）
 * 功能简介：前端正则校验（用户名/手机号/密码/两次密码一致）→ POST /api/jx530_register
 *           → 成功后自动调用登录接口签发 token → 保存登录态跳转个人中心。
 * 作者：金鑫 24001010530 计算机24005
 * 建立时间：2026-12-07  使用模型：GLM-5.3-Flash
 */

// 功能名称：jx530_showRegError —— 在表单下方显示红色错误提示
function jx530_showRegError(jx530_msg) {
  document.getElementById('jx530_error').textContent = jx530_msg || '';
}

// 功能名称：jx530_validateRegForm —— 注册表单前端正则校验，通过返回 true
function jx530_validateRegForm(jx530_form) {
  // 与后端一致的规则：账号 4-20 位字母数字下划线；密码 6-20 位；手机号 1 开头 11 位
  const jx530_userRe = /^[a-zA-Z0-9_]{4,20}$/;
  const jx530_passRe = /^.{6,20}$/;
  const jx530_phoneRe = /^1[3-9]\d{9}$/;

  if (!jx530_userRe.test(jx530_form.username)) {
    jx530_showRegError('用户名需为 4-20 位字母、数字或下划线');
    return false;
  }
  if (jx530_form.phone && !jx530_phoneRe.test(jx530_form.phone)) {
    jx530_showRegError('手机号格式不正确（11 位，1 开头）');
    return false;
  }
  if (!jx530_passRe.test(jx530_form.password)) {
    jx530_showRegError('密码长度需为 6-20 位');
    return false;
  }
  if (jx530_form.password !== jx530_form.password2) {
    jx530_showRegError('两次输入的密码不一致');
    return false;
  }
  return true;
}

// 功能名称：jx530_handleRegSubmit —— 注册提交处理：校验 → 注册 → 自动登录 → 跳转
async function jx530_handleRegSubmit(jx530_ev) {
  jx530_ev.preventDefault();
  const jx530_form = {
    username: document.getElementById('jx530_username').value.trim(),
    nickname: document.getElementById('jx530_nickname').value.trim(),
    phone: document.getElementById('jx530_phone').value.trim(),
    password: document.getElementById('jx530_password').value,
    password2: document.getElementById('jx530_password2').value
  };

  jx530_showRegError('');
  if (!jx530_validateRegForm(jx530_form)) {
    return;
  }

  const jx530_btn = document.getElementById('jx530_submitBtn');
  jx530_btn.disabled = true;
  jx530_btn.textContent = '注册中…';
  try {
    // 1. 调注册接口（后端做用户名查重 + bcrypt 加密入库）
    await jx530_apiPost('/api/jx530_register', {
      username: jx530_form.username,
      password: jx530_form.password,
      nickname: jx530_form.nickname,
      phone: jx530_form.phone
    });
    // 2. 注册成功自动登录，免去用户再输一遍
    const jx530_data = await jx530_apiPost('/api/jx530_login', {
      username: jx530_form.username,
      password: jx530_form.password
    });
    jx530_saveLogin(jx530_data.token, jx530_data.user);
    alert('注册成功，已自动登录，欢迎加入闲鱼！');
    location.href = 'profile.html';
  } catch (jx530_err) {
    jx530_showRegError(jx530_err.message);
    jx530_btn.disabled = false;
    jx530_btn.textContent = '注 册';
  }
}

// 功能名称：jx530_initRegPage —— 页面初始化：绑定提交事件；已登录则提示并跳转个人中心
function jx530_initRegPage() {
  if (jx530_isLogin()) {
    location.href = 'profile.html';
    return;
  }
  document.getElementById('jx530_regForm').addEventListener('submit', jx530_handleRegSubmit);
}

jx530_initRegPage();
