import { aplicarContornosToon } from '../narrativa/modelos/contorno.mjs';

const padraoPbr = { roughness: 0.72, metalness: 0.02 };

function material(T, cor, extras = {}) {
  return new T.MeshStandardMaterial({ color: cor, ...padraoPbr, ...extras });
}

function vidro(T, cor = '#d9f4fb') {
  return new T.MeshPhysicalMaterial({
    color: cor,
    roughness: 0.12,
    metalness: 0.08,
    transparent: true,
    opacity: 0.22,
    transmission: 0.42,
    thickness: 0.07,
    ior: 1.47,
    clearcoat: 1,
    clearcoatRoughness: 0.08,
    envMapIntensity: 1.35,
    side: T.DoubleSide,
    depthWrite: false,
  });
}

function caixa(T, pai, nome, tamanho, posicao, mat, rotacao = [0, 0, 0]) {
  const mesh = new T.Mesh(new T.BoxGeometry(...tamanho), mat);
  mesh.name = nome;
  mesh.position.set(...posicao);
  mesh.rotation.set(...rotacao);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  pai.add(mesh);
  return mesh;
}

function esfera(T, pai, nome, escala, posicao, mat, segmentos = 20) {
  const mesh = new T.Mesh(new T.SphereGeometry(1, segmentos, Math.max(12, Math.floor(segmentos * 0.7))), mat);
  mesh.name = nome;
  mesh.scale.set(...escala);
  mesh.position.set(...posicao);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  pai.add(mesh);
  return mesh;
}

function cilindro(T, pai, nome, raioTopo, raioBase, altura, posicao, mat, lados = 20, rotacao = [0, 0, 0]) {
  const mesh = new T.Mesh(new T.CylinderGeometry(raioTopo, raioBase, altura, lados), mat);
  mesh.name = nome;
  mesh.position.set(...posicao);
  mesh.rotation.set(...rotacao);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  pai.add(mesh);
  return mesh;
}

function tubo(T, pai, nome, inicio, fim, raio, mat, lados = 10) {
  const a = new T.Vector3(...inicio);
  const b = new T.Vector3(...fim);
  const v = b.clone().sub(a);
  const mesh = new T.Mesh(new T.CylinderGeometry(raio, raio, v.length(), lados), mat);
  mesh.name = nome;
  mesh.position.copy(a).add(b).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize());
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  pai.add(mesh);
  return mesh;
}

function contorno(T, grupo, opcoes = {}) {
  const resultado = aplicarContornosToon(T, grupo, {
    color: '#11151b',
    thickness: 0.018,
    minDimension: 0.085,
    maxMeshes: 180,
    ...opcoes,
  });
  grupo.userData.contornosToon = resultado.outlines.length;
  return resultado;
}

function criarPlaca(T, texto, fundo = '#244f4b', letras = '#f8e4bd') {
  if (typeof document === 'undefined') return material(T, fundo, { roughness: 0.55 });
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = fundo;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = letras;
  ctx.font = '700 118px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(texto, canvas.width / 2, canvas.height / 2, 960);
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 8;
  return new T.MeshStandardMaterial({ map: texture, roughness: 0.68, metalness: 0.04 });
}

function criarJanela(T, grupoVidro, grupoEstrutura, {
  nome = 'janela', x = 0, y = 0, z = 0, largura = 1.2, altura = 1.45,
  moldura, vidroMat, cortina, grade = true,
} = {}) {
  const frame = moldura || material(T, '#26353b', { roughness: 0.48, metalness: 0.42 });
  const pane = vidroMat || vidro(T);
  const esp = 0.095;
  caixa(T, grupoVidro, `${nome}-painel-transparente`, [largura - 0.13, altura - 0.13, 0.034], [x, y, z], pane);
  caixa(T, grupoEstrutura, `${nome}-moldura-superior`, [largura, esp, 0.12], [x, y + altura / 2, z + 0.015], frame);
  caixa(T, grupoEstrutura, `${nome}-moldura-inferior`, [largura, esp, 0.14], [x, y - altura / 2, z + 0.035], frame);
  caixa(T, grupoEstrutura, `${nome}-montante-esquerdo`, [esp, altura, 0.12], [x - largura / 2, y, z + 0.015], frame);
  caixa(T, grupoEstrutura, `${nome}-montante-direito`, [esp, altura, 0.12], [x + largura / 2, y, z + 0.015], frame);
  if (grade) caixa(T, grupoEstrutura, `${nome}-travessa`, [largura - 0.1, 0.035, 0.09], [x, y + 0.06, z + 0.035], frame);
  if (cortina) {
    const cloth = material(T, cortina, { roughness: 0.94, side: T.DoubleSide });
    for (const side of [-1, 1]) {
      caixa(T, grupoVidro, `${nome}-cortina`, [largura * 0.16, altura * 0.83, 0.025], [x + side * largura * 0.39, y, z - 0.045], cloth);
      for (let fold = 0; fold < 3; fold++) {
        caixa(T, grupoVidro, `${nome}-dobra-cortina`, [0.012, altura * 0.78, 0.028], [x + side * (largura * 0.34 + fold * 0.035), y, z - 0.062], cloth);
      }
    }
  }
}

function criarPortaLoja(T, vidroGrupo, estrutura, decoracao, {
  nome = 'porta-comercial', x = 0, y = 0, z = 0, largura = 1.02, altura = 2.38,
  moldura, vidroMat,
} = {}) {
  const frame = moldura || material(T, '#26353b', { roughness: 0.42, metalness: 0.44 });
  const pane = vidroMat || vidro(T, '#d7f1f4');
  const bottom = y - altura / 2;
  const esp = 0.105;
  caixa(T, estrutura, `${nome}-ombreira-esquerda`, [esp, altura, 0.14], [x - largura / 2, y, z + 0.035], frame);
  caixa(T, estrutura, `${nome}-ombreira-direita`, [esp, altura, 0.14], [x + largura / 2, y, z + 0.035], frame);
  caixa(T, estrutura, `${nome}-verga`, [largura + 0.1, esp, 0.14], [x, y + altura / 2, z + 0.035], frame);
  caixa(T, estrutura, `${nome}-soleira`, [largura + 0.16, 0.075, 0.28], [x, bottom - 0.015, z + 0.12], material(T, '#c8bca5', { roughness: 0.86 }));

  const folha = new T.Group();
  folha.name = `${nome}-folha-entreaberta`;
  folha.position.set(x - largura / 2 + 0.065, bottom + 0.055, z + 0.078);
  folha.rotation.y = -0.105;
  const painel = caixa(T, folha, `${nome}-painel-vidro`, [largura - 0.13, altura - 0.11, 0.045], [(largura - 0.13) / 2, (altura - 0.11) / 2, 0], pane);
  painel.castShadow = false;
  painel.receiveShadow = false;
  caixa(T, folha, `${nome}-travessa-vidro`, [largura - 0.16, 0.035, 0.06], [(largura - 0.13) / 2, 0.96, 0.015], frame);
  // Puxador visível dos dois lados; a folha fica alguns graus aberta para revelar o interior.
  const puxador = material(T, '#d3b06b', { metalness: 0.78, roughness: 0.25 });
  tubo(T, folha, `${nome}-puxador-metal`, [largura - 0.28, 0.72, 0.045], [largura - 0.28, 1.02, 0.045], 0.025, puxador, 9);
  caixa(T, folha, `${nome}-placa-puxador`, [0.08, 0.24, 0.035], [largura - 0.28, 0.87, 0.018], puxador);
  folha.userData.entreaberta = true;
  vidroGrupo.add(folha);

  const luz = material(T, '#ffe1a4', { emissive: '#ffc56e', emissiveIntensity: 0.62, roughness: 0.3 });
  caixa(T, decoracao, `${nome}-arandela`, [0.16, 0.26, 0.09], [x - largura / 2 - 0.24, y + 0.78, z + 0.14], frame);
  caixa(T, decoracao, `${nome}-difusor-arandela`, [0.09, 0.13, 0.045], [x - largura / 2 - 0.24, y + 0.78, z + 0.2], luz);
  return folha;
}

