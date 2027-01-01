# Biblioteca central de modelos 3D

Esta pasta consolida para consulta e reuso os modelos 3D que aparecem nas prévias do repositório. Ela reúne uma cópia organizada do catálogo `modelos-3d/`, os módulos procedurais, arquivos-fonte/editáveis, GLB/OBJ e cenas de referência com geometrias embutidas. Inclui também o modelo de pipoca mais recente. Os originais são mantidos para não quebrar as prévias. Consulte [`CATALOGO.md`](./CATALOGO.md) para localizar cada modelo e sua origem; [`CREDITOS.md`](./CREDITOS.md) registra as licenças.

Os arquivos dos projetos originais continuam em `projetos/` para não quebrar os vídeos e as ferramentas existentes. As cópias organizadas aqui são o ponto de partida para usos futuros; quando um recurso tiver duas versões, o catálogo identifica a versão e a origem em vez de apagar a anterior.

## Famílias da biblioteca

| Pasta | Conteúdo |
|---|---|
| `pessoas/` | Personagens Vetor Vivo adaptados, ações, expressões, acessórios e contorno. |
| `passarinho/` | Casa, passarinho, poste, fio, árvore, estrutura metálica, casa urbana e folhagem. |
| `cidade/` | Rua, prédios, carros, céu, grama, árvores, bueiro, mobiliário e cenas/avatares urbanos. |
| `raio-trovao/` | Tempestade, nuvem, raio, chuva, ondas sonoras, abrigo, relógio, distância e luz. |
| `diversos/` | Navio, rebocador, carro e segmentos de túnel. |
| `narrativa/modelos/` | Biblioteca de 31 modelos narrativos: construção, hidráulica, telecomunicações e cenários. |
| `curiosidades/` | Seis modelos didáticos: janela de avião, atmosfera, colher térmica, lagartixa, gelo e pipoca. |
| `robotica/` | Robô terrestre ilustrativo, sensores, FX, cortes de solo e diagramas. |
| `drenagem/` | Modelo esquemático de drenagem em GLB e fonte editável Blender, com script de geração. |
| `colecao-cinematica/` | 50 modelos procedurais distintos, fábricas reutilizáveis, galeria 3D e critérios de arte/QA. |
| `efeitos/` | Ondas sonoras ilustrativas, impacto cênico, nuvem orbital de partículas, feixe e sombras em shader, mais síntese Web Audio sem autoplay. |
| `arquivos-glb/` | Herói Canal 38, duas luvas de boxe e crânio; confira créditos/licenças antes de redistribuir. |
| `cenas-de-projeto/` | 23 cópias de cenas completas que contêm modelos desenhados diretamente no código; são referência, não módulos independentes. |

## Laboratório de efeitos

A demonstração interativa em [`projetos/laboratorio-efeitos-3d/`](../projetos/laboratorio-efeitos-3d/) usa a API de `efeitos/` com quatro personagens, 44 expressões faciais, ações, quatro efeitos visuais, shaders de luz/sombra e dez roteiros. Rode `node projetos/laboratorio-efeitos-3d/servidor.mjs` para abrir o palco na porta 8077. Efeitos e sons são ilustrativos; veja as limitações e testes no `LEIA-ME.md` do projeto.

## Uso rápido

Os módulos reutilizáveis recebem a instância `THREE` e normalmente retornam um objeto com `raiz`, pronto para adicionar à cena. As animações recebem tempo em segundos. Exemplo:

```js
import * as THREE from 'three';
import { criarPessoa } from './pessoas/pessoas.mjs';
import { criarCasa } from './passarinho/modelos.mjs';
import { criarCasaCorte } from './narrativa/modelos/index.mjs';
import { criarGeloFlutua } from './curiosidades/index.mjs';
import { criarRoboMilitar } from './robotica/robo-militar.mjs';
import { criarModeloCinematico } from './colecao-cinematica/index.mjs';

const pessoa = criarPessoa(THREE, { cabelo: 'crespo', camisa: '#e19a4d' });
const casa = criarCasa(THREE);
const corte = criarCasaCorte(THREE);
const gelo = criarGeloFlutua(THREE);
const robo = criarRoboMilitar(THREE);
const drenagemVerde = criarModeloCinematico(THREE, 'jardim-biorretencao');
scene.add(pessoa.raiz, casa.raiz, corte.raiz, gelo.raiz, robo.raiz, drenagemVerde.raiz);
drenagemVerde.animar(tempoEmSegundos);
```

Para um arquivo de malha, use `GLTFLoader` com o GLB em `arquivos-glb/` ou `drenagem/`. O `.blend` é a fonte editável do modelo de drenagem. Os itens são ilustrações estilizadas; não representam engenharia, medidas reais ou simulações físicas validadas.

## Manutenção

- Comece pelo [`CATALOGO.md`](./CATALOGO.md) antes de criar um modelo repetido.
- Mantenha cada família em sua subpasta e preserve os imports relativos.
- Registre no catálogo o nome, caminho, projeto de origem, formatos, dependências e licença.
- Não substitua uma versão antiga por outra sem conferir quais cenas ainda a usam; preserve a origem em `projetos/`.
- As cenas dentro de `cenas-de-projeto/` são cópias de consulta. Para executá-las, use o projeto original indicado no próprio catálogo, pois HTML, servidor, legendas e recursos da cena não foram duplicados.
