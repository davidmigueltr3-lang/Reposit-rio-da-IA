# Repositório da IA

Quatro bibliotecas (plugins do Claude Code) para vídeo vertical, mais os projetos de exemplo.

| Pasta | O que é |
| --- | --- |
| `bibliotecas/edit-labs-ai` | Edição de vídeo vertical: cortes, colagem em camadas, explicador Vox, documentário de arquivo, decupagem, motion. Skills em `plugins/edit-labs-ai/skills/`. |
| `bibliotecas/3d-animation` | Animação 3D em estilo cinema (skills em `plugins/3d-animation/skills/`). |
| `bibliotecas/espaco-em-codigo` | Estúdio de vídeos 3D feito em código (Three.js). |
| `bibliotecas/vetor-vivo` | Shorts e Reels explicativos em vetor 3D feito em código. |
| `bibliotecas/modelos-3d` | Biblioteca de 54 modelos 3D reutilizáveis (casas, veículos, espaço, personagens…) no estilo do espaço em código. |
| `projetos/` | Narrações, vídeos, pacotes de roteiro e o projeto `arena-render`. |

Cada biblioteca tem seu próprio README e `.claude-plugin/` (instalável pelo `/plugin marketplace add <pasta da biblioteca>`).

**Pendência conhecida:** a skill `corte-viral` (cortes de podcast) é citada por `scripts/comum.sh` e por vários agentes, mas não está no repositório.
