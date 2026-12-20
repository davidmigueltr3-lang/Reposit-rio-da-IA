# Modelos 3D

Coleção de modelos 3D usados nos vídeos de ciência, reunidos numa pasta só. São modelos procedurais em Three.js (criados em código, não arquivos GLB/FBX) mais alguns arquivos GLB/OBJ externos. Estilo cartunesco/ilustrativo, com contorno preto grosso; não são fotorrealistas nem simulações físicas.

As cópias originais (com servidores de demonstração, testes e vídeos de amostra) continuam no workspace de produção, fora deste repositório; esta pasta é a versão organizada para reuso.

## Testar

Rode `npm install && npm test` dentro de `modelos-3d/`. O teste de fumaça (`testar.mjs`) cria todos os modelos, roda as 18 ações e 14 expressões das pessoas e confere que uma ação não deixa resíduo na seguinte. `pessoas/three-loader.mjs` resolve o `three` instalado aqui (ou o arquivo indicado em `THREE_PATH`).

## Conteúdo

| Pasta | O que tem | Funções principais |
|---|---|---|
| `pessoas/` | Pessoas 3D com ações, expressões, relógio e corrente (adaptadas do Vetor Vivo, MIT) + contorno cartunesco | `criarPessoa`, `criarRelogio`, `criarCorrente`, `criarContorno` |
| `passarinho/` | Casa, passarinho, poste, fio, árvore, estrutura metálica, casa urbana, marcador | `criarCasa`, `criarPassarinho`, `criarPoste`, `criarFio`, `criarArvore`, `criarEstruturaMetalica`, `criarCasaUrbana`, `criarMarcador` |
| `cidade/` | Céu, grama, nuvens, rua, prédios, carros animados, banco, luminária, semáforo, árvore urbana, lixeira, shader de luz | `criarCeu`, `criarGrama`, `criarNuvem`, `criarRua`, `criarPredio`, `criarCarro`, `criarMovimentoCarro`, `criarShaderIluminacao` etc. |
| `raio-trovao/` | Nuvem de tempestade, raio, ar aquecido, ondas sonoras, chuva, relógio 3D, régua de distância, abrigo, pulso de luz | `criarRaio`, `criarNuvemTempestade`, `criarOndasSonoras`, `criarChuva`, `criarRelogio3D`, `criarReguaDistancia` etc. |
| `diversos/` | Navio de carga, rebocador, carro e segmento de túnel imerso | `criarNavio`, `criarRebocador`, `criarCarro`, `criarSegmentoTunel` |
| `ciencia/` | Terra, Lua, Sol, planeta anelado, foguete, satélite, átomo, DNA e célula, em estilo realista e com shaders procedurais (ver `ciencia/previa.png`) | `criarTerra`, `criarLua`, `criarSol`, `criarPlanetaAnelado`, `criarFoguete`, `criarSatelite`, `criarAtomo`, `criarDNA`, `criarCelula` |
| `arquivos-glb/` | Arquivos GLB/OBJ externos (herói, luvas de boxe, crânio) | carregar com `GLTFLoader` (Three.js) |

Cada subpasta tem seu próprio `LEIA-ME.md` com detalhes de uso (quando existia no projeto original).

## Uso

Todos os módulos `.mjs` recebem o Three.js como primeiro argumento e retornam um objeto com `raiz` (um `THREE.Group`) para adicionar à cena. Animações são funções determinísticas do tempo (`animar(t)`, com `t` em segundos).

```js
import * as THREE from 'three';
import { criarPessoa } from './pessoas/pessoas.mjs';
import { criarCasa, criarPassarinho } from './passarinho/modelos.mjs';
import { criarCeu, criarGrama, criarRua } from './cidade/ambiente.mjs';

const pessoa = criarPessoa(THREE, { cabelo: 'crespo', camisa: '#e19a4d' });
cena.add(pessoa.raiz);
pessoa.expressar('surpresa');
pessoa.animar(tempo, 'pensar'); // tempo em segundos
```

Dependência: Three.js (os módulos importam apenas caminhos relativos entre si; `pessoas/` inclui o código do Vetor Vivo em `vetor_vivo/`, licença MIT). Os imports relativos entre as pastas (`../pessoas/contorno.mjs`) foram mantidos, então a estrutura de pastas desta pasta deve ser preservada.

## Licenças

Veja `CREDITOS.md`. Resumo: Vetor Vivo e Herói 3D (3D Animation/Canal 38) são MIT; luvas de boxe CC BY 3.0; crânio CC0. Os modelos autorais em código podem ser reusados livremente.
