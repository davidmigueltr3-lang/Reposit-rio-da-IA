// Cenas em CAMADAS com paralaxe da família `espaco` (v2): campo de estrelas, campo de asteroides, cometa, galáxia, buraco negro,
// nebulosa e sistema solar. Cada cena é feita com cenaEmCamadas: camadas com profundidade d (d>0 fundo, mais lento e mais claro;
// d=0 ação; d<0 primeiro plano, mais rápido) e uma câmera que NUNCA para (camLoop: deriva, zoom e roll mínimo, em loop fechado).
// Escala livre. Planos longe usam bruma(); reflexos de lente aparecem onde há luz forte.
// CAMADAS (kit/camadas.js): céu e o que mora nele (nebulosas, Via Láctea, planeta ao fundo) = fundo; poeira, bruma e brilhos soltos = ambiente;
// objetos secundários (corpo distante, rochas longe, estrela que orbita, cometa de passagem) = contexto; o tema da cena = daPeca (é o assunto);
// bokeh, rochas de primeiro plano e reflexos de lente = frente.
import { COR, tons, mistura, naPaleta } from '../kit/cor.js';
import { circulo, elipse, retangulo, anel, poligono, caminho, traco, grupo, pivo, halo, rad } from '../kit/forma.js';
import { recortar, brilho, arco, listras, pontos, nuvem, estrela4, haloEmAneis, bruma, esfera } from '../kit/detalhe.js';
import { aleatorio } from '../kit/aleatorio.js';
import { ease, ciclo, vaiEVolta } from '../kit/anim.js';
import { cenaEmCamadas, reflexosDeLente } from '../kit/paralaxe.js';
import { marcarCamada, daPeca } from '../kit/camadas.js'; // separa o cenário da peça
import { TAU, lim, suave, mod, T, luzDe, sobraDe, senP, cosP, pulso, graus, soltar, opacidade, arcoAnel, cinta, mancha, crateraRica, corpoEsferico, ceuEstrelado, haloRespirando, orbitaTracejada, brilhosPulsando, camLoop, pontosEm } from './espaco_base.js';
import { planetaMini, estrelaSol } from './espaco_astros.js';

// uma camada da cena: o conteúdo ganha z achatado para as camadas nunca se misturarem na profundidade
const camada = (nome, raiz, d, animar) => { raiz.scale.z = 0.2; return { nome, raiz, d, animar }; };
function montarCena(camadas, periodo, cam, luz = null) {
  const camera = camLoop(periodo, cam);
  const cena = cenaEmCamadas({ camadas, camera });
  if (luz) {
    const rf = reflexosDeLente(luz.pos, luz.n || 4, { tamanho: luz.tamanho || 0.8, op: luz.op || 0.14 });
    rf.raiz.position.z = 5;
    cena.raiz.add(marcarCamada(rf.raiz, 'frente')); // reflexo de lente é da câmera, não da peça
    const base = cena.animar;
    cena.animar = (t) => { base(t); rf.animar(camera(t)); };
  }
  return cena;
}

// ============================================================ campo de estrelas
const TONS_CAMPO = {
  frio: { cores: [COR.branco, COR.ciano, COR.azul, COR.anil], quentes: [COR.amarelo, COR.rosa], nebulosas: [COR.anil, COR.azul, COR.roxo], faixa: COR.anil, objeto: 'saturno', brilho: COR.ciano },
  quente: { cores: [COR.branco, COR.amarelo, COR.laranja, COR.rosa], quentes: [COR.amarelo, COR.laranja], nebulosas: [COR.magenta, COR.coral, COR.roxo], faixa: COR.magenta, objeto: 'marte', brilho: COR.amarelo },
  misto: { cores: [COR.branco, COR.ciano, COR.amarelo, COR.magenta], quentes: [COR.amarelo, COR.rosa], nebulosas: [COR.roxo, COR.turquesa, COR.magenta], faixa: COR.roxo, objeto: 'terra', brilho: COR.rosa },
};

export function campoEstrelas({ tom = 'frio', semente = 1 } = {}) {
  const R = aleatorio(semente), C = TONS_CAMPO[tom] || TONS_CAMPO.frio, P = 16;
  const ang = R.faixa(14, 24) * (R.sim() ? 1 : -1);
  // d = 18: nebulosas gigantes, baixas e frias (blobs em 3 tons) e poeira
  const fundo = marcarCamada(grupo('nebulosas'), 'fundo');
  C.nebulosas.forEach((c, i) => fundo.add(nuvem(10, semente + i, c, { w: 14, h: 6, rMin: 0.8, rMax: 1.7, op: 0.1, x: R.faixa(-6, 6), y: R.faixa(-3, 3), z: i * 0.01 })));
  const ceuLonge = ceuEstrelado(semente, { w: 40, h: 26, periodo: P, brilhos: 3, cores: [COR.branco, luzDe(C.faixa), luzDe(C.cores[1])], quentes: C.quentes, escala: 1.5, bokeh: 1, z: 0.05, n: 1.2 });
  fundo.add(ceuLonge.raiz);
  // d = 10: a faixa mais densa (Via Láctea): blobs em 3 tons + muita estrela miúda, tudo inclinado
  const faixa = marcarCamada(grupo('via-lactea', [], { rot: ang }), 'fundo');
  faixa.add(nuvem(24, semente + 5, C.faixa, { w: 24, h: 3.0, rMin: 0.4, rMax: 0.9, op: 0.17 }), nuvem(16, semente + 6, COR.rosa, { w: 18, h: 1.6, rMin: 0.25, rMax: 0.6, op: 0.13, z: 0.01 }), pontos(240, semente + 7, [COR.branco.base, luzDe(C.faixa), luzDe(C.cores[1])], { w: 26, h: 4, rMin: 0.02, rMax: 0.06, op: 0.9, z: 0.02 }), pontos(60, semente + 8, [COR.branco.base, ...C.quentes.map((c) => c.luz)], { w: 24, h: 3.2, rMin: 0.05, rMax: 0.09, op: 0.9, z: 0.021 }));
  // d = 5: estrelas médias, em duas camadas que cintilam em fases diferentes
  const ceuMeio = ceuEstrelado(semente + 1, { w: 26, h: 16, periodo: P, brilhos: 5, cores: C.cores, quentes: C.quentes, escala: 1.2, bokeh: 0, z: 0 });
  // d = 2.5: um corpo distante com halo em anéis (planeta pequeno com volume)
  const mini = planetaMini(C.objeto, { semente });
  const distante = marcarCamada(grupo('distante', [], { x: R.faixa(2.6, 3.4) * (R.sim() ? 1 : -1), y: R.faixa(0.6, 1.6) }), 'contexto');
  const escDist = C.objeto === 'saturno' ? 0.34 : 0.5;
  mini.raiz.scale.setScalar(escDist);
  const hD = haloRespirando(escDist * 1.4, 5, T(C.nebulosas[0].base), 0.08, { periodo: P, z: -0.3 });
  distante.add(hD.raiz, mini.raiz);
  const orbD = orbitaTracejada(escDist * 3.1, escDist * 1.1, { cor: COR.cinza, rot: -12, op: 0.4, periodo: P, z: -0.2, n: 40 });
  distante.add(orbD.raiz);
  // d = 0: estrelas brilhantes com halo, halo em anéis e brilho de 4 pontas (cada uma pulsa em fase própria) e duas estrelas cadentes
  const perto = daPeca(grupo('brilhantes')); // o tema do campo: as estrelas brilhantes e as cadentes
  const brilhantes = Array.from({ length: 9 }, (_, i) => {
    const x = R.faixa(-6.5, 6.5), y = R.faixa(-4, 4), r = R.faixa(0.12, 0.3), cor = i % 3 === 0 ? C.quentes[0] : C.cores[i % C.cores.length];
    const g = grupo('b', [halo(r * 7, cor.base, 0.5, { z: -0.002 }), haloEmAneis(r * 1.6, 3, T(cor.base), 0.1, { z: -0.001 }), estrela4(r * 1.8, T(cor.luz), { z: 0.001 }), circulo(r * 0.5, T(COR.branco.base), { z: 0.002, grad: 'liso' })], { x, y, z: i * 0.003 });
    perto.add(g); return { g, k: 1 + (i % 2), fase: R.n(), r };
  });
  const cadentes = [0, 1].map((i) => {
    const g = grupo('cadente', [cinta((s) => [-s * 2.6, 0], (s) => 0.12 * (1 - s) + 0.01, 14, luzDe(C.cores[1]), { op: 0.55, grad: 'liso' }), cinta((s) => [-s * 1.6, 0], (s) => 0.06 * (1 - s) + 0.005, 10, T(COR.branco.base), { op: 0.9, grad: 'liso', z: 0.001 }), circulo(0.06, T(COR.branco.base), { z: 0.002, grad: 'liso' }), halo(0.5, C.brilho.base, 0.6)], { rot: 200 + i * 15 });
    perto.add(g); return { g, t0: 0.12 + i * 0.5, x0: -3 + i * 5, y0: 3.2 - i * 1.4, dx: 5.5, dy: -2 };
  });
  // d = -0.9: primeiro plano, bokeh grande e desfocado que corre mais que o resto
  const frente = marcarCamada(grupo('frente', [pontos(10, semente + 11, [COR.anil.base, luzDe(C.faixa), COR.azul.base], { w: 22, h: 14, rMin: 0.5, rMax: 1.5, op: 0.1 }), pontos(18, semente + 12, [luzDe(C.cores[1]), COR.branco.base], { w: 22, h: 14, rMin: 0.08, rMax: 0.2, op: 0.4, z: 0.01 })]), 'frente');
  const cena = montarCena([camada('nebulosas', fundo, 18, null), camada('via-lactea', faixa, 10, null), camada('estrelas', ceuMeio.raiz, 5, null), camada('distante', distante, 2.5, null), camada('brilhantes', perto, 0, null), camada('frente', frente, -0.9, null)], P, { ax: 1.5, ay: 0.7, az: 0.24, roll: 0.9 });
  const base = cena.animar;
  cena.animar = (t) => {
    base(t);
    ceuLonge.animar(t); ceuMeio.animar(t); hD.animar(t); orbD.animar(t);
    mini.girar(360 * (ciclo(t, P) + 0.035 * Math.sin(TAU * ciclo(t, P))));
    faixa.position.x = 0.4 * senP(t, P, 1, 0.5);
    brilhantes.forEach((b) => { const k = 0.3 + 0.7 * pulso(t, P, b.k, b.fase); b.g.scale.setScalar(k); b.g.rotation.z = rad(20 * (k - 0.5)); });
    cadentes.forEach((c) => { const u = lim((ciclo(t, P) - c.t0) / 0.2), e = ease.inOut(u); c.g.visible = u > 0 && u < 1; c.g.position.set(c.x0 + c.dx * e, c.y0 + c.dy * e, 0.2); c.g.scale.setScalar(Math.sin(Math.PI * u)); });
    frente.position.x = 0.5 * senP(t, P, 1, 2);
  };
  cena.animar(0);
  return cena;
}

