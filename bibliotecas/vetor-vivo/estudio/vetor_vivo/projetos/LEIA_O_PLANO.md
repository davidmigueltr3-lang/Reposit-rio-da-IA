# Os arquivos de um projeto

Cada vídeo é uma pasta em `estudio/vetor_vivo/projetos/<nome>/`, criada com `npm run video -- novo <nome>` (a partir de `_modelo/`). Você (ou o Claude) escreve quatro arquivos; as ferramentas gravam o resto.

| Arquivo | Quem escreve | O que é |
|---|---|---|
| `PESQUISA.md` | você | os fatos com fonte, o que o vídeo não afirma e a descrição do post |
| `roteiro.json` | você | a fala, frase por frase |
| `plano.json` | você | os atos e os planos (o que cada pedaço da fala mostra) |
| `cena.js` | você | o código que monta os planos com as peças da biblioteca |
| `voz/`, `voz_final/` | as ferramentas | uma gravação por frase e as medidas (`medidas.json`) |
| `tempos.json`, `PLANO.md` | `npm run video -- tempos` | quando cada plano começa e termina (a cena lê), e a tabela para ler |
| `saida/` | as ferramentas | folha, quadros, rascunho, som |
| `entrega/` | `npm run video -- final` | o MP4 final, o roteiro em texto, a pesquisa e a folha |

## roteiro.json

```json
{
  "titulo": "Você tem gordura no fígado e não sabia?",
  "pergunta": "Gordura no fígado: até onde dá para reverter?",
  "voz_guia": { "mac": "Luciana", "taxa": 200 },
  "voz_final": { "modelo": "eleven_multilingual_v2", "estabilidade": 0.45, "semelhanca": 0.8, "estilo": 0.25 },
  "frases": [
    { "id": "f01", "texto": "Você tem gordura no fígado e não sabia?", "emocao": "curioso" },
    { "id": "f04", "texto": "Mas dá para reverter? Até onde?", "pausa": 0.55 }
  ],
  "fontes": [ { "afirma": "o que a fala diz", "fonte": "de onde vem" } ]
}
```

- `frases`: na ordem em que são faladas. Cada frase vira **uma gravação** (voz-guia ou voz final). `id`: letras e números (`f01`, `f02`...).
- `pausa` (segundos): o respiro depois da frase (padrão 0,22).
- `emocao`: nota para quem grava a voz (não muda nada no código).
- `voz_guia.taxa`: a velocidade da voz-guia no Mac (palavras por minuto; 190 a 205 é o ritmo do estilo). `voz_final`: o modelo e o ajuste da voz na ElevenLabs (a voz e a chave ficam no `.env`).

## plano.json

```json
{
  "legenda": true,
  "trilha": { "bpm": 74 },
  "atos": [
    { "id": "gancho", "nome": "1. O gancho", "cenario": "violeta, luz anil", "humor": "neutro", "clima": "misterio" }
  ],
  "planos": [
    { "id": "p01", "fala": "Você tem", "ato": "gancho", "mostra": "a pessoa de lado mastigando", "pecas": ["personagens/barrigudo"], "som": "mordida" },
    { "id": "p02", "fala": "gordura no fígado", "ato": "gancho", "mostra": "o raio X varre o corpo", "pecas": ["personagens/barrigudo"], "texto": "", "som": { "nome": "raio", "em": 0.1 } }
  ]
}
```

- **`fala` de cada plano:** um pedaço do roteiro. As falas de todos os planos, uma depois da outra, têm de ser **exatamente** o texto do roteiro (sem contar maiúsculas e pontuação); o comando `tempos` diz onde não bate. Um plano pode começar no meio de uma frase e pode atravessar o fim de uma frase. Plano mudo: `"fala": ""` com `"dur": 0.8` (só entre frases).
- **`ato`**: o cenário. Planos seguidos do mesmo ato ficam no mesmo cenário; a troca de ato troca o fundo e a luz.
- **`atos`**: `humor` é a paleta das peças (`fofinho`, `neutro`, `serio`, `tenso`); `clima` é a trilha do ato (`misterio`, `tensao`, `grave`, `silencio`, `calmo`, `esperanca`, `energia`, `alegre`); `cenario` é a descrição para a tabela.
- **`mostra`, `pecas`, `texto`**: para a tabela e para quem escreve a cena (o que aparece, quais peças da biblioteca, a placa de texto curto).
- **`som`**: o efeito do plano. Um nome (`"plim"`), um objeto (`{ "nome": "gota", "em": 0.6 }`, `em` em segundos depois do começo do plano) ou uma lista deles. Nomes em `METODO.md`, seção Som.
- **`trilha`**: `bpm`, `volume` (dB, padrão −14), `efeitos` (0 a 2, padrão 0,9), `arquivo` (uma música sua, com licença) ou `"desligada": true`.
- `legenda: false` tira a legenda; `cauda` (s) é o tempo depois da última frase (padrão 0,9; o laço do fim usa).

## cena.js com o motor do vídeo (kit/video.js)

