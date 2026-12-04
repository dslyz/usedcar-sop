/* ===========================================================
 *  car3d.js —— 轻量级三维引擎（纯 Canvas 2D，无任何外部依赖）
 *  功能：透视投影 + 画家算法深度排序 + 朗伯光照 + 轨道相机
 *        车体放样建模 / 轮胎 / 内饰 / 发动机 / 文档看板
 *  坐标系：+Z 车头  +X 车右  +Y 向上  单位：米
 * =========================================================== */
window.Car3D = (function () {
  'use strict';

  /* ----------------------- 向量与几何 ----------------------- */
  const sub = (a, b) => [a[0]-b[0], a[1]-b[1], a[2]-b[2]];
  const add = (a, b) => [a[0]+b[0], a[1]+b[1], a[2]+b[2]];
  const mul = (a, s) => [a[0]*s, a[1]*s, a[2]*s];
  const dot = (a, b) => a[0]*b[0] + a[1]*b[1] + a[2]*b[2];
  const cross = (a, b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
  const norm = (a) => { const l = Math.hypot(a[0],a[1],a[2]) || 1; return [a[0]/l, a[1]/l, a[2]/l]; };
  const mid = (a, b) => [(a[0]+b[0])/2, (a[1]+b[1])/2, (a[2]+b[2])/2];

  const LIGHT = norm([-0.42, 0.86, 0.52]);

  /* ----------------------- 面片构造 ----------------------- */
  // face: { v:[[x,y,z]...], c:[r,g,b], a:alpha, layer:'shell'|'part', glow:bool }
  function quad(v, c, layer, alpha) {
    return { v, c, layer: layer || 'part', a: alpha == null ? 1 : alpha };
  }
  function box(cx, cy, cz, sx, sy, sz, c, layer) {
    const x0 = cx - sx/2, x1 = cx + sx/2;
    const y0 = cy - sy/2, y1 = cy + sy/2;
    const z0 = cz - sz/2, z1 = cz + sz/2;
    const p = [
      [x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0],
      [x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]
    ];
    return [
      quad([p[4],p[5],p[6],p[7]], c, layer),
      quad([p[1],p[0],p[3],p[2]], c, layer),
      quad([p[5],p[1],p[2],p[6]], c, layer),
      quad([p[0],p[4],p[7],p[3]], c, layer),
      quad([p[3],p[7],p[6],p[2]], c, layer),
      quad([p[0],p[1],p[5],p[4]], c, layer)
    ];
  }
  function cylinderX(cx, cy, cz, r, w, c, layer, seg) {
    seg = seg || 18;
    const out = [];
    const h = w/2;
    for (let i = 0; i < seg; i++) {
      const a0 = i/seg*Math.PI*2, a1 = (i+1)/seg*Math.PI*2;
      const y0 = cy + Math.sin(a0)*r, z0 = cz + Math.cos(a0)*r;
      const y1 = cy + Math.sin(a1)*r, z1 = cz + Math.cos(a1)*r;
      out.push(quad([[cx-h,y0,z0],[cx+h,y0,z0],[cx+h,y1,z1],[cx-h,y1,z1]], c, layer));
      out.push(quad([[cx-h,cy+Math.sin(a0)*r,cz+Math.cos(a0)*r],[cx-h,cy+Math.sin(a1)*r,cz+Math.cos(a1)*r],[cx+h,cy+Math.sin(a1)*r,cz+Math.cos(a1)*r],[cx+h,cy+Math.sin(a0)*r,cz+Math.cos(a0)*r]], c, layer));
    }
    // 两端盖
    for (let i = 0; i < seg; i++) {
      const a0 = i/seg*Math.PI*2, a1 = (i+1)/seg*Math.PI*2;
      const y0 = cy + Math.sin(a0)*r, z0 = cz + Math.cos(a0)*r;
      const y1 = cy + Math.sin(a1)*r, z1 = cz + Math.cos(a1)*r;
      out.push(quad([[cx-h,y0,z0],[cx-h,y1,z1],[cx-h,cy,cz]], c, layer));
      out.push(quad([[cx+h,y0,z0],[cx+h,cy,cz],[cx+h,y1,z1]], c, layer));
    }
    return out;
  }
  function cylinderBetween(a, b, r, c, layer, seg) {
    seg = seg || 12;
    const axis = norm(sub(b, a));
    let up = Math.abs(axis[1]) > 0.9 ? [1,0,0] : [0,1,0];
    const u = norm(cross(axis, up));
    const w = cross(axis, u);
    const out = [];
    for (let i = 0; i < seg; i++) {
      const t0 = i/seg*Math.PI*2, t1 = (i+1)/seg*Math.PI*2;
      const p0 = add(a, add(mul(u, Math.cos(t0)*r), mul(w, Math.sin(t0)*r)));
      const p1 = add(a, add(mul(u, Math.cos(t1)*r), mul(w, Math.sin(t1)*r)));
      const q0 = add(b, add(mul(u, Math.cos(t0)*r), mul(w, Math.sin(t0)*r)));
      const q1 = add(b, add(mul(u, Math.cos(t1)*r), mul(w, Math.sin(t1)*r)));
      out.push(quad([p0,q0,q1,p1], c, layer));
    }
    return out;
  }
  function octahedron(p, r, c, layer) {
    const t = r*0.62;
    const top=[p[0],p[1]+r,p[2]], bot=[p[0],p[1]-r,p[2]];
    const eq=[[p[0]+t,p[1],p[2]],[p[0],p[1],p[2]+t],[p[0]-t,p[1],p[2]],[p[0],p[1],p[2]-t]];
    const out=[];
    for(let i=0;i<4;i++){
      out.push(quad([top,eq[i],eq[(i+1)%4]],c,layer));
      out.push(quad([bot,eq[(i+1)%4],eq[i]],c,layer));
    }
    return out;
  }
  function discX(cx, cy, cz, r, c, layer, seg) {
    seg = seg || 18;
    const out = [];
    for (let i = 0; i < seg; i++) {
      const a0 = i/seg*Math.PI*2, a1 = (i+1)/seg*Math.PI*2;
      out.push(quad([
        [cx, cy, cz],
        [cx, cy+Math.sin(a0)*r, cz+Math.cos(a0)*r],
        [cx, cy+Math.sin(a1)*r, cz+Math.cos(a1)*r]
      ], c, layer));
    }
    return out;
  }

  /* ----------------------- 车体放样 ----------------------- */
  // 每站点: [z, yBottom, yBelt, yWindowTop, yRoof, hwBottom, hwMax, hwWindow, hwRoof]
  const STATIONS = [
    [ 2.00, 0.46, 0.70, 0.78, 0.84, 0.66, 0.820, 0.72, 0.52],
    [ 1.72, 0.36, 0.70, 0.80, 0.87, 0.78, 0.875, 0.76, 0.60],
    [ 1.40, 0.46, 0.71, 0.82, 0.90, 0.84, 0.880, 0.78, 0.64],
    [ 1.05, 0.46, 0.72, 0.83, 0.91, 0.84, 0.880, 0.78, 0.66],
    [ 0.78, 0.30, 0.73, 0.84, 0.93, 0.84, 0.880, 0.79, 0.68],
    [ 0.30, 0.26, 0.74, 0.86, 0.97, 0.84, 0.880, 0.80, 0.70],
    [ 0.02, 0.26, 0.98, 1.34, 1.44, 0.84, 0.880, 0.80, 0.70],
    [-0.70, 0.26, 0.98, 1.36, 1.47, 0.84, 0.880, 0.81, 0.72],
    [-1.28, 0.26, 0.98, 1.34, 1.44, 0.83, 0.880, 0.80, 0.70],
    [-1.45, 0.44, 0.96, 1.28, 1.38, 0.82, 0.880, 0.79, 0.68],
    [-1.70, 0.44, 0.92, 1.00, 1.04, 0.80, 0.870, 0.78, 0.66],
    [-1.92, 0.42, 0.82, 0.88, 0.95, 0.72, 0.800, 0.72, 0.58]
  ];
  const BODY  = [216, 221, 228];
  const GLASS = [ 30,  45,  58];
  const UNDER = [ 46,  50,  56];

  // 每个"带"（相邻两站点之间）的材质：0 底 1 下侧 2 侧窗 3 立柱倒角 4 顶面
  const BANDS = [
    { m:[0,1,1,1,1] }, { m:[0,1,1,1,1] }, { m:[0,1,1,1,1] }, { m:[0,1,1,1,1] },
    { m:[0,1,1,1,1] },
    { m:[0,1,1,1,2] },
    { m:[0,1,2,1,1] },
    { m:[0,1,2,1,1] },
    { m:[0,1,1,1,1] },
    { m:[0,1,1,1,2] },
    { m:[0,1,1,1,1] }
  ];

  function stationProfile(s) {
    const [z, yB, yBelt, yWin, yRoof, hwB, hwM, hwW, hwR] = s;
    return [
      [0, yB, z],
      [hwB, yB, z],
      [hwM, yBelt, z],
      [hwW, yWin, z],
      [hwR, yRoof, z],
      [0, yRoof, z],
      [-hwR, yRoof, z],
      [-hwW, yWin, z],
      [-hwM, yBelt, z],
      [-hwB, yB, z]
    ];
  }

  function buildShell() {
    const faces = [];
    const profs = STATIONS.map(stationProfile);
    const MAT = { 1: BODY, 2: GLASS, 0: UNDER };
    const SEG2MAT = [0,1,2,3,4,4,3,2,1,0];
    for (let i = 0; i < STATIONS.length - 1; i++) {
      const a = profs[i], b = profs[i+1];
      const spec = BANDS[i] || { m:[0,1,1,1,1] };
      for (let s = 0; s < 10; s++) {
        const mat = spec.m[SEG2MAT[s]];
        const col = MAT[mat];
        faces.push(quad([a[s], b[s], b[(s+1)%10], a[(s+1)%10]], col, 'shell', mat === 2 ? 0.82 : 1));
      }
    }
    const front = profs[0], rear = profs[profs.length-1];
    faces.push(quad(front, BODY, 'shell'));
    faces.push(quad(rear.slice().reverse(), BODY, 'shell'));
    return faces;
  }

  /* ----------------------- 车身附件 ----------------------- */
  const DARK  = [40, 43, 48];
  const TIRE  = [26, 28, 31];
  const RIM   = [178, 184, 191];
  const ENGINE= [ 92,  98, 106];
  const COVER = [128, 134, 142];
  const SEATC = [ 58,  62,  70];
  const DASH  = [ 66,  70,  78];
  const GLASSY= [186, 208, 224];
  const RED   = [196,  58,  52];
  const CHROME= [205, 210, 216];

  function buildParts() {
    const f = [];
    // 轮胎与轮辋
    const wheels = [[0.80, 1.22], [-0.80, 1.22], [0.80, -1.24], [-0.80, -1.24]];
    wheels.forEach(function (w) {
      f.push.apply(f, cylinderX(w[0], 0.325, w[1], 0.325, 0.22, TIRE, 'part', 22));
      f.push.apply(f, cylinderX(w[0] + (w[0] > 0 ? 0.006 : -0.006), 0.325, w[1], 0.195, 0.225, RIM, 'part', 16));
      f.push.apply(f, cylinderX(w[0] + (w[0] > 0 ? 0.012 : -0.012), 0.325, w[1], 0.075, 0.23, [120,126,134], 'part', 12));
    });
    // 发动机 / 气门室盖 / 机油盖
    f.push.apply(f, box(0, 0.58, 1.26, 0.66, 0.36, 0.62, ENGINE, 'part'));
    f.push.apply(f, box(0, 0.79, 1.24, 0.44, 0.10, 0.46, COVER, 'part'));
    f.push.apply(f, box(-0.34, 0.70, 1.02, 0.22, 0.22, 0.20, [70,74,80], 'part')); f.push.apply(f, box(0.42, 0.79, 1.08, 0.12, 0.08, 0.12, [96,100,106], 'part'));
    f.push.apply(f, box(0, 0.62, 1.86, 0.92, 0.34, 0.10, [64,68,74], 'part'));
    // 排气系统
    f.push.apply(f, cylinderBetween([0.24,0.34,1.55], [0.40,0.30,-1.60], 0.045, [78,80,84], 'part'));
    f.push.apply(f, cylinderBetween([0.40,0.30,-1.60], [0.46,0.32,-1.98], 0.055, [96,98,102], 'part'));
    // 仪表台
    f.push.apply(f, box(0, 0.96, 0.56, 1.52, 0.22, 0.34, DASH, 'part'));
    // 方向盘（倾斜圆盘 + 轮辐）
    (function () {
      const cx = 0.34, cy = 1.03, cz = 0.36, tilt = 0.42, R = 0.17, seg = 20;
      const rim = [];
      for (let i = 0; i < seg; i++) {
        const a0 = i/seg*Math.PI*2, a1 = (i+1)/seg*Math.PI*2;
        const p0 = [cx + Math.cos(a0)*R, cy + Math.sin(a0)*R*Math.cos(tilt), cz - Math.sin(a0)*R*Math.sin(tilt) - 0.02];
        const p1 = [cx + Math.cos(a1)*R, cy + Math.sin(a1)*R*Math.cos(tilt), cz - Math.sin(a1)*R*Math.sin(tilt) - 0.02];
        const q0 = [cx + Math.cos(a0)*R, cy + Math.sin(a0)*R*Math.cos(tilt) + 0.03, cz - Math.sin(a0)*R*Math.sin(tilt) + 0.02];
        const q1 = [cx + Math.cos(a1)*R, cy + Math.sin(a1)*R*Math.cos(tilt) + 0.03, cz - Math.sin(a1)*R*Math.sin(tilt) + 0.02];
        rim.push(quad([p0,p1,q1,q0], [58,60,66], 'part'));
      }
      f.push.apply(f, rim);
      f.push.apply(f, box(cx, cy, cz, 0.16, 0.07, 0.05, [58,60,66], 'part'));
    })();
    // 挡把
    f.push.apply(f, cylinderBetween([0.28,0.88,0.10],[0.28,1.02,0.06], 0.022, [70,72,78], 'part'));
    f.push.apply(f, octahedron([0.28,1.05,0.05], 0.055, [46,48,54], 'part'));
    // 座椅
    [[0.38,-0.16],[-0.38,-0.16]].forEach(function (s) {
      f.push.apply(f, box(s[0], 0.60, s[1], 0.50, 0.13, 0.52, SEATC, 'part'));
      f.push.apply(f, box(s[0], 0.95, s[1]-0.26, 0.50, 0.60, 0.13, SEATC, 'part'));
    });
    f.push.apply(f, box(0, 0.58, -1.06, 1.34, 0.13, 0.50, SEATC, 'part'));
    f.push.apply(f, box(0, 0.94, -1.32, 1.34, 0.56, 0.13, SEATC, 'part'));
    // 头枕
    f.push.apply(f, box(0.38, 1.28, -0.42, 0.26, 0.16, 0.12, SEATC, 'part'));
    f.push.apply(f, box(-0.38, 1.28, -0.42, 0.26, 0.16, 0.12, SEATC, 'part'));
    // 车灯
    f.push.apply(f, box(0.60, 0.72, 1.90, 0.34, 0.15, 0.12, GLASSY, 'part'));
    f.push.apply(f, box(-0.60, 0.72, 1.90, 0.34, 0.15, 0.12, GLASSY, 'part'));
    f.push.apply(f, box(0.66, 0.80, -1.90, 0.26, 0.17, 0.09, RED, 'part'));
    f.push.apply(f, box(-0.66, 0.80, -1.90, 0.26, 0.17, 0.09, RED, 'part'));
    // 后视镜
    f.push.apply(f, box(0.94, 1.03, 0.52, 0.14, 0.10, 0.08, DARK, 'part'));
    f.push.apply(f, box(-0.94, 1.03, 0.52, 0.14, 0.10, 0.08, DARK, 'part'));
    // 门槛防擦条
    f.push.apply(f, box(0.86, 0.32, -0.30, 0.06, 0.08, 1.60, [60,64,70], 'part'));
    f.push.apply(f, box(-0.86, 0.32, -0.30, 0.06, 0.08, 1.60, [60,64,70], 'part'));
    return f;
  }

  /* ----------------------- 地面与网格 ----------------------- */
  function buildGround() {
    const g = [];
    g.push(quad([[-9,0,-9],[9,0,-9],[9,0,9],[-9,0,9]], [232,234,238], 'ground'));
    const line = [214,217,223];
    for (let i = -8; i <= 8; i++) {
      const w = 0.012;
      g.push(quad([[i-w,0.004,-8],[i+w,0.004,-8],[i+w,0.004,8],[i-w,0.004,8]], line, 'ground'));
      g.push(quad([[-8,0.004,i-w],[8,0.004,i-w],[8,0.004,i+w],[-8,0.004,i+w]], line, 'ground'));
    }
    return g;
  }

  /* ----------------------- 文档看板 ----------------------- */
  function boardCanvas(type) {
    const W = 520, H = 660;
    const cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    const g = cv.getContext('2d');
    const grad = g.createLinearGradient(0,0,0,H);
    grad.addColorStop(0,'#ffffff'); grad.addColorStop(1,'#f2f4f8');
    g.fillStyle = grad; g.fillRect(0,0,W,H);
    g.strokeStyle = '#d8dde6'; g.lineWidth = 2; g.strokeRect(10,10,W-20,H-20);
    g.fillStyle = '#1f2733'; g.font = 'bold 26px "PingFang SC","Microsoft YaHei",sans-serif';
    const titles = { owners:'机动车登记证书（大本）', miles:'云端公里数查询', claims:'出险记录 · 九宫格' };
    g.fillText(titles[type] || '记录', 34, 56);
    g.strokeStyle = '#c9d0da'; g.beginPath(); g.moveTo(34,72); g.lineTo(W-34,72); g.stroke();

    if (type === 'owners') {
      const rows = [
        ['号牌号码', '赣A·H0201'], ['车辆类型', '小型轿车'], ['品牌型号', '大众 POLO'],
        ['初次登记', '2014-02'], ['历次转移登记', '3 次'],
        ['最近一次转移', '2023-08 · 南昌'], ['登记状态', '正常 · 待转出']
      ];
      let y = 118;
      rows.forEach(function (r, i) {
        g.fillStyle = i === 4 ? '#c0392b' : '#6a7482';
        g.font = '20px "PingFang SC","Microsoft YaHei",sans-serif';
        g.fillText(r[0], 36, y);
        g.fillStyle = i === 4 ? '#c0392b' : '#1f2733';
        g.font = (i===4?'bold ':'') + '21px "PingFang SC","Microsoft YaHei",sans-serif';
        g.fillText(r[1], 190, y);
        y += 46;
      });
      g.strokeStyle = '#e3e7ee'; g.lineWidth = 1.5;
      for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(36, 148+i*46); g.lineTo(W-36, 148+i*46); g.stroke(); }
      g.fillStyle = '#f0b429'; g.font = 'bold 22px "PingFang SC",sans-serif';
      g.fillText('★ 3 手 = 这个价位的正常范围', 36, 470);
      g.fillStyle = '#5c6675'; g.font = '19px "PingFang SC",sans-serif';
      const notes = ['二手车过户次数不宜过多，但 2~5 手都属正常。',
        '“练手车主”反而把易损件换新了，车况可能更好。',
        '一手车 ≠ 好车：一手车主不爱惜也没用。'];
      notes.forEach(function (t, i) { g.fillText('· ' + t, 36, 520 + i*34); });
    }

    if (type === 'miles') {
      const data = [
        ['2019-05', '32,400 km', false], ['2021-03', '78,200 km', false],
        ['2023-08', '106,500 km', false], ['2025-01', '118,900 km', false]
      ];
      g.fillStyle = '#6a7482'; g.font = '19px "PingFang SC",sans-serif';
      g.fillText('行驶证已上传 · 关联到 4 个历史节点', 36, 104);
      let y = 150;
      g.strokeStyle = '#c9d0da'; g.lineWidth = 3;
      g.beginPath(); g.moveTo(70, 140); g.lineTo(70, 470); g.stroke();
      data.forEach(function (d) {
        g.fillStyle = '#2f9e6f'; g.beginPath(); g.arc(70, y, 11, 0, Math.PI*2); g.fill();
        g.fillStyle = '#1f2733'; g.font = 'bold 22px "PingFang SC",sans-serif';
        g.fillText(d[1], 104, y+8);
        g.fillStyle = '#6a7482'; g.font = '19px "PingFang SC",sans-serif';
        g.fillText(d[0], 300, y+8);
        y += 82;
      });
      g.fillStyle = '#e8f6ef'; g.fillRect(36, 500, W-72, 56);
      g.fillStyle = '#2f9e6f'; g.font = 'bold 21px "PingFang SC",sans-serif';
      g.fillText('✓ 各节点里程连续，未提示异常', 56, 536);
      g.fillStyle = '#5c6675'; g.font = '19px "PingFang SC",sans-serif';
      g.fillText('若某节点里程明显跳变 → 系统提示「公里数异常」', 36, 592);
      g.fillText('查不到云端？改用「内饰磨损法」判断里程', 36, 622);
    }

    if (type === 'claims') {
      const cells = [
        ['结构性损伤记录', 0], ['安全气囊记录', 0], ['火烧记录', 0],
        ['涉水记录', 0], ['盗抢记录', 0], ['营运记录', 0],
        ['大额车损记录', 1], ['风险警示记录', 0], ['召回记录', 0]
      ];
      g.fillStyle = '#6a7482'; g.font = '19px "PingFang SC",sans-serif';
      g.fillText('共 9 类记录 · 黄灯 = 理赔额已超车价 10%', 36, 104);
      const cw = 140, ch = 132, x0 = 40, y0 = 130;
      cells.forEach(function (c, i) {
        const cx = x0 + (i%3)*cw, cy = y0 + Math.floor(i/3)*ch;
        g.fillStyle = c[1] ? '#fdf3d8' : '#eef6f1';
        g.strokeStyle = c[1] ? '#f0b429' : '#cfe4d8';
        g.lineWidth = c[1] ? 3 : 2;
        g.beginPath(); g.roundRect(cx, cy, cw-14, ch-16, 12); g.fill(); g.stroke();
        g.fillStyle = c[1] ? '#c9891a' : '#5c6675';
        g.beginPath(); g.arc(cx+30, cy+34, 15, 0, Math.PI*2); g.fill();
        g.fillStyle = '#fff'; g.font = 'bold 17px sans-serif';
        g.textAlign='center'; g.fillText(c[1]?'!':'✓', cx+30, cy+40); g.textAlign='left';
        g.fillStyle = c[1] ? '#a6700f' : '#3c4a56';
        g.font = '18px "PingFang SC",sans-serif';
        g.fillText(c[0], cx+52, cy+40);
        g.fillStyle = c[1] ? '#c9891a' : '#9aa5b1';
        g.font = '15px "PingFang SC",sans-serif';
        g.fillText(c[1] ? '亮黄灯' : '无记录', cx+16, cy+82);
      });
      g.fillStyle = '#5c6675'; g.font = '19px "PingFang SC",sans-serif';
      g.fillText('· 结构/气囊/发动机/涉水/火烧 → 重大事故实锤', 40, 570);
      g.fillText('· 全绿 + 自检无问题 = 大概率干净', 40, 602);
      g.fillText('· 4S 扩损可能虚高：本地车以实车为准', 40, 634);
    }
    return cv;
  }

  /* ----------------------- 渲染器 ----------------------- */
  function create(canvas) {
    const ctx = canvas.getContext('2d');
    const shellFaces = buildShell();
    const partFaces  = buildParts();
    const groundFaces = buildGround();

    const state = {
      yaw: 0.85, pitch: 0.30, dist: 6.4,
      target: [0, 0.85, 0],
      tYaw: 0.85, tPitch: 0.30, tDist: 6.4, tTarget: [0,0.85,0],
      xray: false, markers: [], board: null, t: 0, running: true
    };

    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    function resize() {
      const r = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(r.width * dpr));
      canvas.height = Math.max(1, Math.round(r.height * dpr));
    }
    resize();
    window.addEventListener('resize', resize);

    /* --- 相机 --- */
    function camBasis() {
      const cp = Math.cos(state.pitch), sp = Math.sin(state.pitch);
      const eye = [
        state.target[0] + state.dist * Math.sin(state.yaw) * cp,
        state.target[1] + state.dist * sp,
        state.target[2] + state.dist * Math.cos(state.yaw) * cp
      ];
      const f = norm(sub(state.target, eye));
      let r = cross(f, [0,1,0]);
      if (Math.hypot(r[0],r[1],r[2]) < 1e-6) r = [1,0,0];
      r = norm(r);
      const u = cross(r, f);
      return { eye, f, r, u };
    }
    function project(p, cam, W, H) {
      const v = sub(p, cam.eye);
      const z = dot(v, cam.f);
      const x = dot(v, cam.r);
      const y = dot(v, cam.u);
      const focal = (H/2) / Math.tan(0.42);
      const cx0 = W/2 + (state.board ? -78 : 0);
      if (z <= 0.05) return null;
      return { x: cx0 + focal*x/z, y: H/2 - focal*y/z, z: z, s: focal/z };
    }
    function faceNormal(f) {
      const n = [0,0,0];
      for (let i = 0; i < f.v.length; i++) {
        const a = f.v[i], b = f.v[(i+1)%f.v.length];
        n[0] += (a[1]-b[1])*(a[2]+b[2]);
        n[1] += (a[2]-b[2])*(a[0]+b[0]);
        n[2] += (a[0]-b[0])*(a[1]+b[1]);
      }
      return norm(n);
    }
    function shade(f) {
      const n = faceNormal(f);
      const d = dot(n, LIGHT);
      const fill = Math.max(0, dot(n, [-LIGHT[0], 0.2, -LIGHT[2]])) * 0.16;
      let k = 0.34 + 0.66 * Math.max(0, d) + fill;
      k = Math.max(0.16, Math.min(1.25, k));
      return [
        Math.min(255, f.c[0]*k),
        Math.min(255, f.c[1]*k),
        Math.min(255, f.c[2]*k)
      ];
    }
    function drawFace(f, cam, W, H) {
      const pts = [];
      let depth = 0;
      for (let i = 0; i < f.v.length; i++) {
        const p = project(f.v[i], cam, W, H);
        if (!p) return;
        pts.push(p); depth += p.z;
      }
      depth /= f.v.length;
      const col = shade(f);
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
      ctx.closePath();
      ctx.globalAlpha = f.a;
      ctx.fillStyle = 'rgb(' + (col[0]|0) + ',' + (col[1]|0) + ',' + (col[2]|0) + ')';
      ctx.fill();
      if (f.a > 0.85) {
        ctx.globalAlpha = 0.28;
        ctx.strokeStyle = 'rgba(60,70,85,0.6)';
        ctx.lineWidth = 0.8;
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }

    /* --- 标记 --- */
    const HOT = [255, 107, 53];
    function drawMarker(m, cam, W, H, idx) {
      const p = m.p;
      const c = project(p, cam, W, H);
      if (!c) return null;
      const pulse = 0.5 + 0.5 * Math.sin(state.t * 3 + idx);
      // 地面光环
      const ring = [];
      for (let i = 0; i <= 26; i++) {
        const a = i/26 * Math.PI*2;
        const q = project([p[0] + Math.cos(a)*0.26, 0.006, p[2] + Math.sin(a)*0.26], cam, W, H);
        if (q) ring.push(q); else { ring.length = 0; break; }
      }
      if (ring.length > 2) {
        ctx.beginPath();
        ctx.moveTo(ring[0].x, ring[0].y);
        for (let i = 1; i < ring.length; i++) ctx.lineTo(ring[i].x, ring[i].y);
        ctx.closePath();
        ctx.strokeStyle = 'rgba(255,107,53,' + (0.45 + 0.4*pulse) + ')';
        ctx.lineWidth = 2.2;
        ctx.stroke();
        ctx.fillStyle = 'rgba(255,107,53,0.12)';
        ctx.fill();
      }
      // 竖线
      const g0 = project([p[0], 0.006, p[2]], cam, W, H);
      if (g0) {
        ctx.beginPath();
        ctx.moveTo(g0.x, g0.y); ctx.lineTo(c.x, c.y);
        ctx.strokeStyle = 'rgba(255,107,53,0.5)';
        ctx.lineWidth = 1.4; ctx.setLineDash([4,4]); ctx.stroke(); ctx.setLineDash([]);
      }
      // 菱形标记
      const r = 0.075;
      const dia = [
        [p[0], p[1]+r, p[2]], [p[0]+r*0.62, p[1], p[2]], [p[0], p[1]-r, p[2]],
        [p[0]-r*0.62, p[1], p[2]], [p[0], p[1], p[2]+r*0.62], [p[0], p[1], p[2]-r*0.62]
      ];
      const tri = [[0,1,4],[1,2,4],[2,3,4],[3,0,4],[1,0,5],[2,1,5],[3,2,5],[0,3,5]];
      tri.forEach(function (t) {
        const pts = t.map(function (i) { return project(dia[i], cam, W, H); });
        if (pts.some(function (q) { return !q; })) return;
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        ctx.lineTo(pts[1].x, pts[1].y);
        ctx.lineTo(pts[2].x, pts[2].y);
        ctx.closePath();
        const k = 0.75 + 0.35*pulse;
        ctx.fillStyle = 'rgb(' + ((HOT[0]*k)|0) + ',' + ((HOT[1]*k)|0) + ',' + ((HOT[2]*k)|0) + ')';
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 0.9; ctx.stroke();
      });
      return c;
    }

    function drawLabels(positions) {
      const items = [];
      state.markers.forEach(function (m, i) {
        const o = positions[i];
        if (!o) return;
        items.push({ m: m, x: o.x, y: o.y, lines: m.tip ? [m.label, m.tip] : [m.label] });
      });
      items.sort(function (a, b) { return a.y - b.y; });
      ctx.font = '600 13px "PingFang SC","Microsoft YaHei",sans-serif';
      items.forEach(function (it) {
        let w = 0;
        it.lines.forEach(function (s, k) {
          ctx.font = (k === 0 ? '600 13px' : '11.5px') + ' "PingFang SC","Microsoft YaHei",sans-serif';
          w = Math.max(w, ctx.measureText(s).width);
        });
        it.w = w + 20;
        it.h = it.lines.length * 17 + 10;
        // 左右择优：右侧放不下就翻到左边
        it.right = (it.x + 18 + it.w) < (ctx.canvas.width / dpr - 8);
        it.lx = it.right ? it.x + 18 : it.x - 18 - it.w;
        it.ly = it.y - it.h - 12;
      });
      // 简单防重叠：自上而下依次下移
      const placed = [];
      items.forEach(function (it) {
        let guard = 0;
        while (guard++ < 60) {
          const hit = placed.some(function (b) {
            return !(it.lx + it.w < b.x || it.lx > b.x + b.w || it.ly + it.h < b.y || it.ly > b.y + b.h);
          });
          if (!hit) break;
          it.ly -= (it.h + 5);
          if (it.ly < 4) { it.ly = 4; break; }
        }
        placed.push({ x: it.lx, y: it.ly, w: it.w, h: it.h });
        it.anchorX = it.right ? it.lx : it.lx + it.w;
      });
      items.forEach(function (it) {
        // 引线
        ctx.beginPath();
        ctx.moveTo(it.x, it.y);
        ctx.lineTo(it.anchorX, it.ly + it.h / 2);
        ctx.strokeStyle = 'rgba(255,107,53,0.8)';
        ctx.lineWidth = 1.2;
        ctx.stroke();
        // 底板
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(it.lx, it.ly, it.w, it.h, 6);
        else ctx.rect(it.lx, it.ly, it.w, it.h);
        ctx.fillStyle = 'rgba(20,25,34,0.92)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,107,53,0.9)';
        ctx.lineWidth = 1.1;
        ctx.stroke();
        ctx.fillStyle = '#ff6b35';
        ctx.fillRect(it.right ? it.lx : it.lx + it.w - 3, it.ly + 4, 3, it.h - 8);
        // 文字
        ctx.textAlign = 'left'; ctx.textBaseline = 'top';
        ctx.fillStyle = '#ffffff';
        ctx.font = '600 13px "PingFang SC","Microsoft YaHei",sans-serif';
        ctx.fillText(it.lines[0], it.lx + 10, it.ly + 5);
        if (it.lines[1]) {
          ctx.fillStyle = 'rgba(198,207,220,0.92)';
          ctx.font = '11.5px "PingFang SC","Microsoft YaHei",sans-serif';
          ctx.fillText(it.lines[1], it.lx + 10, it.ly + 21);
        }
      });
    }

    /* --- 主循环 --- */
    function frame() {
      if (!state.running) return;
      const W = canvas.width, H = canvas.height;
      ctx.setTransform(dpr,0,0,dpr,0,0);
      const w = W/dpr, h = H/dpr;
      ctx.clearRect(0,0,w,h);
      // 背景
      const bg = ctx.createRadialGradient(w*0.5, h*0.42, 40, w*0.5, h*0.5, Math.max(w,h)*0.75);
      bg.addColorStop(0, '#ffffff'); bg.addColorStop(1, '#e6eaf1');
      ctx.fillStyle = bg; ctx.fillRect(0,0,w,h);

      // 相机缓动
      state.yaw += (state.tYaw - state.yaw) * 0.16;
      state.pitch += (state.tPitch - state.pitch) * 0.16;
      state.dist += (state.tDist - state.dist) * 0.16;
      for (let i = 0; i < 3; i++) state.target[i] += (state.tTarget[i] - state.target[i]) * 0.16;

      const cam = camBasis();

      // 地面
      ctx.globalAlpha = 1;
      groundFaces.forEach(function (f) { drawFace(f, cam, w, h); });

      // 阴影（椭圆）
      const sh = [];
      for (let i = 0; i <= 24; i++) {
        const a = i/24*Math.PI*2;
        const q = project([Math.cos(a)*1.05, 0.008, Math.sin(a)*2.15], cam, w, h);
        if (q) sh.push(q); else { sh.length = 0; break; }
      }
      if (sh.length > 2) {
        ctx.beginPath();
        ctx.moveTo(sh[0].x, sh[0].y);
        for (let i = 1; i < sh.length; i++) ctx.lineTo(sh[i].x, sh[i].y);
        ctx.closePath();
        ctx.fillStyle = 'rgba(80,92,110,0.16)'; ctx.fill();
      }

      // 车体
      const all = shellFaces.concat(partFaces).map(function (f) {
        let depth = 0, ok = true;
        for (let i = 0; i < f.v.length; i++) {
          const p = project(f.v[i], cam, w, h);
          if (!p) { ok = false; break; }
          depth += p.z;
        }
        return { f: f, d: ok ? depth/f.v.length : Infinity };
      });
      if (state.xray) {
        all.filter(function (o) { return o.f.layer === 'shell'; })
           .sort(function (a,b) { return b.d - a.d; })
           .forEach(function (o) {
             const ff = Object.assign({}, o.f, { a: 0.14 });
             drawFace(ff, cam, w, h);
           });
        all.filter(function (o) { return o.f.layer !== 'shell'; })
           .sort(function (a,b) { return b.d - a.d; })
           .forEach(function (o) { drawFace(o.f, cam, w, h); });
      } else {
        all.sort(function (a,b) { return b.d - a.d; })
           .forEach(function (o) { drawFace(o.f, cam, w, h); });
      }

      // 标记
      const pos = [];
      state.markers.forEach(function (m, i) {
        const p = drawMarker(m, cam, w, h, i);
        pos.push(p);
      });
      const valid = [];
      state.markers.forEach(function (m, i) { if (pos[i]) valid.push(pos[i]); });
      if (valid.length) {
        drawLabels(pos);
      }

      // 文档看板
      if (state.board) {
        const cv = boardCanvas(state.board.type);
        const bw = 214, bh = bw * (cv.height/cv.width);
        const bx = w - bw - 12, by = Math.max(14, (h - bh)/2);
        ctx.save();
        ctx.shadowColor = 'rgba(20,26,36,0.28)'; ctx.shadowBlur = 22; ctx.shadowOffsetY = 8;
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(bx, by, bw, bh, 10); else ctx.rect(bx, by, bw, bh);
        ctx.fillStyle = '#fff'; ctx.fill();
        ctx.restore();
        ctx.drawImage(cv, bx, by, bw, bh);
      }

      state.t += 0.016;
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);

    /* --- 交互 --- */
    let drag = null;
    canvas.addEventListener('pointerdown', function (e) {
      drag = { x: e.clientX, y: e.clientY, yaw: state.tYaw, pitch: state.tPitch };
      canvas.setPointerCapture(e.pointerId);
      canvas.style.cursor = 'grabbing';
    });
    canvas.addEventListener('pointermove', function (e) {
      if (!drag) return;
      state.tYaw = drag.yaw - (e.clientX - drag.x) * 0.008;
      state.tPitch = Math.max(-0.25, Math.min(1.35, drag.pitch + (e.clientY - drag.y) * 0.006));
    });
    canvas.addEventListener('pointerup', function (e) {
      drag = null;
      try { canvas.releasePointerCapture(e.pointerId); } catch (err) {}
      canvas.style.cursor = 'grab';
    });
    canvas.addEventListener('wheel', function (e) {
      e.preventDefault();
      state.tDist = Math.max(2.0, Math.min(12, state.tDist * (1 + Math.sign(e.deltaY) * 0.09)));
    }, { passive: false });
    canvas.style.cursor = 'grab';

    /* --- 对外 API --- */
    return {
      setStep: function (step) {
        const v = step.view || { yaw: 0.85, pitch: 0.30, dist: 6.4, target: [0,0.85,0] };
        state.tYaw = v.yaw; state.tPitch = v.pitch; state.tDist = v.dist;
        state.tTarget = v.target || [0,0.85,0];
        state.xray = !!step.xray;
        state.markers = step.markers || [];
        state.board = step.board || null;
      },
      setXray: function (on) { state.xray = !!on; },
      isXray: function () { return state.xray; },
      setView: function (yaw, pitch, dist, target) {
        state.tYaw = yaw; state.tPitch = pitch; state.tDist = dist;
        if (target) state.tTarget = target;
      },
      getState: function () { return { yaw: state.tYaw, pitch: state.tPitch, dist: state.tDist }; },
      destroy: function () { state.running = false; window.removeEventListener('resize', resize); }
    };
  }

  return { create: create };
})();
