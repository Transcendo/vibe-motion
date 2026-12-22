import { ChildProcess, spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SceneMeta } from '../types.js';
import { locateChrome } from './locate-chrome.js';

const PKG_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
export const BUILTIN_RUNTIME_DIR = path.join(PKG_ROOT, 'runtime');

/** How long Chrome may take to start, and to answer one question, in milliseconds. */
const START_LIMIT = 30_000;
const ANSWER_LIMIT = 120_000;
/** A page can be busy for a long time. The browser around it cannot: silent for this long, it hangs. */
const ALIVE_LIMIT = 15_000;

const MIME_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.wav': 'audio/wav',
  '.mp3': 'audio/mpeg',
  '.m4a': 'audio/mp4',
  '.flac': 'audio/flac',
  '.webp': 'image/webp'
};

export interface CdpSceneSession {
  meta: SceneMeta;
  evaluate<T = unknown>(expression: string): Promise<T>;
  seek(t: number): Promise<void>;
  captureFrame(t: number, format?: 'png' | 'jpeg', scale?: number): Promise<Buffer>;
  close(): Promise<void>;
}

/** What to tell the browser a file is. */
export const contentType = (file: string): string =>
  MIME_TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream';

export function safeResolve(root: string, relPath: string): string | null {
  const target = path.resolve(root, '.' + relPath);
  if (target === root || target.startsWith(root + path.sep)) {
    return target;
  }
  return null;
}

/** A scene can be named by its folder or by its HTML file. */
export function resolveScene(scenePath: string): string {
  const abs = path.resolve(scenePath);
  return fs.existsSync(abs) && fs.statSync(abs).isDirectory() ? path.join(abs, 'index.html') : abs;
}

