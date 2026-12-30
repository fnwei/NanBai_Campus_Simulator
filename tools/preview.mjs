// Serve only the built game, never the project, reference images or .git.
import { createServer } from 'node:http';
import { readFile, realpath, stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { extname, join, sep } from 'node:path';

const folder = fileURLToPath(new URL('../game/build/web-desktop/', import.meta.url));
const root = await realpath(folder).catch(() => null);
if (!root || !(await stat(join(root, 'index.html')).catch(() => null))?.isFile()) {
  console.error('还没有 Web 构建。请先运行 VS Code 任务「构建 Web 试玩版」。');
  process.exit(1);
}
const types = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json', '.wasm': 'application/wasm', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.svg': 'image/svg+xml',
  '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg',
  '.wav': 'audio/wav', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.ico':'image/x-icon'
};

const server = createServer(async (req, res) => {
  const fail = (code) => { res.writeHead(code); res.end(); };
  if (!['GET','HEAD'].includes(req.method)) return fail(405);
  if (req.headers.host !== '127.0.0.1:' + server.address().port) return fail(403);
  try {
    const pathname = decodeURIComponent(req.url.split('?')[0]);
    if (pathname.includes('\\') || pathname.includes(':') ||
        pathname.split('/').some(part => part.startsWith('.'))) return fail(403);
    const path = await realpath(join(root, pathname === '/' ? 'index.html' : pathname));
    if (!path.startsWith(root + sep)) return fail(403);
    const file = await stat(path);
    if (!file.isFile()) return fail(404);
    const body = req.method === 'HEAD' ? undefined : await readFile(path);
    res.writeHead(200, {
      'Content-Type': types[extname(path).toLowerCase()] || 'application/octet-stream',
      'Content-Length': file.size, 'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff'
    });
    res.end(body);
  } catch { fail(404); }
});
server.on('error', err => {
  console.error(err.code === 'EADDRINUSE' ? '端口 7463 已占用。请先停止上一次预览。' : err.message);
  process.exitCode = 1;
});
// Fixed origin keeps the game's local storage across runs.
server.listen(7463, '127.0.0.1', () => {
  console.log('Preview: http://127.0.0.1:7463/');
  console.log('结束预览请按 Shift+F5，或在终端按 Ctrl+C。');
});
