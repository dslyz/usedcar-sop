#!/usr/bin/env node
/* gen_photos.js —— 选帧 + 按「检测位」逐一裁切 + 生成 js/photos.js */
'use strict';
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const { SRC, SITE } = require('./paths.js');
const PH = path.join(SRC, 'Data/photos');
const IMG = path.join(SITE, 'img/photos');
const RAW = path.join(PH, 'locate_raw.json');
const SPEC = path.join(PH, 'spec.json');
const W = 1080, H = 1920;

const META = require('./photo_meta.js').META;
const OVERRIDE = require('./photo_meta.js').OVERRIDE;
const SKIP = require('./photo_meta.js').SKIP;

function score(entry, meta) {
  if (!entry.data || !entry.data.found) return -1;
  let s = 10;
  const what = String(entry.data.what || '');
  (meta.kw || []).forEach(k => { if (what.indexOf(k) >= 0) s += 2; });
  return s;
}
function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

(async function main() {
  const raw = JSON.parse(fs.readFileSync(RAW, 'utf8'));
  const marksRaw = fs.existsSync(path.join(PH, 'marks.json'))
    ? JSON.parse(fs.readFileSync(path.join(PH, 'marks.json'), 'utf8')) : {};
  const byStep = {};
  raw.forEach(r => { (byStep[r.step] = byStep[r.step] || []).push(r); });

  fs.mkdirSync(IMG, { recursive: true });
  fs.readdirSync(IMG).filter(f => /\.jpg$/.test(f)).forEach(f => fs.unlinkSync(path.join(IMG, f)));

  const spec = [];
  const problems = [];

  Object.keys(META).forEach(id => {
    const meta = META[id];
    const cands = byStep[id] || [];
    let pick = null;
    if (OVERRIDE[id]) {
      const ov = OVERRIDE[id];
      const of = (typeof ov === 'string') ? ov : ov.file;
      pick = cands.filter(c => c.file === of)[0] || null;
      if (!pick && typeof ov === 'object') {
        pick = { step: id, num: 0, file: of, ok: true, raw: '', data: { found: true, cx: ov.cx, cy: ov.cy, r: ov.r, what: ov.what || '' } };
      }
      if (!pick) problems.push(id + ': override 文件不存在');
      else if (typeof ov === 'object') {
        pick = Object.assign({}, pick, {
          data: { found: true, cx: ov.cx, cy: ov.cy, r: ov.r, what: ov.what || (pick.data && pick.data.what) || '' }
        });
      }
    }
    if (!pick) {
      const scored = cands.map(c => ({ c: c, s: score(c, meta) })).filter(x => x.s >= 0)
        .sort((a, b) => b.s - a.s);
      if (!scored.length) { problems.push(id + ': 没有可用候选'); return; }
      pick = scored[0].c;
    }
    const d = pick.data;
    if (!d) { problems.push(id + ': 选中项无 data'); return; }

    const cx = clamp(d.cx, 0.02, 0.98);
    const cy = clamp(d.cy, 0.02, 0.98);
    const rpx = clamp((d.r || 0.12) * W, 0.035 * W, 0.26 * W);

    let marks = [];
    const mk = marksRaw[id] || marksRaw[pick.step];
    if (mk && mk.marks && mk.marks.length) {
      marks = mk.marks.filter(m => m && m.cx != null && m.cy != null).map(m => ({
        cx: clamp(m.cx, 0.01, 0.99) * W,
        cy: clamp(m.cy, 0.01, 0.99) * H,
        r: clamp((m.r || 0.1) * W, 0.03 * W, 0.28 * W),
        label: m.name || m.label || ''
      }));
    }
    const primary = { cx: cx * W, cy: cy * H, r: rpx, label: '' };
    const near = marks.findIndex(m => Math.hypot(m.cx - primary.cx, m.cy - primary.cy) < Math.max(m.r, primary.r) * 0.85);
    if (near >= 0) { primary.label = marks[near].label; marks.splice(near, 1); }
    marks.unshift(primary);
    const dedup = [marks[0]];
    marks.slice(1).forEach(m => {
      const hit = dedup.some(x => Math.hypot(x.cx - m.cx, x.cy - m.cy) < Math.max(x.r, m.r) * 0.9);
      if (!hit) dedup.push(m);
    });
    const skip = SKIP[id] || [];
    marks = dedup.filter(m => !skip.some(k => m.label && m.label.indexOf(k) >= 0)).slice(0, 4);

    const srcFile = path.join(PH, pick.file);
    const shots = [];
    marks.forEach((m, i) => {
      let cropW = clamp(m.r * 5.2, 330, W);
      let cropH = cropW / 1.5;
      if (cropH > H) { cropH = H; cropW = cropH * 1.5; }
      if (cropW > W) { cropW = W; cropH = cropW / 1.5; }
      const x0 = Math.round(clamp(m.cx - cropW / 2, 0, W - cropW));
      const y0 = Math.round(clamp(m.cy - cropH / 2, 0, H - cropH));
      const cw = Math.round(cropW), ch = Math.round(cropH);
      const name = id + (marks.length > 1 ? '_' + (i + 1) : '');
      const out = path.join(IMG, name + '.jpg');
      try {
        execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', srcFile,
          '-vf', 'crop=' + cw + ':' + ch + ':' + x0 + ':' + y0, '-q:v', '3', out]);
      } catch (e) { problems.push(id + ': ffmpeg 失败'); return; }
      shots.push({
        src: 'img/photos/' + name + '.jpg',
        w: cw, h: ch,
        cx: Math.round(m.cx - x0), cy: Math.round(m.cy - y0), r: Math.round(m.r),
        label: m.label || meta.label
      });
    });
    if (!shots.length) { problems.push(id + ': 裁切失败'); return; }

    spec.push({ id: id, from: pick.file, what: d.what || '',
      label: meta.label, caption: meta.caption, shots: shots });
  });

  fs.writeFileSync(SPEC, JSON.stringify(spec, null, 1));

  let js = '/* ===========================================================\n' +
    ' *  photos.js —— 每一步的实拍标注数据（由 Data/gen_photos.js 自动生成）\n' +
    ' *  每个「检测位」一张裁切图 + 一个红圈标注\n' +
    ' * =========================================================== */\n' +
    'window.SOP_PHOTOS = {\n';
  spec.forEach(s => {
    js += '  ' + JSON.stringify(s.id) + ': { label:' + JSON.stringify(s.label) +
      ', caption:' + JSON.stringify(s.caption) + ', shots:' + JSON.stringify(s.shots) + ' },\n';
  });
  js += '};\n';
  fs.writeFileSync(path.join(SITE, 'js/photos.js'), js);

  console.log('spec:', spec.length, 'problems:', problems.length);
  problems.forEach(p => console.log('  ! ' + p));
  spec.forEach(s => console.log('  ' + s.id.padEnd(13) + s.from.padEnd(20) + ' n=' + s.shots.length + '  ' +
    s.shots.map(x => x.label + ' [' + x.w + 'x' + x.h + ']').join(' | ')));
})();
