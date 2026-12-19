// Abre o visualizador ao vivo: node ferramentas/servir.mjs [porta]  ->  http://127.0.0.1:PORTA/?ao_vivo=1&cat=personagens
import { servir } from './servidor.mjs';
const s = await servir(Number(process.argv[2] || 8080));
console.log(`http://127.0.0.1:${s.address().port}/?ao_vivo=1   (filtros: &cat=natureza  &ids=casa,carro  &acao=andar  &c=300)`);
