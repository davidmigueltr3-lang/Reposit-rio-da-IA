function construirPassarela(c) {
  const [w, h, d] = c.ficha.dimensoes;
  c.caixa(c.raiz, 'passarela-canal-de-agua', [w, 0.25, d * 0.64], [0, 0.13, -d * 0.12], 'aguaTranslucida');
  c.caixa(c.raiz, 'passarela-pilar-de-apoio-esquerdo', [0.34, 1.34, d * 0.82], [-w * 0.39, 0.67, 0], 'concreto');
  c.caixa(c.raiz, 'passarela-pilar-de-apoio-direito', [0.34, 1.34, d * 0.82], [w * 0.39, 0.67, 0], 'concreto');
  c.caixaArredondada(c.raiz, 'passarela-viga-principal', [w * 0.78, 0.32, 0.40], [0, 1.25, d * 0.24], 'secundario', [0, 0, 0], { bevelRadius: 0.065 });
  c.caixaArredondada(c.raiz, 'passarela-tabuleiro-acessivel', [w * 0.98, 0.20, d * 0.42], [0, 1.60, d * 0.27], 'claro', [0, 0, 0], { bevelRadius: 0.045 });
  c.caixaArredondada(c.raiz, 'passarela-piso-tatil-guia', [w * 0.86, 0.045, 0.28], [0, 1.72, d * 0.27], 'destaque', [0, 0, 0], { bevelRadius: 0.018 });
  for (let i = 0; i < 9; i++) c.caixa(c.raiz, 'passarela-barra-de-piso-tatil', [0.045, 0.020, 0.22], [-w * 0.42 + i * w * 0.105, 1.75, d * 0.27], 'claro');
  for (const side of [-1, 1]) {
    for (let i = 0; i < 9; i++) {
      const x = -w * 0.47 + i * w * 0.1175;
      c.tubo(c.raiz, 'passarela-poste-de-guarda-corpo', [x, 1.72, d * 0.48], [x, 2.52, d * 0.48], 0.032, 'metalClaro', 8);
    }
    c.tubo(c.raiz, 'passarela-mao-corrente-superior', [-w * 0.48, 2.52, d * 0.48], [w * 0.48, 2.52, d * 0.48], 0.055, 'metal', 10);
    c.tubo(c.raiz, 'passarela-mao-corrente-intermediaria', [-w * 0.48, 2.14, d * 0.48], [w * 0.48, 2.14, d * 0.48], 0.032, 'metalClaro', 8);
    for (const x of [-w * 0.49, w * 0.49]) c.tubo(c.raiz, 'passarela-rampa-de-acesso', [x, 0.22, d * 0.18], [x, 1.60, d * 0.27], 0.035, 'secundario', 8);
  }
  c.caixa(c.raiz, 'passarela-plataforma-de-observacao', [w * 0.30, 0.13, d * 0.20], [0, 1.80, -d * 0.12], 'metalClaro');
  c.caixa(c.raiz, 'passarela-janela-de-observacao', [w * 0.26, 0.035, d * 0.17], [0, 1.89, -d * 0.12], 'agua');
  for (let i = 0; i < 5; i++) c.cilindro(c.raiz, 'passarela-luminaria-de-baixa-altura', 0.045, 0.055, 0.42, [-w * 0.42 + i * w * 0.21, 1.94, d * 0.43], 'metal', 10);
  return c.finalizar();
}

