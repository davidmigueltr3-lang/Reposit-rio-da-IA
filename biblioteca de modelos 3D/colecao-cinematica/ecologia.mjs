function plantar(c, pai, nome, x, y, z, altura = 0.62, cor = 'vegetacao') {
  c.cilindro(pai, `${nome}-caule`, 0.025, 0.040, altura * 0.55, [x, y + altura * 0.28, z], 'vegetacao', 8);
  const folha = c.grupo(pai, `${nome}-folhagem`, [x, y + altura * 0.55, z]);
  for (let i = 0; i < 5; i++) {
    const a = i * Math.PI * 2 / 5;
    const mesh = c.esfera(folha, `${nome}-folha`, 0.16 + (i % 2) * 0.025, [Math.cos(a) * 0.13, (i % 2) * 0.09, Math.sin(a) * 0.13], i % 2 ? 'vegetacaoClara' : cor, [0.65, 1.65, 0.48], 1);
    mesh.rotation.z = -Math.cos(a) * 0.34;
    mesh.rotation.x = Math.sin(a) * 0.34;
  }
  return folha;
}

function construirJardim(c) {
  const [w, h, d] = c.ficha.dimensoes;
  c.caixa(c.raiz, 'biorretencao-base-de-corte', [w, 0.36, d], [0, 0.18, 0], 'solo');
  c.caixa(c.raiz, 'biorretencao-camada-drenante', [w * 0.94, 0.24, d * 0.90], [0, 0.48, 0], 'metal');
  c.caixa(c.raiz, 'biorretencao-camada-de-areia', [w * 0.94, 0.22, d * 0.90], [0, 0.71, 0], 'areia');
  c.caixa(c.raiz, 'biorretencao-substrato-vegetal', [w * 0.92, 0.36, d * 0.85], [0, 1.00, 0], 'solo');
  c.caixa(c.raiz, 'biorretencao-lamina-de-retencao', [w * 0.50, 0.12, d * 0.70], [0, 1.24, 0], 'aguaTranslucida');
  // Borda rebaixada com uma entrada lateral e um extravasor distinto.
  for (const x of [-w / 2 + 0.13, w / 2 - 0.13]) c.caixaArredondada(c.raiz, 'biorretencao-guia-baixa', [0.18, 0.35, d], [x, 1.08, 0], 'concreto', [0, 0, 0], { bevelRadius: 0.035 });
  c.caixaArredondada(c.raiz, 'biorretencao-meio-fio-de-entrada', [0.50, 0.30, 0.18], [-w / 2 + 0.12, 1.02, d * 0.26], 'metalClaro', [0, 0, 0], { bevelRadius: 0.04 });
  c.caixaArredondada(c.raiz, 'biorretencao-soleira-de-extravasao', [0.40, 0.18, 0.20], [w / 2 - 0.13, 1.20, -d * 0.24], 'destaque', [0, 0, 0], { bevelRadius: 0.035 });
  const pipe = c.grupo(c.raiz, 'biorretencao-dreno-perfurado');
  c.cilindro(pipe, 'biorretencao-tubo-coletor', 0.12, 0.12, w * 0.75, [0, 0.48, 0], 'metalClaro', 16, true, [0, 0, Math.PI / 2]);
  for (let i = 0; i < 8; i++) c.esfera(pipe, 'biorretencao-perfuracao-de-dreno', 0.028, [-w * 0.32 + i * w * 0.091, 0.48, 0.115], 'escuro', [1, 1, 0.45], 0);
  c.alternar('mostrarDreno', pipe, true);
  const plantas = [];
  for (let i = 0; i < 7; i++) plantas.push(plantar(c, c.raiz, 'biorretencao-planta-nativa', -w * 0.38 + i * w * 0.125, 1.20, -d * 0.22 + (i % 3) * d * 0.22, 0.35 + (i % 3) * 0.13));
  c.animarCom((t) => plantas.forEach((folhas, i) => { folhas.rotation.z = 0.025 * Math.sin(t * 1.1 + i * 0.9); }));
  return c.finalizar();
}

