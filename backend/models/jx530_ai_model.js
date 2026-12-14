/**
 * 功能名称：jx530_ai_model.js —— 大模型转发数据模型（批次6）
 * 功能简介：OpenAI 兼容接口转发（密钥仅存后端 .env，前端不接触 Key），
 *           支持多平台：七牛（QINIU，默认）/ 硅基流动（SILICONFLOW，回退）；
 *           401 Key 无效直接友好提示；默认平台账号级问题（需实名认证等）自动回退。
 *           转发模式参考自 LLM 应用设计实验的 jx_project/backend/models/jx_ai_model.js。
 * 作者：金鑫 24001010530 计算机24005
 * 建立时间：2026-12-07  使用模型：GLM-5.3-Flash
 */

const jx530_default_platform = 'QINIU';       // 默认主平台（另一平台自动互备，见 jx530_chat_completion）

// 功能名称：jx530_call_platform —— 按平台前缀读取 .env 配置并调用对话接口（fetch 转发）
// jx530_messages 为完整对话上下文数组：[{ role: 'system'|'user'|'assistant', content: '...' }, ...]
async function jx530_call_platform(jx530_platform, jx530_messages) {
  const jx530_api_base = process.env[jx530_platform + '_BASE_URL'];
  const jx530_api_key = process.env[jx530_platform + '_API_KEY'];
  const jx530_model = process.env[jx530_platform + '_MODEL'];

  if (!jx530_api_key || !jx530_api_base || !jx530_model) {
    throw new Error('未配置 ' + jx530_platform + ' 平台的 BASE_URL / API_KEY / MODEL，请检查 backend/.env');
  }

  const jx530_response = await fetch(jx530_api_base + '/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + jx530_api_key
    },
    body: JSON.stringify({
      model: jx530_model,
      messages: jx530_messages,
      stream: false,
      max_tokens: 1024,
      temperature: 0.7
    }),
    signal: AbortSignal.timeout(25000)   // 25 秒超时：单通道最多等 25 秒，两通道互备最坏 50 秒，仍小于前端 60 秒降级线
  });

  const jx530_result = await jx530_response.json();

  // 服务端取证：打印请求 messages 与返回内容（实验报告依据）
  console.log('========== LLM 调用 [' + jx530_platform + ' / ' + jx530_model + '] ==========');
  console.log('HTTP 状态：' + jx530_response.status + '，messages 条数：' + jx530_messages.length);

  if (!jx530_response.ok) {
    const jx530_err_msg = (jx530_result.error && jx530_result.error.message) || jx530_result.message ||
      (jx530_platform + ' 接口错误，HTTP ' + jx530_response.status);
    const jx530_error = new Error(jx530_err_msg);
    jx530_error.jx530_is_auth_error = (jx530_response.status === 401);        // Key 无效不回退
    jx530_error.jx530_need_verify = (jx530_err_msg.indexOf('identity_verification') !== -1 ||
      jx530_err_msg.indexOf('identity') !== -1);                              // 账号需实名等问题可回退
    throw jx530_error;
  }

  const jx530_reply = jx530_result.choices &&
    jx530_result.choices[0] &&
    jx530_result.choices[0].message &&
    jx530_result.choices[0].message.content;

  if (!jx530_reply) {
    throw new Error(jx530_platform + ' 返回内容为空');
  }
  console.log('模型返回：\n' + jx530_reply);
  console.log('============================================');
  return jx530_reply;
}

// 功能名称：jx530_chat_completion —— 对外入口：jx530_platform 为 'qiniu' / 'siliconflow'，默认七牛
// 批次19 修复互备逻辑：无论前端指定哪个平台，首选失败（超时/HTTP错误/空回复）都自动切换
// 另一条已配置 Key 的通道重试，两条都失败才把最后一个错误抛给前端降级
async function jx530_chat_completion(jx530_messages, jx530_platform_param) {
  const jx530_first = String(jx530_platform_param || '').toUpperCase() || jx530_default_platform;
  const jx530_valid = ['QINIU', 'SILICONFLOW'];

  if (jx530_valid.indexOf(jx530_first) === -1) {
    throw new Error('不支持的平台，请选择七牛或硅基流动');
  }

  // 候选顺序：首选平台在前，另一平台互备；只保留 .env 里配了 Key 的通道
  const jx530_list = [jx530_first]
    .concat(jx530_valid.filter(function (p) { return p !== jx530_first; }))
    .filter(function (p) { return !!process.env[p + '_API_KEY']; });

  let jx530_lastErr = null;
  for (const jx530_p of jx530_list) {
    try {
      return await jx530_call_platform(jx530_p, jx530_messages);
    } catch (jx530_err) {
      jx530_lastErr = jx530_err;
      console.error('大模型通道 [' + jx530_p + '] 调用失败：' + jx530_err.message +
        (jx530_p !== jx530_list[jx530_list.length - 1] ? '，自动切换备用通道' : '（已是最后通道）'));
    }
  }
  throw jx530_lastErr || new Error('所有大模型通道均不可用，请检查 backend/.env 配置');
}

// 功能名称：jx530_llm_configured —— 健康检查用：是否已配置任一大模型平台密钥
function jx530_llm_configured() {
  return !!(process.env.QINIU_API_KEY || process.env.SILICONFLOW_API_KEY);
}

module.exports = { jx530_chat_completion, jx530_llm_configured };
