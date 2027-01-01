function construirEscavadeira(c) {
  const [w, h, d] = c.ficha.dimensoes;
  const base = c.grupo(c.raiz, 'escavadeira-estrutura-giratoria');
  c.caixaArredondada(c.raiz, 'escavadeira-chassi-esteiras', [w * 0.70, 0.42, d * 0.62], [-0.25, 0.58, 0], 'escuro', [0, 0, 0], { bevelRadius: 0.06 });
  for (const lado of [-1, 1]) {
    const track = c.grupo(c.raiz, 'escavadeira-esteira', [-0.30, 0.39, lado * d * 0.36]);
    c.toro(track, 'escavadeira-cinta-da-esteira', 0.49, 0.095, [0, 0, 0], 'pneu', [0, 0, 0], 30);
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI * 2 / 12;
      c.caixa(track, 'escavadeira-sapata-de-esteira', [0.22, 0.16, 0.12], [Math.cos(a) * 0.49, Math.sin(a) * 0.49, 0], 'metal', [0, 0, a]);
    }
    for (let i = 0; i < 4; i++) c.cilindro(track, 'escavadeira-rolete-interno', 0.13, 0.13, 0.12, [-0.66 + i * 0.28, 0, 0], 'metalClaro', 12, false, [Math.PI / 2, 0, 0]);
    c.cilindro(track, 'escavadeira-roda-motriz', 0.26, 0.26, 0.15, [-0.77, 0, 0], 'metalClaro', 14, false, [Math.PI / 2, 0, 0]);
    c.cilindro(track, 'escavadeira-roda-guia', 0.25, 0.25, 0.15, [0.18, 0, 0], 'metalClaro', 14, false, [Math.PI / 2, 0, 0]);
  }
  base.position.set(0, 0, 0);
  c.caixaArredondada(base, 'escavadeira-plataforma-rotativa', [w * 0.68, 0.30, d * 0.62], [-0.30, 0.94, 0], 'destaque', [0, 0, 0], { bevelRadius: 0.07 });
  const cabine = c.grupo(base, 'escavadeira-cabine-envidracada', [-0.88, 1.86, 0]);
  c.caixaArredondada(cabine, 'escavadeira-corpo-cabine', [1.16, 1.45, d * 0.67], [0, 0.0, 0], 'secundario', [0, 0, 0], { bevelRadius: 0.10 });
  c.caixaArredondada(cabine, 'escavadeira-teto', [1.35, 0.16, d * 0.77], [0, 0.78, 0], 'metalClaro', [0, 0, 0], { bevelRadius: 0.04 });
  for (const lado of [-1, 1]) c.caixa(cabine, 'escavadeira-janela-lateral', [0.78, 0.88, 0.055], [0.04, 0.08, lado * (d * 0.35)], 'vidro');
  c.caixa(cabine, 'escavadeira-para-brisa', [0.06, 0.92, d * 0.54], [0.60, 0.12, 0], 'vidro');
  c.caixa(cabine, 'escavadeira-assento-interno', [0.34, 0.54, 0.34], [-0.18, -0.24, 0], 'escuro');
  c.tubo(cabine, 'escavadeira-alavanca-controle', [0.02, -0.38, 0.20], [0.05, 0.10, 0.20], 0.025, 'metalClaro', 8);
  const braco = c.grupo(base, 'escavadeira-lanca-principal', [0.15, 1.82, 0]);
  braco.rotation.z = -0.52;
  c.caixaArredondada(braco, 'escavadeira-lanca', [1.65, 0.28, 0.42], [0.72, 0.05, 0], 'primario', [0, 0, -0.04], { bevelRadius: 0.08 });
  c.tubo(braco, 'escavadeira-pivo-da-lanca', [0, 0, -0.23], [0, 0, 0.23], 0.15, 'metalClaro', 12);
  c.tubo(braco, 'escavadeira-cilindro-hidraulico-da-lanca', [0.08, -0.18, 0.32], [0.82, 0.23, 0.32], 0.08, 'metal', 10);
  c.cilindro(braco, 'escavadeira-haste-do-cilindro', 0.045, 0.045, 0.52, [0.48, 0.04, 0.32], 'metalClaro', 10, false, [0, 0, -0.45]);
  const bracoSecundario = c.grupo(braco, 'escavadeira-braco-secundario', [1.49, 0.00, 0]);
  bracoSecundario.rotation.z = 0.72;
  c.caixa(bracoSecundario, 'escavadeira-balanco', [1.18, 0.21, 0.34], [0.53, -0.02, 0], 'primario');
  c.tubo(bracoSecundario, 'escavadeira-cilindro-de-articulacao', [0.10, 0.19, 0.20], [0.88, -0.10, 0.20], 0.065, 'metal', 9);
  c.cilindro(bracoSecundario, 'escavadeira-haste-articulada', 0.037, 0.037, 0.42, [0.49, 0.03, 0.20], 'metalClaro', 8, false, [0, 0, 0.34]);
  const bucket = c.grupo(bracoSecundario, 'escavadeira-concha-articulada', [1.03, -0.05, 0]);
  c.caixa(bucket, 'escavadeira-costas-da-concha', [0.39, 0.35, 0.56], [0.18, -0.12, 0], 'metalClaro', [0, 0, -0.50]);
  c.caixa(bucket, 'escavadeira-lamina-da-concha', [0.26, 0.12, 0.66], [0.39, -0.33, 0], 'metal', [0, 0, 0.14]);
  for (let i = 0; i < 5; i++) c.cone(bucket, 'escavadeira-dente-de-concha', 0.075, 0.20, [0.48, -0.39, -0.27 + i * 0.135], 'destaque', 5, [0, 0, Math.PI / 2]);
  c.tubo(bucket, 'escavadeira-pino-de-articulacao', [0.10, 0.02, -0.34], [0.10, 0.02, 0.34], 0.065, 'metal', 10);
  c.animarCom((t) => {
    base.rotation.y = 0.05 * Math.sin(t * 0.20);
    braco.rotation.z = -0.52 + 0.045 * Math.sin(t * 0.48);
    bracoSecundario.rotation.z = 0.72 + 0.11 * Math.sin(t * 0.62 + 0.7);
    bucket.rotation.z = -0.18 + 0.16 * Math.sin(t * 0.62 + 1.4);
  });
  return c.finalizar();
}

