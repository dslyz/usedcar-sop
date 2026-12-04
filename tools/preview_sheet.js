#!/usr/bin/env node
/* preview_sheet.js —— 逐张输出标注图，拼成校对大图 */
'use strict';
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const { SRC, SITE } = require('./paths.js');
const PH = path.join(SRC, 'Data/photos');
const TMP = path.join(PH, 'preview');
const spec = JSON.parse(fs.readFileSync(path.join(PH, 'spec.json'), 'utf8'));

fs.mkdirSync(TMP, { recursive: true });
fs.readdirSync(TMP).filter(f => /\.jpg$/.test(f)).forEach(f => fs.unlinkSync(path.join(TMP, f)));

const tiles = [];
spec.forEach(s => {
  s.shots.forEach((sh, i) => {
    const f = path.join(SITE, sh.src);
    if (!fs.existsSync(f)) return;
    const out = path.join(TMP, 'p' + String(tiles.length).padStart(2, '0') + '_' + s.id + '_' + i + '.jpg');
    const r = Math.max(10, sh.r);
    const vf = 'drawbox=x=' + Math.max(0, sh.cx - r) + ':y=' + Math.max(0, sh.cy - r) +
              ':w=' + (2 * r) + ':h=' + (2 * r) + ':color=red@0.95:t=7,' +
              'scale=380:253';
    try {
      execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', f, '-vf', vf, '-q:v', '3', out]);
      tiles.push(out);
    } catch (e) { console.log('fail', s.id, e.message.slice(0, 70)); }
  });
});

const sheets = [];
for (let i = 0; i * 36 < tiles.length; i++) {
  const chunk = tiles.slice(i * 36, (i + 1) * 36);
  const list = '/tmp/prev_list_' + i + '.txt';
  fs.writeFileSync(list, chunk.map(t => "file '" + t + "'").join('\n') + '\n');
  const sheet = path.join(PH, 'preview_sheet_' + (i + 1) + '.jpg');
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', list,
    '-vf', 'tile=6x6:margin=8:padding=8:color=white', '-frames:v', '1', sheet]);
  sheets.push(sheet);
}
console.log('tiles', tiles.length, '->', sheets.join(', '));
