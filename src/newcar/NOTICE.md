# 第三方来源与署名 (Third-party attribution)

这个目录（`src/newcar/`）以及 `src/NewCarStage.jsx` 的海报环效果是从下面这个
开源项目移植/改编而来，按 MIT 许可保留署名。

## ICE WORKS — `MegD1/Ice-works-showcase`

- 仓库：https://github.com/MegD1/Ice-works-showcase
- 许可：MIT（见 https://github.com/MegD1/Ice-works-showcase/blob/main/LICENSE）
- 原项目自述为 **Yousuf Soomro 的 [Viscose Carousel](https://github.com/Yousuf-developer/Viscose-carousel)
  的衍生研究版本**，圆环概念、WebGL 基础实现与主要交互方式来自该项目。
- 本仓库用到的部分：整屏单 pass 的有向距离场（SDF）卡片绘制、`smin` 液态黏合、
  `sdBridge` 蜂蜜丝形状与其 width/pinch/sag/dissolve 参数化、玻璃唇折射、
  ASCII 字形粒子云开场与悬停粒子场、圆环布局与入场编排的数学。

与原项目的差异（本仓库自己改的）：

- 卡片从 3:2 横幅改为 3:4 竖版海报；环上卡片数量 18 → 32；
- 图集改为 8×4 网格、512×683 单元（由 `scripts/newcar-assets.mjs` 生成）；
- 去掉了光标 `View` 标签（本项目没有详情页可去）；
- 参数改为以卡片长边为基准的换算（`PXR` / `GX`），不再用原项目的 `planeSize` 预缩放；
- 入场时间线、吸附物理按原项目算法重写为无依赖实现（不再依赖 GSAP / three.js）；
- 新增：随环旋转的地域标注（DOM 层，blur + alpha 阈值融化）、海报索引列、
  `prefers-reduced-motion` 分支、WebGL 不可用时的静态海报降级。

## Ashima Arts / Stefan Gustavson — simplex noise

`shaders.js` 里的 `snoise` 来自
[webgl-noise](https://github.com/ashima/webgl-noise)，MIT License，
版权归 Ashima Arts 与 Stefan Gustavson 所有。该声明随代码保留在 shader 文件中。

## 字体

本阶段的中文标题用站点本地的「字体圈欣意吉祥宋」（`--font-display`），
西文用 Inter，两者都不属于上面这些项目。