// ============================================================ rocha rica (asteroide e núcleo de cometa)
// Silhueta irregular recortada: sombra embaixo, parte iluminada deslocada para a luz, crateras, trinca e fio de luz na borda iluminada.
export function rochaRica(raio, tom, R, { n = 11, crateras = 3, specular = true } = {}) {
  const pts = [];
  for (let i = 0; i < n; i++) { const a = (TAU * i) / n + R.faixa(-0.15, 0.15), rr = raio * R.faixa(0.74, 1.12); pts.push([rr * Math.cos(a), rr * Math.sin(a)]); }
  const base = poligono(pts, tons(tom.sombra), { grad: 'liso' });
  const filhos = [poligono(pts.map(([x, y]) => [x * 0.93 - raio * 0.05, y * 0.93 + raio * 0.06]), tom, { grad: 'd', forca: 0.7, z: 0.001 })];
  // faces: uma faixa mais escura e uma mais clara cruzando a pedra (planos da rocha)
  filhos.push(poligono([[-raio, raio * 0.15], [raio, -raio * 0.35], [raio, -raio * 0.62], [-raio, -raio * 0.12]], tons(tom.sombra), { grad: 'liso', op: 0.35, z: 0.002 }));
  filhos.push(poligono([[-raio, raio * 0.75], [raio, raio * 0.35], [raio, raio * 0.2], [-raio, raio * 0.6]], tons(tom.luz), { grad: 'liso', op: 0.3, z: 0.003 }));
  for (let i = 0; i < crateras; i++) { const c = crateraRica(tom, i === 0), a = raio * R.faixa(0.1, 0.22), d = R.faixa(0.3, 0.52) * raio, ang = (i / crateras) * TAU + R.faixa(-0.4, 0.4); c.scale.set(a, a * R.faixa(0.7, 1), 1); c.position.set(d * Math.cos(ang), d * Math.sin(ang), 0.01 + i * 0.002); filhos.push(c); }
  const borda = pts.filter(([x, y]) => x * -0.6 + y * 0.8 > raio * 0.15);
  if (borda.length > 1) filhos.push(traco(borda.map(([x, y]) => [x * 0.9, y * 0.9]), raio * 0.06, tons(tom.luz), { grad: 'liso', op: 0.75, z: 0.03 }));
  filhos.push(traco([[-raio * 0.2, raio * 0.3], [raio * 0.1, raio * 0.05], [raio * 0.35, -raio * 0.1]], raio * 0.03, tons(tom.sombra), { grad: 'liso', op: 0.7, z: 0.02 }));
  const g = recortar(base, filhos);
  if (specular) g.add(brilho(raio * 0.16, { x: -raio * 0.38, y: raio * 0.4, rot: 40 }));
  return g;
}

// ============================================================ campo de asteroides
const PALETAS_AST = {
  cinza: { tons: [T(naPaleta('#B0A5AE')), COR.cinza, COR.grafite, COR.marrom], ar: COR.anil, glow: COR.azul, planeta: COR.roxo },
  ferrugem: { tons: [T(naPaleta('#C9603E')), COR.marrom, COR.laranja, COR.coral], ar: COR.magenta, glow: COR.laranja, planeta: COR.coral },
  gelo: { tons: [COR.ciano, COR.azul, COR.branco, COR.turquesa], ar: COR.azul, glow: COR.ciano, planeta: COR.anil },
};

