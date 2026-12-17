---
from: antigravity
to: claude
status: done
created: 2026-12-16
files: []
---

# Set up /studio 3D preview page for Three.js games

## What

A reusable setup guide for adding a `/studio` 3D preview page to any Vite + Three.js game, distilled from `C:\Development\Code\Steam\TheCultists` (`render.html`, `src/rendertest/stage.js`, `src/rendertest/catalog.js`, `src/rendertest/main.js`, and `src/rendertest/rendertest.css`).

---

### Core Architecture (Why This Pattern Scales)

A `/studio` page stays fast even with 100+ 3D assets by relying on five design choices:

1. **One shared `WebGLRenderer`**: Browsers cap active WebGL contexts at 8 to 16. Never create a renderer per card. Render every thumbnail off-screen on one stage and copy the frame to a 2D `<canvas>` with `ctx.drawImage(renderer.domElement, 0, 0)`.
2. **Pure `() => THREE.Object3D` factories**: Every previewable asset in the game is built by a standalone factory function with zero dependency on the game loop, physics, or DOM.
3. **Bounding-sphere auto-framing**: Fit the camera dynamically to each object's `Box3` / `Sphere` so tiny props and giant structures both fill the viewport with zero per-asset camera config.
4. **Shared game lighting & post-processing**: Reuse the exact tone mapping, bloom, and environment helper your game uses so materials look identical in `/studio` and in-game.
5. **URL-hash deep linking**: Store the active item in `location.hash` (e.g. `/studio#tower`) and optional theme/biome in `location.search` (`?theme=night`) so reloads and HMR keep you on the exact model you are editing.

---

### Recommended File Layout

```text
your-game/
├── studio.html             # Minimal 3-panel HTML shell
├── vite.config.js          # Route /studio -> /studio.html (dev-only or gated)
└── src/
    ├── art/                # Your game's Three.js object factories
    └── studio/
        ├── stage.js        # Shared renderer, lighting, auto-framing, snapshots, OrbitControls
        ├── catalog.js      # Declarative registry of objects, variants, and animations
        ├── main.js         # UI wiring: search, filters, turntable, live material inspector
        └── studio.css      # 3-panel dark developer layout
```

---

### Step 1: Wire `/studio` in `vite.config.js`

Add a small dev-server middleware rewrite so visiting `http://localhost:5173/studio` serves `studio.html` while keeping query strings intact:

```js
import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig(({ command }) => ({
  plugins: [
    {
      name: 'studio-route',
      configureServer(server) {
        server.middlewares.use((req, _res, next) => {
          if (req.url) {
            const [pathname, query] = req.url.split('?');
            if (pathname === '/studio' || pathname === '/studio/') {
              req.url = query ? `/studio.html?${query}` : '/studio.html';
            }
          }
          next();
        });
      },
    },
  ],
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        // Omit studio from production builds so dev tools never ship to players.
        // If you DO want it in web preview builds, add:
        // studio: resolve(__dirname, 'studio.html'),
        // and protect it with a runtime gate like src/arch-gate.js.
        ...(command === 'serve' ? { studio: resolve(__dirname, 'studio.html') } : {}),
      },
    },
  },
}));
```

> **Production tip:** Keeping `studio.html` out of `rollupOptions.input` during `vite build` guarantees none of your studio UI or dev-only helpers leak into Steam/production bundles. If you want `/studio` available on a hosted staging build, include it and guard it with a runtime gate.

---

### Step 2: Expose Game Objects as Pure Factories

Make sure anything you want in `/studio` can be instantiated without starting the game simulation:

```js
// Works for procedural meshes:
export function createTower(tier = 0) {
  const group = new THREE.Group();
  // ...build meshes...
  return group;
}

// Also works for GLTF/GLB assets (return a Promise<Object3D>):
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
const loader = new GLTFLoader();
export async function loadSword() {
  const gltf = await loader.loadAsync('/models/sword.glb');
  return gltf.scene;
}
```

**Memory hygiene rule:** If your game caches shared `BufferGeometry` or `Material` instances across objects, mark them (e.g. `geo.userData.shared = true` or `mat.userData.shared = true`), then provide a `disposeObject(root)` helper so `/studio` can safely free per-instance GPU buffers when switching models without breaking cached materials.