function construirBacia(c) {
  const [w, h, d] = c.ficha.dimensoes;
  c.caixa(c.raiz, 'bacia-infiltracao-fundo-rochoso', [w, 0.35, d], [0, 0.175, 0], 'solo');
  c.caixa(c.raiz, 'bacia-infiltracao-camada-de-brita', [w * 0.93, 0.44, d * 0.90], [0, 0.54, 0], 'metal');
  c.caixa(c.raiz, 'bacia-infiltracao-camada-arenosa', [w * 0.93, 0.32, d * 0.90], [0, 0.92, 0], 'areia');
  c.caixa(c.raiz, 'bacia-infiltracao-solo-filtrante', [w * 0.88, 0.36, d * 0.78], [0, 1.26, 0], 'vegetacao');
  c.caixa(c.raiz, 'bacia-infiltracao-agua-acumulada', [w * 0.56, 0.12, d * 0.65], [0, 1.54, 0], 'aguaTranslucida');
  // Camadas frontais em faixas limpas permitem explicar a seção sem ruído de textura.
  const xCorte = w / 2 + 0.04;
  c.caixa(c.raiz, 'bacia-infiltracao-faixa-de-corte', [0.08, 1.48, d * 0.91], [xCorte, 0.91, 0], 'destaque');
  for (let i = 0; i < 10; i++) {
    const x = -w * 0.43 + i * w * 0.096;
    const z = (i % 2 ? -1 : 1) * 0.52;
    c.esfera(c.raiz, 'bacia-infiltracao-agregado-graudo', 0.085 + (i % 3) * 0.018, [x, 0.48 + (i % 2) * 0.13, z], i % 3 ? 'metalClaro' : 'escuro', [1.45, 0.75, 0.70], 1);
  }
  const tubo = c.grupo(c.raiz, 'bacia-infiltracao-tubo-perfurado');
  c.cilindro(tubo, 'bacia-infiltracao-dreno', 0.14, 0.14, w * 0.75, [0, 0.64, 0.04], 'metalClaro', 16, true, [0, 0, Math.PI / 2]);
  for (let i = 0; i < 9; i++) c.esfera(tubo, 'bacia-infiltracao-furo-de-dreno', 0.026, [-w * 0.34 + i * w * 0.085, 0.64, 0.18], 'escuro', [1, 1, 0.5], 0);
  c.alternar('mostrarDreno', tubo, true);
  const infiltracao = c.grupo(c.raiz, 'bacia-infiltracao-setas-de-percolacao');
  for (let i = 0; i < 4; i++) {
    const x = -w * 0.27 + i * w * 0.18;
    c.tubo(infiltracao, 'bacia-infiltracao-seta-descendente', [x, 1.94, 0.50], [x, 1.44, 0.50], 0.022, 'agua', 8);
    c.cone(infiltracao, 'bacia-infiltracao-ponta-da-seta', 0.075, 0.15, [x, 1.42, 0.50], 'agua', 5);
  }
  c.alternar('mostrarInfiltracao', infiltracao, true);
  return c.finalizar();
}

function construirTelhadoVerde(c) {
  const [w, h, d] = c.ficha.dimensoes;
  c.caixa(c.raiz, 'telhado-verde-laje-estrutural', [w, 0.22, d], [0, 0.11, 0], 'concreto');
  c.caixa(c.raiz, 'telhado-verde-membrana-impermeavel', [w * 0.96, 0.075, d * 0.96], [0, 0.27, 0], 'secundario');
  c.caixa(c.raiz, 'telhado-verde-dreno-protetor', [w * 0.94, 0.20, d * 0.94], [0, 0.40, 0], 'metalClaro');
  c.caixa(c.raiz, 'telhado-verde-feltro-filtrante', [w * 0.93, 0.055, d * 0.92], [0, 0.53, 0], 'claro');
  c.caixa(c.raiz, 'telhado-verde-substrato', [w * 0.90, 0.34, d * 0.90], [0, 0.72, 0], 'solo');
  for (const x of [-w / 2 + 0.08, w / 2 - 0.08]) c.caixaArredondada(c.raiz, 'telhado-verde-parapeito-baixo', [0.16, 0.54, d + 0.12], [x, 0.68, 0], 'concreto', [0, 0, 0], { bevelRadius: 0.04 });
  for (const z of [-d / 2 + 0.08, d / 2 - 0.08]) c.caixaArredondada(c.raiz, 'telhado-verde-parapeito-baixo', [w, 0.54, 0.16], [0, 0.68, z], 'concreto', [0, 0, 0], { bevelRadius: 0.04 });
  const agua = c.grupo(c.raiz, 'telhado-verde-drenagem-superficial');
  c.cilindro(agua, 'telhado-verde-tubo-de-drenagem', 0.09, 0.09, w * 0.70, [0, 0.43, -d * 0.18], 'agua', 14, false, [0, 0, Math.PI / 2]);
  c.tuboCurvo(agua, 'telhado-verde-condutor', [[w * 0.37, 0.55, -d * 0.18], [w * 0.46, 0.52, -d * 0.18], [w * 0.46, 0.30, -d * 0.18], [w * 0.46, 0.08, -d * 0.18]], 0.075, 'agua', 18, 8);
  c.alternar('mostrarDreno', agua, true);
  const folhas = [];
  for (let i = 0; i < 12; i++) {
    const x = -w * 0.42 + (i % 6) * w * 0.168;
    const z = -d * 0.35 + Math.floor(i / 6) * d * 0.56;
    const y = 0.90 + (i % 3) * 0.03;
    const altura = 0.26 + (i % 4) * 0.09;
    folhas.push(plantar(c, c.raiz, 'telhado-verde-planta-sedum', x, y, z, altura, i % 2 ? 'vegetacao' : 'vegetacaoClara'));
  }
  c.animarCom((t) => folhas.forEach((folha, i) => { folha.rotation.z = 0.018 * Math.sin(t * 0.85 + i); }));
  return c.finalizar();
}