function construirRolo(c) {
  const [w, h, d] = c.ficha.dimensoes;
  c.caixaArredondada(c.raiz, 'rolo-chassi-principal', [w * 0.82, 0.52, d * 0.76], [0, 0.82, 0], 'primario', [0, 0, 0], { bevelRadius: 0.085 });
  c.cilindro(c.raiz, 'rolo-tambor-frontal', 0.78, 0.78, d * 0.83, [w * 0.29, 0.80, 0], 'metalClaro', 32, false, [Math.PI / 2, 0, 0]);
  c.cilindro(c.raiz, 'rolo-eixo-do-tambor', 0.12, 0.12, d * 0.90, [w * 0.29, 0.80, 0], 'metal', 12, false, [Math.PI / 2, 0, 0]);
  c.toro(c.raiz, 'rolo-borda-do-tambor', 0.72, 0.045, [w * 0.29, 0.80, d * 0.41], 'destaque', [Math.PI / 2, 0, 0], 28);
  c.toro(c.raiz, 'rolo-borda-do-tambor', 0.72, 0.045, [w * 0.29, 0.80, -d * 0.41], 'destaque', [Math.PI / 2, 0, 0], 28);
  for (let i = 0; i < 10; i++) {
    const a = i * Math.PI * 2 / 10;
    c.caixa(c.raiz, 'rolo-anel-de-compactacao', [d * 0.79, 0.08, 0.05], [w * 0.29, 0.80 + Math.cos(a) * 0.81, Math.sin(a) * 0.81], 'metalClaro', [a, 0, 0]);
  }
  for (const z of [-d * 0.28, d * 0.28]) {
    c.cilindro(c.raiz, 'rolo-roda-traseira', 0.48, 0.48, 0.30, [-w * 0.26, 0.55, z], 'escuro', 20, false, [Math.PI / 2, 0, 0]);
    c.cilindro(c.raiz, 'rolo-calota-traseira', 0.20, 0.20, 0.32, [-w * 0.26, 0.55, z], 'metalClaro', 14, false, [Math.PI / 2, 0, 0]);
  }
  c.caixaArredondada(c.raiz, 'rolo-motor-traseiro', [0.94, 0.70, 1.20], [-w * 0.27, 1.31, 0], 'destaque', [0, 0, 0], { bevelRadius: 0.095 });
  c.caixaArredondada(c.raiz, 'rolo-capota', [1.40, 0.15, 1.36], [-0.20, 2.41, 0], 'metalClaro', [0, 0, 0], { bevelRadius: 0.04 });
  for (const x of [-0.76, 0.36]) for (const z of [-0.51, 0.51]) c.tubo(c.raiz, 'rolo-coluna-da-capota', [x, 1.55, z], [x, 2.36, z], 0.045, 'metal', 8);
  c.caixa(c.raiz, 'rolo-painel-operador', [0.48, 0.08, 0.44], [-0.36, 1.96, 0], 'escuro');
  c.cilindro(c.raiz, 'rolo-volante-operador', 0.19, 0.19, 0.045, [-0.25, 2.08, 0], 'metalClaro', 16, false, [0, 0, Math.PI / 2]);
  c.cilindro(c.raiz, 'rolo-banco-operador', 0.27, 0.24, 0.23, [-0.56, 1.65, 0], 'secundario', 16);
  for (let i = 0; i < 4; i++) c.caixa(c.raiz, 'rolo-farol-de-trabalho', [0.15, 0.13, 0.15], [w * 0.30, 1.46 + i * 0.22, -0.50 + i * 0.34], 'luz');
  const drum = c.raiz.children.find((mesh) => mesh.name === 'rolo-tambor-frontal');
  c.animarCom((t) => { drum.rotation.z = t * 0.42; });
  return c.finalizar();
}

