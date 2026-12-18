// CAMADAS de um item: o que é a PEÇA (assunto) e o que é o cenário que a acompanha na folha (fundo, ambiente, chão, contexto, frente).
// Quem constrói um ativo marca cada pedaço de cenário com marcarCamada(obj, 'ambiente'); o que não tem marca é o assunto.
// Quem usa escolhe o que leva: soCamadas(item, ['assunto', 'chao']) tira do item tudo o que não foi pedido. Sem escolher, o item vem inteiro
// (como na folha). Assim uma cena (ou uma IA montando uma cena) pega só a peça e não herda as bolinhas, o palco ou a calçada de outra peça.
//
// Regra dos ELEMENTOS SOLTOS: pontos(), nuvem(), halo(), haloEmAneis() e parentes (bokeh, poeira, estrelas, brilho, névoa) saem do kit com
// userData.elementoSolto (nome próprio: espaco_base.js já usa userData.solto para outra coisa). Cada um precisa de DONO explícito. Ninguém fica "talvez cenário": o verificador `node vetor_vivo/medir_camadas.mjs` lista o
// que está sem dono e reprova. Há dois jeitos de dar dono:
//   daPeca(obj)               o brilho, a textura ou a sombra é DA PEÇA em que está (farol, janela acesa, grânulo, textura de órgão). Segue a
//                             peça: se ela for o assunto, é assunto; se a cena puser a peça como contexto ou fundo, vai junto. Use dentro de
//                             construtores reaproveitáveis.
//   marcarCamada(obj, nome)   o nó É daquela camada (cenário: fundo, ambiente, chao, contexto, frente). 'assunto' aqui FORÇA o nó a ser o
//                             assunto mesmo dentro de um grupo de cenário (o carro dentro do grupo da pista); não use 'assunto' num
//                             construtor reaproveitável, senão o brilho de uma peça usada como contexto fica boiando na vista "só a peça".
export const CAMADAS = {
  fundo: 'atrás de tudo: céu, parede, disco de luz, halo grande',
  ambiente: 'soltos no ar: bokeh, poeira, estrelas, partículas (as "bolinhas")',
  chao: 'onde a peça pisa: chão, calçada, poça de luz, névoa rente (a sombra de contato da própria peça fica com a peça)',
  contexto: 'objetos que só dão contexto: árvore, poste, móvel ao lado',
  assunto: 'a peça em si: o que não tem marca, o que é daPeca (brilho, textura, sombra de contato) e o que foi forçado como assunto',
  frente: 'primeiro plano: moitas, juncos, bokeh da frente',
};
export const ORDEM_CAMADAS = ['fundo', 'ambiente', 'chao', 'contexto', 'assunto', 'frente']; // de trás para a frente

export function marcarCamada(obj, nome) {
  if (!(nome in CAMADAS)) throw new Error(`camada desconhecida: ${nome} (use ${Object.keys(CAMADAS).join(', ')})`);
  obj.userData.camada = nome;
  return obj;
}

// o nó pertence à peça em que está (segue a camada dela); serve de dono para elemento solto
export function daPeca(obj) {
  obj.userData.daPeca = true;
  return obj;
}

// elemento solto do kit (bokeh, poeira, halo...): o verificador cobra dono para cada um
export function marcarSolto(obj, tipo) {
  obj.userData.elementoSolto = tipo;
  return obj;
}

const marca = (o) => (o.userData && o.userData.camada) || null;
const temMarcaDentro = (o) => { let s = false; o.traverse((q) => { if (q !== o && marca(q)) s = true; }); return s; };

// camada de um nó: a marca mais próxima subindo pela árvore (a de dentro vale sobre a de fora); null se ninguém marcou
export function camadaDe(obj) {
  for (let q = obj; q; q = q.parent) if (marca(q)) return marca(q);
  return null;
}

// dono de um elemento solto: a camada marcada acima dele, ou 'peça' se ele (ou um pai) foi marcado daPeca antes de qualquer camada
export function donoDe(obj) {
  for (let q = obj; q; q = q.parent) { if (marca(q)) return marca(q); if (q.userData && q.userData.daPeca) return 'peça'; }
  return null;
}

// { nome: [nós] } com os nós marcados de mais alto nível em cada camada, e quantas malhas sem marca o item tem (o assunto implícito)
export function camadasDe(item) {
  const raiz = item.raiz || item, r = {};
  const visitar = (o, atual) => {
    const m = marca(o);
    if (m && m !== atual) (r[m] = r[m] || []).push(o);
    for (const f of o.children) visitar(f, m || atual);
  };
  visitar(raiz, null);
  let n = 0;
  raiz.traverse((o) => { if (o.isMesh && !camadaDe(o)) n++; });
  return { ...r, semMarca: n };
}

// nomes das camadas que o item tem de fato (para o catálogo e a lista de máquina): 'assunto' entra se houver malha sem marca ou marcada assunto
export function nomesDasCamadas(item) {
  const c = camadasDe(item), s = new Set(Object.keys(c).filter((k) => k !== 'semMarca'));
  if (c.semMarca > 0) s.add('assunto');
  return ORDEM_CAMADAS.filter((k) => s.has(k));
}

// usar uma peça INTEIRA como uma camada numa cena (a árvore como contexto, o prédio como fundo): tira as marcas de camada de dentro (o
// palco, o céu e o chão que a peça trazia passam a seguir a raiz) e marca a raiz. Só mexe em userData. Para levar só a peça, sem o cenário
// dela: comoCamada(soCamadas(item, ['assunto']), 'contexto').
export function comoCamada(item, nome) {
  const raiz = item.raiz || item;
  raiz.traverse((o) => { if (o !== raiz && o.userData) delete o.userData.camada; });
  marcarCamada(raiz, nome);
  return item;
}

// deixa no item só as camadas da lista. Grupo misto (tem marca dentro) fica como contêiner e decide filho por filho; o resto sai inteiro
// do grafo. Cada nó vale pela marca mais próxima; sem marca nenhuma, é assunto.
export function soCamadas(item, lista = ['assunto']) {
  const raiz = item.raiz || item;
  const tirar = [], apagar = [];
  const visitar = (o, herdada) => {
    for (const f of [...o.children]) {
      const m = marca(f) || herdada;
      if (temMarcaDentro(f)) {
        if (f.isMesh && f.material && !lista.includes(m)) apagar.push(f); // malha que é contêiner de outra camada: some só ela
        visitar(f, m);
      } else if (!lista.includes(m)) tirar.push(f);
    }
  };
  visitar(raiz, marca(raiz) || 'assunto');
  for (const o of tirar) o.parent && o.parent.remove(o);
  for (const o of apagar) { o.material = o.material.clone(); o.material.visible = false; }
  item.camadas = lista.slice();
  return item;
}
