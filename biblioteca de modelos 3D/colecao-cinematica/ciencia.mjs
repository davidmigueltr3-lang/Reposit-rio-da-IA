function construirColuna(c) {
  const [w, h, d] = c.ficha.dimensoes;
  const raio = Math.min(w, d) * 0.42;
  c.cilindro(c.raiz, 'coluna-de-infiltracao-base', raio * 1.35, raio * 1.45, 0.22, [0, 0.11, 0], 'concreto', 18);
  c.cilindro(c.raiz, 'coluna-de-infiltracao-corpo-transparente', raio, raio, h * 0.78, [0, h * 0.41, 0], 'vidro', 24, true);
  c.toro(c.raiz, 'coluna-de-infiltracao-borda-superior', raio, 0.045, [0, h * 0.81, 0], 'metalClaro', [Math.PI / 2, 0, 0], 28);
  const meios = c.grupo(c.raiz, 'coluna-de-infiltracao-meios-filtrantes');
  const camadas = [
    { nome: 'seixo', y: 0.36, altura: 0.54, material: 'metalClaro' },
    { nome: 'areia-grossa', y: 0.91, altura: 0.48, material: 'areia' },
    { nome: 'areia-fina', y: 1.39, altura: 0.40, material: 'claro' },
    { nome: 'solo', y: 1.80, altura: 0.48, material: 'solo' },
  ];
  for (const camada of camadas) {
    c.cilindro(meios, `coluna-camada-${camada.nome}`, raio * 0.84, raio * 0.84, camada.altura, [0, camada.y, 0], camada.material, 20, false);
    for (let i = 0; i < 7; i++) {
      const a = i * Math.PI * 2 / 7;
      c.esfera(meios, `coluna-grao-${camada.nome}`, 0.055 + (i % 3) * 0.014, [Math.cos(a) * raio * 0.44, camada.y + (i % 2) * camada.altura * 0.45, Math.sin(a) * raio * 0.44], i % 2 ? 'metal' : 'destaque', [1, 0.9, 1], 0);
    }
  }
  c.alternar('mostrarCamadas', meios, true);
  const agua = c.grupo(c.raiz, 'coluna-nivel-de-agua');
  c.cilindro(agua, 'coluna-lamina-de-agua', raio * 0.86, raio * 0.86, 0.32, [0, 0.23, 0], 'aguaTranslucida', 24);
  c.toro(agua, 'coluna-superficie-de-agua', raio * 0.82, 0.018, [0, 0.40, 0], 'emissivoAgua', [Math.PI / 2, 0, 0], 28);
  c.alternar('mostrarAgua', agua, true);
  c.tubo(c.raiz, 'coluna-torneira-de-amostragem', [raio * 0.88, 0.50, 0], [raio * 1.40, 0.50, 0], 0.055, 'metalClaro', 10);
  c.cilindro(c.raiz, 'coluna-valvula-de-amostragem', 0.10, 0.10, 0.07, [raio * 1.15, 0.61, 0], 'destaque', 12);
  c.tubo(c.raiz, 'coluna-bocal-de-saida', [raio * 1.35, 0.50, 0], [raio * 1.35, 0.34, 0], 0.040, 'metalClaro', 8);
  c.tubo(c.raiz, 'coluna-regua-graduada', [raio * 1.12, 0.72, raio * 0.58], [raio * 1.12, h * 0.75, raio * 0.58], 0.024, 'metalClaro', 8);
  for (let i = 0; i < 9; i++) c.caixa(c.raiz, 'coluna-marca-graduada', [i % 2 ? 0.12 : 0.20, 0.025, 0.045], [raio * 1.12 - 0.055, 0.78 + i * 0.28, raio * 0.58], i % 2 ? 'claro' : 'destaque');
  const gotas = [];
  for (let i = 0; i < 5; i++) gotas.push(c.esfera(c.raiz, 'coluna-gota-percolante', 0.045, [-0.20 + i * 0.10, 2.52 - i * 0.42, 0.02], 'emissivoAgua', [0.85, 1.3, 0.85], 1));
  c.animarCom((t) => gotas.forEach((gota, i) => { gota.position.y = 0.56 + ((t * 0.34 + i * 0.20) % 1) * 2.1; }));
  return c.finalizar();
}