function construirMargem(c) {
  const [w, h, d] = c.ficha.dimensoes;
  c.caixa(c.raiz, 'margem-base-rochosa', [w, 0.36, d], [0, 0.18, 0], 'solo');
  c.caixa(c.raiz, 'margem-camada-argilosa', [w * 0.96, 0.38, d * 0.90], [0, 0.55, 0], 'alerta');
  c.caixa(c.raiz, 'margem-faixa-de-solo-vegetal', [w * 0.96, 0.28, d * 0.90], [0, 0.87, 0], 'vegetacao');
  c.caixa(c.raiz, 'margem-borda-de-grama', [w * 0.96, 0.08, d * 0.90], [0, 1.05, 0], 'vegetacaoClara');
  c.caixa(c.raiz, 'margem-canal-de-agua', [w * 0.44, 0.13, d * 0.88], [w * 0.29, 0.98, 0], 'aguaTranslucida');
  c.caixa(c.raiz, 'margem-berma-de-pedras', [w * 0.20, 0.30, d * 0.80], [-w * 0.17, 1.04, 0], 'areia');
  for (let i = 0; i < 11; i++) {
    const x = w * 0.10 + i * w * 0.052;
    const z = -d * 0.37 + (i % 3) * d * 0.34;
    const rock = c.esfera(c.raiz, 'margem-seixo-de-leito', 0.14 + (i % 4) * 0.025, [x, 1.02, z], i % 2 ? 'metalClaro' : 'escuro', [1.45, 0.65, 0.82], 1);
    rock.rotation.set(i * 0.17, i * 0.41, i * 0.23);
  }
  const capins = [];
  for (let i = 0; i < 8; i++) {
    const x = -w * 0.45 + i * w * 0.12;
    const z = -d * 0.32 + (i % 2) * d * 0.52;
    for (let folha = 0; folha < 3; folha++) {
      const blade = c.cone(c.raiz, 'margem-capim-nativo', 0.075, 0.76 + (folha % 2) * 0.18, [x + (folha - 1) * 0.10, 1.43, z], folha % 2 ? 'vegetacao' : 'vegetacaoClara', 7, [0, 0, (folha - 1) * 0.18]);
      capins.push({ blade, base: blade.rotation.z, phase: i + folha * 0.7 });
    }
  }
  const raizes = c.grupo(c.raiz, 'margem-raizes-expostas');
  for (let i = 0; i < 4; i++) c.tuboCurvo(raizes, 'raiz-ancorada-na-margem', [[-w * 0.34 + i * 0.19, 1.20, d * 0.41], [-w * 0.28 + i * 0.21, 0.91, d * 0.43], [-w * 0.20 + i * 0.24, 0.64, d * 0.44]], 0.035, 'metal', 18, 6);
  c.alternar('mostrarRaizes', raizes, true);
  c.animarCom((t) => capins.forEach(({ blade, base, phase }) => { blade.rotation.z = base + 0.025 * Math.sin(t * 1.25 + phase); }));
  c.animarCom((t) => c.raiz.children.find((o) => o.name === 'margem-canal-de-agua')?.material && (c.raiz.children.find((o) => o.name === 'margem-canal-de-agua').material.opacity = 0.78 + 0.05 * Math.sin(t * 1.4)));
  return c.finalizar();
}

