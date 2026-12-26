# Como isso anima: camadas, suavidade e parallax

Resposta curta à pergunta "como vamos animar isso sem ficar duro": cada ativo nasce **em camadas separáveis com pivô**, o movimento sai de **curvas que aceleram e desaceleram**, as partes **atrasam umas em relação às outras**, e o cenário se move em **planos de profundidade** com a câmera sempre em deriva lenta. Tudo isso já está no kit (`kit/anim.js`, `kit/paralaxe.js`) e no exemplar `ativos/_exemplo_v2.js`; este guia explica a lógica e mostra o que foi medido.

## 1. Camadas e pivôs

Cada peça é uma malha fina em seu próprio Z. Quem se move é um grupo com o pivô no lugar da articulação (`pivo(x, y, filhos)`), nunca a imagem inteira.

| O quê | Camadas | Pivôs |
|---|---|---|
| Pessoa | sombra, perna (UMA fita contínua coxa + canela), tronco, braço de trás, cabeça (cabelo, rosto, orelhas), braço da frente (UMA fita contínua), mão com dedos | quadril, joelho, ombro, cotovelo, punho, pescoço (os pivôs seguem existindo para os detalhes; a fita é recalculada a cada quadro por `dobrar`) |
| Cenário | céu, nuvens, prédios longe, prédios do meio, prédios perto, folhagem na frente | nenhum: a camada inteira desliza |
| Micro | corpo, membrana, estruturas internas, flagelo em segmentos, bokeh | base do flagelo, cada segmento |
| Órgão | pele, músculo, órgão, esqueleto como folhas separáveis | cada folha levanta e volta |

## 2. Suavidade (por que não fica duro)

1. **Nada é linear.** Toda transição passa por `ease`, `chaves` ou `mola`: começa devagar, acelera, assenta.
2. **Ação sobreposta.** O ombro lidera, o cotovelo atrasa, a mão atrasa mais (`atrasar`, `cadeia`, `escalonar`). Cabelo, cauda, antena e fumaça seguem depois.
3. **Assentar.** Ao parar, a peça passa do ponto e volta (`mola`), com squash e stretch discretos.
4. **Rosto por troca de peças** (olho aberto e fechado, bocas diferentes), nunca deformando uma forma só.
5. **Câmera que não para** (`deriva`): soma de senoides lentas em x, y, zoom e um grau de roll. Não tem quina, então a velocidade nunca dá salto.

`indice.mjs` avisa quando o movimento é quase linear e quando quatro ou mais partes chegam ao pico juntas.

## 3. Parallax

Cada camada tem uma profundidade `d` (0 = onde a ação acontece; maior = mais longe e mais lento; negativo = na frente e mais rápido). O fator de movimento é `f = 1 / (1 + d·k)` com `k = 0.35`. Planos longe também ficam mais claros e menos saturados (`bruma()`), e reflexos de lente cruzam o quadro quando há luz forte.

Medido na cena de exemplo (6 camadas, 12 s a 30 quadros por segundo, `node vetor_vivo/medir_movimento.mjs --familia _exemplo_v2 --item cena-paralaxe`):

| Camada | d | Deslocamento em x | Razão ao plano de ação |
|---|---|---|---|
| céu | 20 | 0,55 | 0,13× |
| nuvens | 12 | 0,85 | 0,19× |
| prédios longe | 6 | 1,42 | 0,32× |
| prédios do meio | 2,5 | 2,35 | 0,53× |
| prédios perto (ação) | 0 | 4,40 | 1,00× |
| folhagem na frente | −0,9 | 6,42 | 1,46× |

O deslocamento cai com a distância e a folhagem da frente passa mais rápido que a ação: é o que dá a sensação de profundidade. O maior passo por quadro é de 0,047 unidades (a folhagem), então não há tremor, e a variação da aceleração fica em zero nas camadas, porque a câmera é feita de senoides.

## 3b. Membro que dobra sem emenda (v3)