function criarInteriorLoja(T, grupo, tipo) {
  const madeira = material(T, '#805a40', { roughness: 0.78 });
  const madeiraClara = material(T, '#b4875b', { roughness: 0.76 });
  const metal = material(T, '#4b5958', { roughness: 0.48, metalness: 0.52 });
  const vidroVitrine = vidro(T, '#e0f3f2');
  const shelf = (x, y, z, tone = madeira) => {
    caixa(T, grupo, 'estante-comercial', [1.05, 1.92, 0.34], [x, y + 0.96, z], tone);
    for (let i = 0; i < 4; i++) caixa(T, grupo, 'prateleira-comercial', [1.08, 0.055, 0.4], [x, y + 0.34 + i * 0.43, z + 0.2], madeiraClara);
  };
  const counter = (x, z, width = 2.5) => {
    caixa(T, grupo, 'balcao-atendimento-loja', [width, 0.92, 0.62], [x, 0.74, z], madeira);
    caixa(T, grupo, 'tampo-balcao-loja', [width + 0.12, 0.1, 0.72], [x, 1.25, z], madeiraClara);
  };

  if (tipo === 'padaria') {
    counter(-1.3, 0.78, 2.8);
    caixa(T, grupo, 'vitrine-de-paes', [2.15, 0.46, 0.55], [-1.35, 1.55, 0.82], vidroVitrine);
    for (let shelfIndex = 0; shelfIndex < 2; shelfIndex++) {
      const z = -2.25 + shelfIndex * 1.35;
      caixa(T, grupo, 'tabuleiro-de-paes', [3.7, 0.1, 0.54], [0.55, 0.82 + shelfIndex * 0.67, z], metal);
      for (let i = 0; i < 7; i++) {
        const loaf = esfera(T, grupo, 'pao-artesanal', [0.19, 0.115, 0.11], [-0.95 + i * 0.5, 0.98 + shelfIndex * 0.67, z + 0.03], material(T, i % 2 ? '#c88e4d' : '#dfa963', { roughness: 0.9 }), 12);
        loaf.rotation.z = (i % 2 ? -1 : 1) * 0.12;
      }
    }
    for (let i = 0; i < 4; i++) cilindro(T, grupo, 'pote-cafe-padaria', 0.12, 0.13, 0.28, [1.45 + i * 0.36, 1.5, 2.0], material(T, ['#8a5236', '#d6b58a'][i % 2], { roughness: 0.82 }), 12);
  } else if (tipo === 'farmacia') {
    shelf(-3.15, 0.28, -2.55, madeira);
    shelf(0.2, 0.28, -2.55, madeira);
    for (let row = 0; row < 3; row++) for (let i = 0; i < 5; i++) {
      const color = ['#8eaa91', '#d5c28b', '#88a8bd', '#c58d76'][(i + row) % 4];
      caixa(T, grupo, 'caixa-remedio-prateleira', [0.13, 0.21 + (i % 2) * 0.06, 0.14], [-3.55 + i * 0.19, 0.55 + row * 0.43, -2.29], material(T, color, { roughness: 0.83 }));
      cilindro(T, grupo, 'frasco-farmacia', 0.055, 0.065, 0.17, [0.01 + i * 0.24, 0.55 + row * 0.43, -2.3], material(T, ['#72918f', '#d2b176', '#8597ac'][i % 3], { roughness: 0.74 }), 10);
    }
    counter(-1.25, 0.95, 2.15);
    caixa(T, grupo, 'cruz-farmacia-parede', [0.72, 0.72, 0.14], [2.55, 1.85, -2.7], material(T, '#74a99a', { roughness: 0.55 }));
    caixa(T, grupo, 'cruz-farmacia-sinal', [0.22, 0.82, 0.04], [2.55, 1.85, -2.59], material(T, '#eaf1da', { emissive: '#8fc9ad', emissiveIntensity: 0.16, roughness: 0.4 }));
    caixa(T, grupo, 'cruz-farmacia-sinal', [0.82, 0.22, 0.04], [2.55, 1.85, -2.58], material(T, '#eaf1da', { emissive: '#8fc9ad', emissiveIntensity: 0.16, roughness: 0.4 }));
  } else if (tipo === 'livraria') {
    shelf(-3.15, 0.28, -2.55, madeira);
    shelf(-1.85, 0.28, -2.55, madeiraClara);
    shelf(0.2, 0.28, -2.55, madeira);
    shelf(1.55, 0.28, -2.55, madeiraClara);
    for (let row = 0; row < 3; row++) for (let i = 0; i < 18; i++) {
      const colors = ['#ae6d54', '#56746c', '#bf985d', '#7887a2', '#d1b893'];
      const x = -3.55 + i * 0.39;
      const height = 0.24 + (i % 3) * 0.045;
      caixa(T, grupo, 'livro-vitrine-estante', [0.075, height, 0.15], [x, 0.56 + row * 0.43, -2.3], material(T, colors[(i + row) % colors.length], { roughness: 0.85 }));
    }
    caixa(T, grupo, 'mesa-leitura-livraria', [1.8, 0.1, 1.0], [-0.2, 0.95, -0.25], madeiraClara);
    for (const x of [-0.8, 0.55]) {
      caixa(T, grupo, 'cadeira-leitura-livraria', [0.45, 0.48, 0.44], [x, 0.54, 0.76], material(T, '#71847a', { roughness: 0.95 }));
      caixa(T, grupo, 'encosto-cadeira-livraria', [0.45, 0.52, 0.1], [x, 0.79, 0.94], material(T, '#71847a', { roughness: 0.95 }));
    }
  } else if (tipo === 'floricultura') {
    counter(-1.6, 0.7, 2.25);
    const colors = ['#d69b6b', '#c27c68', '#d6b66f'];
    for (const [x, z] of [[-3.2, -1.8], [-1.3, -2.1], [0.8, -1.9], [-3.35, 0.5], [0.2, 1.0]]) {
      cilindro(T, grupo, 'vaso-de-flores-loja', 0.22, 0.27, 0.42, [x, 0.45, z], material(T, '#ad7352', { roughness: 0.86 }), 12);
      for (let i = 0; i < 5; i++) {
        const a = i * Math.PI * 2 / 5;
        tubo(T, grupo, 'haste-arranjo-floral', [x, 0.62, z], [x + Math.cos(a) * 0.18, 1.05 + (i % 2) * 0.12, z + Math.sin(a) * 0.16], 0.016, material(T, '#51764d', { roughness: 0.95 }), 7);
        esfera(T, grupo, 'flor-buque-loja', [0.09, 0.06, 0.09], [x + Math.cos(a) * 0.18, 1.08 + (i % 2) * 0.12, z + Math.sin(a) * 0.16], material(T, colors[i % colors.length], { roughness: 0.88 }), 10);
      }
    }
    caixa(T, grupo, 'prateleira-vasos-floricultura', [2.8, 0.14, 0.5], [-0.15, 1.3, -2.35], madeiraClara);
  } else if (tipo === 'mercado') {
    counter(-1.65, 0.85, 2.55);
    const crateMat = material(T, '#986b45', { roughness: 0.88 });
    const produce = ['#cf6644', '#e3b64f', '#79a35e', '#bd7650'];
    for (const [x, z] of [[-3.05, -1.45], [-1.45, -1.45], [0.2, -1.45], [-2.2, 0.95], [0.2, 1.0]]) {
      caixa(T, grupo, 'caixa-hortifruti-mercado', [1.05, 0.48, 0.88], [x, 0.52, z], crateMat);
      for (let i = 0; i < 6; i++) {
        const colorIndex = ((i + Math.round(x)) % produce.length + produce.length) % produce.length;
        const fruit = esfera(T, grupo, 'fruta-da-estacao', [0.14, 0.12, 0.14], [x - 0.36 + (i % 3) * 0.34, 0.84 + Math.floor(i / 3) * 0.07, z - 0.18 + (i % 2) * 0.34], material(T, produce[colorIndex], { roughness: 0.92 }), 10);
        fruit.rotation.z = (i % 2 ? -1 : 1) * 0.12;
      }
    }
    shelf(-3.25, 0.28, -2.55, madeira);
    shelf(1.0, 0.28, -2.55, madeiraClara);
    caixa(T, grupo, 'balanca-de-mercado', [0.42, 0.34, 0.34], [-1.8, 1.45, 0.88], metal);
  }
}

function criarHallResidencial(T, grupo) {
  const madeira = material(T, '#806047', { roughness: 0.8 });
  const tecido = material(T, '#75837c', { roughness: 0.94 });
  caixa(T, grupo, 'aparador-hall', [1.9, 0.86, 0.55], [-1.9, 0.66, -1.62], madeira);
  caixa(T, grupo, 'almofada-banco-hall', [1.9, 0.16, 0.52], [1.15, 0.62, -1.45], tecido);
  caixa(T, grupo, 'encosto-banco-hall', [1.9, 0.66, 0.14], [1.15, 1.02, -1.73], tecido);
  caixa(T, grupo, 'painel-correio-hall', [2.35, 1.18, 0.14], [-0.15, 1.34, -2.78], material(T, '#b59b75', { roughness: 0.72 }));
  for (let row = 0; row < 3; row++) for (let col = 0; col < 4; col++) {
    caixa(T, grupo, 'caixa-correio-hall', [0.42, 0.25, 0.08], [-0.95 + col * 0.54, 0.94 + row * 0.32, -2.68], material(T, '#71817e', { metalness: 0.52, roughness: 0.42 }));
  }
  cilindro(T, grupo, 'vaso-hall-residencial', 0.23, 0.28, 0.42, [3.15, 0.43, -1.35], material(T, '#b77859', { roughness: 0.9 }), 12);
  esfera(T, grupo, 'folhagem-hall', [0.35, 0.48, 0.32], [3.15, 0.94, -1.35], material(T, '#5a8256', { roughness: 0.96 }), 14);
}

