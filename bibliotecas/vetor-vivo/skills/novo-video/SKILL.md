---
name: novo-video
description: Guia um vídeo novo no estilo Vetor Vivo (Short ou Reels vertical explicativo em vetor 3D, como o exemplo "Você tem gordura no fígado e não sabia?"), da pergunta ao MP4, em oito fases com o OK da pessoa em cada uma - a pergunta, a pesquisa com fonte e o roteiro, o teste do roteiro sem imagem, o plano de cenas, a cena em código com as peças da biblioteca, a folha de quadros, o rascunho com a voz-guia e o vídeo final com voz, trilha, efeitos e mixagem. Use quando a pessoa pedir um vídeo, um Short ou um Reels explicativo ("faz um vídeo sobre o coração", "quero um vídeo de como a gordura entra na célula", "explica o trânsito em 60 segundos"), disser "novo vídeo", pedir um ajuste num vídeo do projeto ("troca o cenário depois do gancho", "mais contraste nas pessoinhas") ou digitar /vetor-vivo:novo-video. Se a pasta ainda não é um projeto, começa pela skill novo-projeto.
---

# Novo vídeo Vetor Vivo

Quem pede não é técnico: fale português simples, frases curtas, e **mostre** (abra a imagem, o áudio, o vídeo) em vez de descrever. Cada fase termina com algo que a pessoa vê e **espera o OK dela** antes da próxima. Ajustes são pedidos curtos ("troca o cenário depois do gancho", "mais contraste nas pessoinhas", "a placa fica mais tempo"): faça o ajuste, refaça só o que mudou e mostre de novo.

No PowerShell do Windows, se o `npm` der "a execução de scripts está desabilitada", use `npm.cmd`. Para abrir um arquivo para a pessoa: `open` no Mac, `start ""` no Windows, `xdg-open` no Linux. Olhe você também as imagens que gerar (leia o arquivo).

## Antes

1. **Confira se está num projeto:** precisa existir `estudio/vetor_vivo/ferramentas/video.mjs` e um `package.json` com `"name": "vetor-vivo"`. Se não, use a skill `novo-projeto` e volte.
2. **Leia, nesta ordem:** `estudio/vetor_vivo/METODO.md` (as fases e as regras do estilo), `estudio/vetor_vivo/projetos/LEIA_O_PLANO.md` (os formatos e o motor da cena) e, na hora de escolher peças, `estudio/vetor_vivo/GUIA_DE_USO.md` ou `npm run catalogo -- itens <familia>`.
3. Se for o primeiro vídeo da pessoa, abra a folha do exemplo (`npm run video -- folha figado`, depois `estudio/vetor_vivo/projetos/figado/saida/folha.jpg`) para ela ver o nível que vamos buscar.

## As oito fases

### 1. A pergunta
- Se a pessoa não trouxe um tema, ofereça **três perguntas** que as pessoas fazem de verdade, **concretas e visuais**, que a biblioteca consegue mostrar (olhe o `INDICE.md`). Bom: "Você tem gordura no fígado e não sabia?", "Quantas vezes o seu coração bate num dia?", "O que acontece no seu corpo quando você passa uma noite sem dormir?". Ruim: tema abstrato sem objeto ("a importância da saúde").
- Com a escolha, crie o projeto: `npm run video -- novo <nome_curto>` (minúsculas e `_`; `--de figado` parte do exemplo completo).
- **OK da pessoa** na pergunta.

### 2. Pesquisa com fonte e roteiro
- Pesquise os fatos e anote cada um com a fonte em `PESQUISA.md` (título, autor ou instituição, ano, link), **lida no texto da fonte**. Anote o que a fonte não sustenta (fica de fora). Tema de saúde: só fonte de diretriz, artigo ou instituição de saúde, e a descrição do post diz que não é diagnóstico.
- Escreva o roteiro em `roteiro.json`, frase por frase: **60 a 70 segundos** (160 a 200 palavras), a **primeira palavra é "Você"**, a **promessa sai em menos de 3 segundos** (a primeira frase é o gancho), **uma ideia por frase**, fala de conversa, **formato de degraus** quando couber ("No primeiro degrau... no segundo..."), uma virada depois da parte difícil e o fim em pergunta para quem assiste (sem despedida). Números por extenso na fala; o número escrito vai para a placa.
- Mostre o roteiro como texto corrido (uma frase por linha) e as fontes. **OK da pessoa.**

### 3. Teste do roteiro, sem imagem
- `npm run video -- ouvir <nome>`: grava a voz-guia grátis, frase por frase, e junta em `saida/roteiro_lido.m4a`; diz a duração e as palavras por minuto. Abra o áudio para a pessoa.
- Faça uma **leitura às cegas** (se puder, peça a um subagente que leia só o texto e diga o que entendeu): onde tropeça? "isso" sem antecedente, unidade que falta, duas palavras para a mesma coisa, termo sem explicação. Proponha os ajustes. **OK da pessoa** (mudar a fala depois muda todos os tempos).