/** `mounts` serves files from elsewhere on this machine: URL path to file path. */
export async function openSceneSession(
  sceneHtmlPath: string,
  mounts: Map<string, string> = new Map()
): Promise<CdpSceneSession> {
  const absHtml = resolveScene(sceneHtmlPath);
  if (!fs.existsSync(absHtml)) {
    throw new Error(`Scene HTML not found: ${absHtml}`);
  }
  const chromeBin = locateChrome();
  if (!chromeBin) {
    throw new Error('Chrome/Chromium binary not found. Set CHROME env var or run `vibe-motion doctor`.');
  }

  const sceneDir = path.dirname(absHtml);
  const entryName = path.basename(absHtml);

  // Serve sceneDir, plus fallback /runtime/* to package's builtin runtime/ directory
  const server = http.createServer((req, res) => {
    const rawUrl = decodeURIComponent((req.url || '/').split('?')[0]);
    const cleanUrl = rawUrl === '/' ? `/${entryName}` : rawUrl;

    let candidate = mounts.get(cleanUrl) ?? safeResolve(sceneDir, cleanUrl);
    if (cleanUrl.startsWith('/__vibe__/runtime/')) {
      candidate = safeResolve(BUILTIN_RUNTIME_DIR, cleanUrl.slice('/__vibe__/runtime'.length));
    }
    if ((!candidate || !fs.existsSync(candidate)) && cleanUrl.startsWith('/runtime/')) {
      const runtimeRel = cleanUrl.slice('/runtime'.length);
      candidate = safeResolve(BUILTIN_RUNTIME_DIR, runtimeRel);
    }
    if (!candidate || !fs.existsSync(candidate) || fs.statSync(candidate).isDirectory()) {
      res.writeHead(404);
      res.end('Not found');
      return;
    }
    res.writeHead(200, {
      'content-type': contentType(candidate),
      'cache-control': 'no-store'
    });
    fs.createReadStream(candidate).pipe(res);
  });

  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', () => resolve()));
  const address = server.address();
  const port = typeof address === 'object' && address ? address.port : 0;

  const profileDir = fs.mkdtempSync(path.join(os.tmpdir(), 'vibe-motion-cdp-'));
  let chrome: ChildProcess | null = null;
  let ws: WebSocket | null = null;
  let closed = false;

  const cleanup = async () => {
    if (closed) return;
    closed = true;
    try {
      if (ws && ws.readyState === WebSocket.OPEN) ws.close();
    } catch {}
    try {
      chrome?.kill('SIGKILL');
    } catch {}
    await new Promise<void>((resolve) => server.close(() => resolve()));
    try {
      fs.rmSync(profileDir, { recursive: true, force: true, maxRetries: 8, retryDelay: 80 });
    } catch {}
  };

  const activePortFile = path.join(profileDir, 'DevToolsActivePort');

  /** Start Chrome and connect to its page. Gives up in time. */
  const connect = async (): Promise<WebSocket> => {
    const late = AbortSignal.timeout(START_LIMIT);
    fs.rmSync(activePortFile, { force: true });
    chrome = spawn(
      chromeBin,
      [
        '--headless=new',
        `--user-data-dir=${profileDir}`,
        '--remote-debugging-port=0',
        '--no-first-run',
        '--no-default-browser-check',
        '--hide-scrollbars',
        '--mute-audio',
        '--force-device-scale-factor=1',
        '--window-size=1920,1080',
        '--ignore-gpu-blocklist',
        '--enable-unsafe-swiftshader',
        '--disable-background-timer-throttling',
        '--disable-renderer-backgrounding',
        '--font-render-hinting=none',
        `http://127.0.0.1:${port}/${encodeURIComponent(entryName)}?capture=1`
      ],
      { stdio: ['ignore', 'ignore', 'ignore'] }
    );
    let broken: Error | null = null;
    chrome.on('error', (e) => (broken = e));
    for (;;) {
      await new Promise((r) => setTimeout(r, 80));
      if (broken) throw broken;
      if (late.aborted) throw new Error('Chrome did not start in time.');
      let page: string | undefined;
      try {
        const debugPort = fs.readFileSync(activePortFile, 'utf8').split('\n')[0].trim();
        const resp = await fetch(`http://127.0.0.1:${debugPort}/json/list`, { signal: late });
        const targets = (await resp.json()) as Array<{ type: string; webSocketDebuggerUrl?: string }>;
        page = targets.find((t) => t.type === 'page' && t.webSocketDebuggerUrl)?.webSocketDebuggerUrl;
      } catch {}
      if (!page) continue;
      const socket = new WebSocket(page);
      await new Promise<void>((resolve, reject) => {
        socket.onopen = () => resolve();
        socket.onerror = () => reject(new Error('Could not connect to Chrome.'));
        late.addEventListener('abort', () => reject(new Error('Chrome did not start in time.')), { once: true });
      });
      return socket;
    }
  };

  try {
    let seq = 0;
    const pending = new Map<number, { resolve: (v: any) => void; reject: (e: Error) => void }>();
    const listen = (socket: WebSocket) => {
      socket.onmessage = (event) => {
        const msg = JSON.parse(String(event.data));
        if (msg.id && pending.has(msg.id)) {
          const entry = pending.get(msg.id)!;
          pending.delete(msg.id);
          if (msg.error) entry.reject(new Error(JSON.stringify(msg.error)));
          else entry.resolve(msg.result);
        }
      };
      socket.onclose = () => {
        if (socket !== ws) return;
        for (const { reject } of pending.values()) reject(new Error('Chrome closed before it had finished.'));
        pending.clear();
      };
    };

    const send = (method: string, params: Record<string, unknown> = {}, limit = ANSWER_LIMIT): Promise<any> =>
      new Promise((resolve, reject) => {
        if (!ws || ws.readyState !== WebSocket.OPEN) {
          return reject(new Error('CDP WebSocket is not open'));
        }
        const id = ++seq;
        const timer = setTimeout(() => {
          pending.delete(id);
          reject(new Error('Chrome stopped answering.'));
        }, limit);
        const settle = <A>(then: (value: A) => void) => (value: A) => {
          clearTimeout(timer);
          then(value);
        };
        pending.set(id, { resolve: settle(resolve), reject: settle(reject) });
        ws.send(JSON.stringify({ id, method, params }));
      });

    const evaluate = async <T = unknown>(expression: string): Promise<T> => {
      const res = await send('Runtime.evaluate', {
        expression,
        awaitPromise: true,
        returnByValue: true
      });
      if (res.exceptionDetails) {
        const desc =
          res.exceptionDetails.exception?.description ||
          res.exceptionDetails.text ||
          JSON.stringify(res.exceptionDetails);
        throw new Error(`Scene evaluation exception: ${desc}`);
      }
      return res.result?.value as T;
    };

    /** Wait for the page, however busy it is, for as long as the browser itself still answers. */
    const whileAlive = async <T>(answer: Promise<T>): Promise<T> => {
      for (;;) {
        let timer: NodeJS.Timeout | undefined;
        const pause = new Promise<null>((r) => (timer = setTimeout(r, 2000, null)));
        const first = await Promise.race([answer.then((value) => ({ value })), pause]);
        clearTimeout(timer);
        if (first) return first.value;
        await send('Browser.getVersion', {}, ALIVE_LIMIT);
      }
    };

    /** Connect, and wait until the scene is ready. */
    const open = async () => {
      ws = await connect();
      listen(ws);
      for (let i = 0; i < 200; i++) {
        const ready = await whileAlive(
          evaluate<boolean>(
            'Boolean(window.__VIBE_READY__ || (document.readyState === "complete" && window.__SCENE_META__))'
          ).catch(() => false)
        );
        if (ready) break;
        await new Promise((r) => setTimeout(r, 80));
      }
    };

    // Chrome sometimes hangs as it starts, before or after it takes the connection. A second one works.
    await open().catch(async () => {
      const stuck = chrome;
      if (stuck && stuck.exitCode === null && stuck.kill('SIGKILL')) await new Promise((r) => stuck.once('exit', r));
      await open();
    });

    const pageErr = await evaluate<string | null>('window.__VIBE_ERROR__ || null');
    if (pageErr) {
      throw new Error(`Scene boot error: ${pageErr}`);
    }

    const rawMeta = await evaluate<Partial<SceneMeta> | null>('window.__SCENE_META__ || null');
    const meta: SceneMeta = {
      id: rawMeta?.id || path.basename(sceneDir),
      title: rawMeta?.title || path.basename(sceneDir),
      width: Number(rawMeta?.width) || 1920,
      height: Number(rawMeta?.height) || 1080,
      fps: Number(rawMeta?.fps) || 60,
      duration: Number(rawMeta?.duration) || 12,
      keyframes: Array.isArray(rawMeta?.keyframes) && rawMeta!.keyframes.length > 0
        ? rawMeta!.keyframes.map(Number)
        : [0.5, 3, 6, 9, 11.5],
      pack: rawMeta?.pack
    };

    await send('Emulation.setDeviceMetricsOverride', {
      width: meta.width,
      height: meta.height,
      deviceScaleFactor: 1,
      mobile: false
    });

    const seek = async (t: number): Promise<void> => {
      await evaluate(
        `(async () => {
          if (typeof window.seek === 'function') window.seek(${Number(t)});
          await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
          if (window.__VIBE_ERROR__) throw new Error(window.__VIBE_ERROR__);
        })()`
      );
    };

    const captureFrame = async (
      t: number,
      format: 'png' | 'jpeg' = 'png',
      scale = 1
    ): Promise<Buffer> => {
      await seek(t);
      const shot = await send('Page.captureScreenshot', {
        format,
        quality: format === 'jpeg' ? 92 : undefined,
        clip: {
          x: 0,
          y: 0,
          width: meta.width,
          height: meta.height,
          scale
        }
      });
      return Buffer.from(shot.data, 'base64');
    };

    return {
      meta,
      evaluate,
      seek,
      captureFrame,
      close: cleanup
    };
  } catch (err) {
    await cleanup();
    throw err;
  }
}
