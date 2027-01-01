import { MODELOS_COLECAO_CINEMATICA } from './manifesto.mjs';
import { criarContextoCinematico } from './geometria.mjs';
import { CONSTRUTORES_EDIFICIOS } from './edificios.mjs';
import { CONSTRUTORES_VEICULOS } from './veiculos.mjs';
import { CONSTRUTORES_EQUIPAMENTOS } from './equipamentos.mjs';
import { CONSTRUTORES_HIDRAULICA } from './hidraulica.mjs';
import { CONSTRUTORES_ECOLOGIA } from './ecologia.mjs';
import { CONSTRUTORES_ENERGIA } from './energia.mjs';
import { CONSTRUTORES_CIENCIA } from './ciencia.mjs';
import { CONSTRUTORES_OBRA } from './obra.mjs';
import { CONSTRUTORES_METEO } from './meteorologia.mjs';
import { CONSTRUTORES_ESPACO } from './espaco.mjs';

const construtoresPorFamilia = Object.freeze({
  edificio: CONSTRUTORES_EDIFICIOS,
  veiculo: CONSTRUTORES_VEICULOS,
  equipamento: CONSTRUTORES_EQUIPAMENTOS,
  hidraulica: CONSTRUTORES_HIDRAULICA,
  ecologia: CONSTRUTORES_ECOLOGIA,
  energia: CONSTRUTORES_ENERGIA,
  ciencia: CONSTRUTORES_CIENCIA,
  obra: CONSTRUTORES_OBRA,
  meteo: CONSTRUTORES_METEO,
  espaco: CONSTRUTORES_ESPACO,
});
const fichasPorId = new Map(MODELOS_COLECAO_CINEMATICA.map((ficha) => [ficha.id, ficha]));

export function criarModeloCinematico(THREE, id, opcoes = {}) {
  if (!THREE?.Group || !THREE?.MeshStandardMaterial) {
    throw new TypeError('Passe a instância da biblioteca THREE ao criar um modelo.');
  }
  const ficha = fichasPorId.get(String(id));
  if (!ficha) throw new RangeError(`Modelo cinemático não catalogado: ${id}`);
  const construtor = construtoresPorFamilia[ficha.familia]?.[ficha.perfil];
  if (!construtor) throw new Error(`Fábrica não implementada para ${ficha.id} (${ficha.familia}/${ficha.perfil})`);
  const contexto = criarContextoCinematico(THREE, ficha);
  const modelo = construtor(contexto);
  modelo.raiz.userData.modelo3D = Object.freeze({ ...ficha });
  modelo.configurar(opcoes);
  return modelo;
}

export const MODELOS_CINEMATICOS = MODELOS_COLECAO_CINEMATICA;
export const CONTAGEM_MODELOS_CINEMATICOS = MODELOS_CINEMATICOS.length;

export const criarEscolaComunitaria = (THREE, opcoes) => criarModeloCinematico(THREE, 'escola-comunitaria', opcoes);
export const criarBibliotecaDeBairro = (THREE, opcoes) => criarModeloCinematico(THREE, 'biblioteca-de-bairro', opcoes);
export const criarUnidadeDeSaude = (THREE, opcoes) => criarModeloCinematico(THREE, 'unidade-de-saude', opcoes);
export const criarMercadoMunicipal = (THREE, opcoes) => criarModeloCinematico(THREE, 'mercado-municipal', opcoes);
export const criarCasaDeEstacaoElevatoria = (THREE, opcoes) => criarModeloCinematico(THREE, 'estacao-elevatoria', opcoes);

export const criarOnibusUrbano = (THREE, opcoes) => criarModeloCinematico(THREE, 'onibus-urbano', opcoes);
export const criarVanDeServico = (THREE, opcoes) => criarModeloCinematico(THREE, 'van-de-servico', opcoes);
export const criarCaminhaoDeColetaSeletiva = (THREE, opcoes) => criarModeloCinematico(THREE, 'caminhao-coleta-seletiva', opcoes);
export const criarBicicletaCargueira = (THREE, opcoes) => criarModeloCinematico(THREE, 'bicicleta-cargo', opcoes);
export const criarMotoEletricaUrbana = (THREE, opcoes) => criarModeloCinematico(THREE, 'moto-eletrica', opcoes);

export const criarAbrigoDeOnibusAcessivel = (THREE, opcoes) => criarModeloCinematico(THREE, 'abrigo-onibus-acessivel', opcoes);
export const criarHidranteUrbano = (THREE, opcoes) => criarModeloCinematico(THREE, 'hidrante-urbano', opcoes);
export const criarBicicletarioModular = (THREE, opcoes) => criarModeloCinematico(THREE, 'bicicletario-modular', opcoes);
export const criarTotemDeOrientacaoUrbana = (THREE, opcoes) => criarModeloCinematico(THREE, 'totem-orientacao', opcoes);
export const criarEstacaoDeReciclagem = (THREE, opcoes) => criarModeloCinematico(THREE, 'estacao-reciclagem', opcoes);

