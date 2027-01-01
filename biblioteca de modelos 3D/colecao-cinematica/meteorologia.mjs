function construirEstacaoMeteo(c) {
  const [w, h, d] = c.ficha.dimensoes;
  c.caixaArredondada(c.raiz, 'estacao-meteo-base-ancorada', [0.92, 0.20, 0.82], [0, 0.10, 0], 'concreto', [0, 0, 0], { bevelRadius: 0.05 });
  c.cilindro(c.raiz, 'estacao-meteo-mastro-central', 0.075, 0.11, 3.78, [0, 2.07, 0], 'metalClaro', 14);
  for (let i = 0; i < 5; i++) c.toro(c.raiz, 'estacao-meteo-colar-de-mastro', 0.10 - i * 0.004, 0.018, [0, 0.58 + i * 0.74, 0], 'metal', [Math.PI / 2, 0, 0], 14);
  c.caixaArredondada(c.raiz, 'estacao-meteo-caixa-de-instrumentacao', [0.56, 0.54, 0.40], [0.30, 0.86, 0], 'secundario', [0, 0, 0], { bevelRadius: 0.06 });
  c.caixaArredondada(c.raiz, 'estacao-meteo-painel-solar', [0.72, 0.075, 0.54], [-0.25, 1.18, 0], 'escuro', [0, 0, 0.24], { bevelRadius: 0.02 });
  for (let i = 0; i < 3; i++) c.caixa(c.raiz, 'estacao-meteo-celula-solar', [0.20, 0.025, 0.47], [-0.47 + i * 0.22, 1.22, 0], 'agua', [0, 0, 0.24]);
  // Abrigo térmico em placas brancas, sem fechar a circulação do ar.
  for (let i = 0; i < 6; i++) c.caixa(c.raiz, 'estacao-meteo-prato-do-abrigo-termico', [0.44 - i * 0.022, 0.055, 0.38 - i * 0.018], [0.18, 2.56 + i * 0.11, 0], 'claro');
  c.tubo(c.raiz, 'estacao-meteo-haste-do-sensor', [0.18, 2.48, 0], [0.18, 3.28, 0], 0.045, 'metalClaro', 8);
  const anemometro = c.grupo(c.raiz, 'estacao-meteo-anemometro-de-canecas', [0, 4.12, 0]);
  c.tubo(anemometro, 'anemometro-eixo', [0, -0.24, 0], [0, 0.21, 0], 0.035, 'metalClaro', 8);
  for (let i = 0; i < 3; i++) {
    const a = i * Math.PI * 2 / 3;
    c.tubo(anemometro, 'anemometro-braco', [0, 0.16, 0], [Math.cos(a) * 0.37, 0.12, Math.sin(a) * 0.37], 0.025, 'metalClaro', 8);
    c.esfera(anemometro, 'anemometro-concha', 0.115, [Math.cos(a) * 0.41, 0.11, Math.sin(a) * 0.41], 'destaque', [0.68, 0.82, 1.10], 1);
  }
  const biruta = c.grupo(c.raiz, 'estacao-meteo-biruta-direcional');
  c.tubo(biruta, 'biruta-eixo-vertical', [0, 3.64, 0], [0, 4.55, 0], 0.035, 'metalClaro', 8);
  c.tubo(biruta, 'biruta-braco-horizontal', [0, 4.50, 0], [0.52, 4.50, 0], 0.025, 'metal', 8);
  c.cone(biruta, 'biruta-cone-de-tecido', 0.18, 0.95, [0.97, 4.50, 0], 'alerta', 8, [0, 0, -Math.PI / 2]);
  c.toro(c.raiz, 'estacao-meteo-boca-do-pluviometro', 0.20, 0.035, [-0.58, 3.28, 0], 'metalClaro', [Math.PI / 2, 0, 0], 22);
  c.cilindro(c.raiz, 'estacao-meteo-pluviometro', 0.16, 0.16, 0.56, [-0.58, 2.99, 0], 'vidro', 16, true);
  c.cilindro(c.raiz, 'estacao-meteo-tubo-coletor', 0.10, 0.12, 0.52, [-0.58, 2.84, 0], 'aguaTranslucida', 14);
  c.tubo(c.raiz, 'estacao-meteo-haste-lateral', [-0.57, 2.55, 0], [-0.57, 3.40, 0], 0.03, 'metal', 8);
  const solarpanel = c.raiz.children.find((o) => o.name === 'estacao-meteo-painel-solar');
  c.animarCom((t) => {
    anemometro.rotation.y = t * 1.8;
    biruta.rotation.y = 0.45 * Math.sin(t * 0.38);
    solarpanel.rotation.z = 0.24 + 0.035 * Math.sin(t * 0.2);
  });
  return c.finalizar();
}

