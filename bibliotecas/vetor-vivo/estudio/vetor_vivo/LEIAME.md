# Vetor Vivo: a biblioteca

O visual **vetor vivo**: cores chapadas e saturadas, sem contorno, degradê suave dentro da forma, sombra que puxa para o roxo e luz para o quente, fundo escuro. Tudo **em código** com Three.js: recortes planos em 3D com camadas de profundidade, que giram, andam e fazem paralaxe de verdade. Nada de imagem e nada pintado à mão. Todo desenho é original: técnica de explicador, nunca personagem, marca ou cena de terceiros.

## Famílias

| Família | O que tem |
|---|---|
| `personagens` | Elenco fixo (Nico, Bia, Tico, Vô Zé, Dra. Lia, Seu Bruno) com expressões, andar e poses, e as pessoas gordas de lado e de frente com o raio X da barriga |
| `pessoas` | Figurantes para qualquer história: corpos, idades, peles, cabelos, roupas, poses, ocupações, multidão |
| `corpo` | O corpo por dentro: silhueta, esqueleto, camadas, coração, pulmões, cérebro, digestivo, fígado em estados, células, rins, olho, mão, dente, e as peças de contar (pessoinhas, escada de níveis, grade de células, barra de fases, calendário, balança, ultrassom) |
| `bacterias` | O mundo microscópico: bactérias de todas as formas, vírus, glóbulo branco, célula humana, divisão, microscópio |
| `cidades` | Prédios, skylines de dia e de noite, rua, parque, ponte, casa em corte, metrô, bairro |
| `carros` | Veículos de lado com rodas girando, moto, bicicleta, carro em corte, trânsito |
| `espaco` | Estrelas em paralaxe, planetas, Sol, Lua em fases, cometa, foguete, nave, estação, astronauta, galáxia, buraco negro, órbitas |
| `ambientes` | O cenário escolhido de propósito: palco de luz, bokeh, halo de foco, céu, chão e partículas |

O que cada família tem de verdade (itens, variantes, quadros): `INDICE.md`. Quando usar cada peça, com o que combina e o que evitar: `GUIA_DE_USO.md` (para gente) e `guia/catalogo_ia.json` (para a IA). Para ver: `npm run catalogo`.

## Como está organizado

```
vetor_vivo/
├── kit/               cor (tokens e humores), forma, detalhe (as receitas), anim, paralaxe, membro, camadas,
│                      texto (placas) e video.js (o motor do vídeo vertical)
├── ativos/<familia>.js   uma família por arquivo, mais os arquivos de apoio <familia>_*.js; _exemplo_v2.js é o padrão a alcançar
├── cenas/             demonstrações da biblioteca (vitrine, ambientes, rua viva, giro das pessoas...)
├── projetos/          os vídeos (cada um com roteiro.json, plano.json, cena.js, PESQUISA.md); _modelo/ e figado/ vêm junto
├── ferramentas/       os comandos de npm run video e npm run catalogo (voz, tempos, folha, rascunho, final, som)
├── cena.html, render_cena.mjs, pagina.mjs   a página que desenha uma cena e o renderizador (quadros e MP4)
├── folha.*, catalogo.*, indice.mjs, encaixe.mjs, medir_*.mjs   folhas de contato, catálogo, conferências
├── guia/              usos.json (escrito à mão), encaixe.json (medido), catalogo_ia.json e gerar.mjs (gera o GUIA_DE_USO.md)
└── fontes/Outfit.ttf  a fonte da legenda
```

Cada peça é `criar(opcoes) -> { raiz, animar(t) }`, e `animar` é função pura de `t`: o mesmo instante sempre dá o mesmo quadro.

## Humor (a paleta do vídeo)

Quatro humores trocam a **paleta** de todas as peças (não é filtro por cima): `fofinho` (a paleta original), `neutro`, `serio` e `tenso`, em `kit/humor.js`. Pele e cabelo natural não mudam. Num vídeo, o humor vai por ato (`"humor"` no ato do `plano.json`); o render reabre a página em cada trecho.

## Camadas

Cada peça separa o que é ela do cenário que veio com ela na folha (palco, bokeh, céu, chão). Numa cena, `soCamadas(peca, ['assunto'])` leva só a peça (o motor do vídeo já faz isso); `comoCamada(soCamadas(peca, ['assunto']), 'contexto')` usa uma peça inteira como cenário de outra. Regras em `CONTRATO.md` (regra 8 de código).

## Rodar (da pasta estudio/)

```bash
node vetor_vivo/folha.mjs --familia corpo                 # folha de contato de uma família (saida/folha_corpo.png)
node vetor_vivo/folha.mjs --familia corpo --humor tenso    # num humor
node vetor_vivo/render_cena.mjs --cena vitrine --q "familia=corpo&item=coracao" --t 2 --w 720 --h 720   # uma peça sozinha
node vetor_vivo/render_cena.mjs --cena ambientes-demo --q "combo=claro" --t 2 --w 540 --h 960            # a mesma pessoa em quatro ambientes
node vetor_vivo/render_cena.mjs --projeto figado --t 4,20 --w 1080 --h 1920                             # quadros de um projeto
node vetor_vivo/indice.mjs                                # confere o CONTRATO.md por máquina e gera o INDICE.md
node vetor_vivo/medir_movimento.mjs --familia corpo --todos 1   # acusa salto visível (teleporte, pop) em cada item
node vetor_vivo/guia/gerar.mjs                            # refaz o GUIA_DE_USO.md e o guia/catalogo_ia.json
```

Para fazer um vídeo, use os comandos da raiz do projeto (`npm run video -- ...`): veja `METODO.md` e `projetos/LEIA_O_PLANO.md`.

## Regras que não mudam

1. Cor só pelos tokens (`COR.x`, `PELE.x`, `CABELO.x`, `naPaleta('#hex')`); sombra nunca é preto, luz puxa para o quente.
2. Sem contorno, sem texto e sem logotipo dentro do desenho.
3. Escala real: pessoas, carros, cidades e corpo inteiro, 1 unidade = 1 m; em pé, origem nos pés, olhando para +x.
4. Aleatório só por semente.
5. Um item só vale se se reconhece de relance; conferir é abrir a imagem e olhar.

Como criar uma peça nova e o nível de acabamento exigido: `CONTRATO.md`. Como o movimento é pensado (camadas, pivôs, suavidade, paralaxe): `GUIA_DE_ANIMACAO.md`.
