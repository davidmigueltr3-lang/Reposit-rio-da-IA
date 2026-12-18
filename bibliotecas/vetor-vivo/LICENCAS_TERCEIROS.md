# Licenças de terceiros

O próprio estúdio (o código, as peças e os textos do vetor-vivo) segue a licença MIT do arquivo `LICENSE`, na raiz.

Isto é um aviso, não um parecer jurídico.

## Vai dentro do repositório

| Peça | Autor e licença | Onde |
|---|---|---|
| Fonte Outfit (legenda e folha de quadros) | © 2021 The Outfit Project Authors (https://github.com/Outfitio/Outfit-Fonts), SIL Open Font License 1.1 | `estudio/vetor_vivo/fontes/Outfit.ttf`; o texto da licença está em `licencas/OFL-1.1.txt` |

As peças da biblioteca (personagens, órgãos, células, carros, prédios, astros, cenários), a trilha e os efeitos sonoros são feitos por código do próprio estúdio: nenhuma imagem, textura, música ou som de terceiros vem junto. Algumas peças do corpo humano foram desenhadas sobre as formas de pranchas do *Gray's Anatomy* (edição de 1918), que são de domínio público; os comentários de cada peça dizem quais.

## Baixado no seu computador pelo `npm run preparar` (não é redistribuído por nós)

O repositório leva só os `package.json` que mandam o `npm` (ou o Playwright) baixar estas peças, direto das fontes delas, para dentro da pasta do projeto.

| Peça | Autor e licença | Onde |
|---|---|---|
| Three.js 0.160.0 | © 2010-2023 three.js authors, licença MIT | `estudio/motor3d/node_modules/three` |
| Fontes de exemplo do three.js (Droid Sans e Helvetiker), usadas nas placas de texto | Droid Sans: © The Android Open Source Project, Apache 2.0; Helvetiker: as licenças que vêm junto em `three/examples/fonts` | `estudio/motor3d/node_modules/three/examples/fonts` |
| Playwright (playwright-core 1.49.1) | © Microsoft Corporation, Apache 2.0 | `estudio/motor3d/node_modules/playwright-core` |
| @ffmpeg-installer/ffmpeg 1.1.0 e @ffprobe-installer/ffprobe 2.1.2 (só se o computador não tiver ffmpeg com libx264) | pacotes LGPL-2.1 que trazem builds do FFmpeg (GPL, com libx264): para uso na sua máquina, não para redistribuir | `estudio/ferramentas_locais/node_modules` |
| Chromium do Playwright (só se não houver Chrome, Chromium nem Edge) | © The Chromium Authors, BSD-3-Clause e as licenças listadas no próprio navegador | `estudio/ferramentas_locais/navegador` |

## Não vem (você instala, grava ou contrata)

| Peça | Observação |
|---|---|
| Node, Chrome ou Edge, ffmpeg | instalados por você ou pelo `preparar`; cada um com a sua licença |
| Voz-guia do sistema | as vozes do macOS e do Windows (termos de cada sistema) ou o espeak-ng no Linux (GPL); serve para trabalhar, e o vídeo publicado leva a voz que você escolher |
| Voz final | gerada na sua conta da ElevenLabs (termos do seu plano), gravada por você, ou feita em outro programa que você use |
| Música própria | só se você puser uma no plano (`trilha.arquivo`), com licença sua |