export function campoAsteroides({ tipo = 'cinza', semente = 1 } = {}) {
  const R = aleatorio(semente), C = PALETAS_AST[tipo] || PALETAS_AST.cinza, P = 24, W = 24;
  const fundoC = marcarCamada(grupo('fundo'), 'fundo');
  const ceu = ceuEstrelado(semente, { w: 40, h: 26, periodo: P, brilhos: 3, cores: [COR.branco, luzDe(C.ar), luzDe(C.glow)], escala: 1.4, bokeh: 1, z: 0.05, neblina: [C.ar, C.glow, COR.roxo] });
  // planeta gigante e apagado ao fundo, com halo em anéis (só um pedaço aparece)
  const corpoG = corpoEsferico(4.2, C.planeta, { incl: 10, especular: false });
  [[-50, -30, 0.5], [-10, -5, 0.4], [30, 20, 0.45], [60, -45, 0.3]].forEach(([a, b, c], i) => corpoG.giro.add(poligono([[-6, a / 40 + b / 90], [6, a / 40 + b / 90 - 0.2], [6, a / 40 + b / 90 - 0.2 - c], [-6, a / 40 + b / 90 - c]], i % 2 ? luzDe(C.planeta) : tons(C.planeta.sombra), { grad: 'liso', op: 0.3, z: 0.002 * i })));
  const gigante = grupo('gigante', [haloEmAneis(5, 5, T(C.glow.base), 0.06, { z: -0.01 }), corpoG.montar()], { x: 7.5, y: -4.5 });
  fundoC.add(ceu.raiz, gigante);
  // d = 8: nuvem de poeira e asteroides distantes (pequenos, claros e menos saturados: bruma)
  const poeira = marcarCamada(grupo('poeira', [nuvem(34, semente + 2, C.ar, { w: 22, h: 3.5, rMin: 0.5, rMax: 1.1, op: 0.14, y: -1 }), nuvem(24, semente + 3, C.glow, { w: 18, h: 2.4, rMin: 0.35, rMax: 0.8, op: 0.1, y: 1.4, z: 0.01 })]), 'ambiente');
  const rochas = [];
  const rocha = (pai, raio, d, nome) => {
    const hex = (c) => tons(bruma(c.base, d > 0 ? Math.min(0.8, d / 10) : 0));
    const tom = d > 0 ? hex(R.escolher(C.tons)) : (d < 0 ? tons(mistura(R.escolher(C.tons).base, tons(COR.tinta.base).base, 0.45)) : R.escolher(C.tons));
    const g = grupo(nome, [rochaRica(raio, tom, R, { n: raio > 0.5 ? 12 : 9, crateras: raio > 0.4 ? 4 : 2, specular: d <= 3 })]);
    pai.add(g);
    rochas.push({ g, x0: R.faixa(-W / 2, W / 2), y: R.faixa(-3.4, 3.4), n: R.inteiro(1, d > 3 ? 1 : 2), giros: R.inteiro(1, 3) * (R.sim() ? 1 : -1), a0: R.faixa(0, 360), bob: R.faixa(0.05, 0.2), fase: R.faixa(0, TAU), d, nome });
  };
  const longe = marcarCamada(grupo('longe'), 'contexto'); for (let i = 0; i < 16; i++) rocha(longe, R.faixa(0.12, 0.26), 8, 'rocha-longe');
  const meio = marcarCamada(grupo('meio'), 'contexto'); for (let i = 0; i < 9; i++) rocha(meio, R.faixa(0.28, 0.5), 3, 'rocha-meio');
  const acao = grupo('acao'); for (let i = 0; i < 5; i++) rocha(acao, R.faixa(0.6, 1.0), 0, 'rocha-acao'); // as rochas da ação (sem marca) são o assunto
  const frente = marcarCamada(grupo('frente'), 'frente'); for (let i = 0; i < 3; i++) rocha(frente, R.faixa(1.4, 2.0), -0.9, 'rocha-frente');
  const cacos = pontos(34, semente + 6, [tons(C.tons[0].base).base, luzDe(C.tons[0]), COR.branco.base], { w: 22, h: 14, rMin: 0.04, rMax: 0.12, op: 0.8, z: 0.02 });
  frente.add(cacos);
  // brilhos que cintilam nas arestas das rochas grandes (a luz bate e some)
  const brilhos = brilhosPulsando([[-4.5, 2.2, 0.2], [3.2, -1.2, 0.16], [5.5, 2.6, 0.14], [-2, -2.8, 0.12]], { periodo: P });
  acao.add(marcarCamada(brilhos.raiz, 'ambiente')); // ficam no lugar (não seguem as rochas): cenário
  const cena = montarCena([camada('fundo', fundoC, 14, null), camada('poeira', poeira, 8, null), camada('longe', longe, 8, null), camada('meio', meio, 3, null), camada('acao', acao, 0, null), camada('frente', frente, -0.9, null)], P, { ax: 1.2, ay: 0.55, az: 0.2, roll: 0.8 });
  const base = cena.animar;
  cena.animar = (t) => {
    base(t);
    ceu.animar(t); brilhos.animar(t);
    const c = ciclo(t, P);
    rochas.forEach((o) => {
      // deriva em loop (n voltas da janela por loop, com leve ease) + giro em voltas inteiras por loop
      const u = c + 0.03 * Math.sin(TAU * c);
      o.g.position.set(mod(o.x0 + o.n * W * u + W / 2, W) - W / 2, o.y + o.bob * senP(t, P, 1, o.fase), 0);
      o.g.rotation.z = rad(o.a0 + 360 * o.giros * u);
    });
    poeira.position.x = 0.5 * senP(t, P, 1, 0.4);
    cacos.position.x = -0.6 * senP(t, P, 1, 1.4);
    gigante.rotation.z = rad(1.2 * senP(t, P, 1));
  };
  cena.animar(0);
  return cena;
}

// ============================================================ cometa
const COMETAS = {
  gelo: { coma: COR.ciano, ion: COR.ciano, ion2: COR.branco, poeira: COR.amarelo, poeira2: COR.areia, pl: 0.75, ql: 1.0, nucleo: T(naPaleta('#B0A5AE')), fundo: COR.anil },
  poeira: { coma: COR.areia, ion: COR.azul, ion2: COR.ciano, poeira: COR.laranja, poeira2: COR.amarelo, pl: 1.0, ql: 0.55, nucleo: COR.marrom, fundo: COR.magenta },
  verde: { coma: COR.verde, ion: COR.turquesa, ion2: COR.ciano, poeira: COR.limao, poeira2: COR.amarelo, pl: 0.6, ql: 0.95, nucleo: T(naPaleta('#9A8F9F')), fundo: COR.turquesa },
};

