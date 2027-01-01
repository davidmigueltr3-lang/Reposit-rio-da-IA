// Morador em escala humana para dar contexto narrativo aos interiores da biblioteca.
import { material } from './primitivas.mjs';

function malha(T, geometry, mat, name, parent) {
  const mesh = new T.Mesh(geometry, mat);
  mesh.name = name;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function elipsoide(T, parent, name, size, position, mat) {
  const mesh = malha(T, new T.SphereGeometry(1, 28, 20), mat, name, parent);
  mesh.scale.set(...size);
  mesh.position.set(...position);
  return mesh;
}

function segmento(T, parent, name, a, b, radius, mat) {
  const start = new T.Vector3(...a);
  const end = new T.Vector3(...b);
  const direction = end.clone().sub(start);
  const length = direction.length();
  const geometry = new T.CapsuleGeometry(radius, Math.max(0.01, length - radius * 2), 6, 14);
  const mesh = malha(T, geometry, mat, name, parent);
  mesh.position.copy(start).add(end).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), direction.normalize());
  return mesh;
}

function caixa(T, parent, name, size, position, mat, rotation = [0, 0, 0]) {
  const mesh = malha(T, new T.BoxGeometry(...size), mat, name, parent);
  mesh.position.set(...position);
  mesh.rotation.set(...rotation);
  return mesh;
}

