const molduraVazada = (c, pai, nome, largura, altura, posicao, material = 'escuro', espessura = 0.085, profundidade = 0.10) => {
  const [x, y, z] = posicao;
  c.caixaArredondada(pai, `${nome}-travessa-superior`, [largura, espessura, profundidade], [x, y + (altura - espessura) / 2, z], material);
  c.caixaArredondada(pai, `${nome}-travessa-inferior`, [largura, espessura, profundidade], [x, y - (altura - espessura) / 2, z], material);
  for (const lado of [-1, 1]) c.caixaArredondada(pai, `${nome}-montante-lateral-${lado}`, [espessura, altura - 2 * espessura, profundidade], [x + lado * (largura - espessura) / 2, y, z], material);
};

const frame = (c, pai, nome, largura, altura, posicao, { divisaoVertical = 0, divisaoHorizontal = 0 } = {}) => {
  const [x, y, z] = posicao;
  const espessura = Math.min(0.085, largura * 0.09, altura * 0.09);
  molduraVazada(c, pai, `${nome}-moldura`, largura, altura, posicao, 'escuro', espessura, 0.10);
  c.plano(pai, `${nome}-vidro`, largura - 2 * espessura, altura - 2 * espessura, [x, y, z + 0.052], 'vidro');
  if (divisaoVertical) c.caixaArredondada(pai, `${nome}-montante-central`, [0.045, altura - 2 * espessura, 0.07], [x, y, z + 0.09], 'claro');
  if (divisaoHorizontal) c.caixaArredondada(pai, `${nome}-travessa-central`, [largura - 2 * espessura, 0.045, 0.07], [x, y, z + 0.09], 'claro');
  c.caixaArredondada(pai, `${nome}-peitoril`, [largura + 0.12, 0.07, 0.16], [x, y - altura / 2 - 0.025, z + 0.015], 'destaque');
};

const entrada = (c, pai, nome, x, y, z, largura = 0.84, altura = 1.62) => {
  molduraVazada(c, pai, `${nome}-marco`, largura + 0.18, altura + 0.12, [x, y + altura / 2, z], 'claro', 0.09, 0.12);
  const folha = c.grupo(pai, `${nome}-folha-articulada-aberta`, [x - largura / 2 + 0.06, y + altura / 2, z + 0.10]);
  folha.rotation.y = -0.72;
  c.caixaArredondada(folha, `${nome}-folha`, [largura, altura, 0.075], [largura / 2, 0, 0], 'secundario');
  c.caixaArredondada(folha, `${nome}-visor`, [largura * 0.30, altura * 0.25, 0.035], [largura / 2, altura * 0.27, 0.045], 'vidro');
  c.esfera(folha, `${nome}-puxador`, 0.045, [largura * 0.79, -altura * 0.03, 0.065], 'metalClaro', [0.65, 0.65, 0.65], 1);
};

const telhadoDuasAguas = (c, pai, largura, profundidade, y, { elevacao = 0.56, beiral = 0.28, cor = 'escuro', numeroAguas = 2, corteAberto = false } = {}) => {
  const cobertura = c.grupo(pai, 'cobertura-duas-aguas');
  const meia = largura / 2 + beiral;
  const comprimento = Math.hypot(meia, elevacao);
  const angulo = Math.atan2(elevacao, meia);
  const profundidadeVista = corteAberto ? profundidade * 0.56 : profundidade + beiral * 1.7;
  const centroZ = corteAberto ? -profundidade * 0.22 : 0;
  for (const lado of [-1, 1]) {
    c.caixaArredondada(cobertura, `plano-inclinado-${lado < 0 ? 'esquerdo' : 'direito'}`,
      [comprimento, 0.16, profundidadeVista],
      [lado * meia / 2, y + elevacao / 2, centroZ], cor,
      [0, 0, lado < 0 ? angulo : -angulo]);
    c.caixaArredondada(cobertura, `testeira-${lado}`, [0.16, elevacao + 0.18, profundidade * (corteAberto ? 0.56 : 1) + 0.16],
      [lado * (largura / 2 + 0.02), y + elevacao / 2 - 0.03, centroZ], cor);
  }
  c.caixaArredondada(cobertura, 'cumeeira', [0.20, 0.20, profundidade * (corteAberto ? 0.56 : 1) + beiral * 1.8], [0, y + elevacao + 0.035, centroZ], 'metalClaro');
  const ripas = corteAberto ? 4 : 7;
  for (let i = 0; i < ripas; i++) {
    const proporcao = ripas === 1 ? 0.5 : i / (ripas - 1);
    const z = corteAberto ? -profundidade * 0.48 + proporcao * profundidade * 0.52 : -profundidade * 0.43 + proporcao * profundidade * 0.86;
    c.caixaArredondada(cobertura, 'ripa-visivel-da-cobertura', [largura + beiral * 1.5, 0.035, 0.055], [0, y + 0.08, z], 'metal');
  }
  if (numeroAguas > 2) {
    for (const x of [-largura * 0.24, largura * 0.24]) c.caixaArredondada(cobertura, 'claraboia-segmentada', [0.52, 0.09, profundidade * 0.43], [x, y + 0.28, centroZ], 'vidro', [0, 0, x < 0 ? angulo : -angulo]);
  }
  return cobertura;
};