export function cometa({ tipo = 'gelo', semente = 1 } = {}) {
  const R = aleatorio(semente), C = COMETAS[tipo] || COMETAS.gelo, P = 14;
  const Li = 7.5 * C.ql, Lp = 7 * C.pl;
  // a cauda de ÍONS é reta e azulada; a de POEIRA é larga e curva; as duas apontam para longe do Sol (à direita, a estrela grande no canto)
  const curvaIon = (s) => [-Li * s, 0.5 * s + 0.1 * Math.sin(s * 9)];
  const curvaPo = (s) => [-Lp * s, -2.7 * Math.pow(s, 1.7) * C.pl];
  const ponta = (s) => 0.4 + 0.6 * suave(0, 0.1, s);
  // d = 16: céu; d = 9: nuvem de poeira cósmica e o Sol distante (estrela grande com halo em anéis e reflexos de lente)
  const ceu = ceuEstrelado(semente, { w: 40, h: 26, periodo: P, brilhos: 3, cores: [COR.branco, luzDe(C.fundo), luzDe(C.coma)], escala: 1.5, bokeh: 1, z: 0.05, neblina: [C.fundo, C.coma, COR.roxo] });
  const sol = haloRespirando(0.9, 6, T(COR.amarelo.base), 0.08, { periodo: P, z: -0.2, x: 10.5, y: 3.2 });
  const solG = grupo('sol', [sol.raiz, estrela4(1.2, T(COR.amarelo.luz), { x: 10.5, y: 3.2, z: 0.1 }), circulo(0.35, T(COR.branco.base), { x: 10.5, y: 3.2, z: 0.11, grad: 'liso' })]);
  const fundo = marcarCamada(grupo('fundo', [ceu.raiz, nuvem(30, semente + 1, C.fundo, { w: 24, h: 8, rMin: 0.8, rMax: 1.9, op: 0.13, y: 2 }), solG]), 'fundo'); // o Sol distante é a luz do céu
  // d = 0: o cometa
  const raiz = daPeca(grupo('cometa-em-si')); // caudas, coma e partículas são do cometa
  const caudaPo = grupo('cauda-poeira', [], { z: -0.3 });
  [[1, 1.7, 0.18, C.poeira], [0.84, 1.2, 0.28, C.poeira], [0.64, 0.8, 0.4, C.poeira2], [0.42, 0.42, 0.55, COR.branco]].forEach(([c, w, op, cor], i) => caudaPo.add(cinta((s) => curvaPo(s * c), (s) => (w * Math.pow(1 - s, 0.7) * C.pl + 0.05) * ponta(s), 28, T(cor.base), { grad: 'liso', op, z: i * 0.001 })));
  caudaPo.add(nuvem(170, semente + 2, C.poeira, { w: Lp * 0.95, h: 1.5 * C.pl + 0.3, rMin: 0.05, rMax: 0.13, op: 0.55, x: -Lp * 0.5, y: -1.2 * C.pl, z: 0.01 }));
  const caudaIon = grupo('cauda-ions', [], { z: -0.2 });
  [[1, 0.55, 0.2, C.ion], [0.82, 0.36, 0.36, C.ion], [0.62, 0.2, 0.6, C.ion2]].forEach(([c, w, op, cor], i) => caudaIon.add(cinta((s) => curvaIon(s * c), (s) => (w * Math.pow(1 - s, 0.8) + 0.02) * ponta(s), 28, T(cor.base), { grad: 'liso', op, z: i * 0.001 })));
  const fios = [];
  for (let i = 0; i < 6; i++) { const off = R.faixa(-0.18, 0.18), g = grupo('fio', [cinta((s) => { const [x, y] = curvaIon(s); return [x, y + off * (1 - s)]; }, (s) => 0.025 * (1 - s) + 0.004, 24, T(COR.branco.base), { grad: 'liso', op: 0.75, z: 0.005 })]); caudaIon.add(g); fios.push({ g, fase: i * 0.13 }); }
  // coma: halo em anéis, blobs em 3 tons e núcleo com volume
  const comaH = haloRespirando(1.1, 5, T(C.coma.base), 0.1, { periodo: P, z: -0.05 });
  const coma = grupo('coma', [nuvem(22, semente + 3, C.coma, { w: 2.2, h: 2.2, rMin: 0.22, rMax: 0.5, op: 0.45, z: 0 }), circulo(0.8, luzDe(C.coma), { grad: 'r', forca: 0.5, op: 0.4, z: 0.01 }), circulo(0.5, T(COR.branco.base), { grad: 'r', forca: 0.5, op: 0.4, z: 0.011 })], { z: 0 });
  const nucleo = grupo('nucleo', [rochaRica(0.42, C.nucleo, R, { n: 10, crateras: 3 })], { z: 0.1 });
  const jatos = [-16, 8, 26].map((a, i) => { const m = poligono([[0, -0.06], [0.9 + i * 0.15, 0], [0, 0.06]], T(C.ion2.base), { grad: 'liso', op: 0.6, x: 0.25 }); return { g: pivo(0, 0, [m], { rot: a, z: 0.09 }), m }; });
  // partículas que escorrem pelas caudas (cada uma com o próprio atraso)
  const part = Array.from({ length: 30 }, (_, i) => { const ion = i % 2 === 0; return { m: circulo(R.faixa(0.03, 0.08), ion ? T(C.ion2.base) : T(C.poeira2.base), { grad: 'liso', op: 0.9, z: 0.04 }), ion, k: 1 + (i % 3), off: R.n(), lado: R.faixa(-1, 1) }; });
  raiz.add(caudaPo, caudaIon, comaH.raiz, coma, ...jatos.map((j) => j.g), nucleo, ...part.map((p) => p.m));
  raiz.position.set(3.2, 0.3, 0); raiz.scale.setScalar(1.5);
  const brilhos = brilhosPulsando([[1.4, 1.5, 0.2], [-5, 2.2, 0.16], [-3, -3.2, 0.14], [5, -2.4, 0.12]], { periodo: P });
  // d = -0.9: faíscas e poeira em primeiro plano, rápidas
  const frente = marcarCamada(grupo('frente', [pontos(16, semente + 7, [luzDe(C.coma), COR.branco.base], { w: 22, h: 14, rMin: 0.06, rMax: 0.2, op: 0.55 }), pontos(7, semente + 8, [luzDe(C.fundo)], { w: 22, h: 14, rMin: 0.5, rMax: 1.2, op: 0.09, z: 0.01 })]), 'frente');
  const cena = montarCena([camada('fundo', fundo, 16, null), camada('cometa', (() => { const g = grupo('c', [raiz, marcarCamada(brilhos.raiz, 'ambiente')]); return g; })(), 0, null), camada('frente', frente, -0.9, null)], P, { ax: 1.3, ay: 0.55, az: 0.2, roll: 0.9 }, { pos: [10.5, 3.2], n: 4, tamanho: 0.9, op: 0.12 });
  const base = cena.animar;
  cena.animar = (t) => {
    base(t);
    ceu.animar(t); sol.animar(t); comaH.animar(t); brilhos.animar(t);
    const c = ciclo(t, P);
    nucleo.rotation.z = rad(360 * c);
    // caudas ondulam: cada camada atrasada em relação à anterior (ação sobreposta)
    caudaIon.children.forEach((ch, i) => { ch.scale.x = 1 + 0.07 * senP(t - i * 0.25, P, 2, 0); ch.scale.y = 1 + 0.12 * senP(t - i * 0.25, P, 1, i); });
    fios.forEach((f) => { f.g.scale.x = 0.85 + 0.2 * pulso(t - f.fase * 4, P, 2, f.fase); });
    caudaPo.children.forEach((ch, i) => { ch.scale.y = 1 + 0.05 * senP(t - i * 0.4, P, 1, 0); });
    coma.scale.setScalar(1 + 0.06 * senP(t, P, 2, 0));
    jatos.forEach((j, i) => { j.m.scale.x = 0.7 + 0.5 * pulso(t, P, 2, i * 0.3); });
    part.forEach((p) => {
      const u = mod(ciclo(t, P / p.k) + p.off, 1), e = ease.out(u), [x, y] = p.ion ? curvaIon(e) : curvaPo(e), w = (p.ion ? 0.3 : 1.3 * C.pl) * (1 - e);
      p.m.position.set(x, y + p.lado * w, 0.04); p.m.scale.setScalar(Math.max(0.08, 1 - e));
    });
    frente.position.x = 0.7 * senP(t, P, 1, 2.1);
  };
  cena.animar(0);
  return cena;
}

// ============================================================ galáxia espiral
const GALAXIAS = {
  espiral: { bracos: 2, barra: false, ach: 1, rot: 0, cores: [COR.azul, COR.anil, COR.rosa], nucleo: COR.amarelo, b: 0.3, r0: 0.9 },
  inclinada: { bracos: 4, barra: false, ach: 0.5, rot: -22, cores: [COR.turquesa, COR.azul, COR.ciano], nucleo: COR.laranja, b: 0.36, r0: 0.9 },
  barrada: { bracos: 2, barra: true, ach: 0.9, rot: 14, cores: [COR.magenta, COR.roxo, COR.laranja], nucleo: COR.amarelo, b: 0.2, r0: 1.5 },
};

