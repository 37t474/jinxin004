/**
 * 脚本：闲鱼 AI 交易助理「鱼小智」交互逻辑
 * 作者：金鑫 | 学号：24001010530 | 班级：计算机24005
 * 建立时间：2026-12-04 | 使用模型：GLM-5.3-Flash
 * 功能简介：
 *   1. 五个场景各配一套 system 提示词（角色设定+任务约束+少样本示例，提示词工程）
 *   2. 多轮对话：维护 messages 上下文（Token 预算裁剪最近 12 条），localStorage 持久化
 *   3. 真实模式调用本项目后端 /api/jx530_ai_chat（同源，Key 仅存后端 .env，批次6 起）
 *   4. 后端不可达/超时/未配置密钥时自动降级为本地规则引擎「演示模式」，输出结构与真实模式一致，页面永不白屏
 *   5. 所有请求与响应 console.log 留证（实验指导书取证要求）
 */

(function () {
  'use strict';

  // 功能名称：jx530_API_BASE —— 后端地址（批次6 起同源：Express 静态站点与接口同在 8530）
  var jx530_API_BASE = '';
  var jx530_STORE_KEY = 'jx530_xiaoxi_ai_store_v1';
  var jx530_MAX_HISTORY = 12;          // 单次请求携带的最大上下文条数（Token 预算控制）

  // 功能名称：jx530_SCENES —— 五个场景的 system 提示词与快捷提问（提示词工程：角色/任务/约束/少样本）
  var jx530_SCENES = {
    chat: {
      name: '自由问答',
      system: '你是闲鱼APP的官方AI交易助理「鱼小智」，由金鑫（学号24001010530）开发。回答要求：1）只回答二手交易相关问题（商品、成色、价格、物流、售后、平台规则），无关问题礼貌引导回交易话题；2）语气亲切口语化，像耐心的闲鱼客服；3）回答控制在150字以内，条理清晰可用序号；4）不编造平台不存在的政策，不确定时提示咨询官方客服。',
      quick: ['新手第一次卖东西要注意什么？', '闲鱼交易有哪些防骗要点？', '怎么提高宝贝的曝光量？']
    },
    bargain: {
      name: '砍价回复',
      system: '你是闲鱼卖家的砍价话术助手「鱼小智」。用户会把买家的砍价消息发给你，你要输出三种语气的回复：①委婉拒绝（保价但给情绪价值）；②礼貌还价（给出折中价格或小优惠条件，如包邮/送小礼物）；③爽快成交（适合价格已接近成本时促成订单）。每条回复前标注【委婉拒绝】【礼貌还价】【爽快成交】，话术要像真人卖家、带适度emoji、不卑不亢，每条不超过60字。示例：买家说"150卖不卖"（标价200）→【委婉拒绝】亲，150真的亏太多啦，这台机子成色很新配件齐全，200已经是良心价了🥺【礼貌还价】180吧兄弟，再给你包个顺丰，当场就能拍～【爽快成交】150可以！但要今天内付款哦，我马上给你发货📦',
      quick: ['买家说：200的东西120卖不卖？', '买家问：还能再便宜点吗？', '买家说：别人都比你便宜']
    },
    listing: {
      name: '发布文案',
      system: '你是闲鱼商品发布文案专家「鱼小智」。用户给出商品名称和简单情况，你输出一段可直接复制的发布文案，结构固定为：①吸引眼球的标题（20字内，带1-2个emoji）；②3-5条卖点 bullet（突出成色、型号、配件、使用情况）；③一句交易说明（议价态度/发货方式/售后边界）。要求真实不夸大、口语化、总字数200字以内。',
      quick: ['帮我写：九成新 iPad Air 5 蓝色 64G', '帮我写：毕业出自行车，骑了一年', '帮我写：闲置 Switch OLED 带两张卡带']
    },
    price: {
      name: '估价参考',
      system: '你是二手估价助手「鱼小智」。用户描述商品（品类/型号/成色/购买时间/配件），你按以下结构回答：①估价区间（给出低-高价格范围并说明影响价格的关键因素）；②定价建议（想快出手定多少、不急卖定多少）；③提价技巧（清洁、拍照、文案、捆绑配件）。若用户信息不足，先列出还需要补充的信息。不保证绝对准确，声明价格仅供参考、以实际成交为准。',
      quick: ['iPhone 13 128G 用了两年值多少？', '用过的单反相机怎么估价？', '定价高了没人问怎么办？']
    },
    aftersale: {
      name: '物流售后',
      system: '你是闲鱼售后物流顾问「鱼小智」，熟悉发货、快递、退换货、纠纷处理流程。回答要求：1）先给结论再给操作步骤；2）涉及钱货安全时强调留证（聊天记录、发货视频、开箱视频）；3）区分卖家责任与买家责任；4）语气安抚、口语化、150字内；5）涉及平台仲裁的提示以闲鱼官方规则为准。',
      quick: ['买家签收后说东西坏了要退怎么办？', '发货时要注意什么？', '买家一直不确认收货怎么办？']
    }
  };

  // 功能名称：jx530_state —— 页面状态（当前场景、对话历史、在线模式、加载锁）
  var jx530_state = {
    scene: 'chat',
    online: null,                 // null=检测中 true=大模型在线 false=演示模式
    llmMissing: false,            // 后端在线但未配置大模型密钥
    sending: false,
    history: []                   // [{ role:'user'|'assistant', content, demo }]
  };

  var jx530_dom = {
    chat: document.getElementById('jx530_chat'),
    welcome: document.getElementById('jx530_welcome'),
    quick: document.getElementById('jx530_quick'),
    input: document.getElementById('jx530_input'),
    sendBtn: document.getElementById('jx530_send_btn'),
    clearBtn: document.getElementById('jx530_clear_btn'),
    sceneBar: document.getElementById('jx530_scene_bar'),
    statusDot: document.getElementById('jx530_status_dot'),
    statusText: document.getElementById('jx530_status_text')
  };

  // ============ 持久化 ============

  // 功能名称：jx530_save —— 把场景与对话历史写入 localStorage（会话持久化）
  function jx530_save() {
    try {
      localStorage.setItem(jx530_STORE_KEY, JSON.stringify({
        scene: jx530_state.scene,
        history: jx530_state.history
      }));
    } catch (e) {
      console.warn('[鱼小智] 本地持久化失败：', e.message);
    }
  }

  // 功能名称：jx530_load —— 启动时恢复上次的场景与对话
  function jx530_load() {
    try {
      var raw = localStorage.getItem(jx530_STORE_KEY);
      if (!raw) { return; }
      var data = JSON.parse(raw);
      if (data.scene && jx530_SCENES[data.scene]) { jx530_state.scene = data.scene; }
      if (Array.isArray(data.history)) { jx530_state.history = data.history.slice(-40); }
    } catch (e) {
      console.warn('[鱼小智] 读取本地记录失败：', e.message);
    }
  }

  // ============ 服务连通性检测 ============

  // 功能名称：jx530_checkServer —— 探测本项目后端健康检查接口，据 llm_configured 判定真实/演示模式
  async function jx530_checkServer() {
    var controller = new AbortController();
    var timer = setTimeout(function () { controller.abort(); }, 8000);
    try {
      var resp = await fetch(jx530_API_BASE + '/api/jx530_health', { signal: controller.signal });
      clearTimeout(timer);
      // 批次6：后端在线且已配置大模型密钥才算真实模式，否则降级演示模式
      var data = await resp.json();
      jx530_state.online = resp.ok && data.code === 0 && data.data && data.data.llm_configured === true;
      jx530_state.llmMissing = resp.ok && data.code === 0 && data.data && data.data.llm_configured === false;
    } catch (e) {
      clearTimeout(timer);
      jx530_state.online = false;
      console.warn('[鱼小智] 后端不可达，进入本地演示模式：', e.message);
    }
    jx530_renderStatus();
  }

  // 功能名称：jx530_renderStatus —— 渲染顶部状态圆点与文案
  function jx530_renderStatus() {
    if (jx530_state.online === null) {
      jx530_dom.statusDot.className = 'jx530_status_dot';
      jx530_dom.statusText.textContent = '正在检测服务…';
    } else if (jx530_state.online) {
      jx530_dom.statusDot.className = 'jx530_status_dot jx530_dot_online';
      jx530_dom.statusText.textContent = '已连接后端 AI 服务（大模型在线）';
    } else {
      jx530_dom.statusDot.className = 'jx530_status_dot jx530_dot_demo';
      jx530_dom.statusText.textContent = jx530_state.llmMissing
        ? '后端在线但未配置大模型密钥，当前为演示模式'
        : '演示模式（规则引擎，启动本项目后端可体验真实大模型）';
    }
  }

  // ============ 渲染 ============

  // 功能名称：jx530_renderHistory —— 根据历史数组重绘整个对话区
  function jx530_renderHistory() {
    var oldRows = jx530_dom.chat.querySelectorAll('.jx530_msg_row');
    oldRows.forEach(function (el) { el.remove(); });
    jx530_dom.welcome.style.display = jx530_state.history.length ? 'none' : 'block';

    jx530_state.history.forEach(function (item) {
      if (item.role === 'user') {
        jx530_appendBubble('user', item.content, false);
      } else {
        jx530_appendBubble('ai', item.content, !!item.demo);
      }
    });
  }

  // 功能名称：jx530_appendBubble —— 追加一条消息气泡（ai/user），demo 消息带演示标签
  function jx530_appendBubble(role, content, isDemo) {
    var row = document.createElement('div');
    row.className = 'jx530_msg_row ' + (role === 'user' ? 'jx530_msg_user' : 'jx530_msg_ai');

    var avatar = document.createElement('span');
    avatar.className = 'jx530_msg_avatar';
    avatar.textContent = role === 'user' ? '我' : '🐟';

    var bubble = document.createElement('div');
    bubble.className = 'jx530_bubble';
    if (role === 'ai' && isDemo) {
      var tag = document.createElement('span');
      tag.className = 'jx530_demo_tag';
      tag.textContent = '演示模式 · 规则引擎';
      bubble.appendChild(tag);
      bubble.appendChild(document.createElement('br'));
    }
    bubble.appendChild(document.createTextNode(content));

    row.appendChild(avatar);
    row.appendChild(bubble);
    jx530_dom.chat.appendChild(row);
    jx530_scrollBottom();
    return row;
  }

  // 功能名称：jx530_showTyping —— 显示“AI 正在输入”三点动画，返回该 DOM 供移除
  function jx530_showTyping() {
    var row = document.createElement('div');
    row.className = 'jx530_msg_row jx530_msg_ai jx530_typing_row';
    row.innerHTML = '<span class="jx530_msg_avatar">🐟</span>' +
      '<div class="jx530_bubble"><span class="jx530_typing"><span></span><span></span><span></span></span></div>';
    jx530_dom.chat.appendChild(row);
    jx530_scrollBottom();
    return row;
  }

  // 功能名称：jx530_renderQuick —— 按当前场景渲染快捷提问胶囊
  function jx530_renderQuick() {
    jx530_dom.quick.innerHTML = '';
    jx530_SCENES[jx530_state.scene].quick.forEach(function (q) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'jx530_quick_chip';
      btn.textContent = q;
      btn.addEventListener('click', function () {
        jx530_dom.input.value = q;
        jx530_send();
      });
      jx530_dom.quick.appendChild(btn);
    });
  }

  // 功能名称：jx530_scrollBottom —— 对话区滚动到底部
  function jx530_scrollBottom() {
    window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
  }

  // ============ 真实大模型调用 ============

  // 功能名称：jx530_callBackend —— 组装 messages 调 Express 中间层，60 秒超时，返回 AI 文本
  async function jx530_callBackend(userText) {
    var messages = [{ role: 'system', content: jx530_SCENES[jx530_state.scene].system }]
      .concat(jx530_state.history.filter(function (m) { return !m.demo; }).slice(-jx530_MAX_HISTORY))
      .concat([{ role: 'user', content: userText }]);

    // 批次19 修复：不再写死 siliconflow，走默认主通道七牛；任一通道失败后端自动互备切换，
    // 避免单通道偶发挂起时前端一直停在"打字中"动画不出文字
    var payload = { jx_messages: messages, jx_platform: 'qiniu' };
    console.log('[鱼小智] 发送给后端的请求体：', payload);

    var controller = new AbortController();
    var timer = setTimeout(function () { controller.abort(); }, 60000);
    var resp = await fetch(jx530_API_BASE + '/api/jx530_ai_chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal
    });
    clearTimeout(timer);

    var data = await resp.json();
    console.log('[鱼小智] 后端返回：', data);
    if (data.code !== 0 || !data.data || !data.data.jx_reply) {
      throw new Error(data.message || '后端返回结构异常');
    }
    return data.data.jx_reply;
  }

  // ============ 降级规则引擎（演示模式，输出 schema 与真实模式一致） ============

  // 功能名称：jx530_demoReply —— 本地关键词规则生成演示回复，保证后端离线时页面仍可完整演示
  function jx530_demoReply(text) {
    var scene = jx530_state.scene;
    var priceMatch = text.match(/\d{2,5}/g);
    var price = priceMatch ? priceMatch[0] : null;

    if (scene === 'bargain') {
      var p = price || '200';
      var mid = Math.round(Number(p) * 0.9 / 10) * 10;
      return '【委婉拒绝】亲，' + p + ' 真的出不了呀，成色和配件都在这儿摆着，已经是同价位很良心的了🥺\n' +
        '【礼貌还价】那各让一步，' + mid + ' 给你包邮，今天拍当天发📦\n' +
        '【爽快成交】行！看你诚心要，' + p + ' 成交，记得当场确认收货哦～';
    }

    if (scene === 'listing') {
      var item = text.replace(/帮我写[：:]/, '').replace(/[，,].*$/, '').trim() || '我的闲置宝贝';
      return '【发布标题】✨' + item + '｜成色超新 诚意出\n' +
        '【卖点清单】\n· 正品保障，实物拍摄，细节图可私\n· 日常爱惜使用，功能全部正常无维修\n· 原装配件齐全，包装盒还在\n· 支持当面验货，发货前拍视频留证\n' +
        '【交易说明】小刀可以聊，大刀勿扰～48小时内发货，非质量问题不退换哦';
    }

    if (scene === 'price') {
      return '【估价思路（演示）】\n① 先查同款近 30 天成交价（不是挂牌价）\n② 成色每差一档（99新→95新→9成新）大约折 10%-15%\n③ 配件齐全、带发票可上浮 5%-10%\n' +
        (price ? '你提到的 ' + price + ' 元，建议在同款成交价基础上按成色微调。\n' : '') +
        '【定价建议】想 3 天内出手 = 行情价 × 0.9；不急卖 = 行情价 × 1.05 留议价空间。\n注：演示模式为通用规则，连接后端后大模型会结合你的具体描述给区间。';
    }

    if (scene === 'aftersale') {
      if (/退|坏|质量/.test(text)) {
        return '先别慌，按这个顺序处理：\n1️⃣ 让买家提供开箱视频和问题照片，核实是否物流损坏\n2️⃣ 核对聊天记录里的成色描述，判断责任方\n3️⃣ 卖家责任→友好协商退货或部分退款；买家责任→礼貌说明并可申请平台介入\n全程在闲鱼内沟通，不要跳微信，留好证据最关键！';
      }
      if (/发货|快递/.test(text)) {
        return '发货注意 4 件事：\n1️⃣ 贵重物品发顺丰/京东并保价\n2️⃣ 打包全程录像，封口贴防拆标签\n3️⃣ 快递单号第一时间填进订单\n4️⃣ 提醒买家当面验货再签收';
      }
      if (/确认收货|不确认/.test(text)) {
        return '买家不确认收货别着急：闲鱼在快递显示签收后 10 天会自动确认收货，货款照常到账。期间可以礼貌发一句“收到宝贝还满意的话，麻烦帮忙确认一下呀～”，不要频繁催促哦。';
      }
      return '物流售后的核心原则：聊天不离平台、发货留视频、开箱留证据。你可以把具体情况告诉我，我帮你梳理应对话术。';
    }

    // 自由问答兜底
    if (/防骗|骗/.test(text)) {
      return '闲鱼防骗记住 4 条：\n1️⃣ 只在平台内聊天交易，拒绝加微信/QQ\n2️⃣ 不点陌生链接、不扫对方发来的收款码\n3️⃣ 以“卡单/客服/保证金”为由让你转账的都是骗子\n4️⃣ 发货前核对付款状态，必须是“买家已付款”再发';
    }
    if (/曝光|流量|没人看/.test(text)) {
      return '提升曝光的小技巧：\n1️⃣ 标题堆满搜索关键词（品牌+型号+成色）\n2️⃣ 首图用白底实拍、光线充足\n3️⃣ 每天点“擦亮”，上新时段选晚上 8-10 点\n4️⃣ 定价略低于同款均价，更容易进搜索前排';
    }
    return '我是鱼小智🐟 目前处于演示模式，能回答交易防骗、曝光技巧类通用问题。启动本项目后端（npm start）并配置大模型密钥后，我就能调用大模型回答你的具体问题啦～';
  }

  // ============ 发送主流程 ============

  // 功能名称：jx530_send —— 发送消息主流程：入历史→真实调用/降级演示→渲染→持久化
  async function jx530_send() {
    var text = jx530_dom.input.value.trim();
    if (!text || jx530_state.sending) { return; }
    jx530_state.sending = true;
    jx530_dom.sendBtn.disabled = true;
    jx530_dom.input.value = '';
    jx530_dom.input.style.height = 'auto';

    jx530_state.history.push({ role: 'user', content: text });
    jx530_renderHistory();
    var typingEl = jx530_showTyping();

    var replyText = '';
    var isDemo = false;
    try {
      if (jx530_state.online !== true) {
        throw new Error('演示模式');
      }
      replyText = await jx530_callBackend(text);
    } catch (err) {
      console.warn('[鱼小智] 真实调用失败，降级演示模式：', err.message);
      isDemo = true;
      jx530_state.online = false;
      jx530_renderStatus();
      // 模拟思考延时，交互更自然
      await new Promise(function (r) { setTimeout(r, 500); });
      replyText = jx530_demoReply(text);
    } finally {
      typingEl.remove();
    }

    jx530_state.history.push({ role: 'assistant', content: replyText, demo: isDemo });
    if (jx530_state.history.length > 40) {
      jx530_state.history = jx530_state.history.slice(-40);
    }
    jx530_renderHistory();
    jx530_save();

    jx530_state.sending = false;
    jx530_dom.sendBtn.disabled = false;
    jx530_dom.input.focus();
  }

  // ============ 事件绑定 ============

  // 功能名称：jx530_bindEvents —— 场景切换、发送、清空、Enter 快捷键、输入框自适应高度
  function jx530_bindEvents() {
    jx530_dom.sceneBar.addEventListener('click', function (e) {
      var btn = e.target.closest('.jx530_scene');
      if (!btn) { return; }
      jx530_state.scene = btn.getAttribute('data-jx530_scene');
      jx530_dom.sceneBar.querySelectorAll('.jx530_scene').forEach(function (el) {
        el.classList.toggle('jx530_scene_active', el === btn);
      });
      jx530_renderQuick();
      jx530_save();
    });

    jx530_dom.sendBtn.addEventListener('click', jx530_send);

    jx530_dom.input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        jx530_send();
      }
    });

    jx530_dom.input.addEventListener('input', function () {
      this.style.height = 'auto';
      this.style.height = Math.min(this.scrollHeight, 84) + 'px';
    });

    jx530_dom.clearBtn.addEventListener('click', function () {
      if (!jx530_state.history.length || !confirm('确定清空当前会话的全部对话吗？')) { return; }
      jx530_state.history = [];
      jx530_renderHistory();
      jx530_save();
    });
  }

  // 功能名称：jx530_init —— 初始化：恢复记录→渲染场景/快捷语/历史→检测后端→绑定事件
  function jx530_init() {
    jx530_load();
    jx530_dom.sceneBar.querySelectorAll('.jx530_scene').forEach(function (el) {
      el.classList.toggle('jx530_scene_active',
        el.getAttribute('data-jx530_scene') === jx530_state.scene);
    });
    jx530_renderQuick();
    jx530_renderHistory();
    jx530_renderStatus();
    jx530_bindEvents();
    jx530_checkServer();
    console.log('[鱼小智] 页面初始化完成，场景：', jx530_SCENES[jx530_state.scene].name);
  }

  document.addEventListener('DOMContentLoaded', jx530_init);
})();
