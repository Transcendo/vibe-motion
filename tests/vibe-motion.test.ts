import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
// @ts-expect-error plain ESM runtime module
import { layoutCallouts, projectMat4 } from '../runtime/callout.js';
// @ts-expect-error plain ESM runtime module
import { clamp, easeOutCubic, mulberry32, seg, spring } from '../runtime/easing.js';
import { lintScene } from '../src/browser/dom-lint.js';
import { runDoctor } from '../src/browser/locate-chrome.js';
import { initTemplate, listTemplates } from '../src/registry.js';
// @ts-expect-error plain ESM template module
import { diffuse } from '../templates/compute/true-diffusion/diffusion.js';

describe('runtime/easing determinism', () => {
  it('computes repeatable math & seeded PRNG sequences', () => {
    expect(clamp(1.5, 0, 1)).toBe(1);
    expect(seg(5, 2, 10)).toBeCloseTo(0.375, 6);
    expect(easeOutCubic(0)).toBe(0);
    expect(easeOutCubic(1)).toBe(1);
    expect(spring(1)).toBe(1);

    const r1 = mulberry32(42);
    const r2 = mulberry32(42);
    const seq1 = [r1(), r1(), r1(), r1()];
    const seq2 = [r2(), r2(), r2(), r2()];
    expect(seq1).toEqual(seq2);
  });
});

describe('template registry & standalone init', () => {
  it('discovers all 8 bundled templates across 4 packs', () => {
    const templates = listTemplates();
    const ids = templates.map((t) => t.id).sort();
    expect(ids).toEqual([
      'hui',
      'keynote-glass',
      'receipt-ticker',
      'sitcom-dialogue',
      'swiss-grid',
      'switch-3d',
      'terminal-cli',
      'true-diffusion'
    ]);
  });

  it('scaffolds a standalone template copy with vendored ./runtime/ and editable score.json', () => {
    const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'vibe-init-test-'));
    const target = path.join(tmpRoot, 'my-keynote');
    try {
      const res = initTemplate('keynote-glass', target);
      expect(fs.existsSync(res.entryHtml)).toBe(true);
      expect(fs.existsSync(path.join(target, 'runtime', 'player.js'))).toBe(true);
      expect(fs.existsSync(path.join(target, 'runtime', 'easing.js'))).toBe(true);
      expect(fs.existsSync(path.join(target, 'runtime', 'callout.js'))).toBe(true);
      expect(res.scorePath).toBe(path.join(target, 'score.json'));
      expect(fs.existsSync(path.join(target, 'score.json'))).toBe(true);

      const html = fs.readFileSync(res.entryHtml, 'utf8');
      expect(html).toContain('./runtime/player.js');
      expect(html).not.toContain('../../../runtime/');
    } finally {
      fs.rmSync(tmpRoot, { recursive: true, force: true });
    }
  });
});

describe('runtime/callout 3D-to-2D engineering labels', () => {
  it('projects 3D coordinates deterministically and separates bunched mechanical part labels inside safe margins', () => {
    const identity = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
    const center = projectMat4([0, 0, 0], identity, 1920, 1080);
    expect(center).toEqual({ x: 960, y: 540, ndcZ: 0, visible: true });

    const bunched = [
      { id: 'cap', x: 1120, y: 520 },
      { id: 'housing', x: 1118, y: 525 },
      { id: 'stem', x: 1124, y: 530 },
      { id: 'spring', x: 1115, y: 535 },
      { id: 'leaf', x: 780, y: 1060 }
    ];
    const placed = layoutCallouts(bunched, { width: 1920, height: 1080, minGap: 88 });
    const right = placed.filter((p: { side: string }) => p.side === 'right').sort((a: { labelY: number }, b: { labelY: number }) => a.labelY - b.labelY);
    expect(right).toHaveLength(4);
    for (let i = 1; i < right.length; i++) {
      expect(right[i].labelY - right[i - 1].labelY).toBeGreaterThanOrEqual(87.9);
    }
    for (const item of placed) {
      expect(item.labelY).toBeGreaterThanOrEqual(Math.round(1080 * 0.13));
      expect(item.labelY).toBeLessThanOrEqual(Math.round(1080 * 0.87));
    }
    // Identical regardless of repeated calls
    expect(layoutCallouts(bunched, { width: 1920, height: 1080, minGap: 88 })).toEqual(placed);
  });
});

