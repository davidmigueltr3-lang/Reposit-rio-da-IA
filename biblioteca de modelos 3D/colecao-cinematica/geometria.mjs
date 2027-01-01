// Kit de produção compartilhado: unidades ilustrativas, eixo Y vertical e meshes low-poly.
// Materiais limitados e sem texturas raster mantêm a biblioteca leve e legível em escala móvel.
export function criarContextoCinematico(T, ficha) {
  const raiz = new T.Group();
  raiz.name = `modelo-3d-${ficha.id}`;
  raiz.userData.modelo3D = Object.freeze({ id: ficha.id, nome: ficha.nome, categoria: ficha.categoria });

  const criarMaterial = (cor, extras = {}) => new T.MeshStandardMaterial({
    color: cor,
    roughness: 0.78,
    metalness: 0.035,
    envMapIntensity: 0.16,
    flatShading: true,
    ...extras,
  });
  const paleta = ficha.paleta.map((cor) => criarMaterial(cor));
  const materiais = {
    primario: paleta[0], secundario: paleta[1], escuro: paleta[2], agua: paleta[3], destaque: paleta[4],
    metal: criarMaterial('#64777a', { metalness: 0.48, roughness: 0.42 }),
    metalClaro: criarMaterial('#b9c2bb', { metalness: 0.54, roughness: 0.36 }),
    concreto: criarMaterial('#b9b9ad', { roughness: 0.91 }),
    claro: criarMaterial('#ebe5d4', { roughness: 0.84 }),
    vidro: criarMaterial(ficha.paleta[3], { color: ficha.paleta[3], transparent: true, opacity: 0.32, depthWrite: false, roughness: 0.22, metalness: 0.08, side: T.DoubleSide }),
    aguaTranslucida: criarMaterial(ficha.paleta[3], { color: ficha.paleta[3], transparent: true, opacity: 0.84, depthWrite: false, roughness: 0.18, metalness: 0.025, side: T.DoubleSide, emissive: ficha.paleta[3], emissiveIntensity: 0.055 }),
    solo: criarMaterial('#795942', { roughness: 0.98 }),
    areia: criarMaterial('#c6a777', { roughness: 0.96 }),
    vegetacao: criarMaterial('#6e9158', { roughness: 0.94 }),
    vegetacaoClara: criarMaterial('#97a965', { roughness: 0.93 }),
    folhaEscura: criarMaterial('#496f4d', { roughness: 0.94 }),
    pneu: criarMaterial('#333c3f', { roughness: 0.92 }),
    luz: criarMaterial('#f5d176', { emissive: '#b8862f', emissiveIntensity: 0.32, roughness: 0.36 }),
    emissivoAgua: criarMaterial('#83e2e6', { emissive: '#247e88', emissiveIntensity: 0.28, roughness: 0.32 }),
    alerta: criarMaterial('#d7604a', { roughness: 0.65 }),
    contorno: new T.MeshBasicMaterial({ color: '#25353a', side: T.BackSide, transparent: true, opacity: 0.82, depthWrite: false, depthTest: true, toneMapped: false }),
  };
  const animacoes = [];
  const alternancias = new Map();
  let animada = true;
  let contornoVisivel = true;

  const obterMaterial = (valor = 'primario') => {
    if (valor?.isMaterial) return valor;
    if (typeof valor === 'number') return paleta[(valor + paleta.length) % paleta.length];
    return materiais[valor] ?? paleta[0];
  };
  const grupo = (pai, nome, posicao = [0, 0, 0]) => {
    const objeto = new T.Group();
    objeto.name = nome;
    objeto.position.set(...posicao);
    pai.add(objeto);
    return objeto;
  };
  const prepararMesh = (mesh, nome, pai) => {
    mesh.name = nome;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    pai.add(mesh);
    return mesh;
  };
  const caixa = (pai, nome, tamanho, posicao, material = 'primario', rotacao = [0, 0, 0], extras = {}) => {
    const mesh = prepararMesh(new T.Mesh(new T.BoxGeometry(...tamanho), obterMaterial(material)), nome, pai);
    mesh.position.set(...posicao);
    mesh.rotation.set(...rotacao);
    if (extras.castShadow === false) mesh.castShadow = false;
    if (extras.receiveShadow === false) mesh.receiveShadow = false;
    if (extras.renderOrder !== undefined) mesh.renderOrder = extras.renderOrder;
    return mesh;
  };
  const caixaArredondada = (pai, nome, tamanho, posicao, material = 'primario', rotacao = [0, 0, 0], extras = {}) => {
    const [largura, altura, profundidade] = tamanho.map((valor) => Math.abs(valor));
    const menorLado = Math.min(largura, altura, profundidade);
    const raio = Math.min(Math.max(0, extras.bevelRadius ?? menorLado * 0.11), menorLado * 0.24);
    if (raio < 0.002 || !T.Shape || !T.ExtrudeGeometry) return caixa(pai, nome, tamanho, posicao, material, rotacao, extras);
    const larguraCentral = Math.max(0.001, largura - raio * 2);
    const alturaCentral = Math.max(0.001, altura - raio * 2);
    const profundidadeCentral = Math.max(0.001, profundidade - raio * 2);
    const forma = new T.Shape();
    forma.moveTo(-larguraCentral / 2, -alturaCentral / 2);
    forma.lineTo(larguraCentral / 2, -alturaCentral / 2);
    forma.lineTo(larguraCentral / 2, alturaCentral / 2);
    forma.lineTo(-larguraCentral / 2, alturaCentral / 2);
    forma.closePath();
    const geometry = new T.ExtrudeGeometry(forma, {
      depth: profundidadeCentral,
      steps: 1,
      bevelEnabled: true,
      bevelSegments: Math.max(1, Math.floor(extras.bevelSegments ?? 2)),
      bevelSize: raio,
      bevelThickness: raio,
      curveSegments: 2,
    });
    geometry.translate(0, 0, -profundidadeCentral / 2);
    const mesh = prepararMesh(new T.Mesh(geometry, obterMaterial(material)), nome, pai);
    mesh.position.set(...posicao);
    mesh.rotation.set(...rotacao);
    if (extras.castShadow === false) mesh.castShadow = false;
    if (extras.receiveShadow === false) mesh.receiveShadow = false;
    if (extras.renderOrder !== undefined) mesh.renderOrder = extras.renderOrder;
    return mesh;
  };
  const cilindro = (pai, nome, raioTopo, raioBase, altura, posicao, material = 'metal', segmentos = 16, aberto = false, rotacao = [0, 0, 0]) => {
    const geometry = new T.CylinderGeometry(raioTopo, raioBase, altura, Math.max(8, segmentos), 1, aberto);
    const mesh = prepararMesh(new T.Mesh(geometry, obterMaterial(material)), nome, pai);
    mesh.position.set(...posicao);
    mesh.rotation.set(...rotacao);
    return mesh;
  };
  const esfera = (pai, nome, raio, posicao, material = 'destaque', escala = [1, 1, 1], resolucao = 1) => {
    const geometry = new T.IcosahedronGeometry(raio, Math.max(0, Math.min(2, resolucao)));
    const mesh = prepararMesh(new T.Mesh(geometry, obterMaterial(material)), nome, pai);
    mesh.position.set(...posicao);
    mesh.scale.set(...escala);
    return mesh;
  };
  const cone = (pai, nome, raio, altura, posicao, material = 'vegetacao', segmentos = 9, rotacao = [0, 0, 0]) => {
    const mesh = prepararMesh(new T.Mesh(new T.ConeGeometry(raio, altura, Math.max(6, segmentos)), obterMaterial(material)), nome, pai);
    mesh.position.set(...posicao);
    mesh.rotation.set(...rotacao);
    return mesh;
  };
  const toro = (pai, nome, raio, espessura, posicao, material = 'metal', rotacao = [0, 0, 0], segmentos = 24) => {
    const mesh = prepararMesh(new T.Mesh(new T.TorusGeometry(raio, espessura, 8, Math.max(12, segmentos)), obterMaterial(material)), nome, pai);
    mesh.position.set(...posicao);
    mesh.rotation.set(...rotacao);
    return mesh;
  };
  const tubo = (pai, nome, inicio, fim, raio, material = 'metal', segmentos = 12) => {
    const a = new T.Vector3(...inicio), b = new T.Vector3(...fim);
    const delta = b.clone().sub(a);
    const mesh = prepararMesh(new T.Mesh(new T.CylinderGeometry(raio, raio, Math.max(0.001, delta.length()), segmentos), obterMaterial(material)), nome, pai);
    mesh.position.copy(a.add(b).multiplyScalar(0.5));
    mesh.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), delta.normalize());
    return mesh;
  };
  const tuboCurvo = (pai, nome, pontos, raio, material = 'metal', segmentos = 28, radiais = 8) => {
    const curva = new T.CatmullRomCurve3(pontos.map((p) => new T.Vector3(...p)));
    const mesh = prepararMesh(new T.Mesh(new T.TubeGeometry(curva, segmentos, raio, radiais, false), obterMaterial(material)), nome, pai);
    return mesh;
  };
  const plano = (pai, nome, largura, altura, posicao, material = 'vidro', rotacao = [0, 0, 0]) => {
    const mesh = prepararMesh(new T.Mesh(new T.PlaneGeometry(largura, altura), obterMaterial(material)), nome, pai);
    mesh.position.set(...posicao);
    mesh.rotation.set(...rotacao);
    mesh.castShadow = false;
    return mesh;
  };
  const faixa = (pai, nome, inicio, fim, raio = 0.018, material = 'destaque') => tubo(pai, nome, inicio, fim, raio, material, 8);
  const alternar = (nome, objeto, visivelInicial = true) => {
    objeto.visible = Boolean(visivelInicial);
    alternancias.set(nome, objeto);
    return objeto;
  };
  const animarCom = (atualizar) => animacoes.push(atualizar);
  const materialTemporario = (cor, extras = {}) => criarMaterial(cor, extras);

  const finalizar = (opcoes = {}) => {
    const escala = opcoes.escala ?? opcoes.scale;
    if (Array.isArray(escala) && escala.length === 3) raiz.scale.set(...escala);
    else if (Number.isFinite(escala) && escala > 0) raiz.scale.setScalar(escala);

    const malhasOriginais = [];
    raiz.traverse((objeto) => {
      if (objeto.isMesh && !objeto.userData.contornoModelo) malhasOriginais.push(objeto);
    });
    const contornos = [];
    for (const mesh of malhasOriginais) {
      const contorno = new T.Mesh(mesh.geometry, materiais.contorno);
      contorno.name = `${mesh.name || 'malha'}-contorno`;
      contorno.scale.setScalar(1.022);
      contorno.renderOrder = Math.max(1, mesh.renderOrder + 1);
      contorno.castShadow = false;
      contorno.receiveShadow = false;
      contorno.userData.contornoModelo = true;
      contorno.frustumCulled = mesh.frustumCulled;
      mesh.add(contorno);
      contornos.push(contorno);
    }
    if (typeof opcoes.mostrarContorno === 'boolean') contornoVisivel = opcoes.mostrarContorno;
    contornos.forEach((contorno) => { contorno.visible = contornoVisivel; });

    return {
      raiz,
      metadata: ficha,
      animar(tempo = 0) {
        if (!animada || !Number.isFinite(tempo)) return;
        for (const atualizar of animacoes) atualizar(tempo);
      },
      configurar(ajustes = {}) {
        if (typeof ajustes.animada === 'boolean') animada = ajustes.animada;
        if (typeof ajustes.mostrarContorno === 'boolean') {
          contornoVisivel = ajustes.mostrarContorno;
          contornos.forEach((contorno) => { contorno.visible = contornoVisivel; });
        }
        for (const [chave, objeto] of alternancias) {
          if (typeof ajustes[chave] === 'boolean') objeto.visible = ajustes[chave];
        }
        if (Array.isArray(ajustes.escala) && ajustes.escala.length === 3) raiz.scale.set(...ajustes.escala);
        else if (Number.isFinite(ajustes.escala) && ajustes.escala > 0) raiz.scale.setScalar(ajustes.escala);
      },
    };
  };

  return {
    T, ficha, raiz, materiais, paleta, obterMaterial, materialTemporario,
    grupo, caixa, caixaArredondada, cilindro, esfera, cone, toro, tubo, tuboCurvo, plano, faixa,
    alternar, animarCom, finalizar,
  };
}
