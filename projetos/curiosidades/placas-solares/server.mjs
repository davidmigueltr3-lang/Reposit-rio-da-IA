import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const BASE = path.dirname(fileURLToPath(import.meta.url));
const THREE = path.join(BASE, 'node_modules/three');
const PORT = Number(process.env.PORT || 8074);
const MIME = {
  '.html': 'text/html; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.mp3': 'audio/mpeg',
  '.mp4': 'video/mp4', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml',
};

function resolveFile(pathname) {
  if (pathname === '/') return path.join(BASE, 'assistir.html');
  if (pathname === '/index.html') return path.join(BASE, 'index.html');
  if (pathname.startsWith('/three/')) {
    const file = path.resolve(THREE, pathname.slice('/three/'.length));
    return file.startsWith(THREE + path.sep) ? file : null;
  }
  const file = path.resolve(BASE, `.${pathname}`);
  return file.startsWith(BASE + path.sep) ? file : null;
}

const server = http.createServer((req, res) => {
  if (!['GET', 'HEAD'].includes(req.method)) {
    res.writeHead(405, { Allow: 'GET, HEAD' }); return res.end();
  }
  let pathname;
  try { pathname = decodeURIComponent(new URL(req.url, 'http://preview.local').pathname); }
  catch { res.writeHead(400); return res.end('Bad URL'); }
  const file = resolveFile(pathname);
  if (!file) { res.writeHead(403); return res.end('Forbidden'); }
  fs.stat(file, (error, stat) => {
    if (error || !stat.isFile()) { res.writeHead(404); return res.end('Not found'); }
    const headers = {
      'Content-Type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream',
      'Accept-Ranges': 'bytes', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff',
    };
    let start = 0, end = stat.size - 1, status = 200;
    const range = req.headers.range;
    if (range) {
      const match = /^bytes=(\d*)-(\d*)$/.exec(range.trim());
      if (!match) { res.writeHead(416, { 'Content-Range': `bytes */${stat.size}` }); return res.end(); }
      if (match[1] === '') { const suffix = Number(match[2]); start = Math.max(0, stat.size - suffix); }
      else start = Number(match[1]);
      if (match[2] && match[1] !== '') end = Math.min(stat.size - 1, Number(match[2]));
      if (start > end || start >= stat.size) { res.writeHead(416, { 'Content-Range': `bytes */${stat.size}` }); return res.end(); }
      status = 206; headers['Content-Range'] = `bytes ${start}-${end}/${stat.size}`;
    }
    headers['Content-Length'] = end - start + 1;
    res.writeHead(status, headers);
    if (req.method === 'HEAD') return res.end();
    fs.createReadStream(file, { start, end }).on('error', () => res.destroy()).pipe(res);
  });
});

server.listen(PORT, '0.0.0.0', () => console.log(`Solar 3D storyboard on 0.0.0.0:${server.address().port}`));
