import { describe, expect, it } from 'vitest';
import { readFileSync, existsSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { listTemplates } from '../src/registry.js';
import catalog from '../audio/catalog.json';
// @ts-expect-error shared zero-build module for browsers and Node
import { arrange, followScene, layersFor, renderPCM, frames, wavBytes } from '../audio/mix-core.js';
const clips = catalog.clips;
const readScore = (name: string) => JSON.parse(readFileSync('audio/scores/' + name + '.json', 'utf8'));
const base = readScore('true-diffusion');

describe('music and sound choices', () => {
  it('matches every selectable loop to the same integrated target without moving the cues', () => {
    const original = structuredClone(base);
    for (const track of clips.filter((c) => c.category === 'music')) {
      const score = arrange(base, clips, { music: track.id, match: true });
      expect(score.cues).toEqual(base.cues);
      expect(score.musicDb + track.lufs!).toBeCloseTo(-19, 4);
      expect(track.style).toBeTruthy();
      expect(track.styleZh).toBeTruthy();
    }
    expect(base).toEqual(original);
    expect(arrange(base, clips)).toEqual(base);
  });
  it('preserves the visual accent when replacing effects with different pre-roll', () => {
    for (const profile of ['original', 'soft', 'bold']) {
      const score = arrange(base, clips, { music: 'none', sfx: profile });
      expect(score.music).toBeUndefined();
      const layers = layersFor(score, clips);
      for (const [i, layer] of layers.entries()) {
        expect(layer.start + frames(layer.item.hit)).toBe(frames(base.cues[i].at));
      }
    }
    const score = arrange(base, clips, { music: 'loop-orbit', sfx: 'none', match: true, musicTrim: -3 });
    expect(score.cues).toBeUndefined();
    expect(layersFor(score, clips)).toHaveLength(1);
    expect(score.musicDb + clips.find((item) => item.id === 'loop-orbit')!.lufs!).toBeCloseTo(-22, 3);
    expect(() => arrange(base, clips, { sfx: 'typo' })).toThrow(/palette/);
    expect(() => arrange(base, clips, { music: 'key' })).toThrow(/loop/);
  });
  it('keeps the default score times in sync with the source skeletons', async () => {
    for (const template of listTemplates()) {
      if (!existsSync('audio/scores/' + template.id + '.json')) continue;
      const file = join(template.dirPath, 'skeleton.js');
      const { SKELETON } = await import(/* @vite-ignore */ pathToFileURL(resolve(file)).href);
      const score = readScore(template.id);
      expect(followScene(score, SKELETON), template.id).toEqual(score);
      for (const sfx of ['soft', 'bold'])
        expect(layersFor(arrange(score, clips, { sfx }), clips).length).toBeGreaterThan(1);
    }
  });
  it('re-times nested and offset beats, leaving fixed hits alone', () => {
    const retimed = followScene(base, {
      duration: 13,
      beats: { noise: [3, 4.5], denoise: [5, 9], snap: 9, ride: 10.25 }
    });
    expect(retimed.duration).toEqual(13);
    expect(retimed.cues.map((c: { at: number }) => c.at)).toEqual([0.08, 1.88, 3, 4.22, 5, 9, 9.47, 10.25]);
    expect(() => followScene(base, { duration: 12, beats: {} })).toThrow('beat noise.0');
    expect(base.cues.at(-1).at).toBe(9.4);
  });
  it('keeps SFX-only WAVs independent of the selected BGM', () => {
    const tone = new Int16Array(1024).fill(6352);
    function render(music: string) {
      const full = arrange(base, clips, { music, match: true, sfx: 'soft', sfxTrim: -1 });
      const { cues, duration } = full;
      const layers = layersFor({ cues, duration }, clips);
      return Buffer.from(wavBytes(renderPCM(duration, layers, () => tone)));
    }
    expect(render('loop-letter').equals(render('loop-relay'))).toBe(true);
  });
});
