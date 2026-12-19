# Ecosystem Bridges & Permissive 3D / Motion Resource Index

**Core rule: Do not reinvent wheels that mature MIT / CC0 ecosystems already solve.**

`vibe-motion` owns the **deterministic capture & QA layer** (`window.seek(t)` frame clock, `runtime/print.js` + `runtime/callout.js` collision-safe typography, headless DOM `lint`, 6-frame `sheet` review, and `audio/mix.mjs` sample-exact `48 kHz` scoring). Whenever a video needs complex 3D CAD parts, glTF mechanical assemblies, math formulas, charts, or UI icons, plug proven permissive libraries and asset repositories directly into `window.seek(t)`.

---

## 1. Deterministic `window.seek(t)` Bridges for Existing Open-Source Wheels

> **Offline / CI Rule**: For local projects or templates, vendor ESM bundles locally (or copy from `node_modules`) rather than relying on live CDN fetches during headless offline rendering.

### A. Three.js + `.glb` / `.gltf` Mechanical Exploded Views (MIT)

Never hand-write raw WebGL matrix boilerplate when dismantling multi-part 3D hardware, gears, engines, or gadgets. Load a multi-node `.glb` in **Three.js**, step `AnimationMixer.setTime(t)` deterministically, and feed projected part anchors into `./runtime/callout.js`:

```js
import * as THREE from './vendor/three.module.js';
import { GLTFLoader } from './vendor/GLTFLoader.js';
import { seg, easeInOutCubic } from './runtime/easing.js';
import { createPrinter } from './runtime/print.js';
import { createCalloutRig, projectMat4 } from './runtime/callout.js';

// 1. Deterministic explosion & animation inside window.seek(t)
const vpMatrix = new THREE.Matrix4();

window.seek = (t) => {
  const open = easeInOutCubic(seg(t, S.beats.explode, S.beats.explode + 1.6));
  const close = easeInOutCubic(seg(t, S.beats.assemble, S.beats.assemble + 1.4));
  const spread = open * (1 - close);

  // Move each mechanical sub-assembly deterministically from restPosition + explodeVector * spread
  for (const part of parts) {
    part.node.position.copy(part.restPos).addScaledVector(part.explodeDir, spread * S.spreadMm);
  }
  if (mixer) mixer.setTime(t); // Pure random-access seek when reset/evaluated cleanly

  camera.position.set(Math.sin(t * 0.35) * 4.2, 2.1, Math.cos(t * 0.35) * 4.2);
  camera.lookAt(0, 0, 0);
  camera.updateMatrixWorld(true);
  renderer.render(scene, camera);

  // 2. Project 3D part anchors to 2D collision-free callout leader lines (lint-verified!)
  vpMatrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
  printer.clear('rgba(0,0,0,0)'); // Clear transparent 2D HUD overlay canvas above WebGL canvas
  const anchors = {};
  for (const part of parts) {
    const worldPos = part.node.getWorldPosition(new THREE.Vector3());
    anchors[part.id] = {
      ...projectMat4(worldPos.toArray(), vpMatrix.elements, 1920, 1080),
      progress: spread
    };
  }
  callouts.render(anchors);
};
```

### B. Parametric Mechanical CAD Parts → `.glb` (MIT / Apache-2.0)

LLMs score dramatically higher on **parametric hard-surface engineering geometry** (involute gears, bearings, springs, enclosures, linkages) than freehand organic meshes:

| Library | License | Best Use Case in `vibe-motion` |
| :--- | :---: | :--- |
| **`@jscad/modeling`** | MIT | Lightweight pure-JS CSG booleans, extrusions, gears, brackets, and mechanical linkages directly in Node or browser. |
| **`manifold-3d`** | Apache-2.0 | Fast, guaranteed-watertight WASM Boolean CSG for cutaways and cross-sections (e.g., slicing an engine cylinder open at `t = 4.0s`). |
| **`replicad`** | MIT | OpenCascade WASM B-rep CAD kernel (CadQuery-style fillets, chamfers, STEP/glTF export) for manufacturing-grade gizmo teardowns. |
| **Built-in `switch-3d/glb.js`** | MIT | Reference zero-dependency binary `.glb` exporter with animated translation + morph targets (`node export.mjs model.glb`), directly importable into **Blender**. |