function criarSacada(T, estrutura, plantas, { x, y, largura = 2.05, z = 3.2 } = {}) {
  const metal = material(T, '#3b484c', { roughness: 0.42, metalness: 0.58 });
  const pedra = material(T, '#ddd4c2', { roughness: 0.82 });
  caixa(T, estrutura, 'laje-sacada', [largura, 0.16, 0.76], [x, y - 0.03, z], pedra);
  tubo(T, estrutura, 'corrimao-sacada', [x - largura / 2, y + 0.91, z + 0.35], [x + largura / 2, y + 0.91, z + 0.35], 0.035, metal, 8);
  tubo(T, estrutura, 'travessa-inferior-sacada', [x - largura / 2, y + 0.22, z + 0.35], [x + largura / 2, y + 0.22, z + 0.35], 0.026, metal, 8);
  for (let i = 0; i <= 8; i++) {
    const px = x - largura / 2 + i * largura / 8;
    tubo(T, estrutura, 'balaustre-sacada', [px, y + 0.16, z + 0.35], [px, y + 0.91, z + 0.35], 0.018, metal, 7);
  }
  const vaso = material(T, '#b76d51', { roughness: 0.85 });
  const folhagem = material(T, '#4d885b', { roughness: 0.93 });
  caixa(T, plantas, 'jardineira-sacada', [0.72, 0.22, 0.31], [x - largura * 0.29, y + 0.16, z + 0.16], vaso);
  for (let i = 0; i < 7; i++) {
    const px = x - largura * 0.6 + i * 0.12;
    tubo(T, plantas, 'ramo-jardineira', [px, y + 0.27, z + 0.16], [px + Math.sin(i) * 0.08, y + 0.55 + (i % 3) * 0.07, z + 0.16], 0.023, folhagem, 7);
    esfera(T, plantas, 'folha-sacada', [0.09, 0.055, 0.045], [px + Math.sin(i) * 0.08, y + 0.47 + (i % 3) * 0.07, z + 0.16], folhagem, 12);
  }
}

function criarInteriorCafe(T, grupo) {
  const piso = material(T, '#8b5d43', { roughness: 0.77 });
  const parede = material(T, '#e9d6b9', { roughness: 0.9 });
  const madeira = material(T, '#80543e', { roughness: 0.7 });
  const tecido = material(T, '#64786c', { roughness: 0.96 });
  const metal = material(T, '#485258', { metalness: 0.55, roughness: 0.42 });
  const dourado = material(T, '#d39c4f', { metalness: 0.65, roughness: 0.26 });
  caixa(T, grupo, 'piso-madeira-cafe', [8.6, 0.08, 5.7], [0, 0.22, 0], piso);
  caixa(T, grupo, 'parede-interior-fundo-cafe', [8.4, 2.82, 0.12], [0, 1.72, -2.78], parede);
  caixa(T, grupo, 'balcao-cafe', [3.8, 1.04, 0.78], [-1.45, 0.77, -1.72], madeira);
  caixa(T, grupo, 'tampo-balcao', [4.05, 0.12, 0.92], [-1.45, 1.34, -1.72], material(T, '#d5b58b', { roughness: 0.45 }));
  caixa(T, grupo, 'maquina-espresso', [0.78, 0.58, 0.52], [-2.25, 1.69, -1.65], metal);
  for (let i = 0; i < 3; i++) {
    cilindro(T, grupo, 'botao-maquina-cafe', 0.045, 0.045, 0.035, [-2.5 + i * 0.19, 1.77, -1.36], dourado, 12, [Math.PI / 2, 0, 0]);
  }
  caixa(T, grupo, 'prateleira-cafe', [4.6, 0.12, 0.34], [-1.2, 2.3, -2.55], madeira);
  for (let i = 0; i < 7; i++) {
    caixa(T, grupo, 'pote-cafe', [0.14, 0.25 + (i % 2) * 0.07, 0.16], [-3.1 + i * 0.58, 2.48 + (i % 2) * 0.035, -2.37], material(T, ['#d3ba8e', '#81918b', '#ae775e'][i % 3], { roughness: 0.82 }));
  }
  for (const [x, z] of [[1.1, -0.45], [2.75, -1.75], [-0.1, 0.8]]) {
    caixa(T, grupo, 'mesa-cafe', [0.92, 0.1, 0.76], [x, 0.92, z], madeira);
    cilindro(T, grupo, 'pe-mesa', 0.055, 0.065, 0.84, [x, 0.48, z], metal, 12);
    for (const dx of [-0.48, 0.48]) {
      caixa(T, grupo, 'cadeira-cafe-assento', [0.46, 0.12, 0.42], [x + dx, 0.54, z + 0.44], tecido);
      caixa(T, grupo, 'cadeira-cafe-encosto', [0.46, 0.52, 0.1], [x + dx, 0.83, z + 0.62], tecido);
      for (const legX of [-0.17, 0.17]) tubo(T, grupo, 'perna-cadeira-cafe', [x + dx + legX, 0.08, z + 0.33], [x + dx + legX, 0.51, z + 0.33], 0.024, metal, 7);
    }
  }
  for (let i = 0; i < 3; i++) {
    const x = -3.1 + i * 2.6;
    tubo(T, grupo, 'fio-pendente-cafe', [x, 3.02, -0.65], [x, 2.35, -0.65], 0.018, dourado, 7);
    esfera(T, grupo, 'lampada-pendente-cafe', [0.16, 0.08, 0.16], [x, 2.28, -0.65], material(T, '#ffe2a1', { emissive: '#ffad45', emissiveIntensity: 0.85, roughness: 0.32 }), 16);
    const luzPendente = new T.PointLight('#ffd092', 1.05, 5.2, 2);
    luzPendente.name = 'luz-quente-pendente-cafe';
    luzPendente.position.set(x, 2.18, -0.65);
    luzPendente.castShadow = false;
    grupo.add(luzPendente);
  }
  for (const [x, z] of [[-3.5, -1.9], [3.5, 0.1]]) {
    cilindro(T, grupo, 'vaso-interior', 0.25, 0.29, 0.42, [x, 0.5, z], material(T, '#b36f56', { roughness: 0.78 }), 14);
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3;
      tubo(T, grupo, 'folha-planta-interior', [x, 0.69, z], [x + Math.cos(a) * 0.28, 1.1 + (i % 2) * 0.16, z + Math.sin(a) * 0.23], 0.025, material(T, '#58825a', { roughness: 0.95 }), 7);
    }
  }
}

function criarInteriorApartamento(T, grupo, andares, alturaAndar = 2.62) {
  const coresPiso = ['#a67850', '#8a6a55', '#a0a084'];
  const sofas = ['#758a82', '#8f705d', '#657c94'];
  for (let andar = 1; andar < andares; andar++) {
    const y = 0.28 + andar * alturaAndar;
    caixa(T, grupo, 'piso-interior-madeira', [7.8, 0.08, 5.5], [0, y, 0], material(T, coresPiso[(andar - 1) % coresPiso.length], { roughness: 0.78 }));
    caixa(T, grupo, 'parede-interior-fundo', [7.8, 2.35, 0.1], [0, y + 1.24, -2.7], material(T, '#eadfcf', { roughness: 0.92 }));
    const x = andar % 2 ? -1.65 : 1.5;
    caixa(T, grupo, 'sofa-interior', [1.9, 0.54, 0.76], [x, y + 0.42, -1.05], material(T, sofas[(andar - 1) % sofas.length], { roughness: 0.95 }));
    caixa(T, grupo, 'encosto-sofa', [1.9, 0.69, 0.22], [x, y + 0.96, -1.4], material(T, sofas[(andar - 1) % sofas.length], { roughness: 0.95 }));
    for (let p = 0; p < 2; p++) caixa(T, grupo, 'almofada-sofa', [0.46, 0.35, 0.18], [x - 0.46 + p * 0.88, y + 0.91, -1.24], material(T, p ? '#d1a767' : '#8d9b83', { roughness: 0.98 }));
    caixa(T, grupo, 'mesa-baixa', [1.2, 0.11, 0.62], [x + 0.15, y + 0.42, 0.1], material(T, '#674a37', { roughness: 0.58 }));
    for (const dx of [-0.5, 0.5]) tubo(T, grupo, 'pe-mesa-baixa', [x + 0.15 + dx, y + 0.05, 0.1], [x + 0.15 + dx, y + 0.4, 0.1], 0.035, material(T, '#435257', { metalness: 0.55, roughness: 0.42 }), 8);
    caixa(T, grupo, 'estante-livros', [1.15, 1.82, 0.35], [-3.25, y + 1.0, -2.35], material(T, '#765640', { roughness: 0.77 }));
    for (let shelf = 0; shelf < 4; shelf++) {
      caixa(T, grupo, 'prateleira-estante', [1.18, 0.075, 0.4], [-3.25, y + 0.35 + shelf * 0.43, -2.12], material(T, '#997355', { roughness: 0.7 }));
      for (let book = 0; book < 5; book++) {
        caixa(T, grupo, 'livro-na-estante', [0.105, 0.31 + (book % 2) * 0.08, 0.12], [-3.68 + book * 0.19, y + 0.54 + shelf * 0.43, -1.91], material(T, ['#ae6d54', '#56746c', '#bf985d', '#7887a2'][ (book + shelf) % 4 ], { roughness: 0.87 }));
      }
    }
    const lamp = esfera(T, grupo, 'abajur-quente', [0.16, 0.22, 0.16], [3.2, y + 1.45, -1.75], material(T, '#ffdf9c', { emissive: '#ffb45d', emissiveIntensity: 0.72, roughness: 0.36 }), 16);
    lamp.castShadow = false;
    caixa(T, grupo, 'mesa-abajur', [0.42, 0.58, 0.42], [3.2, y + 0.68, -1.75], material(T, '#7c543f', { roughness: 0.68 }));
    const luzAbajur = new T.PointLight('#ffc879', 0.45, 3.2, 2);
    luzAbajur.name = 'luz-de-abajur';
    luzAbajur.position.set(3.15, y + 1.43, -1.72);
    luzAbajur.castShadow = false;
    grupo.add(luzAbajur);
  }
}