function construirTravessia(c) {
  const [w, h, d] = c.ficha.dimensoes;
  c.caixa(c.raiz, 'travessia-subleito-da-rua', [w, 0.30, d], [0, 0.15, 0], 'solo');
  c.caixa(c.raiz, 'travessia-asfalto', [w * 0.94, 0.22, d * 0.74], [0, 0.36, 0], 'escuro');
  c.caixa(c.raiz, 'travessia-calcada-norte', [w, 0.22, d * 0.13], [0, 0.39, -d * 0.42], 'concreto');
  c.caixa(c.raiz, 'travessia-calcada-sul', [w, 0.22, d * 0.13], [0, 0.39, d * 0.42], 'concreto');
  c.caixaArredondada(c.raiz, 'travessia-platô-elevado', [w * 0.44, 0.24, d * 0.46], [0, 0.56, 0], 'concreto', [0, 0, 0], { bevelRadius: 0.055 });
  for (let i = 0; i < 8; i++) {
    const x = -w * 0.205 + i * w * 0.0585;
    c.caixa(c.raiz, 'travessia-faixa-de-pedestre', [w * 0.036, 0.045, d * 0.37], [x, 0.70, 0], 'claro');
  }
  for (const lado of [-1, 1]) {
    c.caixa(c.raiz, 'travessia-rampa-de-guia', [w * 0.13, 0.14, d * 0.16], [lado * w * 0.29, 0.49, lado * d * 0.30], 'concreto', [0, 0, lado * 0.16]);
    c.caixa(c.raiz, 'travessia-piso-tatil-de-alerta', [w * 0.12, 0.035, d * 0.09], [lado * w * 0.29, 0.58, lado * d * 0.32], 'destaque');
    for (let i = 0; i < 4; i++) c.esfera(c.raiz, 'travessia-pino-tatil', 0.032, [lado * (w * 0.25 + i * 0.09), 0.61, lado * d * 0.32], 'claro', [1, 0.42, 1], 0);
  }
  const semaforo = c.grupo(c.raiz, 'travessia-semaforo-acessivel', [w * 0.38, 0, -d * 0.34]);
  c.cilindro(semaforo, 'travessia-poste-semaforico', 0.06, 0.07, 2.62, [0, 1.31, 0], 'metalClaro', 12);
  c.caixa(semaforo, 'travessia-cabeçote-veicular', [0.34, 0.80, 0.36], [0, 2.36, 0], 'escuro');
  for (let i = 0; i < 3; i++) c.esfera(semaforo, 'travessia-luz-do-semaforo', 0.09, [0, 2.60 - i * 0.23, 0.20], i === 0 ? 'alerta' : i === 2 ? 'vegetacao' : 'destaque', [0.8, 1, 0.4], 1);
  c.caixa(semaforo, 'travessia-botao-de-pedestre', [0.26, 0.32, 0.18], [0, 1.12, 0.19], 'secundario');
  c.esfera(semaforo, 'travessia-indicador-acustico-visual', 0.06, [0, 1.13, 0.30], 'luz', [1, 1, 0.42], 1);
  for (let i = 0; i < 4; i++) c.caixa(c.raiz, 'travessia-linha-de-faixa-viaria', [0.72, 0.025, 0.075], [-w * 0.36 + i * w * 0.24, 0.49, d * 0.28], 'claro');
  return c.finalizar();
}

function arvore(c, pai, nome, x, y, z, altura = 1.5) {
  c.cilindro(pai, `${nome}-tronco`, 0.10, 0.17, altura * 0.62, [x, y + altura * 0.31, z], 'secundario', 10);
  const copa = c.grupo(pai, `${nome}-copa`, [x, y + altura * 0.72, z]);
  for (let i = 0; i < 5; i++) {
    const a = i * Math.PI * 2 / 5;
    c.esfera(copa, `${nome}-folhagem-low-poly`, 0.32, [Math.cos(a) * 0.20, (i % 2) * 0.16, Math.sin(a) * 0.20], i % 2 ? 'vegetacaoClara' : 'vegetacao', [1.1, 0.86, 0.96], 1);
  }
  return copa;
}

function construirParque(c) {
  const [w, h, d] = c.ficha.dimensoes;
  c.caixa(c.raiz, 'parque-esponja-plataforma-permeavel', [w, 0.30, d], [0, 0.15, 0], 'vegetacao');
  c.caixaArredondada(c.raiz, 'parque-esponja-caminho-principal', [w * 0.90, 0.13, d * 0.16], [0, 0.37, d * 0.22], 'concreto', [0, 0, 0], { bevelRadius: 0.04 });
  c.caixaArredondada(c.raiz, 'parque-esponja-caminho-transversal', [w * 0.12, 0.14, d * 0.72], [0, 0.38, -d * 0.08], 'areia', [0, 0, 0], { bevelRadius: 0.05 });
  c.caixaArredondada(c.raiz, 'parque-esponja-bacia-de-retencao', [w * 0.42, 0.34, d * 0.38], [0, 0.33, -d * 0.22], 'solo', [0, 0, 0], { bevelRadius: 0.065 });
  c.caixa(c.raiz, 'parque-esponja-lamina-de-agua', [w * 0.35, 0.11, d * 0.31], [0, 0.53, -d * 0.22], 'aguaTranslucida');
  for (let i = 0; i < 6; i++) c.caixa(c.raiz, 'parque-esponja-bloco-permeavel', [0.30, 0.16, 0.35], [-w * 0.44 + i * w * 0.17, 0.35, d * 0.43], i % 2 ? 'claro' : 'metalClaro');
  c.caixaArredondada(c.raiz, 'parque-esponja-deck-de-observacao', [w * 0.30, 0.16, d * 0.23], [w * 0.29, 0.47, -d * 0.20], 'destaque', [0, 0, 0], { bevelRadius: 0.045 });
  for (let i = 0; i < 7; i++) c.caixa(c.raiz, 'parque-esponja-tabua-do-deck', [0.045, 0.04, d * 0.20], [w * 0.17 + i * 0.085, 0.57, -d * 0.20], 'secundario');
  const arvores = [];
  arvores.push(arvore(c, c.raiz, 'parque-esponja-arvore', -w * 0.39, 0.40, -d * 0.34, 1.36));
  arvores.push(arvore(c, c.raiz, 'parque-esponja-arvore', w * 0.40, 0.40, d * 0.34, 1.48));
  const canteiro = c.grupo(c.raiz, 'parque-esponja-biorretencao-vegetada');
  c.caixa(canteiro, 'parque-esponja-canteiro-base', [w * 0.26, 0.24, d * 0.25], [0, 0.48, -d * 0.34], 'solo');
  for (let i = 0; i < 7; i++) {
    const x = -w * 0.11 + i * w * 0.036;
    c.cone(canteiro, 'parque-esponja-capim', 0.075, 0.44 + (i % 3) * 0.12, [x, 0.83, -d * 0.34 + (i % 2) * 0.17], i % 2 ? 'vegetacaoClara' : 'vegetacao', 7, [0, 0, (i % 3 - 1) * 0.12]);
  }
  c.alternar('mostrarCanteiro', canteiro, true);
  c.caixaArredondada(c.raiz, 'parque-esponja-banco-assento', [1.24, 0.14, 0.38], [-w * 0.30, 0.78, d * 0.15], 'destaque', [0, 0, 0], { bevelRadius: 0.055 });
  for (const x of [-w * 0.30 - 0.48, -w * 0.30 + 0.48]) c.caixa(c.raiz, 'parque-esponja-banco-perna', [0.10, 0.62, 0.10], [x, 0.39, d * 0.15], 'metalClaro');
  c.tuboCurvo(c.raiz, 'parque-esponja-extravasor', [[w * 0.18, 0.53, -d * 0.22], [w * 0.34, 0.50, -d * 0.18], [w * 0.44, 0.42, -d * 0.05]], 0.08, 'metalClaro', 18, 8);
  c.animarCom((t) => arvores.forEach((copa, i) => { copa.rotation.z = 0.018 * Math.sin(t * 0.8 + i); }));
  return c.finalizar();
}