function construirFiltro(c) {
  const [w, h, d] = c.ficha.dimensoes;
  c.caixaArredondada(c.raiz, 'filtro-base-apoio', [w + 0.30, 0.18, d + 0.28], [0, 0.09, 0], 'concreto', [0, 0, 0], { bevelRadius: 0.045 });
  c.caixaArredondada(c.raiz, 'filtro-cuba-em-corte', [w, h * 0.75, d], [0, h * 0.40, 0], 'concreto', [0, 0, 0], { bevelRadius: 0.10 });
  c.caixa(c.raiz, 'filtro-janela-frontal', [w * 0.84, h * 0.48, 0.05], [0, h * 0.39, d / 2 + 0.035], 'vidro');
  c.caixa(c.raiz, 'filtro-borda-superior', [w + 0.18, 0.20, d + 0.18], [0, h * 0.79, 0], 'metalClaro');
  const meios = c.grupo(c.raiz, 'filtro-meios-filtrantes-seccionados');
  const camadas = [
    { nome: 'carvao-ativado', altura: 0.54, material: 'escuro' },
    { nome: 'areia-fina', altura: 0.62, material: 'areia' },
    { nome: 'cascalho', altura: 0.48, material: 'metalClaro' },
  ];
  let y = 0.38;
  for (const camada of camadas) {
    c.caixa(meios, `filtro-camada-${camada.nome}`, [w * 0.78, camada.altura, d * 0.66], [0, y + camada.altura / 2, 0.02], camada.material);
    for (let i = 0; i < 6; i++) c.esfera(meios, `filtro-grao-${camada.nome}`, 0.07 + (i % 2) * 0.02, [-w * 0.33 + i * w * 0.132, y + 0.08 + (i % 3) * camada.altura * 0.28, d * 0.37], i % 2 ? 'claro' : 'destaque', [1.3, 0.8, 0.8], 0);
    y += camada.altura;
  }
  c.alternar('mostrarCamadas', meios, true);
  c.cilindro(c.raiz, 'filtro-distribuidor-superior', 0.15, 0.15, w * 0.82, [0, h * 0.76, 0], 'metalClaro', 14, false, [0, 0, Math.PI / 2]);
  for (let i = 0; i < 6; i++) c.tubo(c.raiz, 'filtro-bocal-de-distribuicao', [-w * 0.32 + i * w * 0.128, h * 0.73, 0.04], [-w * 0.32 + i * w * 0.128, h * 0.67, 0.04], 0.026, 'metal', 8);
  c.tuboCurvo(c.raiz, 'filtro-tubo-de-entrada', [[-w * 0.53, h * 0.72, -0.20], [-w * 0.38, h * 0.72, -0.20], [-w * 0.28, h * 0.78, 0]], 0.075, 'metalClaro', 20, 8);
  c.tuboCurvo(c.raiz, 'filtro-tubo-de-saida', [[w * 0.34, 0.54, 0.08], [w * 0.50, 0.54, 0.08], [w * 0.50, 0.29, 0.08]], 0.075, 'agua', 18, 8);
  c.cilindro(c.raiz, 'filtro-registro-inferior', 0.11, 0.11, 0.08, [w * 0.50, 0.43, 0.08], 'destaque', 12);
  c.caixa(c.raiz, 'filtro-colar-de-inspecao', [0.70, 0.12, 0.14], [-w * 0.32, h * 0.82, d * 0.40], 'metal');
  return c.finalizar();
}

