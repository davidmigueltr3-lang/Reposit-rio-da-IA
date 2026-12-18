# Vetor Vivo: o guia

Estúdio de Shorts e Reels explicativos em **vetor 3D feito em código**. Você conversa com o Claude (ou com o Codex); ele pesquisa, escreve, monta as cenas com as peças da biblioteca e renderiza o vídeo vertical (1080×1920) com voz, legenda, trilha e efeitos. Nada de imagem baixada da internet: cada peça é desenhada em código, com cor, volume e movimento.

## Requisitos

- **Node 18 ou mais novo.** É o único programa que você precisa instalar antes (nodejs.org, ou `brew install node` no Mac, ou `winget install --id OpenJS.NodeJS.LTS -e` no Windows).
- O resto o projeto confere e resolve sozinho com **um sim seu** (`npm run preparar`): os pacotes do estúdio (three.js e Playwright, uns 40 MB), o **ffmpeg** e um **navegador** (Chrome, Chromium ou Edge). O que você já tem instalado é usado; o que falta é baixado para dentro da pasta do projeto, sem senha de administrador.
- Mac, Windows ou Linux. Uma placa de vídeo comum basta (o render usa o WebGL do navegador). `npm run doctor` mede a sua máquina e estima o tempo de render.
- Voz: a **voz-guia** é grátis e vem do próprio computador (macOS, Windows ou espeak-ng no Linux). A voz final pode ser a da **ElevenLabs** (com a sua chave, só com o seu sim e mostrando o custo antes) ou um **arquivo de voz seu** (gravado por você ou gerado em outro programa, como o Voicebox).

## Primeiro uso

Pelo plugin (veja o [README](README.md)): numa pasta nova, `/vetor-vivo:novo-projeto`. Sem o plugin, clone este repositório e, dentro dele ou numa pasta nova:

```bash
node estudio/novo_projeto.mjs ~/videos-vetor-vivo   # copia o estúdio para a pasta (nunca sobrescreve nada)
cd ~/videos-vetor-vivo
node estudio/preparar.mjs --simular                 # mostra o que já está pronto e o que falta
node estudio/preparar.mjs --sim                     # baixa só o que falta, para dentro do projeto
npm run video -- folha figado                       # o exemplo do fígado: um quadro por plano, numa imagem
npm run video -- rascunho figado --ate 12           # os primeiros 12 segundos do exemplo, com a voz-guia
```

Depois abra o Claude Code (ou o Codex) nessa pasta e peça o seu vídeo, ou use `/vetor-vivo:novo-video`.

## Como um vídeo é feito

São oito fases, cada uma com o seu OK (a skill `novo-video` conduz):

1. **A pergunta.** Uma pergunta que as pessoas fazem, concreta e visual. Se você não trouxer, o Claude oferece três.
2. **Pesquisa e roteiro.** Fatos com fonte (em `PESQUISA.md`) e um roteiro curto, de 60 a 70 segundos: a primeira palavra é "Você", a promessa sai em menos de 3 segundos, uma ideia por frase, em degraus quando o tema permite.
3. **Teste do roteiro.** O roteiro lido sem imagem (`npm run video -- ouvir <nome>`): dá para entender só ouvindo?
4. **Plano de cenas.** A tabela dos planos: o tempo, a fala, o que aparece, as peças da biblioteca e um cenário por ato (`PLANO.md`).
5. **A cena.** O código que monta cada plano com as peças da biblioteca (`cena.js`), partindo do exemplo do fígado.
6. **Folha de quadros.** Um quadro por plano, numa imagem só, para aprovar antes de gastar tempo com vídeo.
7. **Rascunho.** O vídeo leve, com a voz-guia, a trilha e os efeitos.
8. **Final.** A voz final, a trilha e os efeitos feitos em código, a mixagem a −14 LUFS e o MP4 1080×1920 em `entrega/`.

Ajustes são pedidos curtos, em qualquer fase: "troca o cenário depois do gancho", "mais contraste nas pessoinhas", "a placa do plano 4 fica mais tempo".

## Comandos

Rode na pasta do projeto. No PowerShell do Windows, se o `npm` reclamar de "execução de scripts desabilitada", use `npm.cmd` no lugar de `npm`.

