#!/usr/bin/env node
/* locate_multi.js —— 在选定的实拍帧上，逐一标注该步骤的多个「检测位」 */
'use strict';
const fs = require('fs');
const path = require('path');
const { execFile } = require('child_process');

const { SRC, SITE } = require('./paths.js');
const PH = path.join(SRC, 'Data/photos');
const OUT = path.join(PH, 'marks.json');
const URL_CACHE = path.join(PH, 'urls.json');
const W = 1080, H = 1920;

global.window = {};
eval(fs.readFileSync(path.join(SITE, 'js/data.js'), 'utf8'));
const SOP_DATA = global.window.SOP_DATA;
const { META, OVERRIDE } = require('./gen_photos.js');

function sh(cmd, args) {
  return new Promise((res, rej) => {
    execFile(cmd, args, { maxBuffer: 1 << 26, timeout: 300000 }, (e, so, se) => {
      if (e) rej(new Error((se || '') + (so || '') || e.message));
      else res(so);
    });
  });
}
function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }
function parseDesc(desc) {
  if (!desc) return null;
  let s = String(desc).replace(/```json/gi, '').replace(/```/g, '').trim();
  const m = s.match(/\{[\s\S]*\}/);
  if (!m) return null;
  try { return JSON.parse(m[0]); } catch (e) { return null; }
}
function score(entry, meta) {
  if (!entry.data || !entry.data.found) return -1;
  let s = 10;
  const what = String(entry.data.what || '');
  (meta.kw || []).forEach(k => { if (what.indexOf(k) >= 0) s += 2; });
  return s;
}

(async function main() {
  const raw = JSON.parse(fs.readFileSync(path.join(PH, 'locate_raw.json'), 'utf8'));
  const byStep = {};
  raw.forEach(r => { (byStep[r.step] = byStep[r.step] || []).push(r); });

  let urls = {};
  try { urls = JSON.parse(fs.readFileSync(URL_CACHE, 'utf8')); } catch (e) {}

  // 选定每步最佳帧
  const picks = [];
  for (const st of SOP_DATA) {
    const meta = META[st.id] || { kw: [] };
    const cands = byStep[st.id] || [];
    let pick = null;
    if (OVERRIDE[st.id]) {
      const o = cands.filter(c => c.file === OVERRIDE[st.id] && c.data && c.data.found)[0];
      if (o) pick = o;
    }
    if (!pick) {
      const sc = cands.map(c => ({ c: c, s: score(c, meta) })).filter(x => x.s >= 0).sort((a, b) => b.s - a.s);
      if (!sc.length) { console.log('skip ' + st.id + ' (无候选)'); continue; }
      pick = sc[0].c;
    }
    picks.push({ step: st.id, file: pick.file, marks: st.markers || [] });
  }

  // 上传
  const need = picks.filter(p => !urls[p.file]);
  let i = 0;
  async function up() {
    while (i < need.length) {
      const p = need[i++];
      const out = await sh('mcode-tools', ['upload_temp_url', path.join(PH, p.file)]);
      urls[p.file] = JSON.parse(out).temp_url;
      fs.writeFileSync(URL_CACHE, JSON.stringify(urls, null, 1));
    }
  }
  await Promise.all([up(), up(), up()]);
  console.log('picks', picks.length, 'uploads', need.length);

  const items = picks.map(p => ({
    step: p.step, file: p.file, url: urls[p.file],
    prompt: '这是一张竖屏汽车实拍照片（宽1080、高1920）。请在图中分别定位下面这些「检测位」：\n' +
      p.marks.map((m, k) => (k + 1) + '）' + m.label + (m.tip ? '（' + m.tip + '）' : '')).join('\n') +
      '\n如果某个检测位在这张图里根本看不到，就不要写它。\n' +
      '只输出JSON：{"marks":[{"name":"检测位名称","cx":中心x比例,"cy":中心y比例,"r":半径比例}]}\n' +
      'cx/cy/r 为 0 到 1 的小数（相对整张图的宽/高），坐标原点为图片左上角。'
  }));

  const results = fs.existsSync(OUT) ? (function(){ try { return JSON.parse(fs.readFileSync(OUT,'utf8')); } catch(e){ return {}; } })() : {};
  let pending = items.filter(function (it) { return !(results[it.step] && results[it.step].file === it.file); });
  console.log('pending', pending.length, 'skipped', items.length - pending.length);
  let round = 0;
  while (pending.length && round < 5) {
    round++;
    const GROUP = 8;
    let failed = [];
    for (let g = 0; g * GROUP < pending.length; g++) {
      const chunk = pending.slice(g * GROUP, (g + 1) * GROUP);
      const argf = '/tmp/multi_' + Math.random().toString(36).slice(2) + '.json';
      fs.writeFileSync(argf, JSON.stringify({ image_info: chunk.map(c => ({ url: c.url, mime_type: 'image/jpeg', prompt: c.prompt })) }));
      process.stdout.write('r' + round + 'g' + (g + 1) + ' ');
      let got = [];
      try {
        const out = await sh('mcode-tools', ['connector', 'call', 'connector__matrix__describe_images', '--args-file', argf]);
        const j = JSON.parse(out);
        (j.results || []).forEach((r, k) => {
          got.push({ step: chunk[k].step, file: chunk[k].file, ok: !!r.success, data: parseDesc(r.description) });
        });
      } catch (e) {
        console.log('err ' + String(e.message).slice(0, 100));
        chunk.forEach(c => { got.push({ step: c.step, file: c.file, ok: false, data: null }); });
      }
      got.forEach(x => {
        if (x.ok && x.data && x.data.marks) {
          results[x.step] = { file: x.file, marks: x.data.marks };
          console.log('✓ ' + x.step + ' ' + x.data.marks.length + '个');
        } else {
          failed.push(chunk[got.indexOf(x)]);
        }
      });
      console.log('ok=' + got.filter(x => x.ok).length);
      fs.writeFileSync(OUT, JSON.stringify(results, null, 1));
      await sleep(12000);
    }
    if (!failed.length) break;
    console.log('retry ' + failed.length);
    await sleep(25000);
    pending = failed;
  }
  console.log('MARKS DONE', Object.keys(results).length);
})().catch(e => { console.error('FATAL', e.message); process.exit(1); });