export const criarCaixaDeInspecaoEmCorte = (THREE, opcoes) => criarModeloCinematico(THREE, 'caixa-inspecao-corte', opcoes);
export const criarValvulaGavetaFlangeada = (THREE, opcoes) => criarModeloCinematico(THREE, 'valvula-gaveta-flangeada', opcoes);
export const criarBombaSubmersivelEmCorte = (THREE, opcoes) => criarModeloCinematico(THREE, 'bomba-submersivel', opcoes);
export const criarReservatorioDeAmortecimento = (THREE, opcoes) => criarModeloCinematico(THREE, 'reservatorio-amortecimento', opcoes);
export const criarMedidorDeVazaoUltrassonico = (THREE, opcoes) => criarModeloCinematico(THREE, 'medidor-vazao', opcoes);

export const criarJardimDeBiorretencao = (THREE, opcoes) => criarModeloCinematico(THREE, 'jardim-biorretencao', opcoes);
export const criarBaciaDeInfiltracaoEmCorte = (THREE, opcoes) => criarModeloCinematico(THREE, 'bacia-infiltracao', opcoes);
export const criarModuloDeTelhadoVerde = (THREE, opcoes) => criarModeloCinematico(THREE, 'telhado-verde', opcoes);
export const criarMargemDeRioComVegetacaoNativa = (THREE, opcoes) => criarModeloCinematico(THREE, 'margem-rio-nativa', opcoes);
export const criarCisternaPluvialResidencial = (THREE, opcoes) => criarModeloCinematico(THREE, 'cisterna-residencial', opcoes);

export const criarPainelSolarComRastreamento = (THREE, opcoes) => criarModeloCinematico(THREE, 'painel-solar-rastreamento', opcoes);
export const criarTurbinaEolicaUrbana = (THREE, opcoes) => criarModeloCinematico(THREE, 'turbina-eolica-urbana', opcoes);
export const criarEstacaoDeRecargaDeVeiculoEletrico = (THREE, opcoes) => criarModeloCinematico(THREE, 'estacao-recarga-ve', opcoes);
export const criarBancoDeBateriaEstacionaria = (THREE, opcoes) => criarModeloCinematico(THREE, 'bateria-estacionaria', opcoes);
export const criarTransformadorUrbanoEmCorte = (THREE, opcoes) => criarModeloCinematico(THREE, 'transformador-urbano', opcoes);

export const criarColunaTransparenteDeInfiltracao = (THREE, opcoes) => criarModeloCinematico(THREE, 'coluna-infiltracao', opcoes);
export const criarFiltroDeAreiaECarvaoEmCorte = (THREE, opcoes) => criarModeloCinematico(THREE, 'filtro-areia-carvao', opcoes);
export const criarKitDeAmostragemDeAgua = (THREE, opcoes) => criarModeloCinematico(THREE, 'kit-amostragem-agua', opcoes);
export const criarMicroscopioDidatico = (THREE, opcoes) => criarModeloCinematico(THREE, 'microscopio-didatico', opcoes);
export const criarSondaPortatilDePh = (THREE, opcoes) => criarModeloCinematico(THREE, 'sonda-ph-portatil', opcoes);

export const criarEscavadeiraCompacta = (THREE, opcoes) => criarModeloCinematico(THREE, 'escavadeira-compacta', opcoes);
export const criarRoloCompactadorDePavimento = (THREE, opcoes) => criarModeloCinematico(THREE, 'rolo-compactador', opcoes);
export const criarGuindasteDeTorreModular = (THREE, opcoes) => criarModeloCinematico(THREE, 'guindaste-torre', opcoes);
export const criarAndaimeModularComProtecao = (THREE, opcoes) => criarModeloCinematico(THREE, 'andaime-modular', opcoes);
export const criarBarreiraModularDeObra = (THREE, opcoes) => criarModeloCinematico(THREE, 'barreira-obra', opcoes);

export const criarEstacaoMeteorologicaCompacta = (THREE, opcoes) => criarModeloCinematico(THREE, 'estacao-meteorologica', opcoes);
export const criarPluviometroManualGraduado = (THREE, opcoes) => criarModeloCinematico(THREE, 'pluviometro-manual', opcoes);
export const criarCalhaDeCaptacaoDeChuva = (THREE, opcoes) => criarModeloCinematico(THREE, 'calha-captacao', opcoes);
export const criarSensorDeNivelEmCanal = (THREE, opcoes) => criarModeloCinematico(THREE, 'sensor-nivel-agua', opcoes);
export const criarNuvemDeTempestadeDidatica = (THREE, opcoes) => criarModeloCinematico(THREE, 'nuvem-tempestade', opcoes);

export const criarPassarelaAcessivelSobreCanal = (THREE, opcoes) => criarModeloCinematico(THREE, 'passarela-acessivel', opcoes);
export const criarTravessiaElevadaSemaforizada = (THREE, opcoes) => criarModeloCinematico(THREE, 'travessia-elevada', opcoes);
export const criarParqueEsponjaDeBairro = (THREE, opcoes) => criarModeloCinematico(THREE, 'parque-esponja', opcoes);
export const criarBueiroDuploDeSarjeta = (THREE, opcoes) => criarModeloCinematico(THREE, 'bueiro-duplo', opcoes);
export const criarGaleriaPluvialMultiplaEmCorte = (THREE, opcoes) => criarModeloCinematico(THREE, 'galeria-multipla', opcoes);

export const FABRICAS_COLECAO_CINEMATICA = Object.freeze(Object.fromEntries(
  MODELOS_CINEMATICOS.map((ficha) => [ficha.id, (THREE, opcoes) => criarModeloCinematico(THREE, ficha.id, opcoes)]),
));
