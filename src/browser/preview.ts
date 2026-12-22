import { spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { BUILTIN_RUNTIME_DIR, contentType, resolveScene, safeResolve } from './cdp-session.js';

const RELOAD = `<script>new EventSource('/__vibe__/changes').onmessage = () => location.reload();</script>`;

/** Serve a scene on this machine only and reload the page whenever a file in its folder changes. */
export async function startPreview(scenePath: string, port = 4321): Promise<{ url: string; close: () => void }> {
  const html = resolveScene(scenePath);
  if (!fs.existsSync(html)) throw new Error(`Scene not found: ${html}`);
  const dir = path.dirname(html);
  const pages = new Set<http.ServerResponse>();
  const server = http.createServer((req, res) => {
    const url = decodeURIComponent((req.url || '/').split('?')[0]);
    if (url === '/__vibe__/changes') {
      res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-store' }).write(':\n\n');
      pages.add(res);
      req.on('close', () => pages.delete(res));
      return;
    }
    let file = safeResolve(dir, url === '/' ? `/${path.basename(html)}` : url);
    if (url.startsWith('/runtime/') && (!file || !fs.existsSync(file))) file = safeResolve(BUILTIN_RUNTIME_DIR, url.slice('/runtime'.length));
    if (!file || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
      res.writeHead(404).end();
      return;
    }
    res.writeHead(200, { 'content-type': contentType(file), 'cache-control': 'no-store' });
    if (file === html) res.end(fs.readFileSync(file, 'utf8') + RELOAD);
    else fs.createReadStream(file).pipe(res);
  });
  const listen = (at: number): Promise<void> =>
    new Promise((done, fail) => server.once('error', fail).listen(at, '127.0.0.1', done));
  // Another preview may hold the usual port: any free one will do.
  await listen(port).catch((err) => (err.code === 'EADDRINUSE' ? listen(0) : Promise.reject(err)));
  let timer: NodeJS.Timeout;
  const watcher = fs.watch(dir, { recursive: true }, (_, name) => {
    if (name && !/\.(html|js|json|css|png|jpe?g|webp|svg)$/i.test(name)) return;
    clearTimeout(timer);
    timer = setTimeout(() => pages.forEach((p) => p.write('data: changed\n\n')), 80);
  });
  const { port: at } = server.address() as { port: number };
  return {
    url: `http://127.0.0.1:${at}/`,
    close: () => {
      clearTimeout(timer);
      watcher.close();
      server.close();
      server.closeAllConnections();
    }
  };
}

/** Open a page in the default browser. Quietly does nothing where there is none. */
export function openBrowser(url: string): void {
  const [cmd, args] =
    process.platform === 'darwin' ? ['open', [url]] : process.platform === 'win32' ? ['cmd', ['/c', 'start', '', url]] : ['xdg-open', [url]];
  spawn(cmd as string, args as string[], { stdio: 'ignore', detached: true }).on('error', () => {}).unref();
}
