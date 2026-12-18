# Guia de uso do Vetor vivo

Gerado por `node vetor_vivo/guia/gerar.mjs`. Fontes: os ativos, `guia/usos.json` (quando usar, escrito à mão) e `guia/encaixe.json` (encaixe medido com `node vetor_vivo/encaixe.mjs`). A mesma informação, para a IA, está em `guia/catalogo_ia.json`.

## Como montar uma cena

- Escolha a peça pelo uso (usos, momentos, tags) e confira o encaixe medido no fundo e no humor do vídeo.
- Leve só o que precisa: soCamadas(peca, ['assunto']) tira o palco, o bokeh, o céu e o chão que vinham com a peça (kit/camadas.js).
- Monte o cenário de propósito com a família ambientes: céu (fundo), palco-de-luz ou halo-de-foco (fundo, atrás da peça), chao, bokeh ou particulas (ambiente, ou frente).
- Para usar uma peça inteira como cenário de outra (o prédio como fundo, a árvore como contexto): comoCamada(soCamadas(peca, ['assunto']), 'contexto').
- Onde o encaixe diz precisaDeApoio, ponha o apoio indicado atrás da peça (ex.: halo-de-foco no humor tenso; palco-de-luz claro atrás de peça branca no fundo claro).

Exemplo (veja a cena `cenas/ambientes_demo.js`):

```js
import { soCamadas } from '../kit/camadas.js';
import { familia as AMB } from '../ativos/ambientes.js';
import { familia as ELENCO } from '../ativos/personagens.js';

const ceu = await AMB.itens.ceu.criar({ tipo: 'crepusculo' });
const halo = await AMB.itens['halo-de-foco'].criar({ cor: 'laranja' });   // separa a peça do fundo
const bia = soCamadas(await ELENCO.itens.bia.criar({ expressao: 'feliz' }), ['assunto']);   // só a peça, sem o palco dela
const faiscas = await AMB.itens.particulas.criar({ tipo: 'faiscas' });
[ceu, halo, bia, faiscas].forEach((o) => raiz.add(o.raiz));   // e em animar(t): cada o.animar(t)
```

## As camadas

| Camada | O que é |
|---|---|
| `fundo` | atrás de tudo: céu, parede, disco de luz, halo grande |
| `ambiente` | soltos no ar: bokeh, poeira, estrelas, partículas (as "bolinhas") |
| `chao` | onde a peça pisa: chão, calçada, poça de luz, névoa rente (a sombra de contato da própria peça fica com a peça) |
| `contexto` | objetos que só dão contexto: árvore, poste, móvel ao lado |
| `assunto` | a peça em si: o que não tem marca, o que é daPeca (brilho, textura, sombra de contato) e o que foi forçado como assunto |
| `frente` | primeiro plano: moitas, juncos, bokeh da frente |

## Encaixe de cor (medido)

Cada peça, sozinha, em 4 fundos e nos 4 humores. "ok": o contorno se separa do fundo; "fraco": separa pouco; "some": parte da peça some no fundo. É medido sem cenário atrás: com um halo de foco ou um palco atrás, "fraco" e "some" se resolvem.

| Condição | ok | fraco | some |
|---|---|---|---|
| fundo noite | 100 | 2 | 3 |
| fundo violeta | 104 | 0 | 1 |
| fundo dia | 99 | 6 | 0 |
| fundo claro | 94 | 7 | 4 |
| humor fofinho | 101 | 2 | 2 |
| humor neutro | 98 | 5 | 2 |
| humor sério | 95 | 6 | 4 |
| humor tenso | 83 | 18 | 4 |

Duas regras saem daí:

- **Humor tenso:** a paleta escurece a peça junto com o fundo, e muitas ficam fracas. Ponha um `ambientes/halo-de-foco` (magenta ou vermelho) ou um palco atrás da peça.
- **Fundo claro:** peça branca (jaleco, ambulância, glóbulo branco) lava no fundo. Ponha `ambientes/palco-de-luz` com `claro: true` atrás, que dá um disco pastel para a peça se destacar.

## Por momento do vídeo

- **Gancho (primeiros segundos):** `ambientes/palco-de-luz`, `ambientes/bokeh`, `ambientes/halo-de-foco`, `ambientes/ceu`, `ambientes/chao`, `ambientes/particulas`, `bacterias/espirilo`, `bacterias/bacteria-com-flagelo`, `bacterias/virus`, `bacterias/campo-do-microscopio`, `carros/ambulancia`, `carros/carro-de-policia`, `carros/carro-de-bombeiro`, `carros/carro-em-corte`, `carros/transito`, `cidades/skyline-dia`, `cidades/rua`, `cidades/ponte`, `cidades/casa-em-corte`, `cidades/metro-subterraneo`, `cidades/bairro-completo`, `corpo/silhueta`, `corpo/esqueleto`, `corpo/sistema-camadas-revelar`, `corpo/coracao`, `corpo/cerebro`, `corpo/sistema-digestivo`, `corpo/figado-estados`, `corpo/escada-de-niveis`, `corpo/balanca-de-banheiro`, `corpo/painel-de-ultrassom`, `corpo/barra-de-fases`, `corpo/calendario-que-vira`, `corpo/corte-do-figado`, `corpo/figado-que-chora`, `corpo/gota-e-fio`, `corpo/rins-e-bexiga`, `corpo/mao-ossos`, `espaco/campo-de-estrelas`, `espaco/planeta-rochoso`, `espaco/planeta-gasoso-aneis`, `espaco/planeta-oceano`, `espaco/lua-fases`, `espaco/estrela-sol`, `espaco/cometa`, `espaco/campo-de-asteroides`, `espaco/foguete`, `espaco/nave-exploradora`, `espaco/estacao-espacial`, `espaco/astronauta`, `espaco/buraco-negro`, `personagens/nico`, `personagens/tico`, `personagens/seu-bruno`, `personagens/barrigudo`, `personagens/barrigudo-de-frente`, `personagens/elenco-lado-a-lado`, `personagens/nico-andando`, `personagens/nico-poses`, `pessoas/ciclo-de-corrida`, `pessoas/cabelos`, `pessoas/rostos`
- **Explicação:** `ambientes/palco-de-luz`, `ambientes/bokeh`, `ambientes/halo-de-foco`, `ambientes/chao`, `bacterias/bacilo`, `bacterias/coco`, `bacterias/diplococo-e-cadeia`, `bacterias/espirilo`, `bacterias/vibriao`, `bacterias/bacteria-com-flagelo`, `bacterias/bacteria-em-corte`, `bacterias/divisao-binaria`, `bacterias/colonia`, `bacterias/virus`, `bacterias/globulo-branco`, `bacterias/celula-humana-em-corte`, `bacterias/campo-do-microscopio`, `carros/sedan`, `carros/hatch`, `carros/van`, `carros/picape`, `carros/caminhao`, `carros/carro-de-bombeiro`, `carros/bicicleta`, `carros/carro-em-corte`, `carros/farol-e-luzes`, `carros/transito`, `cidades/predios`, `cidades/rua`, `cidades/arvores-e-parque`, `cidades/ponte`, `cidades/torre-de-radio`, `cidades/casa-em-corte`, `cidades/metro-subterraneo`, `cidades/mobiliario-urbano`, `corpo/esqueleto`, `corpo/corpo-em-camadas`, `corpo/coracao`, `corpo/pulmoes`, `corpo/cerebro`, `corpo/sistema-digestivo`, `corpo/figado-estados`, `corpo/escada-de-niveis`, `corpo/grade-de-celulas`, `corpo/balanca-de-banheiro`, `corpo/grupo-de-pessoinhas`, `corpo/painel-de-ultrassom`, `corpo/barra-de-fases`, `corpo/calendario-que-vira`, `corpo/corte-do-figado`, `corpo/gota-e-fio`, `corpo/sistema-circulatorio`, `corpo/rins-e-bexiga`, `corpo/olho-em-corte`, `corpo/mao-ossos`, `corpo/dente-em-corte`, `espaco/planeta-rochoso`, `espaco/planeta-gasoso-aneis`, `espaco/planeta-oceano`, `espaco/lua-fases`, `espaco/estrela-sol`, `espaco/cometa`, `espaco/campo-de-asteroides`, `espaco/estacao-espacial`, `espaco/satelite`, `espaco/astronauta`, `espaco/galaxia-espiral`, `espaco/buraco-negro`, `espaco/nebulosa`, `espaco/sistema-solar-orbitas`, `personagens/bia`, `personagens/vo-ze`, `personagens/dra-lia`, `personagens/nico-poses`, `pessoas/adultos`, `pessoas/criancas`, `pessoas/idosos`, `pessoas/ciclo-de-corrida`, `pessoas/poses`, `pessoas/ocupacoes`, `pessoas/multidao`, `pessoas/cabelos`, `pessoas/roupas`, `pessoas/sorteados`
- **Comparação:** `bacterias/bacilo`, `bacterias/diplococo-e-cadeia`, `bacterias/espirilo`, `bacterias/vibriao`, `bacterias/bacteria-com-flagelo`, `bacterias/bacteria-em-corte`, `bacterias/virus`, `bacterias/globulo-branco`, `bacterias/celula-humana-em-corte`, `carros/sedan`, `carros/hatch`, `carros/suv`, `carros/caminhao`, `carros/onibus`, `carros/taxi`, `carros/moto`, `carros/bicicleta`, `carros/carro-em-corte`, `cidades/predios`, `cidades/arvores-e-parque`, `corpo/silhueta`, `corpo/corpo-em-camadas`, `corpo/pulmoes`, `corpo/figado-estados`, `corpo/escada-de-niveis`, `corpo/grade-de-celulas`, `corpo/grupo-de-pessoinhas`, `corpo/painel-de-ultrassom`, `corpo/olho-em-corte`, `corpo/dente-em-corte`, `espaco/planeta-rochoso`, `espaco/planeta-gasoso-aneis`, `espaco/lua-fases`, `espaco/estrela-sol`, `espaco/sistema-solar-orbitas`, `personagens/vo-ze`, `pessoas/adultos`, `pessoas/criancas`, `pessoas/idosos`, `pessoas/ocupacoes`, `pessoas/cabelos`, `pessoas/roupas`, `pessoas/corpos`
- **Escala (tamanho):** `bacterias/divisao-binaria`, `bacterias/colonia`, `bacterias/globulo-branco`, `bacterias/campo-do-microscopio`, `carros/sedan`, `carros/caminhao`, `carros/onibus`, `cidades/predios`, `cidades/torre-de-radio`, `cidades/metro-subterraneo`, `cidades/bairro-completo`, `cidades/mobiliario-urbano`, `corpo/sistema-circulatorio`, `espaco/galaxia-espiral`, `personagens/elenco-lado-a-lado`, `pessoas/criancas`, `pessoas/multidao`, `pessoas/sorteados`, `pessoas/corpos`
- **Transição:** `ambientes/palco-de-luz`, `ambientes/bokeh`, `ambientes/ceu`, `bacterias/bacilo`, `bacterias/diplococo-e-cadeia`, `bacterias/bacteria-com-flagelo`, `bacterias/celula-humana-em-corte`, `bacterias/campo-do-microscopio`, `carros/suv`, `carros/van`, `carros/picape`, `carros/onibus`, `carros/taxi`, `carros/ambulancia`, `carros/moto`, `carros/bicicleta`, `carros/farol-e-luzes`, `carros/transito`, `cidades/skyline-dia`, `cidades/skyline-noite`, `cidades/arvores-e-parque`, `cidades/ponte`, `cidades/bairro-completo`, `cidades/mobiliario-urbano`, `corpo/silhueta`, `corpo/corpo-em-camadas`, `corpo/sistema-camadas-revelar`, `corpo/calendario-que-vira`, `corpo/corte-do-figado`, `corpo/sistema-circulatorio`, `espaco/campo-de-estrelas`, `espaco/campo-de-asteroides`, `espaco/foguete`, `espaco/nave-exploradora`, `espaco/satelite`, `espaco/nebulosa`, `personagens/nico`, `personagens/dra-lia`, `personagens/nico-andando`, `pessoas/ciclo-de-andar`
- **Virada:** `ambientes/halo-de-foco`, `ambientes/ceu`, `ambientes/chao`, `ambientes/particulas`, `bacterias/coco`, `bacterias/divisao-binaria`, `bacterias/colonia`, `bacterias/globulo-branco`, `carros/ambulancia`, `carros/carro-de-policia`, `carros/carro-de-bombeiro`, `carros/farol-e-luzes`, `corpo/gota-e-fio`, `corpo/dente-em-corte`, `espaco/estrela-sol`, `espaco/foguete`, `espaco/buraco-negro`, `espaco/nebulosa`, `personagens/nico`, `personagens/bia`, `personagens/tico`, `personagens/dra-lia`, `personagens/seu-bruno`, `personagens/nico-poses`, `pessoas/rostos`
- **Fechamento:** `ambientes/bokeh`, `ambientes/ceu`, `ambientes/particulas`, `cidades/skyline-dia`, `cidades/skyline-noite`, `espaco/campo-de-estrelas`, `espaco/planeta-oceano`, `espaco/galaxia-espiral`, `personagens/nico`

## Ambientes (cenário à parte: palco, bokeh, halo, céu, chão, partículas)

O cenário escolhido de propósito, que vai atrás, embaixo ou na frente de qualquer peça usada só com o assunto. Serve para todo tipo de vídeo, e é o que resolve a peça que some no fundo: halo ou palco atrás no humor tenso, palco claro atrás de peça branca no fundo claro.

### `ambientes/palco-de-luz`

- Ponha atrás de um personagem ou de uma peça que está se apresentando: o disco de luz e a poça no chão dizem "olha para cá".
- Use quando a pessoa entra no vídeo ou quando o assunto muda: o palco novo marca o bloco novo.
- No fundo claro, a versão clara dá um disco pastel atrás da peça; é o que faz um jaleco branco ou uma ambulância não sumir.

humores pelo conteúdo: fofinho, neutro, serio · camadas: fundo, ambiente, chao.

Combina com: `personagens/nico`, `personagens/dra-lia`, `ambientes/chao`, `ambientes/bokeh`, `ambientes/ceu`.

Evite: Não ponha palco atrás de uma cena que já tem cenário (rua, skyline, céu de planeta): ele vira um círculo sem motivo no meio do lugar.

### `ambientes/bokeh`

- Use atrás da peça para dar profundidade sem chamar atenção: são as bolinhas fora de foco, em três tamanhos, andando devagar.
- A versão da frente, com círculos grandes e bem transparentes, passa na frente de tudo e faz o quadro parecer filmado com lente.
- Escolha o tom pelo clima: frio para ciência e noite, quente para coisa boa ou calor, misto para o estilo de sempre.

humores pelo conteúdo: fofinho, neutro, serio, tenso · camadas: ambiente, frente.

Combina com: `ambientes/palco-de-luz`, `ambientes/halo-de-foco`, `ambientes/ceu`, `espaco/planeta-oceano`, `bacterias/bacilo`.

Evite: Não use bokeh grande atrás de peça pequena e cheia de detalhe: as bolinhas competem com ela.

### `ambientes/halo-de-foco`

- Ponha atrás da peça quando ela some no fundo: no humor tenso, a paleta escurece a peça junto com o fundo, e o halo devolve o contorno.
- Use atrás de personagem de pele e cabelo escuros num fundo escuro, para o rosto e o cabelo não se perderem.
- Na versão clara, com aro, separa peça branca do fundo claro.

humores pelo conteúdo: fofinho, neutro, serio, tenso · camadas: fundo.

Combina com: `corpo/cerebro`, `personagens/bia`, `personagens/seu-bruno`, `ambientes/ceu`, `ambientes/particulas`.

Evite: Não ponha halo de cor parecida com a da peça: o laranja atrás de uma peça laranja não separa nada.

### `ambientes/ceu`