Braço e perna de duas peças rígidas mostravam a emenda de boneco: a ponta redonda de uma peça sobre a outra e as faixas de luz e sombra que paravam no meio do joelho. `kit/membro.js` faz o membro numa malha só: a linha central passa pela articulação num canto arredondado, a largura segue um perfil Hermite ao longo do comprimento todo, as faixas (sombra funda, meia-sombra, base, luz) correm junto da linha central e atravessam a dobra, e o contorno do lado de dentro é limitado pelo raio de curvatura (não dobra sobre si mesmo, mesmo num joelho de 120 graus). Vincos de pele, dobras de tecido e faixas de traje são lentes e tiras que **seguem a dobra**. Custo: a geometria é recalculada a cada quadro (cerca de 370 vértices por membro). Teste: `node vetor_vivo/folha.mjs --familia _kit_teste` (itens `membro-continuo` e `membro-dobrando`).

## 4. Como conferir um item novo

```bash
cd estudio
node vetor_vivo/folha.mjs --familia <familia> --c 512 --medir 1     # olhar os quadros t, um ao lado do outro
node vetor_vivo/medir_movimento.mjs --familia <familia> --item <id>  # razão das camadas, maior passo, solavanco
node vetor_vivo/indice.mjs                                           # movimento linear, picos juntos
```

## 4b. Cena em movimento: `rua-viva`

`cenas/rua_viva.js` junta cidade, carros e pessoas num plano de 16 s (câmera acompanha a dupla e empurra de 1,2x a 1,95x; 10 planos). Renderizada com `render_cena.mjs` em 1920x1080, 30 qps.

- **Profundidade com tabela única** (céu -3,0 até copa +2,0, folgas grandes, z que o zoom não escala; um carro por fatia de 0,05; uma camada por faixa da rua). Conferida por `--diag` em todos os 481 quadros (0 violações) e com teste negativo (inverter as faixas de propósito dá 65 violações em 65 instantes). `--profundidade` mostra o mapa.
- **Efeito de profundidade:** paralaxe mais forte (k = 0,5: a cidade de longe corre a 15% da calçada), névoa por plano (fachadas 42%, cidade do meio 52%, de longe 76%), faixa de névoa na base da cidade, faixa de longe com carros 12% menores, o assunto na frente do asfalto escuro, copa na frente.
- **Foco no assunto:** o cenário é próprio (`cenas/rua_cenario.js`), com fachadas de loja e sobrado em poucas formas (vitrine, porta, toldo, janelas alinhadas em tamanho de gente), sem placas, ares-condicionados nem lanternas; carros em cores calmas (o ônibus cinza-lilás), calçada mais escura que a v1.
- **Andar por cinemática inversa (v4):** o corpo em velocidade constante, o pé de apoio parado no chão. Medido na malha do sapato com `medir_andar.mjs` nos 5 corpos: escorregão 0,0000 m/s, pé mais baixo 0,00 mm (nunca no chão nem acima), laço fecha. **Antes** (ciclo por chaves + deslocamento forçado da v3): velocidade do corpo de -0,52 a +1,67 m/s por passo e aceleração de 101 m/s² (andar real: 1 a 3): era o 'travado'. Acelerações angulares da v4 (adulto): quadril 8000, joelho 17900 (pico de menos de 1 quadro no pouso, com a perna quase esticada), pé 7950, ombro 3600, cotovelo 3000 graus/s².
- **Profundidade de campo por camada:** calçada (assunto) nítida; carros 1,0 a 1,5 px, asfalto 1,8, fachadas 3, cidade do meio 4,5, de longe 5,5, nuvens 6, céu 7 e copa da frente 10 (sigma a 1080 de altura). Cada camada é renderizada sozinha, borrada e composta por cima das de trás, sem o vazamento de borrão do mapa de profundidade.

## 5. O que isto ainda NÃO prova

- A folha mostra quadros parados; a cena `rua-viva` foi renderizada em vídeo e conferida em todos os quadros pelo diagnóstico de ordem dos planos, por 8 quadros olhados e pela diferença entre quadros (ver 4b). A ordem entre planos é provada; a ordem entre PARTES de um mesmo carro ou pessoa não é (cada uma é uma fatia). Nenhum humano aprovou ainda.
- Desfoque de movimento e profundidade de campo ainda não existem no kit; a sensação de lente vem só dos reflexos e da bruma.
- A velocidade de leitura (quanto tempo cada plano fica na tela) é decisão de roteiro, não do ativo.
