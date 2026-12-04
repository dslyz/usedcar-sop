#!/usr/bin/env node
/* locate.js —— 上传候选帧 + 视觉模型定位检测位置 */
'use strict';
const { execFile } = require('child_process');
const fs = require('fs');
const path = require('path');

const { requireSrc } = require('./paths.js');
const PHOTOS = requireSrc('Data/photos');
const OUT = path.join(PHOTOS, 'locate_raw.json');
const URL_CACHE = path.join(PHOTOS, 'urls.json');

function sh(cmd, args) {
  return new Promise((res, rej) => {
    execFile(cmd, args, { maxBuffer: 1 << 26, timeout: 300000 }, (e, so, se) => {
      if (e) rej(new Error((se || '') + (so || '') || e.message));
      else res(so);
    });
  });
}

const STEPS = [
  { id:'prep', num:1, files:['raw_01_a.jpg','raw_01_b.jpg'],
    target:'画面中的白色大众POLO轿车整车', hint:'车在画面右侧，人物站在左边。' },
  { id:'rail', num:2, files:['raw_02_a.jpg','raw_02_b.jpg'],
    target:'机舱内的纵梁：机舱里从后方向前延伸的粗壮金属长条结构件（不是上方的细圆管平衡杆）',
    hint:'画面是打开机舱俯拍，发动机在中间。' },
  { id:'gauge', num:3, files:['raw_03_a.jpg','raw_03_b.jpg'],
    target:'漆膜仪握把上的凹槽，也就是手指握持的那个位置（仪器机身中下部的握持凹槽）',
    hint:'画面是一只手拿着白/浅色漆膜仪。' },
  { id:'a-pillar', num:4, files:['raw_04_a.jpg','raw_04_b.jpg'],
    target:'A柱：挡风玻璃与前车门之间那根斜向的立柱（从车顶斜下来到机盖缝）',
    hint:'画面是车侧上方，人用手举着漆膜仪贴着柱子。' },
  { id:'b-pillar', num:5, files:['raw_05_a.jpg','raw_05_b.jpg'],
    target:'B柱：打开主驾车门后，车门框后缘那根竖直立柱（门框里口）',
    hint:'画面是打开主驾车门、探头看门框。' },
  { id:'c-pillar', num:6, files:['raw_06_a.jpg','raw_06_b.jpg'],
    target:'C柱：后车门玻璃与后侧三角窗之间的那根立柱',
    hint:'画面是车后侧，人举着漆膜仪对着后侧玻璃区域。' },
  { id:'quarter', num:7, files:['raw_07_a.jpg','raw_07_b.jpg','alt/alt_07_300.jpg','alt/alt_07_336.jpg','alt/alt_07_390.jpg'],
    target:'后叶子板与C柱结合处的流水槽：车身边缘那道纵向凹槽/黑色胶条边（扒胶条）',
    hint:'这一步讲后叶子板被切割的痕迹，画面可能是车尾侧面、门框边缘或扒胶条。' },
  { id:'airbag-belt', num:8, files:['raw_08_a.jpg','raw_08_b.jpg','alt/alt_08_435.jpg','alt/alt_08_450.jpg','alt/alt_08_411.jpg','alt/alt_08_416.jpg','alt/alt_08_421.jpg','alt/alt_08_428.jpg','alt/alt_08_434.jpg'],
    target:'安全带带身上的生产日期标签（缝在安全带上带/下带的小标签或刻印文字）',
    hint:'这一步讲气囊弹过与安全带日期，画面可能是安全带实物特写、门框铭牌或铭牌标签。' },
  { id:'airbag-dash', num:9, files:['raw_09_a.jpg','raw_09_b.jpg','alt/alt_09_486.jpg','alt/alt_09_500.jpg','alt/alt_09_460.jpg','alt/alt_09_464.jpg','alt/alt_09_468.jpg','alt/alt_09_471.jpg','alt/alt_09_474.jpg','alt/alt_09_477.jpg'],
    target:'仪表台侧面/饰板边缘的固定螺丝（拆装痕迹）',
    hint:'这一步讲仪表台被拆过，画面可能是仪表台、方向盘或门板上的铭牌标签。' },
  { id:'flood', num:10, files:['raw_10_a.jpg','raw_10_b.jpg','alt/alt_10_790.jpg','alt/alt_10_806.jpg','alt/alt_10_822.jpg','alt/alt_10_760.jpg','alt/alt_10_770.jpg'],
    target:'内饰饰板缝隙里的泥沙/脏污（抠开饰板后露出的泥水痕迹）',
    hint:'这一步讲泡水检查，画面可能是内饰、出风口、座椅下方。' },
  { id:'bodypaint', num:11, files:['raw_11_a.jpg','raw_11_b.jpg','alt/alt_11_500.jpg','alt/alt_11_506.jpg','alt/alt_11_512.jpg'],
    target:'漆膜仪探头压在车身漆面上的那个接触点',
    hint:'画面是漆膜仪贴在车身上测读数。' },
  { id:'hood', num:12, files:['raw_12_a.jpg','raw_12_b.jpg','alt/alt_12_544.jpg','alt/alt_12_550.jpg','alt/alt_12_556.jpg'],
    target:'机盖（引擎盖）上的固定螺栓/螺丝（拧动痕迹、掉漆的地方）',
    hint:'画面是打开机盖后拍机盖本身，镜头对着机盖上的铰链螺栓或锁扣螺栓。' },
  { id:'fender', num:13, files:['raw_13_a.jpg','raw_13_b.jpg'],
    target:'前叶子板上的固定螺丝（手指所指的那颗螺丝）',
    hint:'画面是手指点在前翼子板边上的螺丝。' },
  { id:'headlight', num:14, files:['raw_14_a.jpg','raw_14_b.jpg','alt/alt_14_577.jpg','alt/alt_14_581.jpg'],
    target:'大灯玻璃上刻印的生产日期小字（浅色/激光刻的数字字符）',
    hint:'画面是机舱前方大灯总成。' },
  { id:'radframe', num:15, files:['raw_15_a.jpg','raw_15_b.jpg','alt/alt_15_595.jpg','alt/alt_15_606.jpg','alt/alt_15_585.jpg','alt/alt_15_592.jpg'],
    target:'水箱框架：机舱最前方那根带螺丝的横梁/框架（在冷凝水箱前方的金属横梁）',
    hint:'画面是机舱前方或讲解人指机舱。' },
  { id:'door', num:16, files:['raw_16_a.jpg','raw_16_b.jpg','alt/alt_16_628.jpg','alt/alt_16_640.jpg','alt/alt_16_652.jpg','alt/alt_16_624.jpg','alt/alt_16_634.jpg'],
    target:'车门合页上的螺丝（车门与车身连接处的那几颗螺丝）',
    hint:'画面是打开的车门、门框边缘或合页位置。' },
  { id:'trunk', num:17, files:['raw_17_a.jpg','raw_17_b.jpg','alt/alt_17_668.jpg','alt/alt_17_676.jpg'],
    target:'后备箱开口边缘/尾盖合页螺丝，以及尾盖与后围板之间的流水槽',
    hint:'画面是打开后备箱或尾盖边缘。' },
  { id:'warmup', num:18, files:['raw_18_a.jpg','raw_18_b.jpg','alt/alt_18_800.jpg','alt/alt_18_812.jpg','alt/alt_18_803.jpg','alt/alt_18_798.jpg','alt/alt_18_802.jpg','alt/alt_18_806.jpg','alt/alt_18_788.jpg','alt/alt_18_792.jpg','alt/alt_18_816.jpg','alt/alt_18_820.jpg','alt/alt_18_826.jpg'],
    target:'仪表盘：转速表、水温表、油表这些指针仪表',
    hint:'这一步是启动热车，画面可能是拧钥匙、发动机抖动或仪表盘亮起。' },
  { id:'oil-leak', num:19, files:['raw_19_a.jpg','raw_19_b.jpg','alt/alt_19_810.jpg','alt/alt_19_814.jpg'],
    target:'发动机舱整体：缸盖、气门室盖及其下方的机舱内壁（看有没有发黑的油污）',
    hint:'画面是打开机舱俯拍，这台车的机舱很干爽、只有一层灰。' },
  { id:'knock', num:20, files:['raw_20_a.jpg','raw_20_b.jpg','alt/alt_20_833.jpg'],
    target:'发动机本体（金属敲击声来自发动机内部，画面里请给出发动机缸体/缸盖的位置）',
    hint:'画面是机舱、发动机或人指底盘。' },
  { id:'burn-oil', num:21, files:['raw_21_a.jpg','raw_21_b.jpg','alt/alt_21_845.jpg','alt/alt_21_843.jpg','alt/alt_21_848.jpg','alt/alt_21_853.jpg','alt/alt_21_858.jpg','alt/alt_21_862.jpg','alt/alt_21_866.jpg','alt/alt_21_870.jpg','alt/alt_21_874.jpg'],
    target:'排气管出口（排烟的管口）',
    hint:'这一步看排气管冒什么颜色的烟，画面可能是车尾下方排气管。' },
  { id:'gearbox', num:22, files:['raw_22_a.jpg','raw_22_b.jpg','raw_23_a.jpg','raw_23_b.jpg'],
    target:'挡把（换挡杆/档杆球头）',
    hint:'画面是车内中控台。' },
  { id:'testdrive', num:23, files:['raw_23_a.jpg','raw_23_b.jpg','alt/alt_23_906.jpg','alt/alt_23_903.jpg','alt/alt_23_907.jpg','alt/alt_23_911.jpg'],
    target:'方向盘或行驶中的车辆/路面（试车状态）',
    hint:'这一步讲试车，画面可能是讲解人或车内视角。' },
  { id:'paint', num:24, files:['raw_24_a.jpg','raw_24_b.jpg','alt/alt_24_963.jpg','alt/alt_24_968.jpg','alt/alt_24_972.jpg','alt/alt_24_694.jpg','alt/alt_24_697.jpg','alt/alt_24_701.jpg','alt/alt_24_706.jpg','alt/alt_24_712.jpg'],
    target:'车身白色漆面或保险杠（车漆表面、可能带细小刮痕）',
    hint:'这一步讲漆面与外观小瑕疵，画面可能是讲解人或车身一角。' },
  { id:'tire', num:25, files:['raw_25_a.jpg','raw_25_b.jpg','alt/alt_25_985.jpg','alt/alt_25_995.jpg','alt/alt_25_1005.jpg','alt/alt_25_1015.jpg'],
    target:'轮胎侧壁上刻印的生产日期码（4位数字，周数+年份，例如 2625）',
    hint:'这一步讲轮胎日期码和胎齿，画面可能是轮胎特写或用手指抠胎壁。' },
  { id:'seat', num:26, files:['raw_26_a.jpg','raw_26_b.jpg','alt/alt_26_1027.jpg','alt/alt_26_1032.jpg','alt/alt_26_1036.jpg','alt/alt_26_1012.jpg','alt/alt_26_1017.jpg','alt/alt_26_1021.jpg'],
    target:'驾驶座座椅的皮面/布面（磨损、褶皱、开裂处）',
    hint:'这一步讲座椅磨损与皮质开裂。' },
  { id:'headliner', num:27, files:['raw_27_a.jpg','raw_27_b.jpg','alt/alt_27_1029.jpg','alt/alt_27_1032.jpg','alt/alt_27_1035.jpg','alt/alt_27_1040.jpg'],
    target:'车顶棚：车内顶部的织物顶棚（塌陷/下垂处）',
    hint:'这一步讲顶棚是否塌陷。' },
  { id:'insurance', num:28, files:['raw_28_a.jpg','raw_28_b.jpg'],
    target:'画面主体（讲解人与他的车，或车辆整体）',
    hint:'视频总结页列出保险但正片没讲，这一步画面多半是讲解人。' },
  { id:'owners', num:29, files:['raw_29_a.jpg','raw_29_b.jpg','alt/alt_29_1084.jpg','alt/alt_29_1088.jpg','alt/alt_29_1092.jpg','alt/alt_29_1096.jpg','alt/alt_29_1100.jpg','alt/alt_29_1104.jpg','alt/alt_29_1108.jpg'],
    target:'机动车登记证书（大本）：翻开的证件页与上面的车主名字',
    hint:'这一步讲数过户次数，画面应该是大本内页。' },
  { id:'mileage', num:30, files:['raw_30_a.jpg','raw_30_b.jpg','alt/alt_30_1138.jpg','alt/alt_30_1148.jpg','alt/alt_30_1115.jpg','alt/alt_30_1118.jpg','alt/alt_30_1122.jpg','alt/alt_30_1126.jpg','alt/alt_30_1150.jpg','alt/alt_30_1160.jpg','alt/alt_30_1170.jpg','alt/alt_30_1180.jpg','alt/alt_30_1190.jpg'],
    target:'手机屏幕上的公里数查询界面（显示公里数数字的页面）',
    hint:'这一步查云端公里数，画面应该是手机屏幕特写。' },
  { id:'wear', num:31, files:['raw_31_a.jpg','raw_31_b.jpg','alt/alt_30_1148.jpg','alt/alt_31_1152.jpg','alt/alt_31_1156.jpg'],
    target:'车门内饰板上的升降窗按键（或方向盘握把、空调按键）这类每天摸的地方',
    hint:'这一步看内饰磨损判断里程，画面可能是车门内饰板按键特写。' },
  { id:'claims', num:32, files:['raw_32_a.jpg','raw_32_b.jpg','alt/alt_32_1210.jpg','alt/alt_32_1232.jpg'],
    target:'手机屏幕上的出险记录九宫格界面（3x3 方格，其中亮黄灯的格子）',
    hint:'这一步看出险记录九宫格亮灯，画面应该是手机屏幕。' },
  { id:'final', num:33, files:['raw_33_a.jpg','raw_33_b.jpg'],
    target:'画面里的文字总结板/字幕内容',
    hint:'结尾总结画面。' }
];