- Use como fundo de qualquer cena ao ar livre: noite com estrelas, noite com lua, crepúsculo, dia ou tempestade.
- Troque o céu para marcar o tempo da história: dia no começo, crepúsculo quando algo vai mudar, noite quando chega o problema.
- A tempestade, com relâmpago duplo, abre ou acompanha a parte tensa do vídeo.

humores pelo conteúdo: fofinho, neutro, serio, tenso · camadas: fundo, ambiente.

Combina com: `ambientes/halo-de-foco`, `ambientes/chao`, `personagens/nico`, `cidades/skyline-noite`, `carros/transito`.

Evite: Não junte este céu com uma peça que já traz céu próprio (skyline, trânsito, foguete) sem tirar o céu dela antes: soCamadas(peca, ["assunto", "contexto", "chao"]).

### `ambientes/chao`

- Ponha embaixo da peça para ela pisar em algum lugar: poça de luz num palco, névoa rente num lugar misterioso, piso de estúdio numa explicação.
- No fundo claro, use a sombra suave: sem ela a peça parece flutuar.
- A névoa rente, em duas camadas que andam em sentidos opostos, deixa a cena do humor tenso mais pesada.

humores pelo conteúdo: fofinho, neutro, serio, tenso · camadas: chao.

Combina com: `ambientes/palco-de-luz`, `ambientes/ceu`, `personagens/nico`, `pessoas/adultos`, `ambientes/particulas`.

Evite: Não use a poça de luz embaixo de peça que voa ou flutua (nave, planeta, célula): chão embaixo de coisa no ar engana o olho.

### `ambientes/particulas`

- Use a poeira subindo devagar para a cena nunca ficar parada, mesmo quando a peça está quieta.
- As faíscas em volta da peça marcam o momento em que algo dá certo ou é descoberto.
- Bolhas servem para água e mundo microscópico; brasas subindo, para calor, perigo e o humor tenso.

humores pelo conteúdo: fofinho, neutro, serio, tenso · camadas: ambiente.

Combina com: `ambientes/ceu`, `ambientes/halo-de-foco`, `bacterias/campo-do-microscopio`, `personagens/nico-poses`, `espaco/nebulosa`.

Evite: Não use faíscas em notícia ruim nem brasas num vídeo fofo: as partículas dizem o clima antes da voz.

## Bactérias e mundo microscópico

O mundo que só se vê no microscópio: bactérias de todas as formas, vírus, glóbulo branco e célula humana, cada um com o próprio movimento. Entra em vídeos de infecção, defesa do corpo, higiene, remédio e de como uma bactéria se multiplica.

### `bacterias/bacilo`

- Use quando a fala diz só “bactéria”, num vídeo sobre infecção, comida estragada ou mão suja: o bastão é a forma que todo mundo reconhece.
- Ponha ao lado do coco, do espirilo e do vibrião para comparar as formas de bactéria.
- A variante com endósporo explica por que certas bactérias aguentam calor e secura: mostre o esporo dentro do bastão.
- A de pontas quadradas, com septo e dois cromossomos, é o instante antes de ela se dividir; corte dela para a divisão binária.

humores pelo conteúdo: neutro, serio, tenso · encaixa sozinha em: fundo noite, fundo violeta, fundo dia, fundo claro, humor fofinho, humor neutro, humor sério, humor tenso · camadas: fundo, ambiente, assunto, frente.

Combina com: `bacterias/coco`, `bacterias/espirilo`, `bacterias/divisao-binaria`, `bacterias/globulo-branco`, `bacterias/campo-do-microscopio`.

### `bacterias/coco`

- Use quando a fala cita uma bactéria redonda, ou quando o vídeo precisa de uma bactéria que se entenda rápido numa tela pequena.
- A variante com cápsula em anéis mostra a capa que protege a bactéria; ponha na virada em que a defesa do corpo escorrega e não consegue engolir.
- A de grânulos mostra a bactéria guardando reserva, num vídeo sobre como ela aguenta um tempo sem comida.

humores pelo conteúdo: neutro, serio, tenso · encaixa sozinha em: fundo noite, fundo violeta, fundo dia, fundo claro, humor fofinho, humor neutro · camadas: fundo, ambiente, assunto, frente.

Precisa de apoio em: humor sério, humor tenso (ambientes/halo-de-foco ou ambientes/palco-de-luz atrás).

Combina com: `bacterias/bacilo`, `bacterias/diplococo-e-cadeia`, `bacterias/globulo-branco`, `bacterias/colonia`, `bacterias/bacteria-em-corte`.

### `bacterias/diplococo-e-cadeia`

- Use quando o vídeo explica que algumas bactérias vivem grudadas: em par, em fila ou em cacho.
- A cadeia e o cacho contam de onde vêm os nomes estreptococo (corrente) e estafilococo (cacho de uva); mostre os dois lado a lado.
- Serve de passo entre o coco sozinho e a colônia: primeiro uma, depois o grupo, depois a multidão.

humores pelo conteúdo: neutro, serio, tenso · encaixa sozinha em: fundo noite, fundo violeta, fundo dia, fundo claro, humor fofinho, humor neutro, humor sério · camadas: fundo, ambiente, assunto, frente.

Precisa de apoio em: humor tenso (ambientes/halo-de-foco ou ambientes/palco-de-luz atrás).

Combina com: `bacterias/coco`, `bacterias/colonia`, `bacterias/campo-do-microscopio`, `bacterias/globulo-branco`.

### `bacterias/espirilo`

- Feche a comparação das formas com ele: bastão, bolinha e espiral.
- O giro da hélice chama o olho; use no gancho de um vídeo sobre a bactéria em forma de saca-rolhas.
- Os tufos de flagelo nas pontas entram quando a fala explica como essa bactéria se move.

humores pelo conteúdo: neutro, serio, tenso · encaixa sozinha em: fundo noite, fundo violeta, fundo dia, fundo claro, humor fofinho, humor neutro, humor sério · camadas: fundo, ambiente, assunto, frente.

Precisa de apoio em: humor tenso (ambientes/halo-de-foco ou ambientes/palco-de-luz atrás).

Combina com: `bacterias/bacilo`, `bacterias/coco`, `bacterias/vibriao`, `bacterias/bacteria-com-flagelo`, `bacterias/campo-do-microscopio`.

Evite: Não use para falar da velocidade real: ele gira bem mais rápido do que gira de verdade.

### `bacterias/vibriao`

- Use quando a fala cita a bactéria em forma de vírgula, como a da cólera, num vídeo sobre água contaminada.
- Complete a comparação das formas com ela: bastão, bolinha, espiral e vírgula.
- O flagelo único, ondulando numa ponta, mostra que algumas bactérias têm um rabo só.

humores pelo conteúdo: neutro, serio, tenso · encaixa sozinha em: fundo noite, fundo violeta, fundo dia, fundo claro, humor fofinho, humor neutro, humor sério, humor tenso · camadas: fundo, ambiente, assunto, frente.

Combina com: `bacterias/espirilo`, `bacterias/bacilo`, `bacterias/bacteria-com-flagelo`, `bacterias/campo-do-microscopio`, `cidades/metro-subterraneo`.

### `bacterias/bacteria-com-flagelo`

- Abra um vídeo de micróbio com ela nadando: o corpo acelera, a câmera vai atrás e o olho fica preso.
- Mostre as quatro variantes em sequência para explicar os jeitos de ter flagelo: um só, um tufo, espalhados pelo corpo, um em cada ponta.
- Use como ponte entre dois assuntos do mundo micro: a câmera segue a bactéria e o fundo passa.

humores pelo conteúdo: fofinho, neutro, serio · encaixa sozinha em: fundo noite, fundo violeta, fundo dia, fundo claro, humor fofinho, humor neutro, humor sério, humor tenso · camadas: fundo, ambiente, assunto, frente.

Combina com: `bacterias/espirilo`, `bacterias/vibriao`, `bacterias/globulo-branco`, `bacterias/campo-do-microscopio`, `bacterias/bacteria-em-corte`.

Evite: Não use para explicar o motor do flagelo: aqui ele é uma onda, não uma hélice que gira.

### `bacterias/bacteria-em-corte`

- Use quando a voz pergunta o que tem dentro de uma bactéria e conta que ela não tem núcleo: o DNA fica solto, num novelo.
- Ponha a Gram-positiva ao lado da Gram-negativa para mostrar a diferença de parede, num vídeo sobre por que um antibiótico funciona numa e não na outra.
- Corte da célula humana para ela e compare: a nossa célula tem núcleo, a bactéria não.

humores pelo conteúdo: neutro, serio · encaixa sozinha em: fundo noite, fundo violeta, fundo dia, fundo claro, humor fofinho, humor neutro, humor sério, humor tenso · camadas: fundo, ambiente, assunto, frente.

Combina com: `bacterias/celula-humana-em-corte`, `bacterias/bacilo`, `bacterias/virus`, `bacterias/divisao-binaria`, `bacterias/coco`.

Evite: Não abra o vídeo com ela: o corte só se entende depois que a bactéria inteira já apareceu.

### `bacterias/divisao-binaria`

- Use quando a fala diz que uma bactéria vira duas, e duas viram quatro, num vídeo sobre comida que estraga fora da geladeira.
- É a virada de um vídeo de higiene: a cintura fecha, a filha sai, e a voz conta que nas melhores condições isso acontece a cada 20 minutos.
- Repita o laço com várias cópias para chegar à escala: uma, duas, quatro, até virar colônia.

humores pelo conteúdo: fofinho, neutro, tenso · encaixa sozinha em: fundo noite, fundo violeta, fundo dia, fundo claro, humor fofinho, humor neutro, humor sério, humor tenso · camadas: fundo, ambiente, assunto, frente.

Combina com: `bacterias/colonia`, `bacterias/bacilo`, `bacterias/bacteria-em-corte`, `bacterias/campo-do-microscopio`, `bacterias/coco`.

Evite: Não deixe a tela sugerir que leva segundos: na tela são 12, na vida real cerca de 20 minutos.

### `bacterias/colonia`

- Use na escala: depois de uma bactéria só, mostre a colônia nascendo do centro para fora.
- A camada brilhante por cima das células é o biofilme; use num vídeo sobre a placa dos dentes ou a gosma do ralo da pia.
- A variante densa dá o susto da virada num vídeo de higiene, quando a voz conta quantas bactérias cabem num lugar pequeno.

humores pelo conteúdo: neutro, serio, tenso · encaixa sozinha em: fundo noite, fundo violeta, fundo dia, fundo claro, humor fofinho, humor neutro, humor sério, humor tenso · camadas: fundo, ambiente, assunto, frente.

Combina com: `bacterias/divisao-binaria`, `bacterias/diplococo-e-cadeia`, `bacterias/campo-do-microscopio`, `corpo/dente-em-corte`, `bacterias/globulo-branco`.

### `bacterias/virus`

- Use quando a fala diz “vírus” num vídeo sobre gripe, resfriado ou vacina; o de espículas é a imagem de vírus que o público já conhece.
- O bacteriófago injetando DNA é um gancho forte: parece uma nave pousando na bactéria, e a cauda contrai com mola.
- O envelopado, com a capa de gordura em duas camadas, explica por que o sabão desmancha certos vírus.
- Compare com a bactéria em corte: o vírus não tem citoplasma nem ribossomo, só a capa e o material genético dentro.

humores pelo conteúdo: neutro, serio, tenso · encaixa sozinha em: fundo noite, fundo violeta, fundo dia, fundo claro, humor fofinho, humor neutro, humor sério, humor tenso · camadas: fundo, ambiente, assunto, frente, contexto.

Combina com: `bacterias/bacteria-em-corte`, `bacterias/globulo-branco`, `bacterias/celula-humana-em-corte`, `bacterias/bacilo`, `bacterias/campo-do-microscopio`.

Evite: Não ponha do mesmo tamanho da bactéria numa comparação de escala: o vírus está muito ampliado, o real é dezenas de vezes menor.

### `bacterias/globulo-branco`

- Use na virada de um vídeo sobre machucado ou infecção: a defesa do corpo chega e engole a bactéria.
- Mostre a sequência inteira para explicar como o corpo se defende: reconhece, abraça, engole e digere.
- Compare neutrófilo, macrófago e eosinófilo pelo formato do núcleo, num vídeo sobre os tipos de defesa do sangue.
- A bactéria ao lado do glóbulo já dá a escala; diga que na vida real a diferença de tamanho é ainda maior.

humores pelo conteúdo: neutro, serio, tenso · encaixa sozinha em: fundo noite, fundo violeta, fundo dia, humor fofinho, humor neutro, humor sério, humor tenso · camadas: fundo, ambiente, contexto, assunto, frente.

Precisa de apoio em: fundo claro (ambientes/palco-de-luz (claro) ou ambientes/halo-de-foco (claro) atrás).

Combina com: `bacterias/bacilo`, `bacterias/virus`, `bacterias/campo-do-microscopio`, `corpo/sistema-circulatorio`, `bacterias/coco`.

### `bacterias/celula-humana-em-corte`

- Use quando a voz diz “cada célula do seu corpo tem...” e explica o núcleo, as mitocôndrias e o resto por dentro.
- A do intestino, com as microvilosidades, entra num vídeo sobre como a comida é absorvida; corte do sistema digestivo para ela.
- A do fígado, com gordura e glicogênio guardados, mostra o fígado como estoque de energia.
- Ponha ao lado da bactéria em corte para comparar: a nossa célula tem núcleo, a bactéria não.

humores pelo conteúdo: neutro, serio · encaixa sozinha em: fundo noite, fundo violeta, fundo dia, fundo claro, humor fofinho, humor neutro, humor sério, humor tenso · camadas: fundo, ambiente, assunto, frente.

Combina com: `bacterias/bacteria-em-corte`, `corpo/sistema-digestivo`, `bacterias/virus`, `bacterias/campo-do-microscopio`, `corpo/corpo-em-camadas`.

Evite: Não use para comparar tamanho com a bactéria: a célula está encolhida, e num corte real as organelas não aparecem todas juntas.

### `bacterias/campo-do-microscopio`

- Use como passagem para o mundo pequeno: corte da mão, da água ou do sangue para a ocular, como se a câmera olhasse pelo microscópio.
- A gota de lagoa, com paramécio, algas e diatomáceas, abre um vídeo sobre a vida que cabe numa gota d'água.
- A de sangue, com hemácias rolando e glóbulos brancos, mostra o que tem no seu sangue antes de entrar no detalhe.
- A barra de escala vem sem número; a voz diz o tamanho real do que aparece.

humores pelo conteúdo: fofinho, neutro, serio · encaixa sozinha em: fundo violeta, fundo dia, fundo claro · camadas: fundo, ambiente, contexto, assunto, frente.

Precisa de apoio em: fundo noite, humor fofinho, humor neutro, humor sério, humor tenso (ambientes/halo-de-foco ou ambientes/palco-de-luz atrás).

Combina com: `bacterias/globulo-branco`, `bacterias/bacteria-com-flagelo`, `bacterias/colonia`, `corpo/sistema-circulatorio`, `personagens/dra-lia`, `pessoas/ocupacoes`.

## Carros

Veículos de rua vistos de lado, do hatch ao caminhão de bombeiro, mais moto e bicicleta com gente em cima, um carro em corte e uma estrada pronta. Entra em vídeos de cidade e trânsito, de como o carro funciona, de elétrico contra combustão e de emergência.

### `carros/sedan`

- Use como o carro comum da história: a família indo para a escola, o motorista preso no trânsito, o carro parado na porta de casa.
- Com a luz de freio ou o pisca aceso, mostra a manobra: o carro que vai frear ou virar na esquina.
- É a régua de tamanho dos veículos: ponha ao lado do ônibus ou do caminhão para mostrar quanto eles são maiores.

humores pelo conteúdo: fofinho, neutro · encaixa sozinha em: fundo noite, fundo violeta, fundo dia, fundo claro, humor fofinho, humor neutro, humor sério, humor tenso · camadas: assunto.

