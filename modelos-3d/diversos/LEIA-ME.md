# Modelos 3D para vídeos — coleção túnel

Primeira coleção autoral de modelos procedurais em Three.js, estilo low-poly ilustrativo. Não são reconstruções de engenharia nem estão em escala real. Arquivos separados do render do túnel em andamento: **a geração corrente não incorpora automaticamente estes modelos**. Integrá-los depois exige adaptar a cena, testar os enquadramentos e renderizar novamente.

## Modelos

- **Navio de carga:** casco 3D, contêineres, cabine, chaminé, corrimãos e radar. `animar(t)` gira o radar.
- **Rebocador:** casco, cabine, pneus defensas e guincho; `animar(t)` move guincho e inclinação.
- **Carro:** janelas, faróis e quatro rodas animadas com `animar(t)`.
- **Segmento de túnel imerso:** seção oca, pista, iluminação, tampas removíveis e junta com compressão ajustável. As dimensões são ilustrativas, não representam um projeto real de túnel.

Todos retornam uma `raiz` (`THREE.Group`) e peças/controles. Eixos: Y para cima, X no comprimento e Z na largura. Posição inicial no piso Y=0. Escalas padrão servem ao visualizador e **não representam a mesma escala física entre navio, carro e túnel**: ao compor uma cena, redimensione e verifique se o carro cabe na seção.

## Uso

```js
import * as THREE from 'three';
import { criarCarro, criarSegmentoTunel } from './modelos.mjs';

const carro = criarCarro(THREE, { cor: '#df4c43' });
const trecho = criarSegmentoTunel(THREE, {
  comprimento: 6, largura: 2.8, altura: 2.25, espessura: 0.18
});
cena.add(carro.raiz, trecho.raiz);
trecho.configurar({ tampas: false, compressao: 0.3 });
// A cada quadro, com o tempo em segundos:
carro.animar(tempo);
```

`criarNavio(THREE, {corCasco, corCabine})` e `criarRebocador(THREE, {corCasco})` funcionam da mesma maneira. Ajuste a posição/rotação/escala em `raiz`; para limpeza ao remover modelos, descarte suas geometrias e materiais quando não forem mais usados.

O visualizador roda com `node projetos/modelos-3d/servidor.mjs` e fica na porta 8017. Arraste para girar e selecione os botões para trocar de modelo. Não depende de serviço externo. Os modelos são criados em código, não são arquivos GLB/FBX, não têm rig humano e não são fotorrealistas.

## Verificações

`node projetos/modelos-3d/testar.mjs`: valida geometria, vértices finitos, controles de tampas/junta, quatro rodas, passagem vazada e restrições dimensionais. O visualizador e seus quatro botões foram testados em Chromium; as imagens `teste-*.png` são apenas amostras. O uso desses modelos não altera as condições de licença do kit Espaco-em-Codigo, inclusive a marca d'água quando um vídeo for produzido usando o kit.
