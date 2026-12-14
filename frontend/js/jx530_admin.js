/**
 * 功能名称：jx530_admin.js —— 后台管理页脚本（批次5）
 * 功能简介：未登录拦截（无 token 跳登录页）→ 四个 Tab：仪表盘（本地 ECharts 饼/柱/条图）
 *           与商品/用户/消息三实体管理（搜索 + 分页 + 增改删弹层），全部走带鉴权接口。
 * 作者：金鑫 24001010530 计算机24005
 * 建立时间：2026-12-07  使用模型：GLM-5.3-Flash
 */

// ---------- 角色拦截（批次11）：未登录跳管理员专用登录页；普通用户（已登录非 admin）提示后跳回首页 ----------
// 实现「后台仅管理员可进」：登录入口与角色双重把关，普通用户即使手动输入 admin.html 也无法进入
if (!jx530_isLogin()) {
  location.href = 'admin-login.html';
} else if (jx530_getLoginUser().role !== 'admin') {
  alert('仅管理员可访问数据后台，普通用户请使用前台功能');
  location.href = 'index.html';
}

// ---------- 全局状态：三个实体的分页/搜索状态 ----------
var jx530_goodsState = { page: 1, pageSize: 8, keyword: '', total: 0 };
var jx530_usersState = { page: 1, pageSize: 8, keyword: '', total: 0 };
var jx530_msgState   = { page: 1, pageSize: 8, keyword: '', total: 0 };

// ECharts 实例缓存（切换 Tab 时销毁重建，避免隐藏容器尺寸为 0）
var jx530_charts = {};

// 新增商品可选的本地图片（存库标准路径 images/xxx.jpg，显示时经 jx530_imgUrl 归一化，无外链）
var JX530_IMG_OPTIONS = [
  'images/shoumaishangpin1.jpg', 'images/shoumaishangpin2.jpg', 'images/shoumaishangpin3.jpg',
  'images/shoumaishangpin4.jpg', 'images/bijibendiannao.jpg', 'images/pingbandiannao.jpg',
  'images/lanyaerji.jpg', 'images/jianpan.jpg', 'images/xiangji.jpg', 'images/zhinengshoubiao.jpg'
];

// 商品分类（与建表约束一致）
var JX530_CATEGORIES = ['数码', '手机', '玩车', '户外', '穿搭', '母婴', '宠植', '技能服务', '企业闲置', '家电', '图书', '服饰', '其他'];

// ============================================================
// 通用弹层：填表单 HTML + 确定回调
// ============================================================

// 功能名称：jx530_openModal —— 打开编辑弹层：设置标题与表单内容，绑定确定按钮回调
function jx530_openModal(jx530_title, jx530_bodyHtml, jx530_onOk) {
  document.getElementById('jx530_modal_title').textContent = jx530_title;
  document.getElementById('jx530_modal_body').innerHTML = jx530_bodyHtml;
  jx530_bindImageUpload();   // 批次20：商品弹层含「本地上传」控件时自动绑定选图/预览/上传逻辑
  document.getElementById('jx530_admin_mask').style.display = 'flex';
  document.getElementById('jx530_modal_ok').onclick = async function () {
    try {
      await jx530_onOk();
      document.getElementById('jx530_admin_mask').style.display = 'none';
    } catch (jx530_err) {
      alert(jx530_err.message);          // 表单校验/接口错误用弹窗提示
    }
  };
}

// 功能名称：jx530_closeModal —— 关闭弹层（取消按钮）
function jx530_closeModal() {
  document.getElementById('jx530_admin_mask').style.display = 'none';
}

// 功能名称：jx530_modalVal —— 读取弹层内指定字段输入框的值（去首尾空格）
function jx530_modalVal(jx530_id) {
  const jx530_el = document.getElementById(jx530_id);
  return jx530_el ? jx530_el.value.trim() : '';
}

// 功能名称：jx530_renderPager —— 通用分页渲染：更新页码文案与上/下一页按钮可用态
function jx530_renderPager(jx530_state, jx530_prefix) {
  const jx530_pages = Math.max(1, Math.ceil(jx530_state.total / jx530_state.pageSize));
  document.getElementById(jx530_prefix + '_pagenfo').textContent =
    `第 ${jx530_state.page} / ${jx530_pages} 页 · 共 ${jx530_state.total} 条`;
  document.getElementById(jx530_prefix + '_prev').disabled = jx530_state.page <= 1;
  document.getElementById(jx530_prefix + '_next').disabled = jx530_state.page >= jx530_pages;
}

