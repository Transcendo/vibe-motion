# 3D elements

[Try the parts](https://transcendo.github.io/vibe-motion/elements/) · [中文](#中文) · [Model and PNG files](assets) · [Source](parts) · [Catalog](catalog.json)

Pick a single indicator, a piece of a mechanism or a spatial diagram. Every part has a transparent background, its own transform and a four-second cycle. It ships without a camera, title, soundtrack or timeline.

## Compose a diagram

Choose a starting arrangement, select a layer and drag it in **Move** or **Rotate** mode. Use the **+** on any card to add another copy. Clicking the card itself replaces the selection. The layers share a clock and can carry different data. Copy the HTML before leaving the page.

| Waves | Light | Data | Space |
| :---: | :---: | :---: | :---: |
| [![Two sources](examples/two-sources.png)](https://transcendo.github.io/vibe-motion/elements/?combo=two-sources) Two sources | [![Focusing light](examples/thin-lens.png)](https://transcendo.github.io/vibe-motion/elements/?combo=thin-lens) Focusing light | [![Sliding kernel](examples/convolution.png)](https://transcendo.github.io/vibe-motion/elements/?combo=convolution) Sliding kernel | [![Orbit diagram](examples/orbitals.png)](https://transcendo.github.io/vibe-motion/elements/?combo=orbitals) Orbit diagram |
| [![Wave modes](examples/compare-waves.png)](https://transcendo.github.io/vibe-motion/elements/?combo=compare-waves) Wave modes | [![Probe & mark](examples/probe.png)](https://transcendo.github.io/vibe-motion/elements/?combo=probe) Probe & mark | [![Volume scan](examples/section.png)](https://transcendo.github.io/vibe-motion/elements/?combo=section) Volume scan | [![Vector in space](examples/force.png)](https://transcendo.github.io/vibe-motion/elements/?combo=force) Vector in space |

Use a preset from [combinations.json](combinations.json) or write your own layers. Load the runtime once as shown below. This example drives two emitters out of phase.

```html
<vibe-part combo="convolution"></vibe-part>
<vibe-part layers='[
  {"id":"wavefront","position":[-0.36,0,0],"scale":0.76},
  {"id":"wavefront","position":[0.36,0,0],"scale":0.76,"phase":0.125,"color":"#ff9944"}
]'></vibe-part>
```

`layers` takes priority over `combo`, then `name`. Each entry can have `tilt` (XYZ degrees), `position` (XYZ local units), `color`, `scale`, `phase` (fraction of a four-second loop), `speed` and `value`. Four fronts are emitted per loop, so 0.125 offsets the second source by half the interval between fronts. The rings show intersecting wavefronts, without computing interference intensity.

## 40 independent parts

Click a picture for its source or the name for an animated GLB. Files in [assets](assets) also include transparent 720 × 720 PNGs. Lighting depends on your host. **Save PNG** captures the current pose. **Animated GLB** loops all unbound layers and holds manual data fixed. If every layer is fixed, you get a static model.

| Measurement | Mechanics | Waves | Optics |
| :---: | :---: | :---: | :---: |
| [![Leader pin](assets/leader-pin.png)](parts/leader-pin.js) [leader-pin](assets/leader-pin.glb) | [![XYZ axes](assets/axes.png)](parts/axes.js) [axes](assets/axes.glb) | [![Wavefronts](assets/wavefront.png)](parts/wavefront.js) [wavefront](assets/wavefront.glb) | [![Convex lens](assets/lens.png)](parts/lens.js) [lens](assets/lens.glb) |
| [![Dimension line](assets/dimension.png)](parts/dimension.js) [dimension](assets/dimension.glb) | [![Force arrow](assets/vector.png)](parts/vector.js) [vector](assets/vector.glb) | [![Travelling wave](assets/travel-wave.png)](parts/travel-wave.js) [travel-wave](assets/travel-wave.glb) | [![Converging rays](assets/focus-rays.png)](parts/focus-rays.js) [focus-rays](assets/focus-rays.glb) |
| [![Scale cursor](assets/ruler.png)](parts/ruler.js) [ruler](assets/ruler.glb) | [![Angle gauge](assets/angle.png)](parts/angle.js) [angle](assets/angle.glb) | [![Standing wave](assets/standing-wave.png)](parts/standing-wave.js) [standing-wave](assets/standing-wave.glb) | [![Triangular prism](assets/prism.png)](parts/prism.js) [prism](assets/prism.glb) |
| [![Section plane](assets/section-plane.png)](parts/section-plane.js) [section-plane](assets/section-plane.glb) | [![Rotation arrow](assets/torque.png)](parts/torque.js) [torque](assets/torque.glb) | [![Parabolic path](assets/projectile.png)](parts/projectile.js) [projectile](assets/projectile.glb) | [![Refraction](assets/refraction.png)](parts/refraction.js) [refraction](assets/refraction.glb) |

| Matter | Computing |
| :---: | :---: |
| [![Particle cluster](assets/nucleus.png)](parts/nucleus.js) [nucleus](assets/nucleus.glb) | [![Matrix tiles](assets/matrix.png)](parts/matrix.js) [matrix](assets/matrix.glb) |
| [![Orbit tracer](assets/orbit.png)](parts/orbit.js) [orbit](assets/orbit.glb) | [![Kernel window](assets/kernel.png)](parts/kernel.js) [kernel](assets/kernel.glb) |
| [![Bond length](assets/bond.png)](parts/bond.js) [bond](assets/bond.glb) | [![Signal node](assets/neuron.png)](parts/neuron.js) [neuron](assets/neuron.glb) |
| [![Double helix](assets/double-helix.png)](parts/double-helix.js) [double-helix](assets/double-helix.glb) | [![Attention links](assets/attention.png)](parts/attention.js) [attention](assets/attention.glb) |

| Tracking | Signal | Spatial | Mechanical |
| :---: | :---: | :---: | :---: |
| [![Scan ring](assets/scan-ring.png)](parts/scan-ring.js) [scan-ring](assets/scan-ring.glb) | [![Signal bars](assets/equalizer.png)](parts/equalizer.js) [equalizer](assets/equalizer.glb) | [![Gimbal](assets/gimbal.png)](parts/gimbal.js) [gimbal](assets/gimbal.glb) | [![Iris](assets/iris.png)](parts/iris.js) [iris](assets/iris.glb) |
| [![Lock corners](assets/lock-corners.png)](parts/lock-corners.js) [lock-corners](assets/lock-corners.glb) | [![Charge cells](assets/cell-bank.png)](parts/cell-bank.js) [cell-bank](assets/cell-bank.glb) | [![Split cube](assets/voxel.png)](parts/voxel.js) [voxel](assets/voxel.glb) | [![Spur gear](assets/gear.png)](parts/gear.js) [gear](assets/gear.glb) |
| [![Arc meter](assets/arc-meter.png)](parts/arc-meter.js) [arc-meter](assets/arc-meter.glb) | [![Flow arrows](assets/chevrons.png)](parts/chevrons.js) [chevrons](assets/chevrons.glb) | [![Layer stack](assets/layer-stack.png)](parts/layer-stack.js) [layer-stack](assets/layer-stack.glb) | [![Coil spring](assets/spring.png)](parts/spring.js) [spring](assets/spring.glb) |
| [![Crosshair](assets/crosshair.png)](parts/crosshair.js) [crosshair](assets/crosshair.glb) | [![Data link](assets/data-link.png)](parts/data-link.js) [data-link](assets/data-link.glb) | [![Wire globe](assets/wire-globe.png)](parts/wire-globe.js) [wire-globe](assets/wire-globe.glb) | [![Rotor](assets/rotor.png)](parts/rotor.js) [rotor](assets/rotor.glb) |

## Drop one part into HTML

Use the gallery's **Runtime JS** link, or run `npm ci && npm run build:elements` at the repository root. Copy `dist/vibe-elements.js` beside your HTML. It contains Three.js and the parts, runs offline and requires WebGL 2. Load it once.

```html
<script src="./vibe-elements.js"></script>
<vibe-part name="scan-ring" inner="wire-globe" color="#39efdb"
           tilt="18 14 -8" at="2.15" style="width:160px"></vibe-part>
```

Place the tag inside your own stage. In the existing `window.seek(t)` call `Vibe3D.seekAll(t)` once with time in seconds. All tags share a WebGL renderer. They hold their pose until the host changes the time. Use CSS to position them. Use `color`, `tilt` (XYZ degrees), `speed` (multiplier) and `phase` (turns) to restyle and retime. The optional `inner` part sits in front, scaled to 48%.

Use `part.seek(t, value)` for live data. A scalar in [0, 1] controls parts marked `"input": "value"` in the catalog. The equalizer takes 13 levels, the matrix 16 row-major levels and the attention links five weights. Pass an array or set a space-separated `levels` attribute. Without data the controls use illustrative motion.

| Part | Meaning of the input |
| --- | --- |
| `angle` | 0 to 180 degrees from +X |
| `refraction` | 0 to 70 degrees from the normal, with `sin(out) = sin(in) / 1.5` |
| `kernel` | Set `i / 8` to choose a stop, with `i` from 0 to 8. The path reverses at the end of each row. |
| `standing-wave` | 0 and 1 are opposite signed extrema. At 0.5 the string is flat. |
| `projectile` | Fraction of flight time under constant vertical acceleration |
| `focus-rays` | Adjusts the chosen focal distance in a thin-lens diagram. The lens mesh is illustrative. |

Orbit and cluster shapes are schematic. The attention links show supplied weights without running a model. The scanning plane is an overlay and leaves geometry intact.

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

All factories expose `group`, `period`, `seek(t, input?)`, `setColor(hex)` and `dispose()`. The local origin is the centre. The front faces +Z. Prefer `createPart(id, options)` from [index.js](index.js) when choosing by ID. For customized geometry, regenerate GLBs with `node elements/export.mjs out/elements`. Build PNGs after `npm run build` with `node elements/posters.mjs out/elements`. For the eight combinations, append `--combinations` to either export command. Open `dist/vibe-elements.html` to use the offline picker.

The [project MIT license](../LICENSE) applies to the source and assets. Retain the [Three.js notice](THREE-LICENSE.txt) when distributing the runtime.

## 中文

[打开组合示例](https://transcendo.github.io/vibe-motion/elements/?lang=zh&combo=convolution) · [下载离线版](https://transcendo.github.io/vibe-motion/dist/vibe-elements.html)

先选单件，点卡片右上角的「＋」叠加下一层。直接点卡片会换掉整个组合。右侧可切换当前层、单独移动、缩放、调色、旋转和设置相位。支持重复添加同一件。离开页面前请复制代码保存设置。

| 想讲什么 | 从哪个组合开始 | 可以改哪里 |
| --- | --- | --- |
| [卷积滑窗](https://transcendo.github.io/vibe-motion/elements/?lang=zh&combo=convolution) | matrix + kernel | 选择窗口层，手动切换 9 个格位。矩阵层可输入按行排列的 16 个数。 |
| [双波源](https://transcendo.github.io/vibe-motion/elements/?lang=zh&combo=two-sources) | wavefront × 2 | 移动一个波源或改变相位，观察波前相交。这里没有计算干涉强度。 |
| [透镜聚焦](https://transcendo.github.io/vibe-motion/elements/?lang=zh&combo=thin-lens) | lens + focus-rays | 选择光束层调焦距。采用薄透镜示意，不根据透镜外形反推焦距。 |
| [轨道示意](https://transcendo.github.io/vibe-motion/elements/?lang=zh&combo=orbitals) | nucleus + orbit × 3 | 分别调整三条轨道的方向。用于结构示意，不代表电子的真实路径。 |
| [空间矢量](https://transcendo.github.io/vibe-motion/elements/?lang=zh&combo=force) | axes + vector | 转动箭头改变方向，用手动数值控制长度。 |
| [体素扫描](https://transcendo.github.io/vibe-motion/elements/?lang=zh&combo=section) | voxel + section-plane | 移动扫描参考面，示意切面位置，不执行布尔切割。 |
| [行波与驻波](https://transcendo.github.io/vibe-motion/elements/?lang=zh&combo=compare-waves) | travel-wave + standing-wave | 并排比较行波和驻波。驻波两端和中间两个波节始终不动。 |
| [探测与标注](https://transcendo.github.io/vibe-motion/elements/?lang=zh&combo=probe) | wire-globe + leader-pin | 把引线移到要强调的位置，文字由已有画面提供。 |

[打开元件库](https://transcendo.github.io/vibe-motion/elements/?lang=zh) · [扫描环叠加经纬球](https://transcendo.github.io/vibe-motion/elements/?lang=zh&id=scan-ring&inner=wire-globe)

每件都可以单独使用。点击上表的图看源码，点击名称取带动画的 GLB。[assets](assets) 目录还提供同名透明 PNG。网格、背景和文字只出现在预览页面。

- **放进网页或已有镜头**。下载一次运行库，和自己的 HTML 放到同一目录。在元件库点「复制代码」，把标签放到目标位置。运行库脚本只需引入一次。原有的 `window.seek(t)` 里加一行 `Vibe3D.seekAll(t)` 即可跟随场景时间。组件自身不开计时器。
- **做小型组合**。使用 `<vibe-part combo="thin-lens"></vibe-part>` 或设置 `layers`。PNG 保存当前姿态，GLB 保留没有手动指定数值的图层动画。全部固定时会导出静态 GLB。
- **放进已有 Three.js 场景**。只取 `kit.js` 和一个 `parts/*.js` 文件，按上面示例使用场景自己的灯光、相机与时间轴。坐标原点在中心，正面朝向 +Z。
- **在 Blender 中再编辑**。直接导入单个 GLB。网格保留可编辑节点，弹簧用形态键改变螺距。机械元件采用示意尺寸。