function construirGuindaste(c) {
  const [w, h, d] = c.ficha.dimensoes;
  c.caixa(c.raiz, 'guindaste-base-cruzada', [w * 0.68, 0.36, d * 0.78], [0, 0.18, 0], 'concreto');
  for (const x of [-0.90, 0.90]) c.caixa(c.raiz, 'guindaste-sapata-de-estabilizacao', [1.24, 0.22, 1.06], [x, 0.29, 0], 'metalClaro');
  c.caixa(c.raiz, 'guindaste-pedestal-giratorio', [1.35, 0.72, 1.22], [0, 0.72, 0], 'secundario');
  const torre = c.grupo(c.raiz, 'guindaste-mastro-trelicado');
  c.caixa(torre, 'guindaste-coluna-central', [0.62, 5.76, 0.62], [0, 3.92, 0], 'destaque');
  for (let andar = 0; andar < 12; andar++) {
    const y = 1.10 + andar * 0.47;
    for (const x of [-0.35, 0.35]) {
      c.tubo(torre, 'guindaste-montante-vertical', [x, y, -0.35], [x, y + 0.46, -0.35], 0.035, 'metalClaro', 8);
      c.tubo(torre, 'guindaste-montante-vertical', [x, y, 0.35], [x, y + 0.46, 0.35], 0.035, 'metalClaro', 8);
    }
    for (const z of [-0.35, 0.35]) {
      c.tubo(torre, 'guindaste-diagonal-frontal', [-0.35, y, z], [0.35, y + 0.46, z], 0.024, 'metalClaro', 8);
      c.tubo(torre, 'guindaste-diagonal-frontal', [0.35, y, z], [-0.35, y + 0.46, z], 0.024, 'metalClaro', 8);
    }
  }
  c.caixa(torre, 'guindaste-plataforma-de-rotacao', [2.15, 0.30, 1.55], [0, 7.02, 0], 'metal');
  const jib = c.grupo(torre, 'guindaste-braco-horizontal');
  jib.position.set(0, 7.38, 0);
  c.caixa(jib, 'guindaste-lanca-principal', [w * 0.82, 0.42, 0.62], [w * 0.19, 0, 0], 'destaque');
  c.caixa(jib, 'guindaste-braco-contrapeso', [w * 0.40, 0.48, 0.78], [-w * 0.27, -0.08, 0], 'secundario');
  for (let i = 0; i < 8; i++) {
    const x = -w * 0.13 + i * w * 0.10;
    c.tubo(jib, 'guindaste-trelica-da-lanca', [x, -0.20, -0.23], [x + w * 0.10, 0.19, -0.23], 0.025, 'metalClaro', 8);
    c.tubo(jib, 'guindaste-trelica-da-lanca', [x, 0.19, 0.23], [x + w * 0.10, -0.20, 0.23], 0.025, 'metalClaro', 8);
  }
  c.caixa(jib, 'guindaste-cabine-do-operador', [0.76, 0.68, 0.74], [-w * 0.18, 0.55, 0], 'claro');
  c.caixa(jib, 'guindaste-vidro-da-cabine', [0.55, 0.42, 0.06], [-w * 0.18, 0.57, 0.40], 'vidro');
  for (let i = 0; i < 3; i++) c.caixa(jib, 'guindaste-contrapeso-modular', [0.42, 0.28, 0.62], [-w * 0.35 - i * 0.33, -0.42, 0], 'concreto');
  const cabo = c.grupo(jib, 'guindaste-cabo-de-carga');
  const posCarga = w * 0.47;
  c.tubo(cabo, 'guindaste-cabo-de-aco', [posCarga, 0.05, 0], [posCarga, -1.22, 0], 0.022, 'metalClaro', 8);
  c.cilindro(cabo, 'guindaste-polias-do-carrinho', 0.18, 0.18, 0.20, [posCarga, -0.06, 0], 'metal', 14);
  c.tubo(cabo, 'guindaste-gancho-haste', [posCarga, -1.19, 0], [posCarga, -1.48, 0], 0.045, 'metalClaro', 8);
  c.toro(cabo, 'guindaste-gancho-de-carga', 0.15, 0.035, [posCarga, -1.59, 0], 'destaque', [0, 0, Math.PI / 2], 16);
  c.animarCom((t) => {
    jib.rotation.y = 0.05 * Math.sin(t * 0.16);
    cabo.position.y = -0.06 + 0.13 * Math.sin(t * 0.46);
  });
  return c.finalizar();
}