// ============================================================
// Tab 一：仪表盘（/api/jx530_stats + 本地 ECharts 三张图）
// ============================================================

// 功能名称：jx530_loadDashboard —— 拉取统计接口，填指标卡并渲染三张 ECharts 图
async function jx530_loadDashboard() {
  try {
    const jx530_data = await jx530_apiRequest('GET', '/api/jx530_stats');
    document.getElementById('jx530_kpi_user').textContent = jx530_data.totals.user_total;
    document.getElementById('jx530_kpi_onsale').textContent = jx530_data.totals.goods_onsale;
    document.getElementById('jx530_kpi_offsale').textContent = jx530_data.totals.goods_offsale;
    document.getElementById('jx530_kpi_msg').textContent = jx530_data.totals.message_total;
    jx530_renderCharts(jx530_data);
  } catch (jx530_err) {
    alert('仪表盘加载失败：' + jx530_err.message);
  }
}

// 功能名称：jx530_renderCharts —— 销毁旧实例后重建三张图：分类饼图 / 7日柱状 / TOP5条形
function jx530_renderCharts(jx530_data) {
  // 销毁旧实例（隐藏容器里 init 会拿到 0 宽度，所以每次显示时重建）
  Object.keys(jx530_charts).forEach(function (k) {
    if (jx530_charts[k]) { jx530_charts[k].dispose(); }
  });

  // 图1：商品分类分布（饼图）
  jx530_charts.category = echarts.init(document.getElementById('jx530_chart_category'));
  jx530_charts.category.setOption({
    tooltip: { trigger: 'item' },
    legend: { bottom: 0 },
    series: [{
      name: '分类分布', type: 'pie', radius: ['35%', '62%'],
      label: { formatter: '{b}: {c}件' },
      data: jx530_data.byCategory.map(function (r) { return { name: r.category, value: r.value }; })
    }]
  });

  // 图2：近 7 日发布趋势（柱状图）
  jx530_charts.date = echarts.init(document.getElementById('jx530_chart_date'));
  jx530_charts.date.setOption({
    tooltip: { trigger: 'axis' },
    xAxis: { type: 'category', data: jx530_data.byDate.map(function (r) { return r.day; }) },
    yAxis: { type: 'value', minInterval: 1 },
    series: [{
      name: '发布量', type: 'bar', barWidth: '45%',
      itemStyle: { color: '#ffd21e' },
      data: jx530_data.byDate.map(function (r) { return r.value; })
    }]
  });

  // 图3：想要人数 TOP5（条形图，y 轴倒序）
  jx530_charts.want = echarts.init(document.getElementById('jx530_chart_want'));
  jx530_charts.want.setOption({
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    grid: { left: 160 },
    xAxis: { type: 'value' },
    yAxis: {
      type: 'category', inverse: true,
      data: jx530_data.topWant.map(function (r) { return r.title; }),
      axisLabel: { width: 140, overflow: 'truncate' }
    },
    series: [{
      name: '想要人数', type: 'bar', barWidth: '50%',
      itemStyle: { color: '#ff9d00' },
      data: jx530_data.topWant.map(function (r) { return r.value; })
    }]
  });
}

// ============================================================
// Tab 二：商品管理（列表 / 新增 / 编辑 / 下架）
// ============================================================

