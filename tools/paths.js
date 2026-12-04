#!/usr/bin/env node
/* paths.js —— 所有生成脚本共用的路径解析
 *
 * 环境变量 / Environment variables:
 *   SOP_SRC    原始工作目录（含 Data/ 与原视频）。留空则自动向上查找。
 *   SOP_SITE   站点根目录（含 index.html 与 js/）。留空则取本仓库根目录。
 */
'use strict';
const fs = require('fs');
const path = require('path');

const REPO = path.resolve(__dirname, '..');

function findSrc() {
  if (process.env.SOP_SRC) return path.resolve(process.env.SOP_SRC);
  let dir = __dirname;
  for (let i = 0; i < 6; i++) {
    const sibling = path.join(dir, '二手车项目');
    if (fs.existsSync(path.join(sibling, 'Data'))) return sibling;
    if (fs.existsSync(path.join(dir, 'Data', 'photos'))) return dir;
    dir = path.dirname(dir);
  }
  return path.join(REPO, '..', '二手车项目');
}

const SRC = findSrc();

function findSite() {
  const cands = [];
  if (process.env.SOP_SITE) cands.push(path.resolve(process.env.SOP_SITE));
  cands.push(REPO);
  cands.push(path.join(SRC, 'Project'));
  for (const c of cands) {
    if (fs.existsSync(path.join(c, 'js', 'data.js'))) return c;
  }
  console.error('[paths] 找不到站点目录（含 js/data.js）。请设置 SOP_SITE。');
  process.exit(1);
}

const SITE = findSite();

/** 取原始工作目录下的某个路径，不存在则给出可操作的报错 */
function requireSrc(rel) {
  const p = path.join(SRC, rel);
  if (!fs.existsSync(p)) {
    console.error('[paths] 缺少原始工作目录内容: ' + p);
    console.error('       原视频与中间产物不入库，请设置 SOP_SRC 指向包含 Data/ 与原视频的目录。');
    process.exit(1);
  }
  return p;
}

module.exports = { REPO, SRC, SITE, requireSrc };