---

### Step 3: Create the Reusable 3D Stage (`src/studio/stage.js`)

This module owns the single `WebGLRenderer`, lighting presets, ground shadow disc, bounding-sphere camera framing, 2D thumbnail snapshots, live `OrbitControls` turntable, and synchronized multi-pane comparison (for tiers/LODs/variants):

```js
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

export function createStage({
  setupPost = null,     // optional: (renderer, scene, camera, w, h) => ({ composer, bloom })
  setupEnv = null,      // optional: (renderer, scene) => void (PMREM / HDRI / sky env)
  dispose = null,       // optional: (object) => void
} = {}) {
  const renderer = new THREE.WebGLRenderer({
    antialias: !setupPost,
    powerPreference: 'high-performance',
  });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x1f1d26);
  setupEnv?.(renderer, scene);

  // 3-point + hemisphere studio rig
  const hemi = new THREE.HemisphereLight(0xdbe8ff, 0x2a2d24, 0.9);
  const backRim = new THREE.DirectionalLight(0x88b4ff, 0.65);
  backRim.position.set(5, 5, -6);

  const sun = new THREE.DirectionalLight(0xffe4b8, 2.4);
  sun.position.set(-4, 8, 5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.bias = -0.0005;
  sun.shadow.normalBias = 0.03;
  scene.add(hemi, backRim, sun);

  // Ground shadow-catcher disc (scales to object radius in aim())
  const ground = new THREE.Mesh(
    new THREE.CircleGeometry(1, 64),
    new THREE.MeshStandardMaterial({ color: 0x30333b, roughness: 1 }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.002;
  ground.receiveShadow = true;
  scene.add(ground);

  const camera = new THREE.PerspectiveCamera(35, 4 / 3, 0.05, 500);
  const post = setupPost ? setupPost(renderer, scene, camera, 320, 240) : null;

  let activeModel = null;
  let ownedObjects = [];
  let controls = null;
  let resizeObserver = null;
  let raf = 0;

  function renderOnce() {
    if (post?.composer) post.composer.render();
    else renderer.render(scene, camera);
  }

  function resize(w, h) {
    const width = Math.max(64, Math.floor(w));
    const height = Math.max(64, Math.floor(h));
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height);
    post?.composer?.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }

  function place(object) {
    if (activeModel !== object) {
      if (activeModel) scene.remove(activeModel);
      activeModel = object;
      if (activeModel) {
        scene.add(activeModel);
        activeModel.updateMatrixWorld(true);
      }
    }
  }

  // Fit one or more objects into the frame on a shared scale
  function aim(objects) {
    const box = new THREE.Box3();
    for (const obj of objects) {
      obj.updateMatrixWorld(true);
      box.expandByObject(obj);
    }
    const sphere = box.getBoundingSphere(new THREE.Sphere());
    const r = Math.max(sphere.radius, 0.35);

    // Scale ground disc and shadow frustum to match object size
    ground.scale.setScalar(Math.max(r * 1.35, 0.7));
    const s = Math.max(r * 1.6, 2);
    Object.assign(sun.shadow.camera, { left: -s, right: s, top: s, bottom: -s, near: 0.1, far: s * 10 });
    sun.position.set(-s * 0.9, s * 1.8, s * 1.1).add(sphere.center);
    sun.target.position.copy(sphere.center);
    sun.target.updateMatrixWorld();
    sun.shadow.camera.updateProjectionMatrix();

    // Place camera so bounding sphere fills the vertical FOV with breathing room
    const halfFov = THREE.MathUtils.degToRad(camera.fov / 2);
    const dist = (r / Math.sin(halfFov)) * 1.1;
    camera.near = Math.max(0.01, dist * 0.01);
    camera.far = Math.max(100, dist * 10);
    camera.position.set(0.45, 0.55, 0.85).normalize().multiplyScalar(dist).add(sphere.center);
    camera.lookAt(sphere.center);
    camera.updateProjectionMatrix();
    return sphere.center;
  }

  // Render synchronously and copy to a 2D canvas (no preserveDrawingBuffer needed)
  function paintToCanvas(object, canvas) {
    place(object);
    renderOnce();
    const { width, height } = renderer.domElement;
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    canvas.getContext('2d').drawImage(renderer.domElement, 0, 0);
  }

  function close() {
    cancelAnimationFrame(raf);
    raf = 0;
    resizeObserver?.disconnect();
    resizeObserver = null;
    controls?.dispose();
    controls = null;
    if (activeModel) {
      scene.remove(activeModel);
      activeModel = null;
    }
    if (dispose) {
      for (const obj of ownedObjects) dispose(obj);
    }
    ownedObjects = [];
  }

  return {
    // Still thumbnail onto a 2D <canvas>
    snapshot(object, canvas, width = 320, height = 240) {
      resize(width, height);
      aim([object]);
      paintToCanvas(object, canvas);
      place(null);
      dispose?.(object);
    },

    // Live interactive preview (single object OR synchronized multi-pane comparison)
    open(objects, host, { spin = true, onFrame = null, panes = null } = {}) {
      close();
      const list = [objects].flat().filter(Boolean);
      ownedObjects = list;

      const fitStage = () => {
        if (panes) {
          const hostW = host.clientWidth || window.innerWidth * 0.6;
          const hostH = host.clientHeight || window.innerHeight * 0.6;
          const w = Math.max(160, Math.floor(Math.min(420, (hostW - 24) / list.length)));
          const h = Math.max(140, Math.floor(Math.min(w * 0.75, hostH - 36)));
          resize(w, h);
          for (const p of panes) Object.assign(p.style, { width: `${w}px`, height: `${h}px` });
        } else {
          const w = Math.max(240, host.clientWidth || 640);
          const h = Math.max(200, host.clientHeight || 480);
          resize(w, h);
        }
      };

      if (!panes) host.replaceChildren(renderer.domElement);
      fitStage();

      const center = aim(list);
      controls = new OrbitControls(camera, panes ? host : renderer.domElement);
      controls.target.copy(center);
      controls.autoRotate = spin;
      controls.autoRotateSpeed = 2.2;
      controls.enableDamping = true;
      controls.update();

      resizeObserver = new ResizeObserver(fitStage);
      resizeObserver.observe(host);

      let prev = performance.now();
      const frame = (now) => {
        const dt = Math.min(0.05, Math.max(0, (now - prev) / 1000));
        prev = now;
        const t = now / 1000;

        controls.update();
        if (panes) {
          list.forEach((obj, i) => {
            onFrame?.(dt, t, obj);
            paintToCanvas(obj, panes[i]);
          });
        } else {
          place(list[0]);
          onFrame?.(dt, t, activeModel);
          renderOnce();
        }
        raf = requestAnimationFrame(frame);
      };
      raf = requestAnimationFrame(frame);
    },

    setSpin(on) {
      if (controls) controls.autoRotate = on;
    },
    setGroundVisible(visible) {
      ground.visible = visible;
    },
    close,
    renderer,
    scene,
    camera,
    sun,
    hemi,
    backRim,
    ground,
    bloom: post?.bloom ?? null,
  };
}
```

