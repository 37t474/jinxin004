/**
 * 脚本：闲鱼消息页 · AI 卖家小助手（LLM应用设计实验）
 * 作者：金鑫 | 学号：24001010530
 * 建立时间：2026-12-03 | 使用模型：GLM-5.3-Flash
 * 功能简介：在消息页点击顾客会话进入聊天详情；买家消息可一键模拟；
 *           点「AI 建议」调用后端 /api/jx530_xianyu_reply 获取结构化结果
 *           （意图 + 置信度 + 三档回复建议），点建议填入输入框一键发送。
 *           后端不可用时自动切换「离线演示模式」（本地规则生成建议），页面不白屏。
 *           所有请求与响应均输出到浏览器控制台（指导书要求，便于取证）。
 */

// 功能名称：jx530_AI_URL —— 后端接口地址（jx_project Express 中间层，Key 只在服务端）
var jx530_AI_URL = 'http://localhost:8530/api/jx530_xianyu_reply';

// 功能名称：jx530_ITEM —— 当前会话的商品信息（心理底价仅卖家可见，绝不发给买家）
var jx530_ITEM = { jx_name: '99新蓝牙耳机 降噪版', jx_price: 129, jx_floor_price: 99 };

// 功能名称：jx530_state —— 页面状态：对话历史 / 模拟买家消息队列 / 离线模式标记
var jx530_state = { jx_history: [], jx_script_index: 0, jx_offline: false };

// 功能名称：jx530_BUYER_SCRIPT —— 模拟买家的脚本消息（覆盖指导书五类意图，循环触发）
var jx530_BUYER_SCRIPT = [
  '在吗？蓝牙耳机还在吗？能便宜点吗？',
  '100 块卖不卖？不卖我就去别家了',
  '耳机成色怎么样？有没有拆修过？',
  '今天拍今天能发货吗？我明天出差想带着用',
  '那行，110 包邮的话我现在就拍'
];

// 功能名称：jx530_now —— 当前时间（HH:MM 格式，用于气泡时间戳）
function jx530_now() {
  var jx_d = new Date();
  return ('0' + jx_d.getHours()).slice(-2) + ':' + ('0' + jx_d.getMinutes()).slice(-2);
}

// 功能名称：jx530_addBubble —— 往气泡区添加一条消息（role: buyer|seller|time）
function jx530_addBubble(jx_role, jx_text) {
  var jx_box = document.getElementById('jx530_bubbles');
  var jx_el = document.createElement('div');
  if (jx_role === 'time') {
    jx_el.className = 'jx530-bubble-time';
    jx_el.textContent = jx_text;
  } else {
    jx_el.className = 'jx530-bubble ' + (jx_role === 'buyer' ? 'jx530-bubble-buyer' : 'jx530-bubble-seller');
    jx_el.textContent = jx_text;
    jx530_state.jx_history.push({ role: jx_role === 'buyer' ? 'user' : 'assistant', content: jx_text });
  }
  jx_box.appendChild(jx_el);
  jx_box.scrollTop = jx_box.scrollHeight;
}

// 功能名称：jx530_openChat —— 点击顾客会话进入聊天详情（初始化欢迎气泡与首条买家消息）
function jx530_openChat() {
  document.getElementById('jx530_page').classList.add('jx530-chat-open');
  jx530_addBubble('time', '今天 ' + jx530_now());
  jx530_addBubble('buyer', '在吗？蓝牙耳机还在吗？能便宜点吗？');
  jx530_state.jx_script_index = 1;   // 脚本第 1 条已发出
  jx530_hidePanel();
}

// 功能名称：jx530_closeChat —— 返回消息列表（关闭聊天详情）
function jx530_closeChat() {
  document.getElementById('jx530_page').classList.remove('jx530-chat-open');
}

// 功能名称：jx530_simulateBuyer —— 「模拟买家消息」：按脚本顺序发下一条买家消息
function jx530_simulateBuyer() {
  var jx_text = jx530_BUYER_SCRIPT[jx530_state.jx_script_index % jx530_BUYER_SCRIPT.length];
  jx530_state.jx_script_index++;
  jx530_addBubble('buyer', jx_text);
  jx530_hidePanel();
}

