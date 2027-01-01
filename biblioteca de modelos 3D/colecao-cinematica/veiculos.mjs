const rueda = (c, pai, nome, x, y, z, raio, largura, metal = 'metalClaro') => {
  const conjunto = c.grupo(pai, nome, [x, y, z]);
  const pneu = c.cilindro(conjunto, `${nome}-pneu`, raio, raio, largura, [0, 0, 0], 'pneu', 20, false, [Math.PI / 2, 0, 0]);
  const cubo = c.cilindro(conjunto, `${nome}-cubo`, raio * 0.40, raio * 0.40, largura + 0.025, [0, 0, 0], metal, 16, false, [Math.PI / 2, 0, 0]);
  for (let i = 0; i < 6; i++) {
    const a = i * Math.PI / 3;
    c.esfera(conjunto, `${nome}-parafuso`, raio * 0.055, [Math.cos(a) * raio * 0.24, Math.sin(a) * raio * 0.24, largura * 0.51], 'claro', [1, 1, 0.45], 0);
  }
  return { conjunto, pneu, cubo };
};

const janelaLateral = (c, pai, nome, x, y, z, largura, altura, lado = 1) => {
  c.caixaArredondada(pai, `${nome}-contorno`, [largura + 0.06, altura + 0.06, 0.045], [x, y, z + lado * 0.018], 'escuro');
  c.caixa(pai, `${nome}-vidro`, [largura, altura, 0.035], [x, y, z + lado * 0.050], 'vidro');
  c.caixaArredondada(pai, `${nome}-divisoria`, [0.035, altura, 0.045], [x, y, z + lado * 0.074], 'claro');
};

function construirOnibus(c) {
  const [w, h, d] = c.ficha.dimensoes;
  const corpoW = w - 0.45, corpoH = h * 0.59, frenteX = corpoW / 2;
  c.caixaArredondada(c.raiz, 'onibus-chassi-baixo', [corpoW, 0.38, d * 0.83], [0, 0.57, 0], 'escuro', [0, 0, 0], { bevelRadius: 0.055 });
  c.caixaArredondada(c.raiz, 'onibus-carroceria', [corpoW, corpoH, d * 0.90], [0, 1.60, 0], 'primario', [0, 0, 0], { bevelRadius: 0.20 });
  c.caixaArredondada(c.raiz, 'onibus-cintura-de-cor', [corpoW + 0.02, 0.22, d * 0.93], [0, 1.02, 0], 'destaque', [0, 0, 0], { bevelRadius: 0.055 });
  c.caixaArredondada(c.raiz, 'onibus-teto', [corpoW + 0.12, 0.15, d * 0.96], [0, 2.44, 0], 'claro', [0, 0, 0], { bevelRadius: 0.04 });
  // Laterais envidraçadas, com moldura escura grossa para leitura em miniatura.
  for (const lado of [-1, 1]) {
    for (let i = 0; i < 7; i++) {
      const x = -2.63 + i * 0.76;
      if (i === 5) continue;
      janelaLateral(c, c.raiz, `onibus-janela-passageiro-${lado}-${i}`, x, 1.86, lado * (d * 0.455), 0.62, 0.67, lado);
    }
    c.caixaArredondada(c.raiz, 'onibus-porta-dianteira', [0.68, 1.44, 0.065], [2.10, 1.45, lado * (d * 0.48)], 'escuro');
    c.caixa(c.raiz, 'onibus-porta-vidro-superior', [0.53, 0.86, 0.035], [2.10, 1.69, lado * (d * 0.48 + 0.04)], 'vidro');
    c.caixa(c.raiz, 'onibus-porta-vidro-inferior', [0.53, 0.38, 0.035], [2.10, 1.06, lado * (d * 0.48 + 0.04)], 'vidro');
    c.tubo(c.raiz, 'onibus-corrimao-entrada', [1.78, 0.64, lado * (d * 0.43)], [1.78, 1.93, lado * (d * 0.43)], 0.025, 'metalClaro', 8);
    for (let i = 0; i < 3; i++) c.caixa(c.raiz, 'onibus-assento-passageiro', [0.44, 0.10, 0.44], [-1.92 + i * 0.73, 0.93, lado * 0.20], 'secundario');
  }
  // Cabine dianteira panorâmica (eixo +X) e máscara frontal.
  c.caixa(c.raiz, 'onibus-para-brisa', [0.055, 0.83, d * 0.68], [frenteX + 0.025, 1.91, 0], 'vidro');
  c.caixaArredondada(c.raiz, 'onibus-moldura-do-para-brisa', [0.075, 0.94, d * 0.74], [frenteX + 0.005, 1.91, 0], 'escuro');
  c.caixaArredondada(c.raiz, 'onibus-mascara-frontal', [0.20, 0.30, d * 0.94], [frenteX + 0.10, 1.14, 0], 'secundario');
  c.caixaArredondada(c.raiz, 'onibus-parachoque', [0.22, 0.16, d * 0.99], [frenteX + 0.13, 0.70, 0], 'metalClaro');
  for (const z of [-d * 0.34, d * 0.34]) {
    c.caixaArredondada(c.raiz, 'onibus-farol', [0.11, 0.16, 0.21], [frenteX + 0.22, 1.02, z], 'luz');
    c.caixa(c.raiz, 'onibus-lanterna-traseira', [0.09, 0.26, 0.15], [-frenteX - 0.03, 1.10, z], 'alerta');
    c.tubo(c.raiz, 'onibus-retrovisor', [frenteX - 0.40, 2.12, z * 1.15], [frenteX + 0.10, 2.28, z * 1.32], 0.035, 'metal', 10);
    c.caixa(c.raiz, 'onibus-espelho-retrovisor', [0.14, 0.22, 0.08], [frenteX + 0.10, 2.28, z * 1.32], 'escuro');
  }
  const rodas = [];
  for (const x of [-2.12, 2.12]) for (const z of [-d * 0.43, d * 0.43]) rodas.push(rueda(c, c.raiz, 'onibus-roda', x, 0.55, z, 0.47, 0.17));
  c.caixa(c.raiz, 'onibus-tampa-de-servico', [0.85, 0.54, 0.035], [-0.20, 0.76, d * 0.472], 'metalClaro');
  for (let i = 0; i < 4; i++) c.caixa(c.raiz, 'onibus-linha-de-identificacao', [0.46, 0.045, 0.025], [-0.20, 0.88 - i * 0.10, d * 0.50], i % 2 ? 'escuro' : 'destaque');
  const visores = [];
  c.animarCom((t) => rodas.forEach((roda) => { roda.conjunto.rotation.z = t * 0.55; }));
  c.animarCom((t) => { for (const luz of visores) luz.material.emissiveIntensity = 0.12 + 0.08 * (0.5 + 0.5 * Math.sin(t * 2)); });
  return c.finalizar();
}