Combina com: `cidades/rua`, `carros/onibus`, `carros/caminhao`, `carros/farol-e-luzes`, `cidades/bairro-completo`, `pessoas/corpos`.

### `carros/hatch`

- Use como o carro pequeno da cidade: o primeiro carro de alguém, a vaga apertada, o trânsito do centro.
- Ponha ao lado do sedan e do SUV para comparar tamanho e espaço num vídeo sobre carros.
- Troque a cor e o teto para encher uma rua ou um estacionamento sem repetir o mesmo carro.

humores pelo conteúdo: fofinho, neutro · encaixa sozinha em: fundo noite, fundo violeta, fundo dia, fundo claro, humor fofinho, humor neutro, humor sério · camadas: assunto.

Precisa de apoio em: humor tenso (ambientes/halo-de-foco ou ambientes/palco-de-luz atrás).

Combina com: `carros/sedan`, `carros/suv`, `cidades/rua`, `cidades/bairro-completo`, `cidades/mobiliario-urbano`.

### `carros/suv`

- Use para a viagem de família: a caixa de teto já conta que tem mala e estrada pela frente.
- Ponha ao lado do hatch para mostrar a diferença de altura e de tamanho.
- Atravessando a ponte, faz o plano de chegada a uma cidade nova.

humores pelo conteúdo: fofinho, neutro · encaixa sozinha em: fundo violeta, fundo dia, fundo claro · camadas: assunto.

Precisa de apoio em: fundo noite, humor fofinho, humor neutro, humor sério, humor tenso (ambientes/halo-de-foco ou ambientes/palco-de-luz atrás).

Combina com: `carros/hatch`, `carros/sedan`, `cidades/ponte`, `cidades/arvores-e-parque`, `carros/picape`.

### `carros/van`

- Use para entrega, transporte escolar ou equipe de trabalho chegando ao local.
- Parada na frente da loja, conta que a mercadoria chegou, num vídeo sobre como as coisas chegam até você.
- A faixa lateral muda de cor por variante: use cores diferentes para empresas diferentes na mesma história, sem logotipo.

humores pelo conteúdo: fofinho, neutro · encaixa sozinha em: fundo violeta, fundo dia, fundo claro · camadas: assunto.

Precisa de apoio em: fundo noite, humor fofinho, humor neutro, humor sério, humor tenso (ambientes/halo-de-foco ou ambientes/palco-de-luz atrás).

Combina com: `cidades/predios`, `carros/caminhao`, `cidades/rua`, `pessoas/ocupacoes`, `carros/ambulancia`.

Evite: Não planeje gente entrando pela porta: o trilho da porta de correr está desenhado, mas a porta não abre.

### `carros/picape`

- Use para mudança, obra ou trabalho no campo: a carga que quica na caçamba conta que a estrada é ruim.
- Com caixas, entra num vídeo de entrega ou mudança; com barris, num vídeo sobre carga e peso.
- Vazia, é o carro grande do interior, bom para histórias fora da cidade.

humores pelo conteúdo: fofinho, neutro · encaixa sozinha em: fundo noite, fundo violeta, fundo dia, fundo claro, humor fofinho, humor neutro, humor sério · camadas: assunto.

Precisa de apoio em: humor tenso (ambientes/halo-de-foco ou ambientes/palco-de-luz atrás).

Combina com: `carros/caminhao`, `carros/suv`, `cidades/arvores-e-parque`, `cidades/torre-de-radio`, `pessoas/ocupacoes`.

### `carros/caminhao`

- Use em vídeos sobre como as coisas chegam ao mercado: o caminhão leva da fábrica até a loja.
- A chaminé com fumaça entra quando o assunto é poluição ou diesel.
- Ponha ao lado do sedan para dar a escala: o caminhão tem quase dois carros de comprimento.

humores pelo conteúdo: neutro, serio · encaixa sozinha em: fundo noite, fundo violeta, fundo dia, fundo claro, humor fofinho, humor neutro, humor sério, humor tenso · camadas: assunto.

Combina com: `carros/sedan`, `cidades/predios`, `carros/transito`, `carros/van`, `cidades/ponte`.

### `carros/onibus`

- Use em vídeos de transporte público: quantas pessoas um ônibus leva no lugar de tantos carros.
- Ponha o ônibus ao lado de uma fila de carros para comparar o espaço que cada um ocupa na rua.
- Passe o ônibus inteiro na frente da câmera, como uma cortina, para trocar de cena.

humores pelo conteúdo: fofinho, neutro, serio · encaixa sozinha em: fundo noite, fundo violeta, fundo dia, fundo claro, humor fofinho, humor neutro, humor sério, humor tenso · camadas: assunto.

Combina com: `carros/sedan`, `pessoas/multidao`, `cidades/rua`, `carros/transito`, `cidades/mobiliario-urbano`.

Evite: Não use para mostrar quem vai dentro: os passageiros são só silhuetas.

### `carros/taxi`

- Use quando alguém da história precisa chegar rápido a algum lugar, como o hospital ou a festa.
- O letreiro aceso no teto lê bem de noite; combine com a rua e o skyline noturno.
- Ponha ao lado do ônibus e da bicicleta num vídeo que compara jeitos de andar pela cidade.

humores pelo conteúdo: fofinho, neutro · encaixa sozinha em: fundo noite, fundo violeta, fundo dia, fundo claro, humor fofinho, humor neutro, humor sério, humor tenso · camadas: assunto.

Combina com: `cidades/rua`, `cidades/skyline-noite`, `carros/onibus`, `carros/bicicleta`, `carros/transito`.

### `carros/ambulancia`

- Use no gancho de um vídeo de emergência: a sirene acesa já diz que algo grave aconteceu.
- Entra quando a fala explica o que acontece com o corpo num acidente ou num infarto; o plano seguinte vai para dentro do corpo.
- Ponha na frente do hospital dos prédios para fechar o caminho até o atendimento.

humores pelo conteúdo: neutro, serio, tenso · encaixa sozinha em: fundo noite, fundo violeta, fundo dia, humor fofinho, humor neutro, humor sério, humor tenso · camadas: assunto.

Precisa de apoio em: fundo claro (ambientes/palco-de-luz (claro) ou ambientes/halo-de-foco (claro) atrás).

Combina com: `cidades/predios`, `corpo/coracao`, `carros/transito`, `carros/carro-de-policia`, `cidades/rua`.

Evite: Não use de enfeite num vídeo fofinho: a sirene puxa o clima para a urgência.

### `carros/carro-de-policia`

- Use em histórias de cidade em que algo saiu errado: roubo, rua fechada, perseguição.
- Entra em vídeos sobre lei e segurança, junto com o policial das profissões.
- De noite, a sirene na rua escura marca a virada de tensão da história.

humores pelo conteúdo: serio, tenso · encaixa sozinha em: fundo noite, fundo violeta, fundo dia, humor fofinho, humor neutro, humor sério · camadas: assunto.

Precisa de apoio em: fundo claro, humor tenso (ambientes/palco-de-luz (claro) ou ambientes/halo-de-foco (claro) atrás; ambientes/halo-de-foco ou ambientes/palco-de-luz atrás).

Combina com: `pessoas/ocupacoes`, `cidades/rua`, `carros/ambulancia`, `cidades/skyline-noite`, `carros/transito`.

Evite: Não use só de enfeite numa rua tranquila: a viatura sugere crime e muda o clima.

### `carros/carro-de-bombeiro`

- Use em vídeos de incêndio, resgate ou de como se apaga o fogo.
- A escada que balança chama atenção na chegada; ponha o caminhão entrando no quadro na virada da história.
- Junte com o hidrante da rua para explicar de onde vem a água que apaga o fogo.

humores pelo conteúdo: neutro, serio, tenso · encaixa sozinha em: fundo noite, fundo violeta, fundo dia, fundo claro, humor fofinho, humor neutro, humor sério, humor tenso · camadas: assunto.

Combina com: `cidades/mobiliario-urbano`, `cidades/predios`, `carros/ambulancia`, `cidades/rua`, `carros/carro-de-policia`.

### `carros/moto`

- Use em vídeos de entrega e de trânsito de cidade grande, com a moto cortando o quadro.
- Ponha ao lado da bicicleta e do carro para comparar espaço, rapidez e gasto num vídeo sobre como se mover na cidade.
- O cachecol que balança e o garfo que afunda dão movimento mesmo com a câmera parada.

humores pelo conteúdo: fofinho, neutro · encaixa sozinha em: fundo noite, fundo violeta, fundo dia, fundo claro, humor fofinho, humor neutro, humor sério · camadas: assunto.

Precisa de apoio em: humor tenso (ambientes/halo-de-foco ou ambientes/palco-de-luz atrás).

Combina com: `carros/bicicleta`, `carros/transito`, `cidades/rua`, `carros/sedan`, `carros/taxi`.

### `carros/bicicleta`

- Use em vídeos de cidade mais verde, de exercício ou de ida ao trabalho sem carro.
- A cesta com flores leva a cena para um passeio no parque, num vídeo fofinho.
- A corrente e a coroa girando ajudam a explicar como a pedalada vira movimento da roda.

humores pelo conteúdo: fofinho, neutro · encaixa sozinha em: fundo noite, fundo violeta, fundo dia, fundo claro, humor fofinho, humor neutro, humor sério, humor tenso · camadas: assunto.

Combina com: `cidades/arvores-e-parque`, `carros/moto`, `carros/onibus`, `cidades/rua`, `cidades/mobiliario-urbano`.

### `carros/carro-em-corte`

- Use o de combustão para mostrar o carro por dentro: o motor na frente, o eixo que leva a força às rodas de trás, o tanque embaixo do banco.
- Ponha o de combustão ao lado do elétrico para mostrar onde fica o tanque e onde fica a bateria; o híbrido completa a comparação.
- Abra um vídeo sobre carro elétrico com as células da bateria acendendo em onda.
- As molas que esticam e o tanque que chacoalha mostram o que acontece por dentro quando o carro passa num buraco.

humores pelo conteúdo: neutro, serio · encaixa sozinha em: fundo noite, fundo violeta, fundo dia, fundo claro, humor fofinho, humor neutro · camadas: assunto.

Precisa de apoio em: humor sério, humor tenso (ambientes/halo-de-foco ou ambientes/palco-de-luz atrás).

Combina com: `carros/sedan`, `carros/farol-e-luzes`, `carros/transito`, `personagens/dra-lia`, `cidades/rua`.

Evite: Não use para ensinar a consertar: as peças são blocos simples, sem as partes pequenas de um motor real.

### `carros/farol-e-luzes`

- Use num vídeo de trânsito para explicar cada luz: farol, luz de freio, seta e pisca-alerta.
- A luz de freio acendendo é o detalhe da virada numa história de freada brusca.
- Em plano fechado, o farol aceso faz a passagem para a noite: corte dele para a rua escura.

humores pelo conteúdo: neutro, serio, tenso · encaixa sozinha em: fundo noite, fundo violeta, fundo dia, fundo claro, humor fofinho, humor neutro, humor sério · camadas: assunto.

Precisa de apoio em: humor tenso (ambientes/halo-de-foco ou ambientes/palco-de-luz atrás).

Combina com: `carros/sedan`, `carros/transito`, `cidades/rua`, `carros/carro-em-corte`, `cidades/skyline-noite`.

Evite: Não use como carro inteiro: são só a frente e a traseira, lado a lado, para plano de detalhe.

### `carros/transito`

- Use como plano pronto de cidade em movimento: seis veículos em duas faixas, com a câmera acompanhando o táxi.
- Abre bem um vídeo sobre trânsito, tempo perdido no carro ou cidade grande à noite.
- A paralaxe, com a lua quase parada e a mureta passando rápido, ajuda a explicar por que a lua parece seguir o carro.
- Serve de passagem entre dois lugares: a estrada corre e a história chega ao destino.

humores pelo conteúdo: neutro, serio · encaixa sozinha em: fundo noite, fundo violeta, fundo dia, fundo claro, humor fofinho, humor neutro, humor sério, humor tenso · camadas: fundo, ambiente, chao, contexto, assunto, frente.

Combina com: `cidades/skyline-noite`, `carros/farol-e-luzes`, `carros/ambulancia`, `cidades/rua`, `carros/onibus`.

Evite: A versão pronta é de noite; para trânsito de dia, monte com os veículos avulsos e um skyline de dia.

## Cidades

Prédios avulsos e cenários de cidade em camadas: cidade de dia e de noite, rua, parque, ponte, torre de rádio, casa em corte e o subsolo com metrô. É o palco das histórias do dia a dia e dos vídeos sobre obra, cano, sinal e transporte.

### `cidades/predios`

- Use um prédio sozinho para dizer onde a cena acontece: a escola com balanço no pátio, o hospital, a loja da esquina.
- Ponha a casa, o residencial e o arranha-céu lado a lado para mostrar a diferença de altura.
- A fábrica com fumaça entra num vídeo sobre poluição ou sobre como um produto é feito.
- O prédio antigo ao lado da torre de vidro mostra o tempo passando: o bairro velho e o centro novo.

humores pelo conteúdo: fofinho, neutro, serio · encaixa sozinha em: fundo noite, fundo violeta, fundo dia, fundo claro, humor fofinho, humor neutro, humor sério, humor tenso · camadas: ambiente, chao, contexto, assunto.

Combina com: `cidades/bairro-completo`, `cidades/arvores-e-parque`, `cidades/mobiliario-urbano`, `carros/ambulancia`, `pessoas/multidao`, `carros/van`.

Evite: Não use quando a fala cita um prédio famoso de verdade: os tipos são genéricos, sem letreiro.

### `cidades/skyline-dia`

- Use no gancho de um vídeo sobre a cidade: a câmera já vem em movimento, com as camadas em paralaxe e reflexo de sol na lente.
- A manhã abre uma história de rotina, como a de quem acorda e sai para trabalhar.
- Faça a passagem do tempo no mesmo lugar: manhã, pôr do sol e, no corte seguinte, o skyline de noite.
- O pôr do sol, com a câmera ainda andando, segura a pergunta final de um vídeo sobre a cidade.

humores pelo conteúdo: fofinho, neutro · encaixa sozinha em: fundo noite, fundo violeta, fundo dia, fundo claro, humor fofinho, humor neutro, humor sério, humor tenso · camadas: fundo, ambiente, chao, contexto, assunto, frente.

Combina com: `cidades/skyline-noite`, `cidades/bairro-completo`, `cidades/ponte`, `carros/transito`, `personagens/nico-andando`.

### `cidades/skyline-noite`

- Use quando a história chega à noite: as janelas acesas mostram a cidade ainda acordada, num vídeo sobre sono ou insônia.
- A lua e a estrela cadente puxam o assunto da cidade para o céu; corte daqui para o campo de estrelas.
- Deixe no fundo da pergunta final, com as janelas respirando e a câmera em deriva.

humores pelo conteúdo: fofinho, neutro, serio · encaixa sozinha em: fundo noite, fundo violeta, fundo dia, fundo claro, humor fofinho, humor neutro, humor sério, humor tenso · camadas: fundo, ambiente, chao, contexto, assunto, frente.

Combina com: `cidades/skyline-dia`, `espaco/campo-de-estrelas`, `cidades/rua`, `espaco/lua-fases`, `carros/taxi`.

### `cidades/rua`

- Use como palco de cena de rua à noite: gente atravessando na faixa, carro esperando o sinal.
- Explique o semáforo com ela: verde, amarelo e vermelho trocam sozinhos, e o boneco do pedestre pisca no fim.
- Abra com as mariposas girando em volta do poste num vídeo sobre por que os insetos voam para a luz.

humores pelo conteúdo: neutro, serio, tenso · encaixa sozinha em: fundo noite, fundo violeta, fundo dia, fundo claro, humor fofinho, humor neutro, humor sério, humor tenso · camadas: fundo, ambiente, chao, contexto, assunto, frente.

