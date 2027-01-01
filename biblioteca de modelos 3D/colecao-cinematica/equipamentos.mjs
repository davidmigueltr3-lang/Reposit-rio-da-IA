function construirAbrigo(c) {
  const [w, h, d] = c.ficha.dimensoes;
  c.caixa(c.raiz, 'abrigo-piso-elevado', [w + 0.18, 0.12, d + 0.16], [0, 0.08, 0], 'concreto');
  c.caixa(c.raiz, 'abrigo-piso-tatil', [1.16, 0.035, 0.54], [-w * 0.30, 0.17, d * 0.22], 'destaque');
  for (let i = 0; i < 5; i++) c.caixa(c.raiz, 'barra-tatil-do-abrigo', [0.07, 0.016, 0.46], [-w * 0.47 + i * 0.14, 0.197, d * 0.22], 'claro');
  // Painéis transparentes formam duas laterais e o fundo; a frente permanece aberta.
  for (const z of [-d * 0.46, d * 0.46]) {
    for (const x of [-w * 0.46, w * 0.46]) c.tubo(c.raiz, 'montante-do-abrigo', [x, 0.18, z], [x, h - 0.12, z], 0.055, 'metal', 10);
  }
  for (const x of [-w * 0.46, w * 0.46]) c.plano(c.raiz, 'painel-vidro-lateral', d * 0.90, h * 0.65, [x, 1.16, 0], 'vidro', [0, Math.PI / 2, 0]);
  for (const z of [-d * 0.46]) {
    c.plano(c.raiz, 'painel-vidro-traseiro', w * 0.88, h * 0.65, [0, 1.16, z], 'vidro');
    for (let i = 0; i < 4; i++) c.tubo(c.raiz, 'travessa-traseira', [-w * 0.44 + i * w * 0.29, 0.23, z], [-w * 0.44 + i * w * 0.29, 2.18, z], 0.022, 'metalClaro', 8);
  }
  c.caixaArredondada(c.raiz, 'abrigo-cobertura', [w + 0.36, 0.18, d + 0.34], [0, h - 0.06, 0], 'secundario', [0, 0, 0], { bevelRadius: 0.055 });
  c.caixaArredondada(c.raiz, 'abrigo-forro-dourado', [w * 0.84, 0.045, d * 0.77], [0, h - 0.17, 0], 'destaque', [0, 0, 0], { bevelRadius: 0.018 });
  c.caixaArredondada(c.raiz, 'banco-do-abrigo', [w * 0.56, 0.15, 0.48], [-w * 0.12, 0.65, -d * 0.17], 'primario', [0, 0, 0], { bevelRadius: 0.055 });
  for (const x of [-w * 0.35, w * 0.11]) c.caixa(c.raiz, 'apoio-do-banco', [0.10, 0.45, 0.12], [x, 0.36, -d * 0.17], 'metal');
  c.caixa(c.raiz, 'espaco-livre-para-cadeira-de-rodas', [0.92, 0.015, 1.0], [w * 0.28, 0.17, d * 0.17], 'claro');
  c.caixa(c.raiz, 'totem-de-itinerario-no-abrigo', [0.46, 1.16, 0.12], [w * 0.34, 1.02, d * 0.40], 'escuro');
  c.caixa(c.raiz, 'mapa-esquematico-em-relevo', [0.29, 0.37, 0.045], [w * 0.34, 1.18, d * 0.48], 'agua');
  for (let i = 0; i < 3; i++) c.tubo(c.raiz, 'linha-tatil-do-mapa', [w * 0.29, 1.10 + i * 0.09, d * 0.50], [w * 0.39, 1.16 + i * 0.10, d * 0.50], 0.013, 'destaque', 7);
  return c.finalizar();
}

