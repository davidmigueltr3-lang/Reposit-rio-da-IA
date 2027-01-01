# Catálogo da biblioteca 3D

Índice central para não refazer modelos já existentes. Caminhos nesta tabela são relativos a `biblioteca de modelos 3D/`. Os arquivos-fonte de produção permanecem em `projetos/`; a coluna **origem** leva até eles.

## Módulos reutilizáveis

| Família | Conteúdo principal | Arquivos centrais | Origem |
|---|---|---|---|
| **Pessoas** | Personagem articulado, cabelos/roupas, ações, expressões, relógio, corrente e contorno | [`pessoas/`](./pessoas/) — `criarPessoa`, `criarRelogio`, `criarCorrente`, `criarContorno` | [`projetos/pessoas-3d/`](../projetos/pessoas-3d/) |
| **Passarinho / casa / poste** | Passarinho animado, casa rural e urbana, poste, fio, árvore, marcador, estrutura metálica e efeitos de folhagem/brisa | [`passarinho/`](./passarinho/) | [`projetos/passarinho-eletricidade/`](../projetos/passarinho-eletricidade/) |
| **Cidade básica** | Céu, grama, nuvens, rua, prédios, carros, banco, luminária, semáforo, árvore urbana, lixeira, shader de luz e personagens | [`cidade/ambiente.mjs`](./cidade/ambiente.mjs), [`cidade/personagens-cidade.mjs`](./cidade/personagens-cidade.mjs) | [`projetos/cidade-3d/`](../projetos/cidade-3d/) |
| **Cidade imersiva** | Cafeteria, apartamento, floricultura, livraria, padaria, farmácia, mercado, carro, árvore, banco, luminária, semáforo e bueiro | [`cidade/modelos-imersivos.mjs`](./cidade/modelos-imersivos.mjs) | [`projetos/cidade-3d/modelos-imersivos.mjs`](../projetos/cidade-3d/modelos-imersivos.mjs) |
| **Raio e trovão** | Céu/nuvem de tempestade, raio, chuva, ondas sonoras, abrigo, relógio, régua de distância, pulso de luz e ar aquecido | [`raio-trovao/`](./raio-trovao/) — `criarRaio`, `criarChuva`, `criarAbrigo` e demais fábricas | [`projetos/raio-trovao/`](../projetos/raio-trovao/) |
| **Diversos** | Navio de carga, rebocador, carro e segmento de túnel imerso | [`diversos/modelos.mjs`](./diversos/modelos.mjs) | [`projetos/modelos-3d/modelos.mjs`](../projetos/modelos-3d/modelos.mjs) |
| **Construção, hidráulica e telecom** | **31 modelos**: 10 modelos-base/mecanismos e 21 cenários (obra, ponte, túnel, metrô, tratamento, drenagem, data center, redes e outros) | [`narrativa/modelos/index.mjs`](./narrativa/modelos/index.mjs) | [`projetos/biblioteca-3d-narrativa/modelos/`](../projetos/biblioteca-3d-narrativa/modelos/) |
| **Curiosidades científicas** | Janela de avião, atmosfera/estrelas, colher térmica, lagartixa, gelo flutuante e pipoca em corte/estouro | [`curiosidades/index.mjs`](./curiosidades/index.mjs) | [`projetos/serie-curiosidades-3d/modelos/`](../projetos/serie-curiosidades-3d/modelos/) |
| **Robótica e sensores** | Robô terrestre ilustrativo, câmera térmica, LIDAR, efeitos, corte de solo, sala de sensores e diagramas didáticos | [`robotica/`](./robotica/) — `criarRoboMilitar`, `criarCameraTermica`, `criarLidar` e fábricas de cenário/diagrama | [`projetos/robo-militar/modelos/`](../projetos/robo-militar/modelos/) |
| **Drenagem pluvial** | Diorama em corte, modelo exportado e fonte editável Blender | [`drenagem/`](./drenagem/) | [`projetos/chuva-no-bueiro/modelos/`](../projetos/chuva-no-bueiro/modelos/) |
| **Coleção Cinemática** | 50 modelos procedurais distintos: arquitetura cívica, mobilidade, equipamentos, hidráulica, infraestrutura verde, energia, ciência, obras, meteorologia e espaço público | [`colecao-cinematica/`](./colecao-cinematica/) — [`galeria interativa`](./colecao-cinematica/galeria.html), API [`index.mjs`](./colecao-cinematica/index.mjs) | Modelagem procedural autoral do catálogo central |
| **Efeitos cinematográficos** | Frentes sonoras, impacto com faíscas, nuvem orbital multicolorida, feixe volumétrico, ambiente e sombra em shaders, síntese Web Audio | [`efeitos/`](./efeitos/) — [`API procedural`](./efeitos/cinematicos.mjs), [`demo interativa`](../projetos/laboratorio-efeitos-3d/) | Funções de efeito auxiliares; não são modelos-base e não entram na contagem de 157 |

