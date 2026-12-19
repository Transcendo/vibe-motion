// Tags share one WebGL renderer. Nothing installs a clock or replaces window.seek.
import { view } from './view.js';
import { findItem, layer, parseLayers, combination } from './layers.js';
export { catalog, createPart, view, exportGLB } from './view.js';
export { combinations, combination } from './layers.js';

let stage;
function sharedView() {
  if (!stage) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 720;
    stage = { canvas, ui: view(canvas) };
  }
  return stage;
}
const number = (el, attr, fallback) => {
  if (!el.hasAttribute(attr)) return fallback;
  const n = Number(el.getAttribute(attr));
  return Number.isFinite(n) ? n : fallback;
};
const vector = (el, attr) => el.getAttribute(attr)?.trim().split(/[ ,]+/).map(Number);

export class VibePart extends HTMLElement {
  static observedAttributes = [
    'name',
    'color',
    'tilt',
    'inner',
    'speed',
    'phase',
    'value',
    'at',
    'layers',
    'combo',
    'scale',
    'position',
    'levels'
  ];
  constructor() {
    super();
    const root = this.attachShadow({ mode: 'open' });
    const style = document.createElement('style');
    style.textContent =
      ':host{display:inline-block;width:160px;aspect-ratio:1;vertical-align:middle}canvas{display:block;width:100%;height:100%}';
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 720;
    root.append(style, canvas);
    this.ctx = canvas.getContext('2d');
    this.time = 0;
    this.parts = [];
  }
  connectedCallback() {
    this.connected = true;
    this.time = number(this, 'at', 0);
    this.rebuild();
  }
  disconnectedCallback() {
    this.connected = false;
    this.clearParts();
  }
  clearParts() {
    for (const part of this.parts) stage.ui.remove(part);
    this.parts = [];
    this.ctx.clearRect(0, 0, 720, 720);
  }
  attributeChangedCallback(key, old, next) {
    if (!this.connected || old === next) return;
    if (['value', 'at', 'levels'].includes(key)) this.seek(key === 'at' ? number(this, 'at', 0) : this.time);
    else this.rebuild();
  }
  configuration() {
    if (this.hasAttribute('layers')) return parseLayers(this.getAttribute('layers'));
    if (this.hasAttribute('combo')) return combination(this.getAttribute('combo'));
    const item = findItem(this.getAttribute('name'));
    if (!item) return [];
    const color = this.getAttribute('color');
    const list = [
      layer({
        id: item.id,
        color,
        tilt: vector(this, 'tilt'),
        position: vector(this, 'position'),
        scale: number(this, 'scale', 1),
        phase: number(this, 'phase', 0),
        speed: number(this, 'speed', 1)
      })
    ];
    const inside = findItem(this.getAttribute('inner'));
    if (inside) list.push(layer({ id: inside.id, color, position: [0, 0, 0.53], scale: 0.48 }));
    return list;
  }
  rebuild() {
    this.clearParts();
    this.layers = this.configuration();
    if (!this.layers.length) return;
    const { ui } = sharedView();
    for (const entry of this.layers) {
      const p = ui.add(entry.id, entry);
      p.group.visible = false;
      this.parts.push(p);
    }
    this.seek(this.time);
  }
  seek(t, value = vector(this, 'levels') ?? number(this, 'value', undefined)) {
    this.time = t;
    if (!this.parts.length) return;
    const { canvas, ui } = sharedView();
    const inputs = new Map();
    try {
      for (const [i, p] of this.parts.entries()) {
        p.group.visible = true;
        inputs.set(p, i === 0 && value !== undefined ? value : this.layers[i].value);
      }
      ui.seek(t, inputs);
      this.ctx.globalCompositeOperation = 'copy';
      this.ctx.drawImage(canvas, 0, 0);
    } finally {
      for (const p of this.parts) p.group.visible = false;
    }
  }
}
if (!customElements.get('vibe-part')) customElements.define('vibe-part', VibePart);
export function seekAll(t) {
  for (const part of document.querySelectorAll('vibe-part')) part.seek(t);
}
