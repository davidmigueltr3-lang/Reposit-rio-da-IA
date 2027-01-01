function construirSolar(c) {
  const [w, h, d] = c.ficha.dimensoes;
  c.caixaArredondada(c.raiz, 'solar-sapata-de-concreto', [w * 0.62, 0.20, d * 0.54], [0, 0.10, 0], 'concreto', [0, 0, 0], { bevelRadius: 0.05 });
  c.cilindro(c.raiz, 'solar-coluna-de-seguimento', 0.13, 0.22, 1.08, [0, 0.68, 0], 'metalClaro', 16);
  c.toro(c.raiz, 'solar-colar-de-rotacao', 0.25, 0.04, [0, 1.12, 0], 'metal', [Math.PI / 2, 0, 0], 22);
  const painel = c.grupo(c.raiz, 'solar-seguidor-biaxial');
  painel.position.set(0, 1.44, 0);
  c.caixaArredondada(painel, 'solar-moldura-do-modulo', [w * 0.94, 0.12, d * 0.72], [0, 0.34, 0], 'metalClaro', [0, 0, 0], { bevelRadius: 0.045 });
  c.caixaArredondada(painel, 'solar-placa-fotovoltaica', [w * 0.90, 0.06, d * 0.68], [0, 0.42, 0], 'escuro', [0, 0, 0], { bevelRadius: 0.025 });
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 6; col++) {
      const x = -w * 0.42 + col * w * 0.168;
      const z = -d * 0.28 + row * d * 0.184;
      c.caixa(painel, 'solar-celula-fotovoltaica', [w * 0.142, 0.022, d * 0.15], [x, 0.464, z], row % 2 ? 'primario' : 'agua');
      c.caixa(painel, 'solar-contato-da-celula', [0.022, 0.015, d * 0.14], [x + 0.02, 0.478, z], 'metalClaro');
    }
  }
  c.tubo(painel, 'solar-eixo-de-inclinacao', [-w * 0.52, 0.24, 0], [w * 0.52, 0.24, 0], 0.075, 'metal', 12);
  c.tubo(painel, 'solar-atuador-linear', [0, 0.20, -0.35], [0, 0.80, -0.35], 0.055, 'metalClaro', 10);
  c.cilindro(painel, 'solar-cilindro-do-atuador', 0.11, 0.11, 0.48, [0, 0.44, -0.35], 'secundario', 12);
  c.caixa(c.raiz, 'solar-caixa-de-controle', [0.58, 0.52, 0.42], [w * 0.38, 0.48, 0], 'secundario');
  c.caixa(c.raiz, 'solar-led-de-controle', [0.13, 0.09, 0.045], [w * 0.38, 0.52, 0.23], 'luz');
  c.animarCom((t) => {
    painel.rotation.z = 0.22 + 0.075 * Math.sin(t * 0.28);
    painel.rotation.y = 0.16 * Math.sin(t * 0.18);
  });
  return c.finalizar();
}