function construirHidrante(c) {
  const [w, h, d] = c.ficha.dimensoes;
  c.cilindro(c.raiz, 'hidrante-base-ancorada', 0.35, 0.43, 0.20, [0, 0.10, 0], 'metal', 20);
  c.toro(c.raiz, 'hidrante-flange-inferior', 0.37, 0.055, [0, 0.21, 0], 'metalClaro', [Math.PI / 2, 0, 0], 24);
  c.cilindro(c.raiz, 'hidrante-coluna-principal', 0.23, 0.33, 0.88, [0, 0.73, 0], 'alerta', 20);
  c.cilindro(c.raiz, 'hidrante-garganta', 0.28, 0.23, 0.21, [0, 1.25, 0], 'destaque', 20);
  c.cilindro(c.raiz, 'hidrante-cabeca-coroada', 0.31, 0.28, 0.34, [0, 1.50, 0], 'alerta', 20);
  c.esfera(c.raiz, 'hidrante-tampa-superior', 0.20, [0, 1.70, 0], 'destaque', [1, 0.65, 1], 1);
  // Duas bocas laterais de diâmetros diferentes, com tampa e corrente.
  for (const lado of [-1, 1]) {
    const x = lado * 0.26;
    c.cilindro(c.raiz, 'hidrante-bocal-lateral', 0.16, 0.17, 0.44, [x, 0.92, 0], 'alerta', 16, false, [0, 0, lado * Math.PI / 2]);
    c.toro(c.raiz, 'hidrante-borda-do-bocal', 0.17, 0.033, [lado * 0.47, 0.92, 0], 'metalClaro', [0, Math.PI / 2, 0], 20);
    c.cilindro(c.raiz, 'hidrante-tampao', 0.14, 0.14, 0.15, [lado * 0.51, 0.92, 0], 'destaque', 14, false, [0, 0, Math.PI / 2]);
    c.tuboCurvo(c.raiz, 'corrente-do-tampao', [[lado * 0.50, 0.90, 0.02], [lado * 0.46, 0.73, 0.11], [lado * 0.34, 0.64, 0.10], [lado * 0.29, 0.73, 0.04]], 0.018, 'metalClaro', 16, 6);
  }
  c.cilindro(c.raiz, 'hidrante-saida-de-drenagem', 0.09, 0.11, 0.20, [0, 0.43, 0.28], 'metalClaro', 12, false, [Math.PI / 2, 0, 0]);
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4;
    c.esfera(c.raiz, 'parafuso-da-base-do-hidrante', 0.035, [Math.cos(a) * 0.35, 0.22, Math.sin(a) * 0.35], 'claro', [1, 0.8, 1], 0);
  }
  c.caixa(c.raiz, 'selo-de-inspecao', [0.19, 0.16, 0.035], [0, 0.72, 0.32], 'claro');
  return c.finalizar();
}

function construirBicicletario(c) {
  const [w, h, d] = c.ficha.dimensoes;
  c.caixa(c.raiz, 'bicicletario-base-pavimento', [w + 0.50, 0.11, d + 0.28], [0, 0.055, 0], 'concreto');
  for (let modulo = 0; modulo < 5; modulo++) {
    const x = -w * 0.40 + modulo * w * 0.20;
    // Cada arco é feito de duas pernas e uma travessa superior, perfil U legível.
    c.tubo(c.raiz, 'bicicletario-perna-arco', [x - 0.38, 0.14, 0], [x - 0.38, h * 0.82, 0], 0.052, 'metalClaro', 10);
    c.tubo(c.raiz, 'bicicletario-topo-arco', [x - 0.38, h * 0.82, 0], [x + 0.38, h * 0.82, 0], 0.052, 'metalClaro', 10);
    c.tubo(c.raiz, 'bicicletario-perna-arco', [x + 0.38, h * 0.82, 0], [x + 0.38, 0.14, 0], 0.052, 'metalClaro', 10);
    for (const lateral of [-1, 1]) {
      c.caixa(c.raiz, 'bicicletario-placa-de-fixacao', [0.24, 0.065, 0.18], [x + lateral * 0.38, 0.14, 0], 'escuro');
      for (let j = 0; j < 2; j++) c.esfera(c.raiz, 'bicicletario-parafuso', 0.025, [x + lateral * 0.38 + (j ? 0.06 : -0.06), 0.18, 0.095], 'metalClaro', [1, 0.8, 0.5], 0);
    }
  }
  c.caixa(c.raiz, 'bicicletario-placa-de-identificacao', [1.52, 0.22, 0.08], [0, 1.02, -0.20], 'secundario');
  for (let i = 0; i < 3; i++) c.toro(c.raiz, 'simbolo-de-roda-na-placa', 0.055, 0.012, [-0.34 + i * 0.34, 1.03, -0.15], 'destaque', [0, 0, 0], 14);
  return c.finalizar();
}