function basePredio(c, nome, largura, altura, profundidade) {
  const espessura = 0.15;
  const alturaParede = altura - 0.50;
  const centroParedeY = 0.30 + alturaParede / 2;
  c.caixaArredondada(c.raiz, `${nome}-sapata-com-borda-arredondada`, [largura + 0.34, 0.20, profundidade + 0.34], [0, 0.10, 0], 'concreto', [0, 0, 0], { bevelRadius: 0.045 });
  c.caixaArredondada(c.raiz, `${nome}-baldrame`, [largura + 0.12, 0.20, profundidade + 0.12], [0, 0.30, 0], 'destaque', [0, 0, 0], { bevelRadius: 0.035 });
  // Maquete em corte: costas e lateral esquerda permanecem, enquanto as duas faces
  // voltadas para a câmera ficam abertas para revelar a circulação e o mobiliário.
  c.caixaArredondada(c.raiz, `${nome}-parede-traseira-corte`, [largura, alturaParede, espessura], [0, centroParedeY, -profundidade / 2 + espessura / 2], 'primario', [0, 0, 0], { bevelRadius: 0.045 });
  c.caixaArredondada(c.raiz, `${nome}-parede-lateral-esquerda-corte`, [espessura, alturaParede, profundidade], [-largura / 2 + espessura / 2, centroParedeY, 0], 'primario', [0, 0, 0], { bevelRadius: 0.035 });
  c.caixaArredondada(c.raiz, `${nome}-piso-interior-visivel`, [largura - 0.28, 0.11, profundidade - 0.28], [0, 0.44, 0], 'claro', [0, 0, 0], { bevelRadius: 0.025 });
  c.caixaArredondada(c.raiz, `${nome}-rodape-frontal`, [largura + 0.04, 0.13, 0.16], [0, 0.39, profundidade / 2 + 0.01], 'secundario', [0, 0, 0], { bevelRadius: 0.025 });
  for (const x of [-largura / 2 + 0.10, largura / 2 - 0.10]) {
    c.caixaArredondada(c.raiz, `${nome}-pilar-de-canto-aberto`, [0.18, alturaParede, 0.18], [x, centroParedeY, profundidade / 2 - 0.10], 'secundario', [0, 0, 0], { bevelRadius: 0.045 });
  }
  for (let i = 0; i < 3; i++) {
    const z = -profundidade * 0.34 + i * profundidade * 0.34;
    const x = largura / 2 + 0.06;
    c.tubo(c.raiz, `${nome}-condutor-pluvial-lateral`, [x, altura - 0.58, z], [x, 0.39, z], 0.045, 'metalClaro', 10);
  }
};

function mesaEscolar(c, nome, x, pisoY, z, tampo = 'claro') {
  const altura = 0.70;
  c.caixaArredondada(c.raiz, `${nome}-tampo-laminado`, [0.78, 0.075, 0.52], [x, pisoY + altura, z], tampo, [0, 0, 0], { bevelRadius: 0.035 });
  for (const dx of [-0.31, 0.31]) for (const dz of [-0.19, 0.19]) {
    c.tubo(c.raiz, `${nome}-pe-metalico`, [x + dx, pisoY + 0.08, z + dz], [x + dx, pisoY + altura - 0.04, z + dz], 0.025, 'metal', 8);
  }
  const cadeiraX = x + 0.48;
  const cadeiraZ = z - 0.36;
  c.caixaArredondada(c.raiz, `${nome}-cadeira-assento`, [0.42, 0.07, 0.42], [cadeiraX, pisoY + 0.48, cadeiraZ], 'secundario', [0, 0, 0], { bevelRadius: 0.05 });
  c.caixaArredondada(c.raiz, `${nome}-cadeira-encosto`, [0.42, 0.42, 0.07], [cadeiraX, pisoY + 0.72, cadeiraZ - 0.18], 'secundario', [-0.08, 0, 0], { bevelRadius: 0.05 });
  for (const dx of [-0.15, 0.15]) for (const dz of [-0.14, 0.14]) {
    c.tubo(c.raiz, `${nome}-cadeira-perna`, [cadeiraX + dx, pisoY + 0.07, cadeiraZ + dz], [cadeiraX + dx, pisoY + 0.45, cadeiraZ + dz], 0.018, 'metalClaro', 8);
  }
}

function quadroDidatico(c, nome, x, y, z, largura = 1.45, altura = 0.78) {
  c.caixaArredondada(c.raiz, `${nome}-moldura-de-madeira`, [largura + 0.12, altura + 0.12, 0.09], [x, y, z], 'secundario', [0, 0, 0], { bevelRadius: 0.035 });
  c.caixaArredondada(c.raiz, `${nome}-superficie-ardosia`, [largura, altura, 0.025], [x, y, z + 0.06], 'escuro', [0, 0, 0], { bevelRadius: 0.018 });
  c.caixaArredondada(c.raiz, `${nome}-trilho-de-giz`, [largura * 0.55, 0.055, 0.08], [x, y - altura / 2 - 0.08, z + 0.08], 'metalClaro', [0, 0, 0], { bevelRadius: 0.02 });
  for (let i = 0; i < 3; i++) c.caixaArredondada(c.raiz, `${nome}-marca-de-giz`, [0.28, 0.025, 0.018], [x - largura * 0.24 + i * 0.18, y + 0.18 - i * 0.16, z + 0.083], i === 1 ? 'agua' : 'claro', [0, 0, -0.06], { bevelRadius: 0.008 });
}