function construirEdificio(T, {
  nome,
  andares,
  largura = 8.8,
  profundidade = 6.1,
  alturaAndar = 2.62,
  parede = '#ddc7a7',
  acento = '#476b68',
  tipo = 'apartamento',
  sacadas = true,
} = {}) {
  const raiz = new T.Group();
  raiz.name = nome;
  raiz.userData.tipoEstabelecimento = tipo;
  raiz.userData.temPorta = true;
  const estrutura = new T.Group(); estrutura.name = `${nome}-estrutura`; raiz.add(estrutura);
  const vidroGrupo = new T.Group(); vidroGrupo.name = `${nome}-vidros`; raiz.add(vidroGrupo);
  const interior = new T.Group(); interior.name = `${nome}-interior`; raiz.add(interior);
  const decoracao = new T.Group(); decoracao.name = `${nome}-detalhes`; raiz.add(decoracao);
  const frontalZ = profundidade / 2;
  const paredeMat = material(T, parede, { roughness: 0.86 });
  const acentoMat = material(T, acento, { roughness: 0.72 });
  const concreto = material(T, '#ddd8ca', { roughness: 0.9 });
  const frame = material(T, '#26353b', { roughness: 0.43, metalness: 0.38 });
  const hTotal = andares * alturaAndar + 0.45;
  const configuracoesLojas = {
    cafe: { letreiro: 'CAFÉ DA ESQUINA', placa: '#284e49', letras: '#f8e4bd', toldo: '#e4ad68' },
    floricultura: { letreiro: 'FLORES & FOLHAS', placa: '#42684e', letras: '#f4ebd5', toldo: '#d7a66a' },
    livraria: { letreiro: 'LIVRARIA AURORA', placa: '#405a73', letras: '#f4e6c8', toldo: '#c78862' },
    padaria: { letreiro: 'PÃO DA PRAÇA', placa: '#754e3b', letras: '#f7e3bd', toldo: '#d69a5f' },
    farmacia: { letreiro: 'FARMÁCIA DO BAIRRO', placa: '#3f6f70', letras: '#f2f1dc', toldo: '#8bb2a5' },
    mercado: { letreiro: 'MERCADO DO BAIRRO', placa: '#546b4f', letras: '#f4e8c8', toldo: '#d3a867' },
  };
  const loja = configuracoesLojas[tipo] || null;
  const comercial = Boolean(loja);

  caixa(T, estrutura, 'fundacao-concreto-predio', [largura + 0.5, 0.28, profundidade + 0.45], [0, 0.12, 0], concreto);
  caixa(T, estrutura, 'parede-fundo-edificio', [largura, hTotal, 0.18], [0, hTotal / 2 + 0.25, -profundidade / 2], paredeMat);
  caixa(T, estrutura, 'parede-lateral-esquerda', [0.18, hTotal, profundidade], [-largura / 2, hTotal / 2 + 0.25, 0], paredeMat);
  caixa(T, estrutura, 'parede-lateral-direita', [0.18, hTotal, profundidade], [largura / 2, hTotal / 2 + 0.25, 0], paredeMat);
  caixa(T, estrutura, 'faixa-fachada-base', [largura, 0.45, 0.24], [0, 0.47, frontalZ + 0.02], acentoMat);
  caixa(T, estrutura, 'marquise-superior', [largura + 0.3, 0.2, profundidade + 0.38], [0, hTotal + 0.37, 0], concreto);
  caixa(T, estrutura, 'beiral-frontal', [largura + 0.32, 0.18, 0.42], [0, hTotal + 0.43, frontalZ + 0.14], acentoMat);

  // Lajes e pilares aparentes fazem a fachada legível sem virar um único bloco.
  for (let floor = 1; floor < andares; floor++) {
    const y = 0.3 + floor * alturaAndar;
    caixa(T, estrutura, 'laje-entre-pavimentos', [largura, 0.16, profundidade], [0, y, 0], concreto);
    caixa(T, estrutura, 'friso-horizontal-fachada', [largura + 0.06, 0.12, 0.2], [0, y + 0.1, frontalZ + 0.035], acentoMat);
  }
  for (const x of [-largura / 2 + 0.13, largura / 2 - 0.13]) {
    caixa(T, estrutura, 'pilastra-fachada', [0.18, hTotal - 0.4, 0.22], [x, hTotal / 2 + 0.3, frontalZ + 0.04], acentoMat);
  }
  for (let floor = 0; floor < andares; floor++) {
    const base = 0.31 + floor * alturaAndar;
    const windowY = base + (floor === 0 && comercial ? 1.42 : 1.35);
    const windowW = floor === 0 && comercial ? (tipo === 'cafe' ? 2.2 : 2.08) : floor === 0 ? 1.42 : 1.28;
    const windowH = floor === 0 && comercial ? 2.12 : floor === 0 ? 1.58 : 1.56;
    const centers = floor === 0 && tipo === 'cafe' ? [-2.55, -0.28, 2.05] : floor === 0 && comercial ? [-2.55, -0.12, 2.55] : [-2.7, 0, 2.7];
    const openings = centers.map((x, i) => {
      const isDoor = floor === 0 && i === 2;
      return {
        x,
        isDoor,
        w: isDoor ? 1.02 : windowW,
        h: isDoor ? 2.38 : windowH,
        cy: isDoor ? base + 1.19 : windowY,
      };
    });
    // Paredes de peitoril, verga e pilares entre as aberturas fecham a fachada,
    // sem cobrir os vãos transparentes por onde se veem os interiores.
    const facadeBottom = base + 0.14;
    const facadeTop = base + alturaAndar - 0.1;
    let edge = -largura / 2 + 0.22;
    for (const opening of openings) {
      const left = opening.x - opening.w / 2;
      if (left - edge > 0.06) {
        const span = left - edge;
        caixa(T, estrutura, 'painel-solido-entre-janelas', [span, facadeTop - facadeBottom, 0.18], [(edge + left) / 2, (facadeBottom + facadeTop) / 2, frontalZ + 0.025], paredeMat);
      }
      const sill = opening.cy - opening.h / 2;
      const head = opening.cy + opening.h / 2;
      const lower = sill - facadeBottom;
      if (lower > 0.06) caixa(T, estrutura, 'painel-de-peitoril-fachada', [opening.w, lower, 0.18], [opening.x, facadeBottom + lower / 2, frontalZ + 0.025], paredeMat);
      const upper = facadeTop - head;
      if (upper > 0.06) caixa(T, estrutura, 'painel-de-verga-fachada', [opening.w, upper, 0.18], [opening.x, head + upper / 2, frontalZ + 0.025], paredeMat);
      edge = opening.x + opening.w / 2;
    }
    const facadeRight = largura / 2 - 0.22;
    if (facadeRight - edge > 0.06) {
      const span = facadeRight - edge;
      caixa(T, estrutura, 'painel-solido-entre-janelas', [span, facadeTop - facadeBottom, 0.18], [(edge + facadeRight) / 2, (facadeBottom + facadeTop) / 2, frontalZ + 0.025], paredeMat);
    }
    for (let i = 0; i < openings.length; i++) {
      const { x, isDoor, w, h, cy } = openings[i];
      const nomeAbertura = isDoor ? `porta-vidro-${tipo}` : `janela-pavimento-${floor + 1}`;
      if (isDoor) {
        criarPortaLoja(T, vidroGrupo, estrutura, decoracao, {
          nome: nomeAbertura, x, y: cy, z: frontalZ + 0.075, largura: w, altura: h,
          moldura: frame, vidroMat: vidro(T, '#d7f3f5'),
        });
        if (!comercial) {
          caixa(T, decoracao, 'interfone-residencial', [0.18, 0.34, 0.07], [x + 0.69, base + 1.15, frontalZ + 0.18], material(T, '#45595a', { metalness: 0.35, roughness: 0.42 }));
          caixa(T, decoracao, 'botao-interfone', [0.055, 0.055, 0.025], [x + 0.69, base + 1.22, frontalZ + 0.225], material(T, '#d9bb74', { metalness: 0.55, roughness: 0.3 }));
        }
      } else {
        criarJanela(T, vidroGrupo, estrutura, {
          nome: nomeAbertura,
          x, y: cy, z: frontalZ + 0.075, largura: w, altura: h,
          moldura: frame, vidroMat: vidro(T, floor === 0 ? '#d7f3f5' : '#c6e3ef'),
          cortina: floor ? (i % 2 ? '#e8e0d2' : '#b9c3bd') : null,
          grade: true,
        });
        caixa(T, estrutura, 'peitoril-pedra', [w + 0.12, 0.11, 0.3], [x, cy - h / 2 - 0.06, frontalZ + 0.13], concreto);
      }
      if (sacadas && floor > 0 && i === 1 && (tipo !== 'cafe' || floor > 1)) {
        criarSacada(T, estrutura, decoracao, { x, y: cy - h / 2 - 0.02, largura: tipo === 'apartamento' ? 2.0 : 1.8, z: frontalZ + 0.22 });
      }
    }
    if (comercial && floor === 0) {
      caixa(T, estrutura, `moldura-vitrine-${tipo}`, [largura - 0.36, 0.18, 0.25], [0, base + 2.72, frontalZ + 0.055], acentoMat);
      caixa(T, estrutura, `placa-frontal-${tipo}`, [4.1, 0.46, 0.16], [-1.58, base + 2.91, frontalZ + 0.18], material(T, loja.placa, { roughness: 0.45, metalness: 0.15 }));
      const lettering = criarPlaca(T, loja.letreiro, loja.placa, loja.letras);
      caixa(T, decoracao, `letreiro-${tipo}`, [3.9, 0.34, 0.045], [-1.58, base + 2.91, frontalZ + 0.275], lettering);
      const toldo = material(T, loja.toldo, { roughness: 0.8 });
      const toldoClaro = material(T, '#f0e5d0', { roughness: 0.88 });
      for (let i = 0; i < 8; i++) {
        const x = -3.75 + i * 0.55;
        caixa(T, decoracao, `listra-toldo-${tipo}`, [0.52, 0.12, 0.75], [x, base + 2.73, frontalZ + 0.45], i % 2 ? toldo : toldoClaro, [-0.08, 0, 0]);
      }
      if (tipo === 'cafe') criarInteriorCafe(T, interior);
      else criarInteriorLoja(T, interior, tipo);
    }
  }
  if (tipo === 'apartamento') criarHallResidencial(T, interior);
  criarInteriorApartamento(T, interior, andares, alturaAndar);

  const metal = material(T, '#35474b', { roughness: 0.42, metalness: 0.62 });
  for (const x of [-3.55, 3.55]) {
    tubo(T, decoracao, 'tubo-queda-pluvial', [x, 0.38, frontalZ + 0.18], [x, hTotal + 0.08, frontalZ + 0.18], 0.065, metal, 12);
    for (let y = 0.9; y < hTotal; y += 0.92) caixa(T, decoracao, 'abraçadeira-tubo', [0.22, 0.055, 0.07], [x, y, frontalZ + 0.18], material(T, '#ae9c7d', { metalness: 0.22, roughness: 0.7 }));
  }
  // Calhas, ventilação e pequenos volumes técnicos no telhado.
  caixa(T, estrutura, 'calha-frontal', [largura + 0.4, 0.12, 0.12], [0, hTotal + 0.13, frontalZ + 0.38], metal);
  for (const x of [-2.8, 2.8]) {
    caixa(T, estrutura, 'unidade-ar-condicionado', [0.78, 0.48, 0.38], [x, hTotal - 0.12, frontalZ + 0.3], material(T, '#d9ded7', { roughness: 0.56, metalness: 0.18 }));
    for (let slat = 0; slat < 5; slat++) caixa(T, decoracao, 'aleta-ar-condicionado', [0.52, 0.025, 0.025], [x, hTotal - 0.22 + slat * 0.075, frontalZ + 0.5], metal);
  }
  for (let i = 0; i < 6; i++) {
    const x = -3.4 + i * 1.35;
    caixa(T, decoracao, 'telha-do-beiral', [1.1, 0.1, 0.62], [x, hTotal + 0.49, frontalZ + 0.32], material(T, i % 2 ? '#874a3c' : '#9b5b45', { roughness: 0.84 }), [-0.16, 0, 0]);
  }
  caixa(T, interior, 'piso-interno-terreo', [largura - 0.3, 0.09, profundidade - 0.4], [0, 0.29, -0.02], material(T, '#a88665', { roughness: 0.84 }));
  const outline = contorno(T, estrutura, { thickness: 0.017, minDimension: 0.09, maxMeshes: 200 });
  const decorOutline = contorno(T, decoracao, { thickness: 0.012, minDimension: 0.16, maxMeshes: 80 });
  return { raiz, estrutura, interior, vidro: vidroGrupo, decoracao, contornos: [...outline.outlines, ...decorOutline.outlines], largura, profundidade, altura: hTotal, tipo, comercial };
}