function construirBueiroDuplo(c) {
  const [w, h, d] = c.ficha.dimensoes;
  c.caixa(c.raiz, 'bueiro-duplo-fundacao', [w + 0.34, 0.20, d], [0, 0.10, 0], 'concreto');
  c.caixa(c.raiz, 'bueiro-duplo-sarjeta-em-declive', [w + 0.20, 0.18, d * 0.52], [0, 0.27, d * 0.24], 'metalClaro', [0, 0, -0.05]);
  c.caixa(c.raiz, 'bueiro-duplo-pavimento-asfaltico', [w + 0.20, 0.22, d * 0.46], [0, 0.40, -d * 0.28], 'escuro');
  c.caixa(c.raiz, 'bueiro-duplo-guia-de-concreto', [w + 0.26, 0.25, 0.20], [0, 0.43, 0.0], 'concreto');
  for (const x of [-w * 0.26, w * 0.26]) {
    c.caixa(c.raiz, 'bueiro-duplo-moldura-retangular', [w * 0.40, 0.12, d * 0.40], [x, 0.54, d * 0.26], 'metalClaro');
    c.caixa(c.raiz, 'bueiro-duplo-abertura-escura', [w * 0.35, 0.025, d * 0.34], [x, 0.61, d * 0.26], 'escuro');
    for (let i = 0; i < 9; i++) c.caixa(c.raiz, 'bueiro-duplo-barra-da-grelha', [0.055, 0.045, d * 0.31], [x - w * 0.16 + i * w * 0.04, 0.63, d * 0.26], 'metalClaro');
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) c.esfera(c.raiz, 'bueiro-duplo-fixador-da-moldura', 0.035, [x + sx * w * 0.17, 0.62, d * 0.26 + sz * d * 0.16], 'destaque', [1, 0.6, 1], 0);
  }
  const caixa = c.grupo(c.raiz, 'bueiro-duplo-caixa-interna-em-corte');
  c.caixa(caixa, 'bueiro-duplo-caixa-lateral', [w * 0.86, 0.70, 0.18], [0, 0.23, d * 0.03], 'concreto');
  c.caixa(caixa, 'bueiro-duplo-caixa-base', [w * 0.86, 0.18, d * 0.44], [0, -0.11, 0], 'concreto');
  c.caixa(caixa, 'bueiro-duplo-fluxo-recolhido', [w * 0.58, 0.10, d * 0.34], [0, 0.02, -d * 0.02], 'aguaTranslucida');
  c.tubo(caixa, 'bueiro-duplo-conexao-de-galeria', [0, 0.03, -d * 0.18], [0, 0.03, -d * 0.58], 0.20, 'metal', 14);
  c.alternar('mostrarCorte', caixa, true);
  const debris = c.grupo(c.raiz, 'bueiro-duplo-folhas-retidas');
  for (let i = 0; i < 6; i++) {
    const folha = c.caixa(debris, 'bueiro-folha-seca', [0.18, 0.025, 0.085], [-w * 0.38 + i * w * 0.15, 0.67, d * 0.28], i % 2 ? 'vegetacao' : 'destaque', [0, i * 0.38, (i % 3 - 1) * 0.32]);
    folha.scale.set(0.9 + (i % 2) * 0.3, 1, 0.7);
  }
  c.alternar('mostrarDetritos', debris, true);
  return c.finalizar();
}