function construirEscola(c) {
  const [w, h, d] = c.ficha.dimensoes;
  basePredio(c, 'escola-comunitaria', w, h, d);
  const yFrente = d / 2 + 0.07;
  // As duas meias-lajes formam uma galeria aberta: dá para ler os dois pavimentos e a escada.
  for (const lado of [-1, 1]) {
    const x = lado * w * 0.29;
    c.caixaArredondada(c.raiz, `escola-mezanino-corte-lateral-${lado}`, [w * 0.40, 0.16, d * 0.48], [x, 1.98, -d * 0.18], 'concreto', [0, 0, 0], { bevelRadius: 0.035 });
    c.tubo(c.raiz, 'guarda-corpo-do-piso-superior', [x, 2.08, d * 0.09], [x + lado * 0.66, 2.08, d * 0.09], 0.022, 'metalClaro', 8);
  }
  for (let degrau = 0; degrau < 7; degrau++) {
    c.caixaArredondada(c.raiz, `escola-escada-degrau-${degrau + 1}`, [0.82, 0.10, 0.32], [0.05, 0.57 + degrau * 0.20, 1.12 - degrau * 0.25], 'destaque', [0, 0, 0], { bevelRadius: 0.03 });
  }
  c.tubo(c.raiz, 'corrimao-da-escada-interno', [0.48, 0.72, 1.18], [0.48, 2.05, -0.48], 0.028, 'metalClaro', 10);
  for (const pisoY of [0.50, 2.06]) {
    const zSala = pisoY < 1 ? 0.68 : -0.42;
    mesaEscolar(c, pisoY < 1 ? 'escola-sala-aula-terreo-1' : 'escola-sala-aula-superior-1', -1.72, pisoY, zSala);
    mesaEscolar(c, pisoY < 1 ? 'escola-sala-aula-terreo-2' : 'escola-sala-aula-superior-2', -0.90, pisoY, pisoY < 1 ? zSala - 0.10 : zSala - 0.72, 'destaque');
    mesaEscolar(c, pisoY < 1 ? 'escola-sala-aula-terreo-3' : 'escola-sala-aula-superior-3', 1.66, pisoY, zSala, 'secundario');
    quadroDidatico(c, pisoY < 1 ? 'escola-lousa-terreo' : 'escola-lousa-superior', -1.58, pisoY + 0.88, -d / 2 + 0.28, 1.30, 0.62);
    c.caixaArredondada(c.raiz, `escola-armario-${pisoY}`, [0.48, 1.05, 0.42], [2.42, pisoY + 0.58, -0.92], 'secundario', [0, 0, 0], { bevelRadius: 0.055 });
    for (let prateleira = 0; prateleira < 3; prateleira++) c.caixaArredondada(c.raiz, `escola-nicho-do-armario-${pisoY}-${prateleira}`, [0.50, 0.035, 0.44], [2.42, pisoY + 0.28 + prateleira * 0.30, -0.90], 'metalClaro', [0, 0, 0], { bevelRadius: 0.012 });
  }
  for (let andar = 0; andar < 2; andar++) {
    const y = andar === 0 ? 1.25 : 2.73;
    for (let i = 0; i < 4; i++) {
      const x = -w * 0.37 + i * w * 0.245;
      if (andar === 0 && i === 2) continue;
      frame(c, c.raiz, `sala-${andar + 1}-janela-${i + 1}`, 0.74, 0.70, [x, y, yFrente], { divisaoVertical: 1, divisaoHorizontal: 1 });
      if (andar === 1 && i % 2 === 0) {
        c.caixa(c.raiz, 'brise-solar-curto', [0.94, 0.075, 0.22], [x, y - 0.48, yFrente + 0.02], 'destaque');
      }
    }
  }
  entrada(c, c.raiz, 'acesso-principal-da-escola', w * 0.12, 0.40, yFrente, 0.88, 1.39);
  c.caixa(c.raiz, 'placa-da-escola-sem-texto', [1.70, 0.42, 0.10], [-w * 0.20, 3.18, yFrente], 'escuro');
  c.caixa(c.raiz, 'placa-acento', [1.40, 0.075, 0.035], [-w * 0.20, 3.19, yFrente + 0.075], 'destaque');
  c.caixa(c.raiz, 'marquise-do-acesso', [1.75, 0.14, 0.76], [w * 0.12, 2.02, yFrente + 0.23], 'secundario');
  for (const x of [w * 0.12 - 0.65, w * 0.12 + 0.65]) c.tubo(c.raiz, 'pilar-da-marquise', [x, 0.42, yFrente + 0.45], [x, 1.96, yFrente + 0.45], 0.055, 'metalClaro', 10);
  c.caixa(c.raiz, 'rampa-escolar-acessivel', [1.35, 0.12, 1.56], [w * 0.30, 0.48, d / 2 + 0.92], 'concreto', [0, 0, -0.20]);
  for (const x of [w * 0.30 - 0.60, w * 0.30 + 0.60]) {
    c.tubo(c.raiz, 'guarda-corpo-da-rampa', [x, 0.42, d / 2 + 0.28], [x, 0.92, d / 2 + 1.58], 0.028, 'metalClaro', 8);
  }
  telhadoDuasAguas(c, c.raiz, w, d, 3.24, { elevacao: 0.48, beiral: 0.26, cor: 'escuro', corteAberto: true });
  return c.finalizar();
}