export function criarCafeteriaImersiva(T) {
  return construirEdificio(T, { nome: 'cafeteria-da-esquina', andares: 3, tipo: 'cafe', parede: '#d7c4a7', acento: '#416b65', sacadas: true });
}

export function criarApartamentoImersivo(T) {
  return construirEdificio(T, { nome: 'edificio-aurora', andares: 4, tipo: 'apartamento', largura: 8.8, profundidade: 6.1, alturaAndar: 2.5, parede: '#e0bca1', acento: '#56716e', sacadas: true });
}

export function criarFloriculturaImersiva(T) {
  return construirEdificio(T, { nome: 'floricultura-semente-e-folha', andares: 3, tipo: 'floricultura', parede: '#e1c7a4', acento: '#52785a', sacadas: true });
}

export function criarLivrariaImersiva(T) {
  return construirEdificio(T, { nome: 'livraria-aurora', andares: 3, tipo: 'livraria', parede: '#d5c3a8', acento: '#58718a', sacadas: true });
}

export function criarPadariaImersiva(T) {
  return construirEdificio(T, { nome: 'padaria-pao-da-praca', andares: 3, tipo: 'padaria', parede: '#e0c49f', acento: '#8c6245', sacadas: true });
}

export function criarFarmaciaImersiva(T) {
  return construirEdificio(T, { nome: 'farmacia-do-bairro', andares: 3, tipo: 'farmacia', parede: '#d6ddd0', acento: '#527a77', sacadas: true });
}

export function criarMercadoImersivo(T) {
  return construirEdificio(T, { nome: 'mercado-do-bairro', andares: 3, tipo: 'mercado', parede: '#d2c9a9', acento: '#6b794f', sacadas: true });
}

