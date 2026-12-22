import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { openSceneSession } from '../src/browser/cdp-session.js';
import { locateChrome } from '../src/browser/locate-chrome.js';
import { startPreview } from '../src/browser/preview.js';
import { readMp4 } from '../src/media/read-mp4.js';
import { renderSceneVideo } from '../src/media/render-video.js';
import { initTemplate, listTemplates } from '../src/registry.js';

const chrome = Boolean(locateChrome());
const ffmpeg = spawnSync('ffmpeg', ['-version']).status === 0;
const ffprobe = spawnSync('ffprobe', ['-version']).status === 0;

let dir = '';
beforeAll(() => {
  dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'vibe-film-')));
});
afterAll(() => fs.rmSync(dir, { recursive: true, force: true }));

/** Does this Chrome have the H.264 encoder? Chromium builds without codecs do not. */
let encodes = false;

describe.skipIf(!chrome)('render', () => {
  it('writes half a second of a copied folder with its score', async () => {
    const folder = path.join(dir, 'grid');
    initTemplate('swiss-grid', folder);
    const out = path.join(dir, 'grid.mp4');
    const report = await renderSceneVideo({ scenePath: folder, outPath: out, from: 1, to: 1.5, preview: true, quiet: true });
    encodes = report.mode === 'quick';
    expect(report.issues).toEqual([]);
    expect(report).toMatchObject({ width: 960, height: 540, hasAudio: true });
    expect(readMp4(out)).toMatchObject({ width: 960, height: 540, codec: 'h264', hasAudio: true });
    expect(readMp4(out).fps).toBeCloseTo(30, 3);
    expect(readMp4(out).duration).toBeCloseTo(0.5, 2);
    expect(fs.readdirSync(dir).filter((f) => f.includes('.tmp.'))).toEqual([]);
  }, 120_000);

  it.skipIf(!ffprobe)('writes a file ffprobe reads the same way', () => {
    const probe = spawnSync('ffprobe', ['-v', 'error', '-count_frames', '-show_entries', 'stream=codec_type,codec_name,nb_read_frames,color_space', '-of', 'json', path.join(dir, 'grid.mp4')], { encoding: 'utf8' });
    const { streams } = JSON.parse(probe.stdout);
    const video = streams.find((s: { codec_type: string }) => s.codec_type === 'video');
    expect(video).toMatchObject({ codec_name: 'h264', nb_read_frames: '15', color_space: 'bt709' });
    expect(streams.find((s: { codec_type: string }) => s.codec_type === 'audio').codec_name).toBe('aac');
  });

  it('finds the score of a template that was not copied out', async () => {
    const report = await renderSceneVideo({ scenePath: path.resolve('templates/launch/swiss-grid'), outPath: path.join(dir, 'bundled.mp4'), from: 1, to: 1.2, preview: true, quiet: true });
    expect(report.hasAudio).toBe(true);
  }, 120_000);

  it('leaves the sound out with mute', async () => {
    const report = await renderSceneVideo({ scenePath: path.join(dir, 'grid'), outPath: path.join(dir, 'mute.mp4'), from: 1, to: 1.2, preview: true, mute: true, quiet: true });
    expect(report.hasAudio).toBe(false);
  }, 120_000);

  // Chrome on Linux and Firefox have no AAC encoder. Say so to any browser, and the sound must still be there, on time.
  it('writes Opus where the browser has no AAC', async () => {
    if (!encodes) return;
    const session = await openSceneSession(path.join(dir, 'grid'));
    try {
      const film = await session.evaluate<{ audio: string; silent: boolean; type: string; peak: number; at: number }>(`(async () => {
        const { canExport, exportMP4 } = await import('/__vibe__/runtime/export.js');
        const ask = AudioEncoder.isConfigSupported.bind(AudioEncoder);
        AudioEncoder.isConfigSupported = async (c) => (c.codec === 'opus' ? ask(c) : { supported: false });
        const click = new AudioBuffer({ length: 48000, numberOfChannels: 2, sampleRate: 48000 });
        for (const c of [0, 1]) for (let i = 0; i < 48; i++) click.getChannelData(c)[12000 + i] = Math.sin((i / 48) * Math.PI) * 0.9;
        const blob = await exportMP4(window, { audio: click, fps: 10, from: 0, to: 0.5, scale: 0.25 });
        const bytes = await blob.arrayBuffer();
        const type = new TextDecoder('latin1').decode(bytes).match(/Opus|mp4a/)?.[0];
        const heard = (await new OfflineAudioContext(2, 24000, 48000).decodeAudioData(bytes)).getChannelData(0);
        let at = 0;
        heard.forEach((v, i) => { if (Math.abs(v) > Math.abs(heard[at])) at = i; });
        return { audio: (await canExport()).audio, silent: blob.silent, type, peak: Math.abs(heard[at]), at };
      })()`);
      expect(film).toMatchObject({ audio: 'opus', silent: false, type: 'Opus' });
      expect(film.peak).toBeGreaterThan(0.3);
      // The file is exact. Chrome's decodeAudioData cuts the first 312 samples of Opus twice, 6.5 ms.
      expect(Math.abs(film.at - 12024)).toBeLessThan(480);
    } finally {
      await session.close();
    }
  }, 120_000);

  // Seen for real: Chrome takes the connection as it starts, then never says another word.
  it.skipIf(process.platform === 'win32')('starts another Chrome when the first one hangs', async () => {
    const [asked, mute, launcher] = ['asked', 'mute.mjs', 'chrome.sh'].map((f) => path.join(dir, f));
    fs.writeFileSync(
      mute,
      `import { createHash } from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
const profile = process.argv.find((a) => a.startsWith('--user-data-dir=')).split('=')[1];
const server = http.createServer((_, r) => r.end(JSON.stringify([{ type: 'page', webSocketDebuggerUrl: 'ws://127.0.0.1:' + server.address().port + '/' }])));
server.on('upgrade', (q, socket) => {
  const accept = createHash('sha1').update(q.headers['sec-websocket-key'] + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64');
  socket.write('HTTP/1.1 101 Switching Protocols\\r\\nUpgrade: websocket\\r\\nConnection: Upgrade\\r\\nSec-WebSocket-Accept: ' + accept + '\\r\\n\\r\\n');
  fs.writeFileSync(${JSON.stringify(asked)}, '');
});
server.listen(0, '127.0.0.1', () => fs.writeFileSync(profile + '/DevToolsActivePort', server.address().port + '\\n'));
`
    );
    fs.writeFileSync(launcher, `#!/bin/sh\n[ -e "${asked}" ] && exec "${locateChrome()}" "$@"\nexec "${process.execPath}" "${mute}" "$@"\n`, { mode: 0o755 });
    const before = process.env.CHROME;
    process.env.CHROME = launcher;
    try {
      const session = await openSceneSession('templates/launch/swiss-grid');
      try {
        expect(fs.existsSync(asked)).toBe(true);
        expect(session.meta.id).toBe('swiss-grid');
      } finally {
        await session.close();
      }
    } finally {
      if (before === undefined) delete process.env.CHROME;
      else process.env.CHROME = before;
    }
  }, 60_000);

  // Both used to wait for ever, with no message, at whatever percentage they had reached.
  it('fails with a reason when the graphics card or the encoder is gone', async () => {
    if (!encodes) return;
    const folder = path.join(dir, 'gone');
    fs.mkdirSync(folder);
    fs.writeFileSync(
      path.join(folder, 'index.html'),
      `<!doctype html><html><body style="margin:0"><div id="stage"><canvas width="320" height="180"></canvas></div>
<script type="module">
import { bootScene } from './runtime/player.js';
window.__SCENE_META__ = { id: 'gone', title: 'gone', width: 320, height: 180, fps: 10, duration: 2, keyframes: [0.1, 1, 1.9] };
const gl = document.querySelector('canvas').getContext('webgl2', { preserveDrawingBuffer: true });
window.seek = (t) => {
  if (window.loseAt <= t) gl.getExtension('WEBGL_lose_context')?.loseContext();
  gl.clearColor(t / 2, 0, 1, 1);
  gl.clear(gl.COLOR_BUFFER_BIT);
};
bootScene();
</script></body></html>`
    );
    const session = await openSceneSession(folder);
    try {
      const said = await session.evaluate<Record<string, string>>(`(async () => {
        const { exportMP4 } = await import('/__vibe__/runtime/export.js');
        const attempt = (options) => exportMP4(window, options).then((film) => 'saved ' + (film.size > 0), (e) => e.message);
        const said = { whole: await attempt({}) };
        // An encoder that takes frames and never gives anything back.
        const Real = VideoEncoder;
        window.VideoEncoder = class extends EventTarget {
          static isConfigSupported = Real.isConfigSupported.bind(Real);
          state = 'configured';
          encodeQueueSize = 0;
          configure() {}
          encode() { this.encodeQueueSize++; }
          flush() { return new Promise(() => {}); }
          close() { this.state = 'closed'; }
        };
        said.full = await attempt({ patience: 300 });
        said.end = await attempt({ patience: 300, to: 0.3 });
        window.VideoEncoder = Real;
        window.loseAt = 1;
        said.card = await attempt({});
        return said;
      })()`);
      expect(said.whole).toBe('saved true');
      expect(said.full).toMatch(/encoder stopped answering/);
      expect(said.end).toMatch(/encoder stopped answering/);
      expect(said.card).toMatch(/graphics card dropped/);
    } finally {
      await session.close();
    }
  }, 120_000);

  it.skipIf(!ffmpeg)('takes the exact way for a scene that draws outside its canvas', async () => {
    const folder = path.join(dir, 'dom');
    fs.mkdirSync(folder);
    fs.writeFileSync(
      path.join(folder, 'index.html'),
      `<!doctype html><html><body style="margin:0"><div id="stage" style="position:relative;width:320px;height:180px;background:#fff">
<canvas width="320" height="180"></canvas><p id="p" style="position:absolute;top:40px;left:0;font:40px sans-serif">Half of it</p></div>
<script type="module">
import { bootScene } from './runtime/player.js';
window.__SCENE_META__ = { id: 'dom', title: 'dom', width: 320, height: 180, fps: 10, duration: 1, keyframes: [0.1, 0.5, 0.9] };
window.seek = (t) => { document.getElementById('p').style.left = t * 100 + 'px'; };
bootScene();
</script></body></html>`
    );
    const report = await renderSceneVideo({ scenePath: folder, outPath: path.join(dir, 'dom.mp4'), quiet: true });
    expect(report).toMatchObject({ mode: 'exact', width: 320, height: 180, fps: 10, hasAudio: false, issues: [] });
  }, 120_000);

  // The website, Save MP4 and render all encode one canvas. A template that draws anywhere else would lose parts.
  it.each(listTemplates().map((t) => t.id))('%s can be encoded straight from its canvas', async (id) => {
    if (!encodes) return;
    const folder = path.join(dir, id);
    initTemplate(id, folder);
    const report = await renderSceneVideo({ scenePath: folder, outPath: path.join(dir, `${id}.mp4`), from: 2, to: 2.1, mute: true, quiet: true });
    expect(report).toMatchObject({ mode: 'quick', issues: [] });
  }, 300_000);
});