function construirBiblioteca(c) {
  const [w, h, d] = c.ficha.dimensoes;
  basePredio(c, 'biblioteca-de-bairro', w, h, d);
  const z = d / 2 + 0.08;
  // Janela em maquete aberta: duas folhas laterais preservam a fachada e deixam o salão legível.
  molduraVazada(c, c.raiz, 'biblioteca-fachada-envidracada-marco', w * 0.63, h * 0.56, [-w * 0.10, 1.98, z], 'escuro', 0.12, 0.12);
  c.plano(c.raiz, 'biblioteca-fachada-envidracada-lateral-esquerda', 0.52, h * 0.56 - 0.16, [-w * 0.36, 1.98, z + 0.08], 'vidro');
  c.plano(c.raiz, 'biblioteca-fachada-envidracada-lateral-direita', 0.38, h * 0.56 - 0.16, [w * 0.18, 1.98, z + 0.08], 'vidro');
  for (let i = 0; i < 4; i++) {
    const x = -w * 0.38 + i * w * 0.185;
    c.caixa(c.raiz, 'estante-ao-fundo-da-vitrine', [0.07, 1.47, 0.26], [x, 1.89, z - 0.16], 'destaque');
    for (let shelf = 0; shelf < 4; shelf++) {
      c.caixa(c.raiz, 'prateleira-visivel', [0.13, 0.04, 0.34], [x, 1.34 + shelf * 0.34, z - 0.10], 'metalClaro');
      for (let book = 0; book < 3; book++) {
        const colors = ['alerta', 'vegetacao', 'secundario'];
        c.caixa(c.raiz, 'lombada-de-livro', [0.045, 0.18 + (book % 2) * 0.05, 0.07], [x - 0.05 + book * 0.052, 1.47 + shelf * 0.34, z - 0.055], colors[(book + shelf) % 3]);
      }
    }
  }
  for (let i = 0; i < 5; i++) {
    const x = -w * 0.41 + i * w * 0.1575;
    c.caixaArredondada(c.raiz, 'montante-vertical-da-vitrine', [0.055, h * 0.56, 0.10], [x, 1.98, z + 0.09], 'claro');
  }
  c.caixa(c.raiz, 'verga-da-vitrine', [w * 0.64, 0.065, 0.10], [-w * 0.10, 1.98, z + 0.09], 'claro');
  frame(c, c.raiz, 'janela-de-consulta-da-biblioteca', 0.76, 0.66, [w * 0.35, 2.25, z], { divisaoVertical: 1 });
  entrada(c, c.raiz, 'porta-da-biblioteca', w * 0.35, 0.40, z, 0.68, 1.72);
  c.caixa(c.raiz, 'beiral-brise-da-biblioteca', [w + 0.55, 0.15, 0.68], [0, 3.68, d / 2 + 0.22], 'secundario');
  for (let i = 0; i < 8; i++) c.caixa(c.raiz, 'lamina-do-brise', [0.045, 0.48, 0.055], [-w * 0.48 + i * w * 0.137, 3.36, d / 2 + 0.53], 'metalClaro', [0.17, 0, 0]);
  c.caixa(c.raiz, 'placa-biblioteca', [1.35, 0.34, 0.10], [-w * 0.26, 3.25, z], 'escuro');
  for (let i = 0; i < 3; i++) c.caixa(c.raiz, 'marca-de-livro-geometrica', [0.18, 0.075, 0.03], [-w * 0.26 + (i - 1) * 0.25, 3.27, z + 0.07], i === 1 ? 'destaque' : 'agua');
  c.caixaArredondada(c.raiz, 'marquise-baixa-da-biblioteca', [1.0, 0.10, 0.64], [w * 0.35, 2.18, z + 0.28], 'destaque');
  // Salão de leitura aberto: mesas, cadeiras, terminal e estantes ficam em primeiro plano.
  const zSala = 0.72;
  for (const [mesa, x] of [['silencio', -1.22], ['consulta', 0.82]]) {
    c.caixaArredondada(c.raiz, `biblioteca-mesa-${mesa}-tampo`, [1.12, 0.09, 0.66], [x, 1.02, zSala], 'destaque', [0, 0, 0], { bevelRadius: 0.055 });
    for (const dx of [-0.42, 0.42]) for (const dz of [-0.23, 0.23]) c.tubo(c.raiz, `biblioteca-mesa-${mesa}-pe`, [x + dx, 0.49, zSala + dz], [x + dx, 0.98, zSala + dz], 0.025, 'metal', 8);
    for (const lado of [-1, 1]) {
      const cadeiraX = x + lado * 0.68;
      c.caixaArredondada(c.raiz, `biblioteca-cadeira-${mesa}-assento-${lado}`, [0.42, 0.07, 0.42], [cadeiraX, 0.88, zSala], 'secundario', [0, 0, 0], { bevelRadius: 0.045 });
      c.caixaArredondada(c.raiz, `biblioteca-cadeira-${mesa}-encosto-${lado}`, [0.42, 0.38, 0.07], [cadeiraX, 1.10, zSala - 0.18], 'secundario', [0, 0, 0], { bevelRadius: 0.045 });
      for (const dx of [-0.14, 0.14]) c.tubo(c.raiz, `biblioteca-cadeira-${mesa}-perna-${lado}`, [cadeiraX + dx, 0.49, zSala], [cadeiraX + dx, 0.85, zSala], 0.018, 'metalClaro', 8);
    }
  }
  c.caixaArredondada(c.raiz, 'biblioteca-terminal-de-consulta', [0.54, 0.34, 0.07], [0.82, 1.25, zSala + 0.18], 'escuro', [0, 0, 0], { bevelRadius: 0.04 });
  c.caixa(c.raiz, 'biblioteca-tela-do-terminal', [0.45, 0.24, 0.025], [0.82, 1.26, zSala + 0.225], 'agua');
  for (let estante = 0; estante < 3; estante++) {
    const x = -w * 0.36 + estante * 1.85;
    c.caixaArredondada(c.raiz, `biblioteca-estante-interior-${estante + 1}`, [1.10, 1.56, 0.30], [x, 1.26, -d / 2 + 0.28], 'secundario', [0, 0, 0], { bevelRadius: 0.035 });
    for (let prateleira = 0; prateleira < 4; prateleira++) {
      c.caixaArredondada(c.raiz, `biblioteca-prateleira-interior-${estante + 1}-${prateleira + 1}`, [0.96, 0.045, 0.36], [x, 0.68 + prateleira * 0.36, -d / 2 + 0.43], 'metalClaro', [0, 0, 0], { bevelRadius: 0.014 });
      for (let livro = 0; livro < 5; livro++) c.caixaArredondada(c.raiz, `biblioteca-livro-interior-${estante + 1}-${prateleira + 1}-${livro + 1}`, [0.11, 0.22 + (livro % 2) * 0.04, 0.09], [x - 0.39 + livro * 0.19, 0.81 + prateleira * 0.36, -d / 2 + 0.49], ['alerta', 'destaque', 'agua', 'vegetacao'][livro % 4], [0, 0, (livro % 2 ? 1 : -1) * 0.035], { bevelRadius: 0.012 });
    }
  }
  c.caixaArredondada(c.raiz, 'biblioteca-luminaria-pendente-base', [0.62, 0.055, 0.38], [-0.12, 3.54, 0.10], 'metalClaro', [0, 0, 0], { bevelRadius: 0.035 });
  c.esfera(c.raiz, 'biblioteca-luminaria-difusor', 0.19, [-0.12, 3.42, 0.10], 'luz', [1.5, 0.45, 1.1], 1);
  c.caixaArredondada(c.raiz, 'cobertura-plana-corte-traseiro', [w + 0.22, 0.18, d * 0.40], [0, h - 0.16, -d * 0.30], 'escuro', [0, 0, 0], { bevelRadius: 0.045 });
  c.caixaArredondada(c.raiz, 'claraboia-de-leitura', [w * 0.30, 0.08, d * 0.20], [-w * 0.12, h - 0.05, -d * 0.28], 'vidro');
  return c.finalizar();
}