describe('true-diffusion sampler', () => {
  it('rebuilds the picture exactly, one sample to a square, the same way every time', () => {
    const cols = 60;
    const rows = 40;
    const labels = new Uint8Array(cols * rows).fill(255);
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        if (Math.abs(Math.hypot(x - 20, y - 20) - 12) < 2) labels[y * cols + x] = 0;
        if (x > 40 && y > 25) labels[y * cols + x] = 1;
      }
    }
    const run = () => diffuse({ labels, cols, rows, classes: 2, steps: 24, seed: 7, spread: 14 });
    const a = run();
    expect(run().path[24]).toEqual(a.path[24]);

    const painted = new Uint8Array(cols * rows).fill(255);
    for (let i = 0; i < a.n; i++) {
      painted[Math.floor(a.end[2 * i + 1] + rows / 2) * cols + Math.floor(a.end[2 * i] + cols / 2)] = a.cls[i];
    }
    expect(painted).toEqual(labels);
    expect(a.moved).toBeGreaterThan(a.n * 0.9);

    // The walk itself lands on the picture; the last snap only tidies.
    let far = 0;
    for (let i = 0; i < a.n; i++) {
      far += Math.hypot(a.path[24][2 * i] - a.end[2 * i], a.path[24][2 * i + 1] - a.end[2 * i + 1]);
    }
    expect(far / a.n).toBeLessThan(2.5);
  });
});

describe('headless DOM linter', () => {
  const doc = runDoctor();
  const hasChrome = doc.checks.find((c) => c.name === 'chrome')?.ok;

  it.skipIf(!hasChrome)('passes cleanly on bundled flagship templates', async () => {
    for (const tpl of listTemplates()) {
      const report = await lintScene(tpl.entryHtml);
      expect(report.errors, `Lint errors in ${tpl.id}: ${JSON.stringify(report.errors)}`).toEqual([]);
      expect(report.ok).toBe(true);
    }
    // keynote-glass ray-traces its glass in WebGL. On a CI runner with no GPU that runs on the CPU,
    // and linting it alone can take most of the default 30 s.
  }, 180_000);

  it.skipIf(!hasChrome)('catches forbidden CSS transition and overlapping text', async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'vibe-lint-bad-'));
    const badHtml = path.join(tmpDir, 'bad.html');
    fs.writeFileSync(
      badHtml,
      `<!doctype html>
<html>
<head>
  <style>
    #stage { width: 1920px; height: 1080px; position: relative; }
    .overlap-a { position: absolute; left: 100px; top: 100px; font-size: 64px; transition: opacity 0.3s ease; }
    .overlap-b { position: absolute; left: 105px; top: 105px; font-size: 64px; }
  </style>
</head>
<body>
  <div id="stage">
    <div class="overlap-a">Hello Collision World</div>
    <div class="overlap-b">Hello Collision World</div>
  </div>
  <script>
    window.__SCENE_META__ = { id: 'bad', title: 'Bad', width: 1920, height: 1080, fps: 60, duration: 2, keyframes: [0.5] };
    window.seek = function(t) {};
    window.__VIBE_READY__ = true;
  </script>
</body>
</html>`,
      'utf8'
    );

    try {
      const report = await lintScene(badHtml);
      expect(report.ok).toBe(false);
      const codes = report.errors.map((e) => e.code);
      expect(codes).toContain('FORBIDDEN_CSS_TRANSITION');
      expect(codes).toContain('TEXT_OVERLAP');
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});