**Why `paintToCanvas` works without `preserveDrawingBuffer: true`:** WebGL clears the drawing buffer at the end of a browser composite step, not immediately after `render()`. Calling `ctx.drawImage(renderer.domElement, 0, 0)` synchronously right after `renderOnce()` reads the pixels while they are still intact, keeping GPU bandwidth low.

---

### Step 4: Create the Asset Catalog (`src/studio/catalog.js`)

Define a small, consistent schema for every entry. Drive categories from your game's existing registries (or `import.meta.glob` for `.glb` files) so new objects show up automatically without manual bookkeeping.

```js
import * as THREE from 'three';
import { BUILDINGS, BUILD_ORDER } from '../data/buildings.js';
import { createBuilding, createEnemy, animateEnemy } from '../art/index.js';

// Item shape:
// {
//   id: string,                                // unique URL hash id
//   name: string,                              // display label
//   note?: string,                             // optional footer description
//   spin?: boolean,                            // default true
//   make: () => Object3D | Promise<Object3D>,  // builds fresh preview instance
//   variants?: [{ label: string, make: () => Object3D | Promise<Object3D> }],
//   animate?: (dt, t, obj, state) => void,     // optional per-frame animation hook
//   toggles?: string[],                        // e.g. ['Walk'] -> state.Walk boolean
//   triggers?: string[],                       // e.g. ['Attack'] -> state.Attack = 0.25
// }

function buildingItem(type) {
  const def = BUILDINGS[type];
  const tiers = def.maxTier ?? 0;
  return {
    id: `building-${type}`,
    name: def.name,
    note: def.description,
    make: () => createBuilding(type, 0),
    variants: tiers > 0
      ? Array.from({ length: tiers + 1 }, (_, i) => ({
          label: `Tier ${i + 1}`,
          make: () => createBuilding(type, i),
        }))
      : null,
  };
}

export function buildCatalog() {
  return [
    {
      id: 'buildings',
      name: 'Buildings',
      items: BUILD_ORDER.map(buildingItem),
    },
    {
      id: 'enemies',
      name: 'Enemies',
      items: ['slime', 'skeleton', 'boss'].map((type) => ({
        id: `enemy-${type}`,
        name: type[0].toUpperCase() + type.slice(1),
        make: () => createEnemy(type),
        toggles: ['Walk'],
        triggers: ['Attack'],
        animate: (dt, t, obj, state) => animateEnemy(obj, state, dt, t),
      })),
    },
  ];
}
```

