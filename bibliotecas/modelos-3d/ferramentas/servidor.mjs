// Servidor estático mínimo da biblioteca (para o visualizador e a folha). Sem dependências.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
export const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.png': 'image/png' };
export function servir(porta = 0) {
  const s = http.createServer((req, res) => {
    if (req.url === '/favicon.ico') return res.writeHead(204), res.end();
    let u = decodeURIComponent(new URL(req.url, 'http://x').pathname); if (u === '/') u = '/visualizador.html';
    const p = path.normalize(path.join(RAIZ, u));
    if (!p.startsWith(RAIZ)) return res.writeHead(403), res.end();
    fs.readFile(p, (e, d) => e ? (res.writeHead(404), res.end('nao encontrado')) : (res.writeHead(200, { 'Content-Type': TIPOS[path.extname(p)] || 'application/octet-stream', 'Cache-Control': 'no-store' }), res.end(d)));
  });
  return new Promise((ok) => s.listen(porta, '127.0.0.1', () => ok(s)));
}
