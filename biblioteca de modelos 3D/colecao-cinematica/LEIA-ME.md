# Coleção Cinemática 3D

Coleção de 50 modelos procedurais individuais com eixo vertical Y, materiais compartilhados por modelo, malhas nomeadas e movimento determinístico quando aplicável. São peças ilustrativas para visualização/editorial, não modelos de engenharia, parâmetros dimensionais validados ou simulação física.

## Ver a coleção

Abra [`galeria.html`](./galeria.html) por um servidor local que exponha Three.js em `/three/` e os arquivos do catálogo em `/central-modelos/`. No repositório, `projetos/chuva-no-bueiro/servidor-previa.mjs` já publica esses caminhos. A galeria tem câmera orbital, zoom, centralização, pausar/retomar animação, filtros, busca e layout adaptável a celular.

A biblioteca precisa de Three.js fornecido pelo projeto hospedeiro. A galeria usa `three/build/three.module.js` e `three/examples/jsm/controls/OrbitControls.js`; nenhum pacote adicional é baixado por esta coleção.

## API

```js
import * as THREE from 'three';
import { criarModeloCinematico } from './colecao-cinematica/index.mjs';

const modelo = criarModeloCinematico(THREE, 'jardim-biorretencao', { mostrarContorno: true });
scene.add(modelo.raiz);
modelo.animar(tempoEmSegundos);
modelo.configurar({ animada: false, mostrarContorno: false });
```

O modelo contém `raiz`, `metadata`, `animar(tempo)` e `configurar({ animada, escala, mostrarContorno, ...estadosEspecíficos })`. O contorno começa ligado por padrão, pode ser desabilitado ao criar a peça (`{ mostrarContorno: false }`) ou alternado depois por `modelo.configurar({ mostrarContorno: false })`. A escala e os demais estados dependem da peça; veja os nomes registrados em cada fábrica. A coleção também exporta aliases `criar...` para cada um dos 50 IDs e `FABRICAS_COLECAO_CINEMATICA` para integração por dados.

## Tratamento visual e interiores

O kit compartilhado `geometria.mjs` oferece caixas com chanfros low-poly e um contorno escuro por mesh, alinhado à malha original e sem duplicar sua geometria. Os contornos não recebem sombras; a galeria conta apenas as malhas-base na ficha e permite ligar/desligar o efeito. Veículos, equipamentos, instrumentos e elementos de espaço público receberam chanfros seletivos para suavizar volumes sem arredondar detalhes funcionais.

Os cinco edifícios são apresentados como maquetes em corte aberto: a escola revela salas, mezaninos, escada e mobiliário; a biblioteca, salão, estantes e terminal; a unidade de saúde, recepção, espera e maca; o mercado, bancas, cestos e luminárias; e a casa de estação elevatória, bombas, tubulações e painel de operação. São interiores ilustrativos e simplificados, não plantas arquitetônicas ou especificações construtivas.

## Famílias

Cada família possui cinco objetos, com geometria especializada própria:

- `edificios.mjs`: escola, biblioteca, saúde, mercado e casa de estação elevatória.
- `veiculos.mjs`: ônibus, van, coleta, bicicleta cargueira e moto elétrica.
- `equipamentos.mjs`: abrigo, hidrante, bicicletário, totem e reciclagem.
- `hidraulica.mjs`: caixa, válvula, bomba, reservatório e medidor.
- `ecologia.mjs`: jardim, bacia, telhado verde, margem e cisterna.
- `energia.mjs`: solar, eólica, recarga, bateria e transformador.
- `ciencia.mjs`: coluna, filtro, amostragem, microscópio e sonda.
- `obra.mjs`: escavadeira, rolo, guindaste, andaime e barreira.
- `meteorologia.mjs`: estação, pluviômetro, calha, sensor de nível e nuvem.
- `espaco.mjs`: passarela, travessia, parque, bueiro duplo e galeria.

A ficha de cada peça contém ID, nome, família, categoria, dimensões conceituais, paleta, descrição e detalhes. Os IDs e perfis do manifesto só são contados porque cada ficha aponta para um construtor funcional; a validação de fábrica e de assinatura geométrica fica em `testar.mjs`.

## Verificação reproduzível

Da raiz do repositório:

```sh
node "biblioteca de modelos 3D/colecao-cinematica/testar.mjs"
node "biblioteca de modelos 3D/colecao-cinematica/testar-galeria.mjs"
```

O primeiro percorre todas as fábricas em Three.js e verifica 50 IDs, nomes e assinaturas geométricas únicos, bounds positivos, vértices finitos, nomeação de meshes, animação e configuração. O segundo inicia um servidor local, percorre todos os objetos no Chromium/SwiftShader e testa busca, filtros, controles e adaptação móvel. Para repetir em outro repositório, a galeria precisa de Chromium/Playwright e de um servidor que publique `/three/` e `/central-modelos/`.

Direção de arte, acessibilidade, decisões para explicação de escoamento e referências estão em [`PESQUISA.md`](./PESQUISA.md). O catálogo central e a contagem consolidada ficam em [`../CATALOGO.md`](../CATALOGO.md) e [`../catalogo.json`](../catalogo.json).
