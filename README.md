# 🌌 NovaSphere - 沉浸式 3D 太阳系与宇宙探索系统

<p align="center">
  <img src="https://img.shields.io/badge/Vue-3.4-4fc08d?style=for-the-badge&logo=vuedotjs&logoColor=white" alt="Vue 3" />
  <img src="https://img.shields.io/badge/Three.js-r165-black?style=for-the-badge&logo=three.js&logoColor=white" alt="Three.js" />
  <img src="https://img.shields.io/badge/TypeScript-5.4-3178c6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Vite-5.2-646cff?style=for-the-badge&logo=vite&logoColor=white" alt="Vite" />
  <img src="https://img.shields.io/badge/GSAP-3.12-88ce02?style=for-the-badge&logo=greensock&logoColor=white" alt="GSAP" />
</p>

<p align="center">
  <a href="https://sun-yun-long.github.io/NovaSphere/" target="_blank">
    <strong>🌐 在线演示 (Live Demo) -> https://sun-yun-long.github.io/NovaSphere/</strong>
  </a>
</p>

**NovaSphere** 是一款基于 Vue 3、Three.js、GLSL 着色器与 Web Audio API 构建的高性能、沉浸式 3D 太阳系及宇宙探索 Web 应用。项目结合了现代科幻 HUD 界面、自定义 GLSL 着色器（如太阳日冕、地球昼夜大气与土星环等）、程序化合成音效以及光滑的镜头运动控制，为用户提供极致的科幻探索体验。

---

## ✨ 核心特性 (Features)

- 🪐 **真实感 3D 太阳系仿真 (3D Solar System)**
  - 实时公转与自转物理模拟，支持多倍速时间调节 (0.25x - 100x)。
  - 动态轨道显示/隐藏开关与 Raycast 射线拾取交互。

- ☀️ **自定义 WebGL/GLSL 着色器 (Custom Shaders)**
  - **太阳 (Sun)**：程序化日冕边缘高光与动态表面脉动效果。
  - **地球 (Earth)**：双面漫反射昼夜高光着色、城市夜景灯光与散射大气层 (Atmosphere Scattering)。
  - **土星环 (Saturn Rings)**：Procedural Noise 纹理合成与光照暗面阴影计算。
  - **星空背景 (Starfield)**：千万级星体粒子程序化渲染与微弱闪烁效果。

- 🚀 **科幻 HUD 交互界面 (Futuristic Sci-Fi HUD)**
  - **Header HUD**：顶部状态栏，实时 FPS 帧率监测、快搜与天体跳转。
  - **Left Navigation HUD**：左侧控制板，导航列表、轨道线切换、宇宙/行星/漫游视角切换。
  - **Right Dossier HUD**：右侧天体档案卡，详细数据展示（质量、半径、公转周期、卫星数、表面温度、大气成分、重力加速度及探索历史）。
  - **Bottom Timeline HUD**：底部时间轴控制，暂停/播放及多倍速调节。
  - **Planet Explore Overlay**：深入探索视角下的动态大气压、辐射强度与环境监测数据Overlay。

- 🎬 **电影级镜头自动巡航 (Cinematic Tour Mode)**
  - 借助 GSAP 实现光滑平顺的行星间平滑镜头平移与旋转切镜，配合音效实现全自动导览。

- 🎵 **Web Audio 程序化音效合成 (Audio Synthesizer)**
  - 基于原生 Web Audio API，实时合成深空环境音效 (Cosmic Ambient Sound) 及天体切换时的不同频率音效。

---

## 🛠️ 技术栈 (Tech Stack)

| 领域 | 技术 / 库 | 说明 |
| --- | --- | --- |
| **前端框架** | [Vue 3](https://vuejs.org/) (Composition API, `<script setup>`) | 构建响应式 HUD 界面 |
| **3D 渲染** | [Three.js](https://threejs.org/) + [Postprocessing](https://pmndrs.github.io/postprocessing/) | WebGL 场景渲染与后处理 |
| **图形着色器** | GLSL (OpenGL Shading Language) | 太阳、地球、大气层与土星环等自定义 Shader |
| **动画引擎** | [GSAP](https://greensock.com/gsap/) (GreenSock) | 镜头运动与 UI 微动画 |
| **音效处理** | Web Audio API | 程序化音效合成器 |
| **构建工具** | [Vite](https://vitejs.dev/) + [TypeScript](https://www.typescriptlang.org/) | 极速构建与类型安全 |
| **图标库** | [Lucide Vue Next](https://lucide.dev/) | 现代矢量图标库 |

---

## 📁 项目目录结构 (Project Structure)

```text
NovaSphere/
├── public/                # 静态资源
├── src/
│   ├── audio/             # Web Audio 音效合成器 (SoundSynthesizer.ts)
│   ├── components/        # HUD 组件 (Header, LeftNav, RightDossier, Timeline, Overlay)
│   ├── data/              # 太阳系天体详细数据 (planets.ts)
│   ├── engine/            # Three.js 渲染引擎核心逻辑
│   │   ├── Engine.ts          # 主引擎控制
│   │   ├── SceneManager.ts    # 场景、材质与天体创建
│   │   └── CameraManager.ts   # 镜头模式与 GSAP 巡航
│   ├── shaders/           # 各种天体与星空的 GLSL 着色器
│   ├── types/             # TypeScript 类型定义
│   ├── utils/             # 程序化纹理生成器与加载器
│   ├── App.vue            # 应用主组件
│   ├── main.ts            # 入口文件
│   └── style.css          # 全局样式与科幻 Theme 变量
├── index.html             # HTML 模版
├── package.json           # 项目依赖配置
├── tsconfig.json          # TypeScript 配置
└── vite.config.ts         # Vite 构架配置
```

---

## 🚀 快速开始 (Quick Start)

### 环境要求 (Prerequisites)
- [Node.js](https://nodejs.org/) `>= 18.0.0`
- [npm](https://www.npmjs.com/) `>= 9.0.0` (或 pnpm / yarn)

### 安装与运行 (Installation & Running)

1. **克隆项目到本地 (Clone the repository)**
   ```bash
   git clone https://github.com/sun-yun-long/NovaSphere.git
   cd NovaSphere
   ```

2. **安装依赖 (Install dependencies)**
   ```bash
   npm install
   ```

3. **启动开发服务器 (Start Development Server)**
   ```bash
   npm run dev
   ```
   启动后在浏览器访问 `http://localhost:5173` 即可开启宇宙之旅！

4. **构建生产版本 (Build for Production)**
   ```bash
   npm run build
   ```

---

## 🎮 操作指南 (User Guide)

- **鼠标拖拽 / 旋转**：按住鼠标左键拖拽旋转视角。
- **滚轮缩放**：滚动鼠标滚轮放大/缩小场景。
- **点击天体**：在 3D 视图中直接点击任意行星，即可聚焦并调出详细档案。
- **切换镜头模式**：
  - `Universe`：全景宇宙视角。
  - `Planet`：特写观察当前选中的天体。
  - `Cinematic`：开启电影级太阳系全景自动导览。

---

## 📄 开源协议 (License)

本项目基于 [MIT License](LICENSE) 开源许可。
