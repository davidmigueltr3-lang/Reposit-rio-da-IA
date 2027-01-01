import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import * as THREE from '../../espaco-em-codigo-main/estudio/motor3d/node_modules/three/build/three.module.js';
import { MODELOS_CINEMATICOS, FABRICAS_COLECAO_CINEMATICA, criarModeloCinematico } from './index.mjs';

const ids = new Set();
const names = new Set();
const geometryFingerprints = new Set();
const report = [];
const interioresEsperados = Object.freeze({
  'escola-comunitaria': ['escola-escada-degrau-', 'escola-sala-aula-terreo-', 'escola-sala-aula-superior-'],
  'biblioteca-de-bairro': ['biblioteca-mesa-silencio-', 'biblioteca-estante-interior-', 'biblioteca-luminaria-'],
  'unidade-de-saude': ['clinica-balcao-de-recepcao', 'clinica-maca-de-exame-colchao', 'clinica-cadeira-de-espera-'],
  'mercado-municipal': ['banca-modular', 'mercado-cesto-de-frutas-', 'mercado-difusor-quente'],
  'estacao-elevatoria': ['estacao-skid-interior-das-bombas', 'estacao-voluta-da-bomba', 'estacao-quadro-eletrico-interno'],
});
const modelosComFormaSuavizada = new Set([
  'escola-comunitaria', 'biblioteca-de-bairro', 'unidade-de-saude', 'mercado-municipal', 'estacao-elevatoria',
  'onibus-urbano', 'van-de-servico', 'caminhao-coleta-seletiva', 'bicicleta-cargo', 'moto-eletrica',
  'abrigo-onibus-acessivel', 'estacao-reciclagem', 'estacao-recarga-ve', 'filtro-areia-carvao',
  'kit-amostragem-agua', 'microscopio-didatico', 'passarela-acessivel', 'travessia-elevada',
  'jardim-biorretencao', 'telhado-verde', 'sensor-nivel-agua', 'rolo-compactador', 'escavadeira-compacta',
]);

function fingerprint(root) {
  root.updateMatrixWorld(true);
  const rows = [];
  root.traverse((object) => {
    if (!object.isMesh || object.userData.contornoModelo) return;
    const geometry = object.geometry;
    geometry.computeBoundingBox();
    const bounds = geometry.boundingBox;
    const material = Array.isArray(object.material) ? object.material[0] : object.material;
    rows.push([
      geometry.type,
      geometry.getAttribute('position')?.count ?? 0,
      geometry.index?.count ?? 0,
      bounds.min.toArray().map((n) => Number(n.toFixed(4))),
      bounds.max.toArray().map((n) => Number(n.toFixed(4))),
      object.matrixWorld.elements.map((n) => Number(n.toFixed(4))),
      material?.color?.getHexString?.() ?? '',
      Boolean(material?.transparent),
    ]);
  });
  rows.sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b)));
  return createHash('sha256').update(JSON.stringify(rows)).digest('hex');
}

for (const ficha of MODELOS_CINEMATICOS) {
  assert(!ids.has(ficha.id), `ID duplicado: ${ficha.id}`);
  assert(!names.has(ficha.nome), `Nome duplicado: ${ficha.nome}`);
  ids.add(ficha.id);
  names.add(ficha.nome);
  assert(FABRICAS_COLECAO_CINEMATICA[ficha.id], `Fábrica ausente para ${ficha.id}`);

  const modelo = criarModeloCinematico(THREE, ficha.id);
  assert.equal(modelo.raiz.name, `modelo-3d-${ficha.id}`);
  assert.equal(modelo.raiz.userData.modelo3D.id, ficha.id);
  assert.equal(modelo.metadata.id, ficha.id);
  const caixas = new THREE.Box3().setFromObject(modelo.raiz);
  const tamanho = caixas.getSize(new THREE.Vector3());
  assert([tamanho.x, tamanho.y, tamanho.z].every((n) => Number.isFinite(n) && n > 0.05), `bounds inválidos (${ficha.id}): ${tamanho.toArray()}`);

  let malhas = 0;
  let contornos = 0;
  let triangulos = 0;
  let nomeadas = 0;
  let malhasArredondadas = 0;
  const nomesMalhas = [];
  modelo.raiz.traverse((objeto) => {
    if (!objeto.isMesh) return;
    if (objeto.userData.contornoModelo) { contornos++; return; }
    malhas++;
    triangulos += objeto.geometry.index ? objeto.geometry.index.count / 3 : objeto.geometry.getAttribute('position').count / 3;
    if (objeto.geometry.type === 'ExtrudeGeometry') malhasArredondadas++;
    nomesMalhas.push(objeto.name);
    if (objeto.name) nomeadas++;
    for (const valor of objeto.geometry.getAttribute('position').array) assert(Number.isFinite(valor), `${ficha.id} contém vértice não finito`);
  });
  assert(malhas >= 10, `${ficha.id} precisa de geometria própria e legível; encontrou ${malhas} meshes`);
  assert(contornos === malhas, `${ficha.id} deve ter um contorno acompanhado para cada mesh original`);
  assert(nomeadas === malhas, `${ficha.id} contém meshes sem nome`);
  assert(triangulos >= 80, `${ficha.id} tem geometria insuficiente para a descrição: ${triangulos} triângulos`);
  if (modelosComFormaSuavizada.has(ficha.id)) assert(malhasArredondadas > 0, `${ficha.id} deveria usar formas com cantos suavizados`);
  if (interioresEsperados[ficha.id]) {
    for (const prefixo of interioresEsperados[ficha.id]) assert(nomesMalhas.some((nome) => nome.startsWith(prefixo)), `${ficha.id} não contém o elemento interior ${prefixo}`);
  }

  modelo.animar(0);
  modelo.animar(1.7);
  modelo.animar(12.4);
  modelo.configurar({ animada: false, mostrarAgua: false, mostrarFluxo: false, mostrarCorte: true, mostrarContorno: false, escala: 1 });
  let contornosVisiveis = 0;
  modelo.raiz.traverse((objeto) => { if (objeto.isMesh && objeto.userData.contornoModelo && objeto.visible) contornosVisiveis++; });
  assert.equal(contornosVisiveis, 0, `${ficha.id} não respeitou a opção de desligar o contorno`);
  modelo.animar(18.6);
  modelo.configurar({ animada: true, mostrarContorno: true, escala: [1, 1, 1] });
  let contornosAtivos = 0;
  modelo.raiz.traverse((objeto) => { if (objeto.isMesh && objeto.userData.contornoModelo && objeto.visible) contornosAtivos++; });
  assert.equal(contornosAtivos, contornos, `${ficha.id} não religou todos os contornos`);
  assert.equal(modelo.raiz.scale.x, 1);
  assert.equal(modelo.raiz.scale.y, 1);
  assert.equal(modelo.raiz.scale.z, 1);

  const geoHash = fingerprint(modelo.raiz);
  assert(!geometryFingerprints.has(geoHash), `Huella geométrica duplicada: ${ficha.id}`);
  geometryFingerprints.add(geoHash);
  report.push({ id: ficha.id, familia: ficha.familia, meshes: malhas, malhasArredondadas, triangulos, contornos, dimensoesVisuais: tamanho.toArray().map((n) => Number(n.toFixed(2))) });
}