```js
import { criarVideo } from '../../kit/video.js';

export async function criarCena({ w, h, tempos }) {
  const v = criarVideo({ tempos, w, h });
  await v.peca('figado', { familia: 'corpo', item: 'figado-estados', opcoes: { estado: 'saudavel', palco: false }, largura: 0.55, u: 0.5, v: 0.42 });
  await v.peca('grupo', { familia: 'corpo', item: 'grupo-de-pessoinhas', opcoes: { modo: 'dez' }, largura: 0.7, u: 0.5, v: 0.4 });
  v.cenario('gancho', { fundo: ['#2B1650', '#0B0A3A'], luz: 'anil' });
  v.cenario('volta', { fundo: ['#2B1650', '#B4552F'], luz: 'laranja', humor: 'neutro' });
  v.plano('p01', { mostra: ['figado'], camera: { alvo: 'figado', zoom: 1.2 } });
  v.plano('p02', { mostra: { grupo: {} }, camera: { alvo: 'grupo', zoom: 1.0 }, placa: { texto: '3 EM 10', de: 0.3 } });
  // o fígado enche de gordura ao longo do plano (o figado-estados aceita a mistura { g, i, c, n }: gordura, inflamação, cicatriz, nódulos)
  v.plano('p03', { mostra: { figado: { v: 0.4, estado: { g: 0, i: 0, c: 0, n: 0 }, estadoAte: { g: 1, i: 0, c: 0, n: 0 } } }, camera: { alvo: 'figado', zoom: 1.1 } });
  return v.cena();
}
```

**A tela** (no zoom 1): `u` vai de 0 (esquerda) a 1 (direita), `v` de 0 (alto) a 1 (embaixo). A legenda fica em `v` 0,74; nada importante abaixo de 0,82 nem à direita de 0,86; o foco de cada plano fica no terço de cima.

- **`v.peca(nome, def)`**: uma peça da biblioteca. `familia` e `item` (veja `INDICE.md` ou `npm run catalogo -- itens <familia>`), `opcoes` (as de uma variante do item), `largura` (fração da largura da tela) ou `altura` (fração da altura), `u` e `v` (onde fica), `z` (quem fica na frente), `giro` (graus), `espelhar`, `camadas` (padrão `['assunto']`: só a peça, sem o palco que vinha com ela), `fundo: true` (fica atrás, com paralaxe), `t0` (adianta o relógio da peça), `livre: true` (o diagnóstico não confere as margens dela).
- **`v.cenario(ato, def)`**: `fundo: ['#cima', '#baixo']` (escritas na paleta original: seguem o humor), `luz`: `anil`, `turquesa`, `laranja`, `magenta`, uma mistura (`{ anil: 0.5, laranja: 0.5 }`) ou `null`; `luzEm: [u, v]`; `humor`.
- **`v.plano(id, def)`**: `mostra` (lista de peças, ou `{ peca: { u, v, escala, estado, estadoAte } }`: posição neste plano, e o estado que a peça recebe no `animar`, que vai de `estado` a `estadoAte` ao longo do plano; o que cada peça aceita está no cabeçalho do arquivo dela em `ativos/`); `camera: { alvo, zoom, tela }` (o alvo é uma peça ou um ponto `[u, v]`; `tela` é onde o alvo aparece, padrão `[0.5, 0.42]`); `placa` (texto curto, ou `{ texto, de, ate }` em fração do plano).
- **`v.aCadaQuadro((t, info) => { ... })`**: código seu em cada quadro (`info`: `plano`, `f` de 0 a 1 no plano, `tl` segundos no plano, `cam`, `pres` de cada peça, `pecas`). `v.mundo` e `v.tela` são os grupos do Three.js onde pôr coisas suas (no mundo, que a câmera move, ou presas à tela). `v.pecas[nome].o` é a peça criada.
- **`v.cena()`**: monta e devolve a cena. O motor cuida da câmera (anda devagar em cada plano e viaja na emenda, sem parar), das entradas e saídas (cada peça entra com um pop e sai encolhendo; o relógio dela conta desde que entrou), da troca de cenário, das placas (entram depois de a câmera chegar; a legenda some enquanto há placa), do laço do fim (o que abre o vídeo volta nos últimos 0,8 s) e do diagnóstico.

O exemplo do fígado (`projetos/figado/cena.js`) não usa o motor: é a cena inteira escrita à mão, com o mesmo método (a mesma câmera, os mesmos pops, um cenário por ato), e serve de referência para o que o motor não faz.

## tempos.json (gerado)

`total` (s), `voz` (`guia`, `final`, `arquivo`, `final-simulada` ou `muda`), `frases` (início e fim de cada uma, e o trecho da gravação usado), `planos` (`id`, `inicio`, `fim`, `fala`, `ato`), `atos`, `legenda` (blocos de 1 a 3 palavras, com o tempo de cada um) e `sons`. Não edite: ele se refaz a cada `npm run video -- tempos`, `folha`, `rascunho` e `final`.
