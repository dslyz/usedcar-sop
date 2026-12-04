<!--
  ============================================================================
  项目：二手车检测标准 SOP · Used-Car Inspection SOP
  仓库：https://github.com/dslyz/usedcar-sop
  站点：https://dslyz.github.io/usedcar-sop/
  内容来源：抖音《一两万的二手车怎么验车，要注意事项分享》（UP 主：南昌研究生小武）
  ============================================================================
-->

# 🚗 二手车检测标准 SOP · Used-Car Inspection SOP

[![Live site](https://img.shields.io/badge/live%20site-2ea44f)](https://dslyz.github.io/usedcar-sop/)
[![License](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Zero dependencies](https://img.shields.io/badge/dependencies-0-success.svg)](#技术实现)
[![Works offline](https://img.shields.io/badge/offline-100%25-blue.svg)](#快速开始)
[![33 steps](https://img.shields.io/badge/steps-33-informational.svg)](#33-步检测清单--the-33-step-checklist)
[![47 photos](https://img.shields.io/badge/real%20photos-47-ff69b4.svg)](#核心功能)
[![Source video](https://img.shields.io/badge/source%20video-331%20MB-informational.svg)](#原始视频--source-video)
[![PRs welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)

**[中文](README.md) | [English](README_EN.md)**

> **一句话** —— 把抖音上 21 分钟的验车口诀，做成一个能带去车场、边看车边对照的 33 步网页手册。

**▶ 在线体验：<https://dslyz.github.io/usedcar-sop/>**
（GitHub Pages 部署，手机浏览器也能开，去车场时存到手机桌面即可）

![主界面：左侧 33 步导航、中间可旋转的三维车体与橙色检测位标记、右侧是原片实拍红圈标注、判定标准与避坑提醒](assets/screenshot-step.png)

<table>
<tr>
<td width="50%" valign="top">

**✔ 零依赖 · 零构建 · 可离线**
纯 HTML/CSS/JS，`file://` 双击即开，地下车库没信号也能用。

**✔ 每一步都告诉你「看哪里」**
自研 Canvas 三维车体，橙色标记 + 引线标签指出检测位。

**✔ 原片实拍 + 红圈标注**
47 张真实画面，不是示意图——红圈直接圈出要查的位置。

**✔ 能带去现场**
打印成纸质清单，逐项打勾，进度存在本地浏览器。

</td>
<td width="50%" valign="top">

**✔ 判定标准可查**
漆膜仪数值表、避坑提醒、视频原话，每步都有明确「什么算过、什么算废」。

**✔ 现场可搜索**
输入「纵梁」「轮胎」「漆膜仪」直达对应步骤。

**✔ 原始视频一并归档**
331 MB 原片挂在 Release，可下载校验、逐帧复核。

**✔ 可自行部署**
纯静态，GitHub Pages / Cloudflare Pages / Netlify / Vercel 全部免费。

</td>
</tr>
</table>

---

## 目录 · Table of Contents

- [33 步检测清单](#33-步检测清单--the-33-step-checklist)
- [原始视频](#原始视频--source-video)
- [这是什么](#这是什么)
- [灵感来源](#灵感来源)
- [为什么值得做成网页](#为什么值得做成网页)
- [核心功能](#核心功能)
- [快速开始](#快速开始)
- [目录结构](#目录结构)
- [技术实现](#技术实现)
- [免费部署](#免费部署)
- [内容来源与版权](#内容来源与版权)
- [参与贡献](#参与贡献)
- [致谢](#致谢)
- [License](#license)

---

## 33 步检测清单 · The 33-Step Checklist

7 个阶段，33 个检测项。步骤名即网页锚点，本地打开 `index.html#a-pillar` 即可直达。
*Seven phases, 33 checks. Each step name is the in-page anchor.*

| # | 阶段 Phase | 检查项 Check item | 视频 Video |
|:--:|:--|:--|:--|
| 1 | 准备 Prep | 工具准备与验车总原则 · Tool kit & the two golden rules | `00:00` |
| 2 | 重大事故 Crash | 纵梁检查（机舱内左右纵梁） · Frame rails under the bonnet | `01:10` |
| 3 | 重大事故 Crash | 漆膜仪原理与正确用法 · Paint-thickness gauge: principle & correct use | `02:18` |
| 4 | 重大事故 Crash | A 柱检查 · A-pillar check | `02:55` |
| 5 | 重大事故 Crash | B 柱检查（重点看里口） · B-pillar check (inner flange) | `03:45` |
| 6 | 重大事故 Crash | C 柱检查 · C-pillar check | `04:17` |
| 7 | 重大事故 Crash | 后叶子板切割判定（流水槽 → 里口 → 扒胶条看焊点） · Quarter panel cut-out | `04:54` |
| 8 | 重大事故 Crash | 安全气囊是否弹过（看安全带生产日期） · Airbag deployment (seat-belt date) | `06:55` |
| 9 | 重大事故 Crash | 仪表台拆卸痕迹（佐证气囊弹过） · Dashboard removal marks | `07:44` |
| 10 | 重大事故 Crash | 泡水检查（抠开饰板看泥沙） · Flood check (pry trim, look for silt) | `12:44` |
| 11 | 更换件 Replaced | 钣金与喷漆判定（漆膜仪数值分级） · Body filler & respray (gauge tiers) | `08:20` |
| 12 | 更换件 Replaced | 机盖螺丝（拆没拆过） · Bonnet screws (ever removed?) | `09:01` |
| 13 | 更换件 Replaced | 叶子板螺丝（左右前翼子板） · Front wing screws | `09:22` |
| 14 | 更换件 Replaced | 大灯生产日期 · Headlamp production date | `09:32` |
| 15 | 更换件 Replaced | 水箱框架 · Radiator support | `09:47` |
| 16 | 更换件 Replaced | 车门合页螺丝 · Door hinge screws | `10:20` |
| 17 | 更换件 Replaced | 尾盖螺丝、流水槽与备胎槽 · Boot lid screws, drain channel & spare-wheel well | `10:51` |
| 18 | 动态 Dynamic | 启动与热车 · Start-up & warm-up | `13:25` |
| 19 | 动态 Dynamic | 发动机舱渗油检查 · Engine-bay oil-leak check | `13:36` |
| 20 | 动态 Dynamic | 听发动机金属敲击声 · Listen for metallic engine knock | `13:58` |
| 21 | 动态 Dynamic | 烧机油检查（看排气管烟色） · Burning oil (exhaust smoke colour) | `14:09` |
| 22 | 动态 Dynamic | 变速箱原地换挡 · Gearbox test on the move | `14:56` |
| 23 | 动态 Dynamic | 必须试车（实车状态 > 数据） · A test drive is non-negotiable | `15:28` |
| 24 | 投资 Investment | 漆面与外观小瑕疵 · Paint & cosmetic defects | `16:05` |
| 25 | 投资 Investment | 轮胎（日期 + 胎齿） · Tyres (date code + tread) | `16:15` |
| 26 | 投资 Investment | 座椅（磨损与皮质开裂） · Seats (wear & leather cracking) | `17:05` |
| 27 | 投资 Investment | 顶棚是否塌陷 · Headliner sagging? | `17:36` |
| 28 | 投资 Investment | 保险核查（视频总结页列出，正片未展开） · Insurance records (summary only) | `17:50` |
| 29 | 记录 Records | 过户次数（看大本） · Number of transfers (registration book) | `18:10` |
| 30 | 记录 Records | 查云端公里数（查调表） · Cloud odometer check (tampering) | `18:42` |
| 31 | 记录 Records | 内饰磨损判断里程（查不到云端时用） · Interior wear as an odometer proxy | `19:15` |
| 32 | 记录 Records | 查出险记录（看九宫格亮灯） · Insurance claim history (nine-tile grid) | `20:20` |
| 33 | 决策 Decision | 总结：两台车怎么选、什么时候找第三方 · Wrap-up: two cars & when to pay a pro | `21:12` |

> 判定图标 / Verdict icons: ✅ 通过 pass · △ 存疑 doubtful · ❌ 直接放弃 walk away

---

## 原始视频 · Source video

本项目的全部内容——33 步说明、47 张实拍照片、1100 行逐字转写整理——都源自下面这一段视频。
为便于追溯、复核与存档，**原始视频文件以 GitHub Release 资产的形式随仓库发布**。

| 项 | 值 |
|:--|:--|
| 下载 | [**source-video.mp4**](https://github.com/dslyz/usedcar-sop/releases/download/v1.0.0/source-video.mp4) · [Release 页面](https://github.com/dslyz/usedcar-sop/releases/tag/v1.0.0) |
| 状态 | **未剪辑、未转码**，与发布版字节级一致 |
| 大小 | 347,302,950 字节（331.2 MB） |
| 时长 | 21 分 52 秒（1312.2 秒） |
| 编码 | H.264 / AAC，1080 × 1920，≈ 2.12 Mbps |
| SHA-256 | `3aacd31c51001771061d7d4b52f04f5122f78ee13815e67e993afe5044ba7daa` |
| 来源平台 | 抖音（Douyin） |
| 原作者 | **南昌研究生小武** |
| 原标题 | 南昌研究生小武的千元代步车（收车，淘车）-...，一两万的二手车怎么验车，要注意事项分享 #二手车避坑 #二手车 #验车 |

> **为什么放在 Release 而不是仓库目录里**：这一个文件就 331 MB，超过 GitHub 单文件 100 MB 的硬限制。
> 用 Release 资产可以既保留**字节级原样**的原始文件，又不让 `git clone` 变得沉重。

> ⚠️ **版权**：视频的著作权、肖像权与声音等权利**全部属于原作者**。此处仅为**学习、研究、自用与存档**，
> 已完整注明出处，**未获任何商业授权**，未对原视频做剪辑、二次创作或内容再分发。
> 如原作者认为本仓库的使用方式不合适，请提 Issue，我们会立即下架该文件及相关内容。

---

## 这是什么

一个**纯静态网页**（**在线体验：<https://dslyz.github.io/usedcar-sop/>**）：左边是 33 步导航，中间是可旋转的三维车体，右侧是这一步的说明、判定标准、避坑提醒，以及**从原视频里抽出来的实拍照片（红圈直接标出要看的位置）**。

它不是「知识点大全」，而是**一份能带去车场照着做的检查清单**。

## 灵感来源

事情的起点很偶然：

- 刷抖音时刷到一条《一两万的二手车怎么验车，要注意事项分享》，UP 主是 **南昌研究生小武**，21 分 52 秒，从纵梁一路讲到变速箱。
- 当时我**正准备买一辆二手车**——预算就一两万，正好落在「代步车」这个区间。
- 视频讲得非常实在，但 21 分钟口播，蹲在车场里边听边记很别扭：漏听一句、判断标准记混一个数，回家就得重看一遍。

于是我做了两件事：

1. 把视频逐字转写，整理成 **33 步、7 个阶段**的清单，每一步都写清「看哪里、怎么看、什么数值算正常」。
2. 做成一个网页，**再把原片的实拍画面抠出来，用红圈圈住每一步要查的位置**——因为你真正需要的不是「A 柱是什么」，而是「A 柱在你右手边、从机盖缝往上摸到车顶的那根柱子，漆膜仪打点读到 300 就是被修过」。

顺便还写了一个三维车体，把检测位标在模型上，这样「这个零件在车身哪儿」永远不用靠空间想象。

**给同样在买二手车的人**：把这个页面存到手机里，去看车的时候打开就行。

## 为什么值得做成网页

| 痛点 | 这个页面怎么解决 |
|:--|:--|
| 21 分钟口播，听一遍记不住 | 拆成 33 步，每步 1–5 条操作，可以逐条打勾 |
| 文字说「A 柱」，但你不知道是哪根柱子 | 三维模型上标出检测位 + 原片实拍红圈 |
| 不知道多少算「正常」 | 每步都有「现象 → 判定」对照表 |
| 手机没网就什么都看不了 | 零依赖纯静态，`file://` 也能跑 |
| 到了车场才发现还要查二手车记录 | 内置搜索 + 总览速查表 + 打印版 |
| 想知道原片到底怎么讲的 | 原始 mp4 随仓库发布，可逐帧复核 |

## 核心功能

- **逐步导航** —— 7 阶段 33 项，按阶段分组；支持 ← → 方向键、上下步按钮、`#step-id` 锚点直达。
- **三维定位** —— 自研 Canvas 2D 引擎（透视投影 + 画家算法深度排序 + 朗伯光照 + 轨道相机），每一步把检测位标在车体上，橙色菱形标记 + 引线标签；可拖动旋转、滚轮缩放，另有正前 / 侧面 / 正后 / 俯视 / 3-4 五个预设视角。
- **透视车身** —— 内饰类检测（气囊、泡水、座椅、顶棚、变速箱、仪表台）自动把车身设为半透明，能直接看到内部构造。
- **实拍标注** —— 47 张原片实拍，红圈 + 呼吸虚线 + 引线标签圈出检测位；一步多个检测位时每个检测位单独出一张图，点击可放大看细节。
- **判定标准** —— 每步一张「观察到的现象 → 判定」表，用 ✅ / △ / ❌ 区分严重程度。
- **避坑提醒 + 视频原话** —— 保留原视频的关键提醒与原句，方便对照记忆。
- **我的检测结果** —— 每步可标记「通过 / 存疑 / 未查」，进度存在浏览器 `localStorage`，关掉再开还在。
- **总览清单** —— 一屏速查：工具清单、漆膜仪数值对照表、收车后整备成本表、33 步带勾选进度。
- **打印** —— 一键导出纸质版检查清单（实测 PDF 约 894 KB，含全部实拍图）。
- **搜索** —— 按标题、目的、工具、检测位名称搜索。

![总览清单：工具清单、漆膜仪数值速查、收车后整备成本参考与 33 步勾选进度](assets/screenshot-overview.png)

## 快速开始

**方式一：直接在线打开（最快，推荐）**

👉 <https://dslyz.github.io/usedcar-sop/>

手机浏览器也能开；去车场看车时，把它「添加到主屏幕」当 App 用。

**方式二：下载到本地，双击打开**

```bash
git clone https://github.com/dslyz/usedcar-sop.git
cd usedcar-sop
open index.html          # macOS
```

`index.html` 完全独立，双击用浏览器打开即可，**不需要装任何东西、不需要联网**。

**方式三：本地起个服务**（想在手机上用局域网访问时）

```bash
cd usedcar-sop
python3 -m http.server 8899
# 手机浏览器打开 http://<你的电脑IP>:8899/index.html
```

## 目录结构

```
usedcar-sop/
├── index.html              # 页面骨架（侧栏导航 + 三维视口 + 步骤详情 + 总览）
├── README.md               # 本文件（中文）
├── README_EN.md            # 英文版文档
├── css/
│   └── style.css           # 全部样式（含打印样式与响应式）
├── js/
│   ├── data.js             # 全部 SOP 内容（33 步说明 / 判定标准 / 避坑 / 原话 / 三维坐标）
│   ├── photos.js           # 每一步的实拍标注数据（由 tools/gen_photos.js 生成）
│   ├── car3d.js            # 自研三维引擎：透视投影 + 画家算法 + 朗伯光照 + 轨道相机
│   └── app.js              # 页面逻辑：导航、筛选、勾选进度、localStorage 记忆
├── img/
│   └── photos/             # 47 张实拍标注底图
├── assets/                 # README 截图
├── docs/
│   ├── 二手车检测知识总结.md   # 逐字转写整理的完整知识文档（1100+ 行）
│   └── 使用说明.md             # 使用与二次开发说明
├── tools/                  # 内容生成流水线（抽帧 → 视觉定位 → 裁图 → 生成标注数据）
├── .github/workflows/      # Pages 部署 + CI 校验
├── LICENSE
├── CONTRIBUTING.md
└── CODE_OF_CONDUCT.md
```

> 原始 mp4 不在仓库目录里，挂在 [Release v1.0.0](https://github.com/dslyz/usedcar-sop/releases/tag/v1.0.0) 上（331 MB，超过 Git 单文件 100 MB 上限）。

## 技术实现

刻意选择「零依赖」，是为了让它**十年后还能打开**：

| 维度 | 选择 | 理由 |
|:--|:--|:--|
| 三维 | 自研 Canvas 2D 引擎（`js/car3d.js`，约 720 行） | 不引 three.js，避免 CDN 依赖和版本漂移；教学用途的简化放样体足够 |
| 标注 | 页内 SVG 实时绘制红圈 | 比烧字进图片更清晰、可缩放、可交互，还能点开放大 |
| 进度 | `localStorage` | 不需要后端、不需要账号、不上传任何数据 |
| 样式 | 原生 CSS + `@media print` | 一份 CSS 同时服务屏幕、移动端和打印 |
| 构建 | 无 | 仓库根目录即站点根目录，GitHub Pages 零配置 |

**坐标约定**（`js/data.js` 中所有检测位坐标）：

```
+Z = 车头方向   +X = 车辆右侧   +Y = 向上   单位：米
车身长 3.92m / 宽 1.76m / 高 1.47m，轴距 2.46m，轮径 0.65m
```

**实拍标注是怎么做出来的**（见 `tools/README.md`）：

```
原视频
  │
  ├─ ffmpeg 抽帧 ──────────────▶ 候选帧
  │
  ├─ 视觉模型定位检测位 ───────▶ 坐标 (cx, cy, r)
  │
  └─ 按坐标裁切 + 生成标注数据 ─▶ js/photos.js
```

坐标与标注文案保存在 `js/photos.js` 里，每张图包含 `src / w / h / cx / cy / r / label`，红圈由前端实时绘制。

## 免费部署

项目是纯静态的，**所有主流静态托管都免费**，以下方案都不需要服务器：

| 平台 | 免费额度 | 适合谁 |
|:--|:--|:--|
| **GitHub Pages** | 无限流量、无限带宽、HTTPS | ⭐ 推荐 —— 仓库已内置 `.github/workflows/pages.yml`，推上去就自动发布 |
| **Cloudflare Pages** | 无限带宽、无限请求 | 想用 CDN 和自定义域名，拖文件夹即可 |
| **Netlify** | 100 GB/月带宽 | 拖拽部署最省事 |
| **Vercel** | 静态站点无限 | 想要全球边缘网络 |
| **GitHub Actions + Pages** | 同上 | 想自定义构建 / 缓存流程 |

**GitHub Pages 启用步骤**

1. 推送到 GitHub 后，进 `Settings → Pages`；
2. `Source` 选择 **GitHub Actions**；
3. 仓库里的 `.github/workflows/pages.yml` 会自动部署，无需手动配置；
4. 部署完成后访问 `https://dslyz.github.io/usedcar-sop/`。

> 第一次推完记得去 Actions 页面确认 workflow 跑通。本地想预览构建结果，可以用 `npx serve` 或 `python3 -m http.server`。

## 内容来源与版权

**请务必区分「代码」和「内容」两部分的授权：**

| 部分 | 授权 | 说明 |
|:--|:--|:--|
| 代码（`js/`、`css/`、`tools/`、HTML） | **MIT** | 见 [LICENSE](LICENSE) |
| 内容（33 步说明、判定标准、实拍照片） | 版权归原视频作者 | 全部提炼自下方原视频，照片为原片抽帧，非 AI 生成 |
| 原始 mp4（Release 资产） | 版权归原视频作者 | 未剪辑未转码，随仓库发布，仅供学习存档 |

- 原视频：《一两万的二手车怎么验车，要注意事项分享》，抖音 UP 主 **南昌研究生小武**，21 分 52 秒。
- 原视频及其画面、音乐、人物肖像的权利属于**原作者**。本仓库是出于学习与自用的整理与再呈现，已注明出处并致谢，**未对原内容做任何商业授权**。
- 三维车体模型为教学用途的简化放样体，**不是任何真实车型的精确复刻**。
- 视频未展开讲解、但步骤中存在的内容（如第 28 步保险核查）已明确标注为「视频总结页列出，正片未展开」，**不冒充原话**。
- 如果原作者认为本仓库的使用方式不合适，请提 issue，我们会立即调整或下架相关内容。

完整转写与整理见 [docs/二手车检测知识总结.md](docs/二手车检测知识总结.md)。

## 参与贡献

欢迎 PR！尤其是这些：

- 补充**其他车型的检测差异**（目前案例是一台大众 POLO）；
- 补充**其他价位段**的验车重点（比如 5 万以上要额外看什么）；
- 修正文档中的**数值 / 术语错误**（欢迎附上视频时间点）；
- 增加**语言版本**（日文、韩文、西班牙文……，新建 `README_XX.md` 并在顶部互相链接即可）；
- 改进**移动端交互**与**打印版排版**。

详见 [CONTRIBUTING.md](CONTRIBUTING.md) 与 [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md)。

## 致谢

- **南昌研究生小武** —— 原视频作者。整套 SOP 的内容来源，感谢他把这套方法讲得这么透。
- 所有在 Issues 与 PR 里补充勘误、提出改进的人。

---

## License

代码以 [MIT License](LICENSE) 发布。SOP 内容与照片版权归原视频作者所有——见 [内容来源与版权](#内容来源与版权)。

[English version →](README_EN.md)
