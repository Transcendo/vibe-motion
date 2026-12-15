import { spawnSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { VerifyReport } from '../types.js';

export interface VerifyExpectations {
  width?: number;
  height?: number;
  fps?: number;
  duration?: number;
}

function parseFrameRate(rate: string | undefined): number {
  if (!rate) return 0;
  const [num, den] = rate.split('/').map(Number);
  if (!num || !den) return Number(rate) || 0;
  return Number((num / den).toFixed(2));
}

export function verifyVideoFile(
  videoPath: string,
  expected: VerifyExpectations = {}
): VerifyReport {
  const abs = path.resolve(videoPath);
  if (!fs.existsSync(abs)) {
    throw new Error(`Video file does not exist: ${abs}`);
  }

  const stat = fs.statSync(abs);
  const hash = crypto.createHash('sha256').update(fs.readFileSync(abs)).digest('hex');

  const res = spawnSync(
    'ffprobe',
    ['-v', 'error', '-show_format', '-show_streams', '-of', 'json', abs],
    { encoding: 'utf8' }
  );
  if (res.status !== 0) {
    throw new Error(`ffprobe failed: ${res.stderr || 'unknown error'}`);
  }

  const parsed = JSON.parse(res.stdout) as {
    streams?: Array<Record<string, any>>;
    format?: Record<string, any>;
  };
  const streams = parsed.streams || [];
  const vStream = streams.find((s) => s.codec_type === 'video');
  const aStream = streams.find((s) => s.codec_type === 'audio');

  const issues: string[] = [];
  if (!vStream) {
    issues.push('Missing video stream in MP4 output.');
  }
  if (stat.size < 1024) {
    issues.push(`Output file suspiciously small (${stat.size} bytes).`);
  }

  const width = Number(vStream?.width || 0);
  const height = Number(vStream?.height || 0);
  const codec = String(vStream?.codec_name || 'unknown');
  const fps = parseFrameRate(vStream?.avg_frame_rate || vStream?.r_frame_rate);
  const duration = Number(vStream?.duration || parsed.format?.duration || 0);

  if (expected.width && width !== expected.width) {
    issues.push(`Expected width ${expected.width}, got ${width}.`);
  }
  if (expected.height && height !== expected.height) {
    issues.push(`Expected height ${expected.height}, got ${height}.`);
  }
  if (expected.fps && Math.abs(fps - expected.fps) > 0.5) {
    issues.push(`Expected fps ${expected.fps}, got ${fps}.`);
  }
  if (expected.duration && Math.abs(duration - expected.duration) > Math.max(0.15, 2 / (expected.fps || 30))) {
    issues.push(
      `Expected duration ~${expected.duration.toFixed(2)}s, got ${duration.toFixed(2)}s.`
    );
  }

  return {
    ok: issues.length === 0,
    filePath: abs,
    sha256: hash,
    bytes: stat.size,
    width,
    height,
    codec,
    fps,
    duration: Number(duration.toFixed(3)),
    hasAudio: Boolean(aStream),
    issues
  };
}
