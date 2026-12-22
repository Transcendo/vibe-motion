import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { runDoctor } from '../src/browser/locate-chrome.js';
import { renderSceneVideo } from '../src/media/render-video.js';
import { listTemplates } from '../src/registry.js';
import catalog from '../audio/catalog.json';
// @ts-expect-error the audio kit also runs without the TypeScript build
import { mix } from '../audio/mix.mjs';

const { sampleRate: rate, clips } = catalog;
const ffmpeg = spawnSync('ffmpeg', ['-version']).status === 0;
const cue = { id: 'key', at: 0.1 };
const count = (seconds: number) => Math.round(seconds * rate);

describe('audio kit', () => {
  it('indexes every lossless clip, including its sample count, accent and bar length', () => {
    expect(new Set(clips.map((s) => s.id)).size).toBe(clips.length);
    expect(
      fs
        .readdirSync('audio/clips')
        .filter((name) => name.endsWith('.flac'))
        .sort()
    ).toEqual(clips.map((s) => s.id + '.flac').sort());
    for (const s of clips) {
      expect(s.file).toBe('clips/' + s.id + '.flac');
      expect(s.hit >= 0 && s.hit < s.seconds).toBe(true);
      if (s.bpm) expect((s.bars! * 240) / s.bpm).toBe(s.seconds);
      const flac = fs.readFileSync(path.join('audio', s.file));
      expect(flac.toString('ascii', 0, 4)).toBe('fLaC');
      // FLAC STREAMINFO starts after the four-byte signature and metadata header.
      const stream = flac.readBigUInt64BE(18);
      expect(Number(stream >> 44n)).toBe(48000);
      expect(Number((stream >> 41n) & 7n) + 1).toBe(2);
      expect(Number((stream >> 36n) & 31n) + 1).toBe(16);
      expect(Number(stream & 0xfffffffffn)).toBe(count(s.seconds));
    }
  });

  it('matches each included score to its scene duration and known clips', () => {
    const templates = listTemplates();
    for (const name of fs.readdirSync('audio/scores').filter((file) => file.endsWith('.json'))) {
      const file = 'audio/scores/' + name;
      const template = templates.find((item) => item.id === name.slice(0, -5));
      const score = JSON.parse(fs.readFileSync(file, 'utf8'));
      expect(score.duration, file).toBe(template?.duration);
      expect(clips.find((s) => s.id === score.music)?.category).toBe('music');
      for (const { id, at } of score.cues) {
        const clip = clips.find((s) => s.id === id);
        expect(clip && clip.category !== 'music', id).toBeTruthy();
        expect(at >= 0 && at < score.duration, file).toBe(true);
      }
    }
  });

  it('aligns the hit, crops pre-roll, sums overlaps with headroom and pads with silence', () => {
    const impulse = Buffer.alloc(count(0.52) * 4);
    impulse.writeInt16LE(31000, count(0.26) * 4);
    const sweep = { id: 'sweep', at: 0.050125 };
    const wav = mix({ duration: 0.2, cues: [sweep, sweep] }, () => impulse);
    expect(wav.length).toBe(44 + 4 * count(0.2));
    expect(wav.readUInt32LE(24)).toBe(rate);
    expect(wav.readInt16LE(44 + count(sweep.at) * 4)).toBe(26000);
    expect(wav.readInt16LE(44 + count(sweep.at) * 4 + 2)).toBe(0);
    expect(wav.subarray(-200).every((n: number) => n === 0)).toBe(true);
  });

  it('rejects missing clips, invalid timing and unmixable input', () => {
    expect(() => mix({ duration: 1, cues: [{ ...cue, id: 'missing' }] })).toThrow(/effect/);
    expect(() => mix({ duration: 1, cues: [{ ...cue, at: 1 }] })).toThrow(/outside/);
    expect(() => mix({ duration: 1, cues: [{ ...cue, db: 'loud' }] })).toThrow(/gain/);
    expect(() => mix({ duration: 0, cues: [cue] })).toThrow(/duration/);
    expect(() => mix({ duration: 1 })).toThrow(/nonempty/);
  });

  it.skipIf(!ffmpeg)('loops a real bed and produces repeatable stereo PCM beyond the first bar cycle', () => {
    const score = { duration: 11, music: 'loop-midnight', cues: [cue] };
    const a = mix(score);
    expect(a.equals(mix(score))).toBe(true);
    const slice = (t: number) => a.subarray(44 + count(t) * 4, 44 + count(t + 0.08) * 4);
    expect(slice(0.4).equals(slice(10.4))).toBe(true);
    expect(slice(0.4).some((n: number) => n !== 0)).toBe(true);
  });
});

describe('audio duration during render', () => {
  // This scene has no canvas, so it always takes the exact way, which needs ffmpeg.
  it.skipIf(!runDoctor().ok || !ffmpeg)(
    'preserves all frames with short, long and already ended audio',
    async () => {
      const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'vibe-audio-test-'));
      const scenePath = path.join(dir, 'index.html');
      try {
        fs.writeFileSync(
          scenePath,
          `<body><script>
        window.__SCENE_META__ = {width:160,height:90,fps:30,duration:3};
        window.seek = t => document.body.textContent = String(t);
        window.__VIBE_READY__ = true;
      </script></body>`
        );
        for (const [id, from] of [
          ['key', 0],
          ['loop-paper', 0.5],
          ['key', 1]
        ] as const) {
          const outPath = path.join(dir, id + from + '.mp4');
          const result = await renderSceneVideo({
            scenePath,
            outPath,
            from,
            to: from + 0.6,
            audioPath: 'audio/clips/' + id + '.flac',
            quiet: true
          });
          expect(result.ok).toBe(true);
          expect(result.hasAudio).toBe(true);
          const streams = JSON.parse(
            execFileSync('ffprobe', ['-v', 'error', '-show_streams', '-of', 'json', outPath], { encoding: 'utf8' })
          ).streams;
          expect(Number(streams[0].nb_frames)).toBe(18);
          expect(Math.abs(Number(streams[1].duration) - 0.6)).toBeLessThan(0.04);
        }
      } finally {
        fs.rmSync(dir, { recursive: true, force: true });
      }
    },
    60000
  );
});
