const parafuso = (c, pai, nome, x, y, z, raio = 0.045) => c.esfera(pai, nome, raio, [x, y, z], 'metalClaro', [1, 1, 0.72], 1);

function construirCaixaInspecao(c) {
  const [w, h, d] = c.ficha.dimensoes;
  c.caixa(c.raiz, 'caixa-inspecao-laje-de-fundo', [w, 0.20, d], [0, 0.10, 0], 'concreto');
  c.caixa(c.raiz, 'caixa-inspecao-parede-traseira', [w, h, 0.18], [0, h / 2 + 0.18, -d / 2 + 0.09], 'concreto');
  for (const x of [-w / 2 + 0.09, w / 2 - 0.09]) {
    c.caixa(c.raiz, 'caixa-inspecao-parede-lateral', [0.18, h, d], [x, h / 2 + 0.18, 0], 'concreto');
    c.caixa(c.raiz, 'caixa-inspecao-arremate-da-borda', [0.22, 0.12, d + 0.10], [x, h + 0.24, 0], 'claro');
  }
  c.caixa(c.raiz, 'caixa-inspecao-cinta-frontal', [w - 0.12, 0.18, 0.16], [0, h + 0.13, d / 2 - 0.08], 'concreto');
  c.caixa(c.raiz, 'caixa-inspecao-tampa-removivel', [w * 0.42, 0.13, d * 0.40], [-w * 0.27, h + 0.30, -d * 0.27], 'metal');
  c.caixa(c.raiz, 'caixa-inspecao-aba-de-levantamento', [0.22, 0.065, 0.15], [-w * 0.27, h + 0.40, -d * 0.27], 'metalClaro');
  const agua = c.grupo(c.raiz, 'caixa-inspecao-nivel-dagua');
  c.caixa(agua, 'caixa-inspecao-lamina-de-agua', [w - 0.50, 0.10, d - 0.52], [0, 0.70, 0], 'aguaTranslucida');
  c.alternar('mostrarAgua', agua, true);
  const entrada = c.grupo(c.raiz, 'caixa-inspecao-conexoes');
  for (const lado of [-1, 1]) {
    c.cilindro(entrada, 'caixa-inspecao-tubo-lateral', 0.25, 0.25, 0.80, [lado * (w / 2 + 0.29), 0.80, 0], 'metal', 18, false, [0, 0, Math.PI / 2]);
    c.toro(entrada, 'caixa-inspecao-flange-lateral', 0.31, 0.035, [lado * (w / 2 + 0.12), 0.80, 0], 'metalClaro', [0, Math.PI / 2, 0], 20);
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3;
      parafuso(c, entrada, 'caixa-inspecao-parafuso-de-flange', lado * (w / 2 + 0.12), 0.80 + Math.sin(a) * 0.26, Math.cos(a) * 0.26, 0.028);
    }
    c.tubo(entrada, 'caixa-inspecao-tubo-de-queda', [lado * 0.28, h + 0.72, -d * 0.17], [lado * 0.28, 1.18, -d * 0.17], 0.075, 'metalClaro', 10);
  }
  const escada = c.grupo(c.raiz, 'caixa-inspecao-escada-interna');
  for (let i = 0; i < 7; i++) c.tubo(escada, 'degrau-de-inspecao', [-w * 0.31, 0.44 + i * 0.29, d / 2 - 0.24], [-w * 0.03, 0.44 + i * 0.29, d / 2 - 0.24], 0.025, 'metalClaro', 8);
  for (const x of [-w * 0.31, -w * 0.03]) c.tubo(escada, 'montante-da-escada', [x, 0.31, d / 2 - 0.24], [x, h + 0.22, d / 2 - 0.24], 0.036, 'metal', 8);
  c.alternar('mostrarCorte', escada, true);
  c.toro(c.raiz, 'onda-na-caixa', 0.42, 0.018, [0.38, 0.78, -0.18], 'emissivoAgua', [-Math.PI / 2, 0, 0], 24);
  return c.finalizar();
}

