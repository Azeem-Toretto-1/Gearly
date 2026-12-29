<!-- ===================== HERO BANNER ===================== -->

<p align="center">
  <img src="./Screenshots/readme-banner.png" alt="GEARLY — Gear Up. Game On." width="100%" />
</p>

<h1 align="center">🎮 G E A R L Y</h1>

<h3 align="center">GEAR UP. GAME ON.</h3>

<p align="center">
  <strong>Beyond Traditional Showcases. Into an Interactive 3D Gaming Showroom.</strong>
</p>

<p align="center">
  A continuous, scroll-driven 3D luxury gaming showroom built with Next.js, React Three Fiber, GSAP, and Lenis — combining architectural storytelling, interactive hardware inspection, and Web Audio atmosphere.
</p>

<br />

<p align="center">
  <a href="https://gearlyofficial.netlify.app/">
    <img src="https://img.shields.io/badge/🚀_EXPLORE_LIVE_DEMO-C6FF3D?style=for-the-badge&labelColor=08090D" alt="Live Demo" />
  </a>
  <a href="https://github.com/Azeem-Toretto-1/Gearly">
    <img src="https://img.shields.io/badge/⭐_SOURCE_CODE-181717?style=for-the-badge&logo=github&logoColor=white" alt="GitHub Repository" />
  </a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-16.5-black?style=flat-square&logo=next.js" alt="Next.js" />
  <img src="https://img.shields.io/badge/React-19.3-61DAFB?style=flat-square&logo=react" alt="React" />
  <img src="https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Three.js-0.188-black?style=flat-square&logo=threedotjs" alt="Three.js" />
  <img src="https://img.shields.io/badge/GSAP-3.15-88CE02?style=flat-square&logo=greensock&logoColor=black" alt="GSAP" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-4.3-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
</p>

---

## 🌌 About The Project

**GEARLY** reimagines how gaming hardware is presented on the web by transforming the entire homepage into one continuous, single-canvas 3D luxury showroom.

Instead of static product grids, visitors experience a choreographed architectural journey:

1. **Staged Opening Sequence** — The floating pill Navbar expands first, followed by a WebGL2 `LightRays` atmosphere, the centered Hero reveal, and a smooth `"WELCOME TO GEARLY"` transition as the 3D showroom emerges behind it.
2. **Animated Glass Entrance** — Scrolling guides the camera toward the glass facade while hinge-pivoted double glass doors swing open automatically.
3. **Six Hardware Stations** — The camera glides smoothly through a dark obsidian gallery (complete with reception, lounge, wall art, and lighting), pausing to orbit **Gaming PC**, **PlayStation 5**, **Gaming Keyboard**, **Gaming Mouse**, **Xbox & PlayStation**, and **Xbox Controller** with animated 3D feature callouts and drag-to-inspect controls.
4. **Cinematic Conclusion** — The journey ends at a monolithic `GEARLY` wordmark wall, transitioning into an interactive radial-glow brand wordmark and responsive footer.

<p align="center">
  <strong>Not just a website. An experience.</strong>
</p>

## 🎬 Experience GEARLY

<p align="center">
  <a href="https://gearlyofficial.netlify.app/">
    <img src="https://img.shields.io/badge/OPEN_LIVE_WEBSITE-Explore_GEARLY-C6FF3D?style=for-the-badge&labelColor=08090D" alt="Explore GEARLY" />
  </a>
</p>

🌐 **Live Website:** https://gearlyofficial.netlify.app/

💻 **GitHub Repository:** https://github.com/Azeem-Toretto-1/Gearly

---

## 📸 Project Showcase

A visual walkthrough of the GEARLY showroom experience.

### 01 — 🏠 Hero Experience

Staged opening sequence with floating pill navigation, WebGL2 `LightRays`, and `Oxanium` + `Corinthia` + `Inter` typography.

<p align="center">
  <img src="./Screenshots/Hero.png" width="100%" alt="GEARLY Hero Experience" />
