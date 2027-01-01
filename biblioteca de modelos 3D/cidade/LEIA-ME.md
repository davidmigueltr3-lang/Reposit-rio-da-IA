# Recursos gerais de cidade 3D

Coleção independente e reutilizável em Three.js. A página de demonstração é apenas uma composição de exemplo; **não altera nem substitui o vídeo do passarinho**. Os elementos são cartunescos e ilustrativos, não projetos arquitetônicos ou viários.

## Recursos (`ambiente.mjs`)

- `criarMaterialLuz`: `MeshStandardMaterial` iluminado pelas luzes da cena, com modulação artística suave no shader. `animar(t)` atualiza o tempo; `configurar({ intensidade, velocidade })` regula o efeito. Intensidade 0–1 e velocidade 0–4. Acrescente luzes Three.js à cena: o material não cria luzes nem sombras sozinho.
- `criarCeu`: cúpula com gradiente e halo de sol desenhados em shader. Posicione a cúpula no centro da câmera a cada quadro se desejar um céu sem paralaxe. Não é um modelo atmosférico físico.
- `criarGrama`: lâminas 3D instanciadas, com cores variadas e movimento em shader; `quantidade`, `largura`, `profundidade`, `semente` e `vento` configuráveis. A função `excluir(x,z)` evita áreas como ruas. `animar(t)` usa segundos e `configurar({vento,ativo})` altera o vento (0–2) ou visibilidade. `descartar()` libera sua geometria e seu material. Se a área excluída for grande, o limite de tentativas pode produzir menos instâncias que a quantidade solicitada.
- `criarNuvem`: volumes 3D com contorno. Após posicionar a raiz, chame `fixarOrigem()` antes de `animar(t, {vento})`; o movimento é ilustrativo.
- `criarRua`, `criarPredio`, `criarCarro`, `criarBanco`, `criarLuminaria`, `criarSemaforo`, `criarArvoreUrbana` e `criarLixeira`: objetos 3D separados para combinar como desejar. `criarSemaforo` aceita `definir('vermelho'|'amarelo'|'verde')`; `criarArvoreUrbana` aceita `animar(t, vento)`.

Os objetos retornam `raiz`; a maioria também retorna `contorno`, que pode ser configurado como nos outros modelos (`contorno.configurar({ativo, espessura, cor})`). Os carros, luminárias e semáforos não simulam trânsito ou iluminação pública. O contorno em partes sobrepostas pode gerar pequenas linhas internas, como nas nuvens. Lâminas de grama usam faces duplas e não recebem contorno individual para manter a quantidade de desenhos baixa.

```js
import * as THREE from 'three';
import { criarCeu, criarMaterialLuz, criarGrama, criarNuvem, criarBanco } from './ambiente.mjs';
const ceu = criarCeu(THREE);
const luz = criarMaterialLuz(THREE, { cor: '#58bd44', intensidade: .35 });
const grama = criarGrama(THREE, { quantidade: 1800, semente: 42, vento: .7 });
const nuvem = criarNuvem(THREE);
const banco = criarBanco(THREE);
nuvem.raiz.position.set(-3, 6, -8);
nuvem.fixarOrigem();
scene.add(ceu.raiz, grama.raiz, nuvem.raiz, banco.raiz);
// Adicione o material luz.material ao seu próprio chão e inclua luzes na cena.
// Em cada quadro:
ceu.raiz.position.copy(camera.position);
luz.animar(tempo);
grama.animar(tempo);
nuvem.animar(tempo, { vento: .7 });
```

Os shaders usam WebGL e os pontos de extensão `onBeforeCompile` do Three.js; não foram validados em WebGPU. A grama usa instancing e uma região ampla pode exigir ajuste de densidade para dispositivos lentos. Animações são funções determinísticas do tempo, não simulações de vento ou física.

## Visualização e testes

- `node projetos/cidade-3d/servidor.mjs` abre a demonstração na porta **8025**. A página permite girar, aproximar e ajustar luz, vento, grama e nuvens.
- `node --no-warnings --experimental-loader ./projetos/pessoas-3d/three-loader.mjs projetos/cidade-3d/testar.mjs` testa geometria, parâmetros, shaders e animações.
- `testar-browser.mjs` exercita o visualizador WebGL e seus controles usando Playwright/Chromium do ambiente local; capturas de desktop e celular ficam em `amostras/`.

A coleção central depende de Three.js e do utilitário de contorno compartilhado em `../pessoas/contorno.mjs`. A demonstração de referência e os testes continuam em `projetos/cidade-3d/`; inclua Three.js ao levar os módulos para outro projeto.

## Carros em movimento e shader de iluminação

`criarCarro` também retorna `rodas` (pneus e aros articulados). Para animar um carro, crie um percurso e chame `animar(t)` em cada quadro. Os carros do exemplo percorrem duas faixas em sentidos opostos e as rodas giram. No fim de cada segmento eles reaparecem no começo: é um laço ilustrativo, **sem trânsito, colisões ou física**. Para pausar sem saltos, mantenha o mesmo valor de tempo; a página tem a opção **Carros andando**.

```js
import { criarCarro, criarMovimentoCarro, criarShaderIluminacao } from './ambiente.mjs';
const carro = criarCarro(THREE, { cor: '#e36b4a' });
scene.add(carro.raiz);
const trajeto = criarMovimentoCarro(carro, {
  inicio: -9, fim: 9, velocidade: 1.15, fase: 2
});
const shader = criarShaderIluminacao(THREE, {
  intensidade: .55, direcao: [-5, 9, 5], cor: '#fff2d2'
});
shader.aplicar(scene); // aplique após adicionar os objetos
// por quadro, com tempo em segundos:
trajeto.animar(tempo);
// shader.configurar({ intensidade: .7 });
```

O percurso se desloca no eixo X; o sentido é determinado pela ordem de `inicio` e `fim`. `fase` é a distância inicial no percurso, em unidades locais. `configurar({velocidade})` aceita 0–20 unidades/s e conserva a posição no instante da última chamada de `animar`. As rodas giram visualmente, sem simulação física.

## Modelos urbanos ampliados incluídos na biblioteca central

- `modelos-imersivos.mjs`: cafeteria, apartamento, floricultura, livraria, padaria, farmácia, mercado, carro, árvore, banco, luminária, semáforo e bueiro em versões imersivas.
- `personagens-cidade.mjs`: personagens/histórias urbanas construídos sobre o adaptador compartilhado `../pessoas/pessoas.mjs`.
- A cena de demonstração e as amostras renderizadas permanecem em `projetos/cidade-3d/`. Os módulos aqui usam o contorno de `../pessoas/` e de `../narrativa/modelos/`, sem depender das rotas da aplicação do projeto.

O shader compartilhado reforça suavemente as faces voltadas à direção configurada, preservando as luzes Three.js e os shaders já usados pelo solo e pela grama. `aplicar(raiz)` percorre materiais Standard/Physical existentes, ignora as cascas de contorno e retorna quantos materiais foram adicionados; para objetos inseridos depois, chame-o novamente. `configurar` altera intensidade, direção ou cor sem recompilar, e `descartar()` restaura os callbacks dos materiais. É uma iluminação **estilizada** com shader WebGL, não raios solares volumétricos nem sombras físicas. O controle **Iluminação** da demonstração ajusta o shader e a intensidade da luz direcional.