function construirVan(c) {
  const [w, h, d] = c.ficha.dimensoes;
  const corpoW = w - 0.32, xFrente = corpoW / 2;
  c.caixaArredondada(c.raiz, 'van-chassi', [corpoW, 0.28, d * 0.88], [0, 0.47, 0], 'escuro', [0, 0, 0], { bevelRadius: 0.05 });
  c.caixaArredondada(c.raiz, 'van-carroceria-furgone', [corpoW * 0.78, 1.30, d * 0.88], [-0.40, 1.36, 0], 'claro', [0, 0, 0], { bevelRadius: 0.22 });
  c.caixaArredondada(c.raiz, 'van-capota-de-cabine', [1.64, 1.49, d * 0.90], [1.54, 1.45, 0], 'primario', [0, 0, 0], { bevelRadius: 0.17 });
  for (const lado of [-1, 1]) {
    c.caixa(c.raiz, 'van-janela-lateral-da-cabine', [0.62, 0.65, 0.04], [1.55, 1.76, lado * (d * 0.47)], 'vidro');
    c.caixa(c.raiz, 'van-vidro-traseiro', [0.43, 0.49, 0.045], [-2.07, 1.55, lado * (d * 0.48)], 'vidro');
    c.caixaArredondada(c.raiz, 'van-porta-de-carga', [2.40, 0.88, 0.035], [-0.46, 1.38, lado * (d * 0.49)], 'secundario');
    c.caixa(c.raiz, 'van-maçaneta', [0.23, 0.055, 0.06], [-0.58, 1.48, lado * (d * 0.52)], 'metalClaro');
    for (let i = 0; i < 3; i++) c.caixa(c.raiz, 'van-faixa-refletiva', [0.54, 0.055, 0.035], [-1.34 + i * 0.62, 0.95, lado * (d * 0.51)], i === 1 ? 'destaque' : 'alerta');
    c.tubo(c.raiz, 'van-escada-rack-lateral', [-1.70, 2.18, lado * 0.43], [1.70, 2.18, lado * 0.43], 0.045, 'metal', 10);
  }
  c.caixa(c.raiz, 'van-para-brisa-frontal', [0.045, 0.80, d * 0.70], [xFrente + 0.01, 1.87, 0], 'vidro');
  c.caixaArredondada(c.raiz, 'van-grade-frontal', [0.075, 0.32, 0.64], [xFrente + 0.04, 1.15, 0], 'escuro');
  c.caixaArredondada(c.raiz, 'van-parachoque', [0.18, 0.16, d * 0.96], [xFrente + 0.12, 0.67, 0], 'metalClaro');
  for (const z of [-d * 0.32, d * 0.32]) c.esfera(c.raiz, 'van-farol', 0.13, [xFrente + 0.13, 1.48, z], 'luz', [0.40, 0.8, 0.8], 1);
  c.caixaArredondada(c.raiz, 'van-porta-dupla-traseira', [0.05, 1.05, d * 0.83], [-xFrente - 0.01, 1.34, 0], 'secundario');
  for (const x of [-1.68, 1.58]) for (const z of [-d * 0.44, d * 0.44]) rueda(c, c.raiz, 'van-roda', x, 0.49, z, 0.36, 0.15);
  // Ferramentas e caixa de serviço na área de carga, indicadas por formas simples.
  c.caixaArredondada(c.raiz, 'van-caixa-de-ferramentas', [1.36, 0.43, 0.96], [-0.55, 0.80, 0], 'secundario', [0, 0, 0], { bevelRadius: 0.075 });
  c.caixaArredondada(c.raiz, 'van-tampa-da-caixa', [1.39, 0.065, 0.99], [-0.55, 1.05, 0], 'destaque', [0, 0, 0], { bevelRadius: 0.025 });
  for (let i = 0; i < 4; i++) c.cilindro(c.raiz, 'van-tubo-no-rack', 0.065, 0.065, 2.45, [-0.82 + i * 0.38, 2.10, 0], 'metalClaro', 10, false, [0, 0, Math.PI / 2]);
  return c.finalizar();
}

