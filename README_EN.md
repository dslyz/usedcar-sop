<!--
  ============================================================================
  Project: 二手车检测标准 SOP · Used-Car Inspection SOP
  Repository: https://github.com/dslyz/usedcar-sop
  Live site: https://dslyz.github.io/usedcar-sop/
  Source: Douyin video 《一两万的二手车怎么验车，要注意事项分享》 by 南昌研究生小武
  ============================================================================
-->

# 🚗 Used-Car Inspection SOP · 二手车检测标准 SOP

[![Live site](https://img.shields.io/badge/live%20site-2ea44f)](https://dslyz.github.io/usedcar-sop/)
[![License](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Zero dependencies](https://img.shields.io/badge/dependencies-0-success.svg)](#how-it-works)
[![Works offline](https://img.shields.io/badge/offline-100%25-blue.svg)](#quick-start)
[![33 steps](https://img.shields.io/badge/steps-33-informational.svg)](#the-33-step-checklist)
[![47 photos](https://img.shields.io/badge/real%20photos-47-ff69b4.svg)](#features)
[![Source video](https://img.shields.io/badge/source%20video-331%20MB-informational.svg)](#source-video)
[![PRs welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)

**[中文](README.md) | [English](README_EN.md)**

> **In one line** —— A 21-minute used-car inspection lesson from TikTok, rebuilt as a 33-step web checklist you can open on your phone right at the lot.

**▶ Live site: <https://dslyz.github.io/usedcar-sop/>**
(Deployed on GitHub Pages — works in a mobile browser too; add it to your home screen and use it like an app at the car lot)

![Main interface: a 33-step sidebar on the left, a rotatable 3D car body with orange inspection markers in the middle, and real-footage photos circled in red with verdict tables on the right](assets/screenshot-step.png)

<table>
<tr>
<td width="50%" valign="top">

**✔ Zero dependencies · Zero build · Works offline**
Plain HTML/CSS/JS — double-click `file://` and it opens. Works in an underground car park with no signal.

**✔ Every step tells you *where* to look**
A hand-written Canvas 3D body, orange markers and leader labels pointing at the inspection point.

**✔ Real footage, circled in red**
47 actual frames — not illustrations. The red circle marks exactly what to inspect.

**✔ Take it to the lot**
Print it as a paper checklist, tick items off, progress saved in your browser.

</td>
<td width="50%" valign="top">

**✔ Pass/fail criteria at hand**
Paint-gauge value tables, common traps, original quotes — every step says what passes and what fails.

**✔ Searchable on the spot**
Type 「纵梁」, 「轮胎」 or 「漆膜仪」 and jump straight to the step.

**✔ The source video ships with the project**
The 331 MB original is attached to a Release — download it, verify it, check any frame.

**✔ Deploy it yourself**
Pure static. GitHub Pages, Cloudflare Pages, Netlify and Vercel are all free.

</td>
</tr>
</table>

---

## Table of Contents

- [The 33-Step Checklist](#the-33-step-checklist)
- [Source video](#source-video)
- [What is this](#what-is-this)
- [Inspiration](#inspiration)
- [Why a web app](#why-a-web-app)
- [Features](#features)
- [Quick start](#quick-start)
- [Repository layout](#repository-layout)
- [How it works](#how-it-works)
- [Free deployment](#free-deployment)
- [Provenance and copyright](#provenance-and-copyright)
- [Contributing](#contributing)
- [Acknowledgements](#acknowledgements)
- [License](#license)

---

## The 33-Step Checklist

Seven phases, 33 checks. Each step name is the in-page anchor — open `index.html#a-pillar` locally to jump straight to it.
*The check names are kept in the original Chinese, with an English gloss, because the terms in the source video are Chinese.*

| # | Phase | Check item 检查项 | Video |
|:--:|:--|:--|:--|
| 1 | Prep 准备 | 工具准备与验车总原则 · Tool kit & the two golden rules | `00:00` |
| 2 | Crash 重大事故 | 纵梁检查（机舱内左右纵梁） · Frame rails under the bonnet | `01:10` |
| 3 | Crash 重大事故 | 漆膜仪原理与正确用法 · Paint-thickness gauge: principle & correct use | `02:18` |
| 4 | Crash 重大事故 | A 柱检查 · A-pillar check | `02:55` |
| 5 | Crash 重大事故 | B 柱检查（重点看里口） · B-pillar check (inner flange) | `03:45` |
| 6 | Crash 重大事故 | C 柱检查 · C-pillar check | `04:17` |
| 7 | Crash 重大事故 | 后叶子板切割判定（流水槽 → 里口 → 扒胶条看焊点） · Quarter panel cut-out | `04:54` |
| 8 | Crash 重大事故 | 安全气囊是否弹过（看安全带生产日期） · Airbag deployment (seat-belt date) | `06:55` |
| 9 | Crash 重大事故 | 仪表台拆卸痕迹（佐证气囊弹过） · Dashboard removal marks | `07:44` |
| 10 | Crash 重大事故 | 泡水检查（抠开饰板看泥沙） · Flood check (pry trim, look for silt) | `12:44` |
| 11 | Replaced 更换件 | 钣金与喷漆判定（漆膜仪数值分级） · Body filler & respray (gauge tiers) | `08:20` |
| 12 | Replaced 更换件 | 机盖螺丝（拆没拆过） · Bonnet screws (ever removed?) | `09:01` |
| 13 | Replaced 更换件 | 叶子板螺丝（左右前翼子板） · Front wing screws | `09:22` |
| 14 | Replaced 更换件 | 大灯生产日期 · Headlamp production date | `09:32` |
| 15 | Replaced 更换件 | 水箱框架 · Radiator support | `09:47` |
| 16 | Replaced 更换件 | 车门合页螺丝 · Door hinge screws | `10:20` |
| 17 | Replaced 更换件 | 尾盖螺丝、流水槽与备胎槽 · Boot lid screws, drain channel & spare-wheel well | `10:51` |
| 18 | Dynamic 动态 | 启动与热车 · Start-up & warm-up | `13:25` |
| 19 | Dynamic 动态 | 发动机舱渗油检查 · Engine-bay oil-leak check | `13:36` |
| 20 | Dynamic 动态 | 听发动机金属敲击声 · Listen for metallic engine knock | `13:58` |
| 21 | Dynamic 动态 | 烧机油检查（看排气管烟色） · Burning oil (exhaust smoke colour) | `14:09` |
| 22 | Dynamic 动态 | 变速箱原地换挡 · Gearbox test on the move | `14:56` |
| 23 | Dynamic 动态 | 必须试车（实车状态 > 数据） · A test drive is non-negotiable | `15:28` |
| 24 | Investment 投资 | 漆面与外观小瑕疵 · Paint & cosmetic defects | `16:05` |
| 25 | Investment 投资 | 轮胎（日期 + 胎齿） · Tyres (date code + tread) | `16:15` |
| 26 | Investment 投资 | 座椅（磨损与皮质开裂） · Seats (wear & leather cracking) | `17:05` |
| 27 | Investment 投资 | 顶棚是否塌陷 · Headliner sagging? | `17:36` |
| 28 | Investment 投资 | 保险核查（视频总结页列出，正片未展开） · Insurance records (summary only) | `17:50` |
| 29 | Records 记录 | 过户次数（看大本） · Number of transfers (registration book) | `18:10` |
| 30 | Records 记录 | 查云端公里数（查调表） · Cloud odometer check (tampering) | `18:42` |
| 31 | Records 记录 | 内饰磨损判断里程（查不到云端时用） · Interior wear as an odometer proxy | `19:15` |
| 32 | Records 记录 | 查出险记录（看九宫格亮灯） · Insurance claim history (nine-tile grid) | `20:20` |
| 33 | Decision 决策 | 总结：两台车怎么选、什么时候找第三方 · Wrap-up: two cars & when to pay a pro | `21:12` |

> Verdict icons 判定图标: ✅ pass 通过 · △ doubtful 存疑 · ❌ walk away 直接放弃

---

## Source video

Everything in this project — the 33 steps, the 47 photos, the 1100-line transcript digest — comes from the single video below.
For traceability, review and archiving, **the original video file is published with the repository as a GitHub Release asset**.

| | |
|:--|:--|
| Download | [**source-video.mp4**](https://github.com/dslyz/usedcar-sop/releases/download/v1.0.0/source-video.mp4) · [Release page](https://github.com/dslyz/usedcar-sop/releases/tag/v1.0.0) |
| Status | **Not edited, not re-encoded** — byte-for-byte identical to the published version |
| Size | 347,302,950 bytes (331.2 MB) |
| Duration | 21 min 52 s (1312.2 s) |
| Codec | H.264 / AAC, 1080 × 1920, ≈ 2.12 Mbps |
| SHA-256 | `3aacd31c51001771061d7d4b52f04f5122f78ee13815e67e993afe5044ba7daa` |
| Platform | Douyin (抖音) |
| Original creator | **南昌研究生小武** |
| Original title | 南昌研究生小武的千元代步车（收车，淘车）-...，一两万的二手车怎么验车，要注意事项分享 #二手车避坑 #二手车 #验车 |

> **Why a Release asset instead of a file in the tree**: one file is 331 MB, well over GitHub's hard 100 MB per-file limit.
> A Release asset keeps the original file **byte-identical** while keeping `git clone` light.

> ⚠️ **Copyright**: the video, its footage, music and likeness belong entirely to the original author. It is attached here for
> **study, research, personal use and archiving only**, with full attribution, **without any commercial licence**, and without
> editing, re-creating or redistributing it. If the original author considers this use inappropriate, please open an issue
> and we will remove the file and the related material promptly.

---

## What is this

A **single-page, fully static web app** for inspecting a used car before you buy it — **live at <https://dslyz.github.io/usedcar-sop/>**. On the left, a 33-step checklist. In the middle, a rotatable 3D car body with orange markers showing you *where* on the car to look. On the right, the explanation for that step — what to check, how to check it, the pass/fail criteria, the common traps — plus **real frames taken from the original video, with a red circle drawn exactly on the part you need to inspect**.

It is not a knowledge dump. It is a **checklist you can take to the car lot**.

## Inspiration

- I bumped into a 21-minute Douyin (TikTok) video called *《一两万的二手车怎么验车，要注意事项分享》* by **南昌研究生小武** while scrolling — it walks from frame rails all the way to the gearbox.
- At the time, **I was about to buy a used car myself**. My budget was 10,000–20,000 RMB — exactly the "run-around car" bracket.
- The advice was genuinely good, but a 21-minute voice-over is awkward to use in a car park: miss one sentence, misremember one number, and you are re-watching the whole thing at home that night.

So I did two things:

1. Transcribed the video and turned it into a **33-step, 7-phase checklist** where every step answers three questions: *where to look, how to look, and what number counts as normal*.
2. Turned it into a web page and **pulled the actual frames out of the video, circling the exact spot to inspect in red**. Because what you really need is not "what is an A-pillar" — it is *"the pillar on the driver's side running from the bonnet seam up to the roof; if the paint gauge reads 300 there, it has been repaired."*

I also wrote a small 3D car body so the inspection point is never something you have to picture in your head.

**For everyone else shopping for a used car**: save the page to your phone and open it at the lot.

## Why a web app

| The problem | What this page does about it |
|:--|:--|
| 21 minutes of speech, impossible to memorise | Split into 33 steps of 1–5 actions each, with tick boxes |
| "Check the A-pillar" — but which one is that? | Marked on the 3D model **and** circled in the real footage |
| No idea what counts as "normal" | Every step carries an *observation → verdict* table |
| No signal in the car park | Zero dependencies, pure static — works from `file://` |
| Realising you need the paperwork checks only at the lot | Built-in search, a one-screen overview and a printable sheet |
| Wanting to check what the video actually said | The original mp4 ships with the repo — verify any frame |

## Features

- **Step navigation** — 7 phases, 33 items, grouped by phase; arrow keys, prev/next buttons and `#step-id` deep links.
- **3D positioning** — a hand-written Canvas 2D engine (perspective projection, painter's-algorithm depth sorting, Lambert shading, orbit camera). Every step marks its inspection points on the body with orange diamonds and leader labels. Drag to rotate, scroll to zoom, plus five preset views.
- **X-ray body** — interior checks (airbags, flood damage, seats, headliner, gearbox, dashboard) automatically make the body semi-transparent so you can see inside.
- **Real-footage annotations** — 47 frames lifted from the source video, each with a red circle, a breathing dashed ring and a leader label. Multiple inspection points in one step get their own image; click any to zoom in.
- **Verdict tables** — *observation → verdict*, graded with ✅ / △ / ❌.
- **Traps and quotes** — the video's key warnings and original quotes, kept for reference.
- **Your own results** — mark each step *pass / doubtful / not checked*; progress persists in `localStorage`.
- **Overview sheet** — tools list, paint-thickness value table, post-purchase budget table and all 33 steps with progress, on one screen.
- **Print** — one click to a paper checklist (measured PDF: ~894 KB, with every photo embedded).
- **Search** — by title, purpose, tool or inspection-point name.

![Overview sheet: tools list, paint-thickness value table, post-purchase budget reference and all 33 steps with progress](assets/screenshot-overview.png)

## Quick start

**Option 1: open it online (fastest)**

👉 <https://dslyz.github.io/usedcar-sop/>

Works in a mobile browser too. At the car lot, "add to home screen" and use it like an app.

**Option 2: download it and double-click**

```bash
git clone https://github.com/dslyz/usedcar-sop.git
cd usedcar-sop
open index.html          # macOS — that is all you need
```

`index.html` is entirely self-contained: no install, no build, no network.

**Option 3: serve it locally on the LAN** (to reach it from your phone):

```bash
python3 -m http.server 8899
```

## Repository layout

```
usedcar-sop/
├── index.html              # page shell (sidebar + 3D viewport + step detail + overview)
├── README.md               # Chinese documentation (this project's main README)
├── README_EN.md            # English documentation
├── css/style.css           # all styles, including print + responsive
├── js/
│   ├── data.js             # all SOP content (33 steps, verdicts, traps, quotes, 3D coords)
│   ├── photos.js           # photo-annotation data, generated by tools/gen_photos.js
│   ├── car3d.js            # the hand-written 3D engine
│   └── app.js              # navigation, filtering, progress, localStorage
├── img/photos/             # 47 real-footage annotation source images
├── assets/                 # README screenshots
├── docs/                   # full transcript-based knowledge doc + usage notes
├── tools/                  # the generation pipeline (extract → locate → crop → emit)
├── .github/workflows/      # Pages deploy + CI
├── LICENSE
├── CONTRIBUTING.md
└── CODE_OF_CONDUCT.md
```

> The original mp4 is not in the repository tree — it is attached to [Release v1.0.0](https://github.com/dslyz/usedcar-sop/releases/tag/v1.0.0) (331 MB, over Git's 100 MB per-file limit).

## How it works

"Zero dependencies" is a deliberate choice: the goal is that this page still opens in ten years.

| Area | Choice | Why |
|:--|:--|:--|
| 3D | Hand-written Canvas 2D engine (`js/car3d.js`, ~720 lines) | No three.js, no CDN, no version drift; a simplified lofted body is enough for teaching |
| Annotation | Red circles drawn live as SVG inside the page | Crisper than burning text into the image, scalable, interactive, and clickable |
| Progress | `localStorage` | No backend, no account, nothing uploaded anywhere |
| Styling | Plain CSS + `@media print` | One stylesheet serves screen, mobile and paper |
| Build | None | The repository root *is* the site root, so GitHub Pages needs no base path |

**Coordinate convention** used by every inspection point in `js/data.js`:

```
+Z = front of the car   +X = the car's right side   +Y = up   unit: metres
Body 3.92 m long / 1.76 m wide / 1.47 m tall, wheelbase 2.46 m, wheel diameter 0.65 m
```

**How the photo annotations were produced** (see `tools/README.md`):

```
source video
  │
  ├─ ffmpeg frame extraction ──▶ candidate frames
  │
  ├─ vision model locates it ──▶ coordinates (cx, cy, r)
  │
  └─ crop + emit ──────────────▶ js/photos.js
```

Each entry in `js/photos.js` carries `src / w / h / cx / cy / r / label`; the red circle is drawn by the front end at render time.

## Free deployment

The project is pure static, so **every mainstream static host is free**:

| Platform | Free allowance | Best for |
|:--|:--|:--|
| **GitHub Pages** | Unlimited traffic, HTTPS | ⭐ Recommended — `.github/workflows/pages.yml` is already in the repo |
| **Cloudflare Pages** | Unlimited bandwidth & requests | Want a CDN and a custom domain; drag the folder in |
| **Netlify** | 100 GB/month bandwidth | Fastest drag-and-drop deploy |
| **Vercel** | Unlimited for static sites | Want a global edge network |
| **GitHub Actions + Pages** | Same as Pages | Want a custom build pipeline |

**Enabling GitHub Pages**

1. Push to GitHub, then open `Settings → Pages`;
2. Set `Source` to **GitHub Actions**;
3. `.github/workflows/pages.yml` handles the deploy — no further configuration;
4. When the workflow finishes, open `https://dslyz.github.io/usedcar-sop/`.

## Provenance and copyright

**The code and the content are licensed differently:**

| Part | Licence | Notes |
|:--|:--|:--|
| Code (`js/`, `css/`, `tools/`, HTML) | **MIT** | See [LICENSE](LICENSE) |
| Content (the 33 steps, verdicts, photographs) | © the original video's author | Derived from the video below; the photos are frames from it, not AI-generated |
| The original mp4 (Release asset) | © the original video's author | Not edited, not re-encoded; published for study and archiving only |

- Source: *《一两万的二手车怎么验车，要注意事项分享》*, Douyin creator **南昌研究生小武**, 21 min 52 s.
- The video, its footage, music and likeness belong to the original author. This repository is a study and personal-use re-presentation with attribution — **no commercial rights are granted**.
- The 3D body is a simplified teaching model, **not an accurate replica of any real car**.
- Steps that exist in the checklist but are not explained in the video (e.g. step 28, insurance records) are explicitly flagged as *"listed in the video's summary, not expanded in the main video"* — they are never presented as if the author said them.
- If the original author considers this use inappropriate, please open an issue and the material will be adjusted or removed promptly.

## Contributing

PRs are welcome — especially: notes for **other vehicle types** (the case study is a Volkswagen POLO); additional checks for **higher price brackets**; corrections to **values or terminology** (please cite the video timestamp); **more translations** (add a `README_XX.md` and link the languages at the top); and improvements to the **mobile UX** and the **print layout**.

See [CONTRIBUTING.md](CONTRIBUTING.md) and [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md).

## Acknowledgements

- **南昌研究生小武** — the creator of the original video, and the source of every piece of advice in this project. Thanks for explaining it so clearly.
- Everyone who has contributed corrections and improvements through issues and pull requests.

---

## License

Code is released under the [MIT License](LICENSE). The SOP content and the photographs remain the property of the original video's author — see [Provenance and copyright](#provenance-and-copyright).

[中文版本 →](README.md)
