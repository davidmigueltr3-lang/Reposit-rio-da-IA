# Modelos de ciência (alta qualidade)

Nove modelos procedurais em Three.js, sem texturas externas: o detalhe vem de shaders (ruído fBm) e de geometria densa. Estilo mais realista que as outras coleções, sem o contorno preto. A imagem `previa.png` mostra todos, renderizados no Chromium com SwiftShader (sem GPU).

| Função | O que é | Opções principais |
|---|---|---|
| `criarTerra` | Continentes, oceano com brilho, gelo polar, luzes de cidades no lado escuro, nuvens e atmosfera | `raio`, `luz`, `nuvens`, `semente` · `configurarLuz([x,y,z])` |
| `criarLua` | Crateras reais na geometria, bordas elevadas e mares escuros | `raio`, `crateras`, `semente`, `detalhe` (2 a 7) |
| `criarSol` | Granulação animada, manchas, coroa em 3 camadas e `PointLight` própria | `raio`, `intensidadeLuz` |
| `criarPlanetaAnelado` | Gigante gasoso com faixas turbulentas e anéis com divisão | `raio`, `aneis`, `inclinacao`, `corA`, `corB` |
| `criarFoguete` | Corpo por revolução, ogiva, janelas, aletas, bocal e chama que cintila | `altura`, `corCorpo`, `corDetalhe`, `aletas` · `ligarMotor(bool)` |
| `criarSatelite` | Manta dourada, painéis solares com células, antena parabólica | `tamanho`, `corPainel` |
| `criarAtomo` | Núcleo (prótons e nêutrons), camadas 2/8/18/32 e elétrons em órbita | `protons`, `neutrons`, `eletrons`, `escala` |
| `criarDNA` | Dupla hélice com pares A–T e G–C coloridos | `pares`, `voltas`, `altura`, `raio`, `semente` |
| `criarCelula` | Membrana, núcleo, mitocôndrias com cristas, Golgi, retículo, lisossomos, ribossomos | `raio`, `mitocondrias`, `semente` |

Todas retornam `{ raiz, animar(t), ... }` (`t` em segundos, determinístico) e validam as opções (erro `RangeError` fora da faixa). Também exporta `aleatorio(semente)` e `descartar(raiz)` (libera geometrias e materiais).

```js
import * as THREE from 'three';
import { criarTerra, criarLua, criarFoguete } from './ciencia/corpos.mjs';

const terra = criarTerra(THREE, { luz: [4, 1.5, 3] });
const lua = criarLua(THREE, { raio: 0.27 });
lua.raiz.position.set(3, 0, 0);
cena.add(terra.raiz, lua.raiz);
// por quadro:
terra.animar(tempo); lua.animar(tempo);
```

## Observações

- **Luz:** Lua, foguete, satélite, átomo, DNA e célula usam materiais padrão: precisam de luzes na cena (uma `DirectionalLight` mais uma `AmbientLight` bastam). Terra e planeta anelado calculam a própria luz pela direção em `luz`; o Sol brilha sozinho.
- **Escala:** é ilustrativa. Terra, Lua, Sol e os demais não guardam proporção real entre si; o átomo e a célula são didáticos, não científicos.
- **Átomo:** elétrons em órbitas planas são o modelo de Bohr, uma simplificação. Diga isso na narração se a precisão importar.
- **Validado:** os módulos carregam e animam no Node (`npm test`) e foram renderizados em WebGL (SwiftShader). Não foram testados em WebGPU, em GPU real nem em celular. Os shaders mais pesados (Terra, Sol) em tela cheia a 30 fps não foram medidos.
- **Limites visuais conhecidos:** a Lua usa ruído barato, então há uma leve estrias na superfície de perto; os anéis do planeta são opacos o bastante para esconder estrelas atrás, mas sem sombra do planeta.