function construirColeta(c) {
  const [w, h, d] = c.ficha.dimensoes;
  const xCabine = w * 0.29;
  c.caixaArredondada(c.raiz, 'coleta-chassi-continuo', [w - 0.34, 0.36, d * 0.86], [0.02, 0.53, 0], 'escuro', [0, 0, 0], { bevelRadius: 0.06 });
  c.caixaArredondada(c.raiz, 'coleta-cabine', [1.66, 1.66, d * 0.91], [xCabine, 1.54, 0], 'secundario', [0, 0, 0], { bevelRadius: 0.20 });
  c.caixa(c.raiz, 'coleta-para-brisa', [0.06, 0.76, d * 0.72], [xCabine + 0.86, 1.96, 0], 'vidro');
  for (const lado of [-1, 1]) {
    c.caixa(c.raiz, 'coleta-janela-cabine', [0.66, 0.66, 0.055], [xCabine + 0.05, 1.98, lado * (d * 0.47)], 'vidro');
    c.tubo(c.raiz, 'coleta-espelho', [xCabine + 0.48, 2.10, lado * 0.53], [xCabine + 0.90, 2.20, lado * 0.68], 0.036, 'metal', 8);
    c.caixa(c.raiz, 'coleta-retrovisor', [0.16, 0.20, 0.075], [xCabine + 0.90, 2.20, lado * 0.68], 'escuro');
  }
  c.caixaArredondada(c.raiz, 'coleta-funil-superior', [3.30, 0.48, d * 0.88], [-1.42, 1.24, 0], 'destaque', [0, 0, 0], { bevelRadius: 0.07 });
  c.caixaArredondada(c.raiz, 'coleta-baú-principal', [3.45, 1.66, d * 0.83], [-1.37, 2.05, 0], 'vegetacao', [0, 0, 0], { bevelRadius: 0.20 });
  for (let i = 0; i < 7; i++) c.caixaArredondada(c.raiz, 'nervura-vertical-do-compactador', [0.075, 1.43, d * 0.84], [-2.98 + i * 0.50, 2.06, 0], 'secundario');
  c.caixaArredondada(c.raiz, 'coleta-porta-traseira', [0.15, 1.42, d * 0.87], [-3.13, 1.84, 0], 'escuro');
  c.caixaArredondada(c.raiz, 'coleta-abertura-do-funil', [0.09, 0.60, d * 0.59], [-3.23, 1.49, 0], 'concreto');
  for (let i = 0; i < 5; i++) c.caixa(c.raiz, 'barra-de-seguranca-traseira', [0.07, 0.08, d * 0.67], [-3.17, 0.89 + i * 0.13, 0], 'metalClaro');
  // Elevador de contêiner bilateral, articulado em dois braços.
  for (const lado of [-1, 1]) {
    c.tubo(c.raiz, 'coleta-braco-do-elevador', [-2.55, 0.93, lado * 0.39], [-1.90, 1.57, lado * 0.54], 0.095, 'metalClaro', 10);
    c.tubo(c.raiz, 'coleta-cilindro-hidraulico', [-2.46, 0.98, lado * 0.51], [-2.06, 1.49, lado * 0.57], 0.045, 'alerta', 8);
    c.tubo(c.raiz, 'coleta-garra-de-contentor', [-2.54, 0.85, lado * 0.39], [-2.76, 0.72, lado * 0.39], 0.055, 'metalClaro', 8);
  }
  c.caixaArredondada(c.raiz, 'coleta-contêiner-elevável', [0.82, 0.84, 0.92], [-2.70, 0.79, 0], 'claro', [0, 0, 0], { bevelRadius: 0.07 });
  c.caixaArredondada(c.raiz, 'coleta-tampa-do-contêiner', [0.98, 0.10, 1.05], [-2.70, 1.24, 0], 'destaque', [0, 0, 0], { bevelRadius: 0.035 });
  c.caixaArredondada(c.raiz, 'coleta-parachoque-frontal', [0.20, 0.18, d * 0.96], [xCabine + 0.95, 0.67, 0], 'metalClaro');
  for (const z of [-d * 0.34, d * 0.34]) c.esfera(c.raiz, 'coleta-farol', 0.12, [xCabine + 1.00, 1.20, z], 'luz', [0.50, 0.8, 0.8], 1);
  const rodas = [];
  for (const x of [-2.72, -1.53, 2.17]) for (const z of [-d * 0.44, d * 0.44]) rodas.push(rueda(c, c.raiz, 'coleta-roda-dupla', x, 0.48, z, x < -2 ? 0.36 : 0.41, 0.15));
  c.caixa(c.raiz, 'coleta-faixa-refletiva-traseira', [0.05, 0.18, d * 0.78], [-3.23, 0.63, 0], 'alerta');
  c.animarCom((t) => rodas.forEach((roda) => { roda.conjunto.rotation.z = t * 0.42; }));
  return c.finalizar();
}