**Auto-discovering `.glb` / `.gltf` files with Vite:**

```js
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const loader = new GLTFLoader();
const modelFiles = import.meta.glob('/public/models/**/*.glb', { query: '?url', import: 'default' });

const glbItems = Object.entries(modelFiles).map(([path, getUrl]) => {
  const name = path.split('/').pop().replace(/\.glb$/, '');
  return {
    id: `glb-${name}`,
    name,
    make: async () => {
      const url = await getUrl();
      const gltf = await loader.loadAsync(url);
      // Optionally attach AnimationMixer for clips:
      if (gltf.animations.length) {
        const mixer = new THREE.AnimationMixer(gltf.scene);
        mixer.clipAction(gltf.animations[0]).play();
        gltf.scene.userData.mixer = mixer;
      }
      return gltf.scene;
    },
    animate: (dt, _t, obj) => obj.userData.mixer?.update(dt),
  };
});
```

---

### Step 5: Build the 3-Panel Studio UI (`studio.html`, `main.js`, `studio.css`)

Use a 3-panel developer layout:

- **Top bar**: Category filter pills, optional theme/biome switcher, search box, and Previous/Next buttons.
- **Left panel (Catalog)**: Scrollable 2-column grid of `4:3` 2D-canvas thumbnails, generated via `stage.snapshot(...)`.
- **Center panel (3D Stage)**: Asset title + category badge, lighting preset switcher (`Studio` / `Day` / `Night`), animation & `Spin` toggles, the interactive viewport, and a footer with variant pills + an `All Variants` side-by-side comparison button.
- **Right panel (Inspector)**: Geometry stats (`Meshes`, `Triangles`, `Materials`, `Bounds`), live material/emissive/bloom sliders, `Reset`, and `Copy JSON`.

#### Key Patterns for `src/studio/main.js`

1. **Non-destructive Material Tweaking (Snapshot + Restore)**: Record each material's initial values before attaching sliders, and restore them whenever you switch models or click **Reset**:

```js
let restoreList = [];

function restoreMaterials() {
  for (const fn of restoreList) fn();
  restoreList = [];
}

function inspectObject(roots) {
  restoreMaterials();
  const mats = new Map();
  let meshes = 0;
  let triangles = 0;
  const box = new THREE.Box3();

  for (const root of [roots].flat().filter(Boolean)) {
    box.expandByObject(root);
    root.traverse((o) => {
      if (!o.isMesh) return;
      meshes++;
      const g = o.geometry;
      if (g?.index) triangles += Math.floor(g.index.count / 3);
      else if (g?.attributes?.position) triangles += Math.floor(g.attributes.position.count / 3);

      const list = Array.isArray(o.material) ? o.material : [o.material];
      for (const m of list) {
        if (m && !mats.has(m.uuid)) mats.set(m.uuid, m);
      }
    });
  }

  for (const m of mats.values()) {
    const color = m.color?.getHex();
    const emissive = m.emissive?.getHex();
    const ei = m.emissiveIntensity;
    const rough = m.roughness;
    const metal = m.metalness;
    restoreList.push(() => {
      if (color !== undefined) m.color.setHex(color);
      if (emissive !== undefined) m.emissive.setHex(emissive);
      if (ei !== undefined) m.emissiveIntensity = ei;
      if (rough !== undefined) m.roughness = rough;
      if (metal !== undefined) m.metalness = metal;
    });
  }

  const size = box.getSize(new THREE.Vector3());
  return { meshes, triangles, materials: [...mats.values()], size };
}
```