export function criarMoradorLendo(T) {
  const raiz = new T.Group();
  raiz.name = 'morador-lendo';
  const pele = material(T, '#bd8063', { roughness: 0.76 });
  const cabelo = material(T, '#30241f', { roughness: 0.88 });
  const camisa = material(T, '#526e68', { roughness: 0.86 });
  const calca = material(T, '#38444c', { roughness: 0.88 });
  const sapato = material(T, '#303438', { roughness: 0.72 });
  const tecido = material(T, '#d4cbb8', { roughness: 0.94 });
  const capa = material(T, '#7c4c40', { roughness: 0.83 });
  const detalhe = material(T, '#53433d', { roughness: 0.92 });
  const torso = new T.Group();
  torso.name = 'tronco-do-morador';
  torso.position.set(0, 0.86, 0.035);
  torso.rotation.x = 0.055;
  raiz.add(torso);
  const profile = [
    [0.00, -0.34], [0.14, -0.34], [0.19, -0.27], [0.205, -0.10],
    [0.19, 0.10], [0.225, 0.28], [0.22, 0.40], [0.17, 0.49], [0.00, 0.49],
  ].map(([radius, y]) => new T.Vector2(radius, y));
  const shirtBody = malha(T, new T.LatheGeometry(profile, 36), camisa, 'camiseta', torso);
  shirtBody.castShadow = true;
  const pelvis = elipsoide(T, raiz, 'quadril-e-calca', [0.245, 0.16, 0.19], [0, 0.80, -0.015], calca);
  pelvis.rotation.x = 0.03;

  // Posição sentada: as coxas apoiam no sofá e os pés avançam para a sala.
  for (const side of [-1, 1]) {
    const x = side * 0.125;
    segmento(T, raiz, 'coxa-da-calca', [x, 0.80, -0.015], [x, 0.72, 0.42], 0.103, calca);
    elipsoide(T, raiz, 'joelho-da-calca', [0.102, 0.10, 0.105], [x, 0.72, 0.42], calca);
    segmento(T, raiz, 'canela-da-calca', [x, 0.70, 0.42], [x, 0.15, 0.46], 0.077, calca);
    elipsoide(T, raiz, 'sapato', [0.092, 0.067, 0.17], [x, 0.085, 0.60], sapato);
    elipsoide(T, raiz, 'sola-do-sapato', [0.094, 0.025, 0.17], [x, 0.035, 0.60], detalhe);
  }

  const pescoço = malha(T, new T.CylinderGeometry(0.078, 0.09, 0.17, 24), pele, 'pescoço', raiz);
  pescoço.position.set(0, 1.39, 0.015);
  const cabeca = new T.Group();
  cabeca.name = 'cabeça-do-morador';
  cabeca.position.set(0, 1.64, 0.045);
  cabeca.rotation.x = 0.16;
  raiz.add(cabeca);
  elipsoide(T, cabeca, 'rosto', [0.167, 0.205, 0.158], [0, 0, 0], pele);
  for (const side of [-1, 1]) {
    elipsoide(T, cabeca, 'orelha', [0.032, 0.052, 0.028], [side * 0.16, -0.018, -0.002], pele);
    const eye = elipsoide(T, cabeca, 'olho', [0.021, 0.026, 0.010], [side * 0.057, 0.018, 0.146], tecido);
    eye.rotation.x = 0.10;
    elipsoide(T, cabeca, 'pupila', [0.009, 0.014, 0.007], [side * 0.057, 0.012, 0.155], detalhe);
    const brow = caixa(T, cabeca, 'sobrancelha', [0.054, 0.009, 0.012], [side * 0.057, 0.059, 0.144], cabelo, [0, 0, side * -0.06]);
    brow.castShadow = false;
  }
  elipsoide(T, cabeca, 'nariz', [0.026, 0.035, 0.038], [0, -0.035, 0.157], pele);
  const bocaCurve = new T.CatmullRomCurve3([
    new T.Vector3(-0.034, -0.097, 0.143),
    new T.Vector3(0, -0.108, 0.154),
    new T.Vector3(0.034, -0.097, 0.143),
  ]);
  malha(T, new T.TubeGeometry(bocaCurve, 10, 0.006, 6, false), detalhe, 'sorriso-discreto', cabeca).castShadow = false;
  const cap = malha(T, new T.SphereGeometry(1, 32, 18, 0, Math.PI * 2, 0, Math.PI * 0.57), cabelo, 'cabelo-curto', cabeca);
  cap.scale.set(0.174, 0.217, 0.169);
  cap.position.set(0, 0.034, -0.008);
  elipsoide(T, cabeca, 'mecha-frontal', [0.13, 0.045, 0.045], [0, 0.135, 0.116], cabelo).rotation.x = 0.16;

  // Os braços descansam junto do livro, em vez de ficarem abertos como numa pose de catálogo.
  for (const side of [-1, 1]) {
    const shoulder = [side * 0.215, 1.27, 0.015];
    const elbow = [side * 0.275, 1.075, 0.18];
    const wrist = [side * 0.205, 1.015, 0.395];
    segmento(T, raiz, 'manga-superior', shoulder, elbow, 0.083, camisa);
    segmento(T, raiz, 'manga-do-antebraço', elbow, wrist, 0.071, camisa);
    const cuff = malha(T, new T.TorusGeometry(0.069, 0.009, 8, 20), detalhe, 'punho-da-manga', raiz);
    cuff.position.set(...wrist);
    cuff.rotation.x = Math.PI / 2;
    elipsoide(T, raiz, 'mão', [0.064, 0.045, 0.055], [side * 0.18, 1.005, 0.43], pele);
    for (let finger = 0; finger < 3; finger++) {
      segmento(T, raiz, 'dedo', [side * (0.16 + finger * 0.02), 0.992, 0.46], [side * (0.16 + finger * 0.02), 0.98, 0.49], 0.012, pele);
    }
  }

  // Livro aberto: uma pequena ação legível sem disputar o foco com o ambiente.
  caixa(T, raiz, 'capa-do-livro', [0.39, 0.025, 0.27], [0, 1.015, 0.46], capa, [-0.12, 0, 0]);
  caixa(T, raiz, 'pagina-esquerda', [0.178, 0.012, 0.245], [-0.096, 1.034, 0.46], tecido, [-0.12, 0, -0.035]);
  caixa(T, raiz, 'pagina-direita', [0.178, 0.012, 0.245], [0.096, 1.034, 0.46], tecido, [-0.12, 0, 0.035]);
  for (let side of [-1, 1]) {
    for (let line = 0; line < 3; line++) {
      caixa(T, raiz, 'linha-impressa-no-livro', [0.105, 0.002, 0.003], [side * 0.095, 1.042, 0.415 + line * 0.038], detalhe);
    }
  }
  const page = raiz.getObjectByName('pagina-esquerda');
  page.castShadow = false;
  raiz.getObjectByName('pagina-direita').castShadow = false;
  return {
    raiz,
    animar(t = 0) {
      const breath = Math.sin(t * 1.15);
      torso.scale.x = 1 + breath * 0.003;
      torso.scale.z = 1 + breath * 0.002;
      cabeca.rotation.x = 0.16 + Math.sin(t * 0.38) * 0.012;
    },
  };
}
