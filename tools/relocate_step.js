#!/usr/bin/env node
/* relocate_step.js —— 重新定位指定步骤（用新提示词），并合并回 locate_raw.json */
'use strict';
const fs = require('fs');
const path = require('path');
const { execFile } = require('child_process');

const { SRC } = require('./paths.js');
const PH = path.join(SRC, 'Data/photos');
const RAW = path.join(PH, 'locate_raw.json');
const URL_CACHE = path.join(PH, 'urls.json');
const STEPS = process.argv.slice(2);
if (!STEPS.length) { console.error('用法: node relocate_step.js <stepId...>'); process.exit(1); }

function sh(cmd, args) {
  return new Promise((res, rej) => {
    execFile(cmd, args, { maxBuffer: 1 << 26, timeout: 300000 }, (e, so, se) => {
      if (e) rej(new Error((se || '') + (so || '') || e.message)); else res(so);
    });
  });
}
function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }
function parseDesc(d) {
  if (!d) return null;
  const s = String(d).replace(/```json/gi, '').replace(/```/g, '').trim();
  const m = s.match(/\{[\s\S]*\}/);
  if (!m) return null;
  try { return JSON.parse(m[0]); } catch (e) { return null; }
}

// 复用 locate.js 的 STEPS 与提示词
const srcText = fs.readFileSync(path.join(BASE, 'Data/locate.js'), 'utf8');
const STEPS_DEF = [];
{
  const re = /\{ id:'([a-z0-9-]+)', num:(\d+), files:\[(.*?)\],\s*\n?\s*target:'([\s\S]*?)',\s*\n?\s*hint:'([\s\S]*?)' \}/g;
  let m;
  while ((m = re.exec(srcText))) {
    const files = m[3].match(/'([^']+)'/g).map(x => x.slice(1, -1));
    STEPS_DEF.push({ id: m[1], num: +m[2], files: files, target: m[4], hint: m[5] });
  }
}
console.log('解析到步骤定义:', STEPS_DEF.length);

function promptFor(st) {
  return '这是一张竖屏汽车实拍照片（宽1080、高1920）。请在图中定位：' + st.target + '。\n' +
    '补充线索：' + st.hint + '\n' +
    '只输出一个JSON对象，不要任何解释：{"found":true或false,"cx":目标中心x比例,"cy":目标中心y比例,"r":目标半径比例,"box":[x1,y1,x2,y2],"what":"≤25字的画面主体描述"}\n' +
    '说明：cx/cy/r 为 0 到 1 的小数（相对整张图宽/高），box 为目标外接框 [左,上,右,下] 的 0-1 比例坐标，原点在图片左上角。' +
    '若图中根本没有该目标，found=false，并在 what 里说明画面实际拍的是什么。';
}

(async function main() {
  let all = JSON.parse(fs.readFileSync(RAW, 'utf8'));
  let urls = {};
  try { urls = JSON.parse(fs.readFileSync(URL_CACHE, 'utf8')); } catch (e) {}

  const items = [];
  for (const id of STEPS) {
    const st = STEPS_DEF.find(x => x.id === id);
    if (!st) { console.log('未知步骤 ' + id); continue; }
    all = all.filter(r => r.step !== id);   // 清掉旧结果
    for (const f of st.files) {
      if (!urls[f]) {
        const out = await sh('mcode-tools', ['upload_temp_url', path.join(PH, f)]);
        urls[f] = JSON.parse(out).temp_url;
        fs.writeFileSync(URL_CACHE, JSON.stringify(urls, null, 1));
      }
      items.push({ step: id, num: st.num, file: f, url: urls[f], prompt: promptFor(st) });
    }
  }

  const results = [];
  for (let g = 0; g * 6 < items.length; g++) {
    const chunk = items.slice(g * 6, (g + 1) * 6);
    const argf = '/tmp/re_' + g + '.json';
    fs.writeFileSync(argf, JSON.stringify({ image_info: chunk.map(c => ({ url: c.url, mime_type: 'image/jpeg', prompt: c.prompt })) }));
    process.stdout.write('g' + (g + 1) + ' ');
    try {
      const out = await sh('mcode-tools', ['connector', 'call', 'connector__matrix__describe_images', '--args-file', argf]);
      const j = JSON.parse(out);
      (j.results || []).forEach((r, k) => results.push({
        step: chunk[k].step, num: chunk[k].num, file: chunk[k].file,
        ok: !!r.success, raw: r.description || r.error || '', data: parseDesc(r.description)
      }));
      console.log('ok=' + (j.results || []).filter(x => x.success).length);
    } catch (e) {
      console.log('err ' + String(e.message).slice(0, 100));
      chunk.forEach(c => results.push({ step: c.step, num: c.num, file: c.file, ok: false, raw: String(e.message).slice(0, 200), data: null }));
    }
    await sleep(13000);
  }
  const merged = all.concat(results);
  fs.writeFileSync(RAW, JSON.stringify(merged, null, 1));
  results.forEach(r => { const d = r.data || {}; console.log('  ', r.step, r.file, d.found ? 'Y c=(' + d.cx + ',' + d.cy + ') r=' + d.r : 'N', (d.what || '').slice(0, 34)); });
})().catch(e => { console.error('FATAL', e.message); process.exit(1); });
