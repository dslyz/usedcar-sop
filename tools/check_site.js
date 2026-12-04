#!/usr/bin/env node
/* check_site.js —— CI 校验：站点必须离线可用、数据必须自洽
 * 用法: node tools/check_site.js
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { REPO } = require('./paths.js');

const problems = [];
const clipped = [];
const notes = [];

/* ---------- 1. 不得引用任何外部资源（离线可用） ---------- */
const SITE_FILES = [];
(function walk(dir) {
  fs.readdirSync(dir, { withFileTypes: true }).forEach(e => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (/\.(html|css|js)$/.test(e.name)) SITE_FILES.push(p);
  });
})(path.join(REPO, 'js'));
SITE_FILES.push(path.join(REPO, 'index.html'));
SITE_FILES.push(path.join(REPO, 'css/style.css'));

const EXT = /https?:\/\//;
SITE_FILES.forEach(f => {
  fs.readFileSync(f, 'utf8').split('\n').forEach((line, i) => {
    if (EXT.test(line) && !/w3\.org/.test(line)) {
      problems.push(path.relative(REPO, f) + ':' + (i + 1) + ' 引用了外部地址 -> ' + line.trim().slice(0, 80));
    }
  });
});
notes.push('离线检查：扫描 ' + SITE_FILES.length + ' 个站点文件');

/* ---------- 2. 步骤数与照片覆盖 ---------- */
global.window = {};
require(path.join(REPO, 'js/data.js'));
const DATA = global.window.SOP_DATA;
require(path.join(REPO, 'js/photos.js'));
const PHOTOS = global.window.SOP_PHOTOS;

if (DATA.length !== 33) problems.push('步骤数应为 33，实际 ' + DATA.length);

DATA.forEach(s => {
  const p = PHOTOS[s.id];
  if (!p || !p.shots || !p.shots.length) {
    problems.push('步骤 ' + s.id + ' 没有实拍标注');
    return;
  }
  p.shots.forEach(sh => {
    const fp = path.join(REPO, sh.src);
    if (!fs.existsSync(fp)) problems.push('步骤 ' + s.id + ' 缺少图片文件 ' + sh.src);
    else if (!/^img\/photos\//.test(sh.src)) problems.push('步骤 ' + s.id + ' 图片路径不规范 ' + sh.src);
    if (typeof sh.cx !== 'number' || typeof sh.cy !== 'number' || typeof sh.r !== 'number') {
      problems.push('步骤 ' + s.id + ' 标注坐标无效');
    }
    if (!(sh.r > 0)) {
      problems.push('步骤 ' + s.id + ' 红圈半径无效 (' + sh.src + ')');
    } else if (sh.cx < 0 || sh.cy < 0 || sh.cx > sh.w || sh.cy > sh.h) {
      problems.push('步骤 ' + s.id + ' 红圈中心超出画面 (' + sh.src + ')');
    } else if (sh.cx - sh.r < 0 || sh.cy - sh.r < 0 || sh.cx + sh.r > sh.w || sh.cy + sh.r > sh.h) {
      clipped.push('步骤 ' + s.id + ' 红圈被取景框边缘轻微截断 (' + sh.src + ')');
    }
  });
});

let shots = 0;
Object.keys(PHOTOS).forEach(k => { shots += (PHOTOS[k].shots || []).length; });
notes.push('步骤 ' + DATA.length + ' 个，实拍标注 ' + shots + ' 张');

/* ---------- 3. 三维坐标范围 ---------- */
DATA.forEach(s => {
  (s.markers || []).forEach(m => {
    const p = m.p || [];
    if (p.length !== 3 || p.some(v => typeof v !== 'number' || Math.abs(v) > 12)) {
      problems.push('步骤 ' + s.id + ' 三维标记坐标异常');
    }
  });
});

/* ---------- 结果 ---------- */
notes.forEach(n => console.log('  · ' + n));
if (clipped.length) {
  console.log('  · 提示：' + clipped.length + ' 处红圈被取景框边缘轻微截断（不影响定位，属构图观感项）：');
  clipped.forEach(c => console.log('    - ' + c));
}
if (problems.length) {
  console.error('\n校验未通过，共 ' + problems.length + ' 个问题：');
  problems.forEach(p => console.error('  ! ' + p));
  process.exit(1);
}
console.log('\n校验通过：离线可用、33 步数据自洽、' + shots + ' 张实拍标注全部命中。');