function construirPluviometro(c) {
  const [w, h, d] = c.ficha.dimensoes;
  c.caixa(c.raiz, 'pluviometro-base-nivelada', [w + 0.30, 0.14, d + 0.28], [0, 0.07, 0], 'concreto');
  c.cilindro(c.raiz, 'pluviometro-corpo-coletor', 0.24, 0.24, h * 0.66, [0, h * 0.36, 0], 'vidro', 20, true);
  c.cilindro(c.raiz, 'pluviometro-tubo-graduado', 0.13, 0.13, h * 0.55, [0, h * 0.31, 0.015], 'aguaTranslucida', 16);
  c.cilindro(c.raiz, 'pluviometro-funil-de-captacao', 0.46, 0.18, 0.30, [0, h * 0.72, 0], 'metalClaro', 20, true);
  c.toro(c.raiz, 'pluviometro-aro-de-coleta', 0.46, 0.035, [0, h * 0.82, 0], 'metalClaro', [Math.PI / 2, 0, 0], 24);
  c.cilindro(c.raiz, 'pluviometro-tela-antidetrito', 0.32, 0.32, 0.025, [0, h * 0.79, 0], 'escuro', 18);
  for (let i = 0; i < 10; i++) {
    const a = i * Math.PI / 10;
    c.tubo(c.raiz, 'pluviometro-malha-do-filtro', [Math.cos(a) * 0.29, h * 0.81, Math.sin(a) * 0.29], [-Math.cos(a) * 0.29, h * 0.81, -Math.sin(a) * 0.29], 0.009, 'metalClaro', 6);
  }
  c.tubo(c.raiz, 'pluviometro-haste-de-suporte', [0, 0.14, 0], [0, h + 0.18, 0], 0.045, 'metal', 8);
  c.caixa(c.raiz, 'pluviometro-escala-graduada', [0.12, h * 0.54, 0.035], [0.24, h * 0.34, 0.05], 'claro');
  for (let i = 0; i < 9; i++) c.caixa(c.raiz, 'pluviometro-traco-de-medicao', [i % 2 ? 0.07 : 0.12, 0.025, 0.025], [0.22, 0.15 + i * 0.22, 0.08], i % 2 ? 'escuro' : 'destaque');
  c.toro(c.raiz, 'pluviometro-colar-de-mastro', 0.08, 0.025, [0, 0.36, 0], 'destaque', [Math.PI / 2, 0, 0], 14);
  const marcas = c.raiz.children.filter((obj) => obj.name === 'pluviometro-traco-de-medicao');
  c.animarCom((t) => marcas.forEach((marca, i) => { marca.material.emissiveIntensity = 0.03 + 0.06 * (0.5 + 0.5 * Math.sin(t * 1.2 + i * 0.5)); }));
  return c.finalizar();
}