### Coleção Cinemática — modelos e validação

A nova coleção está em [`colecao-cinematica/`](./colecao-cinematica/). A [`galeria interativa`](./colecao-cinematica/galeria.html) permite orbitar e aproximar modelos, pausar animações, filtrar por categoria e buscar por nome/descrição. Cada peça pode ser criada sob demanda com `criarModeloCinematico(THREE, id)`; as 50 fábricas individuais e a tabela de IDs ficam em [`index.mjs`](./colecao-cinematica/index.mjs) e [`manifesto.mjs`](./colecao-cinematica/manifesto.mjs).

| Família | Peças (5 por família) |
|---|---|
| Arquitetura cívica | Escola comunitária, biblioteca de bairro, unidade de saúde, mercado municipal, casa de estação elevatória |
| Mobilidade urbana | Ônibus, van de serviço, caminhão de coleta seletiva, bicicleta cargueira, moto elétrica |
| Equipamentos de rua | Abrigo acessível, hidrante, bicicletário, totem de orientação, estação de reciclagem |
| Hidráulica e drenagem | Caixa de inspeção, válvula gaveta, bomba submersível, reservatório de amortecimento, medidor ultrassônico |
| Infraestrutura verde | Jardim de biorretenção, bacia de infiltração, telhado verde, margem nativa, cisterna residencial |
| Energia | Seguidor solar, turbina eólica, recarga de veículos, bateria estacionária, transformador em corte |
| Ciência | Coluna de infiltração, filtro em corte, kit de amostragem, microscópio, sonda de pH |
| Obras | Escavadeira, rolo compactador, guindaste, andaime com proteção, barreira modular |
| Meteorologia | Estação meteorológica, pluviômetro, calha de captação, sensor de nível, nuvem didática |
| Espaço público e drenagem de rua | Passarela acessível, travessia elevada, parque esponja, bueiro duplo, galeria múltipla em corte |

**Desambiguação:** a `Casa de estação elevatória` desta coleção representa a edificação técnica e sua sala de máquinas; o modelo `Estação elevatória` em [`narrativa/modelos/`](./narrativa/modelos/) representa uma câmara de bombas de esgoto em corte, com nível d'água e componentes operacionais. São modelos complementares em escala e finalidade, não duplicatas.

`testar.mjs` constrói as 50 peças com Three.js, confere IDs e nomes, dimensões, vértices finitos, nomes de malhas, animações/estados e assinaturas baseadas em geometria, topologia, posição e material. Resultado atual: **50/50 IDs, nomes e assinaturas geométricas únicos; 2.410 meshes e 110.946 triângulos** somados. `testar-galeria.mjs` percorre as 50 no navegador e testa filtros, busca, pausa de animação e layout móvel (390 px, sem transbordamento). Isso valida execução e distinção estrutural; continua necessária revisão visual/auditiva humana ao integrar assets em vídeo. A pesquisa e as decisões de direção de arte estão em [`PESQUISA.md`](./colecao-cinematica/PESQUISA.md).

### Laboratório Cinemático — efeitos e roteiros

O [`Laboratório Cinemático`](../projetos/laboratorio-efeitos-3d/) combina os efeitos reutilizáveis de `efeitos/` com quatro personagens, 44 expressões faciais, 18 ações, quatro coreografias, quatro efeitos visuais, sombra real/shader e cinco cues de áudio sintético. Rode `node projetos/laboratorio-efeitos-3d/servidor.mjs` para abrir a demo em `http://localhost:8077`; os dez rascunhos de roteiro ficam em [`roteiros/`](../projetos/laboratorio-efeitos-3d/roteiros/). Áudio não é gravação real nem foi avaliado por audição crítica; revisar fatos, som e volume antes de publicar.

Essas funções são utilitários de cena, não modelos-base; por isso a contagem de **157 modelos/entradas-base** permanece inalterada.

