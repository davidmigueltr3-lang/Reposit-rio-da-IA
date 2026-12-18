# Buraco Negro v2 - Pronto para Render na Arena

## Estrutura
```
buraco_negro_v2/
├── voz_final.mp3          # ElevenLabs "Will - Slow, Confident and Distant" (já sincronizado)
├── roteiro.json           # Roteiro com falas e mapa frase→imagem
├── plano.json             # Objetos, câmera, eventos (estilo "vivo", vertical 9:16)
├── estudio/               # Motor Three.js completo
│   ├── espaco/            # Código da cena (render.mjs, objetos.js, buraco.js, etc.)
│   ├── motor3d/           # node_modules + Playwright + Chromium
│   └── *.mjs              # Scripts de ambiente, preparar, etc.
├── .claude/               # Skills (video-espaco com referências)
├── package.json           # Scripts npm
└── LEIAME_RENDER.md       # Este arquivo
```

## Como renderizar (na Arena)

### 1. Instalar dependências
```bash
npm install
# ou
node estudio/preparar.mjs   # Baixa Chromium + ffmpeg se necessário
```

### 2. Verificar se tudo está OK
```bash
node estudio/doctor.mjs
```

### 3. Render FINAL (1080×1920, 24fps, -14 LUFS)
```bash
npm run video -- final buraco_negro_v2
```
> **Importante**: O roteiro já tem `voz_guida: "muda"` e a voz final é o `voz_final.mp3` na raiz. O script `video.mjs` detecta automaticamente e usa o MP3 externo.

### 4. Saída
- Vídeo final: `estudio/espaco/projetos/buraco_negro_v2/entrega/buraco_negro_v2.mp4`
- Conferência: `estudio/espaco/projetos/buraco_negro_v2/CONFERENCIA.md`
- Folha de contato: `estudio/espaco/projetos/buraco_negro_v2/saida/folha.jpg`

## Especificações do vídeo
- **Formato**: Vertical 9:16 (1080×1920)
- **FPS**: 24
- **Duração**: ~66s + 1.7s cauda = ~68s
- **Estilo**: "vivo" (espaço preto com bloom, cores funcionais)
- **Câmera**: `roll: 90`, `so_altura: true` (vertical fixo, Lua em cima / Sol embaixo)
- **Áudio**: -14 LUFS (mixagem automática via `mixar.mjs`)

## Objetos principais (para debug)
- `buraco` — tipo `buraco` (Schwarzschild com disco, anel de fótons, jatos)
- `horizonte` — brilho preto no raio 1.05
- `disco` — casca dourada rotativa (acreção)
- `fotonOrbita` — órbita tracejada na esfera de fótons (1.5x raio)
- `setaPe`/`setaCa` — setas vermelha/laranja para espaguetificação
- `ergosfera` — casca roxa achatada (rotação arrasta espaço)
- `singularidade` — ponto branco no centro
- `pulsoHawking` — brilho ciano pulsante

## Notas para a Arena
- O Chromium roda em **headless** com **SwiftShader** (software rendering) — não precisa de GPU
- `render.mjs` usa Playwright para capturar frames PNG e ffmpeg para codificar
- Tempo estimado: ~45-90 min em CPU (depende do hardware)
- O script `video.mjs` já cuida de tudo: voz final → render mudo → conferência → mixagem → entrega

## Crédito obrigatório (licença)
Todo vídeo leva a marca d'água do canal (configurada em `estudio/espaco/marca.selo.json`). Não remover.