function construirEolica(c) {
  const [w, h, d] = c.ficha.dimensoes;
  c.caixa(c.raiz, 'eolica-bloco-de-fundacao', [w * 0.72, 0.30, d * 0.68], [0, 0.15, 0], 'concreto');
  c.cilindro(c.raiz, 'eolica-torre-inferior', 0.30, 0.44, 1.85, [0, 1.08, 0], 'claro', 18);
  c.cilindro(c.raiz, 'eolica-torre-media', 0.22, 0.30, 1.92, [0, 2.94, 0], 'claro', 18);
  c.cilindro(c.raiz, 'eolica-torre-superior', 0.15, 0.22, 1.80, [0, 4.80, 0], 'claro', 18);
  for (let y = 0.38; y < 5.8; y += 0.58) c.toro(c.raiz, 'eolica-junta-segmentada-da-torre', 0.31 - y * 0.026, 0.020, [0, y, 0], 'metalClaro', [Math.PI / 2, 0, 0], 20);
  c.caixa(c.raiz, 'eolica-porta-de-inspecao', [0.32, 0.68, 0.045], [0, 0.82, 0.32], 'secundario');
  c.caixa(c.raiz, 'eolica-escotilha-da-base', [0.22, 0.10, 0.04], [0, 0.55, 0.35], 'destaque');
  c.tubo(c.raiz, 'eolica-nacele-eixo-horizontal', [0, 5.52, 0], [0, 5.52, 0.54], 0.20, 'secundario', 16);
  c.caixaArredondada(c.raiz, 'eolica-nacele', [0.94, 0.55, 1.26], [0, 5.50, 0.42], 'claro', [0, 0, 0], { bevelRadius: 0.12 });
  c.cilindro(c.raiz, 'eolica-cubo-do-rotor', 0.32, 0.32, 0.42, [0, 5.52, 0.98], 'metalClaro', 18, false, [Math.PI / 2, 0, 0]);
  const rotor = c.grupo(c.raiz, 'eolica-rotor-trilobado');
  rotor.position.set(0, 5.52, 1.22);
  for (let i = 0; i < 3; i++) {
    const angulo = i * Math.PI * 2 / 3;
    const blade = c.grupo(rotor, 'eolica-pa-do-rotor', [0, 0, 0]);
    blade.rotation.z = angulo;
    c.cone(blade, 'eolica-pa-afunilada', 0.19, 2.07, [0, 1.12, 0], 'claro', 7, [0, 0, 0]);
    c.caixa(blade, 'eolica-faixa-de-seguranca-da-pa', [0.20, 0.12, 0.10], [0, 0.26, 0.08], 'destaque', [0, 0, 0]);
  }
  c.alternar('mostrarRotacao', rotor, true);
  c.caixa(c.raiz, 'eolica-plataforma-de-servico', [0.72, 0.10, 0.82], [0, 4.92, 0.12], 'metal');
  for (const x of [-0.30, 0.30]) c.tubo(c.raiz, 'eolica-guarda-corpo', [x, 4.96, -0.18], [x, 5.22, 0.45], 0.023, 'destaque', 8);
  c.caixa(c.raiz, 'eolica-caixa-de-controle-na-base', [0.42, 0.36, 0.36], [0.48, 0.48, 0.04], 'secundario');
  c.animarCom((t) => { rotor.rotation.z = t * 0.52; });
  return c.finalizar();
}

function construirRecarga(c) {
  const [w, h, d] = c.ficha.dimensoes;
  c.caixa(c.raiz, 'recarga-base-de-montagem', [w + 0.28, 0.18, d + 0.24], [0, 0.09, 0], 'concreto');
  c.caixaArredondada(c.raiz, 'recarga-coluna-gabinete', [w * 0.76, h - 0.48, d * 0.78], [0, (h - 0.48) / 2 + 0.18, 0], 'secundario', [0, 0, 0], { bevelRadius: 0.10 });
  c.caixaArredondada(c.raiz, 'recarga-painel-frontal', [w * 0.60, 1.05, 0.07], [0, h * 0.66, d * 0.42], 'escuro', [0, 0, 0], { bevelRadius: 0.025 });
  c.caixa(c.raiz, 'recarga-tela-de-interface', [w * 0.48, 0.56, 0.045], [0, h * 0.72, d * 0.48], 'agua');
  for (let i = 0; i < 3; i++) c.caixa(c.raiz, 'recarga-indicador-da-tela', [w * 0.34, 0.032, 0.025], [0, h * 0.75 - i * 0.10, d * 0.51], i ? 'claro' : 'destaque');
  for (let i = 0; i < 3; i++) c.esfera(c.raiz, 'recarga-led-de-status', 0.052, [-0.19 + i * 0.19, h * 0.48, d * 0.47], i === 1 ? 'vegetacao' : 'luz', [1, 1, 0.6], 1);
  const cable = c.grupo(c.raiz, 'recarga-cabo-flexivel');
  c.tuboCurvo(cable, 'recarga-cabo', [[w * 0.38, h * 0.74, 0], [w * 0.65, h * 0.68, 0.10], [w * 0.78, 1.62, 0.18], [w * 0.78, 0.90, 0.28], [w * 0.60, 0.64, 0.34]], 0.045, 'escuro', 34, 8);
  c.caixa(cable, 'recarga-plugue', [0.19, 0.38, 0.14], [w * 0.58, 0.48, 0.35], 'metalClaro', [0, 0, 0.10]);
  c.caixa(cable, 'recarga-cabo-plugue-de-borracha', [0.21, 0.11, 0.16], [w * 0.58, 0.66, 0.35], 'destaque');
  c.caixa(c.raiz, 'recarga-bandeja-inferior', [w * 0.40, 0.15, 0.12], [0, 0.35, d * 0.45], 'metal');
  for (let i = 0; i < 4; i++) c.cilindro(c.raiz, 'recarga-parafuso-de-fixacao', 0.035, 0.035, 0.04, [-w * 0.30 + i * w * 0.20, 0.21, d * 0.44], 'metalClaro', 8);
  const led = c.esfera(c.raiz, 'recarga-led-de-atividade', 0.065, [w * 0.30, h * 0.48, d * 0.47], 'luz', [1, 1, 0.6], 1);
  c.animarCom((t) => { led.material.emissiveIntensity = 0.16 + 0.20 * (0.5 + 0.5 * Math.sin(t * 2.4)); });
  return c.finalizar();
}