// 功能名称：jx530_loadGoods —— 拉取商品列表（all=1 后台模式含下架商品）并渲染表格
async function jx530_loadGoods() {
  try {
    const jx530_qs = `?page=${jx530_goodsState.page}&pageSize=${jx530_goodsState.pageSize}` +
      `&keyword=${encodeURIComponent(jx530_goodsState.keyword)}&all=1`;
    const jx530_data = await jx530_apiRequest('GET', '/api/jx530_goods' + jx530_qs);
    jx530_goodsState.total = jx530_data.total;
    const jx530_tbody = document.getElementById('jx530_goods_tbody');
    if (jx530_data.list.length === 0) {
      jx530_tbody.innerHTML = '<tr><td colspan="7" class="jx530-empty">暂无商品</td></tr>';
    } else {
      jx530_tbody.innerHTML = jx530_data.list.map(function (g) {
        return `<tr>
          <td>${g.id}</td>
          <td><img class="jx530-admin-thumb" src="${jx530_escapeHtml(jx530_imgUrl(g.image))}" alt=""></td>
          <td class="jx530-admin-td-title">${jx530_escapeHtml(g.title)}${g.status === 0 ? ' <span class="jx530-admin-off">已下架</span>' : ''}</td>
          <td>${jx530_escapeHtml(g.category)}</td>
          <td>¥${jx530_escapeHtml(g.price)}</td>
          <td>${g.want_count}</td>
          <td>
            <button class="jx530-admin-op" data-jx530-gedit="${g.id}">编辑</button>
            ${g.status === 1
              ? `<button class="jx530-admin-op jx530-admin-op-danger" data-jx530-gdel="${g.id}">违规下架</button>`
              : `<button class="jx530-admin-op" data-jx530-grestore="${g.id}">恢复上架</button>`}
          </td>
        </tr>`;
      }).join('');
    }
    jx530_renderPager(jx530_goodsState, 'jx530_goods');
  } catch (jx530_err) {
    alert('商品列表加载失败：' + jx530_err.message);
  }
}

// 功能名称：jx530_goodsFormHtml —— 商品编辑/新增弹层表单 HTML（带默认值）
// 批次20：图片除下拉选内置图外，支持「本地上传」选本地图片（上传后存库路径 images/uploads/xxx.jpg）；
//         编辑时若商品用的是上传图（不在内置清单里），回填到隐藏自定义路径框并显示预览
function jx530_goodsFormHtml(jx530_g) {
  const jx530_imgOpts = JX530_IMG_OPTIONS.map(function (p) {
    return `<option value="${p}" ${jx530_g && jx530_g.image === p ? 'selected' : ''}>${p}</option>`;
  }).join('');
  const jx530_catOpts = JX530_CATEGORIES.map(function (c) {
    return `<option value="${c}" ${jx530_g && jx530_g.category === c ? 'selected' : ''}>${c}</option>`;
  }).join('');
  const jx530_customImg = jx530_g && JX530_IMG_OPTIONS.indexOf(jx530_g.image) === -1 ? jx530_g.image : '';
  return `
    <label class="jx530-modal-field"><span>标题 *</span><input id="jx530_f_title" maxlength="50" value="${jx530_escapeHtml(jx530_g ? jx530_g.title : '')}"></label>
    <label class="jx530-modal-field"><span>分类 *</span><select id="jx530_f_category">${jx530_catOpts}</select></label>
    <label class="jx530-modal-field"><span>价格 *</span><input id="jx530_f_price" type="number" min="0" step="0.01" value="${jx530_g ? jx530_g.price : ''}"></label>
    <label class="jx530-modal-field"><span>原价</span><input id="jx530_f_origin" type="number" min="0" step="0.01" value="${jx530_g && jx530_g.original_price != null ? jx530_g.original_price : ''}"></label>
    <label class="jx530-modal-field"><span>图片</span><select id="jx530_f_image">${jx530_imgOpts}</select></label>
    <label class="jx530-modal-field"><span>本地上传</span><input type="file" id="jx530_f_imagefile" accept="image/jpeg,image/png,image/webp,image/gif"></label>
    <div class="jx530-upload-status" id="jx530_upload_status"></div>
    <img id="jx530_f_imgprev" class="jx530-upload-prev" alt="图片预览" style="display:none">
    <input type="hidden" id="jx530_f_image_custom" value="${jx530_escapeHtml(jx530_customImg)}">
    <label class="jx530-modal-field"><span>发货地</span><input id="jx530_f_location" value="${jx530_escapeHtml(jx530_g ? (jx530_g.location || '校内') : '校内')}"></label>
    <label class="jx530-modal-field"><span>描述</span><textarea id="jx530_f_desc" rows="3">${jx530_escapeHtml(jx530_g ? (jx530_g.description || '') : '')}</textarea></label>`;
}