function construirUnidadeSaude(c) {
  const [w, h, d] = c.ficha.dimensoes;
  basePredio(c, 'unidade-de-saude', w, h, d);
  const z = d / 2 + 0.07;
  for (let i = 0; i < 3; i++) {
    const x = -w * 0.34 + i * w * 0.34;
    if (i === 1) continue;
    frame(c, c.raiz, `consultorio-janela-${i + 1}`, 0.82, 0.88, [x, 2.14, z], { divisaoVertical: 1, divisaoHorizontal: 1 });
  }
  entrada(c, c.raiz, 'entrada-clinica', 0, 0.40, z, 0.78, 1.76);
  c.caixa(c.raiz, 'cobertura-do-acesso', [1.88, 0.14, 1.0], [0, 2.16, z + 0.34], 'secundario');
  for (const x of [-0.77, 0.77]) c.tubo(c.raiz, 'pilar-do-acesso', [x, 0.40, z + 0.60], [x, 2.14, z + 0.60], 0.055, 'metalClaro', 10);
  // Símbolo médico geométrico: duas barras simples, sem depender de texto pequeno.
  c.caixa(c.raiz, 'placa-clinica', [0.72, 0.72, 0.11], [-w * 0.36, 3.04, z], 'claro');
  c.caixa(c.raiz, 'cruz-medica-vertical', [0.16, 0.48, 0.07], [-w * 0.36, 3.04, z + 0.08], 'alerta');
  c.caixa(c.raiz, 'cruz-medica-horizontal', [0.48, 0.16, 0.07], [-w * 0.36, 3.04, z + 0.08], 'alerta');
  c.caixa(c.raiz, 'rampa-da-clinica', [1.42, 0.13, 1.70], [w * 0.32, 0.47, d / 2 + 0.93], 'concreto', [0, 0, -0.16]);
  for (const x of [w * 0.32 - 0.67, w * 0.32 + 0.67]) {
    c.tubo(c.raiz, 'corrimao-acessivel', [x, 0.39, d / 2 + 0.22], [x, 0.86, d / 2 + 1.68], 0.028, 'metalClaro', 8);
  }
  for (let i = 0; i < 5; i++) c.caixa(c.raiz, 'friso-de-privacidade', [0.055, 0.10, 0.15], [-w * 0.06 + i * 0.22, 2.92, z + 0.04], i % 2 ? 'metalClaro' : 'destaque');
  c.caixaArredondada(c.raiz, 'marquise-clinica', [w + 0.40, 0.17, 0.55], [0, 3.50, 0], 'claro');
  c.caixaArredondada(c.raiz, 'cobertura-tecnica-corte-traseiro', [w + 0.10, 0.20, d * 0.40], [0, h - 0.14, -d * 0.30], 'secundario', [0, 0, 0], { bevelRadius: 0.045 });
  for (let i = 0; i < 3; i++) c.cilindro(c.raiz, 'exaustor-de-cobertura', 0.16, 0.20, 0.18, [-w * 0.28 + i * w * 0.28, h + 0.04, -d * 0.28], 'metal', 12);
  // Consultório e recepção em corte, com mobiliário clínico identificável em escala de tela.
  c.caixaArredondada(c.raiz, 'clinica-balcao-de-recepcao', [1.52, 0.88, 0.48], [-1.46, 0.95, 0.50], 'secundario', [0, 0, 0], { bevelRadius: 0.07 });
  c.caixaArredondada(c.raiz, 'clinica-tampo-da-recepcao', [1.66, 0.10, 0.58], [-1.46, 1.42, 0.50], 'claro', [0, 0, 0], { bevelRadius: 0.045 });
  c.caixaArredondada(c.raiz, 'clinica-monitor-da-recepcao', [0.48, 0.34, 0.07], [-1.50, 1.67, 0.31], 'escuro', [0, 0, 0], { bevelRadius: 0.035 });
  c.caixa(c.raiz, 'clinica-tela-do-monitor', [0.38, 0.23, 0.025], [-1.50, 1.68, 0.27], 'agua');
  for (let espera = 0; espera < 3; espera++) {
    const x = -0.62 + espera * 0.74;
    c.caixaArredondada(c.raiz, `clinica-cadeira-de-espera-${espera + 1}-assento`, [0.54, 0.11, 0.48], [x, 0.78, 0.83], 'destaque', [0, 0, 0], { bevelRadius: 0.07 });
    c.caixaArredondada(c.raiz, `clinica-cadeira-de-espera-${espera + 1}-encosto`, [0.54, 0.48, 0.10], [x, 1.05, 1.00], 'secundario', [0.08, 0, 0], { bevelRadius: 0.06 });
    for (const dx of [-0.20, 0.20]) c.tubo(c.raiz, `clinica-cadeira-de-espera-${espera + 1}-pe`, [x + dx, 0.49, 0.82], [x + dx, 0.74, 0.82], 0.022, 'metal', 8);
  }
  c.caixaArredondada(c.raiz, 'clinica-maca-de-exame-colchao', [1.48, 0.20, 0.66], [1.35, 0.93, -0.42], 'claro', [0, 0, 0], { bevelRadius: 0.10 });
  c.caixaArredondada(c.raiz, 'clinica-maca-de-exame-estrutura', [1.26, 0.14, 0.48], [1.35, 0.74, -0.42], 'metalClaro', [0, 0, 0], { bevelRadius: 0.035 });
  for (const dx of [-0.51, 0.51]) c.tubo(c.raiz, 'clinica-maca-perna', [1.35 + dx, 0.51, -0.42], [1.35 + dx, 0.72, -0.42], 0.03, 'metal', 8);
  c.caixaArredondada(c.raiz, 'clinica-cabinet-de-instrumentos', [0.66, 1.45, 0.48], [2.22, 1.22, -1.10], 'claro', [0, 0, 0], { bevelRadius: 0.065 });
  for (let gaveta = 0; gaveta < 3; gaveta++) c.caixaArredondada(c.raiz, `clinica-gaveta-${gaveta + 1}`, [0.48, 0.26, 0.045], [2.22, 0.82 + gaveta * 0.35, -0.83], gaveta === 1 ? 'agua' : 'secundario', [0, 0, 0], { bevelRadius: 0.03 });
  c.caixaArredondada(c.raiz, 'clinica-divisoria-de-privacidade', [0.10, 1.62, 1.10], [0.36, 1.28, -0.95], 'vidro', [0, 0, 0], { bevelRadius: 0.035 });
  c.caixaArredondada(c.raiz, 'clinica-luminaria-de-consultorio', [0.72, 0.055, 0.35], [1.35, 3.18, -0.25], 'metalClaro', [0, 0, 0], { bevelRadius: 0.03 });
  c.esfera(c.raiz, 'clinica-difusor-luminaria', 0.18, [1.35, 3.08, -0.25], 'luz', [1.6, 0.38, 1], 1);
  return c.finalizar();
}

