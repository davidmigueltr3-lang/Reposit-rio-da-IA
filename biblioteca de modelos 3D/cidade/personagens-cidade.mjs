import { criarPessoa } from '../pessoas/pessoas.mjs';

export const historiasDaCidade = [
  {
    id: 'lia',
    nome: 'Lia Nascimento',
    idade: 29,
    profissao: 'paisagista urbana',
    personalidade: 'curiosa, cuidadosa e observadora',
    historia: 'Lia cresceu caminhando por ruas sem sombra. Hoje trabalha com jardins de chuva e percorre o bairro para encontrar lugares onde a água e as pessoas não têm por onde passar.',
    objetivo: 'Levar mudas à horta comunitária e verificar o jardim de chuva junto à praça.',
    modelo: {
      cabelo: 'crespo', corCabelo: '#241d26', pele: '#87543d', genero: 'f', corpo: 'medio',
      camisa: '#4b7664', calca: '#685344', sapato: '#dbb99a', mochila: true,
      relogio: false, corrente: false, contorno: true, espessuraContorno: 0.017,
      semente: 431,
    },
    expressao: 'curiosa', altura: 1.67, passo: 0.83, velocidade: 1.02,
    trajeto: {
      velocidade: 1.02,
      pontos: [
        { x: -2, z: 3.12, destino: 'calçada da rua principal' },
        { x: 8, z: 3.12, destino: 'canteiro de chuva' },
        { x: 18, z: 3.12, destino: 'travessia da praça' },
        { x: 30, z: 4.05, pausaSegundos: 3.8, destino: 'horta comunitária' },
        { x: 18, z: 3.12, destino: 'travessia da praça' },
        { x: 8, z: 3.12, destino: 'canteiro de chuva' },
      ],
    },
  },
  {
    id: 'davi',
    nome: 'Davi Moreira',
    idade: 66,
    profissao: 'marceneiro aposentado',
    personalidade: 'calmo, espirituoso e prestativo',
    historia: 'Davi consertou portas e janelas do bairro por décadas. Ele conhece a história de cada fachada e ainda dá uma volta diária para ver quem precisa de uma mão.',
    objetivo: 'Entregar uma dobradiça consertada no café e fazer uma pausa no banco da calçada.',
    modelo: {
      cabelo: 'curto', corCabelo: '#c1c0b7', pele: '#b67c5b', genero: 'm', corpo: 'medio',
      camisa: '#596b86', calca: '#3e4b52', sapato: '#4a382d', barba: true,
      oculos: true, relogio: true, corrente: false, contorno: true,
      espessuraContorno: 0.017, semente: 872,
    },
    expressao: 'alegre', altura: 1.72, passo: 0.72, velocidade: 0.82,
    trajeto: {
      velocidade: 0.82,
      pontos: [
        { x: 18, z: -3.12, destino: 'passeio norte' },
        { x: 21.1, z: -3.62, pausaSegundos: 2, destino: 'entrada da livraria' },
        { x: 18, z: -3.12, destino: 'passeio norte' },
        { x: 11, z: -3.12, destino: 'vitrine da livraria' },
        { x: 2, z: -3.12, pausaSegundos: 2.8, destino: 'banco da calçada' },
        { x: -2.9, z: -3.12, destino: 'esquina do café' },
        { x: -4.24, z: -3.58, pausaSegundos: 3.4, destino: 'entrada do café' },
        { x: -2.9, z: -3.12, destino: 'esquina do café' },
        { x: 2, z: -3.12, destino: 'banco da calçada' },
        { x: 11, z: -3.12, destino: 'vitrine da livraria' },
      ],
    },
  },
];

function limitar(v, a, b) { return Math.max(a, Math.min(b, v)); }
function moduloPositivo(v, m) { return ((v % m) + m) % m; }

