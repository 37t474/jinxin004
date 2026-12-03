/**
 * 脚本：闲鱼 AI 智能发布助手
 * 作者：金鑫 | 学号：24001010530
 * 建立时间：2026-12-03 | 使用模型：GLM-5.3-Flash
 * 功能简介：点击"发闲置"卡片弹出发布弹层；一句话商品描述 → POST /api/jx530_listing
 *           （jx_project 后端 8530 端口，结构化输出 JSON）→ 自动填充标题/描述/分类/
 *           卖点/定价建议；支持重新生成与手动修改后发布（演示）
 */

// 功能名称：jx530_openPublish —— 打开发布弹层
function jx530_openPublish() {
  document.getElementById('jx530_publish_mask').classList.add('jx530_show');
}

// 功能名称：jx530_closePublish —— 关闭发布弹层（点遮罩或关闭按钮）
function jx530_closePublish() {
  document.getElementById('jx530_publish_mask').classList.remove('jx530_show');
}

// 功能名称：jx530_setAiLoading —— 切换 AI 生成中状态（按钮禁用 + 状态文案）
function jx530_setAiLoading(jx_loading, jx_text) {
  var jx_btn = document.getElementById('jx530_ai_btn');
  jx_btn.disabled = jx_loading;
  jx_btn.textContent = jx_loading ? '⏳ AI 生成中…' : '🪄 AI 智能填写';
  document.getElementById('jx530_ai_status').textContent = jx_text || '';
}

// 功能名称：jx530_fillForm —— 把 AI 生成的 JSON 结果填充到表单与摘要区
function jx530_fillForm(jx_data) {
  document.getElementById('jx530_form_title').value = jx_data.jx_title;
  document.getElementById('jx530_form_desc').value = jx_data.jx_description;
  document.getElementById('jx530_form_category').value = jx_data.jx_category;

  // 卖点 chips
  var jx_points_box = document.getElementById('jx530_points_row');
  jx_points_box.innerHTML = '';
  jx_data.jx_sell_points.forEach(function (jx_point) {
    var jx_chip = document.createElement('span');
    jx_chip.className = 'jx530_point_chip';
    jx_chip.textContent = jx_point;
    jx_points_box.appendChild(jx_chip);
  });

  // 定价建议
  var jx_price_tip = '';
  if (jx_data.jx_price_low > 0) {
    jx_price_tip = '💰 建议定价：' + jx_data.jx_price_low + ' ~ ' + jx_data.jx_price_high + ' 元 —— ' + jx_data.jx_price_note;
  } else {
    jx_price_tip = jx_data.jx_price_note || 'AI 暂未给出定价，请自行参考行情';
  }
  document.getElementById('jx530_price_tip').textContent = jx_price_tip;
  document.getElementById('jx530_ai_summary').classList.add('jx530_show');
}

// 功能名称：jx530_generate —— 主流程：读取一句话描述 → 请求后端结构化接口 → 填充表单
async function jx530_generate() {
  var jx_input = document.getElementById('jx530_ai_input').value.trim();
  if (!jx_input) {
    document.getElementById('jx530_ai_status').textContent = '请先输入一句话描述，如：iPhone 13 128G 蓝色 9成新 有盒子';
    return;
  }

  jx530_setAiLoading(true, '');
  try {
    var jx_resp = await fetch('http://localhost:8530/api/jx530_listing', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ jx_input: jx_input }),
      signal: AbortSignal.timeout(150000)   // 后端最多重试两次（每次 60s），此处留足余量
    });
    var jx_data = await jx_resp.json();
    console.log('发布助手响应：', jx_data);   // 按实验要求：请求与响应输出到控制台留证

    if (jx_data.code !== 0 || !jx_data.data) {
      throw new Error(jx_data.msg || '生成失败');
    }
    jx530_fillForm(jx_data.data.jx_listing);
    jx530_setAiLoading(false, jx_data.data.jx_fallback ? '⚠ AI 服务繁忙，已返回兜底结果，请自行修改后发布' : '✅ 已生成，可修改任意字段后发布');
  } catch (jx_error) {
    var jx_msg = (jx_error.name === 'TimeoutError' || jx_error.name === 'AbortError')
      ? '生成超时了，请再点一次试试'
      : jx_error.message + '（请确认 jx_project 后端已启动：localhost:8530）';
    jx530_setAiLoading(false, '❌ ' + jx_msg);
  }
}

// 功能名称：jx530_publish —— 点击发布（课程演示：校验必填后弹出确认提示）
function jx530_publish() {
  var jx_title = document.getElementById('jx530_form_title').value.trim();
  var jx_desc = document.getElementById('jx530_form_desc').value.trim();
  if (!jx_title || !jx_desc) {
    alert('标题和描述不能为空，先用 AI 智能填写生成一下吧～');
    return;
  }
  alert('发布成功（演示）：\n' + jx_title);
  jx530_closePublish();
}

// ===== 事件绑定 =====
document.getElementById('jx530_open_card').addEventListener('click', jx530_openPublish);
document.getElementById('jx530_panel_close').addEventListener('click', jx530_closePublish);
document.getElementById('jx530_publish_mask').addEventListener('click', function (jx_event) {
  if (jx_event.target === this) { jx530_closePublish(); }   // 点遮罩关闭，点面板不关
});
document.getElementById('jx530_ai_btn').addEventListener('click', jx530_generate);
document.getElementById('jx530_publish_btn').addEventListener('click', jx530_publish);