function construirAndaime(c) {
  const [w, h, d] = c.ficha.dimensoes;
  const bays = 3, levels = 4;
  for (let bay = 0; bay <= bays; bay++) {
    const x = -w * 0.46 + bay * (w * 0.92 / bays);
    c.cilindro(c.raiz, 'andaime-base-ajustavel', 0.11, 0.13, 0.25, [x, 0.13, -d * 0.34], 'metalClaro', 12);
    for (const z of [-d * 0.34, d * 0.34]) {
      c.tubo(c.raiz, 'andaime-montante', [x, 0.24, z], [x, h - 0.16, z], 0.045, 'metal', 10);
    }
  }
  for (let level = 0; level < levels; level++) {
    const y = 0.60 + level * 1.02;
    for (let bay = 0; bay < bays; bay++) {
      const x1 = -w * 0.46 + bay * (w * 0.92 / bays);
      const x2 = -w * 0.46 + (bay + 1) * (w * 0.92 / bays);
      for (const z of [-d * 0.34, d * 0.34]) {
        c.tubo(c.raiz, 'andaime-travessa-horizontal', [x1, y, z], [x2, y, z], 0.036, 'metalClaro', 8);
        c.tubo(c.raiz, 'andaime-diagonal-em-x', [x1, y, z], [x2, Math.min(y + 1.02, h - 0.16), z], 0.026, 'destaque', 8);
        c.tubo(c.raiz, 'andaime-diagonal-em-x', [x2, y, z], [x1, Math.min(y + 1.02, h - 0.16), z], 0.026, 'destaque', 8);
      }
      if (level < levels - 1) {
        c.caixa(c.raiz, 'andaime-plataforma-de-trabalho', [x2 - x1 - 0.07, 0.10, d * 0.70], [(x1 + x2) / 2, y + 0.10, 0], 'metalClaro');
        c.caixa(c.raiz, 'andaime-rodape-de-seguranca', [x2 - x1 - 0.08, 0.18, 0.06], [(x1 + x2) / 2, y + 0.24, d * 0.34], 'secundario');
        c.tubo(c.raiz, 'andaime-guarda-corpo-superior', [x1, y + 0.96, d * 0.34], [x2, y + 0.96, d * 0.34], 0.034, 'metalClaro', 8);
        c.tubo(c.raiz, 'andaime-guarda-corpo-intermediario', [x1, y + 0.55, d * 0.34], [x2, y + 0.55, d * 0.34], 0.026, 'metal', 8);
      }
    }
  }
  for (let level = 0; level < 3; level++) {
    const x = -w * 0.28;
    const y = 0.65 + level * 1.02;
    c.tubo(c.raiz, 'andaime-escada-inclinada-lateral', [x, y, 0.14], [x + 0.72, y + 0.91, 0.14], 0.035, 'metalClaro', 8);
    c.tubo(c.raiz, 'andaime-escada-inclinada-lateral', [x + 0.42, y, 0.14], [x + 1.14, y + 0.91, 0.14], 0.035, 'metalClaro', 8);
    for (let step = 0; step < 6; step++) {
      const u = step / 6;
      c.tubo(c.raiz, 'andaime-degrau-de-acesso', [x + u * 0.72, y + u * 0.91, 0.14], [x + 0.42 + u * 0.72, y + u * 0.91, 0.14], 0.024, 'metal', 7);
    }
  }
  c.caixa(c.raiz, 'andaime-tela-de-protecao', [w * 0.86, h * 0.64, 0.025], [0, h * 0.65, -d * 0.35], 'vidro');
  for (let i = 0; i < 5; i++) c.tubo(c.raiz, 'andaime-tirante-de-ancoragem', [-w * 0.40 + i * w * 0.20, 1.12 + (i % 2) * 1.02, -d * 0.35], [-w * 0.54 + i * w * 0.20, 1.12 + (i % 2) * 1.02, -d * 0.85], 0.026, 'destaque', 8);
  return c.finalizar();
}

