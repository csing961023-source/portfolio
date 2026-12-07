# 个人作品集

视觉设计 / 交互实验 / 品牌项目展示。基于 **Three.js + React + GSAP**，用 Vite 构建，推送到 `main` 自动发布到 GitHub Pages。

**线上地址：https://csing961023-source.github.io/portfolio/**

## 技术栈

- **Three.js / React Three Fiber** — 3D 场景与粒子、材质交互
- **GSAP / Framer Motion** — 滚动与转场动效
- **Vite** — 构建与开发服务器
- **React 19** — 组件与状态

## 本地开发

```bash
pnpm install
pnpm dev        # 开发服务器
pnpm build      # 生产构建，输出到 dist/
```

> 注意：`pnpm install` 必须用 pnpm。npm 会因 `vite-plugin-restart` 的 peer 依赖声明（仅支持到 vite 7）拒绝解析 vite 8。

`pnpm build` 会先跑 `prebuild`，把 `a24-clone` 单独构建并同步到 `public/a24`。仓库里已包含该产物，CI 直接调用 `vite build` 跳过这一步。

## 目录结构

| 路径 | 说明 |
| --- | --- |
| `src/` | 作品集主应用（Vite root），各案例组件与样式 |
| `src/assets/` | 字体、图片、模型等站点资源 |
| `public/` | 静态资源，含已构建的 `a24` 音乐子应用 |
| `a24-clone/src/` | 音乐播放器模块源码，被 `src/portfolio-music.jsx` 引用 |
| `.github/workflows/deploy.yml` | 推送 `main` 自动构建并发布 Pages |

## 部署

推送到 `main` 即触发 `.github/workflows/deploy.yml`：pnpm 安装 → `vite build`（`PUBLIC_BASE` 注入子路径）→ 上传 artifact → 发布 Pages。
