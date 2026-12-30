# Placas solares on-grid — Curiosidades 3D

Vídeo educativo vertical construído sobre a **narração MP3 original**, sem regravar nem editar o texto falado. O storyboard implementa 19 cenas sincronizadas aos tempos da transcrição, com cenas distintas para cada frase.

## Prévia interativa

```bash
npm install
npm start
```

Abra `http://localhost:8074`. O botão **Ouvir narração** toca o MP3 original e sincroniza a cena; a barra de progresso permite navegar pelo áudio. Para assistir ao MP4 renderizado, abra `http://localhost:8074/assistir.html` (ou, na prévia do Arena, acrescente `/assistir.html` ao endereço da porta 8074).

## Render final

```bash
CHROME_PATH=/caminho/do/chromium \
FFMPEG_PATH=/caminho/do/ffmpeg \
npm run render
```

O renderer abre um servidor local temporário, gera quadros 3D com Chromium/Playwright e codifica H.264 com a narração original em AAC. O arquivo final é `placas-solares-on-grid-final-1080x1920-24fps.mp4`. O WebGL é amostrado em 720×1280 para manter o render por software viável; o encoder interpola o movimento para 24 fps e amplia com Lanczos para 1080×1920. A duração visual é arredondada à grade de 24 fps e o último quadro é mantido se necessário, sem truncar o MP3-fonte, que permanece guardado sem alteração.

Para validar apenas o pipeline, sem mux de áudio, defina `SOLAR_RENDER_FRAMES=24` antes de `npm run render`; esse modo salva um teste curto dentro de `.cache/` e não substitui o vídeo final.

## Arquivos de direção e sincronismo

- `storyboard.md` — decupagem visual e notas de precisão científica.
- `transcricao.json` — falas e timestamps reconhecidos do MP3.
- `sequencia.mjs` — inícios de cena, legendas e duração de áudio usada pelo renderer.
- `app.mjs` — cenas procedurais em Three.js.
- `placas solares roteiro.mp3` — cópia byte a byte da narração aprovada.