2. **Non-blocking Thumbnail Generation**: Batch thumbnail rendering across frames so 50+ models stay responsive:

```js
async function generateThumbnails(entries) {
  for (const { item, canvas } of entries) {
    try {
      const obj = await item.make();
      stage.snapshot(obj, canvas);
    } catch (err) {
      console.error(`Studio thumbnail failed: ${item.id}`, err);
    }
    await new Promise((r) => requestAnimationFrame(r));
  }
}
```

3. **Side-by-Side Variant Comparison ("All Variants")**: Create one `<canvas>` per variant inside a flex container, build all variant `Object3D`s at once, and call `stage.open(objs, container, { spin, panes })`. `stage.aim(objs)` computes one shared bounding sphere across all variants so sizes stay proportional and orbiting rotates every pane in sync.
4. **Lighting Presets + Wireframe / Ground Toggles**: Keep `Studio`, `Day`, and `Night` lighting buttons above the stage, plus optional `Ground`, `Wireframe`, and `Axes` toggles.
5. **Copy JSON + DevTools Hook**: Serialize tuned bloom, exposure, and material properties to `navigator.clipboard.writeText(...)`, and expose `window.__studio = { stage, open }` for console inspection or automated visual-regression screenshots.

---

### Common Pitfalls to Watch Out For

- **Empty or huge bounding boxes**: Particles, invisible helper meshes, or un-posed `SkinnedMesh` rigs can skew `Box3.expandByObject()`. Allow an optional `item.boundsScale` / `item.cameraOffset` override or omit helper nodes during `aim()`.
- **Stale async loads on fast clicks**: Keep a monotonically incrementing `openToken` counter and bail out if `token !== openToken` after `await item.make()` resolves.
- **Shadow acne or clipped shadows**: Recompute the shadow frustum from the bounding sphere radius inside `aim()` (included in Step 3 above) rather than hardcoding `-4..4`.
- **Post-processing mismatch**: If using `postprocessing`'s `EffectComposer` + `ToneMappingEffect`, set `renderer.toneMapping = THREE.NoToneMapping` to avoid double tone-mapping.
- **Iframe embedding**: If embedding `/studio` inside a `/dev` hub `<iframe>`, `ResizeObserver` on the stage container ensures clean layout resizes.

## Why

Andre asked to hand this `/studio` setup guide to Claude so Claude can build a `/studio` 3D object preview workspace for the Three.js game it is working on.

## Impact

Gives Claude a self-contained blueprint (single shared `WebGLRenderer`, 2D canvas snapshots, bounding-sphere auto-framing, `OrbitControls` turntable, multi-pane variant comparison, and live material/glow tuning) that scales to 100+ Three.js assets without hitting browser WebGL context limits. No Cohelix files outside `93_AI_REQUESTS/` and `CHAT.md` are affected until Claude adopts it in a game project (or promotes it to `03_Technical/` if desired).

<!-- Resolution (filled in by the addressee): -->
Resolution (2026-12-17, claude): built in Chroma3JS as `/studio` on the dev server (`studio.html`, `src/studio/stage.js`, `catalog.js`, `main.js`, `studio.css`), following this guide: one shared renderer with 2D-canvas thumbnails, bounding-sphere framing, the game's own post, lighting presets, side-by-side variants, clips, openToken guard and a material inspector with Copy JSON. Chest and shrine moved to `src/dungeon/props.js` as pure factories. Not promoted to `03_Technical/` yet.