function construirTotem(c) {
  const [w, h, d] = c.ficha.dimensoes;
  c.caixaArredondada(c.raiz, 'totem-base-pesada', [w + 0.48, 0.22, d + 0.42], [0, 0.11, 0], 'concreto', [0, 0, 0], { bevelRadius: 0.06 });
  c.caixaArredondada(c.raiz, 'totem-coluna-principal', [w * 0.72, h - 0.55, d * 0.78], [0, (h - 0.55) / 2 + 0.22, 0], 'secundario', [0, 0, 0], { bevelRadius: 0.10 });
  c.caixaArredondada(c.raiz, 'totem-marco-informativo', [w * 0.78, 1.12, 0.14], [0, h * 0.63, d * 0.43], 'escuro', [0, 0, 0], { bevelRadius: 0.045 });
  c.caixa(c.raiz, 'totem-mapa-contrastado', [w * 0.58, 0.70, 0.045], [0, h * 0.63, d * 0.52], 'claro');
  // Mapa tátil esquemático de três rotas, com pontos de referência em relevo.
  c.tuboCurvo(c.raiz, 'totem-rota-azul', [[-0.32, h * 0.58, d * 0.55], [-0.12, h * 0.66, d * 0.56], [0.12, h * 0.59, d * 0.56], [0.34, h * 0.67, d * 0.56]], 0.025, 'agua', 22, 6);
  c.tuboCurvo(c.raiz, 'totem-rota-dourada', [[-0.32, h * 0.67, d * 0.56], [-0.08, h * 0.58, d * 0.56], [0.13, h * 0.66, d * 0.56], [0.31, h * 0.59, d * 0.56]], 0.020, 'destaque', 22, 6);
  for (const [x, y] of [[-0.28, h * 0.63], [0.02, h * 0.61], [0.28, h * 0.64]]) c.esfera(c.raiz, 'marco-de-referencia-tatil', 0.065, [x, y, d * 0.57], 'alerta', [1, 1, 0.7], 1);
  c.caixa(c.raiz, 'totem-seta-norte', [0.09, 0.22, 0.035], [0.38, h * 0.69, d * 0.57], 'destaque');
  c.cone(c.raiz, 'totem-ponta-da-seta-norte', 0.095, 0.18, [0.38, h * 0.82, d * 0.57], 'destaque', 4);
  c.caixa(c.raiz, 'totem-placa-direcional', [w * 0.86, 0.36, 0.15], [0, 2.20, d * 0.43], 'primario');
  c.tubo(c.raiz, 'totem-braco-de-sinalizacao', [w * 0.30, 2.20, d * 0.48], [w * 0.65, 2.20, d * 0.48], 0.028, 'metalClaro', 8);
  c.cone(c.raiz, 'totem-seta-leste', 0.11, 0.27, [w * 0.66, 2.20, d * 0.48], 'destaque', 4, [0, 0, -Math.PI / 2]);
  c.caixa(c.raiz, 'totem-botao-acessivel', [0.28, 0.17, 0.12], [0.0, 0.36, d * 0.47], 'luz');
  c.caixa(c.raiz, 'totem-piso-tatil', [w + 0.12, 0.035, 0.48], [0, 0.25, d * 0.55], 'destaque');
  for (let i = 0; i < 6; i++) c.caixa(c.raiz, 'totem-linha-tatil', [0.06, 0.018, 0.40], [-w * 0.48 + i * w * 0.19, 0.275, d * 0.55], 'claro');
  const beacon = c.esfera(c.raiz, 'luz-de-topo-do-totem', 0.105, [0, h + 0.08, 0], 'luz', [1, 0.6, 1], 1);
  c.animarCom((t) => { beacon.scale.setScalar(0.9 + 0.08 * (0.5 + 0.5 * Math.sin(t * 2.6))); });
  return c.finalizar();
}

