# Robótica e sensores 3D

Modelos procedurais reutilizáveis copiados de `projetos/robo-militar/modelos/`; os imports de contorno foram ligados à implementação única em `../pessoas/contorno.mjs`.

- `robo-militar.mjs`: robô terrestre estilizado de reconhecimento e desativação, **sem armas**, com esteiras, torre de sensores, braço e pinça. Exporta `criarRoboMilitar`, `criarCameraTermica` e `criarLidar`.
- `efeitos-robo.mjs`: varreduras, pulsos e marcadores visuais de sensores.
- `cenarios-robo.mjs`: corte didático de solo, fragmento metálico inerte, ondas de GPR, alvo/monitor térmico, fumaça e sala LIDAR.
- `diagramas-didaticos.mjs`: diagramas de GPR, LIDAR e escala térmica.

```js
import * as THREE from 'three';
import { criarRoboMilitar } from './biblioteca de modelos 3D/robotica/robo-militar.mjs';
const robo = criarRoboMilitar(THREE);
scene.add(robo.raiz);
robo.animar(tempo, 'patrulhar');
```

Ações e detalhes de uso estão no código-fonte e em `projetos/robo-militar/modelos/LEIA-ME.md`. Os objetos, sensores e efeitos são ilustrações: não representam engenharia, medidas, desempenho, detecção funcional ou instruções de fabricação. A versão central mantém seus próprios arquivos e o projeto original continua intacto.