Combina com: `carros/sedan`, `pessoas/ciclo-de-andar`, `cidades/mobiliario-urbano`, `carros/farol-e-luzes`, `cidades/skyline-noite`, `carros/taxi`.

Evite: As três versões prontas são de noite; uma rua de dia ainda não foi conferida.

### `cidades/arvores-e-parque`

- Use para levar a história à praça, ao parque ou, com a palmeira, à beira da praia.
- A árvore de outono, com folhas caindo, e a cerejeira contam a estação do ano sem precisar de texto.
- Num vídeo sobre por que a folha cai, a copa que balança e as folhas descendo dão vida ao plano.
- Plante árvores entre os prédios para quebrar a fileira de concreto.

humores pelo conteúdo: fofinho, neutro · encaixa sozinha em: fundo noite, fundo violeta, fundo dia, fundo claro, humor fofinho, humor neutro, humor sério, humor tenso · camadas: fundo, ambiente, chao, assunto.

Combina com: `cidades/bairro-completo`, `carros/bicicleta`, `pessoas/poses`, `cidades/mobiliario-urbano`, `personagens/vo-ze`.

### `cidades/ponte`

- Use para explicar como uma ponte pendurada fica de pé: o cabo grande segura os cabos finos, e eles seguram a pista.
- Abre bem um vídeo de viagem ou de chegada a uma cidade nova, com o veleiro e as aves passando.
- Os três horários (manhã, tarde e noite) passam o tempo no mesmo lugar.

humores pelo conteúdo: fofinho, neutro, serio · encaixa sozinha em: fundo noite, fundo violeta, fundo dia, humor fofinho, humor neutro, humor sério, humor tenso · camadas: fundo, ambiente, chao, contexto, assunto, frente.

Precisa de apoio em: fundo claro (ambientes/palco-de-luz (claro) ou ambientes/halo-de-foco (claro) atrás).

Combina com: `carros/suv`, `carros/caminhao`, `cidades/skyline-dia`, `cidades/torre-de-radio`, `cidades/metro-subterraneo`.

### `cidades/torre-de-radio`

- Use quando a voz explica como o sinal do celular, do rádio ou da TV chega até você: as ondas saem da torre em anéis.
- A versão mais alta, de 100 metros entre as montanhas, dá a escala: é mais alta que um prédio de 30 andares.
- As luzes que piscam no alto servem para explicar por que torres altas têm luz para os aviões.

humores pelo conteúdo: neutro, serio · encaixa sozinha em: fundo noite, fundo violeta, fundo dia, fundo claro, humor fofinho, humor neutro, humor sério, humor tenso · camadas: fundo, ambiente, chao, assunto, frente.

Combina com: `espaco/satelite`, `cidades/skyline-noite`, `cidades/casa-em-corte`, `cidades/ponte`, `carros/picape`.

### `cidades/casa-em-corte`

- Use como palco de uma história em casa: acordar no quarto, café na cozinha, TV na sala.
- Os cômodos vêm vazios para você pôr o elenco ou os figurantes dentro, um em cada cômodo.
- Num vídeo sobre conta de luz, o ventilador, a TV e o vapor da cozinha mostram o que está ligado.

humores pelo conteúdo: fofinho, neutro · encaixa sozinha em: fundo noite, fundo violeta, fundo dia, fundo claro, humor fofinho, humor neutro, humor sério, humor tenso · camadas: fundo, ambiente, chao, contexto, assunto, frente.

Combina com: `personagens/nico`, `personagens/tico`, `personagens/vo-ze`, `pessoas/adultos`, `cidades/arvores-e-parque`, `cidades/bairro-completo`.

Evite: As versões prontas são de dia, tarde e manhã; a casa de noite ainda não foi conferida.

### `cidades/metro-subterraneo`

- Use num vídeo sobre o que existe embaixo da rua: cabos, água, gás, esgoto e o túnel do metrô, cada um na sua profundidade.
- É o gancho de “você passa por cima disso todo dia e nunca viu”: a rua em cima e o mundo escondido embaixo.
- O trem parado, que abre e fecha as portas, entra em histórias de ida ao trabalho e de cidade grande.

humores pelo conteúdo: neutro, serio · encaixa sozinha em: fundo noite, fundo violeta, fundo dia, fundo claro, humor fofinho, humor neutro, humor sério · camadas: fundo, ambiente, contexto, assunto, frente.

Precisa de apoio em: humor tenso (ambientes/halo-de-foco ou ambientes/palco-de-luz atrás).

Combina com: `cidades/rua`, `cidades/predios`, `pessoas/multidao`, `cidades/bairro-completo`, `pessoas/ocupacoes`.

### `cidades/bairro-completo`

- Use como plano de abertura que diz “aqui é o bairro da história”, com casa, loja, escola e hospital na mesma rua.
- Mostre os prédios um por um para apresentar os lugares que vão aparecer no vídeo.
- Os prédios estão em escala real: ponha gente na calçada e o tamanho já fica certo.
- Os três horários levam o mesmo bairro do dia para a noite, sem trocar de cenário.

humores pelo conteúdo: fofinho, neutro, serio · encaixa sozinha em: fundo noite, fundo violeta, fundo dia, fundo claro, humor fofinho, humor neutro, humor sério, humor tenso · camadas: fundo, ambiente, chao, contexto, assunto, frente.

Combina com: `cidades/predios`, `personagens/seu-bruno`, `personagens/nico-andando`, `carros/onibus`, `pessoas/multidao`, `cidades/skyline-dia`.

### `cidades/mobiliario-urbano`

- Use para encher a calçada e dar a medida das pessoas: banco, lixeira e hidrante mostram o tamanho da rua.
- O hidrante entra num vídeo sobre bombeiros ou sobre de onde vem a água da rua.
- A lixeira serve para vídeos de lixo e reciclagem; o bicicletário, para cidade de bicicleta.
- Ponha uma peça grande em primeiro plano, como detalhe que abre a cena antes de mostrar a rua inteira.

humores pelo conteúdo: fofinho, neutro · encaixa sozinha em: fundo noite, fundo violeta, fundo dia, fundo claro, humor fofinho, humor neutro, humor sério, humor tenso · camadas: fundo, ambiente, chao, assunto.

Combina com: `cidades/rua`, `carros/carro-de-bombeiro`, `carros/bicicleta`, `pessoas/poses`, `cidades/arvores-e-parque`.

## Corpo humano

O corpo humano por dentro, visto de frente: corpo inteiro em camadas, esqueleto, circulação e órgãos que se mexem como de verdade (o coração bate, o pulmão respira, o intestino empurra a comida). Entra nos vídeos de “o que acontece dentro de você quando...” e de saúde.

### `corpo/silhueta`

- Use como “você” num vídeo de corpo: um manequim sem rosto, no lugar de qualquer pessoa, antes de mostrar o que tem dentro.
- Compare adulto, criança e idoso lado a lado num vídeo sobre como o corpo muda com a idade.
- Comece nela e corte para o órgão do assunto: ela serve de mapa do corpo inteiro.

humores pelo conteúdo: neutro, serio · encaixa sozinha em: fundo noite, fundo violeta, fundo dia, fundo claro, humor fofinho, humor neutro, humor sério, humor tenso · camadas: fundo, ambiente, assunto.

Combina com: `corpo/corpo-em-camadas`, `corpo/sistema-camadas-revelar`, `corpo/esqueleto`, `corpo/coracao`, `corpo/sistema-circulatorio`.

Evite: Não ponha ao lado do Nico ou dos figurantes no mesmo quadro: ela tem cerca de 6,5 cabeças de altura, e eles cerca de 3.

### `corpo/esqueleto`

- Use num vídeo sobre ossos: quantos são, onde fica cada grupo e o que eles protegem, como as costelas em volta do coração e do pulmão.
- O raio-X é um gancho forte: lembra o exame do hospital e mostra que tem um esqueleto dentro de você.
- A versão por regiões separa em três cores a cabeça, o eixo do corpo (coluna e costelas) e os braços e pernas, com ombro e bacia.
- As mãos têm os ossos de verdade (8 do punho, 5 da palma e 14 dos dedos, com o polegar para fora), prontas para um plano mais fechado.

humores pelo conteúdo: neutro, serio, tenso · encaixa sozinha em: fundo noite, fundo violeta, fundo claro, humor fofinho, humor neutro, humor sério, humor tenso · camadas: fundo, ambiente, assunto.

Precisa de apoio em: fundo dia (ambientes/halo-de-foco (claro) atrás).

Combina com: `corpo/corpo-em-camadas`, `corpo/mao-ossos`, `corpo/silhueta`, `corpo/sistema-camadas-revelar`, `corpo/dente-em-corte`.

Evite: Evite o crânio em raio-X num vídeo fofinho, e não ponha o esqueleto ao lado do elenco: as proporções não batem.

### `corpo/corpo-em-camadas`

- Use para mostrar uma camada de cada vez enquanto a voz desce: pele, músculo, órgão, osso.
- A camada de órgãos, com o fantasma da pele atrás, mostra onde fica cada órgão antes de entrar nele de perto.
- Ponha duas camadas lado a lado para comparar a mesma pessoa por fora e por dentro.

humores pelo conteúdo: neutro, serio · encaixa sozinha em: fundo noite, fundo violeta, fundo dia, fundo claro, humor fofinho, humor neutro, humor sério, humor tenso · camadas: fundo, ambiente, assunto, contexto.

Combina com: `corpo/sistema-camadas-revelar`, `corpo/coracao`, `corpo/pulmoes`, `corpo/sistema-digestivo`, `corpo/silhueta`, `corpo/esqueleto`.

Evite: Não ponha ao lado do Nico ou dos figurantes no mesmo quadro: o corpo tem cerca de 6,5 cabeças de altura, e eles cerca de 3.

### `corpo/sistema-camadas-revelar`

- Abra um vídeo de corpo com ela: em 6 segundos as camadas saem uma depois da outra, da pele até o osso.
- A variante “fechar” faz o caminho de volta, do esqueleto até a pele, para sair de dentro do corpo e voltar para a história.
- Use como passagem entre a história e a explicação: o corpo se abre e o plano seguinte entra no órgão do assunto.

humores pelo conteúdo: neutro, serio · encaixa sozinha em: fundo noite, fundo violeta, fundo dia, fundo claro, humor fofinho, humor neutro, humor sério, humor tenso · camadas: fundo, ambiente, contexto, assunto.

Combina com: `corpo/corpo-em-camadas`, `corpo/coracao`, `corpo/cerebro`, `corpo/esqueleto`, `corpo/silhueta`.

Evite: Não ponha ao lado do elenco no mesmo quadro: o corpo tem proporção de adulto real, com cerca de 6,5 cabeças, e o elenco cerca de 3.

### `corpo/coracao`

- Abra um vídeo sobre por que o coração dispara no susto com ele batendo na tela, visto por fora.
- Use o corte, com as valvas abrindo e fechando e os glóbulos passando, para explicar o caminho do sangue por dentro.
- O esquema do circuito, com as luzes correndo nas setas, mostra a volta completa: do corpo para o coração, do coração para o pulmão e de volta.

humores pelo conteúdo: neutro, serio, tenso · encaixa sozinha em: fundo noite, fundo violeta, fundo dia, fundo claro, humor fofinho, humor neutro, humor sério, humor tenso · camadas: assunto.

Combina com: `corpo/sistema-circulatorio`, `corpo/pulmoes`, `corpo/corpo-em-camadas`, `carros/ambulancia`, `pessoas/ciclo-de-corrida`.

Evite: A batida vem no ritmo de repouso, 75 por minuto; para mostrar o coração disparado, a cena tem de acelerar o tempo dele.

### `corpo/pulmoes`

- Use num vídeo sobre respirar: o diafragma desce, as costelas sobem e os lobos enchem um depois do outro.
- A versão de lobos coloridos mostra que o pulmão direito tem três partes e o esquerdo só duas, porque o coração ocupa o espaço (a incisura).
- O raio-x é o filme de tórax, com as costelas, a sombra do coração e as marcas dos vasos: entra num vídeo sobre exame, pneumonia, fumaça e cigarro, ou sobre o que o médico vê.
- A versão com o coração é o quadro clássico do peito aberto (o da prancha de Gray): use quando coração e pulmão aparecem juntos.

humores pelo conteúdo: neutro, serio · encaixa sozinha em: fundo noite, fundo violeta, fundo dia, fundo claro, humor fofinho, humor neutro, humor sério, humor tenso · camadas: contexto, assunto.

Combina com: `corpo/coracao`, `corpo/sistema-circulatorio`, `corpo/corpo-em-camadas`, `corpo/silhueta`, `cidades/predios`.

Evite: A respiração vem calma, uma a cada 4 segundos; não use sozinha para mostrar falta de ar.

### `corpo/cerebro`

- Use em vídeos de “o que acontece no seu cérebro quando...”: os impulsos que se desenham seguem caminhos reais (da fala à compreensão, as faixas do movimento e do tato, a visão indo para a nuca).
- Os lobos coloridos ajudam a explicar quem faz o quê: a visão atrás, a audição do lado, as decisões na frente.
- O corte mostra o meio do cérebro, com a ponte que liga os dois lados (o corpo caloso), os espaços cheios de líquido e o líquor descendo até o tronco.

humores pelo conteúdo: fofinho, neutro, serio · encaixa sozinha em: fundo noite, fundo violeta, fundo dia, fundo claro, humor fofinho, humor neutro, humor sério · camadas: assunto.

Precisa de apoio em: humor tenso (ambientes/halo-de-foco ou ambientes/palco-de-luz atrás).

Combina com: `corpo/olho-em-corte`, `corpo/sistema-camadas-revelar`, `personagens/nico-poses`, `corpo/mao-ossos`, `corpo/silhueta`.

### `corpo/sistema-digestivo`

- Use para seguir a comida do esôfago até o intestino grosso: um bolo luminoso percorre o tubo enquanto ele aperta e empurra, e some atrás do fígado como a comida que passa por trás dele.
- Num vídeo sobre por que a barriga ronca, a onda de aperto nos segmentos mostra o intestino trabalhando.
- De frente, como na prancha de anatomia, o fígado cobre a curvatura menor do estômago e o pâncreas fica atrás: o que mostra que é o estômago é a curvatura maior com os vasos e o piloro que estreita para o duodeno. Para ver o J inteiro, o duodeno em C e o pâncreas, use a variante só com o tubo (fígado fantasma).
- A versão só com os anexos (fígado semitransparente, vesícula, vias biliares até a papila, pâncreas e baço, com o tubo fantasma) entra quando o assunto é o órgão, não o caminho da comida: por exemplo, de onde vem a bile.

humores pelo conteúdo: fofinho, neutro, serio · encaixa sozinha em: fundo noite, fundo violeta, fundo dia, fundo claro, humor fofinho, humor neutro, humor sério, humor tenso · camadas: assunto.

Combina com: `bacterias/celula-humana-em-corte`, `corpo/corpo-em-camadas`, `corpo/rins-e-bexiga`, `bacterias/colonia`, `corpo/silhueta`.

Evite: Não use para mostrar o tamanho do intestino: o delgado está encolhido (uns 1,4 m no desenho, e o real tem uns 6 metros).

### `corpo/figado-estados`

- Use quando o assunto é o que acontece com o fígado de quem acumula gordura: o mesmo fígado de frente passa de saudável para com gordura, inflamado, com cicatriz e cirrótico, cada estado entrando por camadas (tinta amarela e gotas; vermelho que pulsa; fios brancos em rede; nódulos), em laço de 20 s na variante progressão.
- Para parar num estado só (por exemplo 'gordura no fígado' ou 'cirrose'), use a variante daquele estado; para contar a escada de níveis, use a progressão e leve só o assunto com soCamadas.
- Ele mostra a ordem de claridade e de tamanho entre os estados (o gordo claro e maior, o cirrótico escuro, menor e nodular), não a medida clínica de cada um.
- Em comparação com 'corpo/sistema-digestivo', que traz o fígado saudável junto do tubo, este é só o órgão, grande no quadro, para o assunto ser a doença e não o caminho da comida.

