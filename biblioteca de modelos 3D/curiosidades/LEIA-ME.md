# Modelos 3D de curiosidades científicas

Cópia reutilizável de `projetos/serie-curiosidades-3d/modelos/`. O pacote contém seis fábricas de modelos didáticos, primitivas de apoio em `base.mjs` e o personagem-guia:

- `criarJanelaAviao` — fuselagem, janela, pressão e condensação esquemática;
- `criarAtmosferaEstrelas` — Terra, atmosfera em camadas, estrela, disco planetário e telescópio;
- `criarColherTermica` — colheres, mãos, termômetro e transferência térmica;
- `criarLagartixaAderencia` — lagartixa estilizada, dedos, cerdas e partículas;
- `criarGeloFlutua` — água, rede cristalina esquemática, gelo e corte de lago;
- `criarPipocaEstoura` — grão, corte interno, pressão, estouro, expansão do amido e pipoca servida.

Importe pelo `index.mjs` e passe a instância `THREE`:

```js
import * as THREE from 'three';
import { criarGeloFlutua } from './biblioteca de modelos 3D/curiosidades/index.mjs';
const gelo = criarGeloFlutua(THREE);
scene.add(gelo.raiz);
gelo.animar(tempo, 'cristal');
```

O guia usa um reexport do adaptador compartilhado em `../pessoas/pessoas.mjs`, para manter uma única implementação central. Os modelos são ilustrações, não simulações físicas nem validação científica. Fontes de produção continuam em `projetos/serie-curiosidades-3d/modelos/`.