function prepararPercurso(historia) {
  const pontos = historia.trajeto?.pontos;
  if (!Array.isArray(pontos) || pontos.length < 2) throw new Error(`${historia.id}: percurso precisa de pelo menos dois pontos`);
  const velocidade = historia.trajeto.velocidade ?? historia.velocidade;
  if (!Number.isFinite(velocidade) || velocidade <= 0) throw new Error(`${historia.id}: velocidade inválida`);
  const etapas = [];
  for (let i = 0; i < pontos.length; i++) {
    const inicio = pontos[i];
    const fim = pontos[(i + 1) % pontos.length];
    const dx = fim.x - inicio.x;
    const dz = fim.z - inicio.z;
    const distancia = Math.hypot(dx, dz);
    if (distancia > 0.001) etapas.push({ tipo: 'andar', inicio, fim, dx, dz, duracao: distancia / velocidade });
    if (Number.isFinite(fim.pausaSegundos) && fim.pausaSegundos > 0) {
      etapas.push({ tipo: 'pausa', ponto: fim, dx, dz, duracao: fim.pausaSegundos });
    }
  }
  const ciclo = etapas.reduce((total, etapa) => total + etapa.duracao, 0);
  if (!(ciclo > 0)) throw new Error(`${historia.id}: percurso sem duração`);
  return { pontos, etapas, ciclo, velocidade };
}

export function criarPersonagemDaCidade(T, historia) {
  if (!historia?.id || !historia.modelo) throw new Error('Perfil de personagem incompleto');
  const percurso = prepararPercurso(historia);
  const pessoa = criarPessoa(T, historia.modelo);
  const raiz = pessoa.raiz;
  raiz.name = `personagem-${historia.id}`;
  raiz.userData.historiaId = historia.id;
  raiz.userData.nome = historia.nome;
  raiz.userData.personalidade = historia.personalidade;
  raiz.userData.alturaAlvo = historia.altura;
  raiz.userData.destinos = percurso.pontos.filter((ponto) => ponto.pausaSegundos > 0).map((ponto) => ponto.destino);
  pessoa.expressar(historia.expressao);
  pessoa.animar(0, 'andar', { yaw: 0 });
  const bounds = new T.Box3().setFromObject(raiz);
  const size = bounds.getSize(new T.Vector3());
  if (!Number.isFinite(size.y) || size.y <= 0) throw new Error(`${historia.id}: altura 3D inválida`);
  raiz.scale.multiplyScalar(historia.altura / size.y);
  raiz.position.y = -bounds.min.y * (historia.altura / size.y);

  const personagem = {
    id: historia.id,
    historia,
    percurso,
    raiz,
    modelo: pessoa,
    contorno: pessoa.contorno,
    animar(tempo, { andando = true, yaw = 0 } = {}) {
      if (!Number.isFinite(tempo)) throw new Error('tempo inválido');
      let restante = moduloPositivo(tempo, percurso.ciclo);
      let etapaAtiva = percurso.etapas[percurso.etapas.length - 1];
      for (const etapa of percurso.etapas) {
        if (restante < etapa.duracao) { etapaAtiva = etapa; break; }
        restante -= etapa.duracao;
      }

      let x; let z; let emPausa = etapaAtiva.tipo === 'pausa';
      if (emPausa) {
        x = etapaAtiva.ponto.x;
        z = etapaAtiva.ponto.z;
      } else {
        const progresso = limitar(restante / etapaAtiva.duracao, 0, 1);
        x = etapaAtiva.inicio.x + etapaAtiva.dx * progresso;
        z = etapaAtiva.inicio.z + etapaAtiva.dz * progresso;
      }
      const sentidoX = etapaAtiva.dx;
      const sentidoZ = etapaAtiva.dz;
      const heading = Math.atan2(-sentidoZ, sentidoX);
      const sentidoComprimento = Math.hypot(sentidoX, sentidoZ) || 1;
      raiz.position.x = x;
      raiz.position.z = z;
      raiz.rotation.y = heading;
      raiz.userData.direcaoRota = { x: sentidoX / sentidoComprimento, z: sentidoZ / sentidoComprimento };
      const acao = andando && !emPausa ? 'andar' : historia.id === 'davi' ? 'conversar' : 'pensar';
      pessoa.animar(tempo * historia.passo, acao, { yaw });
      const alvo = etapaAtiva.tipo === 'pausa' ? etapaAtiva.ponto : etapaAtiva.fim;
      raiz.userData.destinoAtual = alvo.destino || '';
      return { x, z, emPausa, acao, yaw: heading, destino: raiz.userData.destinoAtual };
    },
  };
  personagem.animar(0);
  return personagem;
}

export function criarPersonagensDaCidade(T) {
  return historiasDaCidade.map((historia) => criarPersonagemDaCidade(T, historia));
}