humores pelo conteúdo: neutro, serio · encaixa sozinha em: fundo noite, fundo violeta, fundo dia, fundo claro, humor fofinho, humor neutro, humor sério, humor tenso · camadas: fundo, ambiente, assunto.

Combina com: `corpo/sistema-digestivo`, `corpo/corpo-em-camadas`, `pessoas/multidao`, `bacterias/celula-humana-em-corte`, `personagens/nico`.

Evite: Não use como foto de peça: a cor do fígado gordo é a convenção dos explicadores (amarelada), sem foto de esteatose como referência, e a inflamação (microscópica) aparece como vermelho vivo que pulsa, desenho para explicar; diga isso na descrição do vídeo. Não use no humor fofinho: o vermelho vivo e os nódulos pedem tom sério.

### `corpo/escada-de-niveis`

- Use como HUD de um vídeo de níveis (estágios de uma doença, graus de risco): cinco degraus subindo, uma bolinha que pula de um para o outro e uma placa sem letra que estala onde ela pousa; a cena escreve o texto (por exemplo NÍVEL 3) em cima da placa, no retângulo de `CARIMBO`.
- Os degraus seguem os estados do fígado do item `figado-estados` (saudável, gordura, inflamado, cicatriz, cirrótico), com a mesma cor e a mesma textura e o ícone do fígado naquele estado: o espectador liga o degrau ao órgão sem legenda.
- Variante apagada para anunciar que a escada vai ser usada; laço de 12 s para acender de 1 a 5; aceso até o nível n para parar num degrau; piscando com o 5º apagado para dizer 'antes do último'; descida de um degrau para mostrar a pessoa voltando de nível.
- Largura de 21,4 cm pela escala da família: escale pela largura para caber nas margens; com a placa e a bolinha a peça tem uns 9,6 cm de altura, então vale cerca de 45% da largura em altura (num quadro 9:16 de 920 px de largura, uns 410 px).

humores pelo conteúdo: neutro, serio · encaixa sozinha em: fundo noite, fundo violeta, fundo dia, fundo claro, humor fofinho, humor tenso · camadas: assunto.

Precisa de apoio em: humor neutro, humor sério (ambientes/halo-de-foco ou ambientes/palco-de-luz atrás).

Combina com: `corpo/figado-estados`, `corpo/sistema-digestivo`, `personagens/nico`, `ambientes/palco-de-luz`.

Evite: Não escreva texto dentro da peça (o contrato proíbe): o 'NÍVEL n' é da camada de legenda da cena. Não use os degraus como medida: a altura é só ordem de gravidade, não proporção de nada. No humor fofinho as cores de estado (vermelho vivo, marrom) pedem o tom sério. Encaixe medido (variante acesa): `ok` nos 4 fundos e nos humores fofinho e tenso, `fraco` nos humores neutro e sério: ponha `ambientes/halo-de-foco` ou `ambientes/palco-de-luz` atrás. A variante apagada é escura de propósito (degraus azul-violeta sobre fundo azul-violeta) e quase some sobre fundo escuro; use-a só com halo atrás.

### `corpo/grade-de-celulas`

- Use para contar 'quantas células do fígado têm gordura': uma grade de 20 células em favo numa lâmina de vidro, com moldura tracejada e anel em volta de UMA célula (o um em vinte), e a gota de gordura que enche a célula e empurra o núcleo para a borda.
- Variante uma para mostrar o limite (só a célula marcada está cheia); sete para a gordura passando do limite, enchendo as células uma a uma; volta para mostrar a gordura recuando até uma célula; inflamada para a célula cheia que racha e avermelha as vizinhas em onda.
- O modo entrada (criar com modo entrada, fora da lista de variantes) faz a grade surgir escalonada e sumir: serve para o mergulho que sai da superfície do fígado (use junto com `corpo/figado-estados` desfazendo-se em transparência).
- É esquemática, estilo explicador: o hexágono, as cores e a lâmina de vidro são desenho, não histologia; a legenda '1 em 20' é da cena, não da peça.

humores pelo conteúdo: neutro, serio · encaixa sozinha em: fundo noite, fundo violeta, fundo dia, fundo claro, humor fofinho, humor neutro, humor sério, humor tenso · camadas: assunto.

Combina com: `corpo/figado-estados`, `corpo/escada-de-niveis`, `bacterias/celula-humana-em-corte`, `ambientes/palco-de-luz`.

Evite: Não use como amostra nem como contagem real de células (20 é a grade de desenho). Não ponha na mesma cena a balança do 5% do peso: a grade mostra 5% de células e a balança 5% do peso (unidades diferentes). Não escreva texto dentro da peça: a legenda é da cena. No humor fofinho o vermelho da inflamação pede tom sério.

### `corpo/balanca-de-banheiro`

- Use quando o assunto é peso do corpo: balança de mostrador de frente, para o Nico subir (a constante BALANCA.pisa dá o chão dele, em metros) e o ponteiro mostrar o peso.
- O mostrador não tem números: o traço grande de cima é 100% do peso de partida e cada traço pequeno é 5% (calibrado para o Nico); perder 5% do peso é o ponteiro recuar exatamente um traço, com o arco amarelo entre os dois e a marca vermelha dos 100% como fantasma. Variante cinco mostra só isso; perde mostra a sequência inteira (sobe, perde 5%, desce).
- Variante vazia para anunciar a balança antes de alguém subir; sobe para mostrar o ponteiro indo ao 100% com mola e a lâmpada de carga acesa.
- É o aparelho do 'perder 5% do seu peso': a legenda '-5% DO PESO' é da cena, em cima ou ao lado da peça.

humores pelo conteúdo: fofinho, neutro · encaixa sozinha em: fundo noite, fundo violeta, fundo dia, humor fofinho, humor neutro, humor sério, humor tenso · camadas: assunto.

Precisa de apoio em: fundo claro (ambientes/palco-de-luz (claro) ou ambientes/halo-de-foco (claro) atrás).

Combina com: `personagens/nico`, `corpo/figado-estados`, `corpo/escada-de-niveis`, `ambientes/palco-de-luz`.

Evite: Não leia o mostrador como quilos: é calibrado em porcentagem do peso de partida. Não ponha na mesma cena a grade de células do 1 em 20 (5% de células e 5% do peso são unidades diferentes). Não escreva texto dentro da peça. Encaixe medido: `ok` em quase tudo, mas SOME no fundo claro (a balança é azul claro): sobre fundo claro ponha um palco escuro atrás (`ambientes/palco-de-luz`).

### `corpo/grupo-de-pessoinhas`

- Use para dar a proporção de gente: 'poucas pessoas em 100' (variante cem: 20 x 5 ícones, 3 acesos firmes e 2 de meia luz, a faixa de 3 a 5) ou 'quase metade de 20' (variante vinte: 10 x 2, 9 acesos, em verde-água).
- Variante apagado é a grade de 20 parada, com uma barra de luz que a varre: serve de começo do vinte, antes de alguém acender.
- São ícones planos e iguais entre si, sem rosto, idade nem sexo: nada na peça diz quem acende; quem acende foi escolhido à mão para espalhar. A cor quente é risco e a verde-água é melhora (código do desenho).
- Sem texto: '3-5 EM 100', 'ESTUDO: 45%' e '-10% OU MAIS' são da legenda da cena; a cena escala pela largura da grade (46 no cem, 23 no vinte).

humores pelo conteúdo: neutro, serio · encaixa sozinha em: fundo noite, fundo violeta, fundo dia, fundo claro, humor fofinho, humor neutro, humor sério · camadas: assunto.

Precisa de apoio em: humor tenso (ambientes/halo-de-foco ou ambientes/palco-de-luz atrás).

Combina com: `corpo/figado-estados`, `corpo/escada-de-niveis`, `corpo/grade-de-celulas`, `ambientes/palco-de-luz`.

Evite: Não use como retrato de pessoas reais nem do elenco (são ícones genéricos). Não ponha na mesma cena a grade de células e as pessoinhas do 20: são dois 'em vinte' de coisas diferentes (células e pessoas). A faixa 3 a 5 NÃO é um número só: não corte os dois ícones de meia luz. Encaixe medido: `ok` nos 4 fundos e nos humores fofinho, neutro e sério, `fraco` no humor tenso: no tenso ponha `ambientes/halo-de-foco` atrás.

### `corpo/painel-de-ultrassom`

- Use quando o assunto é o exame que mostra a gordura no fígado: monitor com a imagem em leque do ultrassom do abdome (fígado ao lado do rim, esquemático), com a sonda que desliza sobre a pele e o feixe que aponta para onde ela está.
- Variante gordura mostra o fígado claro, o dobro do córtex do rim (a razão medida numa imagem de referência); normal mostra o fígado parecido com o córtex (estilizado, sem imagem de referência); comparar faz o normal clarear e voltar; varredura revela a imagem atrás do feixe a cada passada, para o 'só um exame mostra como está o seu fígado'.
- As duas caixas amarelas de medida (uma no fígado, outra no córtex do rim) pulsam alternadas e mostram o que se compara; o cabo segue a sonda.
- Sem texto nem números (a escala de profundidade são traços); a legenda é da cena. O painel flutua sobre o palco, a cena escala pela largura de 24.

humores pelo conteúdo: neutro, serio · encaixa sozinha em: fundo violeta, fundo dia, fundo claro, humor fofinho · camadas: assunto.

Precisa de apoio em: fundo noite, humor neutro, humor sério, humor tenso (ambientes/halo-de-foco ou ambientes/palco-de-luz atrás).

Combina com: `corpo/figado-estados`, `corpo/escada-de-niveis`, `personagens/nico`, `ambientes/palco-de-luz`.

Evite: Não use como imagem de exame real nem para diagnosticar: é esquemática (a imagem de referência é CC BY-SA e só foi olhada e medida, nada foi traçado); o fígado 'normal' não tem referência. Não afirme que o fígado claro prova gordura: no vídeo diga que o exame ajuda a ver. Encaixe medido: `ok` nos fundos violeta, dia e claro e no humor fofinho, `fraco` no neutro e SOME nos fundos noite e nos humores sério e tenso (o corpo do monitor é azul-violeta escuro): nesses casos ponha `ambientes/palco-de-luz` ou `ambientes/halo-de-foco` atrás.

### `corpo/barra-de-fases`

- Use para 'avança por fases, uma a cada X anos': um relógio de parede cuja ponteira longa dá sete voltas (sete lâmpadas contam, uma por volta; a ponteira de hora dá uma volta por fase) enquanto um trecho de uma barra de quatro trechos enche de cicatriz, com fios brancos cada vez mais densos e nódulos na última fase.
- Variante fases roda as quatro fases em 12 s; primeira mostra só a primeira fase, devagar (a fala 'uma a cada sete anos'); ultima parte com três trechos cheios e enche o quarto, escuro (a 'última fase'); vazia anuncia a barra antes de começar.
- Tem forma de barra de propósito, para não se confundir com a escada de degraus (`corpo/escada-de-niveis`): barra = tempo e fases, escada = níveis.
- Sem texto nem números: 'FIBROSE' e '7 ANOS' são da legenda da cena; os pontinhos de 1 a 4 sob a barra contam as fases.

humores pelo conteúdo: neutro, serio · encaixa sozinha em: fundo noite, fundo violeta, fundo dia, fundo claro, humor fofinho, humor neutro, humor sério, humor tenso · camadas: assunto.

Combina com: `corpo/escada-de-niveis`, `corpo/figado-estados`, `corpo/calendario-que-vira`, `ambientes/palco-de-luz`.

Evite: Não leia a barra como prazo de uma pessoa: 'sete anos' é uma média de uma fonte para a doença com inflamação, e nem toda pessoa avança assim. O relógio de engrenagem 7 para 1 (hora dá uma volta por fase) é desenho. Não escreva texto dentro da peça. O medidor de movimento acusa 'salto' das ponteiras em t = 12 s: é só o laço voltando (28 voltas inteiras: o quadro é idêntico, 0 pixels).

### `corpo/calendario-que-vira`

- Use para o tempo passando em semanas ou em anos: calendário de parede de folhas que se viram por cima da espiral, sem texto nem números. Variante semanas (folhas de agenda com sete linhas coloridas, uma folha a cada 1,1 s) e anos (folhas de doze quadrinhos de mês, mais devagar, 1,4 s por folha).
- A legenda ('6 SEMANAS', '20 ANOS') é da cena, e o número de folhas do desenho (6) NÃO é o número da legenda: não conte as folhas como se fossem semanas ou anos.
- Variante parado só balança no prego: serve de começo, antes de a primeira folha virar.
- Combina com o fígado que cresce de volta (semanas) e com a cicatriz que leva anos (anos), no mesmo palco.

humores pelo conteúdo: fofinho, neutro · encaixa sozinha em: fundo noite, fundo violeta, humor fofinho, humor neutro, humor sério, humor tenso · camadas: assunto.

Precisa de apoio em: fundo dia, fundo claro (ambientes/halo-de-foco (claro) atrás; ambientes/palco-de-luz (claro) ou ambientes/halo-de-foco (claro) atrás).

Combina com: `corpo/figado-estados`, `corpo/barra-de-fases`, `personagens/nico`, `ambientes/palco-de-luz`.

Evite: Não use para afirmar um prazo: a peça só mostra que o tempo passa; semanas e anos vêm do roteiro e da fonte. Não escreva texto dentro da peça. A folha virada (o verso) sobe além do quadro: reserve espaço acima ou corte a cena nesse ponto. Encaixe medido: `ok` nos fundos noite e violeta e em todos os humores, `fraco` nos fundos dia e claro (o quadro é claro): sobre fundo claro ponha um palco escuro atrás.

### `corpo/corte-do-figado`

- Use para 'quem doa um pedaço do fígado vê ele crescer de volta': o fígado saudável inteiro com o pedaço da direita marcado por um contorno tracejado que marcha; o pedaço sobe, gira e sai para a direita deixando a face do corte (salmão claro, vasos cortados), e o contorno do que saiu se enche em time-lapse até 80% da área do desenho e para.
- Variante corte: o pedaço sai e volta (para o plano em que só o corte aparece). Variante cresce: o pedaço já saiu e o contorno se enche (o time-lapse do calendário). Variante ciclo: a história inteira em 12 s, com o pedaço saindo do quadro.
- Traz uma barra de área embaixo (camada contexto): o enchimento é o que resta do fígado, a parte nova entra em pêssego e a marca branca é o 80%. Sem texto nem número: '6 SEMANAS' e '~80% DO TAMANHO' são da legenda da cena. Para tirar a barra use medidorLigado: false ou leve só a camada assunto.
- Mesmo desenho e mesma receita do estado saudável de `corpo/figado-estados`: o quadro em t = 0 é o fígado inteiro, então dá para trocar de uma peça para a outra no início do corte.

humores pelo conteúdo: neutro, serio, fofinho · encaixa sozinha em: fundo noite, fundo violeta, fundo dia, fundo claro, humor fofinho, humor neutro, humor sério, humor tenso · camadas: fundo, ambiente, contexto, assunto.

Combina com: `corpo/figado-estados`, `corpo/calendario-que-vira`, `corpo/gota-e-fio`, `ambientes/palco-de-luz`, `personagens/nico`.

Evite: Não leia 39% e 80% como volumes nem como a doação real: são áreas do desenho de frente (o 80% é o da fonte do roteiro) e o plano do corte pela fenda falciforme é desenho. O tecido novo é o pedaço comprimido contra o corte, desenho para explicar; o fígado real cresce em todo o resto. A face do corte não tem referência de peça operada. O medidor de movimento acusa 'salto' nos traços do contorno em t = 12 s: é só o laço voltando (o quadro é idêntico, 0 pixels). Encaixe `ok` em todos os fundos e humores, medido com o palco.