function construirCalha(c) {
  const [w, h, d] = c.ficha.dimensoes;
  c.caixa(c.raiz, 'calha-secao-de-telhado', [w, 0.18, d], [0, 0.09, 0], 'concreto');
  c.caixa(c.raiz, 'calha-placa-de-cobertura-inclinada', [w, 0.14, d * 0.45], [0, h * 0.90, -d * 0.25], 'secundario', [0.12, 0, -0.06]);
  c.caixa(c.raiz, 'calha-beiral-de-madeira', [w * 1.04, 0.20, 0.25], [0, h * 0.82, d * 0.16], 'destaque');
  c.cilindro(c.raiz, 'calha-meia-cana-horizontal', 0.28, 0.28, w * 0.90, [0, h * 0.77, d * 0.27], 'metalClaro', 20, true, [0, 0, Math.PI / 2]);
  c.toro(c.raiz, 'calha-borda-de-extremidade', 0.28, 0.035, [w * 0.46, h * 0.77, d * 0.27], 'metal', [0, Math.PI / 2, 0], 22);
  c.cilindro(c.raiz, 'calha-descida-pluvial', 0.095, 0.095, h * 0.70, [w * 0.36, h * 0.40, d * 0.28], 'metalClaro', 14);
  c.tuboCurvo(c.raiz, 'calha-joelho-de-descida', [[w * 0.37, h * 0.77, d * 0.26], [w * 0.42, h * 0.74, d * 0.26], [w * 0.42, h * 0.68, d * 0.28], [w * 0.36, h * 0.63, d * 0.28]], 0.11, 'metalClaro', 18, 8);
  c.caixa(c.raiz, 'calha-cesto-de-folhas', [0.42, 0.22, 0.38], [w * 0.36, h * 0.61, d * 0.28], 'escuro');
  for (let i = 0; i < 4; i++) c.caixa(c.raiz, 'calha-grelha-de-folhas', [0.04, 0.19, 0.34], [w * 0.24 + i * 0.08, h * 0.61, d * 0.49], 'metalClaro');
  const firstFlush = c.grupo(c.raiz, 'calha-dispositivo-de-primeira-chuva');
  c.tuboCurvo(firstFlush, 'calha-desviador-inicial', [[w * 0.36, h * 0.60, d * 0.28], [w * 0.48, h * 0.52, d * 0.30], [w * 0.48, 0.48, d * 0.30], [w * 0.46, 0.28, d * 0.30]], 0.085, 'agua', 20, 8);
  c.cilindro(firstFlush, 'calha-corpo-do-desviador', 0.11, 0.11, 0.54, [w * 0.46, 0.53, d * 0.30], 'secundario', 14);
  c.cilindro(firstFlush, 'calha-valvula-de-descarga', 0.09, 0.09, 0.09, [w * 0.46, 0.25, d * 0.30], 'destaque', 12);
  c.alternar('mostrarDesviador', firstFlush, true);
  const fluxo = c.esfera(c.raiz, 'calha-gota-de-chuva', 0.075, [w * 0.35, h * 0.68, d * 0.30], 'emissivoAgua', [0.9, 1.25, 0.9], 1);
  c.animarCom((t) => { fluxo.position.y = 0.24 + ((t * 0.48) % (h * 0.52)); });
  return c.finalizar();
}

function construirSensorNivel(c) {
  const [w, h, d] = c.ficha.dimensoes;
  c.caixa(c.raiz, 'sensor-nivel-canal-base', [w, 0.28, d], [0, 0.14, 0], 'concreto');
  c.caixa(c.raiz, 'sensor-nivel-parede-do-canal-esquerda', [0.22, 1.30, d], [-w * 0.47, 0.79, 0], 'concreto');
  c.caixa(c.raiz, 'sensor-nivel-parede-do-canal-direita', [0.22, 1.30, d], [w * 0.47, 0.79, 0], 'concreto');
  c.caixa(c.raiz, 'sensor-nivel-agua-no-canal', [w * 0.88, 0.16, d * 0.92], [0, 0.62, 0], 'aguaTranslucida');
  for (let i = 0; i < 6; i++) {
    const x = -w * 0.38 + i * w * 0.15;
    c.toro(c.raiz, 'sensor-nivel-onda', 0.19 + i * 0.015, 0.012, [x, 0.72, 0], 'emissivoAgua', [-Math.PI / 2, 0, 0], 16);
  }
  c.caixa(c.raiz, 'sensor-nivel-travessa-de-suporte', [w + 0.30, 0.18, 0.24], [0, h - 0.18, -d * 0.36], 'metal');
  c.caixaArredondada(c.raiz, 'sensor-nivel-gabinete-eletronico', [0.66, 0.48, 0.50], [0.18, h - 0.52, -d * 0.36], 'secundario', [0, 0, 0], { bevelRadius: 0.065 });
  c.caixa(c.raiz, 'sensor-nivel-visor-de-dados', [0.38, 0.21, 0.035], [0.18, h - 0.52, -d * 0.08], 'agua');
  c.cilindro(c.raiz, 'sensor-nivel-transdutor-ultrassonico', 0.16, 0.18, 0.34, [-0.52, h - 0.52, -d * 0.36], 'metalClaro', 14);
  c.toro(c.raiz, 'sensor-nivel-campo-do-transdutor', 0.25, 0.018, [-0.52, h - 0.73, -d * 0.36], 'destaque', [0, 0, 0], 20);
  const ondas = c.grupo(c.raiz, 'sensor-nivel-feixe-de-leitura');
  for (let i = 0; i < 3; i++) c.tubo(ondas, 'sensor-nivel-feixe-pontilhado', [-0.52, h - 0.76 - i * 0.09, -d * 0.36], [-0.52, 0.83, -d * 0.36], 0.013, 'agua', 6);
  c.alternar('mostrarFeixe', ondas, true);
  c.tubo(c.raiz, 'sensor-nivel-haste-de-referencia', [w * 0.38, 0.25, d * 0.34], [w * 0.38, h - 0.08, d * 0.34], 0.035, 'metalClaro', 8);
  for (let i = 0; i < 9; i++) c.caixa(c.raiz, 'sensor-nivel-regua-milimetrica', [i % 2 ? 0.16 : 0.27, 0.035, 0.03], [w * 0.38 - 0.07, 0.39 + i * 0.27, d * 0.36], i % 2 ? 'claro' : 'destaque');
  const boia = c.esfera(c.raiz, 'sensor-nivel-boia-de-referencia', 0.19, [0.22, 0.83, d * 0.28], 'destaque', [1.3, 0.75, 1], 1);
  c.tubo(c.raiz, 'sensor-nivel-haste-da-boia', [0.22, 0.80, d * 0.28], [0.22, 1.29, d * 0.28], 0.025, 'metalClaro', 8);
  c.animarCom((t) => {
    boia.position.y = 0.82 + 0.07 * Math.sin(t * 1.2);
    ondas.children.forEach((r, i) => { r.material.opacity = 0.44 + 0.14 * (0.5 + 0.5 * Math.sin(t * 2 + i)); });
  });
  return c.finalizar();
}