export function criarCarroImersivo(T, { cor = '#397b9b' } = {}) {
  const raiz = new T.Group(); raiz.name = 'sedan-urbano';
  const carroceria = new T.Group(); carroceria.name = 'carroceria-opaca'; raiz.add(carroceria);
  const vidros = new T.Group(); vidros.name = 'vidros-carro'; raiz.add(vidros);
  const interior = new T.Group(); interior.name = 'habitaculo-carro'; raiz.add(interior);
  const rodas = [];
  const pintura = new T.MeshPhysicalMaterial({ color: cor, metalness: 0.34, roughness: 0.24, clearcoat: 0.92, clearcoatRoughness: 0.11, envMapIntensity: 1.4 });
  const pinturaDetalhe = new T.MeshPhysicalMaterial({ color: cor, roughness: 0.29, metalness: 0.35, clearcoat: 0.85, clearcoatRoughness: 0.12 });
  const borracha = material(T, '#202629', { roughness: 0.88 });
  const aro = material(T, '#a9b8bc', { metalness: 0.78, roughness: 0.27 });
  const metal = material(T, '#344147', { metalness: 0.66, roughness: 0.33 });
  const farol = material(T, '#e9f5dc', { emissive: '#cbe8ac', emissiveIntensity: 0.72, roughness: 0.2 });
  const lanterna = material(T, '#b5493f', { emissive: '#811d1b', emissiveIntensity: 0.42, roughness: 0.28 });
  const glass = vidro(T, '#d9f2f7');
  glass.opacity = 0.07;
  glass.transmission = 0.72;
  glass.roughness = 0.09;
  const body = new T.Shape();
  body.moveTo(-2.12, 0.34);
  body.quadraticCurveTo(-2.28, 0.36, -2.25, 0.61);
  body.lineTo(-1.8, 0.95);
  body.quadraticCurveTo(-1.56, 1.05, -1.28, 1.06);
  body.lineTo(-0.86, 1.68);
  body.quadraticCurveTo(-0.62, 1.94, -0.26, 1.95);
  body.lineTo(0.86, 1.95);
  body.quadraticCurveTo(1.17, 1.92, 1.38, 1.65);
  body.lineTo(1.8, 1.04);
  body.quadraticCurveTo(2.14, 0.94, 2.24, 0.72);
  body.lineTo(2.2, 0.37);
  body.quadraticCurveTo(1.25, 0.24, 0.18, 0.25);
  body.quadraticCurveTo(-1.08, 0.23, -2.12, 0.34);
  const rearWindowOpening = new T.Path();
  rearWindowOpening.moveTo(-0.7, 1.21); rearWindowOpening.lineTo(-0.44, 1.68);
  rearWindowOpening.quadraticCurveTo(-0.38, 1.75, -0.27, 1.75);
  rearWindowOpening.lineTo(0.08, 1.74); rearWindowOpening.lineTo(0.08, 1.21); rearWindowOpening.closePath();
  const frontWindowOpening = new T.Path();
  frontWindowOpening.moveTo(0.34, 1.21); frontWindowOpening.lineTo(0.34, 1.72);
  frontWindowOpening.lineTo(0.48, 1.72); frontWindowOpening.lineTo(0.69, 1.48);
  frontWindowOpening.lineTo(0.84, 1.21); frontWindowOpening.closePath();
  body.holes.push(rearWindowOpening, frontWindowOpening);
  const bodyGeo = new T.ExtrudeGeometry(body, { depth: 1.54, bevelEnabled: true, bevelSegments: 4, steps: 1, bevelSize: 0.065, bevelThickness: 0.055, curveSegments: 16 });
  bodyGeo.translate(0, 0, -0.77);
  const mainBody = new T.Mesh(bodyGeo, pintura);
  mainBody.name = 'carroceria-esculpida'; mainBody.castShadow = true; mainBody.receiveShadow = true; carroceria.add(mainBody);
  caixa(T, carroceria, 'capo-com-reforco', [1.46, 0.07, 1.35], [1.38, 0.93, 0], pinturaDetalhe, [-0.05, 0, 0]);
  caixa(T, carroceria, 'tampa-traseira', [0.63, 0.075, 1.36], [-1.64, 0.95, 0], pinturaDetalhe);
  // Vãos reais no perfil e vidros postos por fora da carroceria mantêm o habitáculo visível.
  const rearShape = new T.Shape();
  rearShape.moveTo(-0.7, 1.21); rearShape.lineTo(-0.44, 1.68); rearShape.quadraticCurveTo(-0.38, 1.75, -0.27, 1.75);
  rearShape.lineTo(0.08, 1.74); rearShape.lineTo(0.08, 1.21); rearShape.closePath();
  const frontShape = new T.Shape();
  frontShape.moveTo(0.34, 1.21); frontShape.lineTo(0.34, 1.72); frontShape.lineTo(0.48, 1.72);
  frontShape.lineTo(0.69, 1.48); frontShape.lineTo(0.84, 1.21); frontShape.closePath();
  const rearGeo = new T.ShapeGeometry(rearShape, 18);
  const frontGeo = new T.ShapeGeometry(frontShape, 18);
  const windowFrame = material(T, '#25343a', { roughness: 0.39, metalness: 0.34 });
  const rearFramePoints = [[-0.7, 1.21], [-0.44, 1.68], [-0.38, 1.75], [-0.27, 1.75], [0.08, 1.74], [0.08, 1.21], [-0.7, 1.21]];
  const frontFramePoints = [[0.34, 1.21], [0.34, 1.72], [0.48, 1.72], [0.69, 1.48], [0.84, 1.21], [0.34, 1.21]];
  for (const side of [-1, 1]) {
    for (const [geo, name] of [[rearGeo, 'vidro-lateral-traseiro'], [frontGeo, 'vidro-lateral-dianteiro']]) {
      const pane = new T.Mesh(geo, glass); pane.name = name; pane.position.z = side * 0.837; pane.castShadow = false; pane.receiveShadow = false; vidros.add(pane);
    }
    for (const [points, label] of [[rearFramePoints, 'moldura-vidro-traseiro'], [frontFramePoints, 'moldura-vidro-dianteiro']]) {
      for (let i = 0; i < points.length - 1; i++) {
        const frameTube = tubo(T, vidros, label, [points[i][0], points[i][1], side * 0.846], [points[i + 1][0], points[i + 1][1], side * 0.846], 0.022, windowFrame, 8);
        frameTube.castShadow = false;
      }
    }
    const pillar = tubo(T, vidros, 'pilar-central-das-janelas', [0.22, 1.2, side * 0.846], [0.22, 1.82, side * 0.846], 0.026, windowFrame, 8);
    pillar.castShadow = false;
  }
  const windshield = new T.Mesh(new T.BoxGeometry(0.82, 0.026, 1.43), glass);
  windshield.name = 'para-brisa-transparente'; windshield.position.set(1.63, 1.43, 0); windshield.rotation.z = -0.96; windshield.castShadow = false; windshield.receiveShadow = false; vidros.add(windshield);
  const rearGlass = new T.Mesh(new T.BoxGeometry(0.71, 0.026, 1.41), glass);
  rearGlass.name = 'vigia-traseira'; rearGlass.position.set(-1.09, 1.46, 0); rearGlass.rotation.z = 0.96; rearGlass.castShadow = false; rearGlass.receiveShadow = false; vidros.add(rearGlass);
  for (const side of [-1, 1]) {
    const frontA = tubo(T, vidros, 'moldura-para-brisa-pilar', [1.4, 1.78, side * 0.72], [1.88, 1.08, side * 0.72], 0.021, windowFrame, 8);
    const rearA = tubo(T, vidros, 'moldura-vigia-pilar', [-1.32, 1.12, side * 0.72], [-0.86, 1.8, side * 0.72], 0.021, windowFrame, 8);
    frontA.castShadow = false; rearA.castShadow = false;
  }
  const frontTop = tubo(T, vidros, 'moldura-para-brisa-superior', [1.4, 1.78, -0.72], [1.4, 1.78, 0.72], 0.018, windowFrame, 8);
  const frontBottom = tubo(T, vidros, 'moldura-para-brisa-inferior', [1.88, 1.08, -0.72], [1.88, 1.08, 0.72], 0.018, windowFrame, 8);
  frontTop.castShadow = false; frontBottom.castShadow = false;
  const seatMat = material(T, '#71817a', { roughness: 0.92 });
  const trim = material(T, '#9b8a70', { roughness: 0.78 });
  caixa(T, interior, 'piso-e-tapete-cabine', [2.35, 0.09, 1.24], [-0.08, 0.56, 0], material(T, '#303b3d', { roughness: 0.97 }));
  for (const z of [-0.42, 0.42]) {
    for (const x of [-0.55, 0.58]) {
      caixa(T, interior, 'assento-carro', [0.62, 0.2, 0.46], [x, 0.97, z], seatMat);
      caixa(T, interior, 'encosto-carro', [0.58, 0.7, 0.18], [x - 0.15, 1.31, z], seatMat, [0, 0, -0.08]);
      tubo(T, interior, 'apoio-cabeca', [x - 0.17, 1.6, z], [x - 0.17, 1.82, z], 0.045, trim, 10);
    }
  }
  caixa(T, interior, 'painel-instrumentos', [0.86, 0.18, 1.34], [0.69, 1.08, 0], material(T, '#242d31', { roughness: 0.55 }));
  caixa(T, interior, 'tela-painel', [0.3, 0.11, 0.48], [0.98, 1.19, 0], material(T, '#7ac3c2', { emissive: '#2d7d7a', emissiveIntensity: 0.28, roughness: 0.32 }));
  const volante = new T.Mesh(new T.TorusGeometry(0.26, 0.035, 9, 28), metal); volante.name = 'volante'; volante.position.set(0.52, 1.26, -0.45); volante.rotation.y = Math.PI / 2; interior.add(volante);
  tubo(T, interior, 'coluna-volante', [0.7, 1.02, -0.45], [0.52, 1.26, -0.45], 0.035, metal, 9);
  const raioRoda = 0.39;
  for (const x of [-1.25, 1.25]) {
    for (const z of [-0.81, 0.81]) {
      const lado = Math.sign(z);
      const roda = new T.Group();
      roda.name = 'conjunto-roda-giratorio';
      roda.position.set(x, 0.43, z);
      roda.userData.raio = raioRoda;
      const pneu = new T.Mesh(new T.CylinderGeometry(raioRoda, raioRoda, 0.25, 32, 1), borracha);
      pneu.name = 'pneu-com-banda'; pneu.rotation.x = Math.PI / 2; pneu.castShadow = true; roda.add(pneu);
      const aroInterno = new T.Mesh(new T.CylinderGeometry(0.255, 0.255, 0.265, 28), aro);
      aroInterno.name = 'roda-de-liga'; aroInterno.rotation.x = Math.PI / 2; aroInterno.castShadow = true; roda.add(aroInterno);
      const disco = new T.Mesh(new T.CylinderGeometry(0.19, 0.19, 0.035, 24), metal);
      disco.name = 'disco-de-freio'; disco.rotation.x = Math.PI / 2; disco.position.z = lado * 0.145; roda.add(disco);
      const cubo = esfera(T, roda, 'cubo-roda', [0.105, 0.105, 0.052], [0, 0, lado * 0.17], metal, 16);
      cubo.castShadow = false;
      for (let spoke = 0; spoke < 8; spoke++) {
        const angle = spoke * Math.PI / 4;
        caixa(T, roda, 'raio-roda', [0.23, 0.042, 0.045], [Math.cos(angle) * 0.12, Math.sin(angle) * 0.12, lado * 0.17], aro, [0, 0, angle]);
      }
      for (let bolt = 0; bolt < 5; bolt++) {
        const angle = bolt * Math.PI * 2 / 5;
        esfera(T, roda, 'parafuso-roda', [0.022, 0.022, 0.018], [Math.cos(angle) * 0.16, Math.sin(angle) * 0.16, lado * 0.198], metal, 8);
      }
      carroceria.add(roda);
      rodas.push(roda);
    }
  }
  const espelho = material(T, '#9aadb0', { roughness: 0.2, metalness: 0.72 });
  for (const side of [-1, 1]) {
    esfera(T, carroceria, 'retrovisor-carroceria', [0.15, 0.095, 0.12], [0.82, 1.15, side * 0.88], pintura, 14);
    caixa(T, carroceria, 'vidro-retrovisor', [0.035, 0.072, 0.11], [0.91, 1.15, side * 0.94], espelho);
    caixa(T, carroceria, 'maçaneta-porta', [0.32, 0.055, 0.035], [-0.15, 0.93, side * 0.85], metal);
    caixa(T, carroceria, 'friso-porta', [1.15, 0.028, 0.028], [-0.1, 0.63, side * 0.84], material(T, '#b7c2bd', { metalness: 0.7, roughness: 0.28 }));
    caixa(T, carroceria, 'farol-lateral', [0.36, 0.2, 0.07], [2.02, 0.77, side * 0.52], farol);
    caixa(T, carroceria, 'lanterna-traseira', [0.34, 0.22, 0.06], [-2.03, 0.72, side * 0.53], lanterna);
  }
  caixa(T, carroceria, 'grade-frontal', [0.1, 0.32, 0.65], [2.15, 0.56, 0], material(T, '#20292d', { metalness: 0.42, roughness: 0.47 }));
  for (let i = 0; i < 6; i++) caixa(T, carroceria, 'aleta-grade', [0.04, 0.025, 0.56], [2.21, 0.43 + i * 0.052, 0], metal);
  const outline = contorno(T, carroceria, { thickness: 0.012, minDimension: 0.12, maxMeshes: 90 });
  return {
    raiz, carroceria, vidros, interior, rodas, raioRoda, contornos: outline.outlines,
    animar(distancia) {
      if (!Number.isFinite(distancia)) throw new Error('distância percorrida inválida');
      // Os quatro aros, cubos, raios e pneus giram no mesmo conjunto, no eixo do cubo.
      for (const wheel of rodas) wheel.rotation.z = -distancia / raioRoda;
    },
  };
}