### `corpo/figado-que-chora`

- Use para o fígado 'chorando': o fígado de frente que enche de gordura (amarelo, incha, a cabeça baixa e soluça) e escorre gotas de gordura pela borda de baixo, como lágrimas. O tempo u é o de quando a gordura chegou (u = 0 ainda saudável, ou na gordura de partida `gInicio`; as lágrimas começam em u ≈ 0,25).
- Variantes: poucas gotas (3), mais gotas (5) e soluço forte (7 gotas). Aceita gInicio (0 a 1: quanta gordura já tem em u = 0), lagrimas e soluco.

humores pelo conteúdo: neutro · encaixa sozinha em: fundo noite, fundo violeta, fundo dia, fundo claro, humor fofinho, humor neutro, humor sério, humor tenso · camadas: assunto.

Combina com: `corpo/figado-estados`, `personagens/barrigudo`.

Evite: É metáfora: o fígado não tem rosto e o 'chorar' é só a gordura escorrendo; não afirme que o órgão sente. O inchaço e a cor são os do `figado-estados` (gordura +10% de largura, +18% de altura) mais um inchaço extra do desenho; não leia como medida.

### `corpo/gota-e-fio`

- Use para 'pode estar enchendo de gordura' (gota) e 'sem você sentir nada' (fio): dois efeitos que nascem na superfície do fígado. Variante gota: uma lente de vidro sobre o fígado mostra uma célula entre as vizinhas e uma gota amarela se forma nela (cinco gotinhas surgem, correm e se juntam numa só, que cresce, empurra o núcleo e faz plip com duas ondas); a tinta amarela do fígado acompanha.
- Variante fio: um fio branco com três ramos finos risca o fígado uma vez, com uma faísca na ponta, e se apaga de uma ponta à outra. Variante plip: a gota já formada faz plip lento duas vezes (para o silêncio de p08, 'o plip lento da gota').
- Coordenadas do `figado-estados` (centro do fígado em torno de (-0,5; 10)): sobre o fígado em estados entra com base: false e o mesmo pivô; sozinha, traz o fígado saudável de baixo (camada contexto) e o palco.
- O fio é uma cicatriz isolada, só a ideia: para a fibrose em rede use a variante cicatriz de `corpo/figado-estados`; para as células em grade use `corpo/grade-de-celulas`.

humores pelo conteúdo: neutro, serio, tenso · encaixa sozinha em: fundo noite, fundo violeta, fundo dia, fundo claro, humor fofinho, humor neutro, humor sério, humor tenso · camadas: fundo, ambiente, contexto, assunto.

Combina com: `corpo/figado-estados`, `corpo/grade-de-celulas`, `corpo/corte-do-figado`, `personagens/nico`, `ambientes/palco-de-luz`.

Evite: A lente e o favo de células são esquemáticos, não histologia, e não há referência de imagem de esteatose. O fio parece uma corda trançada de perto e não a rede da fibrose real. A tinta amarela do fígado de baixo CLAREIA (como o estado gordura, medido na NIDDK), enquanto o plano de câmera diz que o fígado 'escurece de leve': decida antes de compor. O detalhe medido fica 9 regiões abaixo do piso (161 de 170). O medidor de movimento não acusa salto; o laço fecha (0 pixels). Encaixe `ok` em todos os fundos e humores, medido com o fígado de baixo e o palco.

### `corpo/sistema-circulatorio`

- Use quando a voz conta quanto o sangue anda pelo corpo: a cada batida, um pulso sai do coração pelas artérias e outro volta pelas veias.
- As versões só de artérias e só de veias explicam a diferença: o vermelho sai do coração, o azul volta para ele.
- Corte do coração de perto para este plano aberto para mostrar que a batida chega até a ponta do pé.

humores pelo conteúdo: neutro, serio · encaixa sozinha em: fundo noite, fundo violeta, fundo dia, fundo claro, humor fofinho, humor neutro, humor sério, humor tenso · camadas: fundo, ambiente, assunto.

Combina com: `corpo/coracao`, `corpo/pulmoes`, `corpo/corpo-em-camadas`, `bacterias/campo-do-microscopio`, `bacterias/globulo-branco`.

Evite: Não deixe a cor sugerir que o sangue da veia é azul: o azul é só o código do livro escolar.

### `corpo/rins-e-bexiga`

- Use num vídeo sobre xixi e água: a bexiga enche devagar e esvazia rápido, e as gotas descem pelos ureteres.
- O rim em corte mostra o filtro por dentro, num vídeo sobre por que beber água importa ou como nasce a pedra no rim.
- O sistema inteiro abre perguntas como “por que dá vontade de fazer xixi no frio?”.
- O rim em corte mostra as 9 pirâmides, o córtex, a pelve e a suprarrenal que fica em cima do rim.

humores pelo conteúdo: fofinho, neutro, serio · encaixa sozinha em: fundo noite, fundo violeta, fundo dia, fundo claro, humor fofinho, humor neutro, humor sério, humor tenso · camadas: assunto, contexto.

Combina com: `corpo/corpo-em-camadas`, `corpo/sistema-digestivo`, `corpo/sistema-circulatorio`, `corpo/silhueta`, `personagens/tico`.

### `corpo/olho-em-corte`

- Use num vídeo sobre como a gente enxerga: na variante com raios, a luz entra, cruza o cristalino e acende o fundo do olho.
- A pupila que abre e fecha explica por que ela fica grande no escuro e pequena no sol.
- As três cores de íris servem para um vídeo sobre a cor dos olhos, e a piscada dá vida ao plano parado.
- Dá para nomear as camadas da parede (esclera, coroide e retina), a câmara da frente com a córnea e o nervo óptico saindo do fundo, e o caminho da luz até a fóvea na variante com raios.

humores pelo conteúdo: fofinho, neutro, serio · encaixa sozinha em: fundo noite, fundo violeta, humor fofinho, humor neutro, humor sério, humor tenso · camadas: contexto, assunto.

Precisa de apoio em: fundo dia, fundo claro (ambientes/halo-de-foco (claro) atrás; ambientes/palco-de-luz (claro) ou ambientes/halo-de-foco (claro) atrás).

Combina com: `corpo/cerebro`, `personagens/nico-poses`, `corpo/silhueta`, `cidades/skyline-noite`.

Evite: É o olho cortado visto de cima; não use quando a fala pede o olho de frente, como no espelho.

### `corpo/mao-ossos`

- Use num vídeo sobre a mão: são 27 ossos só nela (8 no punho, 5 na palma e 14 nos dedos), e os dedos abrem e fecham na tela um depois do outro.
- O raio-X lembra o exame de quem quebrou o dedo ou o punho; abre bem um vídeo sobre fratura.
- A versão só com os ossos tira a carne e mostra a mão como num livro de anatomia: falanges com cabeça e base, o polegar com as três juntas saindo do trapézio, o carpo com o gancho do hamato e o pisiforme, e o rádio terminando no processo estiloide.
- A versão por regiões pinta de cores diferentes os ossos do punho, da palma e dos dedos.

humores pelo conteúdo: neutro, serio · encaixa sozinha em: fundo noite, fundo violeta, fundo claro, humor fofinho, humor neutro, humor sério, humor tenso · camadas: fundo, ambiente, assunto.

Precisa de apoio em: fundo dia (ambientes/halo-de-foco (claro) atrás).

Combina com: `corpo/esqueleto`, `corpo/cerebro`, `corpo/silhueta`, `corpo/corpo-em-camadas`.

Evite: Não use para a mão que acena ou aponta: ela só abre e fecha. É a mão esquerda em vista palmar, com o polegar à esquerda da tela.

### `corpo/dente-em-corte`

- Use num vídeo sobre por que o dente dói com gelado: o sinal do nervo corre pela polpa.
- O molar com cárie é a virada de um vídeo sobre escovar os dentes: o buraco, com bactérias dentro, chega perto da polpa, que fica inflamada.
- Ponha molar e incisivo lado a lado para explicar por que um mastiga e o outro corta.

humores pelo conteúdo: fofinho, neutro, serio · encaixa sozinha em: fundo noite, fundo violeta, fundo dia, fundo claro, humor fofinho, humor neutro, humor sério, humor tenso · camadas: assunto.

Combina com: `bacterias/colonia`, `bacterias/coco`, `personagens/tico`, `corpo/esqueleto`.

Evite: Não use para mostrar a boca inteira: é um dente só, em corte, dentro do osso.

## Espaço

Astros, cenas do céu e máquinas do espaço, todos com a câmera sempre em movimento: planetas, Lua em 8 fases, Sol, cometa, galáxia, nebulosa, buraco negro, sistema solar, foguete, estação, satélite e astronauta. Entra em vídeos de espaço e ciência, do “e se” ao “como funciona”.

### `espaco/campo-de-estrelas`

- Use como fundo de qualquer vídeo de espaço e como respiro entre dois assuntos: a câmera nunca para e as seis camadas dão profundidade.
- Abra com ele antes de mostrar o assunto: primeiro o céu, depois o planeta ou a nave entra no quadro.
- Deixe por trás da pergunta final, com estrela cadente passando, para o vídeo terminar ainda em movimento.
- O corpo distante muda com a variante (um parecido com Saturno, com Marte ou com a Terra); escolha o que combina com o assunto.

humores pelo conteúdo: fofinho, neutro, serio · encaixa sozinha em: fundo noite, fundo violeta, humor fofinho, humor neutro, humor sério, humor tenso · camadas: fundo, contexto, assunto, frente.

Precisa de apoio em: fundo dia, fundo claro (ambientes/halo-de-foco (claro) atrás; ambientes/palco-de-luz (claro) ou ambientes/halo-de-foco (claro) atrás).

Combina com: `espaco/astronauta`, `espaco/nave-exploradora`, `espaco/planeta-oceano`, `espaco/galaxia-espiral`, `cidades/skyline-noite`.

### `espaco/planeta-rochoso`

- Use o ferrugem com calota quando o vídeo fala de Marte, como em “e se a gente morasse em Marte”.
- O cinza serve para Mercúrio ou para qualquer mundo sem ar, cheio de crateras.
- O violeta com lava é um planeta inventado, bom para “e se existisse um planeta assim”.
- Ponha os três lado a lado para comparar tipos de planeta de pedra.

humores pelo conteúdo: neutro, serio · encaixa sozinha em: fundo noite, fundo violeta, fundo dia, fundo claro, humor fofinho · camadas: fundo, ambiente, contexto, assunto.

Precisa de apoio em: humor neutro, humor sério, humor tenso (ambientes/halo-de-foco ou ambientes/palco-de-luz atrás).

Combina com: `espaco/planeta-gasoso-aneis`, `espaco/sistema-solar-orbitas`, `espaco/campo-de-estrelas`, `espaco/astronauta`, `espaco/foguete`.

Evite: Os mapas são inventados: não use quando a fala aponta uma cratera ou um lugar real de Marte.

### `espaco/planeta-gasoso-aneis`

- Use o creme quando a fala é sobre Saturno ou sobre os gigantes de gás: os anéis e as faixas leem de longe.
- A grande tempestade nas faixas entra num vídeo sobre ventos e tempestades gigantes.
- O de gelo serve para os gigantes gelados, lá longe do Sol.
- Use como o mundo distante no fundo de uma cena com nave ou astronauta.

humores pelo conteúdo: fofinho, neutro, serio · encaixa sozinha em: fundo noite, fundo violeta, fundo dia, fundo claro, humor fofinho, humor neutro, humor sério, humor tenso · camadas: fundo, ambiente, contexto, assunto.

Combina com: `espaco/planeta-rochoso`, `espaco/nave-exploradora`, `espaco/sistema-solar-orbitas`, `espaco/campo-de-asteroides`, `espaco/campo-de-estrelas`.

Evite: Não use quando a fala é sobre Júpiter: ele não tem anéis largos e visíveis como esses.

### `espaco/planeta-oceano`

- Use quando o vídeo fala de um planeta com água: “e se existisse outra Terra”, “como seria um planeta só de ilhas”.
- O alienígena serve para vida em outro planeta; o arquipélago, com gelo nos polos, para clima e frio.
- As nuvens que andam mais rápido que o chão e a aurora seguram um plano longo, bom para deixar no fundo da pergunta final.

humores pelo conteúdo: fofinho, neutro, serio · encaixa sozinha em: fundo noite, fundo violeta, fundo dia, fundo claro, humor fofinho, humor neutro, humor tenso · camadas: fundo, ambiente, contexto, assunto.

Precisa de apoio em: humor sério (ambientes/halo-de-foco ou ambientes/palco-de-luz atrás).

Combina com: `espaco/campo-de-estrelas`, `espaco/satelite`, `espaco/estacao-espacial`, `espaco/nave-exploradora`, `espaco/lua-fases`.

Evite: Não é a Terra: os continentes são inventados, então não serve quando o público espera ver os países.

### `espaco/lua-fases`

- Use num vídeo sobre por que a Lua muda de forma: ponha as oito fases em fila, da nova à minguante.
- A cheia, com crateras e mares, abre um “e se a Lua caísse” ou um “quanto tempo leva para chegar lá”.
- Como ela mostra sempre a mesma face, serve para explicar por que a gente nunca vê o outro lado.

humores pelo conteúdo: fofinho, neutro, serio · encaixa sozinha em: fundo dia, fundo claro · camadas: fundo, ambiente, contexto, assunto.

Precisa de apoio em: fundo noite, fundo violeta, humor fofinho, humor neutro, humor sério, humor tenso (ambientes/halo-de-foco ou ambientes/palco-de-luz atrás).

Combina com: `espaco/planeta-oceano`, `espaco/estrela-sol`, `espaco/campo-de-estrelas`, `cidades/skyline-noite`, `espaco/astronauta`.

Evite: As fases saem como no hemisfério norte, com a crescente acesa à direita; para o céu do Brasil, peça a versão do hemisfério sul.

### `espaco/estrela-sol`

- Use a amarela como o Sol em vídeos de luz, calor, dia e noite.
- A gigante vermelha mostra o futuro do Sol: daqui a bilhões de anos ele incha e fica vermelho.
- Ponha amarela, vermelha e azul lado a lado para explicar que a cor conta a temperatura: a azul é a mais quente.
- Os arcos de plasma e as manchas entram num vídeo sobre tempestade solar.

humores pelo conteúdo: fofinho, neutro, serio · encaixa sozinha em: fundo noite, fundo violeta, fundo dia, fundo claro, humor fofinho, humor neutro, humor sério, humor tenso · camadas: fundo, ambiente, assunto.

Combina com: `espaco/sistema-solar-orbitas`, `espaco/planeta-rochoso`, `espaco/nebulosa`, `espaco/cometa`, `espaco/buraco-negro`.

Evite: Não use para comparar tamanho com planetas: a escala é livre e os raios em volta são enfeite de desenho.

### `espaco/cometa`

- Use num vídeo sobre por que o cometa tem cauda: as duas caudas apontam para longe do Sol, não para trás do caminho.
- O verde mostra os cometas que brilham verdes de verdade, por causa do carbono.
- Abra com ele um vídeo sobre o cometa que volta de tempos em tempos e passa perto do Sol.

humores pelo conteúdo: fofinho, neutro, serio · encaixa sozinha em: fundo noite, fundo violeta, fundo dia, fundo claro, humor fofinho, humor neutro, humor sério, humor tenso · camadas: fundo, ambiente, assunto, frente.

Combina com: `espaco/estrela-sol`, `espaco/campo-de-estrelas`, `espaco/sistema-solar-orbitas`, `espaco/campo-de-asteroides`, `cidades/skyline-noite`.

Evite: Não espelhe a cena deixando a cauda virada para o Sol: ela sempre aponta para longe dele.

### `espaco/campo-de-asteroides`

