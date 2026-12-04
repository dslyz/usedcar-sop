# 参与贡献 · Contributing

感谢你愿意动手。这个项目很小，贡献门槛也低。

Thanks for taking the time. This project is small and easy to contribute to.

---

## 快速上手 · Getting started

```bash
git clone https://github.com/dslyz/usedcar-sop.git
cd usedcar-sop

# 本地预览：直接双击 index.html 即可，无需构建
open index.html

# 或起个本地服务
python3 -m http.server 8899
```

没有构建步骤、没有依赖安装。改完刷新浏览器就能看到效果。

## 最需要帮助的地方 · Where help is most wanted

1. **勘误** —— 文中的数值、术语、判定标准如果和原视频对不上，请提 issue 或直接改，**务必附上视频时间点**。
2. **其他车型 / 其他价位段** —— 目前案例是一台 2013 年的大众 POLO（1 万～2 万预算）。SUV、MPV、5 万以上的车要额外看什么？
3. **更多语言** —— 日语、韩语、西班牙文、繁体中文……中文文档在 `README.md`，英文文档在 `README_EN.md`，新增语言请新建 `README_XX.md` 并在两个 README 顶部互相链接。
4. **移动端与打印版** —— 现场使用时，窄屏和 A4 纸的可读性还有提升空间。

## 目录约定 · Repository layout

| 目录 | 说明 | 改动的注意事项 |
|:--|:--|:--|
| `index.html` | 页面骨架 | 不要写死数据，数据都在 `js/data.js` |
| `README.md` | 中文文档 | 与 `README_EN.md` 保持结构一致 |
| `README_EN.md` | 英文文档 | 与 `README.md` 保持结构一致 |
| `js/data.js` | **全部 SOP 内容** | 改这个文件不会影响照片标注 |
| `js/photos.js` | **自动生成，勿手改** | 由 `tools/gen_photos.js` 生成 |
| `js/car3d.js` | 三维引擎 | 坐标约定：+Z 车头 / +X 车右 / +Y 上，单位米 |
| `js/app.js` | 页面逻辑 | 进度存在 `localStorage` |
| `css/style.css` | 全部样式 | 含 `@media print` |
| `img/photos/` | **自动生成，勿手改** | 来自原视频抽帧 |
| `tools/` | 生成流水线 | 见 `tools/README.md` |
| `docs/` | 知识文档与使用说明 | |

> ⚠️ `js/photos.js` 与 `img/photos/` 是生成物。要改照片，请改 `tools/photo_meta.js` 里的 `META / OVERRIDE / SKIP`，再重跑流水线。

## 改动流程 · Workflow

- **只改文字**：编辑 `js/data.js` → 刷新页面 → 提 PR。
- **改照片标注**：编辑 `tools/photo_meta.js` → 需要原始工作目录（见 `tools/README.md`）→ `node tools/gen_photos.js` → `node tools/preview_sheet.js` 人工校对 → 提 PR。
- **改三维模型**：编辑 `js/car3d.js`，注意保持零依赖（不要引 three.js）。

提交前请跑一遍校验：

```bash
node tools/check_site.js
```

它会检查：站点是否仍然完全离线、33 步数据是否自洽、每一步是否都有实拍标注、红圈是否越界。

## 提交规范 · Commit style

用祈使句 + 说明做了什么，附上影响的步骤 id：

```
fix(gauge): 漆膜仪里口读数判据补充 40~60 区间

docs(readme): 补充英文版部署章节

feat(cop): 增加发动机舱渗油处的实拍标注
```

## 报告问题 · Reporting issues

请尽量附上：

- 你看到的现象（哪个步骤、什么表现）
- 视频时间点（如果是内容勘误）
- 浏览器与屏幕宽度（如果是显示问题）

## 许可 · Licensing

提交代码即表示你同意你的贡献以 **MIT** 协议发布（见 [LICENSE](LICENSE)）。

**但请注意**：本仓库的**内容**（SOP 文本、实拍照片）版权归原视频作者所有。
请勿把原视频画面或 UP 主的图片、昵称、声音用于其他用途；
也请不要把新增内容伪装成原视频的原话。

如需新增内容，请在 `js/data.js` 中明确标注是「补充」而非视频原文。

## 行为准则 · Code of conduct

参与即表示同意 [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md)。