function construirCisterna(c) {
  const [w, h, d] = c.ficha.dimensoes;
  const raio = Math.min(w, d) * 0.38;
  c.cilindro(c.raiz, 'cisterna-corpo-cilindrico', raio, raio * 1.04, h * 0.78, [0, h * 0.39 + 0.10, 0], 'primario', 24);
  for (let i = 0; i < 6; i++) c.toro(c.raiz, 'cisterna-anel-de-reforco', raio * (1.015 - i * 0.008), 0.038, [0, 0.23 + i * h * 0.122, 0], i % 2 ? 'secundario' : 'metalClaro', [Math.PI / 2, 0, 0], 28);
  c.cilindro(c.raiz, 'cisterna-base-de-apoio', raio * 1.16, raio * 1.18, 0.18, [0, 0.09, 0], 'concreto', 24);
  c.cilindro(c.raiz, 'cisterna-tampa-superior', raio * 1.05, raio * 0.96, 0.18, [0, h * 0.82 + 0.12, 0], 'secundario', 22);
  c.cilindro(c.raiz, 'cisterna-respiro', 0.075, 0.075, 0.44, [raio * 0.46, h * 0.91, 0], 'metalClaro', 12);
  c.tuboCurvo(c.raiz, 'cisterna-entrada-de-telhado', [[-w * 0.72, h + 0.72, 0], [-w * 0.44, h + 0.72, 0], [-w * 0.32, h * 0.84, 0], [-raio * 0.77, h * 0.84, 0]], 0.095, 'metalClaro', 24, 8);
  c.caixaArredondada(c.raiz, 'cisterna-filtro-de-folhas', [0.38, 0.44, 0.32], [-raio * 0.82, h * 0.84, 0], 'escuro', [0, 0, 0], { bevelRadius: 0.055 });
  c.caixa(c.raiz, 'cisterna-janela-de-filtro', [0.24, 0.20, 0.08], [-raio * 0.82, h * 0.85, 0.19], 'agua');
  const agua = c.grupo(c.raiz, 'cisterna-nivel-de-agua-visivel');
  c.cilindro(agua, 'cisterna-agua-armazenada', raio * 0.86, raio * 0.86, h * 0.39, [0, h * 0.26, 0], 'aguaTranslucida', 24);
  c.alternar('mostrarAgua', agua, true);
  c.cilindro(c.raiz, 'cisterna-torneira-de-reuso', 0.065, 0.065, 0.40, [raio * 0.92, 0.72, 0], 'metalClaro', 10, false, [0, 0, Math.PI / 2]);
  c.cilindro(c.raiz, 'cisterna-bico-da-torneira', 0.045, 0.045, 0.21, [raio * 1.17, 0.59, 0], 'metal', 10);
  c.toro(c.raiz, 'cisterna-volante-da-torneira', 0.12, 0.025, [raio * 0.85, 0.92, 0], 'destaque', [0, Math.PI / 2, 0], 18);
  c.tubo(c.raiz, 'cisterna-extravasor', [raio * 0.94, h * 0.71, 0], [raio * 1.30, h * 0.71, 0], 0.07, 'metalClaro', 12);
  c.tubo(c.raiz, 'cisterna-extravasor-descida', [raio * 1.30, h * 0.71, 0], [raio * 1.30, 0.37, 0], 0.07, 'metalClaro', 12);
  const nivel = c.caixa(c.raiz, 'cisterna-indicador-de-nivel', [0.08, 0.96, 0.08], [raio * 1.04, 1.13, raio * 0.45], 'agua');
  for (let i = 0; i < 5; i++) c.caixa(c.raiz, 'cisterna-marca-de-nivel', [0.18, 0.035, 0.04], [raio * 1.08, 0.73 + i * 0.20, raio * 0.46], 'claro');
  c.animarCom((t) => { nivel.scale.y = 0.80 + 0.10 * (0.5 + 0.5 * Math.sin(t * 0.65)); });
  return c.finalizar();
}

export const CONSTRUTORES_ECOLOGIA = Object.freeze({
  jardim: construirJardim,
  bacia: construirBacia,
  telhado: construirTelhadoVerde,
  margem: construirMargem,
  cisterna: construirCisterna,
});