// 功能名称：jx530_sendSeller —— 卖家发送输入框中的消息（回车或点发送按钮触发）
function jx530_sendSeller() {
  var jx_input = document.getElementById('jx530_input');
  var jx_text = jx_input.value.trim();
  if (!jx_text) { return; }
  jx530_addBubble('seller', jx_text);
  jx_input.value = '';
  jx530_hidePanel();
}

// 功能名称：jx530_localAdvice —— 离线演示兜底：按关键词本地规则生成结构化建议（与后端兜底逻辑一致）
function jx530_localAdvice() {
  var jx_last = jx530_state.jx_history.length
    ? jx530_state.jx_history[jx530_state.jx_history.length - 1].content : '';
  var jx_intent = '闲聊观望';
  if (/便宜|降价|少点|低价|砍|卖不卖|多少/.test(jx_last)) { jx_intent = '议价'; }
  else if (/成色|拆修|磨损|划痕|几成新|坏/.test(jx_last)) { jx_intent = '咨询成色'; }
  else if (/发货|快递|物流|几天|急|出差/.test(jx_last)) { jx_intent = '询问发货'; }
  else if (/好|拍|成交|包邮的话/.test(jx_last)) { jx_intent = '议价'; }
  var jx_map = {
    '议价': {
      jx_intent: '议价', jx_confidence: 0.6,
      jx_options: [
        { jx_strategy: '坚持原价', jx_tone: '礼貌坚定', jx_text: '亲，' + jx530_ITEM.jx_price + ' 已经很实在啦，成色对得起价格～' },
        { jx_strategy: '小幅让步', jx_tone: '留有余地', jx_text: '最低 ' + jx530_ITEM.jx_floor_price + '，今天拍今天就发！' },
        { jx_strategy: '附加价值', jx_tone: '价值补偿', jx_text: '价格让不动了，送你耳机收纳包+包邮，比降价更划算哦～' }
      ],
      jx_tip: '底线 ' + jx530_ITEM.jx_floor_price + ' 元，先赠品后让价'
    },
    '咨询成色': {
      jx_intent: '咨询成色', jx_confidence: 0.6,
      jx_options: [
        { jx_strategy: '坚持原价', jx_tone: '如实描述', jx_text: '99新无拆无修，细节看图，和描述不符随时退～' },
        { jx_strategy: '小幅让步', jx_tone: '坦诚换信任', jx_text: '只有耳罩一点使用痕迹，所以才这个价，介意可再谈。' },
        { jx_strategy: '附加价值', jx_tone: '售后兜底', jx_text: '放心，支持验货，有问题来回运费我出。' }
      ],
      jx_tip: '如实描述不夸大，用验货承诺打消顾虑'
    },
    '询问发货': {
      jx_intent: '询问发货', jx_confidence: 0.6,
      jx_options: [
        { jx_strategy: '坚持原价', jx_tone: '直接干脆', jx_text: '在的还在！拍下 24 小时内就发货～' },
        { jx_strategy: '小幅让步', jx_tone: '急客加急', jx_text: '今天拍今天发，发顺丰，明天就能到！' },
        { jx_strategy: '附加价值', jx_tone: '包邮寄达', jx_text: '现在拍我送急件礼：今天发货+运费我承担！' }
      ],
      jx_tip: '买家着急，响应速度比价格更能促成交易'
    },
    '闲聊观望': {
      jx_intent: '闲聊观望', jx_confidence: 0.6,
      jx_options: [
        { jx_strategy: '坚持原价', jx_tone: '热情招呼', jx_text: '在的在的，宝贝很抢手，喜欢可以直接拍～' },
        { jx_strategy: '小幅让步', jx_tone: '促单试探', jx_text: '今天拍给你抹个零头，' + (jx530_ITEM.jx_price - 1) + ' 元拿走！' },
        { jx_strategy: '附加价值', jx_tone: '价值补偿', jx_text: '现在拍送耳机包，先到先得哦～' }
      ],
      jx_tip: '观望买家需要一点促单动力'
    }
  };
  return jx_map[jx_intent];
}

