/* ===========================================================
 *  app.js —— 页面逻辑
 * =========================================================== */
(function () {
  'use strict';

  const DATA = window.SOP_DATA;
  const PHASES = window.PHASES;
  const STORE_KEY = 'usedcar-sop-checklist-v1';

  const $ = function (id) { return document.getElementById(id); };

  /* ---------------- 状态 ---------------- */
  let idx = 0;                       // 当前步骤下标
  let checklist = loadChecklist();   // { stepId: 'ok'|'warn'|'todo' }
  let engine = null;

  const VIEWS = {
    front: { yaw: 0.02,   pitch: 0.14, dist: 5.2, target: [0, 0.92,  0.20] },
    side:  { yaw: 1.5708, pitch: 0.12, dist: 6.2, target: [0, 0.86,  0]    },
    rear:  { yaw: 3.1416, pitch: 0.20, dist: 5.2, target: [0, 0.92, -0.20] },
    top:   { yaw: 0.02,   pitch: 1.28, dist: 6.0, target: [0, 0.80,  0]    },
    q34:   { yaw: 0.85,   pitch: 0.30, dist: 6.6, target: [0, 0.85,  0]    }
  };

  /* ---------------- 持久化 ---------------- */
  function loadChecklist() {
    try { return JSON.parse(localStorage.getItem(STORE_KEY)) || {}; }
    catch (e) { return {}; }
  }
  function saveChecklist() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(checklist)); } catch (e) {}
  }
  function stateOf(id) { return checklist[id] || 'todo'; }

  /* ---------------- 侧栏 ---------------- */
  function buildNav() {
    const nav = $('stepNav');
    nav.innerHTML = '';
    PHASES.forEach(function (ph) {
      const items = DATA.map(function (s, i) { return { s: s, i: i }; })
                        .filter(function (o) { return o.s.phase === ph.key; });
      if (!items.length) return;
      const g = document.createElement('div');
      g.className = 'phase-group';
      g.dataset.phase = ph.key;
      const h = document.createElement('div');
      h.className = 'phase-head';
      h.innerHTML = '<i class="bar" style="background:' + ph.color + '"></i>' +
                    '<span>' + ph.name + '</span>' +
                    '<span class="cnt">' + items.length + ' 步</span>';
      h.title = ph.desc;
      g.appendChild(h);
      items.forEach(function (o) {
        const el = document.createElement('div');
        el.className = 'step-item';
        el.dataset.id = o.s.id;
        el.dataset.idx = o.i;
        el.innerHTML = '<span class="idx"></span><span class="t"></span><span class="st"></span>';
        el.querySelector('.t').textContent = o.s.title.replace(/^第 \d+ 步 · /, '');
        el.querySelector('.st').textContent = o.s.time;
        el.addEventListener('click', function () { go(o.i); });
        g.appendChild(el);
      });
      nav.appendChild(g);
    });
  }

  function refreshNav() {
    DATA.forEach(function (s, i) {
      const el = document.querySelector('.step-item[data-idx="' + i + '"]');
      if (!el) return;
      const st = stateOf(s.id);
      el.classList.toggle('active', i === idx);
      el.classList.toggle('done', st === 'ok');
      el.classList.toggle('warn', st === 'warn');
      el.querySelector('.idx').textContent = st === 'ok' ? '✓' : st === 'warn' ? '!' : (i + 1);
    });
  }

  /* ---------------- 总览 ---------------- */
  function buildOverview() {
    const box = $('ovList');
    box.innerHTML = '';
    DATA.forEach(function (s, i) {
      const ph = PHASES.filter(function (p) { return p.key === s.phase; })[0];
      const row = document.createElement('div');
      row.className = 'ov-row';
      row.innerHTML = '<span class="n"></span><span class="t"></span><span class="ph"></span><span class="b"></span>';
      row.querySelector('.n').textContent = (i + 1);
      row.querySelector('.t').textContent = s.title;
      row.querySelector('.ph').textContent = ph ? ph.short : '';
      row.addEventListener('click', function () { go(i); });
      box.appendChild(row);
    });
  }
  function refreshOverview() {
    DATA.forEach(function (s, i) {
      const row = document.querySelector('.ovList .ov-row:nth-child(' + (i + 1) + ')');
      if (!row) return;
      const st = stateOf(s.id);
      const b = row.querySelector('.b');
      b.className = 'b ' + st;
      b.textContent = st === 'ok' ? '✓' : st === 'warn' ? '!' : '';
    });
  }

  /* ---------------- 步骤渲染 ---------------- */
  function renderStep() {
    const s = DATA[idx];
    const ph = PHASES.filter(function (p) { return p.key === s.phase; })[0] || { name: '', color: '#888' };

    $('dPhase').textContent = ph.name;
    $('dPhase').style.background = ph.color + '18';
    $('dPhase').style.color = ph.color;
    $('dTitle').textContent = s.title;
    $('dTime').textContent = s.time;
    $('dCount').textContent = (s.markers || []).length;
    $('dPurpose').innerHTML = s.purpose;

    // 工具
    const tw = $('dToolsWrap');
    if (s.tools && s.tools.length) {
      tw.hidden = false;
      $('dTools').innerHTML = '';
      s.tools.forEach(function (t) {
        const e = document.createElement('span'); e.textContent = t; $('dTools').appendChild(e);
      });
    } else { tw.hidden = true; }

    // 步骤
    const ol = $('dSteps'); ol.innerHTML = '';
    (s.steps || []).forEach(function (st) {
      const li = document.createElement('li');
      li.innerHTML = '<b>' + (st.title || '') + '</b>' + (st.title ? '<br>' : '') + st.detail;
      ol.appendChild(li);
    });

    // 判定标准
    const sw = $('dStdWrap');
    if (s.standards && s.standards.length) {
      sw.hidden = false;
      const t = $('dStd'); t.innerHTML = '';
      const head = document.createElement('tr');
      head.innerHTML = '<th>观察到的现象</th><th>判定</th>';
      t.appendChild(head);
      s.standards.forEach(function (row) {
        const tr = document.createElement('tr');
        const c1 = document.createElement('td'); c1.textContent = row.cond;
        const c2 = document.createElement('td'); c2.textContent = row.verdict;
        if (row.ok === true) c2.className = 'v-ok';
        else if (row.ok === false) c2.className = 'v-bad';
        else c2.className = 'v-mid';
        tr.appendChild(c1); tr.appendChild(c2); t.appendChild(tr);
      });
    } else { sw.hidden = true; }

    // 避坑
    const pw = $('dTrapWrap');
    if (s.traps && s.traps.length) {
      pw.hidden = false;
      const ul = $('dTraps'); ul.innerHTML = '';
      s.traps.forEach(function (t) { const li = document.createElement('li'); li.textContent = t; ul.appendChild(li); });
    } else { pw.hidden = true; }

    // 原话
    const q = $('dQuote');
    if (s.quote) { q.parentElement.hidden = false; q.textContent = s.quote; }
    else q.parentElement.hidden = true;

    // 实拍标注
    renderPhoto(s);

    // 结果勾选
    const cr = $('dCheck'); cr.innerHTML = '';
    [['ok', '✓ 通过'], ['warn', '⚠ 存疑'], ['todo', '— 未查']].forEach(function (o) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'cbtn'; b.dataset.v = o[0]; b.textContent = o[1];
      if (stateOf(s.id) === o[0]) b.classList.add('on');
      b.addEventListener('click', function () {
        checklist[s.id] = (stateOf(s.id) === o[0]) ? 'todo' : o[0];
        saveChecklist(); refreshNav(); refreshOverview();
        Array.prototype.forEach.call(cr.children, function (c) {
          c.classList.toggle('on', c.dataset.v === stateOf(s.id));
        });
      });
      cr.appendChild(b);
    });

    // 顶栏
    $('tpNow').textContent = idx + 1;
    $('tpAll').textContent = DATA.length;
    $('tpPhase').textContent = ph.name;
    $('tpFill').style.width = ((idx + 1) / DATA.length * 100) + '%';
    $('nbPhase').textContent = ph.name + ' · ' + (idx + 1) + ' / ' + DATA.length;

    $('btnPrev').disabled = idx === 0;
    $('btnNext').disabled = idx === DATA.length - 1;
    $('vpStepChip').textContent = ('第 ' + (idx + 1) + ' 步') + ' · ' + (s.markers || []).length + ' 个检测位';

    // 3D
    if (engine) {
      engine.setStep(s);
      $('xrayToggle').checked = !!s.xray;
    }
  }


  /* ---------------- 实拍标注（真实照片 + SVG 圈注） ---------------- */
  const SVGNS = 'http://www.w3.org/2000/svg';

  function el(tag, cls, parent) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (parent) parent.appendChild(e);
    return e;
  }

  // 一个检测位 = 一张裁切好的实拍图 + 一个红圈
  function buildStage(sh, big) {
    const stage = el('div', 'shot-stage');
    stage.style.aspectRatio = sh.w + ' / ' + sh.h;
    if (big) { stage.style.height = 'min(74vh, 820px)'; stage.style.width = 'auto'; }

    const img = el('img', '', stage);
    img.src = sh.src + '?v=20261204b';
    img.alt = sh.label || '实拍画面';
    img.loading = big ? 'eager' : 'lazy';
    img.decoding = 'async';

    const svg = document.createElementNS(SVGNS, 'svg');
    svg.setAttribute('viewBox', '0 0 ' + sh.w + ' ' + sh.h);
    svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
    svg.setAttribute('aria-hidden', 'true');

    function svgEl(tag, attrs) {
      const e = document.createElementNS(SVGNS, tag);
      Object.keys(attrs).forEach(function (k) { e.setAttribute(k, attrs[k]); });
      svg.appendChild(e);
      return e;
    }

    svgEl('circle', {
      cx: sh.cx, cy: sh.cy, r: sh.r,
      fill: 'rgba(255,59,48,.10)', stroke: '#ff3b30',
      'stroke-width': '3', 'vector-effect': 'non-scaling-stroke'
    });
    svgEl('circle', {
      cx: sh.cx, cy: sh.cy, r: sh.r * 1.22, fill: 'none', stroke: '#ff3b30',
      'stroke-width': '1.5', 'stroke-dasharray': '7 6', opacity: '.7',
      'vector-effect': 'non-scaling-stroke', class: 'shot-pulse'
    });
    svgEl('circle', {
      cx: sh.cx, cy: sh.cy, r: '5', fill: '#fff', stroke: '#ff3b30',
      'stroke-width': '2.5', 'vector-effect': 'non-scaling-stroke'
    });

    const gap = Math.max(18, sh.h * 0.09);
    const huge = sh.r * 2 > sh.h * 0.72;
    let below = false;
    let anchor = sh.cy - sh.r - gap;
    if (!huge) {
      const aboveY = sh.cy - sh.r - gap;
      const belowY = sh.cy + sh.r + gap;
      below = aboveY < sh.h * 0.12;
      anchor = below ? belowY : aboveY;
      if (below && anchor > sh.h * 0.84) { below = false; anchor = aboveY; }
      if (!below && anchor < sh.h * 0.12) { below = true; anchor = belowY; }
      anchor = Math.max(sh.h * 0.11, Math.min(sh.h * 0.89, anchor));
    } else {
      anchor = sh.h * 0.14;
    }
    if (!huge) {
      svgEl('line', {
        x1: sh.cx, y1: below ? sh.cy + sh.r : sh.cy - sh.r, x2: sh.cx, y2: anchor,
        stroke: '#ff3b30', 'stroke-width': '2', 'vector-effect': 'non-scaling-stroke'
      });
    }

    const tag = el('span', 'shot-tag' + (below ? ' below' : '') + (huge ? ' corner' : ''), stage);
    tag.textContent = sh.label || '检测位置';
    if (huge) {
      tag.style.left = '10px';
      tag.style.top = '10px';
    } else {
      tag.style.left = (sh.cx / sh.w * 100).toFixed(2) + '%';
      tag.style.top = (anchor / sh.h * 100).toFixed(2) + '%';
    }

    stage.appendChild(svg);
    return stage;
  }

  function renderPhoto(s) {
    const P = window.SOP_PHOTOS || {};
    const p = P[s.id];
    const wrap = $('dPhotoWrap');
    if (!p || !p.shots || !p.shots.length) { wrap.hidden = true; return; }
    wrap.hidden = false;
    const box = $('dPhoto');
    box.innerHTML = '';

    const grid = el('div', 'shot-grid', box);
    p.shots.forEach(function (sh) {
      const item = el('figure', 'shot-item', grid);
      const stage = buildStage(sh, false);
      stage.title = '点击放大查看';
      stage.addEventListener('click', function () { openLightbox(sh, p); });
      item.appendChild(stage);
      const cap = el('figcaption', '', item);
      const t = el('span', 'shot-cap-label', cap);
      t.textContent = sh.label || p.label;
      const hint = el('span', 'shot-cap-hint', cap);
      hint.textContent = '点击放大';
    });

    const meta = el('div', 'shot-meta', box);
    const t1 = el('span', '', meta); t1.textContent = '🎬 视频约 ' + s.time;
    const t2 = el('span', '', meta);
    t2.textContent = '🔴 红圈 = 本步要检查的位置' + (p.shots.length > 1 ? '（' + p.shots.length + ' 处）' : '');
    const t3 = el('span', 'shot-tip', meta); t3.textContent = '原片实拍画面';

    const txt = el('p', 'shot-cap', box);
    txt.textContent = p.caption || '';
  }

  function openLightbox(sh, p) {
    const lb = $('lightbox');
    const inner = $('lbInner');
    inner.innerHTML = '';
    const stage = buildStage(sh, true);
    const cap = el('div', 'lb-cap', inner);
    cap.textContent = (sh.label || p.label) + (p.caption ? ' —— ' + p.caption : '');
    inner.insertBefore(stage, cap);
    lb.hidden = false;
    document.body.classList.add('lb-open');
  }
  function closeLightbox() {
    $('lightbox').hidden = true;
    document.body.classList.remove('lb-open');
    $('lbInner').innerHTML = '';
  }

  /* ---------------- 导航 ---------------- */
  // 切换主视图：'step' 步骤页 / 'overview' 总览清单
  function switchView(mode) {
    const isStep = mode === 'step';
    $('viewStep').hidden = !isStep;
    $('viewOverview').hidden = isStep;
    $('navbar').style.display = isStep ? '' : 'none';
    if (isStep) {
      renderStep();
      refreshNav();
      const detail = document.querySelector('.detail');
      const view = document.getElementById('viewStep');
      if (detail) detail.scrollTop = 0;
      if (view) view.scrollTop = 0;
    } else {
      refreshOverview();
      const ov = document.getElementById('viewOverview');
      if (ov) ov.scrollTop = 0;
    }
  }

  function go(i, skipHash) {
    idx = Math.max(0, Math.min(DATA.length - 1, i));
    // 无论当前在总览页还是步骤页，导航都回到步骤页并显示该项
    switchView('step');
    if (!skipHash) {
      try { history.replaceState(null, '', '#' + DATA[idx].id); } catch (e) { location.hash = DATA[idx].id; }
    }
  }
  function showOverview(show) {
    switchView(show ? 'overview' : 'step');
  }

  /* ---------------- 搜索 ---------------- */
  function applyFilter(q) {
    q = (q || '').trim().toLowerCase();
    document.querySelectorAll('.phase-group').forEach(function (g) {
      let any = false;
      g.querySelectorAll('.step-item').forEach(function (el) {
        const i = +el.dataset.idx;
        const s = DATA[i];
        const hay = (s.title + ' ' + s.purpose + ' ' + (s.tools || []).join(' ') + ' ' +
                     (s.markers || []).map(function (m) { return m.label; }).join(' ') + ' ' + ((window.SOP_PHOTOS || {})[s.id] || {}).label).toLowerCase();
        const hit = !q || hay.indexOf(q) >= 0;
        el.style.display = hit ? '' : 'none';
        if (hit) any = true;
      });
      g.style.display = any ? '' : 'none';
    });
  }

  /* ---------------- 启动 ---------------- */
  function init() {
    document.getElementById('brandCount').textContent = DATA.length;
    document.getElementById('ovCount').textContent = DATA.length;
    buildNav();
    buildOverview();

    const canvas = $('threeCanvas');
    if (window.Car3D && canvas) engine = window.Car3D.create(canvas);

    $('vpLabels').style.display = 'none';

    // 视角预设
    document.querySelectorAll('.vp-views button').forEach(function (b) {
      b.addEventListener('click', function () {
        document.querySelectorAll('.vp-views button').forEach(function (x) { x.classList.remove('active'); });
        b.classList.add('active');
        const v = VIEWS[b.dataset.view];
        if (engine && v) engine.setView(v.yaw, v.pitch, v.dist, v.target);
      });
    });
    $('btnResetView').addEventListener('click', function () {
      const s = DATA[idx];
      const v = s.view || VIEWS.q34;
      if (engine) engine.setView(v.yaw, v.pitch, v.dist, v.target);
      document.querySelectorAll('.vp-views button').forEach(function (x) { x.classList.remove('active'); });
      const q34 = document.querySelector('.vp-views button[data-view="q34"]');
      if (q34) q34.classList.add('active');
    });
    $('xrayToggle').addEventListener('change', function () {
      if (engine) engine.setXray(this.checked);
    });

    $('lbClose').addEventListener('click', closeLightbox);
    $('lightbox').addEventListener('click', function (e) { if (e.target === this) closeLightbox(); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !$('lightbox').hidden) closeLightbox();
    });

    $('btnPrev').addEventListener('click', function () { go(idx - 1); });
    $('btnNext').addEventListener('click', function () { go(idx + 1); });
    $('btnOverview').addEventListener('click', function () {
      showOverview($('viewOverview').hidden);
    });
    $('btnPrint').addEventListener('click', function () { window.print(); });
    $('searchInput').addEventListener('input', function () { applyFilter(this.value); });

    document.addEventListener('keydown', function (e) {
      if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { go(idx + 1); }
      if (e.key === 'ArrowLeft'  || e.key === 'ArrowUp')   { go(idx - 1); }
    });

    window.addEventListener('hashchange', function () {
      const id = location.hash.replace('#', '');
      const i = DATA.map(function (s) { return s.id; }).indexOf(id);
      if (i >= 0 && i !== idx) go(i, true);
    });

    // 初始路由
    const id = location.hash.replace('#', '');
    let start = 0;
    const i = DATA.map(function (s) { return s.id; }).indexOf(id);
    if (i >= 0) start = i;
    go(start, true);
    refreshOverview();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
