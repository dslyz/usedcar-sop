# tools/ —— 内容生成流水线

这些脚本用来从**原视频**自动生成网页里的实拍标注数据：抽帧 → 视觉定位 → 裁切 → 写入 `js/photos.js`。

> 原视频与中间产物（原始帧、转写文本）**不入库**，因此脚本在公开仓库里不能直接跑；
> 它们的价值是**记录整条流水线是怎么做出来的**，方便复现与审阅。

## 环境变量

| 变量 | 含义 | 默认 |
|:--|:--|:--|
| `SOP_SRC` | 原始工作目录（含 `Data/` 与原视频） | 自动向上查找名为 `二手车项目` 的同级目录 |
| `SOP_SITE` | 站点根目录（含 `index.html` 与 `js/`） | 本仓库根目录 |

```bash
export SOP_SRC=/path/to/二手车项目
node tools/gen_photos.js
```

## 脚本一览

| 脚本 | 作用 |
|:--|:--|
| `paths.js` | 共用路径解析（所有脚本从这里取路径） |
| `extract_photos.py` | 按转写文本定位每一步的时间点，ffmpeg 抽候选帧 |
| `extract_photos2.py` | 补抽漏掉的步骤 |
| `locate.js` | 上传候选帧，用视觉模型定位检测位坐标 → `locate_raw.json` |
| `locate_multi.js` | 对同一步的多个「检测位」逐一标注 → `marks.json` |
| `relocate_step.js` | 用新提示词重跑指定步骤并合并回 `locate_raw.json` |
| `gen_photos.js` | 按坐标裁切底图并生成 `js/photos.js` |
| `preview_sheet.js` | 把标注图拼成校对大图，人工核对 |
| `gen_summary.js` | 由 `js/data.js` + `js/photos.js` 生成 `docs/二手车检测知识总结.md` |
| `check_site.js` | CI 校验：离线可用、数据自洽、标注不越界 |

## 完整流程

```bash
export SOP_SRC=/path/to/二手车项目

python3 tools/extract_photos.py     # 1. 抽帧
python3 tools/extract_photos2.py    # 2. 补抽
node tools/locate.js                # 3. 视觉定位（需要 mcode-tools CLI 与网络）
node tools/locate_multi.js          # 4. 多个检测位
node tools/gen_photos.js            # 5. 裁图 + 生成 js/photos.js
node tools/preview_sheet.js         # 6. 校对大图
node tools/gen_summary.js           # 7. 重建知识文档
node tools/check_site.js            # 8. 校验
```

## 坐标约定

视觉模型返回的是 **0–1 比例坐标，原点在左上角**：

```
cx / cy  目标中心，相对整图宽 / 高
r        半径，相对整图宽
```

裁切时按 `r` 推算一个 3:2 的取景框（宽 = r × 5.2，最小 330px），
再把 `cx / cy` 换算成**裁切图内**的像素坐标写进 `js/photos.js`，
前端再用 SVG 按像素画红圈，因此放大不会糊。

## 已归档的标注数据

`tools/annotations/` 里保留了整条流水线的关键中间产物：

| 文件 | 内容 |
|:--|:--|
| `locate_raw.json` | 每个候选帧的视觉定位原始输出 |
| `marks.json` | 每一步的多个检测位 |
| `spec.json` | 最终裁切结果（源帧 + 坐标 + 标签） |
| `index.json` | 步骤 → 视频时间点 |
| `timestamps.json` | 视频时间戳对照 |