// 功能名称：jx530_bindImageUpload —— 绑定弹层「本地上传」：选图即本地预览并上传到后端 images/uploads/（批次20）
function jx530_bindImageUpload() {
  const jx530_file = document.getElementById('jx530_f_imagefile');
  const jx530_custom = document.getElementById('jx530_f_image_custom');
  const jx530_status = document.getElementById('jx530_upload_status');
  const jx530_prev = document.getElementById('jx530_f_imgprev');
  const jx530_sel = document.getElementById('jx530_f_image');
  if (!jx530_file || !jx530_custom) { return; }

  // 改选内置图片时清掉自定义路径，以下拉选择为准
  jx530_sel.addEventListener('change', function () { jx530_custom.value = ''; });

  jx530_file.addEventListener('change', function () {
    const jx530_f = jx530_file.files && jx530_file.files[0];
    if (!jx530_f) { return; }
    if (jx530_f.size > 5 * 1024 * 1024) {
      jx530_status.textContent = '图片不能超过 5MB，请重新选择';
      jx530_status.className = 'jx530-upload-status jx530-upload-err';
      return;
    }
    const jx530_reader = new FileReader();
    jx530_reader.onload = async function () {
      jx530_prev.src = jx530_reader.result;              // 选图即本地预览
      jx530_prev.style.display = '';
      jx530_status.textContent = '上传中…';
      jx530_status.className = 'jx530-upload-status';
      try {
        const jx530_data = await jx530_apiRequest('POST', '/api/jx530_upload', {
          jx_data: jx530_reader.result,
          jx_name: jx530_f.name
        });
        jx530_custom.value = jx530_data.image;           // 上传成功：记住存库路径，提交时优先使用
        jx530_prev.src = jx530_imgUrl(jx530_data.image); // 预览切到服务器落盘后的图
        jx530_status.textContent = '上传成功：' + jx530_data.image;
        jx530_status.className = 'jx530-upload-status jx530-upload-ok';
        console.log('[后台管理] 图片上传成功，存库路径：', jx530_data.image);
      } catch (jx530_err) {
        jx530_status.textContent = '上传失败：' + jx530_err.message;
        jx530_status.className = 'jx530-upload-status jx530-upload-err';
      }
    };
    jx530_reader.readAsDataURL(jx530_f);
  });

  // 编辑时商品原本就用的是上传图：直接回显预览
  if (jx530_custom.value) {
    jx530_prev.src = jx530_imgUrl(jx530_custom.value);
    jx530_prev.style.display = '';
    jx530_status.textContent = '当前图片：' + jx530_custom.value;
    jx530_status.className = 'jx530-upload-status';
  }
}

// 功能名称：jx530_collectGoodsForm —— 从弹层收集商品表单并做基础校验，不合法抛错
function jx530_collectGoodsForm() {
  const jx530_body = {
    title: jx530_modalVal('jx530_f_title'),
    category: jx530_modalVal('jx530_f_category'),
    price: parseFloat(jx530_modalVal('jx530_f_price')),
    original_price: parseFloat(jx530_modalVal('jx530_f_origin')) || null,
    image: jx530_modalVal('jx530_f_image_custom') || jx530_modalVal('jx530_f_image'),
    location: jx530_modalVal('jx530_f_location'),
    description: jx530_modalVal('jx530_f_desc')
  };
  if (!jx530_body.title || jx530_body.title.length < 2) {
    throw new Error('标题需为 2-50 个字');
  }
  if (isNaN(jx530_body.price) || jx530_body.price < 0) {
    throw new Error('价格需为不小于 0 的数字');
  }
  return jx530_body;
}

// ============================================================
// Tab 三：用户管理（列表 / 编辑昵称手机号 / 删除）
// ============================================================