function construirKitAmostra(c) {
  const [w, h, d] = c.ficha.dimensoes;
  c.caixaArredondada(c.raiz, 'kit-amostragem-maleta', [w, h * 0.86, d], [0, h * 0.45, 0], 'secundario', [0, 0, 0], { bevelRadius: 0.10 });
  c.caixaArredondada(c.raiz, 'kit-amostragem-tampa-aberta', [w * 0.98, 0.13, d * 0.92], [0, h * 0.91, -d * 0.05], 'primario', [-0.13, 0, 0], { bevelRadius: 0.035 });
  c.caixa(c.raiz, 'kit-amostragem-revestimento-protetor', [w * 0.88, 0.09, d * 0.82], [0, 0.40, 0], 'escuro');
  const frascos = [];
  const cores = ['aguaTranslucida', 'destaque', 'claro', 'vegetacao'];
  for (let i = 0; i < 5; i++) {
    const x = -w * 0.37 + i * w * 0.185;
    const y = 0.82 + (i % 2) * 0.08;
    const frasco = c.grupo(c.raiz, 'frasco-de-amostra-com-tampa', [x, y, 0]);
    c.cilindro(frasco, 'frasco-corpo-transparente', 0.14, 0.12, 0.68 + (i % 2) * 0.12, [0, 0.34, 0], 'vidro', 16, false);
    c.cilindro(frasco, 'frasco-tampa-rosqueada', 0.145, 0.145, 0.13, [0, 0.75 + (i % 2) * 0.06, 0], i % 2 ? 'destaque' : 'claro', 14);
    c.cilindro(frasco, 'frasco-volume-coletado', 0.10, 0.10, 0.28, [0, 0.20, 0.015], cores[i % cores.length], 14);
    c.caixa(frasco, 'frasco-etiqueta', [0.18, 0.16, 0.02], [0, 0.41, 0.13], 'claro');
    c.caixa(frasco, 'frasco-linha-de-identificacao', [0.12, 0.018, 0.015], [0, 0.42, 0.15], 'escuro');
    frascos.push(frasco);
  }
  c.caixa(c.raiz, 'kit-amostragem-tubo-graduado', [0.85, 0.12, 0.14], [-w * 0.28, 1.01, d * 0.27], 'metalClaro');
  for (let i = 0; i < 5; i++) c.caixa(c.raiz, 'kit-amostragem-graduacao', [0.026, 0.035, 0.02], [-w * 0.57 + i * 0.13, 1.03, d * 0.35], 'escuro');
  c.cilindro(c.raiz, 'kit-amostragem-pipeta', 0.035, 0.025, 0.82, [w * 0.25, 0.84, d * 0.26], 'metalClaro', 10, false, [0, 0, -0.14]);
  c.esfera(c.raiz, 'kit-amostragem-bulbo-pipeta', 0.11, [w * 0.25, 1.29, d * 0.26], 'alerta', [0.9, 1.25, 0.9], 1);
  c.caixa(c.raiz, 'kit-amostragem-fecho-central', [0.34, 0.09, 0.12], [0, h * 0.97, d * 0.52], 'metalClaro');
  c.tubo(c.raiz, 'kit-amostragem-alca', [-0.28, h * 0.97, 0], [0.28, h * 0.97, 0], 0.035, 'metalClaro', 8);
  c.animarCom((t) => frascos.forEach((frasco, i) => { frasco.rotation.z = 0.006 * Math.sin(t * 1.6 + i); }));
  return c.finalizar();
}

function construirMicroscopio(c) {
  const [w, h, d] = c.ficha.dimensoes;
  c.caixaArredondada(c.raiz, 'microscopio-pedestal', [w * 0.88, 0.20, d * 0.80], [0, 0.10, 0], 'escuro', [0, 0, 0], { bevelRadius: 0.045 });
  c.caixaArredondada(c.raiz, 'microscopio-base-ergonomica', [w * 0.72, 0.18, d * 0.68], [0, 0.28, 0], 'metal', [0, 0, 0], { bevelRadius: 0.055 });
  c.tuboCurvo(c.raiz, 'microscopio-braco-curvo', [[-0.48, 0.35, 0], [-0.65, 1.15, 0], [-0.45, 2.18, 0], [0.20, 2.68, 0], [0.54, 2.34, 0]], 0.17, 'primario', 34, 12);
  c.cilindro(c.raiz, 'microscopio-cabeçote', 0.24, 0.24, 0.38, [0.60, 2.38, 0], 'metal', 18, false, [0, 0, -0.32]);
  for (const z of [-0.12, 0.12]) {
    c.cilindro(c.raiz, 'microscopio-ocular', 0.13, 0.13, 0.46, [0.75, 2.56, z], 'escuro', 14, false, [0, 0, -0.54]);
    c.toro(c.raiz, 'microscopio-anel-do-ocular', 0.13, 0.028, [0.87, 2.66, z], 'metalClaro', [0, Math.PI / 2, 0], 16);
  }
  const revolver = c.grupo(c.raiz, 'microscopio-revolver-de-objetivas', [0.46, 2.12, 0]);
  c.cilindro(revolver, 'microscopio-torreta', 0.28, 0.31, 0.19, [0, 0, 0], 'metalClaro', 16);
  for (let i = 0; i < 3; i++) {
    const a = Math.PI * 0.18 + i * 0.62;
    const x = Math.cos(a) * 0.31;
    const y = -Math.sin(a) * 0.31;
    c.cilindro(revolver, 'microscopio-objetiva', 0.075, 0.10, 0.37, [x, y - 0.20, 0], i === 1 ? 'destaque' : 'metal', 12);
    c.toro(revolver, 'microscopio-aro-da-objetiva', 0.081, 0.018, [x, y - 0.39, 0], 'metalClaro', [Math.PI / 2, 0, 0], 14);
  }
  c.caixa(c.raiz, 'microscopio-platina', [1.02, 0.14, 0.88], [0.08, 1.44, 0], 'metalClaro');
  c.caixa(c.raiz, 'microscopio-lamina', [0.50, 0.035, 0.40], [0.08, 1.53, 0.08], 'vidro');
  for (const lado of [-1, 1]) c.caixa(c.raiz, 'microscopio-presilha-da-lamina', [0.28, 0.055, 0.08], [0.08 + lado * 0.29, 1.57, 0.13], 'metal');
  c.cilindro(c.raiz, 'microscopio-foco-macro', 0.20, 0.20, 0.13, [-0.43, 1.40, 0], 'destaque', 18, false, [Math.PI / 2, 0, 0]);
  c.cilindro(c.raiz, 'microscopio-foco-micro', 0.13, 0.13, 0.14, [-0.43, 1.40, 0.12], 'metalClaro', 16, false, [Math.PI / 2, 0, 0]);
  c.cilindro(c.raiz, 'microscopio-iluminador', 0.22, 0.27, 0.15, [0.08, 0.77, 0], 'luz', 16);
  c.tuboCurvo(c.raiz, 'microscopio-cabo-de-luz', [[0.30, 0.72, 0.05], [0.64, 0.62, 0.05], [0.72, 0.44, 0.05]], 0.025, 'escuro', 18, 6);
  const luz = c.materiais.luz;
  c.animarCom((t) => { luz.emissiveIntensity = 0.22 + 0.08 * (0.5 + 0.5 * Math.sin(t * 2)); });
  return c.finalizar();
}