function construirBicicleta(c) {
  const [w, h, d] = c.ficha.dimensoes;
  const r = 0.52, y = 0.63, xTraseira = -0.92, xDianteira = 0.94, z = 0;
  const rodas = [];
  for (const x of [xTraseira, xDianteira]) {
    const wheel = c.grupo(c.raiz, 'bicicleta-roda-raios', [x, y, z]);
    const torus = c.toro(wheel, 'bicicleta-pneu', r, 0.057, [0, 0, 0], 'pneu', [0, 0, 0], 32);
    c.toro(wheel, 'bicicleta-aro', r - 0.10, 0.021, [0, 0, 0.012], 'metalClaro', [0, 0, 0], 32);
    c.esfera(wheel, 'bicicleta-cubo', 0.075, [0, 0, 0.02], 'metalClaro', [1, 1, 0.55], 1);
    for (let i = 0; i < 14; i++) {
      const a = i * Math.PI * 2 / 14;
      c.tubo(wheel, 'bicicleta-raio', [0, 0, 0.015], [Math.cos(a) * (r - 0.10), Math.sin(a) * (r - 0.10), 0.015], 0.008, 'metalClaro', 6);
    }
    rodas.push({ wheel, torus });
  }
  // Quadro em tubos, transmissão e caixa frontal para carga leve.
  const eixoPedal = [-0.02, 0.62, 0.02], selim = [-0.40, 1.16, 0.02], topoDirecao = [0.48, 1.17, 0.02];
  c.tubo(c.raiz, 'quadro-tubo-inferior', [xTraseira, y, 0.02], eixoPedal, 0.050, 'primario', 10);
  c.tubo(c.raiz, 'quadro-tubo-superior', [xTraseira, y, 0.02], selim, 0.050, 'primario', 10);
  c.tubo(c.raiz, 'quadro-tubo-superior-horizontal', selim, topoDirecao, 0.050, 'secundario', 10);
  c.tubo(c.raiz, 'quadro-tubo-dianteiro', topoDirecao, [xDianteira, y, 0.02], 0.050, 'primario', 10);
  c.tubo(c.raiz, 'quadro-escora-traseira', selim, [xTraseira, y, 0.02], 0.042, 'metalClaro', 10);
  c.tubo(c.raiz, 'garfo-dianteiro', topoDirecao, [xDianteira, y, 0.02], 0.045, 'metalClaro', 10);
  c.toro(c.raiz, 'coroa-da-transmissao', 0.18, 0.025, eixoPedal, 'metalClaro', [0, 0, 0], 24);
  c.toro(c.raiz, 'pinhão-traseiro', 0.085, 0.020, [xTraseira, y, 0.03], 'metalClaro', [0, 0, 0], 20);
  c.tuboCurvo(c.raiz, 'corrente-de-transmissao', [[xTraseira, y + 0.08, 0.03], [-0.22, y + 0.17, 0.03], [0.16, y + 0.17, 0.03], [eixoPedal[0], y + 0.08, 0.03], [eixoPedal[0], y - 0.08, 0.03], [-0.22, y - 0.17, 0.03], [xTraseira, y - 0.08, 0.03]], 0.018, 'metal', 38, 6);
  c.tubo(c.raiz, 'canote-do-selim', [-0.39, 1.10, 0.02], [-0.31, 0.76, 0.02], 0.036, 'metalClaro', 8);
  c.caixaArredondada(c.raiz, 'selim', [0.42, 0.10, 0.19], [-0.44, 1.19, 0.02], 'escuro', [0, 0, -0.07], { bevelRadius: 0.04 });
  c.tubo(c.raiz, 'mesa-do-guidão', [0.43, 1.10, 0.02], [0.51, 1.31, 0.02], 0.034, 'metal', 8);
  c.tubo(c.raiz, 'guidão-cargueiro', [0.51, 1.31, -0.42], [0.51, 1.31, 0.42], 0.035, 'metalClaro', 10);
  c.caixaArredondada(c.raiz, 'caixa-de-carga-frontal', [0.88, 0.62, 0.94], [0.94, 1.18, 0], 'destaque', [0, 0, 0], { bevelRadius: 0.14 });
  c.caixaArredondada(c.raiz, 'assoalho-da-caixa', [0.94, 0.10, 1.02], [0.94, 0.86, 0], 'secundario', [0, 0, 0], { bevelRadius: 0.025 });
  for (let i = 0; i < 3; i++) c.caixa(c.raiz, 'carga-na-caixa', [0.18, 0.14, 0.20], [0.70 + i * 0.22, 1.59, (i - 1) * 0.22], ['vegetacao', 'alerta', 'claro'][i]);
  c.tubo(c.raiz, 'descanso-lateral', [0.0, 0.58, 0.20], [0.10, 0.08, 0.20], 0.032, 'metal', 8);
  c.caixa(c.raiz, 'pedal-esquerdo', [0.25, 0.06, 0.09], [eixoPedal[0] - 0.22, eixoPedal[1], 0.22], 'escuro');
  c.caixa(c.raiz, 'pedal-direito', [0.25, 0.06, 0.09], [eixoPedal[0] + 0.22, eixoPedal[1], -0.22], 'escuro');
  c.animarCom((t) => rodas.forEach(({ wheel }) => { wheel.rotation.z = -t * 0.9; }));
  return c.finalizar();
}