| Comando | O que faz |
|---|---|
| `npm run preparar` | Confere o computador e baixa só o que falta (com o seu sim). |
| `npm run doctor` | Diz o que está instalado, de onde vem cada programa, e estima o tempo de render. |
| `npm run video -- novo <nome>` | Cria `estudio/vetor_vivo/projetos/<nome>/` a partir do molde (roteiro, plano, cena e pesquisa). `--de figado` parte do exemplo. |
| `npm run video -- voz <nome>` | Voz-guia grátis, uma gravação por frase, e os tempos. |
| `npm run video -- tempos <nome>` | `tempos.json` (a cena lê) e `PLANO.md` (a tabela dos planos), a partir da voz. |
| `npm run video -- ouvir <nome>` | O roteiro lido pela voz, sem imagem (`saida/roteiro_lido.m4a`). |
| `npm run video -- folha <nome>` | A folha de quadros (`saida/folha.jpg`) e os quadros soltos (`saida/quadros/`). |
| `npm run video -- quadros <nome> --t 1,4.5` | Quadros soltos em 1080×1920, para olhar de perto. |
| `npm run video -- diag <nome>` | Confere margens, legenda e peças fora do quadro em todos os instantes. |
| `npm run video -- rascunho <nome>` | Rascunho 540×960 com voz-guia, trilha e efeitos (`saida/rascunho.mp4`). `--de 0 --ate 10` faz só um trecho. |
| `npm run video -- final <nome>` | Sem a voz final, mostra os três caminhos e o custo. `--confirmo` gera a voz na ElevenLabs; `--voz arquivo.wav` usa a sua; `--voz guia` entrega com a voz-guia. `--fps 60` deixa o movimento mais liso (o dobro do tempo). |
| `npm run catalogo` | Abre o catálogo visual das peças no navegador. `npm run catalogo -- itens corpo` lista as peças e as opções no terminal; `npm run catalogo -- folha corpo` tira a folha de uma família. |

Opções que valem em todos os renders: `--leve` (o computador fica mais livre, o render demora um pouco mais), `--sem-legenda`, `--sem-trilha`, `--sem-efeitos`.

## Voz

- **Voz-guia (grátis):** a voz do sistema, para montar e conferir. Mac: Luciana (ou outra em português); Windows: Microsoft Maria (Configurações > Hora e idioma > Fala, se não tiver); Linux: `espeak-ng`. Sem voz no sistema, o vídeo sai mudo com tempos estimados.
- **ElevenLabs (paga, na sua conta):** copie `.env.example` para `.env` e preencha `ELEVENLABS_API_KEY` e `ELEVENLABS_VOZ_ID`. Nunca cole a chave no chat. `npm run video -- final <nome>` mostra quantos caracteres (créditos) vai gastar; só com `--confirmo` ele gera, uma tomada por frase. Se você mudar uma frase depois, só ela é gerada de novo.
- **Arquivo seu:** `npm run video -- final <nome> --voz minha_voz.wav` (o roteiro inteiro, na ordem, com uma pausa curta entre as frases) ou `--voz pasta/` (um arquivo por frase, com o id dela no nome: `f01.wav`, `f02.mp3`...).

A voz manda nos tempos: cada frase é gravada separada e medida, e cada plano começa na palavra em que ele começa a ser falado. Troque a voz e a cena acompanha sozinha.

## O que vem

- **A biblioteca** (`estudio/vetor_vivo/`): 8 famílias, 111 peças e 435 variantes (personagens, pessoas, corpo humano, bactérias, cidades, carros, espaço e ambientes), o kit de formas, cores, humores e animação, o renderizador e o catálogo. O que cada peça é e quando usar: `INDICE.md` e `GUIA_DE_USO.md`.
- **O motor do vídeo** (`kit/video.js`): câmera que nunca para, entradas e saídas das peças, um cenário por ato, placas de texto curto e o laço do fim.
- **O exemplo do fígado** (`projetos/figado/`): roteiro, plano, cena e pesquisa com fontes. Sai com a voz-guia do seu computador.
- **As ferramentas** em Node (sem Python): voz, tempos, folha de quadros, rascunho, final, trilha e efeitos feitos em código, mixagem.
- **O método** em `estudio/vetor_vivo/METODO.md` e os formatos em `estudio/vetor_vivo/projetos/LEIA_O_PLANO.md`.

## Estrutura

```
.
├── estudio/
│   ├── preparar.mjs, doctor.mjs, instalar.mjs     preparar o computador e conferir
│   ├── novo_projeto.mjs, atualizar_projeto.mjs   criar e atualizar um projeto
│   └── vetor_vivo/
│       ├── kit/          formas, cor, humor, camadas, animação, texto, video.js (o motor do vídeo)
│       ├── ativos/       as peças, uma família por arquivo
│       ├── cenas/        demonstrações da biblioteca (vitrine, ambientes, rua...)
│       ├── projetos/     os seus vídeos (cada um com roteiro.json, plano.json, cena.js, PESQUISA.md)
│       ├── ferramentas/  os comandos de "npm run video" e "npm run catalogo"
│       └── METODO.md, CONTRATO.md, GUIA_DE_USO.md, INDICE.md, GUIA_DE_ANIMACAO.md
└── skills/               as skills do plugin (novo-projeto, novo-video, catalogo, atualizar-projeto)
```

## Temas de saúde

Vídeo de saúde informa, não diagnostica. Todo número tem fonte em `PESQUISA.md`, e a descrição do post diz o que o vídeo não afirma. Antes de publicar, peça a leitura de um profissional da área.

## Licença

MIT ([LICENSE](LICENSE)). Three.js, Playwright, a fonte Outfit e as fontes do three.js seguem as licenças delas ([LICENCAS_TERCEIROS.md](LICENCAS_TERCEIROS.md)).