function construirBateria(c) {
  const [w, h, d] = c.ficha.dimensoes;
  c.caixa(c.raiz, 'bateria-base-estrutural', [w + 0.30, 0.18, d + 0.22], [0, 0.09, 0], 'concreto');
  c.caixaArredondada(c.raiz, 'bateria-gabinete-modular', [w, h - 0.36, d], [0, (h - 0.36) / 2 + 0.18, 0], 'secundario', [0, 0, 0], { bevelRadius: 0.12 });
  c.caixa(c.raiz, 'bateria-lintel-superior', [w + 0.12, 0.16, d + 0.12], [0, h - 0.13, 0], 'metalClaro');
  const gavetas = c.grupo(c.raiz, 'bateria-modulos-removiveis');
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 4; col++) {
      const x = -w * 0.36 + col * w * 0.24;
      const y = 0.58 + row * 0.54;
      c.caixaArredondada(gavetas, 'bateria-cassete-de-armazenamento', [w * 0.19, 0.42, d * 0.63], [x, y, 0.02], row === 1 ? 'primario' : 'escuro', [0, 0, 0], { bevelRadius: 0.055 });
      c.caixa(gavetas, 'bateria-frente-do-cassete', [w * 0.15, 0.28, 0.045], [x, y, d * 0.35], row === 2 ? 'destaque' : 'metal');
      c.caixa(gavetas, 'bateria-respiradouro', [w * 0.10, 0.035, 0.028], [x, y + 0.12, d * 0.39], 'metalClaro');
      c.esfera(gavetas, 'bateria-led-indicador', 0.032, [x, y - 0.08, d * 0.39], (row + col) % 4 ? 'vegetacao' : 'luz', [1, 1, 0.5], 1);
    }
  }
  c.alternar('mostrarModulos', gavetas, true);
  const ventilacao = c.grupo(c.raiz, 'bateria-ventilacao-e-distribuicao');
  for (const lado of [-1, 1]) {
    c.caixa(ventilacao, 'bateria-duto-lateral', [0.20, 1.76, 0.48], [lado * w * 0.47, 1.22, 0], 'metal');
    for (let i = 0; i < 8; i++) c.caixa(ventilacao, 'bateria-aleta-de-ventilacao', [0.045, 0.095, 0.42], [lado * w * 0.49, 0.48 + i * 0.20, 0], 'metalClaro');
  }
  c.caixa(ventilacao, 'bateria-barramento-positivo', [w * 0.74, 0.10, 0.09], [0, h - 0.40, -d * 0.33], 'alerta');
  c.caixa(ventilacao, 'bateria-barramento-negativo', [w * 0.74, 0.10, 0.09], [0, h - 0.40, -d * 0.20], 'metalClaro');
  c.alternar('mostrarVentilacao', ventilacao, true);
  return c.finalizar();
}

