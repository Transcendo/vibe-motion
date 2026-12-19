// A page can have many independent layers without spending one WebGL context
// on every icon. Each element keeps its own transparent 2D backing canvas.
// No timer is started and no host playback function is replaced.
import { view } from './view.js';
import { catalog } from './index.js';
export { catalog, createPart, view, exportGLB } from './view.js';

let stage;
function sharedView() {
  if (!stage) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 720;
    stage = { canvas, ui: view(canvas) };
  }
  return stage;
}
const find = (id) => catalog.find((item) => item.id === id);
const number = (el, attr, defaultValue) => {
  if (!el.hasAttribute(attr)) return defaultValue;
  const n = Number(el.getAttribute(attr));
  return Number.isFinite(n) ? n : defaultValue;
};

export class VibePart extends HTMLElement {
  static observedAttributes = ['name', 'color', 'tilt', 'inner', 'speed', 'phase', 'value', 'at'];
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
    if (key === 'color') {
      for (const part of this.parts) part.setColor(next || '#39efdb');
      this.seek(this.time);
    } else if (key === 'value' || key === 'at') this.seek(key === 'at' ? number(this, 'at', 0) : this.time);
    else this.rebuild();
  }
  rebuild() {
    this.clearParts();
    const item = find(this.getAttribute('name'));
    if (!item) return;
    const { ui } = sharedView();
    const color = this.getAttribute('color') || '#39efdb';
    const angles = (this.getAttribute('tilt') || '').split(/[ ,]+/).map(Number);
    const tilt = angles.length === 3 && angles.every(Number.isFinite) ? angles : item.tilt;
    this.parts.push(
      ui.add(item.id, { color, tilt, speed: number(this, 'speed', 1), phase: number(this, 'phase', 0) })
    );
    const inside = find(this.getAttribute('inner'));
    if (inside)
      this.parts.push(ui.add(inside.id, { color, tilt: inside.tilt, position: [0, 0, 0.53], scale: 0.48 }));
    this.seek(this.time);
  }
  seek(t, value = number(this, 'value', undefined)) {
    this.time = t;
    if (!this.parts.length) return;
    const { canvas, ui } = sharedView();
    try {
      for (const p of this.parts) p.group.visible = true;
      ui.seek(t, new Map([[this.parts[0], value]]));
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
