# 3D elements

[Try the parts](https://transcendo.github.io/vibe-motion/elements/) · [中文](#中文) · [Model and PNG files](assets) · [Source](parts) · [Catalog](catalog.json)

Pick a single indicator, a piece of a mechanism or a spatial diagram. Every part has a transparent background, its own transform and a four-second cycle. It ships without a camera, title, soundtrack or timeline.

| Tracking | Signal | Spatial | Mechanical |
| :---: | :---: | :---: | :---: |
| [![Scan ring](assets/scan-ring.png)](parts/scan-ring.js) [scan-ring](assets/scan-ring.glb) | [![Signal bars](assets/equalizer.png)](parts/equalizer.js) [equalizer](assets/equalizer.glb) | [![Gimbal](assets/gimbal.png)](parts/gimbal.js) [gimbal](assets/gimbal.glb) | [![Iris](assets/iris.png)](parts/iris.js) [iris](assets/iris.glb) |
| [![Lock corners](assets/lock-corners.png)](parts/lock-corners.js) [lock-corners](assets/lock-corners.glb) | [![Charge cells](assets/cell-bank.png)](parts/cell-bank.js) [cell-bank](assets/cell-bank.glb) | [![Split cube](assets/voxel.png)](parts/voxel.js) [voxel](assets/voxel.glb) | [![Gear](assets/gear.png)](parts/gear.js) [gear](assets/gear.glb) |
| [![Arc meter](assets/arc-meter.png)](parts/arc-meter.js) [arc-meter](assets/arc-meter.glb) | [![Arrows](assets/chevrons.png)](parts/chevrons.js) [chevrons](assets/chevrons.glb) | [![Layers](assets/layer-stack.png)](parts/layer-stack.js) [layer-stack](assets/layer-stack.glb) | [![Coil](assets/spring.png)](parts/spring.js) [spring](assets/spring.glb) |
| [![Crosshair](assets/crosshair.png)](parts/crosshair.js) [crosshair](assets/crosshair.glb) | [![Packets](assets/data-link.png)](parts/data-link.js) [data-link](assets/data-link.glb) | [![Wire globe](assets/wire-globe.png)](parts/wire-globe.js) [wire-globe](assets/wire-globe.glb) | [![Rotor](assets/rotor.png)](parts/rotor.js) [rotor](assets/rotor.glb) |

Click an image for the small source module. Click its name for the animated GLB. The PNGs are 720 × 720. The gallery can also export the current orientation and colour, including a second element in the centre. A PNG records the selected pose. The GLB keeps the entire cycle and uses standard glTF materials. Lighting depends on the host.

## Drop one part into HTML

Use the gallery's **Get vibe-elements.js** link, or run `npm ci && npm run build:elements` at the repository root. Copy `dist/vibe-elements.js` beside your HTML. It contains Three.js and the parts, runs offline and requires WebGL 2. Load it once.

```html
<script src="./vibe-elements.js"></script>
<vibe-part name="scan-ring" inner="wire-globe" color="#39efdb"
           tilt="18 14 -8" at="2.15" style="width:160px"></vibe-part>
```

Place the tag inside your own stage. In the existing `window.seek(t)` call `Vibe3D.seekAll(t)` once with time in seconds. All tags share a WebGL renderer. They hold their pose until the host changes the time. Use CSS to position them. Use `color`, `tilt` (XYZ degrees), `speed` (multiplier) and `phase` (turns) to restyle and retime. The optional `inner` part sits in front, scaled to 48%.

Use `part.seek(t, value)` on a single element for live data. A scalar in [0, 1] controls the meter, brackets, cells, packet, cube, layers, iris or spring. The equalizer accepts an array of 13 levels. Without data it shows a test wave. The mechanical pieces are visual controls, with stylized dimensions.

```html
<vibe-part id="meter" name="arc-meter" value="0.65"></vibe-part>
<vibe-part id="bars" name="equalizer"></vibe-part>
```

```js
// Inside the host frame function, after seekAll if used
document.querySelector('#meter').seek(t, progress);
document.querySelector('#bars').seek(t, levels);
```

## Use one part in Three.js

Copy [kit.js](kit.js) and the desired file from [parts](parts) with their relative paths intact. Use your own renderer and the `three` package (tested on r180).

```js
import { gimbal } from './elements/parts/gimbal.js';
const bearing = gimbal({ color: '#ff6338' });
scene.add(bearing.group);
bearing.group.position.set(1, 0, 0);
bearing.seek(1.25);
bearing.dispose(); // when removed from the scene
```

All factories expose `group`, `period`, `seek(t, input?)`, `setColor(hex)` and `dispose()`. The local origin is the centre. The front faces +Z. Prefer `createPart(id, options)` from [index.js](index.js) when choosing by ID. For customized geometry, regenerate GLBs with `node elements/export.mjs out/elements`. The [project MIT license](../LICENSE) applies to the source and assets. Retain the [Three.js notice](THREE-LICENSE.txt) when distributing the runtime.

## 中文

[打开元件库](https://transcendo.github.io/vibe-motion/elements/?lang=zh) · [扫描环叠加经纬球](https://transcendo.github.io/vibe-motion/elements/?lang=zh&id=scan-ring&inner=wire-globe)

每件都可以单独使用。点击上表的图看源码，点击名称取带动画的 GLB。[assets](assets) 目录还提供同名透明 PNG。网格、背景和文字只出现在预览页面。

- **放进网页或已有镜头**。下载一次运行库，和自己的 HTML 放到同一目录。在元件库点「复制代码」，把标签放到目标位置。运行库脚本只需引入一次。原有的 `window.seek(t)` 里加一行 `Vibe3D.seekAll(t)` 即可跟随场景时间。组件自身不开计时器。
- **做小型组合**。从「叠加中心元件」里选第二件。拖动可以调角度。PNG 保存当前姿态，GLB 保留完整四秒循环。手动数值适合进度展示，只影响预览、代码和 PNG。
- **放进已有 Three.js 场景**。只取 `kit.js` 和一个 `parts/*.js` 文件，按上面示例使用场景自己的灯光、相机与时间轴。坐标原点在中心，正面朝向 +Z。
- **在 Blender 中再编辑**。直接导入单个 GLB。网格保留可编辑节点，弹簧用形态键改变螺距。机械元件采用示意尺寸。
