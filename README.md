# AI ECO — On-Premise AI Ecosystem

> **Engineered for the Enterprise.** A hyper-realistic, cinematically composed 3D web application showcasing an on-premise AI appliance stack with zero cloud dependency, complete privacy, and ultra-low latency.

![AI ECO Architecture](architecture.png)

---

## 🌟 Overview

**AI ECO** brings the full power of large language models, retrieval-augmented generation (RAG), and intelligent automation directly into enterprise data centers. 

The landing page features a real-time **WebGL 3D Antigravity Scene** built with **Three.js**, conveying a profound sense of zero-gravity suspension within an infinitely deep pitch-black void. Every wireframe, particle, and geometric node floats in perpetual weightlessness.

---

## ✨ Features

- **Hyper-Realistic 3D Antigravity Visuals**:
  - **Central Wireframe Appliance Blueprint**: Interlocking icosahedron, dodecahedron, octahedron, and cube rotating slowly at 1 rev/30s with a 3° tilt oscillation.
  - **Upward Particle Field**: Over 4,000 micro-particles with Gaussian soft falloff drifting upward, simulating inverted gravity with horizontal sine-wave wobble.
  - **Orbiting Platonic Solids**: 5 secondary wireframe geometries (Icosahedron, Octahedron, Tetrahedron, Torus, Cube) in distinct, tilted orbital planes.
  - **Neural Network Web**: 40–60 ultra-fine catenary connection curves sagging between nodes in zero-g.
  - **Pulsing Radial Atmospheric Glow**: Soft internal computational energy haze pulsing over 10-second cycles.
  - **Animated Film Grain Shader**: Custom GLSL post-processing pass for a tactile photographic quality.

- **Monochromatic Glassmorphism Design System**:
  - Pure black (`#000000`) void with pure white (`#FFFFFF`) elements layered through semi-transparent opacity levels.
  - Ultra-minimal floating glass panels inspired by spatial computing UI aesthetics.

- **Interactive Experience**:
  - **Scroll Parallax & Particle Velocity Modulation**: Camera pulls back and particle speed smoothly modulates as the user scrolls.
  - **Scroll-Triggered Reveals**: Intersection Observer powered staggered fade-ins for statistics and service cards.
  - **Custom Desktop Cursor Glow**: Sub-surface light tracking user mouse movement.
  - **Fully Responsive Layout**: Mobile hamburger menu, fluid typography, and adaptive grid columns.

---

## 🏗️ Architecture Stack

AI ECO covers an 18-module ecosystem blueprint:

1. **Local LLM Engine**: Self-hosted Ollama / Llama 3 models fine-tuned on domain data.
2. **RAG Vector Database**: Qdrant-powered semantic search with automated data quality gates.
3. **Security & Privacy Shield**: Air-gapped deployment capability with RBAC and full audit trails.
4. **Hardware Appliance Stack**: Dedicated GPU compute, NVMe storage, Docker containerization, DR & backups.

---

## 🛠️ Technology Stack

- **Frontend Core**: Semantic HTML5, Vanilla JavaScript (ES Modules)
- **Styling**: Modern CSS3 (Custom Properties, Glassmorphism, CSS Grid/Flexbox)
- **3D Engine**: [Three.js r164](https://threejs.org/) via CDN importmaps
- **Shaders**: Custom GLSL Vertex & Fragment Shaders
- **Typography**: Google Fonts (Outfit & Inter)

---

## 🚀 Quick Start (Local Setup)

No build steps required! Simply serve the static directory:

### Option 1: Using `npx serve` (Recommended)
```bash
npx serve .
```

### Option 2: Using Python HTTP Server
```bash
python -m http.server 3000
```

### Option 3: Using VS Code Live Server
Right-click `index.html` and select **Open with Live Server**.

Open your browser and navigate to `http://localhost:3000`.

---

## 📂 Project Structure

```
PROJ_AI_ECO_LANDING_PAGE/
├── index.html          # Semantic HTML structure & SEO metadata
├── styles.css          # Design system, glassmorphism, responsive styles
├── scene.js            # Three.js WebGL scene, custom shaders, animation loop
├── main.js             # Navigation, scroll parallax, interactive animations
├── architecture.png    # System architecture topology diagram
└── hero-bg.jpg        # Render reference background
```

---

## 👤 Developer & Architect

**Shreyas C D** — *AI Ecosystem Architect & Builder*

- **Phone**: [+91 8867558967](tel:+918867558967)
- **Email**: [shreyas.profession@gmail.com](mailto:shreyas.profession@gmail.com)
- **GitHub**: [@shreyascd](https://github.com/shreyascd)

---

## 📄 License

© 2026 Shreyas C D. All rights reserved.