function construirMercado(c) {
  const [w, h, d] = c.ficha.dimensoes;
  c.caixaArredondada(c.raiz, 'mercado-sapata', [w + 0.40, 0.22, d + 0.38], [0, 0.11, 0], 'concreto', [0, 0, 0], { bevelRadius: 0.05 });
  c.caixaArredondada(c.raiz, 'mercado-plataforma', [w, 0.24, d], [0, 0.34, 0], 'destaque', [0, 0, 0], { bevelRadius: 0.045 });
  const hParede = h - 1.14;
  // Pórticos abertos: vãos grandes tornam o pavilhão distinto de um edifício escolar.
  for (let i = 0; i < 7; i++) {
    const x = -w * 0.47 + i * w * 0.157;
    c.tubo(c.raiz, 'pilar-de-ferro-do-mercado', [x, 0.46, d * 0.42], [x, hParede, d * 0.42], 0.085, 'metal', 12);
    c.tubo(c.raiz, 'pilar-traseiro-do-mercado', [x, 0.46, -d * 0.42], [x, hParede, -d * 0.42], 0.085, 'metal', 12);
    c.tubo(c.raiz, 'tesoura-transversal', [x, hParede - 0.04, -d * 0.42], [x, hParede + 0.64, 0], 0.065, 'metalClaro', 10);
    c.tubo(c.raiz, 'tesoura-transversal', [x, hParede + 0.64, 0], [x, hParede - 0.04, d * 0.42], 0.065, 'metalClaro', 10);
  }
  telhadoDuasAguas(c, c.raiz, w, d, hParede, { elevacao: 0.68, beiral: 0.34, cor: 'secundario', numeroAguas: 3, corteAberto: true });
  for (let fila = 0; fila < 2; fila++) {
    const z = fila === 0 ? 0.72 : -0.72;
    for (let i = 0; i < 4; i++) {
      const x = -w * 0.34 + i * w * 0.225;
      c.caixaArredondada(c.raiz, 'banca-modular', [1.18, 0.70, 0.82], [x, 0.72, z], fila ? 'secundario' : 'destaque', [0, 0, 0], { bevelRadius: 0.065 });
      c.caixaArredondada(c.raiz, 'balcao-da-banca', [1.28, 0.10, 0.92], [x, 1.12, z], 'claro', [0, 0, 0], { bevelRadius: 0.045 });
    }
  }
  c.caixaArredondada(c.raiz, 'mercado-corredor-central-de-pedras', [w * 0.94, 0.035, 0.48], [0, 0.485, 0.02], 'concreto', [0, 0, 0], { bevelRadius: 0.025 });
  for (let luminaria = 0; luminaria < 3; luminaria++) {
    const x = -2.25 + luminaria * 2.25;
    c.tubo(c.raiz, 'mercado-cabo-pendente', [x, hParede + 0.38, -0.10], [x, hParede - 0.12, -0.10], 0.018, 'metal', 8);
    c.cilindro(c.raiz, 'mercado-campana-de-luz', 0.20, 0.29, 0.16, [x, hParede - 0.18, -0.10], 'metalClaro', 10);
    c.esfera(c.raiz, 'mercado-difusor-quente', 0.095, [x, hParede - 0.30, -0.10], 'luz', [1, 0.55, 1], 1);
  }
  for (let fila = 0; fila < 2; fila++) {
    const z = fila === 0 ? 0.72 : -0.72;
    for (let banca = 0; banca < 4; banca++) {
      const x = -w * 0.34 + banca * w * 0.225;
      c.caixaArredondada(c.raiz, `mercado-cesto-de-frutas-${fila}-${banca}`, [0.72, 0.22, 0.52], [x, 1.24, z], 'secundario', [0, 0, 0], { bevelRadius: 0.04 });
      for (let produto = 0; produto < 3; produto++) c.esfera(c.raiz, `mercado-fruta-exposta-${fila}-${banca}-${produto}`, 0.10, [x - 0.22 + produto * 0.22, 1.40, z + 0.02], ['alerta', 'vegetacaoClara', 'destaque'][produto], [1, 0.8, 1], 1);
    }
  }
  const anguloTelhado = Math.atan2(0.68, w / 2 + 0.34);
  for (const lado of [-1, 1]) {
    const x = lado * 2.35;
    const y = hParede + 0.68 * (1 - Math.abs(x) / (w / 2 + 0.34)) + 0.035;
    const painel = c.grupo(c.raiz, `mercado-arranjo-solar-${lado < 0 ? 'esquerdo' : 'direito'}`, [x, y, -0.98]);
    painel.rotation.z = lado < 0 ? anguloTelhado : -anguloTelhado;
    c.caixaArredondada(painel, 'placa-solar-do-mercado', [1.55, 0.055, 0.58], [0, 0, 0], 'escuro', [0, 0, 0], { bevelRadius: 0.025 });
    for (let celula = 0; celula < 4; celula++) c.caixa(painel, 'celula-fotovoltaica-do-mercado', [0.34, 0.018, 0.48], [-0.57 + celula * 0.38, 0.037, 0], 'agua');
  }
  c.caixa(c.raiz, 'placa-central-do-mercado', [1.86, 0.42, 0.12], [0, hParede - 0.42, d * 0.44], 'escuro');
  c.caixa(c.raiz, 'friso-da-placa-central', [1.48, 0.065, 0.04], [0, hParede - 0.42, d * 0.44 + 0.09], 'destaque');
  return c.finalizar();
}