describe('preview', () => {
  const get = (url: string) => fetch(url).then(async (r) => ({ status: r.status, text: await r.text() }));

  it('serves the folder, and nothing beside it', async () => {
    const folder = path.join(dir, 'served');
    initTemplate('swiss-grid', folder);
    fs.writeFileSync(path.join(dir, 'private.txt'), 'no');
    const { url, close } = await startPreview(folder, 0);
    try {
      expect(new URL(url).hostname).toBe('127.0.0.1');
      expect((await get(url)).text).toContain('/__vibe__/changes');
      expect((await get(`${url}skeleton.js`)).text).toContain('SKELETON');
      expect((await get(`${url}runtime/player.js`)).status).toBe(200);
      // fetch tidies up "..", so ask for it by hand.
      for (const sly of ['/../private.txt', '/%2e%2e/private.txt', '/runtime/../../private.txt']) {
        const status = await new Promise((done) => http.get({ host: '127.0.0.1', port: new URL(url).port, path: sly }, (r) => done(r.resume().statusCode)));
        expect(status, sly).toBe(404);
      }
    } finally {
      close();
    }
  });

  it('tells the page when a file changes', async () => {
    const folder = path.join(dir, 'watched');
    initTemplate('swiss-grid', folder);
    const { url, close } = await startPreview(folder, 0);
    try {
      const reader = (await fetch(`${url}__vibe__/changes`)).body!.getReader();
      await reader.read();
      const heard = reader.read();
      await new Promise((r) => setTimeout(r, 300));
      fs.appendFileSync(path.join(folder, 'skeleton.js'), '\n');
      expect(new TextDecoder().decode((await heard).value)).toContain('data: changed');
    } finally {
      close();
    }
  });

  it('takes another port when the usual one is busy', async () => {
    const folder = path.join(dir, 'served');
    const first = await startPreview(folder, 0);
    const second = await startPreview(folder, Number(new URL(first.url).port));
    try {
      expect(second.url).not.toBe(first.url);
      expect((await get(second.url)).status).toBe(200);
    } finally {
      first.close();
      second.close();
    }
  });
});