### C. 2D Timeline, Math, Code & Icon Wheels

| Library | License | How to Lock to `window.seek(t)` |
| :--- | :---: | :--- |
| **Anime.js (v4)** | MIT | Build timeline with `autoplay: false`, then call `timeline.seek(t * 1000)` inside `window.seek(t)`. Works on JS objects, SVG, and Three.js vectors. |
| **KaTeX** | MIT | Render math expressions once at boot, draw/reveal deterministically, and keep bounding boxes visible to `vibe-motion lint`. |
| **D3 (`d3-scale`, `d3-shape`, `d3-interpolate`)** | ISC | Pure mathematical scales, curves, and interpolators—100% deterministic inside `seek(t)`. |
| **Shiki** | MIT | Pre-tokenize syntax-highlighted code blocks for product CLI/SDK launch trailers and Vibe Coding explainers. |
| **Lucide / Simple Icons** | ISC / CC0 | Crisp SVG UI & brand icons for architecture diagrams and product promos. |

---

## 2. Curated Permissive 3D, PBR & Visual Asset Index (Direct Lookup)

Before modeling complex assemblies from scratch, search or pull from these **permissive, commercial-safe** repositories:

| Resource Hub | License | What to Pull for Product Promos, Explainers & 3D Teardowns |
| :--- | :---: | :--- |
| **[Khronos `glTF-Sample-Assets`](https://github.com/KhronosGroup/glTF-Sample-Assets)** | CC0 / CC-BY (per model) | Industry-standard PBR `.glb`/`.gltf` mechanical & optical models (Antique Camera, ToyCar, Gearbox/Engine test assemblies, BoomBox) with clean node hierarchies. *Check each model folder's `README`/license.* |
| **[Poly Haven](https://polyhaven.com/)** | **CC0 1.0** | Studio softbox HDRIs, brushed aluminum / brass / anodized steel PBR textures, and industrial 3D props—zero attribution friction. |
| **[ambientCG](https://ambientcg.com/)** | **CC0 1.0** | 2,000+ public-domain PBR materials (machined metal, PCB solder mask, carbon fiber, matte PBT plastic, optical glass). |
| **[Kenney 3D Assets](https://kenney.nl/assets/category:3D)** | **CC0 1.0** | Clean modular hardware, space/robotics kits, conveyors, and geometric blocks ideal for stylized interactive system explainers. |
| **[NASA 3D Resources](https://github.com/nasa/NASA-3D-Resources)** | Public Domain | Satellites, rovers, robotic arms, thrusters, and orbital mechanisms in `.glb`/`.stl`/`.obj` for aerospace & physics explainers. |
| **[Smithsonian Open Access 3D](https://3d.si.edu/)** | **CC0 1.0** | High-precision museum scans of historical mechanical clocks, telegraph mechanisms, aviation instruments, and scientific apparatus. |
| **[McMaster-Carr](https://www.mcmaster.com/) *(CAD Reference)*** | Check terms for redistribution | Standard engineering STEP dimensions (gears, screws, springs, bearings) for accurate mechanical proportions when authoring parametric CAD scripts (do not redistribute proprietary CAD files inside MIT packages). |

---

## 3. License Redlines (Pitfalls to Avoid)

`vibe-motion` is **100% MIT** and safe for commercial production. Agents MUST check these traps before adding third-party code or assets:

- **❌ DO NOT bundle GSAP**: Although free under Webflow, GSAP uses a proprietary "No Charge" license with a non-compete restriction against animation tools/builders—**not** MIT-compatible. Use `runtime/easing.js` or **Anime.js (MIT)** instead.
- **❌ DO NOT commit `CC-BY-NC` or `CC-BY-ND` Sketchfab/Thingiverse models**: Non-Commercial (`NC`) and No-Derivatives (`ND`) assets break commercial MIT compatibility. Stick to **CC0**, **MIT**, **ISC**, **Apache-2.0**, or **CC-BY** (with attribution recorded in the project `README`).
- **⚠️ Understand External Video Framework Boundaries**: Remotion uses a source-available license requiring paid company seats above 3 team members; Manim is MIT (Community Edition) in Python. Feel free to interoperate with them (e.g., embedding a `vibe-motion` MP4/GLB clip or porting Manim color/camera idioms), without introducing non-MIT runtime dependencies into `vibe-motion`.
