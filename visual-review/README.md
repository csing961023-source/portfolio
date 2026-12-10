# 项目详情页的浏览器验收

仅在 [AGENTS.md](../AGENTS.md) 的专项排版条件命中时使用。普通开发按改动范围验证即可。

1. 打开目标案例，沿用当前主要桌面视口。滚动至末尾使懒加载作品就绪，再回到开头。截取一张从项目开篇到最终成果的完整长图。
2. 独立详情页可用浏览器整页截图；弹窗或内嵌阅读器须针对实际滚动区取图。若整页截图只截到弹窗首屏，按滚动位置分段取图并拼成一张，避免重复固定栏；检查首尾完整、拼接处连续。
3. 打开长图看全篇的视觉重心、对齐轴、图文分组、留白和章节过渡。需要辨认字距、断行或裁切时，再看原尺寸局部。仅当任务涉及响应式布局时补一个移动视口。修正明显问题后，按影响范围复核。

## 可选的既有回归用例

明确需要复用已有场景时，按文件名选择用例。下例验证海报浏览模式、相邻站内运营章节和目录跳转。这些用例独立于详情长图验收。依赖已装好时可直接运行；首次使用在仓库根目录执行 `npm --prefix visual-review ci` 并准备好主站依赖。用 REVIEW_CHANNEL 指定已安装的 chrome 或 msedge，也可使用 Playwright 配套 Chromium。

```powershell
$env:REVIEW_CHANNEL = 'chrome'
$env:REVIEW_BATCH = 'poster-regression'
npm --prefix visual-review run capture -- portfolio.spec.js
```

该命令默认仅运行 1440×900 回归用例。像素对照需要同批次的既有基线；确需建立基线时，在改动前使用新批次并在上述用例文件名后追加 `--update-snapshots=missing`。截图保存在 `.tmp/visual-review/<批次>/`。只有明确要求扩展回归时才运行 `npm --prefix visual-review run regression:matrix`。