- Use na abertura de um “e se um asteroide viesse em direção à Terra”: as rochas da frente passam rápido pela câmera.
- Serve de cenário para a nave passando no meio das rochas.
- Explique o cinturão entre Marte e Júpiter com ele, e diga que, de verdade, as rochas ficam muito longe umas das outras.

humores pelo conteúdo: neutro, serio, tenso · encaixa sozinha em: fundo noite, fundo violeta, fundo dia, fundo claro, humor fofinho, humor neutro, humor sério · camadas: fundo, ambiente, contexto, assunto, frente.

Precisa de apoio em: humor tenso (ambientes/halo-de-foco ou ambientes/palco-de-luz atrás).

Combina com: `espaco/nave-exploradora`, `espaco/planeta-gasoso-aneis`, `espaco/sistema-solar-orbitas`, `espaco/cometa`, `espaco/campo-de-estrelas`.

Evite: Não use como retrato do cinturão em escala: aqui as rochas estão muito mais juntas do que no espaço.

### `espaco/foguete`

- Abra um vídeo de viagem espacial com a ignição: a fumaça cresce e a câmera sobe junto com o foguete.
- Use na virada de um “e se”: o foguete sai do chão e a história vai para o espaço.
- O ovo de desenho animado é o foguete de um vídeo fofinho para criança; o de dois propulsores combina com um vídeo mais sério.

humores pelo conteúdo: fofinho, neutro, serio · encaixa sozinha em: fundo noite, fundo violeta, fundo dia, fundo claro, humor fofinho, humor neutro, humor sério, humor tenso · camadas: fundo, chao, contexto, assunto, frente.

Combina com: `espaco/astronauta`, `espaco/estacao-espacial`, `espaco/satelite`, `espaco/campo-de-estrelas`, `espaco/lua-fases`.

Evite: Mostra só a subida; não serve para pouso nem para chegada.

### `espaco/nave-exploradora`

- Use em vídeos de futuro, como “e se a gente viajasse até outra estrela”: a nave já vem em voo, com rastro e estrelas passando.
- A sonda serve para missões sem gente que vão longe; a cargueira, para levar coisas de um planeta a outro; a veloz, quando o assunto é velocidade.
- Use como passagem entre dois astros: a nave sai de um plano e o próximo já mostra o destino.

humores pelo conteúdo: fofinho, neutro, serio · encaixa sozinha em: fundo noite, fundo violeta, fundo dia, fundo claro, humor fofinho, humor neutro, humor sério · camadas: fundo, ambiente, assunto, frente.

Precisa de apoio em: humor tenso (ambientes/halo-de-foco ou ambientes/palco-de-luz atrás).

Combina com: `espaco/campo-de-asteroides`, `espaco/planeta-gasoso-aneis`, `espaco/planeta-oceano`, `espaco/campo-de-estrelas`, `espaco/astronauta`.

Evite: Não use para uma nave ou sonda que existe de verdade: o desenho é inventado.

### `espaco/estacao-espacial`

- Use num vídeo sobre como vivem os astronautas lá em cima: as janelas acesas dizem que tem gente lá dentro.
- A roda giratória é a estação do “e se a gente criasse gravidade girando”.
- Os painéis que viram para o sol explicam de onde vem a energia da estação.

humores pelo conteúdo: fofinho, neutro, serio · encaixa sozinha em: fundo noite, fundo violeta, fundo dia, fundo claro, humor fofinho, humor neutro, humor sério, humor tenso · camadas: fundo, ambiente, assunto, frente.

Combina com: `espaco/astronauta`, `espaco/satelite`, `espaco/planeta-oceano`, `espaco/foguete`, `espaco/campo-de-estrelas`.

Evite: Não use como a estação real que está em órbita hoje: o desenho é genérico.

### `espaco/satelite`

- Use quando a fala explica como a TV, a internet ou o mapa do celular passam pelo espaço: o satélite com antena em órbita.
- O telescópio serve para vídeos sobre como a gente consegue ver galáxias tão longe.
- O cubesat, pequeno e quadrado, entra quando o assunto é satélite barato, feito até por estudantes.
- Corte da torre de rádio para o satélite quando o sinal sai da cidade e sobe para o espaço.

humores pelo conteúdo: neutro, serio · encaixa sozinha em: fundo noite, fundo violeta, fundo dia, fundo claro, humor fofinho, humor neutro, humor sério, humor tenso · camadas: fundo, ambiente, assunto, frente.

Combina com: `cidades/torre-de-radio`, `espaco/planeta-oceano`, `espaco/estacao-espacial`, `espaco/galaxia-espiral`, `espaco/foguete`.

Evite: Não compare o cubesat com os outros em escala: ele está desenhado cerca de duas vezes maior que o real.

### `espaco/astronauta`

- Use como o “você no espaço” de um vídeo em segunda pessoa: o rosto atrás do vidro pisca e mexe a boca.
- Flutuando preso ao cabo, explica a falta de peso; trabalhando com a ferramenta, mostra o conserto do lado de fora da estação.
- Andando no chão lunar, entra num vídeo sobre como seria pisar na Lua.

humores pelo conteúdo: fofinho, neutro, serio · encaixa sozinha em: fundo noite, fundo violeta, fundo dia, fundo claro, humor fofinho, humor neutro, humor sério, humor tenso · camadas: fundo, ambiente, assunto, frente, chao.

Combina com: `espaco/estacao-espacial`, `espaco/lua-fases`, `espaco/foguete`, `espaco/campo-de-estrelas`, `pessoas/ocupacoes`.

### `espaco/galaxia-espiral`

- Use no último degrau da escala: do planeta para o sistema solar e daí para a galáxia inteira.
- A barrada serve para falar da nossa galáxia, que tem uma barra no meio.
- Deixe girando por trás da pergunta final: o plano nunca para e não dá sensação de fim.

humores pelo conteúdo: fofinho, neutro, serio · encaixa sozinha em: fundo noite, fundo violeta, fundo dia, fundo claro, humor fofinho, humor neutro, humor sério, humor tenso · camadas: fundo, ambiente, assunto, frente.

Combina com: `espaco/sistema-solar-orbitas`, `espaco/campo-de-estrelas`, `espaco/buraco-negro`, `espaco/nebulosa`, `espaco/satelite`.

### `espaco/buraco-negro`

- Use no gancho de qualquer vídeo de buraco negro: a sombra preta com o anel de luz para o dedo de quem rola a tela.
- Explique o disco com ele: a matéria de dentro gira mais rápido, e a luz de trás aparece entortada por cima.
- A estrela que orbita perto serve para o “e se você chegasse perto demais”.
- A azul com jatos entra quando a fala é sobre os jatos que saem de cima e de baixo do buraco negro.

humores pelo conteúdo: neutro, serio, tenso · encaixa sozinha em: fundo noite, fundo violeta, fundo dia, fundo claro, humor fofinho, humor neutro, humor sério, humor tenso · camadas: fundo, ambiente, contexto, assunto, frente.

Combina com: `espaco/galaxia-espiral`, `espaco/estrela-sol`, `espaco/campo-de-estrelas`, `espaco/astronauta`, `espaco/nebulosa`.

Evite: Não mostra um objeto sendo esticado ao cair (espaguetificação) nem compara tamanhos; para isso ele ainda não serve.

### `espaco/nebulosa`

- Use num vídeo sobre onde nascem as estrelas: as estrelas novas brilham dentro das nuvens.
- A planetária, em anel, mostra o fim de uma estrela como o Sol, que solta as camadas de fora.
- Serve de fundo colorido para passar de um assunto do espaço para outro.

humores pelo conteúdo: fofinho, neutro, serio · encaixa sozinha em: fundo noite, fundo violeta, fundo dia, fundo claro, humor fofinho, humor neutro, humor sério · camadas: fundo, ambiente, assunto, frente.

Precisa de apoio em: humor tenso (ambientes/halo-de-foco ou ambientes/palco-de-luz atrás).

Combina com: `espaco/estrela-sol`, `espaco/galaxia-espiral`, `espaco/campo-de-estrelas`, `espaco/buraco-negro`, `espaco/nave-exploradora`.

### `espaco/sistema-solar-orbitas`

- Use para explicar por que os planetas perto do Sol dão a volta mais rápido: a tela já mostra isso.
- Mercúrio a Júpiter e Marte a Netuno dividem o sistema em dois planos, um para os de dentro e outro para os de fora.
- O sistema inventado, com uma anã vermelha, serve para falar de planetas em volta de outras estrelas.

humores pelo conteúdo: fofinho, neutro, serio · encaixa sozinha em: fundo noite, fundo violeta, humor fofinho, humor neutro, humor sério, humor tenso · camadas: fundo, ambiente, contexto, assunto, frente.

Precisa de apoio em: fundo dia, fundo claro (ambientes/halo-de-foco (claro) atrás; ambientes/palco-de-luz (claro) ou ambientes/halo-de-foco (claro) atrás).

Combina com: `espaco/estrela-sol`, `espaco/planeta-rochoso`, `espaco/planeta-gasoso-aneis`, `espaco/galaxia-espiral`, `espaco/campo-de-asteroides`.

Evite: Não use para mostrar distâncias reais: as órbitas estão comprimidas e mais ovais que as de verdade.

## Personagens (elenco fixo)

O elenco fixo do estúdio: o Nico, que apresenta, e mais cinco personagens com papel certo na história, cada um com 4 expressões e um gesto próprio. Entra quando o vídeo precisa de alguém que pergunta, explica ou reage, e se repete de vídeo em vídeo para o público reconhecer.

### `personagens/nico`

- Use o Nico para abrir o vídeo e fazer a pergunta: ele é o anfitrião, quem conversa com o público.
- Troque a expressão com a história: neutro para contar, feliz quando entende, surpreso na virada, preocupado quando o problema aparece.
- Volte para ele entre um bloco e outro da explicação: o rosto conhecido segura o público.
- No fim, ele pode fazer a pergunta final olhando para quem assiste.

humores pelo conteúdo: fofinho, neutro, serio · encaixa sozinha em: fundo noite, fundo violeta, fundo dia, fundo claro, humor fofinho, humor neutro, humor sério, humor tenso · camadas: fundo, ambiente, chao, assunto.

Combina com: `personagens/bia`, `personagens/nico-poses`, `personagens/nico-andando`, `personagens/dra-lia`, `cidades/casa-em-corte`.

### `personagens/bia`

- Use a Bia quando alguém precisa explicar ao Nico: ela é a que entende antes e passa a resposta adiante.
- A expressão de surpresa dela marca a descoberta na virada; a feliz confirma que a explicação deu certo.
- Em dupla com o Nico, faz a conversa de pergunta e resposta que leva o vídeo para a frente.

humores pelo conteúdo: fofinho, neutro · encaixa sozinha em: fundo noite, fundo violeta, fundo dia, fundo claro, humor fofinho, humor neutro, humor sério · camadas: fundo, ambiente, chao, assunto.

Precisa de apoio em: humor tenso (ambientes/halo-de-foco ou ambientes/palco-de-luz atrás).

Combina com: `personagens/nico`, `personagens/tico`, `personagens/dra-lia`, `cidades/arvores-e-parque`, `cidades/casa-em-corte`.

### `personagens/tico`

- Use o Tico para a pergunta inocente que abre o vídeo, aquela que toda criança faria.
- O pulinho com os braços para cima comemora quando a resposta aparece.
- Ao lado do Nico e do Vô Zé, mostra as idades da família na mesma cena.

humores pelo conteúdo: fofinho, neutro · encaixa sozinha em: fundo noite, fundo violeta, fundo dia, fundo claro, humor fofinho, humor neutro, humor sério, humor tenso · camadas: fundo, ambiente, chao, assunto.

Combina com: `personagens/nico`, `personagens/vo-ze`, `personagens/bia`, `cidades/casa-em-corte`, `corpo/dente-em-corte`.

### `personagens/vo-ze`

- Use o Vô Zé para contar como era antigamente e comparar com hoje.
- Afagando a barba, ele é quem pensa antes de responder, bom para vídeos de história e de curiosidade.
- Em vídeos sobre envelhecer, ele é o rosto conhecido antes da explicação do corpo.

humores pelo conteúdo: fofinho, neutro, serio · encaixa sozinha em: fundo noite, fundo violeta, fundo dia, fundo claro, humor fofinho, humor neutro, humor sério, humor tenso · camadas: fundo, ambiente, chao, assunto.

Combina com: `personagens/tico`, `personagens/nico`, `cidades/predios`, `cidades/arvores-e-parque`, `cidades/casa-em-corte`.

### `personagens/dra-lia`

- Use a Dra. Lia quando o vídeo precisa de quem sabe: ela entra para explicar a ciência por trás da pergunta.
- A mão levantada é o momento da ideia; ponha logo antes do plano que mostra a resposta.
- Ela apresenta, e o plano seguinte entra no microscópio, no órgão ou na máquina por dentro.

humores pelo conteúdo: fofinho, neutro, serio · encaixa sozinha em: fundo noite, fundo violeta, fundo dia, humor fofinho, humor neutro, humor sério, humor tenso · camadas: fundo, ambiente, chao, assunto.

Precisa de apoio em: fundo claro (ambientes/palco-de-luz (claro) ou ambientes/halo-de-foco (claro) atrás).

Combina com: `bacterias/campo-do-microscopio`, `corpo/sistema-camadas-revelar`, `personagens/nico`, `bacterias/virus`, `carros/carro-em-corte`.

### `personagens/seu-bruno`

- Use o Seu Bruno para a dúvida e a reclamação: ele é o que não acredita, e o vídeo prova o contrário.
- Com a mão na cintura e balançando a cabeça, ele faz a cara de “isso não pode ser” antes da explicação.
- A expressão de surpresa dele na virada mostra que até o mais teimoso se convenceu.

humores pelo conteúdo: fofinho, neutro · encaixa sozinha em: fundo noite, fundo violeta, fundo dia, fundo claro, humor fofinho, humor neutro, humor sério, humor tenso · camadas: fundo, ambiente, chao, assunto.

Combina com: `personagens/nico`, `personagens/bia`, `personagens/dra-lia`, `cidades/bairro-completo`, `cidades/casa-em-corte`.

Evite: Não use como vilão: o papel dele é o do vizinho ranzinza que duvida.

### `personagens/barrigudo`

- Use para mostrar COMO a comida vira gordura no fígado, de forma chocante e de relance: o Seu Bruno de lado com a barriga grande em corte (pele, capa de gordura amarela com células, músculo e a cavidade com pulmão, diafragma, estômago, intestinos e coluna), que levanta um hambúrguer, dá a mordida e mastiga; uma faixa de varredura passa o corpo ao raio X (fantasma azul com o esôfago aceso), a comida desce até o estômago e três gotas de gordura seguem para o fígado.
- O fígado NÃO vem dentro: a cena põe o item `corpo/figado-que-chora` (ou `corpo/figado-estados`) em ANC.figado, com a largura ANC.figadoLarg, entre a cavidade (z 0,3) e o braço (z 0,9). O tempo é o da história (laço de 6,4 s; a história vai de 0 a 4,6 s): use o mesmo `t` para o barrigudo e `t - TEMPOS.figadoCresce` para o fígado que chora.
- Variantes: a expressão do rosto (feliz, neutro, surpreso). As âncoras para a câmera (barriga, boca, fígado, esôfago) vêm do export ANC.
- Parâmetros novos: `quem` (seu-bruno, bia ou vo-ze: cabeça do elenco e roupa de PALETAS), `modo: 'parado'` (sem hambúrguer, faixa, raio X nem gotas: só a pessoa de lado de pé, para a balança) e `encolhe: { k, t0, t1 }` (a barriga encolhe de verdade: k = fração da largura, de t0 a t1 em segundos do item).

humores pelo conteúdo: neutro · encaixa sozinha em: fundo noite, fundo violeta, fundo dia, fundo claro, humor fofinho, humor neutro, humor sério, humor tenso · camadas: chao, assunto.