assert.equal(MODELOS_CINEMATICOS.length, 50);
assert.equal(ids.size, 50);
assert.equal(names.size, 50);
assert.equal(geometryFingerprints.size, 50, 'As 50 peças devem ter geometrias distintas, não apenas nomes diferentes.');
assert.equal(Object.keys(FABRICAS_COLECAO_CINEMATICA).length, 50);
const aliases = Object.entries(await import('./index.mjs')).filter(([nome]) => nome.startsWith('criar') && nome !== 'criarModeloCinematico');
assert.equal(aliases.length, 50, 'a API deve expor um alias público para cada modelo');
const aliasIds = new Set();
for (const [nome, fabrica] of aliases) {
  assert.equal(typeof fabrica, 'function', `${nome} não é uma fábrica pública`);
  const modelo = fabrica(THREE);
  assert(ids.has(modelo.metadata.id), `${nome} aponta para ID fora do catálogo`);
  assert(!aliasIds.has(modelo.metadata.id), `mais de um alias aponta para ${modelo.metadata.id}`);
  aliasIds.add(modelo.metadata.id);
}
assert.equal(aliasIds.size, 50, 'os aliases devem cobrir os 50 IDs, sem colisões');
const catalogo = JSON.parse(await readFile(new URL('../catalogo.json', import.meta.url), 'utf8'));
const fichaCatalogo = catalogo.categorias.find((categoria) => categoria.id === 'colecao-cinematica');
assert.equal(fichaCatalogo?.quantidade, 50, 'catálogo deve declarar as 50 fábricas implementadas');
assert.equal(catalogo.contagemReferencia.entradasBaseReutilizaveis, 157, 'contagem total deve incluir 50 modelos distintos');
assert.equal(catalogo.contagemReferencia.proceduraisOuAdaptadas, 153);
assert.throws(() => criarModeloCinematico(THREE, 'id-inexistente'), RangeError);
assert.throws(() => criarModeloCinematico({}, MODELOS_CINEMATICOS[0].id), TypeError);

console.log(JSON.stringify({
  resultado: 'APROVADO',
  modelos: MODELOS_CINEMATICOS.length,
  idsUnicos: ids.size,
  nomesUnicos: names.size,
  huellasGeometricasUnicas: geometryFingerprints.size,
  meshes: report.reduce((total, item) => total + item.meshes, 0),
  meshesRenderizadosComContorno: report.reduce((total, item) => total + item.meshes + item.contornos, 0),
  malhasArredondadas: report.reduce((total, item) => total + item.malhasArredondadas, 0),
  triangulos: report.reduce((total, item) => total + item.triangulos, 0),
  triangulosComContorno: report.reduce((total, item) => total + item.triangulos * 2, 0),
  edificiosComInterioresVerificados: Object.keys(interioresEsperados).length,
  porFamilia: Object.fromEntries([...new Set(report.map((item) => item.familia))].map((familia) => [familia, report.filter((item) => item.familia === familia).length])),
  itens: report,
}, null, 2));