function construirValvula(c) {
  const [w, h, d] = c.ficha.dimensoes;
  const eixo = 0.62;
  for (const lado of [-1, 1]) {
    c.cilindro(c.raiz, 'valvula-tubo-de-rede', 0.42, 0.42, 1.03, [lado * (w * 0.34), eixo, 0], 'metal', 22, false, [0, 0, Math.PI / 2]);
    c.cilindro(c.raiz, 'valvula-corpo-do-carretel', 0.54, 0.54, 0.19, [lado * (w * 0.18), eixo, 0], 'secundario', 24, false, [0, 0, Math.PI / 2]);
    c.toro(c.raiz, 'valvula-junta-de-borracha', 0.45, 0.028, [lado * (w * 0.18 + 0.11), eixo, 0], 'escuro', [0, Math.PI / 2, 0], 28);
    c.cilindro(c.raiz, 'valvula-flange', 0.58, 0.58, 0.12, [lado * (w * 0.18 + 0.18), eixo, 0], 'metalClaro', 28, false, [0, 0, Math.PI / 2]);
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      parafuso(c, c.raiz, 'valvula-parafuso-flange', lado * (w * 0.18 + 0.18), eixo + Math.sin(a) * 0.49, Math.cos(a) * 0.49, 0.038);
    }
  }
  c.cilindro(c.raiz, 'valvula-camara-principal', 0.72, 0.72, 0.66, [0, eixo, 0], 'primario', 24, false, [0, 0, Math.PI / 2]);
  c.cilindro(c.raiz, 'valvula-coluna-da-haste', 0.18, 0.20, 0.50, [0, eixo + 0.53, 0], 'metalClaro', 16);
  c.cilindro(c.raiz, 'valvula-haste-roscada', 0.075, 0.075, 0.62, [0, eixo + 0.98, 0], 'metal', 12);
  c.cilindro(c.raiz, 'valvula-volante-eixo', 0.055, 0.055, 0.20, [0, eixo + 1.30, 0], 'metalClaro', 10);
  c.toro(c.raiz, 'volante-manual', 0.36, 0.042, [0, eixo + 1.34, 0], 'alerta', [Math.PI / 2, 0, 0], 24);
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2;
    c.tubo(c.raiz, 'raio-do-volante', [0, eixo + 1.34, 0], [Math.cos(a) * 0.34, eixo + 1.34 + Math.sin(a) * 0.34, 0], 0.025, 'metalClaro', 8);
  }
  c.cilindro(c.raiz, 'indicador-de-posicao-da-valvula', 0.13, 0.13, 0.09, [0.23, eixo + 0.99, 0], 'destaque', 12);
  const fluxo = c.grupo(c.raiz, 'indicadores-visuais-de-fluxo');
  for (let i = 0; i < 3; i++) {
    const x = -0.60 + i * 0.55;
    c.tubo(fluxo, 'seta-de-fluxo', [x, eixo, 0.10], [x + 0.28, eixo, 0.10], 0.022, 'emissivoAgua', 8);
    c.cone(fluxo, 'ponta-da-seta', 0.085, 0.17, [x + 0.30, eixo, 0.10], 'emissivoAgua', 5, [0, 0, -Math.PI / 2]);
  }
  c.alternar('mostrarFluxo', fluxo, true);
  c.animarCom((t) => { fluxo.children.forEach((obj, i) => { if (obj.isMesh && obj.material === c.materiais.emissivoAgua) obj.scale.y = 0.95 + 0.05 * Math.sin(t * 2 + i); }); });
  return c.finalizar();
}

