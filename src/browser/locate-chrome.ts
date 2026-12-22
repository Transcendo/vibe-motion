import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { DoctorCheck, DoctorReport } from '../types.js';

const MAC_CANDIDATES = [
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
  '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser',
  '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge'
];

const LINUX_BINS = ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser', 'microsoft-edge'];

const WIN_CANDIDATES = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'
];

export function locateChrome(): string | null {
  if (process.env.CHROME && fs.existsSync(process.env.CHROME)) {
    return process.env.CHROME;
  }
  if (process.platform === 'darwin') {
    for (const p of MAC_CANDIDATES) {
      if (fs.existsSync(p)) return p;
    }
  } else if (process.platform === 'win32') {
    for (const p of WIN_CANDIDATES) {
      if (fs.existsSync(p)) return p;
    }
  }
  for (const bin of LINUX_BINS) {
    const r = spawnSync('which', [bin], { encoding: 'utf8' });
    if (r.status === 0 && r.stdout.trim()) {
      return r.stdout.trim().split('\n')[0];
    }
  }
  return null;
}

function checkBinaryVersion(bin: string, args: string[]): { ok: boolean; detail: string } {
  const res = spawnSync(bin, args, { encoding: 'utf8' });
  if (res.error || res.status !== 0) {
    return { ok: false, detail: `Not found in PATH (${bin})` };
  }
  const firstLine = (res.stdout || res.stderr || '').split('\n')[0]?.trim() || 'available';
  return { ok: true, detail: firstLine };
}

export function runDoctor(): DoctorReport {
  const checks: DoctorCheck[] = [];

  const nodeMajor = Number(process.versions.node.split('.')[0]);
  checks.push({
    name: 'node',
    ok: nodeMajor >= 22,
    detail: `Node.js v${process.versions.node} (requires >= 22.0.0)`
  });

  const chromePath = locateChrome();
  checks.push({
    name: 'chrome',
    ok: Boolean(chromePath),
    detail: chromePath ?? 'No Chrome/Chromium binary found (set CHROME=/path/to/chrome)'
  });

  const ff = checkBinaryVersion('ffmpeg', ['-version']);
  checks.push({ name: 'ffmpeg', ok: ff.ok, optional: true, detail: ff.detail });

  const fp = checkBinaryVersion('ffprobe', ['-version']);
  checks.push({ name: 'ffprobe', ok: fp.ok, optional: true, detail: fp.detail });

  return {
    ok: checks.every((c) => c.ok || c.optional),
    checks
  };
}