</p>

### 02 — ✨ Welcome & Entrance

Centered `"WELCOME TO GEARLY"` reveal as the showroom emerges behind it, leading into the hinge-animated double glass doors.

<p align="center">
  <img src="./Screenshots/Welcome%20%26%20Entrance.png" width="100%" alt="Welcome and Showroom Entrance" />
</p>

### 03 — 🏬 The Showroom

Dark obsidian architectural gallery outfitted with a functional reception desk, lounge area, wall art, and restrained cyan/lime accents.

<p align="center">
  <img src="./Screenshots/Showroom.png" width="100%" alt="GEARLY 3D Showroom" />
</p>

### 04 — 🎮 Product Showcase

Six dedicated hardware platforms featuring forward-facing camera orbits, animated 3D connector callouts, and mouse drag-to-inspect rotation.

<p align="center">
  <img src="./Screenshots/Product%20Showcase.png" width="100%" alt="GEARLY Product Showcase" />
</p>

### 05 — 🌌 GEARLY Ending

Monolithic `GEARLY` wordmark wall leading into the cursor-reactive radial wordmark and footer.

<p align="center">
  <img src="./Screenshots/Gealry%20Ending.png" width="100%" alt="GEARLY Cinematic Ending" />
</p>

### 06 — 📱 Responsive Experience

Adaptive camera framing, scaled 3D feature callout cards, and animated mobile navigation drawer across phone, tablet, and desktop viewports.

<p align="center">
  <img src="./Screenshots/Responsive%20Experience.png" width="100%" alt="GEARLY Responsive Experience" />
</p>

---

## ✨ Core Features

| Feature | Description |
|---|---|
| 🏬 **Continuous 3D Showroom** | Single-canvas dark obsidian architectural gallery with reception, lounge, wall art, and `GEARLY` wordmark wall. |
| 🚪 **Animated Glass Entrance** | Runtime hinge-pivoted double glass doors that swing open smoothly as the scroll camera approaches `z = 0`. |
| 🎥 **Scroll-Driven Camera Rig** | Lenis + GSAP `ScrollTrigger` synchronized `useFrame` camera choreography with controlled orbits at each station. |
| 🔍 **3D Feature Callouts & Drag** | Sequential animated `<Line>` + `<Html>` feature callouts and damped pointer drag-to-rotate inspection on every product. |
| 🎧 **Ambient Sound Experience** | Opt-in Web Audio API ambient soundscape (OFF by default) with smooth gain fades and automatic tab-visibility pause/resume. |
| 🖱️ **Custom GPU Cursor** | `requestAnimationFrame`-driven custom cursor with interactive expansion, `DRAG` mode on 3D targets, and automatic mobile disablement. |
| 🍔 **Animated Navigation** | Scroll-aware floating pill Navbar with 3D letter-swap hover effects and smooth hamburger-to-`X` mobile drawer transitions. |
| ⚡ **Performance Engineered** | Draco + WebP GLB compression (`28.87 MB → 1.51 MB`), progressive station preloading, Z-distance culling, and offscreen frameloop pausing. |
| 📱 **Responsive Engineering** | Aspect-aware camera orbit scaling and compact mobile callout framing across desktop, tablet, and narrow mobile screens. |

---

## 🛠️ Technology Stack

### Core Framework

| Technology | Role |
|---|---|
| **Next.js 16.5 (App Router + Turbopack)** | Application framework, static optimization, metadata, `sitemap.xml`, and `robots.txt` |
| **React 19.3** | Component architecture and concurrent rendering |
| **TypeScript 5** | Strict static typing across 3D rigs, configs, and UI |
| **Tailwind CSS 4.3** | Design tokens (`#08090D`, `#111319`, `#191C24`, `#C6FF3D`, `#79DCE8`) and responsive styling |

### 3D, Audio & Animation