export function criarArvoreImersiva(T, { flores = true } = {}) {
  const raiz = new T.Group(); raiz.name = 'arvore-de-calcada';
  const estrutura = new T.Group(); estrutura.name = 'tronco-e-ramos'; raiz.add(estrutura);
  const copa = new T.Group(); copa.name = 'copa-viva'; raiz.add(copa);
  const solo = new T.Group(); solo.name = 'canteiro-da-arvore'; raiz.add(solo);
  const bark = material(T, '#765039', { roughness: 0.94 });
  const barkLight = material(T, '#9b6a48', { roughness: 0.9 });
  const leafMats = ['#34764a', '#438653', '#55965c', '#679e5e'].map((c) => material(T, c, { roughness: 0.98 }));
  const soil = material(T, '#604a37', { roughness: 1 });
  const stone = material(T, '#c1bcae', { roughness: 0.92 });
  const stem = new T.Mesh(new T.CylinderGeometry(0.24, 0.43, 3.6, 14, 5), bark); stem.name = 'tronco-com-casca'; stem.position.y = 1.8; stem.castShadow = true; stem.receiveShadow = true; estrutura.add(stem);
  for (let i = 0; i < 7; i++) {
    const angle = i * Math.PI * 2 / 7;
    const start = [Math.cos(angle) * 0.17, 1.3 + (i % 3) * 0.4, Math.sin(angle) * 0.17];
    const end = [Math.cos(angle) * (0.95 + (i % 2) * 0.3), 3.8 + (i % 3) * 0.32, Math.sin(angle) * (0.82 + (i % 2) * 0.24)];
    tubo(T, estrutura, 'galho-principal', start, end, 0.11 - (i % 2) * 0.025, i % 2 ? bark : barkLight, 10);
  }
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4;
    tubo(T, estrutura, 'raiz-abracando-o-solo', [Math.cos(a) * 0.12, 0.14, Math.sin(a) * 0.12], [Math.cos(a) * 0.9, 0.035, Math.sin(a) * 0.62], 0.1, bark, 9);
  }
  for (let i = 0; i < 64; i++) {
    const a = i * 2.399963229728653;
    const radius = 0.26 + Math.sqrt(i / 64) * 1.52;
    const y = 4.02 + Math.sin(a * 0.73) * 0.62 + (i % 6) * 0.073;
    const size = 0.255 + (i % 5) * 0.027;
    const leaf = esfera(T, copa, 'nuvem-de-folhas', [size * 1.13, size * 0.73, size * 0.91], [Math.cos(a) * radius, y, Math.sin(a) * radius * 0.82], leafMats[i % leafMats.length], 14);
    leaf.rotation.set(Math.cos(a) * 0.22, a * 0.38, Math.sin(a) * 0.19);
  }
  caixa(T, solo, 'terra-do-canteiro', [3.6, 0.12, 3.2], [0, -0.05, 0], soil);
  for (const x of [-1.72, 1.72]) caixa(T, solo, 'borda-pedra-canteiro', [0.16, 0.3, 3.3], [x, 0.02, 0], stone);
  for (const z of [-1.55, 1.55]) caixa(T, solo, 'borda-pedra-canteiro', [3.55, 0.3, 0.16], [0, 0.02, z], stone);
  const grass = material(T, '#6d8e50', { roughness: 1 });
  for (let i = 0; i < 45; i++) {
    const a = i * 2.399;
    const r = 0.6 + (i % 5) * 0.18;
    const p = new T.Mesh(new T.ConeGeometry(0.07 + (i % 3) * 0.02, 0.34 + (i % 4) * 0.07, 5), grass);
    p.name = 'tufo-grama-do-canteiro'; p.position.set(Math.cos(a) * r, 0.18, Math.sin(a) * r * 0.75); p.rotation.z = Math.cos(a) * 0.18; solo.add(p);
  }
  if (flores) {
    const petalas = material(T, '#efb464', { roughness: 0.85 });
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3, x = Math.cos(a) * 1.1, z = Math.sin(a) * 0.95;
      tubo(T, solo, 'haste-flor', [x, 0.1, z], [x, 0.4, z], 0.018, grass, 7);
      esfera(T, solo, 'flor-de-canteiro', [0.11, 0.065, 0.11], [x, 0.42, z], petalas, 10);
    }
  }
  const a = contorno(T, estrutura, { thickness: 0.019, minDimension: 0.11, maxMeshes: 90 });
  const b = contorno(T, copa, { thickness: 0.014, minDimension: 0.24, maxMeshes: 56 });
  const c = contorno(T, solo, { thickness: 0.012, minDimension: 0.28, maxMeshes: 24 });
  return { raiz, contornos: [...a.outlines, ...b.outlines, ...c.outlines], copa, animar(t, vento = 0.5) { copa.rotation.z = Math.sin(t * 0.7) * vento * 0.025; copa.rotation.x = Math.cos(t * 0.48) * vento * 0.018; } };
}