// 功能名称：jx530_loadUsers —— 拉取用户列表（搜索+分页）并渲染表格
async function jx530_loadUsers() {
  try {
    const jx530_qs = `?page=${jx530_usersState.page}&pageSize=${jx530_usersState.pageSize}` +
      `&keyword=${encodeURIComponent(jx530_usersState.keyword)}`;
    const jx530_data = await jx530_apiRequest('GET', '/api/jx530_users' + jx530_qs);
    jx530_usersState.total = jx530_data.total;
    const jx530_tbody = document.getElementById('jx530_users_tbody');
    if (jx530_data.list.length === 0) {
      jx530_tbody.innerHTML = '<tr><td colspan="6" class="jx530-empty">暂无用户</td></tr>';
    } else {
      jx530_tbody.innerHTML = jx530_data.list.map(function (u) {
        return `<tr>
          <td>${u.id}</td>
          <td>${jx530_escapeHtml(u.username)}</td>
          <td>${jx530_escapeHtml(u.nickname)}</td>
          <td>${jx530_escapeHtml(u.phone || '-')}</td>
          <td>${String(u.created_at).slice(0, 10)}</td>
          <td>
            <button class="jx530-admin-op" data-jx530-uedit="${u.id}"
              data-username="${jx530_escapeHtml(u.username)}"
              data-nickname="${jx530_escapeHtml(u.nickname)}"
              data-phone="${jx530_escapeHtml(u.phone || '')}">编辑</button>
            <button class="jx530-admin-op jx530-admin-op-danger" data-jx530-udel="${u.id}"
              data-username="${jx530_escapeHtml(u.username)}">删除</button>
          </td>
        </tr>`;
      }).join('');
    }
    jx530_renderPager(jx530_usersState, 'jx530_users');
  } catch (jx530_err) {
    alert('用户列表加载失败：' + jx530_err.message);
  }
}

// ============================================================
// Tab 四：消息管理（列表 / 发系统消息 / 删除）
// ============================================================

// 功能名称：jx530_loadMessages —— 拉取消息列表（搜索+分页）并渲染表格
async function jx530_loadMessages() {
  try {
    const jx530_qs = `?page=${jx530_msgState.page}&pageSize=${jx530_msgState.pageSize}` +
      `&keyword=${encodeURIComponent(jx530_msgState.keyword)}`;
    const jx530_data = await jx530_apiRequest('GET', '/api/jx530_messages' + jx530_qs);
    jx530_msgState.total = jx530_data.total;
    const jx530_tbody = document.getElementById('jx530_msg_tbody');
    if (jx530_data.list.length === 0) {
      jx530_tbody.innerHTML = '<tr><td colspan="6" class="jx530-empty">暂无消息</td></tr>';
    } else {
      jx530_tbody.innerHTML = jx530_data.list.map(function (m) {
        return `<tr>
          <td>${m.id}</td>
          <td>${jx530_escapeHtml(m.from_nickname)}</td>
          <td>${jx530_escapeHtml(m.to_nickname)}</td>
          <td class="jx530-admin-td-title">${jx530_escapeHtml(m.content)}</td>
          <td>${String(m.created_at).slice(0, 16).replace('T', ' ')}</td>
          <td><button class="jx530-admin-op jx530-admin-op-danger" data-jx530-mdel="${m.id}">删除</button></td>
        </tr>`;
      }).join('');
    }
    jx530_renderPager(jx530_msgState, 'jx530_msg');
  } catch (jx530_err) {
    alert('消息列表加载失败：' + jx530_err.message);
  }
}

// 功能名称：jx530_openMsgAdd —— 打开发系统消息弹层：拉用户列表生成下拉框
async function jx530_openMsgAdd() {
  try {
    const jx530_data = await jx530_apiRequest('GET', '/api/jx530_users?pageSize=50');
    const jx530_opts = jx530_data.list.map(function (u) {
      return `<option value="${u.id}">${jx530_escapeHtml(u.nickname)}（${jx530_escapeHtml(u.username)}）</option>`;
    }).join('');
    jx530_openModal('发送系统消息', `
      <label class="jx530-modal-field"><span>接收用户 *</span><select id="jx530_f_touser">${jx530_opts}</select></label>
      <label class="jx530-modal-field"><span>内容 *</span><textarea id="jx530_f_msgcontent" rows="3" maxlength="500"></textarea></label>
    `, async function () {
      const jx530_content = jx530_modalVal('jx530_f_msgcontent');
      if (!jx530_content) { throw new Error('消息内容不能为空'); }
      await jx530_apiRequest('POST', '/api/jx530_messages', {
        to_user_id: parseInt(jx530_modalVal('jx530_f_touser')),
        content: jx530_content
      });
      alert('发送成功');
      jx530_loadMessages();
    });
  } catch (jx530_err) {
    alert('打开失败：' + jx530_err.message);
  }
}

// ============================================================
// Tab 切换与事件绑定
// ============================================================

