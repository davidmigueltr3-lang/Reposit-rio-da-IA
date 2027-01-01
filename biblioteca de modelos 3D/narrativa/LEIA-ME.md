# Modelos narrativos 3D

Cópia de biblioteca reutilizável que estava em `projetos/biblioteca-3d-narrativa/modelos/`, agora organizada dentro de `biblioteca de modelos 3D/` para uso entre projetos. Mantém os imports internos em `modelos/` e expõe as fábricas por `modelos/index.mjs`.

Inclui **31 modelos**: 10 estruturas/mecanismos (construção, hidráulica e telecomunicações) e 21 cenários imersivos. A lista completa está no `README.md` de origem (`projetos/biblioteca-3d-narrativa/README.md`) e as fábricas no `modelos/index.mjs` desta pasta.

```js
import * as THREE from 'three';
import { criarCasaCorte, criarCenarioPonte } from './modelos/index.mjs';
const casa = criarCasaCorte(THREE);
const ponte = criarCenarioPonte(THREE);
scene.add(casa.raiz, ponte.raiz);
casa.animar(tempo);
ponte.animar(tempo);
```

As dimensões são didáticas e ilustrativas, não projetos estruturais nem simulações validadas. Cópia de código original; a versão de produção permanece no projeto de origem.