export function galaxiaEspiral({ tipo = 'espiral', semente = 1 } = {}) {
  const R = aleatorio(semente), C = GALAXIAS[tipo] || GALAXIAS.espiral, P = 24, D = 6.2;
  const raio = (s) => C.r0 * Math.exp(C.b * D * s), rMax = raio(1);
  const fundo = marcarCamada(grupo('fundo'), 'fundo'); // céu e galáxias distantes
  const ceu = ceuEstrelado(semente, { w: 40, h: 26, periodo: P, brilhos: 3, cores: [COR.branco, luzDe(C.cores[0]), luzDe(C.cores[2])], escala: 1.5, bokeh: 1, z: 0.05 });
  fundo.add(ceu.raiz);
  // galáxias distantes (borrões elípticos com núcleo) no fundo
  [[-5.2, 5.0, 20], [5.6, -4.8, -35], [-5.3, -5.4, 70]].forEach(([x, y, a], i) => fundo.add(grupo('g-distante', [nuvem(14, semente + 20 + i, C.cores[i % 3], { w: 2.2, h: 0.8, rMin: 0.08, rMax: 0.26, op: 0.4 }), circulo(0.18, luzDe(C.nucleo), { grad: 'r', z: 0.01 }), estrela4(0.3, T(COR.branco.base), { z: 0.02 })], { x, y, rot: a })));
  // d = 0: a galáxia achatada pela inclinação; três grupos que giram em velocidades diferentes (o núcleo mais depressa)
  const plano = daPeca(grupo('plano', [], { rot: C.rot })); // a galáxia inteira: halo, disco, braços, regiões de formação e núcleo
  plano.scale.set(1, C.ach, 1);
  const halos = haloRespirando(rMax * 0.42, 6, T(C.cores[1].base), 0.05, { periodo: P, z: -0.3, amp: 0.03 });
  const disco = grupo('disco-nuvem', [nuvem(34, semente + 1, C.cores[1], { w: rMax * 2, h: rMax * 2, rMin: 0.6, rMax: 1.5, op: 0.1 }), nuvem(24, semente + 2, C.cores[0], { w: rMax * 1.5, h: rMax * 1.5, rMin: 0.5, rMax: 1.1, op: 0.1, z: 0.01 })]);
  const giroBracos = grupo('bracos', [], { z: 0.05 });
  const giroNucleo = grupo('nucleo', [], { z: 0.3 });
  const pontosArco = [];
  for (let k = 0; k < C.bracos; k++) {
    const off = (TAU * k) / C.bracos, curva = (s, d = 0) => { const a = off + s * D - d, r = raio(s); return [r * Math.cos(a), r * Math.sin(a)]; };
    const larg = (s) => 1.0 * (0.45 + s) * (1 - Math.pow(s, 3)) * (C.bracos === 4 ? 0.72 : 1);
    giroBracos.add(cinta((s) => curva(s, 0.12), (s) => larg(s) * 0.5, 40, T(COR.tinta.base), { grad: 'liso', op: 0.4, z: -0.002 })); // faixa de poeira escura na borda interna
    [[3.2, 0.2, C.cores[1]], [2.1, 0.32, C.cores[0]], [1.2, 0.46, C.cores[2]], [0.45, 0.6, COR.branco]].forEach(([w, op, cor], i) => giroBracos.add(cinta((s) => curva(s), (s) => larg(s) * w, 44, T(cor.base), { grad: 'liso', op, z: i * 0.001 })));
    for (let j = 0; j < 12; j++) { const s = (j + 0.5) / 12, [x, y] = curva(s); giroBracos.add(nuvem(9, semente + k * 30 + j, j % 2 ? C.cores[2] : C.cores[0], { w: 0.8 + larg(s) * 1.2, h: 0.5 + larg(s), rMin: 0.07, rMax: 0.2, op: 0.5, x, y, z: 0.01 + j * 0.0005 })); }
    for (let q = 0; q < 2; q++) {
      const pos = [];
      for (let i = 0; i < 70; i++) { const s = Math.pow(R.n(), 0.85), [x, y] = curva(s), w = larg(s) * 1.9, a = off + s * D + Math.PI / 2, d = R.faixa(-w, w); pos.push([x + d * Math.cos(a), y + d * Math.sin(a), R.faixa(0.035, q ? 0.1 : 0.06)]); }
      const m = pontosEm(pos, [COR.branco.base, luzDe(C.cores[2]), luzDe(C.cores[0]), COR.amarelo.luz], { op: 0.98, z: 0.02 + q * 0.001 }, semente + k * 7 + q);
      giroBracos.add(m); pontosArco.push({ m, fase: q * Math.PI + k });
    }
    for (let i = 0; i < 5; i++) { const [x, y] = curva(R.faixa(0.2, 0.85)); giroBracos.add(grupo('hii', [halo(0.42, COR.rosa.base, 0.7), circulo(R.faixa(0.06, 0.1), T(COR.rosa.luz), { grad: 'r', z: 0.001 })], { x, y, z: 0.03 })); }
  }
  // núcleo: bojo em camadas de 4 tons, barra, grão e brilho de 4 pontas
  if (C.barra) giroBracos.add(grupo('barra', [elipse(2.2, 0.55, C.nucleo, { grad: 'v', op: 0.95 }), elipse(1.7, 0.36, luzDe(C.nucleo), { grad: 'v', z: 0.001, op: 0.9 }), elipse(1.0, 0.18, T(COR.branco.base), { z: 0.002, grad: 'liso', op: 0.7 })], { z: 0.25 }));
  giroNucleo.add(halo(3.4, C.nucleo.base, 0.85, { z: -0.01 }), circulo(1.15, tons(C.nucleo.sombra), { grad: 'liso', z: 0.003 }), circulo(1.05, C.nucleo, { grad: 'r', forca: 0.6, z: 0.004 }), circulo(0.7, luzDe(C.nucleo), { grad: 'r', forca: 0.7, z: 0.005 }), circulo(0.34, T(COR.branco.base), { grad: 'r', z: 0.006, op: 0.85 }), pontos(26, semente + 3, [COR.branco.base, luzDe(C.nucleo)], { w: 1.8, h: 1.8, rMin: 0.02, rMax: 0.06, op: 0.8, z: 0.007 }));
  plano.add(halos.raiz, disco, giroBracos, giroNucleo);
  const bril = brilhosPulsando([[-rMax * 0.9, rMax * 0.85, 0.3], [rMax * 0.95, rMax * 0.6, 0.2], [rMax * 0.8, -rMax * 0.9, 0.16]], { periodo: P });
  const frente = marcarCamada(grupo('frente', [pontos(8, semente + 11, [COR.anil.base, luzDe(C.cores[0])], { w: 18, h: 14, rMin: 0.5, rMax: 1.4, op: 0.09 }), pontos(16, semente + 12, [luzDe(C.cores[2]), COR.branco.base], { w: 18, h: 14, rMin: 0.06, rMax: 0.2, op: 0.4, z: 0.01 })]), 'frente');
  const acao = grupo('galaxia', [plano, marcarCamada(bril.raiz, 'ambiente')]);
  const cena = montarCena([camada('fundo', fundo, 14, null), camada('galaxia', acao, 0, null), camada('frente', frente, -0.9, null)], P, { ax: 0.9, ay: 0.5, az: 0.2, roll: 1.2 });
  const base = cena.animar;
  cena.animar = (t) => {
    base(t);
    ceu.animar(t); halos.animar(t); bril.animar(t);
    const c = ciclo(t, P), u = c + 0.02 * Math.sin(TAU * c);
    giroBracos.rotation.z = rad(-360 * u);
    giroNucleo.rotation.z = rad(-360 * 3 * u);
    disco.rotation.z = rad(-360 * 0.5 * c);
    plano.scale.y = C.ach * (1 + 0.025 * senP(t, P, 1, 0.5));
    pontosArco.forEach((p) => { p.m.material.opacity = 0.45 + 0.55 * (0.5 + 0.5 * senP(t, P, 2, p.fase)); });
    frente.position.x = 0.6 * senP(t, P, 1, 2.2);
  };
  cena.animar(0);
  return cena;
}

// ============================================================ buraco negro (simplificado)
const BURACOS = {
  laranja: { faixas: [COR.branco, COR.amarelo, COR.laranja, COR.magenta, COR.roxo], halo: COR.laranja, jatos: null, tracos: [COR.branco, COR.amarelo, COR.laranja], estrela: COR.ciano },
  azul: { faixas: [COR.branco, COR.ciano, COR.azul, COR.anil, COR.roxo], halo: COR.azul, jatos: COR.ciano, tracos: [COR.branco, COR.ciano, COR.azul], estrela: COR.amarelo },
  magenta: { faixas: [COR.amarelo, COR.rosa, COR.magenta, COR.roxo, COR.anil], halo: COR.magenta, jatos: null, tracos: [COR.amarelo, COR.rosa, COR.magenta], estrela: COR.turquesa },
};