function construirMoto(c) {
  const [w, h, d] = c.ficha.dimensoes;
  const r = 0.43, xT = -0.72, xF = 0.75, y = 0.48;
  const rodas = [];
  for (const x of [xT, xF]) {
    const wheel = c.grupo(c.raiz, 'moto-conjunto-roda', [x, y, 0]);
    c.cilindro(wheel, 'moto-pneu', r, r, 0.18, [0, 0, 0], 'pneu', 20, false, [Math.PI / 2, 0, 0]);
    c.cilindro(wheel, 'moto-aro', r * 0.62, r * 0.62, 0.205, [0, 0, 0], 'metalClaro', 16, false, [Math.PI / 2, 0, 0]);
    c.toro(wheel, 'moto-disco-de-freio', r * 0.48, 0.022, [0, 0, 0.115], 'metal', [0, 0, 0], 24);
    c.esfera(wheel, 'moto-cubo', 0.075, [0, 0, 0.12], 'destaque', [1, 1, 0.55], 1);
    rodas.push(wheel);
  }
  c.tubo(c.raiz, 'moto-garfo-esquerdo', [0.53, 1.43, -0.12], [xF, y, -0.12], 0.042, 'metalClaro', 8);
  c.tubo(c.raiz, 'moto-garfo-direito', [0.53, 1.43, 0.12], [xF, y, 0.12], 0.042, 'metalClaro', 8);
  c.tubo(c.raiz, 'moto-balancim-traseiro', [xT, y, 0], [-0.12, 0.77, 0], 0.065, 'metal', 8);
  c.tubo(c.raiz, 'moto-quadro-principal', [-0.30, 0.68, 0], [0.34, 0.92, 0], 0.065, 'secundario', 8);
  c.cilindro(c.raiz, 'moto-bloco-eletrico', 0.22, 0.25, 0.48, [-0.02, 0.72, 0], 'metal', 12, false, [0, 0, Math.PI / 2]);
  c.caixaArredondada(c.raiz, 'moto-bateria-removivel', [0.52, 0.48, 0.46], [-0.10, 1.06, 0], 'destaque', [0, 0, 0], { bevelRadius: 0.09 });
  c.caixaArredondada(c.raiz, 'moto-tampa-bateria', [0.35, 0.11, 0.49], [-0.10, 1.34, 0], 'escuro', [0, 0, 0], { bevelRadius: 0.025 });
  c.caixaArredondada(c.raiz, 'moto-carenagem-frontal', [0.70, 0.70, d * 0.53], [0.42, 1.32, 0], 'primario', [0, 0, -0.21], { bevelRadius: 0.16 });
  c.esfera(c.raiz, 'moto-farol', 0.18, [0.80, 1.47, 0], 'luz', [0.60, 1, 1], 1);
  c.caixaArredondada(c.raiz, 'moto-assento', [0.88, 0.18, 0.42], [-0.28, 1.48, 0], 'escuro', [0, 0, 0.035], { bevelRadius: 0.065 });
  c.tubo(c.raiz, 'moto-haste-guidão', [0.44, 1.56, 0], [0.53, 1.86, 0], 0.035, 'metalClaro', 8);
  c.tubo(c.raiz, 'moto-guidão-transversal', [0.53, 1.86, -0.50], [0.53, 1.86, 0.50], 0.035, 'metal', 8);
  for (const lado of [-1, 1]) {
    c.cilindro(c.raiz, 'moto-retrovisor-haste', 0.025, 0.025, 0.25, [0.53, 1.97, lado * 0.39], 'metalClaro', 8, false, [0, 0, -0.34]);
    c.esfera(c.raiz, 'moto-retrovisor', 0.10, [0.58, 2.09, lado * 0.40], 'escuro', [0.60, 0.75, 0.35], 1);
    c.caixa(c.raiz, 'moto-pedaleira', [0.24, 0.065, 0.12], [-0.16, 0.64, lado * 0.31], 'metalClaro');
  }
  c.tuboCurvo(c.raiz, 'moto-cabo-de-freio', [[0.53, 1.83, 0.14], [0.45, 1.55, 0.17], [0.56, 1.24, 0.15], [0.75, 0.80, 0.14]], 0.018, 'escuro', 24, 6);
  c.animarCom((t) => rodas.forEach((wheel) => { wheel.rotation.z = t * 0.78; }));
  return c.finalizar();
}

export const CONSTRUTORES_VEICULOS = Object.freeze({
  onibus: construirOnibus,
  van: construirVan,
  coleta: construirColeta,
  bicicleta: construirBicicleta,
  moto: construirMoto,
});
