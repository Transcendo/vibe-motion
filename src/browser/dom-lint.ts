import path from 'node:path';
import { LintIssue, LintReport } from '../types.js';
import { openSceneSession } from './cdp-session.js';

export async function lintScene(sceneHtmlPath: string): Promise<LintReport> {
  const absPath = path.resolve(sceneHtmlPath);
  const errors: LintIssue[] = [];
  const warnings: LintIssue[] = [];

  let session;
  try {
    session = await openSceneSession(absPath);
  } catch (err) {
    errors.push({
      severity: 'error',
      code: 'RUNTIME_ERROR',
      message: err instanceof Error ? err.message : String(err)
    });
    return {
      ok: false,
      scenePath: absPath,
      meta: null,
      checkedTimestamps: [],
      errors,
      warnings
    };
  }

  try {
    const { meta } = session;

    const contractState = await session.evaluate<{
      hasMeta: boolean;
      hasSeek: boolean;
    }>('({ hasMeta: Boolean(window.__SCENE_META__), hasSeek: typeof window.seek === "function" })');

    if (!contractState.hasMeta) {
      errors.push({
        severity: 'error',
        code: 'INVALID_META',
        message: 'window.__SCENE_META__ is missing on the scene page.'
      });
    }
    if (!contractState.hasSeek) {
      errors.push({
        severity: 'error',
        code: 'MISSING_SEEK',
        message: 'window.seek(t) function is missing on the scene page.'
      });
      return {
        ok: false,
        scenePath: absPath,
        meta,
        checkedTimestamps: [],
        errors,
        warnings
      };
    }

    // Build deterministic inspection timestamps: keyframes + start/mid/end
    const rawTimes = new Set<number>([
      0.1,
      ...meta.keyframes,
      Number((meta.duration * 0.5).toFixed(2)),
      Math.max(0, Number((meta.duration - 0.1).toFixed(2)))
    ]);
    const timestamps = [...rawTimes]
      .filter((t) => Number.isFinite(t) && t >= 0 && t <= meta.duration)
      .sort((a, b) => a - b);

    for (const t of timestamps) {
      await session.seek(t);

      const snapshot = await session.evaluate<{
        cssViolations: Array<{ kind: 'transition' | 'animation'; selector: string; detail: string }>;
        overflows: Array<{ selector: string; text: string; rect: { left: number; top: number; right: number; bottom: number } }>;
        overlaps: Array<{ a: string; b: string; ratio: number }>;
      }>(`(() => {
        const stage = document.getElementById('stage') || document.body;
        const W = ${meta.width};
        const H = ${meta.height};
        const cssViolations = [];
        const textBoxes = [];
        const overflows = [];

        const describe = (el) => {
          const id = el.id ? '#' + el.id : '';
          const cls = typeof el.className === 'string' && el.className.trim()
            ? '.' + el.className.trim().split(/\\s+/).slice(0, 2).join('.')
            : '';
          return el.tagName.toLowerCase() + id + cls;
        };

        const isVisible = (el, style) => {
          if (style.display === 'none' || style.visibility === 'hidden') return false;
          if (parseFloat(style.opacity || '1') < 0.08) return false;
          return true;
        };

        const all = stage.querySelectorAll('*');
        for (const el of all) {
          if (el.closest('[data-vibe-ignore]')) continue;
          const style = getComputedStyle(el);

          // Check forbidden wall-clock CSS transitions & animations
          const td = style.transitionDuration || '0s';
          if (td.split(',').some(v => parseFloat(v) > 0)) {
            cssViolations.push({ kind: 'transition', selector: describe(el), detail: td });
          }
          const an = style.animationName || 'none';
          const ad = style.animationDuration || '0s';
          if (an !== 'none' && ad.split(',').some(v => parseFloat(v) > 0)) {
            cssViolations.push({ kind: 'animation', selector: describe(el), detail: an + ' (' + ad + ')' });
          }

          if (!isVisible(el, style)) continue;
          if (el.closest('[data-allow-overlap]')) continue;

          // Direct non-empty text node check
          let directText = '';
          for (const node of el.childNodes) {
            if (node.nodeType === Node.TEXT_NODE) directText += node.textContent || '';
          }
          directText = directText.trim();
          if (!directText) continue;

          const r = el.getBoundingClientRect();
          if (r.width < 2 || r.height < 2) continue;

          // Allow 4px subpixel tolerance at stage boundaries
          if (r.left < -4 || r.top < -4 || r.right > W + 4 || r.bottom > H + 4) {
            if (!el.closest('[data-allow-bleed]')) {
              overflows.push({
                selector: describe(el),
                text: directText.slice(0, 36),
                rect: { left: Math.round(r.left), top: Math.round(r.top), right: Math.round(r.right), bottom: Math.round(r.bottom) }
              });
            }
          }

          textBoxes.push({
            el,
            selector: describe(el),
            text: directText.slice(0, 28),
            left: r.left,
            top: r.top,
            right: r.right,
            bottom: r.bottom,
            area: r.width * r.height
          });
        }

        const overlaps = [];
        for (let i = 0; i < textBoxes.length; i++) {
          for (let j = i + 1; j < textBoxes.length; j++) {
            const A = textBoxes[i];
            const B = textBoxes[j];
            if (A.el.contains(B.el) || B.el.contains(A.el)) continue;
            const ix = Math.max(0, Math.min(A.right, B.right) - Math.max(A.left, B.left));
            const iy = Math.max(0, Math.min(A.bottom, B.bottom) - Math.max(A.top, B.top));
            const inter = ix * iy;
            if (inter <= 0) continue;
            const minArea = Math.min(A.area, B.area);
            const ratio = inter / minArea;
            if (ratio > 0.22) {
              overlaps.push({
                a: A.selector + '("' + A.text + '")',
                b: B.selector + '("' + B.text + '")',
                ratio: Number(ratio.toFixed(2))
              });
            }
          }
        }

        return { cssViolations, overflows, overlaps };
      })()`);

      for (const v of snapshot.cssViolations) {
        const code =
          v.kind === 'transition' ? 'FORBIDDEN_CSS_TRANSITION' : 'FORBIDDEN_CSS_ANIMATION';
        if (!errors.some((e) => e.code === code && e.selector === v.selector)) {
          errors.push({
            severity: 'error',
            code,
            timestamp: t,
            selector: v.selector,
            message: `Forbidden non-deterministic CSS ${v.kind} (${v.detail}) on ${v.selector}. Drive all motion purely via window.seek(t).`
          });
        }
      }

      for (const o of snapshot.overflows) {
        warnings.push({
          severity: 'warning',
          code: 'TEXT_OVERFLOW',
          timestamp: t,
          selector: o.selector,
          message: `Text "${o.text}" at t=${t}s extends outside ${meta.width}x${meta.height} stage (${JSON.stringify(o.rect)}).`
        });
      }

      for (const ov of snapshot.overlaps) {
        errors.push({
          severity: 'error',
          code: 'TEXT_OVERLAP',
          timestamp: t,
          message: `Visible text collision (${Math.round(ov.ratio * 100)}% overlap) at t=${t}s between ${ov.a} and ${ov.b}.`
        });
      }
    }

    return {
      ok: errors.length === 0,
      scenePath: absPath,
      meta,
      checkedTimestamps: timestamps,
      errors,
      warnings
    };
  } finally {
    await session.close();
  }
}