Combina com: `corpo/figado-que-chora`, `corpo/figado-estados`, `corpo/sistema-digestivo`.

Evite: O hambúrguer é genérico (sem marca) e a viagem esôfago, estômago, fígado é uma simplificação para explicar; as gotas de gordura são metáfora, não medida. O fígado também fica gorduroso em quem é magro: use este item para a causa (comida em excesso), não para dizer que só quem tem barriga tem fígado gorduroso. O corte é desenho esquemático de perfil (o fígado dentro é o ícone de frente do vídeo). O medidor de movimento acusa solavanco na sobrancelha do Seu Bruno quando a mastigação começa (é o rosto do elenco, de amplitude minúscula).

### `personagens/barrigudo-de-frente`

- Use para mostrar uma PESSOA GORDA de frente com a barriga em RAIO X: uma janela oval (aro azul) sobre a barriga mostra o pulmão, as costelas, a coluna, o diafragma, o esôfago, o estômago, as alças do intestino e a gordura em volta dos órgãos; o fígado NÃO vem dentro: a cena põe o item `corpo/figado-estados` (ou `corpo/figado-que-chora`) em ANC.figado, com a largura ANC.figadoLarg, e confere que ele cabe na janela (JANELA, folga de 1 cm).
- Três do elenco: `quem` = seu-bruno, bia ou vo-ze (a cabeça e o rosto são os do elenco, as roupas vêm de PALETAS). Seis poses por ângulos de junta com mola (`pose`: neutro com as mãos na barriga e cotovelos para fora, pensando com a mão no queixo, susto com as mãos junto do rosto, alivio com os braços abertos, feliz com os braços para cima, camera) e 4 expressões (`expressao`). A pose entra do repouso no tempo do item (use `t` = tempo desde que a pessoa entrou) e volta ao repouso nos últimos 0,8 s do laço de 6,4 s; uma faixa de varredura passa pela janela a cada 3,2 s.
- Enquadre com folga: no meio da entrada os braços passam por ±0,8 m do centro (com a janela, a pessoa ocupa ±0,6 m); com 1,8 a 2,0 m de altura (o chapéu do Seu Bruno chega a 2,0 m) ela cabe entre o selo do alto e a legenda com a altura de quadro de 3,8 m.

humores pelo conteúdo: neutro, serio · encaixa sozinha em: fundo noite, fundo violeta, fundo dia, fundo claro, humor fofinho, humor neutro, humor sério, humor tenso · camadas: chao, assunto.

Combina com: `corpo/figado-estados`, `corpo/figado-que-chora`, `personagens/barrigudo`.

Evite: O raio X é desenho para explicar (órgãos de frente esquemáticos, a gordura em volta é metáfora) e o corpo é caricato simpático: o tom é de preocupação com o fígado, não de zombaria do corpo. O fígado também fica gorduroso em quem é magro. Não ponha duas pessoas a menos de 0,95 m uma da outra (os braços se tocam). O medidor de movimento acusa o estalo da mola da mão na entrada (0,1 m de passo em 0,27 s): é a passada do gesto.

### `personagens/elenco-lado-a-lado`

- Use na abertura de uma série para apresentar a turma inteira de uma vez.
- Mostra a diferença de altura entre eles, do Tico ao Seu Bruno, na mesma escala.
- A variante com todos neutros serve de base para capa ou chamada, sem ninguém roubando a cena.

humores pelo conteúdo: fofinho, neutro · encaixa sozinha em: fundo noite, fundo violeta, fundo dia, fundo claro, humor fofinho, humor neutro, humor sério, humor tenso · camadas: fundo, ambiente, chao, assunto.

Combina com: `personagens/nico`, `personagens/nico-poses`, `cidades/bairro-completo`, `cidades/skyline-dia`, `cidades/casa-em-corte`.

### `personagens/nico-andando`

- Use o Nico andando para levar a história de um lugar a outro: de casa para a escola, da rua para o parque.
- O jeito de andar conta o humor sem fala: animado e feliz no começo do dia, cansado e preocupado no fim, apressado e surpreso quando está atrasado.
- Faça a câmera acompanhar o passo dele como passagem entre duas cenas.

humores pelo conteúdo: fofinho, neutro, serio · encaixa sozinha em: fundo noite, fundo violeta, fundo dia, fundo claro, humor fofinho, humor neutro, humor sério, humor tenso · camadas: fundo, ambiente, chao, assunto.

Combina com: `cidades/bairro-completo`, `cidades/rua`, `cidades/arvores-e-parque`, `cidades/skyline-dia`, `pessoas/ciclo-de-andar`.

### `personagens/nico-poses`

- Acenando, o Nico abre o vídeo; apontando, ele leva o olho para o que aparece ao lado dele.
- Pensando, com o balão e a lâmpada, ele deixa a pergunta no ar; assustado, com tremor e gotas, ele marca a virada.
- Comemorando, com pulo e confete, ele festeja a resposta; sentado no banquinho, faz a conversa calma.

humores pelo conteúdo: fofinho, neutro, tenso · encaixa sozinha em: fundo noite, fundo violeta, fundo dia, fundo claro, humor fofinho, humor neutro, humor sério, humor tenso · camadas: fundo, ambiente, chao, assunto.

Combina com: `personagens/nico`, `personagens/nico-andando`, `personagens/dra-lia`, `bacterias/campo-do-microscopio`, `espaco/campo-de-estrelas`.

## Pessoas

Figurantes montados por peças (corpo, idade, pele, cabelo, roupa, pose e profissão), escolhidos à mão ou sorteados, e uma multidão pronta. Entram para encher rua, fila, sala e plateia, mostrar profissões e dar números de gente.

### `pessoas/adultos`

- Use para pôr gente comum na cena: o vizinho na janela, a mulher no ponto, o pai na cozinha.
- Escolha corpos, peles e cabelos diferentes para a rua parecer de verdade, sem repetir rosto.
- Quando a voz fala de “uma pessoa comum”, ponha um adulto parado, piscando, no meio do quadro.

humores pelo conteúdo: fofinho, neutro, serio · encaixa sozinha em: fundo noite, fundo violeta, fundo dia, fundo claro, humor fofinho, humor neutro, humor sério, humor tenso · camadas: assunto.

Combina com: `cidades/rua`, `cidades/casa-em-corte`, `pessoas/criancas`, `pessoas/idosos`, `carros/onibus`.

Evite: Ficam parados e piscando; para andar, correr ou apontar, use o ciclo de andar, o de corrida ou as poses.

### `pessoas/criancas`

- Use em vídeos sobre escola, infância e crescimento: a turma na porta da escola ou no pátio.
- Ponha uma criança ao lado de um adulto para falar de altura e de como o corpo cresce.
- Num vídeo para pais, a criança é o “seu filho” da pergunta.

humores pelo conteúdo: fofinho, neutro · encaixa sozinha em: fundo noite, fundo violeta, fundo dia, fundo claro, humor fofinho, humor neutro, humor sério, humor tenso · camadas: assunto.

Combina com: `cidades/predios`, `pessoas/adultos`, `pessoas/corpos`, `cidades/arvores-e-parque`, `personagens/tico`.

### `pessoas/idosos`

- Use em vídeos sobre envelhecer, aposentadoria ou cuidado com os avós.
- Ponha um idoso no banco da praça ou no ponto de ônibus para a rua ter todas as idades.
- Ao lado de uma criança e de um adulto, mostra a vida em três idades.

humores pelo conteúdo: fofinho, neutro, serio · encaixa sozinha em: fundo noite, fundo violeta, fundo dia, fundo claro, humor fofinho, humor neutro, humor sério, humor tenso · camadas: assunto.

Combina com: `cidades/arvores-e-parque`, `cidades/mobiliario-urbano`, `pessoas/criancas`, `pessoas/corpos`, `personagens/vo-ze`.

### `pessoas/ciclo-de-andar`

- Use para gente passando na calçada atrás da ação principal: a rua ganha vida sem roubar o foco.
- Faça a câmera acompanhar uma pessoa andando como passagem entre dois lugares.
- Os três corpos (adulto, criança e idoso) andam no mesmo ciclo, cada um no seu tamanho, para a calçada ter todas as idades.

humores pelo conteúdo: fofinho, neutro, serio · encaixa sozinha em: fundo noite, fundo violeta, fundo dia, fundo claro, humor fofinho, humor neutro, humor sério, humor tenso · camadas: assunto.

Combina com: `cidades/rua`, `cidades/bairro-completo`, `pessoas/multidao`, `carros/onibus`, `cidades/mobiliario-urbano`.

Evite: Não arraste a pessoa pela cena numa velocidade qualquer: use o deslocamento do passo dela, ou o pé patina no chão.

### `pessoas/ciclo-de-corrida`

- Use em vídeos de exercício, de pressa ou de fuga: alguém correndo para pegar o ônibus.
- Num vídeo sobre o que acontece no corpo quando você corre, ela abre antes de cortar para o coração e o pulmão.
- A fase de voo, com os dois pés fora do chão, ajuda a explicar a diferença entre andar e correr.

humores pelo conteúdo: fofinho, neutro, tenso · encaixa sozinha em: fundo noite, fundo violeta, fundo dia, fundo claro, humor fofinho, humor neutro, humor sério, humor tenso · camadas: assunto.

Combina com: `corpo/coracao`, `corpo/pulmoes`, `cidades/rua`, `carros/onibus`, `pessoas/ciclo-de-andar`.

Evite: Como no andar, mova a pessoa com o deslocamento do passo dela, ou o pé patina no chão.

### `pessoas/poses`

- Use o apontando quando um figurante precisa mostrar algo na cena: o céu, um prédio, um carro.
- O acenando cumprimenta quem chega; o sentado, com a cadeira, monta a sala de espera ou a plateia.
- Misture poses diferentes na mesma cena para a gente não parecer enfeite parado.

humores pelo conteúdo: fofinho, neutro, serio · encaixa sozinha em: fundo noite, fundo violeta, fundo dia, fundo claro, humor fofinho, humor neutro, humor sério, humor tenso · camadas: assunto.

Combina com: `cidades/rua`, `cidades/casa-em-corte`, `pessoas/multidao`, `cidades/mobiliario-urbano`, `pessoas/ocupacoes`.

### `pessoas/ocupacoes`

- Use quando a fala diz quem faz o quê: o médico no vídeo de saúde, o operário no de obra, o professor no de escola.
- Ponha várias lado a lado num vídeo sobre profissões ou sobre como uma cidade funciona.
- O cozinheiro entra em vídeos de comida; o policial, junto com a viatura, em vídeos de segurança; o cientista, junto com o microscópio.

humores pelo conteúdo: fofinho, neutro, serio · encaixa sozinha em: fundo noite, fundo violeta, fundo dia, humor fofinho, humor neutro, humor sério, humor tenso · camadas: assunto.

Precisa de apoio em: fundo claro (ambientes/palco-de-luz (claro) ou ambientes/halo-de-foco (claro) atrás).

Combina com: `carros/carro-de-policia`, `cidades/predios`, `carros/ambulancia`, `bacterias/campo-do-microscopio`, `espaco/astronauta`.

Evite: Não use o policial no lugar de soldado: a farda de soldado ainda não existe.

### `pessoas/multidao`

- Use quando a fala dá números de gente, como “uma em cada 14 pessoas”, e destaque uma delas.
- Em três fileiras, vira plateia, torcida ou foto de turma; numa fila só, vira fila de banco ou de ponto de ônibus.
- Troque a semente para ter outra turma e não repetir rostos de uma cena para a outra.

humores pelo conteúdo: fofinho, neutro, serio · encaixa sozinha em: fundo noite, fundo violeta, fundo dia, fundo claro, humor fofinho, humor neutro, humor sério, humor tenso · camadas: assunto.

Combina com: `cidades/bairro-completo`, `carros/onibus`, `cidades/rua`, `personagens/nico-poses`, `pessoas/ocupacoes`.

Evite: Sozinha não mostra milhares de pessoas: são 14; para mais, repita turmas em camadas mais longe.

### `pessoas/cabelos`

- Use o retrato de busto, com o disco colorido atrás, para apresentar uma pessoa: “esta é a vizinha do 3º andar”.
- Monte uma grade de retratos com cabelos diferentes para falar de muita gente diferente, como numa pesquisa ou num censo.
- Serve de foto de perfil numa tela de celular ou num cartão de personagem dentro do vídeo.

humores pelo conteúdo: fofinho, neutro · encaixa sozinha em: fundo noite, fundo violeta, fundo dia, fundo claro, humor fofinho, humor neutro, humor sério, humor tenso · camadas: fundo, ambiente, assunto.

Combina com: `pessoas/rostos`, `pessoas/sorteados`, `pessoas/multidao`, `pessoas/adultos`, `pessoas/roupas`.

Evite: Não use para corpo inteiro: é um busto, do peito para cima.

### `pessoas/rostos`

- Use os rostos para a reação em close: o “o” de surpresa, a boca aberta de riso, a neutra de quem ainda não entendeu.
- O olho fechado serve para sono e cochilo; o piscando, para piada e cumplicidade.
- Corte para um destes rostos logo depois de um dado surpreendente: a reação na tela puxa a do público.

humores pelo conteúdo: fofinho, neutro · encaixa sozinha em: fundo noite, fundo violeta, fundo dia, fundo claro, humor fofinho, humor neutro, humor sério, humor tenso · camadas: fundo, ambiente, assunto.

Combina com: `pessoas/cabelos`, `pessoas/multidao`, `personagens/nico-poses`, `pessoas/adultos`.

Evite: Não serve para medo ou tristeza: os rostos prontos são de alegria, surpresa, calma e sono; para preocupação, use o elenco.

### `pessoas/roupas`

- Use a roupa para contar quem a pessoa é antes de qualquer fala: terno no escritório, macacão na obra, jaleco no laboratório.
- O casaco de inverno e o traje esportivo dizem a estação e a hora do exercício sem texto.
- Num vídeo sobre frio e calor no corpo, troque só a roupa da mesma pessoa para mostrar a diferença.

humores pelo conteúdo: fofinho, neutro, serio · encaixa sozinha em: fundo noite, fundo violeta, fundo dia, fundo claro, humor fofinho, humor neutro, humor sério, humor tenso · camadas: assunto.

Combina com: `pessoas/ocupacoes`, `pessoas/adultos`, `cidades/predios`, `pessoas/ciclo-de-corrida`, `pessoas/sorteados`.

### `pessoas/sorteados`

- Use para encher a cena de figurantes sem escolher um por um: cada número de semente vira uma pessoa diferente.
- Anote a semente de quem apareceu: a mesma semente traz a mesma pessoa de volta no plano seguinte.
- Serve para o fundo de rua, fila e sala de espera, onde ninguém tem papel na história.

humores pelo conteúdo: fofinho, neutro, serio · encaixa sozinha em: fundo noite, fundo violeta, fundo dia, fundo claro, humor fofinho, humor neutro, humor sério, humor tenso · camadas: assunto.

Combina com: `pessoas/multidao`, `cidades/rua`, `cidades/bairro-completo`, `carros/onibus`, `pessoas/poses`.

Evite: Não use para quem tem papel na história: a pessoa sai do sorteio e pode não combinar com o roteiro.

### `pessoas/corpos`

- Use em vídeos sobre corpo e saúde que comparam tipos de corpo e idades.
- Mostra a escala entre idades: a criança de 1,20 m ao lado do adulto e do idoso curvado.
- Serve de régua de gente: ponha ao lado de um carro, de uma porta ou de um prédio para o público medir o tamanho.

humores pelo conteúdo: fofinho, neutro, serio · encaixa sozinha em: fundo noite, fundo violeta, fundo dia, fundo claro, humor fofinho, humor neutro, humor sério, humor tenso · camadas: assunto.

Combina com: `pessoas/criancas`, `pessoas/idosos`, `pessoas/adultos`, `carros/sedan`, `cidades/predios`.
