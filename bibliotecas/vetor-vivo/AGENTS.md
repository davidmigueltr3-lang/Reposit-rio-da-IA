# vetor-vivo (instruções para agentes)

Para qualquer agente (Claude, Codex ou outro). Este projeto faz **Shorts e Reels explicativos em vetor 3D** (Three.js), da pergunta ao MP4 vertical, com as peças da biblioteca Vetor Vivo. Quem pede é leigo: fale português simples, mostre em vez de descrever (abra a folha, o quadro, o vídeo) e peça o OK em cada fase.

**Antes de qualquer pedido de vídeo, leia, nesta ordem:**

1. `estudio/vetor_vivo/METODO.md`: as fases, as regras do estilo e o que conferir.
2. `estudio/vetor_vivo/projetos/LEIA_O_PLANO.md`: o formato do roteiro, do plano e da cena.
3. `estudio/vetor_vivo/GUIA_DE_USO.md` (ou `npm run catalogo -- itens <familia>`): que peça usar em cada momento.

## Fluxo, sempre nesta ordem (cada fase espera o OK da pessoa)

1. **A pergunta.** Se a pessoa não trouxe, ofereça três perguntas que as pessoas fazem, concretas e visuais.
2. **Pesquisa com fonte e roteiro** (`PESQUISA.md` e `roteiro.json`): 60 a 70 s, primeira palavra "Você", promessa em menos de 3 s, uma ideia por frase, degraus quando couber.
3. **Teste do roteiro sem imagem:** `npm run video -- ouvir <nome>` e uma leitura às cegas.
4. **Plano de cenas** (`plano.json` e a tabela `PLANO.md` de `npm run video -- tempos <nome>`): um cenário por ato.
5. **A cena** (`cena.js`) com as peças da biblioteca, partindo do molde (`kit/video.js`) ou do exemplo do fígado.
6. **Folha de quadros** (`npm run video -- folha <nome>`) e `npm run video -- diag <nome>` com zero problemas, ANTES de qualquer vídeo.
7. **Rascunho** com a voz-guia (`npm run video -- rascunho <nome>`).
8. **Final** (`npm run video -- final <nome>`): voz final, trilha, efeitos, mixagem e o MP4 em `entrega/`.

## Regras que valem em todo vídeo

- O que é dito tem de estar sendo visto. Um texto por vez: enquanto uma placa está na tela, a legenda some.
- A câmera nunca para. Um cenário por ato. Nada de tela parada, preta ou vazia.
- O terço de baixo é da legenda (74% da altura) e da interface do aplicativo (abaixo de 82%); a faixa da direita (acima de 86% da largura) é dos botões. Nada importante ali.
- Contraste: peça e fundo se separam (use o halo de luz atrás quando a peça some no fundo).
- Só peças da biblioteca e do kit. Sem imagem baixada, sem logotipo, sem personagem de terceiros, sem pessoa real.
- Todo número dito tem fonte em `PESQUISA.md`. Tema de saúde informa, não diagnostica.
- Som baixo e tonal: a trilha fica bem abaixo da voz, um efeito por acontecimento.
- O vídeo fecha em laço: sem frase de despedida, sem fade para preto.

## O que precisa do sim da pessoa

- Gastar crédito (voz da ElevenLabs): mostre o custo (`npm run video -- final <nome>`) e só rode com `--confirmo` depois do sim. A chave fica no `.env`, que a pessoa mesma preenche; nunca peça a chave no chat.
- Instalar qualquer coisa: o `npm run preparar` mostra o que falta e baixa para dentro do projeto com um único sim.
- Renderizar o vídeo final inteiro (leva minutos) e publicar (publicar é sempre com a pessoa).

## Comandos

`npm run video -- ajuda` lista todos. Os principais: `novo`, `voz`, `tempos`, `ouvir`, `folha`, `quadros`, `diag`, `rascunho`, `final`; e `npm run catalogo`. No PowerShell do Windows, se o `npm` reclamar de "execução de scripts desabilitada", use `npm.cmd`.