// 功能名称：jx530_switchTab —— 切换功能面板：仪表盘懒加载图表，其余加载对应列表
function jx530_switchTab(jx530_name) {
  // 按钮选中态
  document.querySelectorAll('.jx530-admin-tab').forEach(function (b) {
    b.classList.toggle('jx530-admin-tab-active', b.dataset.jx530Tab === jx530_name);
  });
  // 面板显隐
  ['dashboard', 'goods', 'users', 'messages'].forEach(function (p) {
    document.getElementById('jx530_panel_' + p).style.display = p === jx530_name ? '' : 'none';
  });
  if (jx530_name === 'dashboard') { jx530_loadDashboard(); }
  if (jx530_name === 'goods') { jx530_loadGoods(); }
  if (jx530_name === 'users') { jx530_loadUsers(); }
  if (jx530_name === 'messages') { jx530_loadMessages(); }
}

// 功能名称：jx530_initAdminPage —— 后台页初始化：欢迎语、Tab/按钮/表格事件委托、默认打开仪表盘
async function jx530_initAdminPage() {
  // 拦截后仍执行到这里说明已登录：显示欢迎语 + 退出按钮
  const jx530_me = jx530_getLoginUser();
  document.getElementById('jx530_admin_welcome').textContent = '当前登录：' + (jx530_me ? jx530_me.nickname : '');
  document.getElementById('jx530_admin_logout').addEventListener('click', function () {
    jx530_clearLogin();
    location.href = 'login.html?redirect=admin.html';
  });

  // Tab 切换
  document.querySelectorAll('.jx530-admin-tab').forEach(function (b) {
    b.addEventListener('click', function () { jx530_switchTab(b.dataset.jx530Tab); });
  });

  // 弹层取消
  document.getElementById('jx530_modal_cancel').addEventListener('click', jx530_closeModal);

  // ---------- 商品管理事件 ----------
  document.getElementById('jx530_goods_searchbtn').addEventListener('click', function () {
    jx530_goodsState.keyword = document.getElementById('jx530_goods_search').value.trim();
    jx530_goodsState.page = 1;
    jx530_loadGoods();
  });
  document.getElementById('jx530_goods_addbtn').addEventListener('click', function () {
    jx530_openModal('新增商品', jx530_goodsFormHtml(null), async function () {
      await jx530_apiRequest('POST', '/api/jx530_goods', jx530_collectGoodsForm());
      alert('发布成功');
      jx530_loadGoods();
    });
  });
  document.getElementById('jx530_goods_tbody').addEventListener('click', async function (jx530_ev) {
    // 编辑：先取商品详情填弹层
    const jx530_gedit = jx530_ev.target.closest('[data-jx530-gedit]');
    if (jx530_gedit) {
      try {
        const jx530_g = await jx530_apiRequest('GET', '/api/jx530_goods/' + jx530_gedit.dataset.jx530Gedit);
        jx530_openModal('编辑商品 #' + jx530_g.id, jx530_goodsFormHtml(jx530_g), async function () {
          await jx530_apiRequest('PUT', '/api/jx530_goods/' + jx530_g.id, jx530_collectGoodsForm());
          alert('修改成功');
          jx530_loadGoods();
        });
      } catch (jx530_err) { alert(jx530_err.message); }
      return;
    }
    // 违规下架（批次20）：弹层填写违规原因（可留空），带原因时后端自动站内通知卖家
    const jx530_gdel = jx530_ev.target.closest('[data-jx530-gdel]');
    if (jx530_gdel) {
      jx530_openModal('违规下架商品 #' + jx530_gdel.dataset.jx530Gdel, `
        <p class="jx530-admin-warn">下架后前台不再展示该商品（软删除），后续可随时「恢复上架」。</p>
        <label class="jx530-modal-field"><span>违规原因</span><textarea id="jx530_f_reason" rows="3" placeholder="如：涉嫌售假 / 违禁品 / 描述不符。留空则不通知卖家"></textarea></label>
      `, async function () {
        const jx530_reason = jx530_modalVal('jx530_f_reason');
        const jx530_data = await jx530_apiRequest('DELETE', '/api/jx530_goods/' + jx530_gdel.dataset.jx530Gdel,
          { reason: jx530_reason });
        alert(jx530_data.notified ? '已下架，违规原因已站内通知卖家' : '已下架');
        jx530_loadGoods();
      });
      return;
    }
    // 恢复上架（批次20）：误下架/申诉通过后重新置回在售
    const jx530_grestore = jx530_ev.target.closest('[data-jx530-grestore]');
    if (jx530_grestore && confirm('确定恢复该商品上架吗？')) {
      try {
        await jx530_apiRequest('PUT', '/api/jx530_goods/' + jx530_grestore.dataset.jx530Grestore + '/restore');
        alert('已恢复上架');
        jx530_loadGoods();
      } catch (jx530_err) { alert(jx530_err.message); }
    }
  });
  document.getElementById('jx530_goods_prev').addEventListener('click', function () {
    jx530_goodsState.page--; jx530_loadGoods();
  });
  document.getElementById('jx530_goods_next').addEventListener('click', function () {
    jx530_goodsState.page++; jx530_loadGoods();
  });

  // ---------- 用户管理事件 ----------
  document.getElementById('jx530_users_searchbtn').addEventListener('click', function () {
    jx530_usersState.keyword = document.getElementById('jx530_users_search').value.trim();
    jx530_usersState.page = 1;
    jx530_loadUsers();
  });
  document.getElementById('jx530_users_tbody').addEventListener('click', async function (jx530_ev) {
    // 编辑昵称/手机号
    const jx530_uedit = jx530_ev.target.closest('[data-jx530-uedit]');
    if (jx530_uedit) {
      jx530_openModal('编辑用户 #' + jx530_uedit.dataset.jx530Uedit + '（' + jx530_uedit.dataset.username + '）', `
        <label class="jx530-modal-field"><span>昵称 *</span><input id="jx530_f_unick" value="${jx530_uedit.dataset.nickname}"></label>
        <label class="jx530-modal-field"><span>手机号</span><input id="jx530_f_uphone" value="${jx530_uedit.dataset.phone}"></label>
      `, async function () {
        const jx530_nick = jx530_modalVal('jx530_f_unick');
        if (!jx530_nick) { throw new Error('昵称不能为空'); }
        await jx530_apiRequest('PUT', '/api/jx530_users/' + jx530_uedit.dataset.jx530Uedit, {
          nickname: jx530_nick, phone: jx530_modalVal('jx530_f_uphone')
        });
        alert('修改成功');
        jx530_loadUsers();
      });
      return;
    }
    // 删除（连带其商品与消息，接口内已处理外键）
    const jx530_udel = jx530_ev.target.closest('[data-jx530-udel]');
    if (jx530_udel && confirm(`确定删除用户「${jx530_udel.dataset.username}」吗？其商品与消息将一并删除！`)) {
      try {
        await jx530_apiRequest('DELETE', '/api/jx530_users/' + jx530_udel.dataset.jx530Udel);
        jx530_loadUsers();
      } catch (jx530_err) { alert(jx530_err.message); }
    }
  });
  document.getElementById('jx530_users_prev').addEventListener('click', function () {
    jx530_usersState.page--; jx530_loadUsers();
  });
  document.getElementById('jx530_users_next').addEventListener('click', function () {
    jx530_usersState.page++; jx530_loadUsers();
  });

  // ---------- 消息管理事件 ----------
  document.getElementById('jx530_msg_searchbtn').addEventListener('click', function () {
    jx530_msgState.keyword = document.getElementById('jx530_msg_search').value.trim();
    jx530_msgState.page = 1;
    jx530_loadMessages();
  });
  document.getElementById('jx530_msg_addbtn').addEventListener('click', jx530_openMsgAdd);
  document.getElementById('jx530_msg_tbody').addEventListener('click', async function (jx530_ev) {
    const jx530_mdel = jx530_ev.target.closest('[data-jx530-mdel]');
    if (jx530_mdel && confirm('确定删除该条消息吗？')) {
      try {
        await jx530_apiRequest('DELETE', '/api/jx530_messages/' + jx530_mdel.dataset.jx530Mdel);
        jx530_loadMessages();
      } catch (jx530_err) { alert(jx530_err.message); }
    }
  });
  document.getElementById('jx530_msg_prev').addEventListener('click', function () {
    jx530_msgState.page--; jx530_loadMessages();
  });
  document.getElementById('jx530_msg_next').addEventListener('click', function () {
    jx530_msgState.page++; jx530_loadMessages();
  });

  // 默认打开仪表盘
  jx530_switchTab('dashboard');
}

jx530_initAdminPage();
