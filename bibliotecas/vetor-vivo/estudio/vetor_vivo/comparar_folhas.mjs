// Compara duas folhas (PNG) pixel a pixel: serve para provar que uma mudança que não devia mudar o visual (marcar camadas, reorganizar
// código) deixou a folha idêntica. Uso (de estudio/): node vetor_vivo/comparar_folhas.mjs antes.png depois.png
// Saída: "iguais" (código 0) ou quantos pixels mudaram e a caixa onde mudaram (código 1).
import { execFileSync } from 'node:child_process';
import { FFPROBE } from '../ambiente.mjs';
const [a, b] = process.argv.slice(2);
const tam = (f) => execFileSync(FFPROBE, ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', f]).toString().trim().split(',').map(Number);
const cru = (f) => execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-i', f, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], { maxBuffer: 1 << 30 });
const [wa, ha] = tam(a), [wb, hb] = tam(b);
if (wa !== wb || ha !== hb) { console.log(`tamanhos diferentes: ${wa}x${ha} e ${wb}x${hb}`); process.exit(1); }
const A = cru(a), B = cru(b);
let n = 0, x0 = wa, y0 = ha, x1 = -1, y1 = -1;
for (let i = 0; i < A.length; i += 3) {
  if (A[i] !== B[i] || A[i + 1] !== B[i + 1] || A[i + 2] !== B[i + 2]) {
    n++; const p = i / 3, x = p % wa, y = (p / wa) | 0;
    if (x < x0) x0 = x; if (y < y0) y0 = y; if (x > x1) x1 = x; if (y > y1) y1 = y;
  }
}
if (!n) { console.log('iguais'); process.exit(0); }
console.log(`${n} pixels diferentes (${((n / (wa * ha)) * 100).toFixed(3)}%), na caixa x ${x0}-${x1}, y ${y0}-${y1}`);
process.exit(1);