export function criarBancoImersivo(T) {
  const raiz = new T.Group(); raiz.name = 'banco-urbano-madeira-e-aco';
  const estrutura = new T.Group(); estrutura.name = 'estrutura-banco'; raiz.add(estrutura);
  const madeira = material(T, '#936344', { roughness: 0.79 });
  const madeiraClara = material(T, '#b17b4f', { roughness: 0.72 });
  const metal = material(T, '#394a4c', { roughness: 0.42, metalness: 0.65 });
  for (let i = 0; i < 6; i++) {
    const z = -0.3 + i * 0.12;
    caixa(T, estrutura, 'ripa-assento-madeira', [2.0, 0.09, 0.095], [0, 0.58, z], i % 2 ? madeira : madeiraClara);
  }
  for (let i = 0; i < 5; i++) {
    const y = 0.92 + i * 0.13;
    caixa(T, estrutura, 'ripa-encosto-madeira', [2.0, 0.09, 0.075], [0, y, -0.42], i % 2 ? madeiraClara : madeira);
  }
  for (const x of [-0.76, 0.76]) {
    tubo(T, estrutura, 'perna-frontal-banco', [x, 0.08, 0.22], [x, 0.6, 0.22], 0.045, metal, 10);
    tubo(T, estrutura, 'perna-traseira-banco', [x, 0.08, -0.37], [x, 1.48, -0.42], 0.045, metal, 10);
    tubo(T, estrutura, 'apoio-assento-banco', [x, 0.59, 0.26], [x, 0.59, -0.39], 0.045, metal, 10);
    for (let i = 0; i < 3; i++) esfera(T, estrutura, 'parafuso-do-banco', [0.032, 0.032, 0.018], [x, 0.58 + i * 0.26, -0.36], material(T, '#c1b7a2', { metalness: 0.72, roughness: 0.26 }), 10);
  }
  tubo(T, estrutura, 'barra-inferior-banco', [-0.78, 0.28, 0.18], [0.78, 0.28, 0.18], 0.036, metal, 9);
  const outline = contorno(T, estrutura, { thickness: 0.015, minDimension: 0.095, maxMeshes: 65 });
  return { raiz, contornos: outline.outlines };
}

export function criarLuminariaImersiva(T) {
  const raiz = new T.Group(); raiz.name = 'luminaria-led-com-braco-curvo';
  const estrutura = new T.Group(); raiz.add(estrutura);
  const poste = material(T, '#33464b', { roughness: 0.48, metalness: 0.62 });
  const metalClaro = material(T, '#aab5aa', { roughness: 0.38, metalness: 0.72 });
  const luz = material(T, '#fff3d1', { emissive: '#ffd078', emissiveIntensity: 1.35, roughness: 0.24 });
  cilindro(T, estrutura, 'base-poste', 0.31, 0.4, 0.28, [0, 0.14, 0], material(T, '#8b9290', { roughness: 0.82 }), 8);
  cilindro(T, estrutura, 'mastro-tapered', 0.075, 0.12, 6.8, [0, 3.65, 0], poste, 14);
  tubo(T, estrutura, 'braco-curvo-luminaria', [0, 6.7, 0], [0.65, 7.05, 0], 0.065, poste, 11);
  tubo(T, estrutura, 'braco-horizontal-luminaria', [0.65, 7.05, 0], [1.55, 7.05, 0], 0.065, poste, 11);
  caixa(T, estrutura, 'carcaca-luminaria', [0.94, 0.21, 0.48], [1.27, 6.95, 0], poste);
  caixa(T, estrutura, 'difusor-led-luminaria', [0.78, 0.045, 0.34], [1.27, 6.82, 0], luz);
  for (let i = 0; i < 8; i++) caixa(T, estrutura, 'chip-led', [0.065, 0.012, 0.11], [0.98 + i * 0.083, 6.79, 0], metalClaro);
  const point = new T.PointLight('#ffd994', 0, 9, 2); point.name = 'luz-real-da-luminaria'; point.position.set(1.25, 6.65, 0); raiz.add(point);
  const outline = contorno(T, estrutura, { thickness: 0.017, minDimension: 0.12, maxMeshes: 55 });
  return { raiz, luz: point, contornos: outline.outlines, definir(acesa) { point.intensity = acesa ? 3.4 : 0; } };
}

export function criarSemaforoImersivo(T) {
  const raiz = new T.Group(); raiz.name = 'semaforo-urbano-com-sinal-pedestre';
  const estrutura = new T.Group(); raiz.add(estrutura);
  const metal = material(T, '#303c43', { metalness: 0.64, roughness: 0.4 });
  const preta = material(T, '#20272c', { roughness: 0.74 });
  tubo(T, estrutura, 'poste-semaforo', [0, 0.12, 0], [0, 5.1, 0], 0.075, metal, 12);
  caixa(T, estrutura, 'corpo-semaforo', [0.57, 1.72, 0.52], [0, 4.13, 0.16], preta);
  const lamps = [];
  const colors = ['#db453d', '#e7b544', '#48a968'];
  const unlitColors = ['#542a28', '#564821', '#263d31'];
  for (let i = 0; i < 3; i++) {
    const y = 4.68 - i * 0.54;
    const m = material(T, colors[i], { emissive: colors[i], emissiveIntensity: 0.92, roughness: 0.24 });
    esfera(T, estrutura, `lente-semaforo-${i}`, [0.18, 0.18, 0.055], [0, y, 0.445], m, 24);
    const shade = cilindro(T, estrutura, 'aba-lente-semaforo', 0.2, 0.23, 0.1, [0, y + 0.18, 0.43], preta, 20, [Math.PI / 2, 0, 0]);
    shade.castShadow = false;
    lamps.push(m);
  }
  caixa(T, estrutura, 'caixa-sinal-pedestre', [0.42, 0.55, 0.38], [0.56, 2.96, 0.12], preta);
  const walk = material(T, '#9be4bb', { emissive: '#4bc77a', emissiveIntensity: 0.7, roughness: 0.27 });
  esfera(T, estrutura, 'sinal-pedestre-luz', [0.12, 0.16, 0.035], [0.56, 3.05, 0.325], walk, 16);
  tubo(T, estrutura, 'boneco-pedestre-corpo', [0.56, 3.04, 0.37], [0.56, 2.96, 0.37], 0.018, material(T, '#22352c'), 7);
  tubo(T, estrutura, 'boneco-pedestre-perna-a', [0.56, 2.96, 0.37], [0.51, 2.89, 0.37], 0.012, material(T, '#22352c'), 7);
  tubo(T, estrutura, 'boneco-pedestre-perna-b', [0.56, 2.96, 0.37], [0.61, 2.89, 0.37], 0.012, material(T, '#22352c'), 7);
  const outline = contorno(T, estrutura, { thickness: 0.014, minDimension: 0.11, maxMeshes: 45 });
  lamps.forEach((lamp, i) => {
    const acesa = i === 2;
    lamp.color.set(acesa ? colors[i] : unlitColors[i]);
    lamp.emissive.set(acesa ? colors[i] : unlitColors[i]);
    lamp.emissiveIntensity = acesa ? 1.25 : 0.08;
  });
  return { raiz, lamps, contornos: outline.outlines, definir(cor = 'verde') {
    const idx = ['vermelho', 'amarelo', 'verde'].indexOf(cor);
    if (idx < 0) throw new Error('cor do semáforo inválida');
    lamps.forEach((lamp, i) => {
      const acesa = i === idx;
      lamp.color.set(acesa ? colors[i] : unlitColors[i]);
      lamp.emissive.set(acesa ? colors[i] : unlitColors[i]);
      lamp.emissiveIntensity = acesa ? 1.25 : 0.12;
    });
  } };
}

export function criarBueiroImersivo(T) {
  const raiz = new T.Group(); raiz.name = 'bueiro-e-drenagem-de-rua';
  const estrutura = new T.Group(); raiz.add(estrutura);
  const ferro = material(T, '#4e5b5c', { roughness: 0.66, metalness: 0.76 });
  const concreto = material(T, '#a6a49b', { roughness: 0.91 });
  caixa(T, estrutura, 'moldura-bueiro-concreto', [1.15, 0.11, 0.64], [0, 0.02, 0], concreto);
  caixa(T, estrutura, 'grelha-fundicao', [1.02, 0.065, 0.51], [0, 0.09, 0], ferro);
  for (let i = 0; i < 9; i++) caixa(T, estrutura, 'ranhura-bueiro', [0.045, 0.025, 0.42], [-0.43 + i * 0.108, 0.132, 0], material(T, '#222a2d', { roughness: 0.94 }));
  const outline = contorno(T, estrutura, { thickness: 0.01, minDimension: 0.11, maxMeshes: 18 });
  return { raiz, contornos: outline.outlines };
}