function construirTransformador(c) {
  const [w, h, d] = c.ficha.dimensoes;
  c.caixa(c.raiz, 'transformador-base-de-concreto', [w + 0.35, 0.22, d + 0.30], [0, 0.11, 0], 'concreto');
  c.caixaArredondada(c.raiz, 'transformador-tanque-principal', [w * 0.74, h * 0.60, d * 0.80], [-w * 0.08, h * 0.42, 0], 'primario', [0, 0, 0], { bevelRadius: 0.11 });
  c.caixaArredondada(c.raiz, 'transformador-tampa-superior', [w * 0.78, 0.17, d * 0.84], [-w * 0.08, h * 0.73, 0], 'secundario', [0, 0, 0], { bevelRadius: 0.045 });
  const radiadores = c.grupo(c.raiz, 'transformador-radiadores-de-dissipacao');
  for (const lado of [-1, 1]) {
    for (let i = 0; i < 7; i++) {
      const x = -w * 0.36 + i * w * 0.12;
      c.caixa(radiadores, 'transformador-aleta-de-radiador', [0.11, h * 0.48, d * 0.12], [x, h * 0.42, lado * d * 0.48], 'metalClaro');
    }
    c.cilindro(radiadores, 'transformador-coletor-de-oleo', 0.09, 0.09, w * 0.69, [0, h * 0.20, lado * d * 0.48], 'metal', 12, false, [0, 0, Math.PI / 2]);
  }
  c.alternar('mostrarRadiadores', radiadores, true);
  const corte = c.grupo(c.raiz, 'transformador-janela-de-corte');
  c.caixa(corte, 'transformador-janela-frontal', [w * 0.48, h * 0.40, 0.045], [w * 0.05, h * 0.42, d * 0.415], 'vidro');
  for (let i = 0; i < 4; i++) {
    const x = -w * 0.15 + i * 0.28;
    c.cilindro(corte, 'transformador-enrolamento-primario', 0.13, 0.17, h * 0.34, [x, h * 0.40, d * 0.48], 'destaque', 14);
    c.toro(corte, 'transformador-bobina-de-cobre', 0.14, 0.025, [x, h * 0.29 + i * 0.07, d * 0.50], 'alerta', [Math.PI / 2, 0, 0], 16);
  }
  c.alternar('mostrarCorte', corte, true);
  c.cilindro(c.raiz, 'transformador-conservador-de-oleo', 0.25, 0.25, w * 0.54, [0, h * 0.79, 0], 'metalClaro', 16, false, [0, 0, Math.PI / 2]);
  for (let i = 0; i < 3; i++) {
    const x = -w * 0.25 + i * w * 0.25;
    c.cilindro(c.raiz, 'transformador-bucha-isoladora', 0.11, 0.14, 0.64, [x, h * 0.96, 0], 'claro', 12);
    for (let anel = 0; anel < 4; anel++) c.toro(c.raiz, 'transformador-anel-isolador', 0.15 - anel * 0.012, 0.020, [x, h * 0.79 + anel * 0.09, 0], 'metalClaro', [Math.PI / 2, 0, 0], 14);
  }
  c.tubo(c.raiz, 'transformador-aterramento', [w * 0.40, 0.22, d * 0.40], [w * 0.40, 0.06, d * 0.40], 0.035, 'metal', 8);
  c.caixa(c.raiz, 'transformador-sinal-de-alerta', [0.30, 0.28, 0.08], [w * 0.30, 0.55, d * 0.42], 'destaque');
  return c.finalizar();
}

export const CONSTRUTORES_ENERGIA = Object.freeze({
  solar: construirSolar,
  eolica: construirEolica,
  recarga: construirRecarga,
  bateria: construirBateria,
  transformador: construirTransformador,
});