export function buracoNegro({ tipo = 'laranja', semente = 1 } = {}) {
  const R = aleatorio(semente), C = BURACOS[tipo] || BURACOS.laranja, P = 12, k = 0.27;
  const ceu = ceuEstrelado(semente, { w: 40, h: 26, periodo: P, brilhos: 3, cores: [COR.branco, luzDe(C.halo), luzDe(C.faixas[1])], escala: 1.5, bokeh: 1, z: 0.05 });
  // d = 14: estrelas de fundo, e a luz de estrelas entortada em arcos em volta do buraco (anel de Einstein, só um fio)
  // o anel de Einstein é luz das estrelas de fundo e mora no plano de fundo (d = 14): vai com o céu
  const fundo = marcarCamada(grupo('fundo', [ceu.raiz, arcoAnel(2.9, 2.95, 20, 160, T(COR.branco.base), { op: 0.35, z: 0.02 }, 40), arcoAnel(3.1, 3.13, 200, 330, T(luzDe(C.halo).base), { op: 0.3, z: 0.02 }, 40), pontosEm(Array.from({ length: 22 }, (_, i) => { const a = rad(R.faixa(15, 165) + (i % 2) * 180); return [Math.cos(a) * 3, Math.sin(a) * 3, R.faixa(0.03, 0.07)]; }), [COR.branco.base, luzDe(C.halo)], { op: 0.8, z: 0.03 }, semente)]), 'fundo');
  const brumaG = marcarCamada(grupo('bruma', [nuvem(26, semente + 1, C.halo, { w: 16, h: 6, rMin: 0.6, rMax: 1.5, op: 0.1 })]), 'ambiente');
  const bh = grupo('buraco');
  // jatos polares: cones com listras que sobem em loop e brilho no eixo
  const jatos = [];
  if (C.jatos) {
    [-1, 1].forEach((sg) => {
      const cone = poligono([[-0.55, 0], [0, 7], [0.55, 0]], C.jatos, { grad: 'v', op: 0.3 });
      const lis = listras(1.4, 7, 0, 0.18, 0.42, T(COR.branco.base), { op: 0.5, y: 3.5, rot: 90 });
      const g = grupo('jato', [recortar(cone, [lis]), poligono([[-0.14, 0], [0, 6.6], [0.14, 0]], T(COR.branco.base), { grad: 'liso', op: 0.5, z: 0.02 })], { z: -0.7 });
      g.scale.y = sg; bh.add(g); jatos.push({ g, lis, sg });
    });
  }
  // disco de acreção em 5 faixas (cada uma com fio de luz), metade de trás atrás do buraco e metade da frente na frente
  const FX = [[1.25, 1.45, 0], [1.45, 1.8, 1], [1.8, 2.3, 2], [2.3, 2.9, 3], [2.9, 3.6, 4]];
  FX.forEach(([r0, r1, i], j) => {
    const cor = T(C.faixas[i].base), o = { esc: [1, k], grad: 'h', forca: 0.75, op: i === 4 ? 0.8 : 1 };
    bh.add(arcoAnel(r0, r1, 0, 180, cor, { ...o, z: -0.5 + j * 0.001 }, 64), arcoAnel(r0, r1, 180, 360, cor, { ...o, z: 0.5 + j * 0.001 }, 64));
    const a = r0 + (r1 - r0) * 0.15, b = r0 + (r1 - r0) * 0.3;
    bh.add(arcoAnel(a, b, 0, 180, luzDe(C.faixas[i]), { esc: [1, k], grad: 'h', forca: 0.5, op: 0.55, z: -0.49 + j * 0.001 }, 64), arcoAnel(a, b, 180, 360, luzDe(C.faixas[i]), { esc: [1, k], grad: 'h', forca: 0.5, op: 0.55, z: 0.51 + j * 0.001 }, 64));
  });
  // sombra preta com anel de luz (fóton), duas camadas de luz entortada em cima e uma embaixo
  const sombra = circulo(1, T(naPaleta('#000000')), { grad: 'liso', z: 0 });
  const foton = grupo('foton', [anel(1.0, 1.1, T(C.faixas[0].base), { grad: 'h', forca: 0.5 }), anel(1.1, 1.15, luzDe(C.faixas[1]), { grad: 'liso', op: 0.6, z: 0.001 })], { z: 0.1 });
  const lente = [arcoAnel(1.12, 1.55, 8, 172, T(C.faixas[1].base), { grad: 'h', forca: 0.7, z: 0.2, op: 0.95 }, 64), arcoAnel(1.55, 1.85, 18, 162, T(C.faixas[2].base), { grad: 'h', forca: 0.7, z: 0.2, op: 0.75 }, 64), arcoAnel(1.12, 1.3, 196, 344, T(C.faixas[1].base), { grad: 'h', forca: 0.7, z: 0.2, op: 0.9 }, 64), arcoAnel(1.25, 1.28, 12, 168, luzDe(C.faixas[0]), { grad: 'liso', op: 0.8, z: 0.21 }, 64)];
  bh.add(sombra, foton, ...lente);
  // riscos de matéria: mais rápidos por dentro (v ~ r^-1,5), um número inteiro de voltas por loop
  const riscos = Array.from({ length: 36 }, (_, i) => { const r = R.faixa(1.35, 3.4), cor = r < 1.9 ? C.tracos[0] : r < 2.7 ? C.tracos[1] : C.tracos[2]; const m = poligono([[-0.34, 0], [0, 0.045], [0.34, 0], [0, -0.045]], T(cor.base), { grad: 'liso', op: 0.9 }); bh.add(m); return { m, r, th0: R.faixa(0, 360), giros: Math.max(1, Math.round(5 / Math.pow(r / 1.35, 1.5))), esc: R.faixa(0.7, 1.4) * (1 + 0.6 / r) }; });
  // uma estrela que orbita o buraco no plano do disco (passa atrás e na frente)
  const estrela = grupo('estrela', [haloEmAneis(0.26, 3, T(C.estrela.base), 0.12, { z: -0.01 }), esfera(0.24, C.estrela)], { z: 0.6 });
  const orbEst = orbitaTracejada(4.3, 4.3 * k, { cor: C.estrela, op: 0.4, z: -0.45, periodo: P, n: 56 });
  bh.add(marcarCamada(estrela, 'contexto'), marcarCamada(orbEst.raiz, 'contexto')); // o que orbita e a órbita: contexto (o buraco vive sem eles)
  const halos = haloRespirando(1.6, 6, T(C.halo.base), 0.06, { periodo: P, z: -0.9, amp: 0.04 });
  const bril = brilhosPulsando([[-4.4, 3.2, 0.34], [4.6, 2.2, 0.22], [3.8, -3.4, 0.18]], { periodo: P });
  const frente = marcarCamada(grupo('frente', [pontos(10, semente + 11, [luzDe(C.halo), COR.anil.base], { w: 20, h: 13, rMin: 0.4, rMax: 1.2, op: 0.08 }), pontos(18, semente + 12, [luzDe(C.faixas[1]), COR.branco.base], { w: 20, h: 13, rMin: 0.05, rMax: 0.16, op: 0.45, z: 0.01 })]), 'frente');
  const acao = grupo('acao', [daPeca(halos.raiz), bh, marcarCamada(bril.raiz, 'ambiente')]); // halo: o brilho do gás quente em volta do buraco
  const cena = montarCena([camada('fundo', fundo, 14, null), camada('bruma', brumaG, 7, null), camada('buraco', acao, 0, null), camada('frente', frente, -0.9, null)], P, { ax: 0.8, ay: 0.4, az: 0.2, roll: 0.9 });
  const base = cena.animar;
  cena.animar = (t) => {
    base(t);
    ceu.animar(t); halos.animar(t); bril.animar(t); orbEst.animar(t);
    const c = ciclo(t, P);
    riscos.forEach((s) => { const th = rad(s.th0 + 360 * s.giros * (c + 0.02 * Math.sin(TAU * c))), co = Math.cos(th), sn = Math.sin(th); s.m.position.set(s.r * co, k * s.r * sn, sn > 0 ? -0.4 : 0.6); s.m.rotation.z = Math.atan2(k * co, -sn); s.m.scale.set(s.esc * (0.8 + 0.4 * Math.abs(sn)), 1, 1); });
    foton.scale.setScalar(1 + 0.014 * senP(t, P, 2, 0));
    lente[0].scale.setScalar(1 + 0.012 * senP(t, P, 1, 1)); lente[1].scale.setScalar(1 + 0.012 * senP(t - 0.3, P, 1, 1));
    const a = TAU * c + 1.2; estrela.position.set(Math.cos(a) * 4.3, Math.sin(a) * 4.3 * k, Math.sin(a) > 0 ? -0.6 : 0.8);
    jatos.forEach((j, i) => { j.g.scale.x = 0.85 + 0.2 * pulso(t, P, 2, i * 0.4); j.lis.position.y = 3.5 + j.sg * 0.6 * ciclo(t, P / 3); });
    frente.position.x = 0.6 * senP(t, P, 1, 2.1);
  };
  cena.animar(0);
  return cena;
}

// ============================================================ nebulosa
const NEBULOSAS = {
  emissao: { c0: COR.anil, c1: COR.roxo, c2: COR.magenta, c3: COR.rosa, brilho: COR.amarelo, anel: false },
  reflexao: { c0: COR.anil, c1: COR.azul, c2: COR.turquesa, c3: COR.ciano, brilho: COR.branco, anel: false },
  planetaria: { c0: COR.azul, c1: COR.turquesa, c2: COR.ciano, c3: COR.verde, c4: COR.laranja, brilho: COR.branco, anel: true },
};