function construirEstacaoElevatoria(c) {
  const [w, h, d] = c.ficha.dimensoes;
  basePredio(c, 'casa-estacao-elevatoria', w, h, d);
  const z = d / 2 + 0.07;
  entrada(c, c.raiz, 'porta-tecnica-dupla', -w * 0.24, 0.42, z, 1.34, 1.85);
  c.caixaArredondada(c.raiz, 'janela-de-inspecao-da-estacao', [1.15, 0.70, 0.10], [w * 0.27, 2.12, z], 'escuro');
  c.caixa(c.raiz, 'vidro-de-inspecao', [0.99, 0.54, 0.04], [w * 0.27, 2.12, z + 0.07], 'vidro');
  c.caixaArredondada(c.raiz, 'grade-de-ventilacao', [0.70, 0.42, 0.09], [-w * 0.20, 2.82, z], 'metal');
  for (let i = 0; i < 6; i++) c.caixaArredondada(c.raiz, 'aleta-da-grade', [0.055, 0.35, 0.08], [-w * 0.20 - 0.28 + i * 0.112, 2.82, z + 0.05], 'metalClaro');
  c.caixaArredondada(c.raiz, 'platibanda-corte-apenas-no-fundo', [w + 0.26, 0.22, d * 0.40], [0, h - 0.16, -d * 0.30], 'escuro', [0, 0, 0], { bevelRadius: 0.045 });
  c.caixaArredondada(c.raiz, 'grelha-de-ventilacao-superior', [1.20, 0.10, 0.72], [w * 0.24, h + 0.06, -d * 0.30], 'metal');
  for (let i = 0; i < 3; i++) c.cilindro(c.raiz, 'exaustor-da-estacao', 0.22, 0.29, 0.34, [-w * 0.28 + i * w * 0.28, h + 0.24, -d * 0.30], 'metalClaro', 14);
  // Coletores externos no lado aberto da maquete, com flanges, by-pass e volantes acessíveis.
  const zExternas = d / 2 + 0.32;
  for (const x of [-w * 0.30, w * 0.30]) {
    c.cilindro(c.raiz, 'coluna-externa-da-estacao', 0.22, 0.22, 1.44, [x, 0.96, zExternas], 'metal', 18);
    c.toro(c.raiz, 'flange-da-coluna-externa', 0.25, 0.045, [x, 0.54, zExternas], 'metalClaro', [Math.PI / 2, 0, 0], 20);
    c.tubo(c.raiz, 'cotovelo-de-recalque', [x, 1.66, zExternas], [x, 2.48, zExternas], 0.16, 'metal', 12);
    c.caixaArredondada(c.raiz, 'volante-de-valvula', [0.42, 0.055, 0.055], [x, 1.18, d / 2 + 0.58], 'destaque', [0, 0, 0], { bevelRadius: 0.018 });
    c.tubo(c.raiz, 'haste-de-volante', [x, 1.18, d / 2 + 0.34], [x, 1.18, d / 2 + 0.56], 0.035, 'metalClaro', 10);
  }
  c.tuboCurvo(c.raiz, 'coletor-de-saida-da-estacao', [[-w * 0.30, 2.48, zExternas], [-w * 0.30, 2.58, zExternas], [0, 2.58, zExternas], [w * 0.30, 2.58, zExternas], [w * 0.30, 2.48, zExternas]], 0.10, 'metalClaro', 30, 8);
  // Sala de máquinas aberta: duas bombas, linha de recalque, válvulas e painel de operação.
  c.caixaArredondada(c.raiz, 'estacao-skid-interior-das-bombas', [2.82, 0.15, 1.84], [0, 0.55, -0.12], 'concreto', [0, 0, 0], { bevelRadius: 0.045 });
  for (const x of [-0.76, 0.76]) {
    c.caixaArredondada(c.raiz, 'estacao-base-de-bomba', [1.12, 0.12, 0.76], [x, 0.69, -0.08], 'metalClaro', [0, 0, 0], { bevelRadius: 0.035 });
    c.cilindro(c.raiz, 'estacao-motor-eletrico', 0.27, 0.27, 0.62, [x, 1.02, -0.54], 'metal', 14, false, [Math.PI / 2, 0, 0]);
    c.toro(c.raiz, 'estacao-grade-traseira-do-motor', 0.22, 0.025, [x, 1.02, -0.86], 'metalClaro', [Math.PI / 2, 0, 0], 16);
    c.tubo(c.raiz, 'estacao-eixo-do-motor', [x, 1.02, -0.22], [x, 1.02, 0.02], 0.095, 'metalClaro', 10);
    c.esfera(c.raiz, 'estacao-voluta-da-bomba', 0.39, [x, 1.04, 0.25], 'primario', [0.88, 0.88, 0.78], 1);
    c.cilindro(c.raiz, 'estacao-bocal-de-descarga', 0.16, 0.16, 0.18, [x, 1.31, 0.25], 'metalClaro', 14);
    c.toro(c.raiz, 'estacao-flange-de-descarga', 0.19, 0.035, [x, 1.43, 0.25], 'metalClaro', [Math.PI / 2, 0, 0], 18);
    c.cilindro(c.raiz, 'estacao-valvula-de-isolamento', 0.14, 0.14, 0.30, [x, 1.62, 0.25], 'destaque', 12);
    c.tubo(c.raiz, 'estacao-haste-de-valvula', [x, 1.77, 0.25], [x, 1.96, 0.25], 0.035, 'metalClaro', 8);
    c.caixaArredondada(c.raiz, 'estacao-volante-da-valvula', [0.34, 0.045, 0.045], [x, 1.91, 0.25], 'metalClaro', [0, 0, 0], { bevelRadius: 0.016 });
    c.tubo(c.raiz, 'estacao-coluna-de-recalque', [x, 1.72, 0.25], [x, 2.48, 0.25], 0.085, 'agua', 12);
  }
  c.tubo(c.raiz, 'estacao-coletor-interno-horizontal', [-0.76, 2.48, 0.25], [0.76, 2.48, 0.25], 0.095, 'agua', 12);
  c.caixaArredondada(c.raiz, 'estacao-quadro-eletrico-interno', [0.72, 1.22, 0.40], [1.88, 1.36, -1.55], 'secundario', [0, 0, 0], { bevelRadius: 0.07 });
  c.caixa(c.raiz, 'estacao-tela-do-quadro-eletrico', [0.45, 0.32, 0.035], [1.88, 1.55, -1.33], 'agua');
  for (let indicador = 0; indicador < 3; indicador++) c.esfera(c.raiz, `estacao-indicador-do-painel-${indicador + 1}`, 0.055, [1.62 + indicador * 0.26, 1.13, -1.32], ['vegetacao', 'destaque', 'alerta'][indicador], [1, 0.72, 0.42], 1);
  c.tubo(c.raiz, 'estacao-leito-de-cabos', [1.88, 2.02, -1.28], [1.88, 2.52, -1.28], 0.035, 'metalClaro', 8);
  c.caixaArredondada(c.raiz, 'painel-eletrico-de-apoio', [0.78, 1.18, 0.16], [w * 0.15, 1.03, z + 0.16], 'secundario', [0, 0, 0], { bevelRadius: 0.06 });
  for (let i = 0; i < 3; i++) c.esfera(c.raiz, 'sinaleiro-de-estado', 0.075, [w * 0.15 - 0.22 + i * 0.22, 1.30, z + 0.27], ['vegetacao', 'destaque', 'alerta'][i], [1, 1, 0.55], 1);
  return c.finalizar();
}

export const CONSTRUTORES_EDIFICIOS = Object.freeze({
  escola: construirEscola,
  biblioteca: construirBiblioteca,
  saude: construirUnidadeSaude,
  mercado: construirMercado,
  estacao: construirEstacaoElevatoria,
});