function construirGaleria(c) {
  const [w, h, d] = c.ficha.dimensoes;
  c.caixa(c.raiz, 'galeria-base-estrutural', [w, 0.26, d], [0, 0.13, 0], 'concreto');
  c.caixa(c.raiz, 'galeria-camada-rochosa', [w, h * 0.40, d], [0, h * 0.20 + 0.26, 0], 'solo');
  c.caixa(c.raiz, 'galeria-camada-de-argila', [w, h * 0.27, d], [0, h * 0.535 + 0.26, 0], 'alerta');
  c.caixa(c.raiz, 'galeria-camada-superficial', [w, h * 0.18, d], [0, h * 0.76 + 0.26, 0], 'areia');
  c.caixa(c.raiz, 'galeria-faixa-de-vegetacao', [w, 0.09, d], [0, h * 0.91 + 0.26, 0], 'vegetacao');
  c.caixa(c.raiz, 'galeria-corte-de-visualizacao', [w * 0.96, h * 0.84, 0.10], [0, h * 0.49 + 0.26, d / 2 + 0.05], 'metalClaro');
  const condutos = c.grupo(c.raiz, 'galeria-condutos-e-fluxos');
  const specs = [
    { x: -w * 0.31, raio: 0.52, material: 'metal', nome: 'coletor-primario' },
    { x: 0, raio: 0.38, material: 'metalClaro', nome: 'ramal-secundario' },
    { x: w * 0.31, raio: 0.27, material: 'secundario', nome: 'dreno-terciario' },
  ];
  for (const [i, pipe] of specs.entries()) {
    const y = 0.88 + i * 0.15;
    const outer = c.cilindro(condutos, `galeria-conduto-${pipe.nome}`, pipe.raio, pipe.raio, w * 0.76, [pipe.x, y, 0], pipe.material, 22, true, [0, 0, Math.PI / 2]);
    c.toro(condutos, `galeria-borda-do-conduto-${pipe.nome}`, pipe.raio * 0.94, 0.045, [pipe.x + w * 0.38, y, 0], 'metalClaro', [0, Math.PI / 2, 0], 22);
    c.toro(condutos, `galeria-borda-do-conduto-${pipe.nome}`, pipe.raio * 0.94, 0.045, [pipe.x - w * 0.38, y, 0], 'metalClaro', [0, Math.PI / 2, 0], 22);
    c.cilindro(condutos, `galeria-fluxo-interno-${pipe.nome}`, pipe.raio * 0.48, pipe.raio * 0.48, w * 0.68, [pipe.x, y - pipe.raio * 0.22, 0], i === 0 ? 'aguaTranslucida' : 'agua', 18, true, [0, 0, Math.PI / 2]);
    if (i === 0) for (let bolt = 0; bolt < 8; bolt++) {
      const a = bolt * Math.PI / 4;
      c.esfera(condutos, 'galeria-parafuso-de-junta', 0.04, [pipe.x + w * 0.38, y + Math.sin(a) * pipe.raio * 0.88, Math.cos(a) * pipe.raio * 0.88], 'destaque', [1, 1, 0.65], 1);
    }
  }
  c.alternar('mostrarCondutos', condutos, true);
  const setas = c.grupo(c.raiz, 'galeria-sentido-de-escoamento');
  for (let i = 0; i < 3; i++) {
    const y = 0.88 + i * 0.15;
    c.tubo(setas, 'galeria-seta-de-fluxo', [-w * 0.32, y, d * 0.34], [w * 0.30, y, d * 0.34], 0.022, 'emissivoAgua', 8);
    c.cone(setas, 'galeria-ponta-da-seta', 0.075, 0.15, [w * 0.31, y, d * 0.34], 'emissivoAgua', 5, [0, 0, -Math.PI / 2]);
  }
  c.alternar('mostrarFluxo', setas, true);
  c.animarCom((t) => condutos.children.forEach((obj, i) => { if (obj.material === c.materiais.aguaTranslucida) obj.position.x = specs[0].x + Math.sin(t * 0.6 + i) * 0.025; }));
  return c.finalizar();
}

export const CONSTRUTORES_ESPACO = Object.freeze({
  passarela: construirPassarela,
  travessia: construirTravessia,
  parque: construirParque,
  bueiro: construirBueiroDuplo,
  galeria: construirGaleria,
});