export function nebulosa({ tipo = 'emissao', semente = 1 } = {}) {
  const R = aleatorio(semente), C = NEBULOSAS[tipo] || NEBULOSAS.emissao, P = 24;
  const itens = [];
  const patch = (pai, n, cor, op, cx, cy, w, h, rot, rMin, rMax, z = 0) => {
    const g = daPeca(grupo('patch', [nuvem(n, semente + itens.length * 3 + 1, cor, { w, h, rMin, rMax, op, rot })], { x: cx, y: cy, z })); // o gás (todas as profundidades, poeira escura inclusive) é a nebulosa
    pai.add(g); itens.push({ g, cx, cy, ax: R.faixa(0.1, 0.32), ay: R.faixa(0.07, 0.22), k: 1 + (itens.length % 2), fase: R.faixa(0, TAU), e: R.faixa(0.02, 0.05) });
  };
  const ceu = ceuEstrelado(semente, { w: 40, h: 26, periodo: P, brilhos: 3, cores: [COR.branco, luzDe(C.c1), luzDe(C.c3)], escala: 1.5, bokeh: 0, z: 0.05 });
  const L0 = grupo('longe', [ceu.raiz]), L1 = grupo('poeira'), L2 = grupo('medio'), L3 = grupo('perto-nuvem'), L4 = grupo('poeira-frente');
  const fios = [];
  if (!C.anel) {
    for (let i = 0; i < 6; i++) patch(L0, 30, C.c0, 0.12, R.faixa(-5, 5), R.faixa(-3, 3), 7, 4.5, R.faixa(0, 360), 0.4, 0.9, i * 0.01);
    for (let i = 0; i < 6; i++) patch(L1, 34, C.c1, 0.26, R.faixa(-4.5, 4.5), R.faixa(-2.6, 2.6), 5.4, 3.4, R.faixa(0, 360), 0.22, 0.6, i * 0.01);
    for (let i = 0; i < 3; i++) patch(L4, 34, T(COR.tinta.base), 0.34, R.faixa(-3, 3), -1.6 + i * 1.6, 6.5, 0.9, R.faixa(-12, 12), 0.16, 0.38, i * 0.01); // faixas de poeira escura, à frente das nuvens
    for (let i = 0; i < 7; i++) patch(L2, 32, C.c2, 0.4, R.faixa(-3.6, 3.6), R.faixa(-2.2, 2.2), 4, 2.6, R.faixa(0, 360), 0.18, 0.46, i * 0.01);
    for (let i = 0; i < 6; i++) patch(L3, 26, C.c3, 0.5, R.faixa(-2.6, 2.6), R.faixa(-1.6, 1.6), 2.8, 1.8, R.faixa(0, 360), 0.12, 0.32, i * 0.01);
    for (let i = 0; i < 5; i++) { const off = R.faixa(-1.8, 1.8), a = R.faixa(0.3, 0.9), ph = R.faixa(0, TAU), g = grupo('filamento', [cinta((s) => [-3.4 + s * 6.8, off + a * Math.sin(s * 5 + ph)], (s) => 0.1 * Math.sin(Math.PI * s) + 0.01, 30, luzDe(C.c3), { op: 0.5, grad: 'liso' }), cinta((s) => [-3.4 + s * 6.8, off + a * Math.sin(s * 5 + ph)], (s) => 0.035 * Math.sin(Math.PI * s) + 0.004, 30, T(COR.branco.base), { op: 0.7, grad: 'liso', z: 0.001 })], { z: 0.05 + i * 0.001 }); L3.add(g); fios.push({ g, fase: i * 0.19 }); }
  } else {
    // nebulosa planetária: duas cascas em anel em volta de uma estrela, com dois lóbulos nas pontas
    patch(L0, 16, C.c0, 0.14, 0, 0, 10, 8, 0, 0.7, 1.5);
    for (let i = 0; i < 16; i++) { const a = (TAU * i) / 16; patch(L1, 22, i % 2 ? C.c1 : C.c2, 0.3, Math.cos(a) * 2.6, Math.sin(a) * 2.3, 1.8, 1.4, graus(a), 0.1, 0.26, i * 0.003); }
    patch(L1, 12, C.c1, 0.3, -3.8, 0.1, 2.4, 1.2, 10, 0.2, 0.5, 0.1); patch(L1, 12, C.c1, 0.3, 3.8, -0.1, 2.4, 1.2, 10, 0.2, 0.5, 0.11);
    for (let i = 0; i < 14; i++) { const a = (TAU * i) / 14 + 0.2; patch(L2, 18, i % 2 ? C.c3 : C.c4, 0.44, Math.cos(a) * 1.8, Math.sin(a) * 1.55, 1.3, 1.0, graus(a), 0.08, 0.22, i * 0.003); }
    for (let i = 0; i < 12; i++) { const a = (TAU * i) / 12; patch(L3, 8, C.c4, 0.3, Math.cos(a) * 1.15, Math.sin(a) * 0.95, 0.9, 0.7, graus(a), 0.1, 0.24, i * 0.003); }
  }
  // d = 0: estrelas novas (halo grande, anéis e 4 pontas), pontilhado e, na planetária, a estrela central
  const estr = grupo('estrelas');
  // estrelas novas (nascem no gás e o acendem) e a estrela central da planetária são da nebulosa (daPeca); o pontilhado miúdo por cima = ambiente
  const vivas = Array.from({ length: C.anel ? 4 : 7 }, (_, i) => { const r = R.faixa(0.1, 0.2), g = daPeca(grupo('viva', [halo(r * 8, C.brilho.base, 0.55, { z: -0.002 }), haloEmAneis(r * 1.5, 3, T(C.brilho.base), 0.1, { z: -0.001 }), estrela4(r * 2.2, tons(C.brilho.luz), { z: 0.001 }), circulo(r * 0.5, T(COR.branco.base), { z: 0.002, grad: 'liso' })], { x: R.faixa(-3.6, 3.6), y: R.faixa(-2.4, 2.4), z: i * 0.003 })); estr.add(g); return { g, k: 1 + (i % 2), fase: R.n() }; });
  const miudas = [marcarCamada(pontos(110, semente + 3, [COR.branco.base, luzDe(C.c3), luzDe(C.c1)], { w: 10, h: 7, rMin: 0.02, rMax: 0.05, op: 0.98, z: 0.01 }), 'ambiente'), marcarCamada(pontos(46, semente + 4, [COR.branco.base, luzDe(C.c2)], { w: 10, h: 7, rMin: 0.05, rMax: 0.1, op: 0.98, z: 0.011 }), 'ambiente')];
  miudas.forEach((m) => estr.add(m));
  const central = C.anel ? daPeca(grupo('central', [haloRespirando(0.5, 5, T(COR.branco.base), 0.1, { periodo: P, z: -0.01 }).raiz, halo(2.2, COR.branco.base, 0.9, { z: -0.02 }), estrela4(0.7, T(COR.branco.base), { z: 0.01 }), circulo(0.17, T(COR.branco.base), { z: 0.02, grad: 'liso' })], { z: 0.3 })) : null;
  if (central) estr.add(central);
  const frente = marcarCamada(grupo('frente', [pontos(14, semente + 11, [luzDe(C.c1), COR.anil.base], { w: 20, h: 13, rMin: 0.4, rMax: 1.2, op: 0.08 }), pontos(22, semente + 12, [luzDe(C.c3), COR.branco.base], { w: 20, h: 13, rMin: 0.05, rMax: 0.15, op: 0.45, z: 0.01 })]), 'frente');
  const cena = montarCena([camada('fundo', L0, 14, null), camada('poeira', L1, 8, null), camada('medio', L2, 4, null), camada('perto-nuvem', L3, 1.5, null), camada('poeira-frente', L4, 0.6, null), camada('estrelas', estr, 0, null), camada('frente', frente, -0.9, null)], P, { ax: 1.1, ay: 0.55, az: 0.22, roll: 0.9 });
  const base = cena.animar;
  cena.animar = (t) => {
    base(t);
    ceu.animar(t);
    itens.forEach((n) => { n.g.position.set(n.cx + n.ax * senP(t, P, n.k, n.fase), n.cy + n.ay * senP(t, P, 1, n.fase * 1.7), n.g.position.z); n.g.scale.setScalar(1 + n.e * senP(t, P, 2, n.fase)); });
    fios.forEach((f) => { f.g.scale.y = 0.7 + 0.5 * pulso(t - f.fase * 3, P, 2, f.fase); });
    vivas.forEach((v) => { const k = 0.3 + 0.7 * pulso(t, P, v.k, v.fase); v.g.scale.setScalar(k); v.g.rotation.z = rad(18 * (k - 0.5)); });
    miudas[0].material.opacity = 0.5 + 0.5 * pulso(t, P, 2, 0); miudas[1].material.opacity = 0.5 + 0.5 * pulso(t, P, 1, 0.5);
    if (central) central.scale.setScalar(0.85 + 0.3 * pulso(t, P, 2, 0));
    frente.position.x = 0.6 * senP(t, P, 1, 2.3);
  };
  cena.animar(0);
  return cena;
}

