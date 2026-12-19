/**
 * Deterministic 3D-to-2D engineering callouts & collision-free leader lines.
 *
 * Designed for 3D mechanical teardowns, hardware product promos, and architecture exploded views
 * (works with Three.js `projScreenMatrix.elements`, custom WebGL2 cameras, or 2D anchors).
 * Pairs with `runtime/print.js` so every 3D part label gets a hidden DOM twin checked by `lint`.
 */

import { clamp, easeOutCubic } from './easing.js';

/**
 * Projects a 3D world point [x, y, z] through a standard 4x4 column-major viewProjection matrix
 * (identical layout to WebGL / Three.js `Matrix4.elements`) into screen pixel coordinates.
 */
export function projectMat4(point3, m, width = 1920, height = 1080) {
  const [x, y, z] = point3;
  const cx = m[0] * x + m[4] * y + m[8] * z + m[12];
  const cy = m[1] * x + m[5] * y + m[9] * z + m[13];
  const cz = m[2] * x + m[6] * y + m[10] * z + m[14];
  const cw = m[3] * x + m[7] * y + m[11] * z + m[15];
  if (cw <= 1e-6) {
    return { x: width * 0.5, y: height * 0.5, ndcZ: 2, visible: false };
  }
  const invW = 1 / cw;
  const ndcX = cx * invW;
  const ndcY = cy * invW;
  const ndcZ = cz * invW;
  return {
    x: (ndcX * 0.5 + 0.5) * width,
    y: (0.5 - ndcY * 0.5) * height,
    ndcZ,
    visible: ndcZ >= -1 && ndcZ <= 1
  };
}

/**
 * Solves deterministic, non-overlapping left/right rail label positions inside the 8% safe area.
 * Input items: [{ id, x, y, side?: 'left' | 'right' | 'auto', progress?: number, ... }]
 */
export function layoutCallouts(
  items,
  {
    width = 1920,
    height = 1080,
    marginX = Math.round(width * 0.09),
    minY = Math.round(height * 0.13),
    maxY = Math.round(height * 0.87),
    minGap = 88,
    shelfLength = 44
  } = {}
) {
  const buckets = { left: [], right: [] };

  items.forEach((item, index) => {
    if (item.visible === false || (item.progress ?? 1) <= 0) return;
    const side =
      item.side === 'left' || item.side === 'right'
        ? item.side
        : item.x < width * 0.5
          ? 'left'
          : 'right';
    buckets[side].push({
      ...item,
      index,
      side,
      anchorX: item.x,
      anchorY: item.y,
      labelY: clamp(item.y, minY, maxY)
    });
  });

  for (const side of ['left', 'right']) {
    const list = buckets[side];
    if (!list.length) continue;

    // Stable deterministic sort by projected vertical position, tie-broken by original index
    list.sort((a, b) => a.anchorY - b.anchorY || a.index - b.index);

    const span = Math.max(1, maxY - minY);
    const gap = list.length > 1 ? Math.min(minGap, span / (list.length - 1)) : minGap;

    // Forward pass: push down colliding neighbours
    list[0].labelY = Math.max(minY, list[0].labelY);
    for (let i = 1; i < list.length; i++) {
      if (list[i].labelY < list[i - 1].labelY + gap) {
        list[i].labelY = list[i - 1].labelY + gap;
      }
    }

    // Backward pass: pull back inside bottom safe margin while preserving spacing
    if (list[list.length - 1].labelY > maxY) {
      list[list.length - 1].labelY = maxY;
      for (let i = list.length - 2; i >= 0; i--) {
        if (list[i].labelY > list[i + 1].labelY - gap) {
          list[i].labelY = list[i + 1].labelY - gap;
        }
      }
    }

    const railX = side === 'left' ? marginX : width - marginX;
    const dir = side === 'left' ? 1 : -1;
    for (const entry of list) {
      entry.labelY = clamp(entry.labelY, minY, maxY);
      entry.textX = railX;
      entry.align = side === 'left' ? 0 : 1;
      entry.shelfStartX = railX;
      entry.elbowX = railX + dir * shelfLength;
    }
  }

  return [...buckets.left, ...buckets.right].sort((a, b) => a.index - b.index);
}

/**
 * Binds engineering callouts to a `runtime/print.js` printer so leader lines and text render
 * deterministically on Canvas while registering DOM twins for `vibe-motion lint`.
 */
export function createCalloutRig(
  printer,
  specs,
  {
    width = 1920,
    height = 1080,
    titleSize = 30,
    detailSize = 20,
    titleColor = '#FFFFFF',
    detailColor = 'rgba(255,255,255,0.72)',
    lineColor = 'rgba(255,255,255,0.55)',
    dotColor = '#FF541A',
    lineWidth = 2,
    minGap = 92
  } = {}
) {
  const entries = specs.map((s) => ({
    ...s,
    titleLine: printer.line(s.title, { weight: 700, tracking: 0.01 }),
    detailLine: s.detail ? printer.line(s.detail, { weight: 500, tracking: 0.02 }) : null
  }));

  function render(anchorsById) {
    const active = [];
    for (const e of entries) {
      const state = anchorsById[e.id];
      if (!state || state.visible === false) continue;
      const p = clamp(state.progress ?? 1);
      if (p <= 0.01) continue;
      if (state.title) printer.setText(e.titleLine, state.title);
      if (state.detail && e.detailLine) printer.setText(e.detailLine, state.detail);
      active.push({ ...e, x: state.x, y: state.y, side: state.side ?? e.side, progress: p });
    }

    const placed = layoutCallouts(active, { width, height, minGap });
    const { ctx } = printer;

    for (const item of placed) {
      const k = easeOutCubic(item.progress);
      ctx.save();
      ctx.globalAlpha = k;
      ctx.strokeStyle = lineColor;
      ctx.lineWidth = lineWidth;

      // Leader path: 3D projected anchor -> elbow -> horizontal label shelf
      const ex = item.anchorX + (item.elbowX - item.anchorX) * k;
      const ey = item.anchorY + (item.labelY - item.anchorY) * k;
      const sx = item.anchorX + (item.shelfStartX - item.anchorX) * k;

      ctx.beginPath();
      ctx.moveTo(item.anchorX, item.anchorY);
      ctx.lineTo(ex, ey);
      if (k > 0.65) ctx.lineTo(sx, ey);
      ctx.stroke();

      ctx.fillStyle = dotColor;
      ctx.beginPath();
      ctx.arc(item.anchorX, item.anchorY, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      if (k >= 0.35) {
        const textPad = item.side === 'left' ? -12 : 12;
        const tx = clamp(item.textX - textPad, 96, width - 96);
        printer.print(item.titleLine, tx, item.labelY - 8, titleSize, titleColor, {
          align: item.align
        });
        if (item.detailLine) {
          printer.print(item.detailLine, tx, item.labelY + detailSize + 4, detailSize, detailColor, {
            align: item.align
          });
        }
      }
    }

    return placed;
  }

  return { render };
}