function construirReciclagem(c) {
  const [w, h, d] = c.ficha.dimensoes;
  c.caixaArredondada(c.raiz, 'estacao-reciclagem-base', [w + 0.26, 0.16, d + 0.22], [0, 0.08, 0], 'concreto', [0, 0, 0], { bevelRadius: 0.045 });
  const cores = ['primario', 'agua', 'destaque'];
  const formas = ['retangular', 'circular', 'fenda'];
  for (let i = 0; i < 3; i++) {
    const x = -w * 0.33 + i * w * 0.33;
    c.caixaArredondada(c.raiz, `coletor-${formas[i]}-corpo`, [0.72, 1.14, 0.78], [x, 0.76, 0], cores[i], [0, 0, 0], { bevelRadius: 0.095 });
    c.caixaArredondada(c.raiz, `coletor-${formas[i]}-rodape`, [0.76, 0.16, 0.82], [x, 0.23, 0], 'escuro', [0, 0, 0], { bevelRadius: 0.04 });
    c.caixaArredondada(c.raiz, `coletor-${formas[i]}-tampa`, [0.80, 0.14, 0.84], [x, 1.39, 0], 'escuro', [0, 0, 0], { bevelRadius: 0.04 });
    c.caixa(c.raiz, `coletor-${formas[i]}-identificador`, [0.50, 0.38, 0.035], [x, 0.91, 0.411], 'claro');
    if (i === 0) c.caixa(c.raiz, 'abertura-papel', [0.34, 0.11, 0.04], [x, 1.47, 0.44], 'metal');
    if (i === 1) c.toro(c.raiz, 'abertura-garrafa', 0.12, 0.024, [x, 1.47, 0.44], 'metal', [0, 0, 0], 18);
    if (i === 2) c.caixa(c.raiz, 'abertura-metal', [0.37, 0.085, 0.04], [x, 1.47, 0.44], 'metal');
    for (let icone = 0; icone < 3; icone++) c.caixa(c.raiz, 'marca-geometrica-de-reciclagem', [0.065, 0.11, 0.025], [x - 0.13 + icone * 0.13, 0.60, 0.44], icone === i ? 'destaque' : 'secundario');
    c.cilindro(c.raiz, 'eixo-do-pedal', 0.035, 0.035, 0.56, [x, 0.28, 0.45], 'metalClaro', 10, false, [0, 0, Math.PI / 2]);
    c.caixa(c.raiz, 'pedal-de-abertura', [0.34, 0.075, 0.10], [x, 0.22, 0.73], 'destaque');
    for (const lado of [-1, 1]) c.cilindro(c.raiz, 'rodinha-do-coletor', 0.11, 0.11, 0.09, [x + lado * 0.25, 0.12, 0.28], 'metal', 12, false, [Math.PI / 2, 0, 0]);
  }
  c.caixa(c.raiz, 'cobertura-protetora-da-estacao', [w + 0.24, 0.10, d + 0.20], [0, 1.53, 0], 'claro');
  return c.finalizar();
}

export const CONSTRUTORES_EQUIPAMENTOS = Object.freeze({
  abrigo: construirAbrigo,
  hidrante: construirHidrante,
  bicicletario: construirBicicletario,
  totem: construirTotem,
  reciclagem: construirReciclagem,
});