// 功能名称：jx530_renderPanel —— 渲染 AI 建议面板（意图标签 + 置信度 + 三档建议卡 + 提示）
function jx530_renderPanel(jx_result, jx_source_text) {
  document.getElementById('jx530_ai_intent').textContent = '意图：' + jx_result.jx_intent;
  document.getElementById('jx530_ai_conf').textContent = '置信度 ' + Math.round(jx_result.jx_confidence * 100) + '%';
  document.getElementById('jx530_ai_src').textContent = jx_source_text;
  document.getElementById('jx530_ai_tip').textContent = '💡 ' + jx_result.jx_tip;

  var jx_box = document.getElementById('jx530_ai_options');
  jx_box.innerHTML = '';
  jx_result.jx_options.forEach(function (jx_opt) {
    var jx_btn = document.createElement('button');
    jx_btn.type = 'button';
    jx_btn.className = 'jx530-ai-option';
    jx_btn.innerHTML = '<span class="jx530-opt-tag">' + jx_opt.jx_strategy + '</span>' +
      '<span class="jx530-opt-tone">' + (jx_opt.jx_tone || '') + '</span>' +
      '<span class="jx530-opt-text">' + jx_opt.jx_text + '</span>';
    // 点击建议 → 填入输入框（卖家确认后手动发送，保留人对人的最终决定权）
    jx_btn.addEventListener('click', function () {
      document.getElementById('jx530_input').value = jx_opt.jx_text;
      jx530_hidePanel();
      document.getElementById('jx530_input').focus();
    });
    jx_box.appendChild(jx_btn);
  });

  document.getElementById('jx530_ai_panel').classList.add('jx530-show');
}

// 功能名称：jx530_hidePanel —— 收起 AI 建议面板
function jx530_hidePanel() {
  document.getElementById('jx530_ai_panel').classList.remove('jx530-show');
}

// 功能名称：jx530_requestAdvice —— 「AI 建议」主流程：携带最近对话历史请求后端，失败降级离线模式
async function jx530_requestAdvice() {
  var jx_btn = document.getElementById('jx530_btn_ai');
  jx_btn.disabled = true;
  jx_btn.textContent = '🤖 分析中…';
  jx530_hidePanel();

  var jx_payload = { jx_item: jx530_ITEM, jx_history: jx530_state.jx_history.slice(-10) };
  console.log('[AI助手] 请求体 →', JSON.stringify(jx_payload));

  try {
    var jx_resp = await fetch(jx530_AI_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(jx_payload),
      signal: AbortSignal.timeout(30000)
    });
    var jx_data = await jx_resp.json();
    console.log('[AI助手] 响应体 ←', JSON.stringify(jx_data));

    if (jx_data.code !== 0 || !jx_data.data) {
      throw new Error(jx_data.msg || '接口返回异常');
    }
    jx530_state.jx_offline = false;
    var jx_badge = document.getElementById('jx530_ai_badge');
    jx_badge.classList.remove('jx530-offline');
    jx_badge.textContent = 'AI 在线';
    var jx_src = jx_data.data.jx_source === 'model'
      ? '模型生成 · 尝试 ' + jx_data.data.jx_attempts + ' 次'
      : '本地兜底（模型校验未过）';
    jx530_renderPanel(jx_data.data.jx_result, jx_src);
  } catch (jx_error) {
    // 后端不可达（如静态托管部署）→ 离线演示模式，页面绝不白屏
    console.error('[AI助手] 调用失败，切换离线演示模式：', jx_error.message);
    jx530_state.jx_offline = true;
    var jx_badge2 = document.getElementById('jx530_ai_badge');
    jx_badge2.classList.add('jx530-offline');
    jx_badge2.textContent = 'AI 离线演示';
    jx530_renderPanel(jx530_localAdvice(), '离线演示模式（未连接后端）');
  } finally {
    jx_btn.disabled = false;
    jx_btn.textContent = '🤖 AI 建议';
  }
}

// ===== 事件绑定 =====
document.getElementById('jx530_msg_buyer').addEventListener('click', jx530_openChat);
document.getElementById('jx530_btn_back').addEventListener('click', jx530_closeChat);
document.getElementById('jx530_btn_buyer').addEventListener('click', jx530_simulateBuyer);
document.getElementById('jx530_btn_ai').addEventListener('click', jx530_requestAdvice);
document.getElementById('jx530_btn_send').addEventListener('click', jx530_sendSeller);
document.getElementById('jx530_input').addEventListener('keydown', function (jx_e) {
  if (jx_e.key === 'Enter' && !jx_e.shiftKey) {
    jx_e.preventDefault();
    jx530_sendSeller();
  }
});
