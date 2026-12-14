/**
 * 功能名称：jx530_publish.js —— 发布页脚本（批次5）
 * 功能简介：前端正则校验发布表单 → POST /api/jx530_goods（token 鉴权）→ 成功跳首页；
 *           未登录时点提交自动跳登录页（redirect 回跳发布页）；
 *           底部 × 关闭按钮绑定退出键功能（返回上一页/回首页）。
 * 作者：金鑫 24001010530 计算机24005
 * 建立时间：2026-12-07  使用模型：GLM-5.3-Flash
 */

// 功能名称：jx530_showPubError —— 表单下方红色错误提示
function jx530_showPubError(jx530_msg) {
  document.getElementById('jx530_pub_error').textContent = jx530_msg || '';
}

// 功能名称：jx530_validatePubForm —— 发布表单前端正则校验（与后端规则一致），通过返回 true
function jx530_validatePubForm(jx530_title, jx530_price) {
  const jx530_titleRe = /^.{2,50}$/;
  const jx530_priceRe = /^\d+(\.\d{1,2})?$/;
  if (!jx530_titleRe.test(jx530_title)) {
    jx530_showPubError('标题需为 2-50 个字');
    return false;
  }
  if (!jx530_priceRe.test(jx530_price) || parseFloat(jx530_price) < 0) {
    jx530_showPubError('价格需为不小于 0 的数字（最多两位小数）');
    return false;
  }
  return true;
}

// 功能名称：jx530_handlePubSubmit —— 发布提交处理：登录检查 → 校验 → 调接口 → 跳首页
async function jx530_handlePubSubmit(jx530_ev) {
  jx530_ev.preventDefault();

  // 未登录拦截：跳登录页并带 redirect，登录成功后回到发布页
  if (!jx530_isLogin()) {
    if (confirm('发布前请先登录，是否现在去登录？')) {
      location.href = 'login.html?redirect=publish.html';
    }
    return;
  }

  const jx530_title = document.getElementById('jx530_pub_title').value.trim();
  const jx530_price = document.getElementById('jx530_pub_price').value.trim();
  jx530_showPubError('');
  if (!jx530_validatePubForm(jx530_title, jx530_price)) {
    return;
  }

  const jx530_btn = document.getElementById('jx530_pub_btn');
  jx530_btn.disabled = true;
  jx530_btn.textContent = '发布中…';
  try {
    await jx530_apiRequest('POST', '/api/jx530_goods', {
      title: jx530_title,
      category: document.getElementById('jx530_pub_category').value,
      price: parseFloat(jx530_price),
      original_price: parseFloat(document.getElementById('jx530_pub_origin').value) || null,
      image: document.getElementById('jx530_pub_image').value,
      location: document.getElementById('jx530_pub_location').value.trim() || '校内',
      description: document.getElementById('jx530_pub_desc').value.trim()
    });
    alert('发布成功！可以去首页看看你的宝贝了');
    location.href = 'index.html';
  } catch (jx530_err) {
    jx530_showPubError(jx530_err.message);
    jx530_btn.disabled = false;
    jx530_btn.textContent = '发 布';
  }
}

// 功能名称：jx530_aiPolish —— AI 润色（批次19）：把标题+原始描述交给大模型生成闲鱼风格文案回填描述框
// 描述为空提示先填写；请求期间按钮置「润色中…」防重复点击，失败恢复按钮并 alert 错误信息
async function jx530_aiPolish() {
  const jx530_descEl = document.getElementById('jx530_pub_desc');
  const jx530_desc = jx530_descEl.value.trim();
  if (!jx530_desc) {
    alert('请先填写商品描述');
    return;
  }
  const jx530_btn = document.getElementById('jx530_aiPolish');
  jx530_btn.disabled = true;
  jx530_btn.textContent = '润色中…';
  try {
    // 用 auth.js 统一封装 POST /api/jx530_ai_chat，system 提示词约束输出闲鱼风格出售文案
    const jx530_data = await jx530_apiPost('/api/jx530_ai_chat', {
      jx_messages: [
        { role: 'system', content: '你是闲鱼二手交易文案助手，把用户给的商品信息润色成 60 字以内、口语化、可信、可带 1-2 个 emoji 的闲鱼风格出售文案，直接输出文案本身，不要任何解释' },
        { role: 'user', content: '标题：' + document.getElementById('jx530_pub_title').value.trim() + '；描述：' + jx530_desc }
      ]
    });
    if (jx530_data.jx_reply) {
      jx530_descEl.value = jx530_data.jx_reply;
    }
  } catch (jx530_err) {
    alert(jx530_err.message || 'AI 润色失败，请稍后再试');
  }
  jx530_btn.disabled = false;
  jx530_btn.textContent = '✨ AI 润色';
}

// 功能名称：jx530_handleCloseBtn —— 底部关闭按钮（×）：退出键功能——有浏览历史则返回上一页，否则回首页
function jx530_handleCloseBtn() {
  if (window.history.length > 1 && document.referrer !== '') {
    window.history.back();
  } else {
    location.href = 'index.html';
  }
}

// 功能名称：jx530_initPubPage —— 页面初始化：绑定提交/关闭/AI 润色按钮事件；未登录改提示文案
function jx530_initPubPage() {
  document.getElementById('jx530_pubForm').addEventListener('submit', jx530_handlePubSubmit);
  document.getElementById('jx530_pub_close').addEventListener('click', jx530_handleCloseBtn);
  // 批次19：绑定 AI 润色按钮（type=button，不触发表单提交）
  document.getElementById('jx530_aiPolish').addEventListener('click', jx530_aiPolish);
  if (!jx530_isLogin()) {
    document.getElementById('jx530_pub_tip').textContent = '当前未登录，点「发布」会先跳转登录页';
  }
}

jx530_initPubPage();