### 4. Plano de cenas
- Escreva `plano.json`: os **atos** (um cenário por ato: fundo, luz, humor, clima da trilha) e os **planos** (a fala de cada um, o ato, o que aparece, as peças da biblioteca, o texto na tela e o efeito de som). As falas dos planos, em ordem, são exatamente o roteiro.
- Escolha as peças pelo uso (`GUIA_DE_USO.md`, `npm run catalogo -- itens <familia>`; para ver: `npm run catalogo`). Um foco por plano, no terço de cima; depois do gancho a tela troca de cenário; peças de contar para números (pessoinhas, grade de células, escada de níveis, barra de fases).
- Rode `npm run video -- tempos <nome>` e mostre a tabela `PLANO.md` (tempo, fala, o que aparece, peças, cenário). **OK da pessoa.**

### 5. A cena em código
- Escreva `cena.js` com o **motor do vídeo** (`kit/video.js`): as peças (`v.peca`), o cenário de cada ato (`v.cenario`) e o que cada plano mostra (`v.plano`), como no molde `projetos/_modelo/cena.js`. Partindo do exemplo do fígado: o que ele faz à mão (a escada, o medidor de nível, a pessoa com o órgão na janela de raio X, os contadores) está em `projetos/figado/cena.js`; copie a ideia com `v.aCadaQuadro` ou escreva a cena à mão como ele.
- Só peças da biblioteca e do kit. Se faltar uma peça, diga à pessoa e proponha a mais próxima, ou crie uma em `ativos/` seguindo o `CONTRATO.md`.
- Confira: `npm run video -- diag <nome>` tem de dar **0 problemas** (margens, faixa da legenda, peças fora do quadro). Corrija antes de mostrar.

### 6. Folha de quadros (antes do vídeo)
- `npm run video -- folha <nome>`: um quadro por plano, com a legenda real, em `saida/folha.jpg` (e os quadros soltos em `saida/quadros/`). Olhe a folha inteira e pelo menos quatro quadros em tamanho real: o foco de cada plano é o que a fala diz? Nada cortado, nada embaixo da legenda, nenhum quadro vazio, contraste bom, um texto por vez. Corrija o que achar.
- Abra a folha para a pessoa. **OK da pessoa** antes de qualquer vídeo.

### 7. Rascunho com a voz-guia
- `npm run video -- rascunho <nome>` (540×960, com a voz-guia, a trilha e os efeitos feitos em código): `saida/rascunho.mp4`. Para um trecho: `--de 20 --ate 35`. Com o computador pesado: `--leve`.
- Abra o vídeo para a pessoa. Confira você: a câmera nunca para nem pula, as peças entram e saem com movimento, a legenda acompanha a voz, o cenário troca na emenda dos atos, o fim encosta no começo. **OK da pessoa.**

### 8. Voz final, som e entrega
- Rode `npm run video -- final <nome>` **sem** `--confirmo`: sem voz final, ele mostra os três caminhos e o custo, sem gastar nada.
  1. **ElevenLabs** com a chave da própria pessoa: ela copia `.env.example` para `.env` e cola `ELEVENLABS_API_KEY` e `ELEVENLABS_VOZ_ID` (nunca no chat). Mostre o custo (caracteres = créditos) e **só com o sim dela** rode `npm run video -- final <nome> --confirmo` (uma tomada por frase).
  2. **Um arquivo de voz dela** (gravado ou de outro programa, como o Voicebox): `npm run video -- final <nome> --voz caminho/da/voz.wav` (o roteiro inteiro, na ordem, com uma pausa curta entre as frases) ou `--voz pasta/` (um arquivo por frase: `f01.wav`, `f02.wav`...).
  3. **A voz-guia** mesmo: `npm run video -- final <nome> --voz guia`.
- Os tempos se refazem com a voz nova; confira a folha de novo se a voz mudou muito de ritmo. O final sai em 1080×1920, 30 qps (`--fps 60` deixa o movimento mais liso e leva o dobro do tempo: ofereça se o `doctor` estimar pouco tempo), com trilha e efeitos e a mixagem a −14 LUFS, na pasta `estudio/vetor_vivo/projetos/<nome>/entrega/` (o MP4, o roteiro em texto, a pesquisa com as fontes e a folha).
- Entregue: abra o vídeo, diga onde está a pasta e sugira a descrição do post com as fontes de `PESQUISA.md`. **Publicar é sempre com a pessoa.**

## Regras

- Não gaste crédito de voz nem de nenhum serviço pago sem o sim da pessoa, e mostre o custo antes. Não publique nada.
- Não pule fases: a folha vem antes do vídeo, o rascunho antes do final.
- Só peças da biblioteca e do kit: sem imagem baixada, sem logotipo, sem personagem de terceiros, sem pessoa real.
- Todo número dito tem fonte. Vídeo de saúde informa, não diagnostica.
