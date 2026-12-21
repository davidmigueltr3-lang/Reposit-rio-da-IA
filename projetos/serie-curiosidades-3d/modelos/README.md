# Biblioteca 3D reutilizável

Cada fábrica recebe a instância `THREE` e devolve um grupo de cena e uma função de animação determinística. As cenas podem ser reutilizadas sem depender da página da galeria nem do processo de renderização.

```js
import * as THREE from 'three';
import { criarGeloFlutua } from './modelos/index.mjs';
const gelo = criarGeloFlutua(THREE);
scene.add(gelo.raiz);
gelo.animar(12.5, 'cristal');
```

Fábricas em `index.mjs`:

- `criarJanelaAviao`: fuselagem, placas transparentes, abertura esquemática entre camadas, pressão e condensação.
- `criarAtmosferaEstrelas`: globo terrestre ilustrativo, atmosfera em camadas, raio refratado, estrela, disco planetário e telescópio.
- `criarColherTermica`: colheres de metal/madeira, mãos, termômetro e setas de transferência térmica reversível.
- `criarLagartixaAderencia`: animal cartunesco, dedos com pontas, ampliação de cerdas ramificadas, contatos intermoleculares e partículas de poeira/água.
- `criarGeloFlutua`: água líquida, rede cristalina esquemática, volumes comparados, camada de gelo e corte de lago com fauna.

As etapas de `animar(tempo, etapa)` são consultadas em `preview.mjs`; a cena calcula cada quadro diretamente do tempo, para permitir renderização retomável. `base.mjs` reúne as primitivas geométricas comuns. As formas e forças são didáticas, não estão em escala e não substituem simulação, validação de engenharia ou revisão científica.