function promptFor(st) {
  return '这是一张竖屏汽车实拍照片（宽1080、高1920）。请在图中定位：' + st.target + '。\n' +
    '补充线索：' + st.hint + '\n' +
    '只输出一个JSON对象，不要任何解释：{"found":true或false,"cx":目标中心x比例,"cy":目标中心y比例,"r":目标半径比例,"box":[x1,y1,x2,y2],"what":"≤25字的画面主体描述"}\n' +
    '说明：cx/cy/r 为 0 到 1 的小数（相对整张图宽/高），box 为目标外接框 [左,上,右,下] 的 0-1 比例坐标，原点在图片左上角。' +
    '若图中根本没有该目标，found=false，并在 what 里说明画面实际拍的是什么。';
}

async function uploadOne(rel) {
  const abs = path.join(PHOTOS, rel);
  const out = await sh('mcode-tools', ['upload_temp_url', abs]);
  return JSON.parse(out).temp_url;
}

async function pool(items, limit, fn) {
  const res = new Array(items.length);
  let i = 0;
  async function worker() {
    while (i < items.length) {
      const k = i++;
      res[k] = await fn(items[k], k);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return res;
}

function parseDesc(desc) {
  if (!desc) return null;
  let s = String(desc).replace(/```json/gi, '').replace(/```/g, '').trim();
  const m = s.match(/\{[\s\S]*\}/);
  if (!m) return null;
  try { return JSON.parse(m[0]); } catch (e) { return null; }
}

(async function main() {
  // ---- upload ----
  let urls = {};
  if (fs.existsSync(URL_CACHE)) { try { urls = JSON.parse(fs.readFileSync(URL_CACHE, 'utf8')); } catch (e) { urls = {}; } }
  const todo = [];
  STEPS.forEach(st => st.files.forEach(f => { if (!urls[f]) todo.push(f); }));
  console.log('uploading', todo.length, 'files');
  await pool(todo, 6, async (f) => {
    urls[f] = await uploadOne(f);
    fs.writeFileSync(URL_CACHE, JSON.stringify(urls, null, 1));
    console.log('  up', f);
  });
  console.log('upload done');

  // ---- locate ----
  const done = {};
  if (fs.existsSync(OUT)) {
    try { JSON.parse(fs.readFileSync(OUT, 'utf8')).forEach(r => { if (r.data) done[r.step + '|' + r.file] = r; }); } catch (e) {}
  }
  console.log('already done:', Object.keys(done).length);

  const items = [];
  STEPS.forEach(st => st.files.forEach(f => {
    if (done[st.id + '|' + f]) return;
    items.push({ step: st.id, num: st.num, file: f, url: urls[f], prompt: promptFor(st) });
  }));

  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const results = Object.values(done);

  async function callChunk(chunk, tag) {
    const argf = '/tmp/loc_args_' + Math.random().toString(36).slice(2) + '.json';
    fs.writeFileSync(argf, JSON.stringify({ image_info: chunk.map(c => ({ url: c.url, mime_type: 'image/jpeg', prompt: c.prompt })) }));
    try {
      const out = await sh('mcode-tools', ['connector', 'call', 'connector__matrix__describe_images', '--args-file', argf]);
      let j = null;
      try { j = JSON.parse(out); } catch (e) { j = { parseError: out.slice(0, 300) }; }
      return (j.results || []).map((r, k) => ({
        step: chunk[k].step, num: chunk[k].num, file: chunk[k].file,
        ok: !!r.success, raw: (r.description || r.error || ''), data: parseDesc(r.description)
      }));
    } catch (e) {
      console.log('  ! ' + tag + ' failed: ' + String(e.message).slice(0, 120));
      return chunk.map(c => ({ step: c.step, num: c.num, file: c.file, ok: false, raw: String(e.message).slice(0, 300), data: null }));
    }
  }

  let pending = items;
  let round = 0;
  while (pending.length && round < 6) {
    round++;
    const GROUP = 8;
    let failed = [];
    for (let g = 0; g * GROUP < pending.length; g++) {
      const chunk = pending.slice(g * GROUP, (g + 1) * GROUP);
      process.stdout.write('round' + round + ' group' + (g + 1) + ' ');
      const got = await callChunk(chunk, 'r' + round + 'g' + g);
      got.forEach(x => { if (x.ok) results.push(x); else failed.push(chunk[got.indexOf(x)]); });
      console.log('ok=' + got.filter(x => x.ok).length);
      fs.writeFileSync(OUT, JSON.stringify(results, null, 1));
      await sleep(12000);
    }
    if (!failed.length) break;
    console.log('retry ' + failed.length + ' failed');
    await sleep(25000);
    pending = failed;
  }
  console.log('ALL DONE ->', OUT, 'results:', results.length);
})().catch(e => { console.error('FATAL', e.message); process.exit(1); });