function construirSonda(c) {
  const [w, h, d] = c.ficha.dimensoes;
  const corpo = c.grupo(c.raiz, 'sonda-ph-corpo-portatil');
  corpo.rotation.z = 0.07;
  c.caixaArredondada(corpo, 'sonda-corpo-principal', [w * 0.74, h * 0.60, d * 0.62], [0, h * 0.59, 0], 'secundario', [0, 0, 0], { bevelRadius: 0.075 });
  c.caixaArredondada(corpo, 'sonda-borda-de-protecao', [w * 0.82, h * 0.62, d * 0.70], [0, h * 0.59, 0], 'escuro', [0, 0, 0], { bevelRadius: 0.08 });
  c.caixa(corpo, 'sonda-tela-digital', [w * 0.57, 0.55, 0.045], [0, h * 0.72, d * 0.37], 'agua');
  c.caixa(corpo, 'sonda-leitura-principal', [w * 0.36, 0.13, 0.025], [0, h * 0.76, d * 0.40], 'claro');
  for (let i = 0; i < 3; i++) c.caixa(corpo, 'sonda-leitura-secundaria', [w * 0.19, 0.024, 0.02], [0, h * 0.68 - i * 0.075, d * 0.40], i === 0 ? 'destaque' : 'claro');
  for (let i = 0; i < 3; i++) {
    c.esfera(corpo, 'sonda-botao', 0.075, [-0.24 + i * 0.24, h * 0.43, d * 0.37], i === 1 ? 'destaque' : 'metalClaro', [1.2, 0.55, 0.5], 1);
    c.caixa(corpo, 'sonda-marca-tatil-do-botao', [0.055, 0.025, 0.02], [-0.24 + i * 0.24, h * 0.43, d * 0.42], 'escuro');
  }
  c.caixa(corpo, 'sonda-capa-inferior-de-bateria', [w * 0.52, 0.24, 0.035], [0, h * 0.30, d * 0.34], 'metal');
  const cabo = c.grupo(c.raiz, 'sonda-eletrodo-remoto');
  c.tuboCurvo(cabo, 'sonda-cabo-flexivel', [[0, h * 0.34, d * 0.30], [0.28, h * 0.18, 0.30], [0.12, 0.14, 0.36], [-0.20, 0.14, 0.40], [-0.40, 0.25, 0.42]], 0.030, 'escuro', 32, 7);
  c.cilindro(cabo, 'sonda-conector-eletrodo', 0.085, 0.09, 0.26, [-0.40, 0.34, 0.42], 'metalClaro', 12);
  c.cilindro(cabo, 'sonda-corpo-do-eletrodo', 0.07, 0.095, 0.64, [-0.40, 0.76, 0.42], 'claro', 14);
  c.cilindro(cabo, 'sonda-ponta-de-sensoriamento', 0.052, 0.052, 0.17, [-0.40, 0.36, 0.42], 'agua', 12);
  c.toro(cabo, 'sonda-protetor-do-eletrodo', 0.09, 0.022, [-0.40, 0.42, 0.42], 'metalClaro', [Math.PI / 2, 0, 0], 16);
  c.animarCom((t) => { corpo.rotation.z = 0.07 + 0.01 * Math.sin(t * 0.55); });
  return c.finalizar();
}

export const CONSTRUTORES_CIENCIA = Object.freeze({
  coluna: construirColuna,
  filtro: construirFiltro,
  amostras: construirKitAmostra,
  microscopio: construirMicroscopio,
  sonda: construirSonda,
});
