# 申城飞索 07 · 午夜电台（v8.2 夜航珍藏版）

基于 Three.js / WebGL2 构建的 3D 开放城市飞索跑酷与驾车探索游戏——支持单文件离线浏览器直玩、PC 级 TPS 鼠标自由视角 + 全向 WASD 操控、高空摆荡与身法连招、真实拟音 CC0 音效、211 句中文角色配音，以及 4K / MSAA / FXAA 精修画质。

---

## 直接在线游玩（免下载，打开网页即玩）

- **在线网址（GitHub Pages）**：https://treesheep1029.github.io/shencheng-zipline-07/
- 推荐使用 **Chrome / Edge** 打开，资源按需加载（首屏约 2 秒进入），支持 HTTPS 指针锁定与完整 171 句中文配音 + 9 组真实音效。
- 托管选型记录见 [docs/decisions-web-hosting.md](docs/decisions-web-hosting.md)；本地生成网页拆包版可运行 `npm run build:web`。

---

## 离线单文件下载（可选）

前往本仓库的 **[Releases · v8.2](https://github.com/Treesheep1029/shencheng-zipline-07/releases/tag/v8.2)** 下载任意版本，**无需安装任何软件或联网**，直接用 **Chrome / Edge** 浏览器双击打开即可游玩：

| 发行文件 | 大小 | 说明 |
|---|---:|---|
| `shencheng-zipline-07-v8.2-midnight-radio.html` | ~110 MB | **8.2 夜航珍藏版（单文件 HTML，主推）**：含完整剧情、午夜电台、171 句中文角色配音、9 组真实音效、TPS 操控、身法与抗锯齿精修 |
| `shencheng-zipline-07-classic.html` | ~6 MB | **经典版（单文件 HTML）**：轻量快速开玩，含 40 句导航配音与 9 组真实音效 |
| `shencheng-zipline-07-v8.2-offline-pack.zip` | ~252 MB | **完整离线珍藏包**：含 8.2 游戏、启动页、夜航手册、特典与完整源码 |

---

## PC 操作指南（TPS 操控 + 飞索身法）

| 操作 | 键位 |
|---|---|
| 自由转动视角（常态，无需按住左键） | **晃动鼠标** |
| 相机相对 8 向移动 | **W / A / S / D** |
| 射出飞索 / 按住持续上摆 / 松开腾空 | **鼠标左键** |
| 定点收索 | **鼠标右键 / Q** |
| 跳跃 / 空中二段跳 / 靠墙上墙 / 贴墙蹬墙跳 / **摆荡中向上弹射** | **空格（Space）** |
| 贴墙自由行走 / 高速向上爬墙 | **WASD / Shift + W** |
| 展翼滑翔 | **E** |
| 俯冲 / 主动离墙 | **C** |
| 驾车操作 | **W/S 油门刹车 · A/D 转向 · 鼠标绕车环顾** |
| 暂停 / 释放鼠标光标 | **Esc** |

> 推荐连招：**左键挂飞索 → 按住 W 往上荡起 → 上升段按空格弹射冲高 → 空中二段跳 → 左键再接下一根飞索**。

---

## 版本亮点（v8.2）

- **标准 PC TPS 操控与物理**：支持系统级 Pointer Lock 与无锁常态悬浮自由转视角、相机相对 8 向 WASD 位移、左键专属飞索与空格纯身法解耦、低空防蹭地保护、过底强劲上摆弧线，以及贴墙站立、四向行走与自动翻顶。
- **画质与流畅度精修**：4× 硬件 MSAA（含不支持半浮点 MSAA 驱动自动回退 RGBA8 + MSAA）、FXAA 抗锯齿、阴影纹素对齐防抖、16× 纹理各向异性过滤、高清/极致 4K 档位、智能水面反射节流与 HUD 脏检查零无效 DOM 写入。
- **声音系统**：9 组 Freesound CC0 真实录音音效（详见 [CREDITS_AUDIO.md](CREDITS_AUDIO.md)），搭配基于 xAI TTS 制作的 171 句夜航版 + 40 句经典版中文角色配音（48 kHz 无损母带，打包自动压制为 64 kbps M4A）。

---

## 本地构建与验证

需要 **Node.js 20+**（macOS 下构建会自动调用 `afconvert` 压缩内嵌语音）：

```bash
npm install
npm run verify
npm run check:flight
npm run build
```

更多项目结构与修改指南见 [代码地图.md](代码地图.md) 和 [开始修改.md](开始修改.md)；音效来源与协议见 [CREDITS_AUDIO.md](CREDITS_AUDIO.md)，第三方依赖许可见 `第三方许可/`。