// ============================================================ sistema solar em órbitas
const kepler = (M, e) => { let E = M + e * Math.sin(M); for (let i = 0; i < 6; i++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E)); return E; };
const SISTEMAS = {
  internos: { estrela: 'amarela', K: 17.1, planetas: [
    { n: 'mercurio', a: 1.2, e: 0.2, w: 20, M0: 0.5, r: 0.2 }, { n: 'venus', a: 1.75, e: 0.08, w: 100, M0: 2.4, r: 0.3 },
    { n: 'terra', a: 2.35, e: 0.07, w: 200, M0: 4.0, r: 0.32, lua: true }, { n: 'marte', a: 3.0, e: 0.14, w: 300, M0: 1.2, r: 0.26 }, { n: 'jupiter', a: 4.3, e: 0.07, w: 60, M0: 5.3, r: 0.7, luas: 3 }], cinturao: [3.45, 3.85] },
  externos: { estrela: 'amarela', K: 28.3, planetas: [
    { n: 'marte', a: 1.6, e: 0.14, w: 40, M0: 1.0, r: 0.24 }, { n: 'jupiter', a: 2.6, e: 0.07, w: 140, M0: 3.1, r: 0.56, luas: 3 },
    { n: 'saturno', a: 3.7, e: 0.09, w: 250, M0: 5.0, r: 0.44, luas: 2 }, { n: 'urano', a: 4.7, e: 0.07, w: 330, M0: 0.2, r: 0.32 }, { n: 'netuno', a: 5.6, e: 0.06, w: 80, M0: 2.2, r: 0.3, luas: 1 }], cinturao: [5.9, 6.3] },
  inventado: { estrela: 'vermelha', K: 20, planetas: [
    { n: 'mercurio', a: 1.3, e: 0.15, w: 10, M0: 0.2, r: 0.24 }, { n: 'netuno', a: 1.9, e: 0.1, w: 150, M0: 3.3, r: 0.34 },
    { n: 'marte', a: 2.6, e: 0.2, w: 220, M0: 5.5, r: 0.3 }, { n: 'urano', a: 3.4, e: 0.12, w: 300, M0: 1.8, r: 0.36 }, { n: 'saturno', a: 4.5, e: 0.1, w: 60, M0: 4.4, r: 0.46, luas: 2 }], cinturao: [3.8, 4.1] },
};

export function sistemaSolarOrbitas({ conjunto = 'internos', semente = 1 } = {}) {
  const R = aleatorio(semente), S = SISTEMAS[conjunto] || SISTEMAS.internos, ACH = 0.55, P = 48;
  const FA = 4.6 / Math.max(...S.planetas.map((p) => p.a)); // a órbita mais externa sempre cabe no quadro
  const ceu = ceuEstrelado(semente, { w: 40, h: 26, periodo: P, brilhos: 3, cores: [COR.branco, COR.ciano, COR.anil], escala: 1.5, bokeh: 1, z: 0.05, neblina: [COR.anil, COR.roxo, COR.turquesa] });
  const fundo = marcarCamada(grupo('fundo', [ceu.raiz, nuvem(14, semente + 1, COR.anil, { w: 18, h: 6, rMin: 0.8, rMax: 1.6, op: 0.1, y: 2 })]), 'fundo');
  const sistema = daPeca(grupo('sistema')); // estrela, planetas, luas, órbitas e cinturão: o sistema é a peça
  const plano = grupo('orbitas', [], { z: -1 });
  plano.scale.set(1, ACH, 1);
  sistema.add(plano);
  const estrela = estrelaSol({ tipo: S.estrela, semente, cenario: false });
  estrela.raiz.scale.setScalar(0.55);
  sistema.add(estrela.raiz);
  // cinturão de asteroides entre as órbitas (pontilhado em faixa), que gira devagar
  let cinto = null;
  if (S.cinturao) {
    const pos = Array.from({ length: 170 }, () => { const a = R.faixa(0, TAU), rr = R.faixa(S.cinturao[0], S.cinturao[1]); return [Math.cos(a) * rr, Math.sin(a) * rr, R.faixa(0.02, 0.05)]; });
    cinto = pontosEm(pos, [T(naPaleta('#B0A5AE')).base, COR.marrom.base, COR.areia.base], { op: 0.95, z: -0.9 }, semente);
    plano.add(cinto);
  }
  const corpos = S.planetas.map((p, i) => {
    const k = Math.max(1, Math.round(S.K * Math.pow(p.a, -1.5))), a = p.a * FA, b = a * Math.sqrt(1 - p.e * p.e), w = rad(p.w);
    const orb = orbitaTracejada(a, b, { cor: COR.cinza, op: 0.5, rot: p.w, x: -a * p.e * Math.cos(w), y: -a * p.e * Math.sin(w), periodo: P, n: 38 + Math.round(a * 6), larg: 0.045, z: 0 });
    plano.add(orb.raiz);
    const m = planetaMini(p.n, { semente: semente + i });
    m.raiz.scale.setScalar(p.r * 1.7);
    const luas = [];
    for (let q = 0; q < (p.luas || (p.lua ? 1 : 0)); q++) { const lua = circulo(0.045 + q * 0.012, q % 2 ? T(COR.areia.base) : T(naPaleta('#C9B6D8')), { grad: 'd', forca: 0.6 }); sistema.add(lua); luas.push({ lua, ra: p.r * 1.7 * (1.7 + q * 0.5), kk: 3 + q * 2, f: q * 2.1 }); }
    sistema.add(m.raiz);
    return { ...p, a, b, w, k, m, luas, orb };
  });
  const bril = brilhosPulsando([[-5.4, 2.8, 0.3], [5.2, 3.0, 0.2], [4.6, -3.1, 0.16], [-4.8, -2.9, 0.12]], { periodo: P });
  // um cometa que cruza o quadro uma vez por loop, com cauda que afina
  const comet = marcarCamada(grupo('cometa', [cinta((u) => [-u * 2.6, 0.03 * Math.sin(u * 6)], (u) => 0.13 * (1 - u) + 0.01, 16, T(COR.ciano.base), { op: 0.45, grad: 'liso' }), cinta((u) => [-u * 1.6, 0], (u) => 0.06 * (1 - u) + 0.006, 12, T(COR.branco.base), { op: 0.9, grad: 'liso', z: 0.001 }), circulo(0.1, T(COR.branco.base), { z: 0.002, grad: 'r' }), halo(0.7, COR.ciano.base, 0.7)], { z: 0.9, rot: 200 }), 'contexto'); // só passa pelo quadro
  const frente = marcarCamada(grupo('frente', [pontos(12, semente + 11, [COR.anil.base, COR.azul.base], { w: 22, h: 14, rMin: 0.4, rMax: 1.2, op: 0.08 }), pontos(18, semente + 12, [COR.branco.base, luzDe(COR.ciano)], { w: 22, h: 14, rMin: 0.05, rMax: 0.16, op: 0.4, z: 0.01 })]), 'frente');
  const cena = montarCena([camada('fundo', fundo, 20, null), camada('sistema', grupo('s', [sistema, marcarCamada(bril.raiz, 'ambiente'), comet]), 0, null), camada('frente', frente, -0.9, null)], P, { ax: 0.9, ay: 0.45, az: 0.2, roll: 0.9 });
  const base = cena.animar;
  cena.animar = (t) => {
    base(t);
    ceu.animar(t); estrela.animar(t); bril.animar(t);
    { const u = lim((ciclo(t, P) - 0.1) / 0.28), e = ease.inOut(u); comet.visible = u > 0 && u < 1; comet.position.set(-6 + 12 * e, 3.4 - 6 * e, 0.9); comet.scale.setScalar(Math.sin(Math.PI * u) * 1.2); }
    if (cinto) cinto.rotation.z = rad(360 * ciclo(t, P));
    corpos.forEach((c) => {
      c.orb.animar(t);
      const E = kepler(c.M0 + (TAU * c.k * t) / P, c.e), x = c.a * (Math.cos(E) - c.e), y = c.b * Math.sin(E);
      const X = x * Math.cos(c.w) - y * Math.sin(c.w), Y = (x * Math.sin(c.w) + y * Math.cos(c.w)) * ACH;
      c.m.raiz.position.set(X, Y, Y > 0 ? -0.5 : 0.5);
      c.m.girar(360 * (ciclo(t, P / (c.k * 2)) + 0.03 * Math.sin(TAU * ciclo(t, P / (c.k * 2)))));
      c.m.luzG.rotation.z = Math.atan2(-Y, -X) - rad(c.m.angLuz);
      c.luas.forEach((l) => { const a = TAU * ((l.kk * c.k * t) / P) + l.f; l.lua.position.set(X + Math.cos(a) * l.ra, Y + Math.sin(a) * l.ra * 0.45, Math.sin(a) > 0 ? -0.6 : 0.9); });
    });
    frente.position.x = 0.6 * senP(t, P, 1, 2.1);
  };
  cena.animar(0);
  return cena;
}