function construirBarreira(c) {
  const [w, h, d] = c.ficha.dimensoes;
  c.caixaArredondada(c.raiz, 'barreira-base-larga', [w, 0.28, d], [0, 0.14, 0], 'concreto', [0, 0, 0], { bevelRadius: 0.055 });
  c.caixaArredondada(c.raiz, 'barreira-corpo-vazado-simulacao', [w * 0.88, h * 0.55, d * 0.82], [0, h * 0.43, 0], 'destaque', [0, 0, 0], { bevelRadius: 0.09 });
  c.caixaArredondada(c.raiz, 'barreira-ombro-superior', [w * 0.96, 0.20, d * 0.96], [0, h * 0.76, 0], 'primario', [0, 0, 0], { bevelRadius: 0.04 });
  for (let i = 0; i < 7; i++) {
    const x = -w * 0.40 + i * w * 0.133;
    c.caixa(c.raiz, 'barreira-nervura-vertical', [0.11, h * 0.49, d * 0.86], [x, h * 0.42, 0], i % 2 ? 'secundario' : 'primario');
    if (i < 6) c.caixa(c.raiz, 'barreira-faixa-refletiva', [0.22, 0.16, 0.035], [x + 0.14, h * 0.60, d * 0.43], i % 2 ? 'claro' : 'alerta');
  }
  for (const x of [-w * 0.44, w * 0.44]) {
    c.caixa(c.raiz, 'barreira-pé-estabilizador', [0.56, 0.30, d * 1.22], [x, 0.12, 0], 'metal');
    c.cilindro(c.raiz, 'barreira-furo-de-levantamento', 0.11, 0.11, 0.08, [x, 0.25, d * 0.52], 'escuro', 12, false, [Math.PI / 2, 0, 0]);
  }
  c.tubo(c.raiz, 'barreira-alca-superior', [-w * 0.12, h * 0.80, 0], [w * 0.12, h * 0.80, 0], 0.035, 'metalClaro', 8);
  c.tubo(c.raiz, 'barreira-pino-de-juncao', [-w * 0.50, h * 0.76, 0], [-w * 0.50, h * 0.96, 0], 0.05, 'metalClaro', 8);
  c.toro(c.raiz, 'barreira-olhal-de-içamento', 0.11, 0.025, [w * 0.28, h * 0.82, d * 0.47], 'metalClaro', [0, 0, 0], 16);
  return c.finalizar();
}

export const CONSTRUTORES_OBRA = Object.freeze({
  escavadeira: construirEscavadeira,
  rolo: construirRolo,
  guindaste: construirGuindaste,
  andaime: construirAndaime,
  barreira: construirBarreira,
});
