# Série de curiosidades — modelos 3D reutilizáveis

Projeto de trabalho para cinco vídeos narrados pelo usuário. Os MP3s foram copiados, sem alteração, da pasta `main:entrega_ia/voz/` que o usuário indicou.

## Temas

1. Furinho na janela do avião
2. Estrelas que parecem piscar
3. Metal e madeira ao toque
4. Aderência da lagartixa
5. Gelo que flutua

## Produção

- `modelos/`: peças procedurais reutilizáveis, esquemáticas e não funcionais; a família de personagem toon Vetor Vivo está vendorizada em `modelos/pessoas/` com sua licença MIT.
- `cena.html`, `preview.mjs`: palco WebGL vertical, legendas sincronizadas e cenas por tema. `lib/three/` inclui o módulo Three.js usado pelo player e sua licença MIT.
- `voz/`: cópias locais das cinco narrações.
- `legendas/`: transcrições automáticas com tempos de palavra; correção aplicada na lagartixa: `Pueira` → `Poeira`, sem alterar o timing. Ainda revisar nomes e pontuação antes da publicação.
- `../../skills e ferramentas/`: cinco entregas finais H.264/AAC, 1080 × 1920, CFR 30 fps, além do fundo `ceu-realista-ampla.png`. O navegador renderiza a cena a 80% da resolução-alvo e captura 15 quadros/s; o FFmpeg duplica os quadros para manter saída CFR 30, como no pipeline anterior. As variantes MP4 540p usadas durante a revisão permanecem fora do pacote final para evitar duplicação de binários grandes.
- `render-fila.mjs`: a fila usa o perfil de resolução/FPS do `manifest.json` e pode ser retomada com `node render-fila.mjs`; arquivos 1080p válidos são preservados. `--force` re-renderiza tudo, `--force-ids=estrelas,metal` seleciona IDs a forçar, e `--only-ids=estrelas --force-ids=estrelas` limita uma re-renderização à estrela. Mesmo numa execução direcionada, o status verifica e mantém marcados como prontos os MP4s válidos dos outros episódios, para que continuem aparecendo na galeria.
- `status-fila.json`: andamento global atualizado pelo renderizador, incluindo prévias válidas concluídas em execuções anteriores e horário `updatedAt` do último salvamento. O progresso é gravado a cada ~2 s de tempo de vídeo; a galeria sincroniza ao voltar ao foco/à aba. O navegador pode atrasar apenas a atualização visual de uma aba em segundo plano, não o processo de render.
- `manifest.json`: aponta os cinco cards da galeria para `../../skills e ferramentas/` (`outputProfile: 1080p-30fps`); o servidor local expõe essa pasta no caminho `/skills e ferramentas/`. A revisão visual continua identificada como `v5-estrelas-volumetricas-e-ancoradas`. As cinco narrações MP3 e seus tempos permanecem inalterados; correções editoriais de transcrição ficam no JSON, sem deslocar os tempos de palavra.

A visualização é didática e ilustrativa, não uma simulação de engenharia. As legendas/roteiros e os fatos ainda precisam de revisão do usuário. As narrações da colher (79,726 s) e da lagartixa (78,028 s) ficam abaixo do mínimo de 80 s; as prévias usam apenas uma pausa visual final para chegar a 80 s, sem alterar/prolongar as falas. A porta 8028 serve a galeria anterior do robô e esta série, sem criar portas adicionais.