function construirNuvem(c) {
  const [w, h, d] = c.ficha.dimensoes;
  const nuvem = c.grupo(c.raiz, 'nuvem-de-tempestade-volumetrica');
  const volumes = [
    [-1.58, 0.26, 0, 1.08], [-0.72, 0.72, 0.10, 1.24], [0.12, 0.96, 0, 1.28],
    [0.98, 0.66, -0.04, 1.18], [1.70, 0.27, 0.05, 0.94], [-0.96, -0.15, 0.34, 1.04],
    [0.10, 0.10, 0.44, 1.18], [1.10, -0.12, 0.30, 1.0],
  ];
  for (let i = 0; i < volumes.length; i++) {
    const [x, y, z, r] = volumes[i];
    c.esfera(nuvem, 'nuvem-celula-cumulonimbus', r, [x, y + 1.1, z], i < 4 ? 'secundario' : 'metal', [1.25, 0.78 + (i % 2) * 0.12, 0.92], 1);
  }
  c.caixa(nuvem, 'nuvem-base-escura', [w * 0.65, 0.44, d * 0.56], [0.1, 0.46, 0.12], 'escuro');
  const chuva = c.grupo(c.raiz, 'nuvem-coluna-de-precipitacao');
  for (let i = 0; i < 20; i++) {
    const x = -w * 0.44 + (i % 10) * w * 0.098;
    const z = -d * 0.29 + Math.floor(i / 10) * d * 0.44;
    const drop = c.cilindro(chuva, 'nuvem-gota-de-chuva', 0.022, 0.052, 0.26 + (i % 3) * 0.05, [x, -0.15 - (i % 5) * 0.28, z], 'agua', 7);
    drop.rotation.z = 0.10;
  }
  c.alternar('mostrarChuva', chuva, true);
  const relampago = c.grupo(c.raiz, 'nuvem-relampago-ramificado');
  const z = d * 0.43;
  const pontos = [[0.14, 0.30, z], [-0.08, -0.12, z], [0.13, -0.12, z], [-0.24, -0.84, z], [-0.01, -0.82, z], [-0.38, -1.55, z]];
  for (let i = 0; i < pontos.length - 1; i++) c.tubo(relampago, 'nuvem-raio-segmentado', pontos[i], pontos[i + 1], 0.045, 'luz', 7);
  c.tubo(relampago, 'nuvem-raio-ramificacao', [-0.06, -0.30, z], [-0.52, -0.67, z], 0.027, 'destaque', 7);
  c.alternar('mostrarRaio', relampago, true);
  const flash = c.materiais.luz;
  c.animarCom((t) => {
    nuvem.position.x = 0.035 * Math.sin(t * 0.32);
    chuva.children.forEach((drop, i) => { drop.position.y = -0.18 - ((t * 1.5 + i * 0.13) % 2.10); });
    const pulso = Math.max(0, Math.sin(t * 3.4 + 0.7) - 0.87);
    flash.emissiveIntensity = 0.18 + pulso * 3.2;
    relampago.visible = pulso > 0.035;
  });
  c.raiz.userData.dimensoesIlustrativas = [w, h, d];
  return c.finalizar();
}

export const CONSTRUTORES_METEO = Object.freeze({
  estacao: construirEstacaoMeteo,
  pluviometro: construirPluviometro,
  calha: construirCalha,
  nivel: construirSensorNivel,
  nuvem: construirNuvem,
});
