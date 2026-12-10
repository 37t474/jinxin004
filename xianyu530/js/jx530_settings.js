/**
 * 功能名称：jx530_settings.js —— 设置页脚本（批次6）
 * 功能简介：页面加载时判断登录态：已登录显示「退出登录」按钮；
 *           批次10：后台管理入口仅管理员（role=admin）可见，实现用户/管理员角色分离——
 *           普通用户只使用前台，管理员才有数据后台的增删改查入口；
 *           绑定退出登录与清除缓存（清掉 AI 助理本地会话等非登录态数据）两个交互。
 * 作者：金鑫 24001010530 计算机24005
 * 建立时间：2026-12-07  使用模型：GLM-5.3-Flash
 */

// AI 助理本地会话的 localStorage 键（与 jx530_xiaoxi_ai.js 保持一致）
var JX530_AI_STORE_KEY = 'jx530_xiaoxi_ai_store_v1';

// 功能名称：jx530_handleSettingsLogout —— 退出登录：确认后清除本地登录态并回我的页
function jx530_handleSettingsLogout() {
  if (confirm('确定退出登录吗？')) {
    jx530_clearLogin();
    location.href = 'profile.html';
  }
}

// 功能名称：jx530_handleClearCache —— 清除缓存：确认后清掉非登录态本地数据（AI 助理会话）
function jx530_handleClearCache() {
  if (!confirm('确定清除缓存吗？将清空 AI 助理的本地聊天记录，不影响登录状态。')) {
    return;
  }
  localStorage.removeItem(JX530_AI_STORE_KEY);
  alert('缓存已清除');
}

// 功能名称：jx530_initSettingsPage —— 页面初始化：按登录态显示退出按钮，按角色显示后台入口并绑定事件
// 批次10 调整：后台管理入口仅 role=admin 的登录用户可见（普通用户与未登录均隐藏）
function jx530_initSettingsPage() {
  // 登录后才显示「退出登录」按钮
  if (jx530_isLogin()) {
    document.getElementById('jx530_settings_logout').style.display = 'block';
    // 管理员才显示「后台管理」入口
    if (jx530_getLoginUser().role === 'admin') {
      document.getElementById('jx530_settings_admin').style.display = 'block';
    }
  }

  document.getElementById('jx530_settings_logout').addEventListener('click', jx530_handleSettingsLogout);
  document.getElementById('jx530_settings_clearcache').addEventListener('click', jx530_handleClearCache);
}

jx530_initSettingsPage();