function construirBomba(c) {
  const [w, h, d] = c.ficha.dimensoes;
  c.cilindro(c.raiz, 'bomba-base-de-aspiracao', 0.62, 0.72, 0.30, [0, 0.22, 0], 'escuro', 20);
  c.cilindro(c.raiz, 'bomba-corpo-inferior', 0.47, 0.58, 0.42, [0, 0.58, 0], 'secundario', 20);
  const motor = c.grupo(c.raiz, 'bomba-conjunto-motor');
  c.cilindro(motor, 'bomba-carcaca-eletrica', 0.43, 0.43, 1.12, [0, 1.23, 0], 'primario', 20);
  c.cilindro(motor, 'bomba-tampa-superior', 0.35, 0.39, 0.17, [0, 1.85, 0], 'metalClaro', 18);
  c.cilindro(motor, 'bomba-base-de-montagem', 0.53, 0.58, 0.19, [0, 0.71, 0], 'metal', 18);
  for (let i = 0; i < 7; i++) c.caixa(motor, 'bomba-aleta-radial-de-refrigeracao', [0.12, 0.79, 0.10], [Math.cos(i * Math.PI * 2 / 7) * 0.43, 1.24, Math.sin(i * Math.PI * 2 / 7) * 0.43], 'metalClaro', [0, -i * Math.PI * 2 / 7, 0]);
  c.caixa(motor, 'bomba-alca-superior', [0.42, 0.06, 0.08], [0, 2.01, 0], 'metalClaro');
  c.tubo(motor, 'bomba-haste-da-alca', [-0.20, 1.90, 0], [-0.20, 2.02, 0], 0.035, 'metalClaro', 8);
  c.tubo(motor, 'bomba-haste-da-alca', [0.20, 1.90, 0], [0.20, 2.02, 0], 0.035, 'metalClaro', 8);
  c.alternar('mostrarCorte', motor, true);
  // Camisa transparente e janela revelam o rotor de maneira intencional, sem simulação de desempenho.
  const corte = c.grupo(c.raiz, 'bomba-janela-de-corte');
  c.cilindro(corte, 'bomba-meia-carcaca-transparente', 0.445, 0.445, 0.84, [0.02, 1.22, 0.12], 'vidro', 20, true);
  c.cilindro(corte, 'bomba-rotor-impulsor', 0.20, 0.32, 0.16, [0.06, 0.74, 0.08], 'destaque', 16);
  for (let i = 0; i < 5; i++) {
    const a = i * Math.PI * 2 / 5;
    c.caixa(corte, 'bomba-palheta-do-rotor', [0.24, 0.08, 0.045], [Math.cos(a) * 0.13, 0.76, Math.sin(a) * 0.13 + 0.10], 'metalClaro', [0, -a, 0]);
  }
  c.alternar('mostrarJanela', corte, true);
  c.cilindro(c.raiz, 'bomba-saida-superior', 0.16, 0.20, 0.44, [0.49, 2.04, 0], 'metal', 16, false, [0, 0, Math.PI / 2]);
  c.toro(c.raiz, 'bomba-flange-de-saida', 0.22, 0.035, [0.66, 2.04, 0], 'metalClaro', [0, Math.PI / 2, 0], 20);
  const cabo = c.tuboCurvo(c.raiz, 'bomba-cabo-de-potencia', [[-0.18, 1.98, 0.02], [-0.43, 2.30, 0.01], [-0.36, 2.75, 0.12], [-0.20, h, 0.18]], 0.035, 'escuro', 28, 8);
  const vibracao = c.grupo(c.raiz, 'bomba-conjunto-vibratorio');
  // Um eixo/rotor ilustrativo gira devagar; pode ser pausado pelo consumidor.
  c.cilindro(vibracao, 'eixo-do-rotor', 0.045, 0.045, 0.40, [0, 0.72, 0.08], 'metalClaro', 10);
  c.animarCom((t) => { vibracao.rotation.y = t * 2.2; });
  return c.finalizar();
}

