# Modelos 3D

Biblioteca de **54 modelos 3D reutilizáveis** (162 variantes) no estilo do `espaco-em-codigo`: Three.js puro, feito em código (sem arquivo de modelo, sem textura), com o mesmo cel-shading de 3 faixas — **sombra puxada para o roxo (nunca preta)**, luz puxada para o quente, luz de contorno fria e brilho em faixa. Cada modelo é independente: dá para copiar a pasta inteira para outro projeto ou usar só um arquivo de `modelos/`.

| Categoria | Modelos |
|---|---|
| natureza | árvore (redonda/pinheiro/palmeira), arbusto, flor, pedra, montanha, nuvem, cacto, cogumelo |
| construcoes | casa, prédio, arranha-céu, farol, moinho, castelo, poste de luz, barraca |
| objetos | cadeira, mesa, lâmpada, baú, barril, caixote, bandeira, fogueira |
| veiculos | carro, ônibus, avião, helicóptero, veleiro, foguete, bicicleta, trem |
| espaco | planeta, lua, satélite, estação espacial, asteroide, cometa, telescópio, óvni |
| tecnologia | robô de esteiras, drone, antena radar, painel solar, computador, servidor |
| personagens | pessoa (adulto/criança/cabelo longo), astronauta, robô-amigo, alienígena, gato, cachorro, pássaro, peixe |

## Usar

```js
import * as THREE from 'three';
import { criar, CATALOGO, definirLuz } from './index.js';

definirLuz(-0.5, 0.8, 0.6);                              // opcional: de onde vem a luz (vale para todos os modelos)
const m = criar('pessoa', { variante: 2, semente: 7 });  // { grupo, animar, info, dispose }
cena.add(m.grupo);
m.grupo.position.set(2, 0, 0);                           // é um THREE.Group comum: mova, gire, escale
// no loop de render:
m.animar(tempoEmSegundos, 'andar');                      // a ação é opcional; ver CATALOGO.pessoa.acoes
// ao remover da cena:
m.dispose();
```

Os modelos usam um `ShaderMaterial` próprio (não dependem das luzes da cena), então funcionam em qualquer `Scene` sem configurar iluminação. Para o visual completo do estúdio, some **bloom + grão** na pós-produção e fundo escuro.

Opções aceitas por todos: `variante` (0, 1, 2), `semente` (muda detalhes: copas, pedras, cores de pessoas…), `cor` (cor principal: nome da paleta `PAL` ou hex). `pessoa` aceita ainda `pele`, `cabelo`, `camisa`, `calca`, `altura`.

## Convenções (valem para todo modelo novo)

- Unidades em **metros**; origem no **centro da base** (y = 0 é o chão); **frente = +z**; y para cima.
- `criarX(opc) → { grupo, animar(t, acao?), info, dispose }`. `info` = `{ id, nome, categoria, altura, largura, profundidade, acoes?, flutua? }`.
- **`animar` é pura**: só ATRIBUI posição/rotação/escala a partir de `t` (nada de acumular com `+=`, nada de estado). Mesmo `t` = mesma pose, em qualquer ordem.
- Sem `Math.random` (use `aleatorio(semente)`), sem `document`/`window`/canvas: assim o modelo roda no Node e é verificável sem GPU.
- Cores só pela paleta `PAL` (`nucleo/paleta.js`); materiais só por `matEstilo()` / `matBrilho()`. Peças que não contam para as medidas (halos, feixes, sombra) levam `userData.semMedida = true`.
- Orçamento: até 400 peças por modelo.
- Objetos no ar (avião, drone, planeta…) declaram `flutua: true` em `embalar(..., { flutua: true })`.

## Ferramentas (`npm install` uma vez)

```bash
npm run verificar                  # contrato de todos os modelos, no Node (sem navegador): 0 erro(s) esperado
npm run folha -- --cat veiculos    # PNG de contato em saida/ (Chrome sem janela). Sem GPU: --swiftshader 1
npm run folha -- --ids pessoa --acao andar --swiftshader 1
npm run ver                        # visualizador ao vivo em http://127.0.0.1:8080/?ao_vivo=1&cat=personagens
```

Sem GPU (servidor/CI), aponte o Chrome com `CHROME_PATH=/caminho/do/chrome`.

## Adicionar um modelo

1. Crie `criarX(opc)` em `modelos/<categoria>.js` usando `nucleo/formas.js` (`caixa`, `cilindro`, `esfera`, `cone`, `torno`, `extrudar`, `telhado`, `pivo`, `sombraDeChao`…) e termine com `embalar(id, nome, categoria, raiz, animar, extra)`.
2. Registre em `index.js` com `def(...)`.
3. `npm run verificar` e `npm run folha -- --ids <id>` até ficar limpo e bonito.

Personagens de duas pernas reutilizam o esqueleto de `modelos/_bipede.js` (ações `parado, andar, correr, acenar, pular, dancar`).
