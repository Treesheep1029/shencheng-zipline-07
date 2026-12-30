# 架构决策记录：在线网页托管方案（Web Hosting）

- **日期**：2026-12-29
- **状态**：已采纳并实施

## 背景与目标

《申城飞索 07 · 午夜电台（v8.2）》离线单文件版约为 110 MB（全部图片与音频采用 Base64 内嵌），方便本地双击运行但不适合直接作为公开网页加载。用户希望脱离本地文件下载束缚，通过公开网址在浏览器直接在线游玩。

## 选定方案：方案 A — 静态资源拆包（`dist-web/`）+ GitHub Pages

- **构建方式**：新增 `build-web.mjs`，保持离线单文件构建 `build.mjs` 不变，额外生成按需加载的静态网页包 `dist-web/`：
  - `index.html`、`style.css`、`app.js` 分离输出；
  - 图片与音乐放在 `assets/`、9 组 CC0 音效放在 `sfx/`、171 句 M4A 语音放在 `voices/`；
  - `audio.js` 与 `voicedeck.js` 同时兼容 `data:`（离线单文件）与相对 HTTP 路径（在线拆包）。
- **托管方式**：将 `dist-web/` 发布到本仓库 `gh-pages` 分支，并启用 GitHub Pages（`https://treesheep1029.github.io/shencheng-zipline-07/`）。

## 选定理由

1. **零新增平台与零维护成本**：直接复用已建好的 `Treesheep1029/shencheng-zipline-07` GitHub 仓库，无需服务器、数据库或月度费用。
2. **远低于官方配额上限**：拆包后站点总大小远小于 GitHub Pages 1 GB 硬上限，最大单文件仅 2.6 MB，首屏仅需加载 ~2.3 MB JS/CSS，资源按需懒加载。
3. **HTTPS 原生体验**：HTTPS 环境下 Windows/macOS 浏览器指针锁定（Pointer Lock）与音频播放更稳定。
4. **可随时平移**：同一份纯静态 `dist-web/` 以后也可零改造部署至 Cloudflare Pages 或 itch.io。

## 已知权衡

- 中国大陆部分网络直连 GitHub Pages 可能偏慢；若后续需要面向大陆无梯子玩家大范围分发，可将同一份 `dist-web/` 迁至国内静态托管或绑定自定义域名的 Cloudflare Pages。