function construirReservatorio(c) {
  const [w, h, d] = c.ficha.dimensoes;
  c.caixa(c.raiz, 'reservatorio-laje-de-fundo', [w, 0.25, d], [0, 0.125, 0], 'concreto');
  c.caixa(c.raiz, 'reservatorio-parede-traseira', [w, h, 0.22], [0, h / 2 + 0.25, -d / 2 + 0.11], 'concreto');
  c.caixa(c.raiz, 'reservatorio-parede-lateral-esquerda', [0.22, h, d], [-w / 2 + 0.11, h / 2 + 0.25, 0], 'concreto');
  c.caixa(c.raiz, 'reservatorio-parede-lateral-direita', [0.22, h, d], [w / 2 - 0.11, h / 2 + 0.25, 0], 'concreto');
  c.caixaArredondada(c.raiz, 'reservatorio-mureta-frontal-baixa', [w - 0.22, 0.46, 0.20], [0, 0.48, d / 2 - 0.10], 'concreto', [0, 0, 0], { bevelRadius: 0.045 });
  c.caixa(c.raiz, 'reservatorio-faixa-de-nivel-visivel', [w - 0.52, 0.08, d - 0.52], [0, 1.10, 0], 'aguaTranslucida');
  c.caixa(c.raiz, 'reservatorio-agua-de-operacao', [w - 0.48, 0.12, d - 0.48], [0, 1.18, 0], 'aguaTranslucida');
  const escala = c.grupo(c.raiz, 'reservatorio-escala-de-nivel');
  c.tubo(escala, 'reservatorio-regua-vertical', [w * 0.39, 0.50, d / 2 + 0.06], [w * 0.39, h + 0.22, d / 2 + 0.06], 0.035, 'metalClaro', 10);
  for (let i = 0; i < 8; i++) c.caixa(escala, 'reservatorio-marca-de-regua', [i % 2 ? 0.16 : 0.24, 0.035, 0.025], [w * 0.39 - 0.06, 0.60 + i * 0.22, d / 2 + 0.08], i % 2 ? 'claro' : 'destaque');
  c.alternar('mostrarEscala', escala, true);
  const extravasor = c.grupo(c.raiz, 'reservatorio-vertedouro');
  c.caixa(extravasor, 'reservatorio-soleira-de-vertedouro', [1.18, 0.19, 0.38], [-w * 0.26, 1.58, d / 2 - 0.08], 'destaque');
  c.cilindro(extravasor, 'reservatorio-tubo-extravasor', 0.16, 0.16, 0.66, [-w * 0.26, 1.73, d / 2 + 0.26], 'metal', 14, false, [Math.PI / 2, 0, 0]);
  c.toro(extravasor, 'reservatorio-borda-de-saida', 0.18, 0.028, [-w * 0.26, 1.73, d / 2 + 0.56], 'metalClaro', [Math.PI / 2, 0, 0], 18);
  c.alternar('mostrarVertedouro', extravasor, true);
  // Linha de entrada, tela de folhas e saída baixa ajudam a ler a função de amortecimento.
  c.tuboCurvo(c.raiz, 'reservatorio-tubo-de-entrada', [[-w * 0.42, h + 0.66, -d * 0.30], [-w * 0.42, h + 0.35, -d * 0.30], [-w * 0.42, h + 0.15, 0], [-w * 0.42, h + 0.15, d * 0.33]], 0.09, 'metalClaro', 24, 8);
  c.caixa(c.raiz, 'reservatorio-grade-de-folhas', [0.42, 0.05, 0.42], [-w * 0.42, h + 0.09, d * 0.33], 'escuro');
  for (let i = 0; i < 4; i++) c.caixa(c.raiz, 'reservatorio-barra-da-grade', [0.045, 0.045, 0.38], [-w * 0.57 + i * 0.10, h + 0.13, d * 0.33], 'metalClaro');
  c.tuboCurvo(c.raiz, 'reservatorio-saida-controlada', [[w * 0.35, 0.64, d / 2 - 0.08], [w * 0.35, 0.52, d / 2 + 0.26], [w * 0.35, 0.52, d / 2 + 0.70], [w * 0.15, 0.52, d / 2 + 0.84]], 0.12, 'metal', 22, 8);
  const onda = c.toro(c.raiz, 'reservatorio-onda-superficial', 0.45, 0.018, [-0.82, 1.28, 0.12], 'emissivoAgua', [-Math.PI / 2, 0, 0], 28);
  c.animarCom((t) => { onda.scale.setScalar(0.94 + 0.05 * Math.sin(t * 1.35)); });
  return c.finalizar();
}