### Modelos em arquivos de malha

| Modelo | Arquivo central | Origem / licença |
|---|---|---|
| Herói 3D Canal 38 | [`arquivos-glb/heroi-canal38.glb`](./arquivos-glb/heroi-canal38.glb) | `projetos/robo-militar/modelos/arquivos-glb/`; MIT em [`arquivos-glb/LICENSE-CANAL38.txt`](./arquivos-glb/LICENSE-CANAL38.txt) |
| Luva de boxe (J-Toastie) | [`arquivos-glb/boxing-glove-jtoastie.glb`](./arquivos-glb/boxing-glove-jtoastie.glb) | Poly Pizza; CC BY 3.0 — veja [`CREDITOS.md`](./CREDITOS.md) |
| Luvas de boxe (Zsky) | [`arquivos-glb/boxing-gloves-zsky.glb`](./arquivos-glb/boxing-gloves-zsky.glb) | Poly Pizza; CC BY 3.0 — veja [`CREDITOS.md`](./CREDITOS.md) |
| Crânio humano low-poly | [`arquivos-glb/skull-Low4K.obj`](./arquivos-glb/skull-Low4K.obj) | OpenGameArt; CC0 — veja [`CREDITOS.md`](./CREDITOS.md) |
| Drenagem pluvial esquemática | [`drenagem/drenagem-pluvial-esquematica.glb`](./drenagem/drenagem-pluvial-esquematica.glb), [`drenagem/drenagem-pluvial-esquematica.blend`](./drenagem/drenagem-pluvial-esquematica.blend) | Modelo autoral ilustrativo; script-fonte em `drenagem/criar_drenagem.py` |

O Herói Canal 38 que aparece em vários projetos é guardado **uma única vez** na biblioteca central; as cópias que os projetos usam permanecem nos seus diretórios para não quebrar seus caminhos.

## Cenas com modelos ainda embutidos

Parte das geometrias foi criada dentro do código de uma cena de vídeo, em vez de uma fábrica importável. As 23 cópias de consulta estão em [`cenas-de-projeto/`](./cenas-de-projeto/); são identificadas por projeto e versão, mas não são módulos autônomos. Para abrir/rodar uma dessas cenas, use seu projeto original, com HTML, dependências e assets originais.

Incluem fontes das famílias **buraco negro/astronomia e relógios**, **panela de pressão**, **casa no barranco**, curiosidades de placas solares e percepção do tempo, e revisões de cenas de referência. Os caminhos de origem e a ressalva de execução estão em [`cenas-de-projeto/LEIA-ME.md`](./cenas-de-projeto/LEIA-ME.md).

## Contagem de referência

Pelo critério de **entradas-base/fábricas de modelos reutilizáveis**, o catálogo lista **153 modelos procedurais ou adaptados**: 3 pessoas/acessórios, 8 passarinho/casa/estrutura, 26 itens de cidade (11 básicos, 13 imersivos e 2 personagens), 11 peças de raio/trovão, 4 veículos/infraestrutura, 31 modelos narrativos, 6 curiosidades, 13 itens de robótica, 1 diorama de drenagem e **50 modelos distintos da Coleção Cinemática**. Há ainda **4 malhas externas** (Herói Canal 38, duas luvas e o crânio), totalizando **157 entradas-base**. A fonte `.blend` e a exportação `.glb` da drenagem são o mesmo modelo e contam uma vez; cópias do mesmo GLB nos projetos também não contam de novo.

Esse número não conta cada combinação de roupa/pose/cor como modelo separado nem tenta desmembrar as geometrias internas de **23 arquivos de cenas completas** arquivados em `cenas-de-projeto/`. Essas cenas trazem variantes e modelos inline adicionais, então 157 é a contagem do catálogo reutilizável, não um total de cada malha/variação criada em todos os renders.

## Convenções

- Nos módulos reutilizáveis, a fábrica recebe `THREE` e normalmente retorna `{ raiz, ... }`; as animações são determinísticas por tempo em segundos.
- As medidas e forças são ilustrativas, salvo validação explicitamente documentada; não usar como engenharia, projeto executivo ou simulação física.
- Veja [`LEIA-ME.md`](./LEIA-ME.md) para importar, [`CREDITOS.md`](./CREDITOS.md) para licenças e as instruções específicas em cada subpasta.
