# 🎄 3D Interactive NaiLong (奶龙) Christmas Tree

An interactive 3D Christmas Tree web experience built with **HTML5, CSS3, and Three.js (ES Modules)** — zero build tools required. Instead of pine needles, **30 NaiLong (奶龙) character ornaments** form an ascending conical spiral set in a moonlit snowy winter landscape with a 3D snowman, selective HDR bloom, continuous 360° heart particle fireworks, exclusive voice blessings, and smooth background music ducking.

🔗 **Live Demo:** [https://nailong-christmas-tree.vercel.app/](https://nailong-christmas-tree.vercel.app/)

---

## ✨ Features

- **30 NaiLong Spiral Ornaments (`NaiLong-1` – `NaiLong-30`)**
  - Arranged bottom-to-top in 6 conical spiral tiers (`8, 7, 6, 4, 3, 2`) around a warm-lit central trunk and translucent glowing cone veil, topped with NaiLong #30 (彩蛋奶龙) beneath the star topper.
  - Camera-facing billboard alignment with gentle idle bobbing, hover highlight scaling (`1.12x`), visited star markers, and a live `0 / 30` blessing progress pill.
- **Festive Winter 3D Scene & Selective HDR Bloom**
  - **Snow Terrain & Rings:** Undulating 3D snowfield with moonlit blue-white shading, twinkling snow glints, warm tree-base reflection, concentric golden floor rings, and seamless horizon fog (`THREE.FogExp2`).
  - **Cute 3D Snowman:** Procedural snowman beside the tree featuring a tilted top hat with holly leaves & berries, red-and-gold knitted scarf, carrot nose, coal smile/buttons, twig arms, and gentle sway animation.
  - **Tree Decorations:** Radiant extruded 3D star topper, twin golden/champagne spiral light ribbons studded with `176` twinkling fairy bulbs, `48` pulsing diamond & sphere pendants, falling snow, and rising golden bokeh rendered with `EffectComposer` + `UnrealBloomPass`.
- **360° Heart Particle Fireworks**
  - Object-pooled (`2400` particles) multi-color heart bursts launching continuously across the surrounding `360°` night sky, oriented toward the scene center with dual-tone & rainbow palettes, glittering trails, and extra celebratory salvos on entry or clicking a NaiLong.
- **Blessing Overlay & Audio Ducking**
  - Clicking any NaiLong smoothly focuses the camera, opens a frosted midnight-gold glassmorphic blessing card with a typewriter text reveal from `assets/texts/nailong_scripts.md`, and plays its matching `voice-{i}.mp3`.
  - Web Audio `GainNode` (with `HTMLAudioElement` fallback) smoothly ducks the looping Christmas BGM (`0.45 → 0.10 → 0.45`) during voice playback and includes a spinning vinyl BGM toggle button.
- **Cross-Platform Controls**
  - Desktop mouse drag/wheel zoom and mobile single-finger orbit/two-finger pinch via `OrbitControls` with damping, constrained polar angles, `< 5px` tap-vs-drag detection (with multi-touch pinch guard), and automatic rotation resume after `2.5s`.

---

## 📁 Project Structure

```text
Nailong-Christmas-Tree/
├── index.html                          # Entry page, Three.js importmap, welcome & blessing modals, HUD
├── css/
│   └── style.css                       # Midnight glassmorphism theme, responsive layout, animations
├── js/
│   └── main.js                         # 3D scene, runtime cutout processor, raycasting, fireworks, audio ducking
└── assets/
    ├── audios/
    │   └── Bobby Helms - Jingle Bell Rock (Lyrics).mp3
    ├── images/
    │   └── NaiLong-1.png ... NaiLong-30.png
    ├── texts/
    │   └── nailong_scripts.md          # 30 indexed blessing messages
    └── voices/
        └── voice-1.mp3 ... voice-30.mp3
```

---

## 🛠️ Tech Stack

- **3D Rendering:** [Three.js](https://threejs.org/) `0.170.0` via ES Module importmap (`cdn.jsdelivr.net`)
  - `OrbitControls`
  - `EffectComposer`, `RenderPass`, `UnrealBloomPass`, `OutputPass`
- **Frontend:** Vanilla HTML5, CSS3 (`backdrop-filter` glassmorphism), ES2022 JavaScript
- **Audio:** HTML5 Audio + Web Audio API (`AudioContext` / `GainNode` ducking)

---

## 🚀 Run Locally

Because the app uses ES Modules and `fetch()` for `assets/texts/nailong_scripts.md`, serve the folder over any local static HTTP server (rather than opening `file://` directly):

```bash
# Using Python
python -m http.server 8000

# Or using Node.js
npx serve .
```

Then visit `http://localhost:8000` (or the port printed by `serve`).

---

## ▲ Deployment (Vercel)

This project requires **no build command** and outputs directly from the repository root:

- **Framework Preset:** `Other`
- **Build Command:** *(empty)*
- **Output Directory:** *(empty / `./`)*

Live deployment: [https://nailong-christmas-tree.vercel.app/](https://nailong-christmas-tree.vercel.app/)