function construirMedidor(c) {
  const [w, h, d] = c.ficha.dimensoes;
  const y = 0.76;
  c.cilindro(c.raiz, 'medidor-tubo-horizontal', 0.37, 0.37, w - 0.48, [0, y, 0], 'metal', 20, false, [0, 0, Math.PI / 2]);
  for (const x of [-w * 0.36, w * 0.36]) {
    c.cilindro(c.raiz, 'medidor-flange-de-linha', 0.52, 0.52, 0.14, [x, y, 0], 'metalClaro', 26, false, [0, 0, Math.PI / 2]);
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      parafuso(c, c.raiz, 'medidor-parafuso-de-flange', x, y + Math.sin(a) * 0.44, Math.cos(a) * 0.44, 0.031);
    }
  }
  c.cilindro(c.raiz, 'medidor-corpo-central', 0.49, 0.49, 0.78, [0, y, 0], 'primario', 22, false, [0, 0, Math.PI / 2]);
  for (const lado of [-1, 1]) {
    const transdutor = c.grupo(c.raiz, 'medidor-transdutor-ultrassonico');
    const x = lado * 0.34;
    c.caixa(transdutor, 'medidor-bloco-de-acoplamento', [0.48, 0.24, 0.39], [x, 1.19, 0], 'secundario');
    c.cilindro(transdutor, 'medidor-pastilha-de-contato', 0.085, 0.085, 0.13, [x, 1.05, 0], 'metalClaro', 12);
    c.toro(transdutor, 'medidor-colar-de-fixacao', 0.50, 0.028, [0, y, lado * 0.32], 'metalClaro', [Math.PI / 2, 0, 0], 24);
    c.tuboCurvo(transdutor, 'medidor-cabo-de-sinal', [[x, 1.31, 0], [x + lado * 0.15, 1.53, 0.06], [0.28, 1.67, 0.10]], 0.022, 'escuro', 20, 6);
  }
  c.caixaArredondada(c.raiz, 'medidor-conversor-eletronico', [0.78, 0.62, 0.50], [0, 1.76, 0], 'escuro', [0, 0, 0], { bevelRadius: 0.075 });
  c.caixa(c.raiz, 'medidor-display', [0.48, 0.26, 0.04], [0, 1.82, 0.28], 'agua');
  for (let i = 0; i < 4; i++) c.caixa(c.raiz, 'medidor-barra-de-leitura', [0.28, 0.025, 0.025], [0, 1.86 - i * 0.06, 0.31], 'destaque');
  for (let i = 0; i < 3; i++) c.esfera(c.raiz, 'medidor-led-de-estado', 0.052, [-0.18 + i * 0.18, 1.48, 0.25], i === 0 ? 'vegetacao' : 'luz', [1, 1, 0.55], 1);
  c.caixa(c.raiz, 'medidor-suporte-de-pipe', [0.56, 0.32, 0.68], [0, 0.17, 0], 'concreto');
  const pulso = c.esfera(c.raiz, 'medidor-pulso-indicador', 0.07, [0.18, 1.48, 0.27], 'luz', [1, 1, 0.5], 1);
  c.animarCom((t) => { pulso.scale.setScalar(0.82 + 0.16 * (0.5 + 0.5 * Math.sin(t * 3.1))); });
  return c.finalizar();
}

export const CONSTRUTORES_HIDRAULICA = Object.freeze({
  caixa: construirCaixaInspecao,
  valvula: construirValvula,
  bomba: construirBomba,
  reservatorio: construirReservatorio,
  medidor: construirMedidor,
});
