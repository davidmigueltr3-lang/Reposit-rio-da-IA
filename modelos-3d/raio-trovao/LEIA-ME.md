# Modelos e efeitos — raio e trovão

Biblioteca e demonstração preparadas para o roteiro sobre por que vemos o raio antes de ouvir o trovão. São **recursos para montar o vídeo**, não um vídeo pronto nem uma simulação científica de tempestade. Não há narração nesta etapa, nem foi alterado o vídeo do passarinho.

## Recursos em `efeitos-tempestade.mjs`

- `criarCeuTempestade`: cúpula com shader de gradiente e `iluminar(valor)` para reagir ao clarão.
- `criarNuvemTempestade`: nuvem volumétrica escura com contorno e balanço ilustrativo.
- `criarRaio`: canal ramificado de malhas 3D com semente configurável, flashes breves e luz pontual. `animar(t)` retorna a intensidade para coordenar outros efeitos. `principal` guarda os pontos do canal.
- `criarArAquecido`: brilho quente com shader ao redor do canal para **representar** o aquecimento do ar; recebe `caminho: raio.principal`.
- `criarPulsoLuz`: marcador de luz entre dois pontos, com tempo configurável.
- `criarOndasSonoras`: cascas esféricas em shader. `criarOndasCanal` oferece emissores em diferentes pontos do canal, para ilustrar que partes diferentes podem produzir sons que chegam em momentos distintos.
- `criarChuva`: gotas em GPU, com opção `excluir(x,z)` para a área da casa. É uma exclusão visual por posição inicial, não uma simulação de colisão com telhados.
- `criarAbrigo`: casa em **corte visual**, com paredes e teto para mostrar uma pessoa dentro. Não representa uma construção real nem recomenda usar estruturas abertas como abrigo.
- `criarRelogio3D` e `criarReguaDistancia`: instrumentos visuais para os trechos sobre tempo e distância; cabe à edição acrescentar os números e as unidades corretos.

A demonstração também usa os prédios, carros animados, árvores, grama e rua de `../cidade-3d/ambiente.mjs` e o personagem com expressões e ações de `../pessoas-3d/pessoas.mjs`. O personagem reage ao clarão e olha o relógio na visualização de distância.

```js
import * as THREE from 'three';
import { criarRaio, criarArAquecido, criarOndasSonoras } from './efeitos-tempestade.mjs';
const raio = criarRaio(THREE, { altura: 5.8, semente: 43 });
const ar = criarArAquecido(THREE, { altura: 5.8, caminho: raio.principal });
const ondas = criarOndasSonoras(THREE);
scene.add(raio.raiz, ar.raiz, ondas.raiz);
// Ajuste as posições em sua composição; a origem do raio é o topo do canal.
// Por quadro, com t em segundos desde a descarga:
const brilho = raio.animar(t);
ar.animar(t);
ondas.animar(t - .75); // atraso ilustrativo, a adaptar à narração
```

Todos os tempos, posições e escalas da demonstração são **artísticos**: o movimento visível da luz é deliberadamente desacelerado e as ondas não representam velocidades ou distâncias reais. Elas são gráficas; sons podem chegar de partes diferentes do canal, mas os círculos não mostram a propagação completa na atmosfera. O raio é uma forma estilizada, não uma descarga simulada. Os shaders são para WebGL; não foram testados em WebGPU. É preciso mapear as ações e sincronizar efeitos e legendas quando houver áudio de narração.

## Sons sintéticos

Em `sons/`: trovão (5,4 s), chuva (6 s) e sopro para uma onda (1,5 s), gerados localmente por `gerar-sons.py`. Não são gravações reais. O botão da demonstração toca apenas uma amostra por clique; ela **não está sincronizada automaticamente** à sequência visual. Os arquivos foram decodificados e a reprodução no navegador foi exercitada, mas os sons **não foram avaliados por audição** nem mixados com narração. Não há geração de voz paga.

## Segurança e fontes

- A descarga aquece rapidamente o ar, que se expande e gera a onda sonora; sons de diferentes partes do canal podem chegar em momentos diferentes: [National Weather Service — Understanding Lightning: Thunder](https://www.weather.gov/safety/lightning-science-thunder).
- A regra dos cerca de três segundos por quilômetro é uma **estimativa**. Só contar em um local seguro: ouvir trovão significa que há risco. A orientação é entrar em uma construção adequada e esperar pelo menos 30 minutos após o último trovão: [National Weather Service — Lightning Tips](https://www.weather.gov/safety/lightning-tips).
- O modelo de abrigo aberto na frente é um **corte de ilustração**, não um abrigo aberto recomendado. Deixe isso claro na montagem final, com a pessoa dentro de uma construção fechada e longe de janelas.

## Ver e testar

- `node projetos/raio-trovao/servidor.mjs`: demonstração na porta **8026**, com seleção de vistas, controle de tempo, chuva e amostras de som.
- `node --no-warnings --experimental-loader ./projetos/pessoas-3d/three-loader.mjs projetos/raio-trovao/testar.mjs`: testes de geometria, parâmetros, tempos, semente e animação.
- `testar-browser.mjs`: exercita as vistas, shaders, controles e carregamento das três amostras com Playwright; capturas em `amostras/` foram inspecionadas.

Depende de Three.js local, `../cidade-3d/ambiente.mjs` e `../pessoas-3d/` (incluindo o adaptador Vetor Vivo, licença MIT em `../pessoas-3d/vetor_vivo/LICENSE`). Adeque as licenças e dependências ao transportar os arquivos. Os recursos desta etapa não foram publicados no GitHub.