| Technology | Role |
|---|---|
| **Three.js 0.188 & React Three Fiber 9.8** | Single shared WebGL `<Canvas>` and declarative 3D scene graph |
| **@react-three/drei 10.7** | `useGLTF` preloading, procedural `Environment` / `Lightformer`, `Line`, `Html`, and `Text` |
| **GSAP 3.15 & @gsap/react** | ScrollTrigger choreography, Navbar entrance/reverse timelines, and radial wordmark tracking |
| **Framer Motion 15** | Mobile drawer open/close transitions, hamburger-to-`X` morph, and HUD reveals |
| **Lenis 1.3** | Smooth scrolling synchronized with GSAP's ticker |
| **Web Audio API** | Synthesized ambient showroom soundscape with zero external audio bundle weight |
| **Lucide React** | Crisp SVG iconography |

---

## ⚙️ Technical Highlights

- **Single Shared WebGL `<Canvas>`**: Eliminates multi-context GPU overhead by rendering the exterior, double-door entrance, architectural interior, and all six product stations inside one persistent R3F scene, pausing `frameloop` when scrolled to the footer.
- **GLB Asset Pipeline (`gltf-transform`)**: Compressed six core `.glb` assets with Draco geometry and WebP textures (reducing `28.87 MB` down to `1.51 MB`, ~`94.8%` reduction) while preserving mesh separation for the double-door hinges and converting opaque PC glass into smoked tempered glass at runtime.
- **Zero-Re-render Frame Loop**: Camera interpolation, door swing angles, drag damping, and Z-distance culling (`38m`) run directly via refs inside `useFrame`, avoiding React state churn during scrolling.
- **Accessibility & Reduced Motion**: Honors `prefers-reduced-motion` across Lenis, GSAP, Framer Motion, WebGL2 `LightRays`, `CustomCursor`, and `AmbientSoundToggle`, with keyboard focus rings and semantic landmarks.

---

## 💻 Run Locally

### Prerequisites

- **Node.js** 18+
- **npm**
- **Git**

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/Azeem-Toretto-1/Gearly.git

# 2. Navigate into the project
cd Gearly

# 3. Install dependencies
npm install

# 4. Start the development server
npm run dev
```

Open `http://localhost:3000` in your browser.

For a local production build:

```bash
npm run build
npm run start
```

---

## 🎯 What This Project Demonstrates

- **3D Web Architecture**: Building and optimizing a multi-station React Three Fiber showroom without multi-canvas bottlenecks.
- **Animation Engineering**: Coordinating Lenis smooth scroll, GSAP `ScrollTrigger`, Framer Motion HUDs, and `useFrame` 3D rigs in a single cohesive timeline.
- **Performance Optimization**: Applying Draco + WebP GLB compression, progressive model preloading, GPU texture warm-up, and offscreen culling.
- **UI/UX Craft**: Designing a restrained dark-obsidian interface with responsive 3D callouts, custom cursor states, and opt-in Web Audio atmosphere.

---

## 👨‍💻 Meet The Developer

<p align="center">
  <strong>AZEEM MALIK</strong>
  <br />
  Frontend Developer | Creative Web Developer
  <br /><br />
  Passionate about building modern web experiences, interactive interfaces, and creative 3D projects.
</p>

<p align="center">
  <a href="https://github.com/Azeem-Toretto-1">
    <img src="https://img.shields.io/badge/GitHub-Explore_My_Work-181717?style=for-the-badge&logo=github&logoColor=white" alt="GitHub Profile" />
  </a>
  <a href="https://gearlyofficial.netlify.app/">
    <img src="https://img.shields.io/badge/Live_Project-GEARLY-C6FF3D?style=for-the-badge&logo=googlechrome&logoColor=black" alt="Live Project" />
  </a>
</p>

---

<h3 align="center">🎮 GEARLY — GEAR UP. GAME ON.</h3>

<p align="center">
  ⭐ If you like this project, consider giving the repository a star!
</p>
