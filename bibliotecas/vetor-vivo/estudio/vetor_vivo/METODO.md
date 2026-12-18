# O método: do assunto ao Short pronto

É o jeito de fazer o vídeo do exemplo do fígado com qualquer assunto. Cada fase termina com algo que a pessoa vê (um texto, um áudio, uma imagem, um vídeo) e espera o OK dela antes da próxima. Ajustes são pedidos curtos, em qualquer fase: "troca o cenário depois do gancho", "mais contraste nas pessoinhas", "a placa fica mais tempo".

## 1. A pergunta

- Uma pergunta que as pessoas **fazem de verdade**, com um **objeto que dá para mostrar** (um órgão, um planeta, um carro, uma célula, uma cidade) e uma resposta que a pessoa **repete depois** para alguém.
- Se a pessoa não trouxe tema, ofereça **três** perguntas concretas e visuais e deixe ela escolher. Exemplos do formato: "Você tem gordura no fígado e não sabia?", "Quanto tempo o seu coração aguenta sem parar?", "O que acontece com o seu corpo quando você fica sem dormir?".
- Olhe o catálogo (`npm run catalogo`) antes de prometer uma imagem: a pergunta boa é a que a biblioteca consegue mostrar.

## 2. Pesquisa com fonte e roteiro

- **Pesquisa** em `PESQUISA.md`: cada número e cada fato que a fala vai dizer, com a fonte (artigo, diretriz, instituição; título, ano e link) **lida no texto da fonte**, não em notícia. Anote também o que a fonte NÃO sustenta (fica de fora da fala).
- **Roteiro** em `roteiro.json` (formato em `projetos/LEIA_O_PLANO.md`), frase por frase:
  - **60 a 70 segundos** (de 160 a 200 palavras).
  - A **primeira palavra é "Você"**: o vídeo fala com quem assiste.
  - A **promessa sai em menos de 3 segundos** (a primeira frase é o gancho: a pergunta ou o fato que prende).
  - **Uma ideia por frase**, em fala de conversa, sem termo técnico sem explicação.
  - **Formato de degraus** quando o tema permite (níveis, fases, estágios): "No primeiro degrau... No segundo...". O espectador sabe onde está e quer ver o próximo.
  - Uma **virada** depois da parte difícil ("Só que...", "E o fígado sabe se recuperar") e o **fim em pergunta** que devolve o assunto para quem assiste ("Você já fez?"). Sem despedida.
  - Números por extenso na fala ("cinco por cento"); o número escrito vai para a placa na tela ("−5% DO PESO").
- `pausa` numa frase dá um respiro depois dela (por exemplo 0,5 s antes de uma revelação).

## 3. Teste do roteiro sem imagem

- `npm run video -- ouvir <nome>`: o roteiro lido pela voz-guia, sem imagem. Diz a duração e as palavras por minuto.
- Faça uma **leitura às cegas**: quem lê só o texto entende a ideia? Onde tropeça ("isso" sem antecedente, unidade que falta, duas palavras para a mesma coisa)? Corrija antes do plano: mudar a fala depois muda todos os tempos.

## 4. Plano de cenas

- Em `plano.json`: os **atos** (um cenário por ato: fundo, luz, humor, clima da trilha) e os **planos**. Cada plano tem a **fala** dele (um pedaço da frase: as falas dos planos, em ordem, são o roteiro inteiro), o **ato**, o que **aparece** (`mostra`), as **peças** da biblioteca (`pecas`), o **texto na tela** (`texto`) e o **som** (efeito).
- `npm run video -- tempos <nome>` mede a voz e gera `PLANO.md`: a tabela com o tempo de cada plano. É ela que a pessoa aprova.
- Regras do plano:
  - **Um foco por plano**, no terço de cima. Planos de 1 a 4 segundos; o plano curto demais (menos de 0,6 s) aparece como aviso.
  - **Um cenário por ato**: depois do gancho a tela troca de lugar (cor do fundo e da luz). O ato marca o bloco da história.
  - **Cada peça entra por cima** do que já está, no mesmo palco; o mergulho é a câmera chegando mais perto, não um pulo para outro lugar.
  - **Texto na tela só curto**: número herói ("3 EM 10"), rótulo ("DEGRAU 2"), palavra-chave ("CIRROSE").
  - Contagens e proporções com as peças de contar (pessoinhas, grade de células, escada de níveis, barra de fases, calendário).

## 5. A cena

- Em `cena.js`. O caminho curto é o **motor do vídeo** (`kit/video.js`, veja o molde em `projetos/_modelo/cena.js` e a referência em `projetos/LEIA_O_PLANO.md`): declare as peças, o cenário de cada ato e o que cada plano mostra; a câmera, as entradas e saídas, a troca de cenário, as placas e o laço saem prontos.
- Para algo que o motor não faz (uma peça que muda de estado no meio do plano, um contador, uma escada que monta), use `v.aCadaQuadro((t, info) => ...)` ou parta do **exemplo do fígado** (`projetos/figado/cena.js`), que é a referência de nível: a escada, o medidor de nível, as pessoas com o órgão na janela de raio X, os contadores.
- As peças vêm da biblioteca (`ativos/`), sempre só a peça (`soCamadas(peca, ['assunto'])`: o motor já faz) e com o cenário escolhido de propósito. Se faltar uma peça, crie em `ativos/` seguindo o `CONTRATO.md` (e confira com `node estudio/vetor_vivo/folha.mjs --familia <f>` e `node estudio/vetor_vivo/indice.mjs`).
- Tudo é função do tempo `t`: o mesmo `t` sempre dá o mesmo quadro.

## 6. Folha de quadros (antes de qualquer vídeo)

- `npm run video -- folha <nome>`: um quadro por plano, no instante em que a câmera está parada, com a legenda real por cima. Abra `saida/folha.jpg` e confira com a pessoa: o foco de cada plano é o que a fala diz? Nada cortado, nada embaixo da legenda, nenhum quadro vazio, contraste bom, um texto por vez.
- `npm run video -- diag <nome>`: confere em todos os instantes as margens da tela, a faixa da legenda e as peças fora do quadro. **Zero problemas** antes de renderizar.
- Olhe pelo menos quatro quadros em tamanho real (`saida/quadros/` ou `npm run video -- quadros <nome> --t ...`).

## 7. Rascunho

- `npm run video -- rascunho <nome>`: 540×960, 30 qps, com a voz-guia, a trilha e os efeitos. Para testar um trecho: `--de 20 --ate 35`.
- Confira: a câmera nunca para e nunca pula; as peças entram e saem com movimento; a legenda acompanha a voz; os cenários trocam na emenda dos atos; o fim encosta no começo (laço).

## 8. Final

- A voz final, com o sim da pessoa: a da **ElevenLabs** (mostre o custo com `npm run video -- final <nome>` e só gere com `--confirmo`), um **arquivo de voz dela** (`--voz arquivo.wav`, ou uma pasta com um arquivo por frase) ou a **voz-guia** (`--voz guia`).
- O final sai em 1080×1920 (30 qps; `--fps 60` deixa o movimento mais liso e leva o dobro do tempo), com a trilha e os efeitos feitos em código e a mixagem a −14 LUFS, na pasta `entrega/` (o MP4, o roteiro em texto, a pesquisa com as fontes e a folha).
- Antes de publicar: a descrição do post leva as fontes e as ressalvas de `PESQUISA.md`. Publicar é sempre com a pessoa.

## Som

- **Trilha** feita em código, por ato: o `clima` de cada ato (`misterio`, `tensao`, `grave`, `silencio`, `calmo`, `esperanca`, `energia`, `alegre`) escolhe os acordes, o baixo, as notas dedilhadas e a batida de coração. Ela abaixa sozinha quando a voz fala. Para usar uma música sua (com licença): `"trilha": { "arquivo": "minha_musica.mp3" }` no `plano.json`.
- **Efeitos** curtos e tonais, um por acontecimento, no `som` de cada plano: `pop`, `plim`, `sino`, `sino1` a `sino5` (as notas do acorde, para degraus), `gota`, `tique`, `tiques`, `baque`, `subida`, `descida`, `arpejo`, `bloop`, `ar`, `raio`, `ultrassom`, `balanca`, `mordida`. Poucos: o silêncio também conta.

## Quando algo não sai bem

| O que aparece | O que fazer |
|---|---|
| A peça some no fundo | troque a luz do ato (`luz`) por uma de cor oposta, ou clareie o fundo do ato |
| A peça fica embaixo da legenda | suba a peça (`v` menor) ou diminua o zoom do plano |
| A peça passa da margem | diminua a `largura` da peça ou o zoom, ou mova a câmera (`tela`) |
| O plano é curto demais | junte a fala dele com a do vizinho no `plano.json` |
| A voz da ElevenLabs ficou diferente da guia | os tempos se refazem sozinhos com `npm run video -- tempos <nome>`; confira a folha de novo |
| O render pesa no computador | `--leve`, feche o que não usa, renderize um trecho por vez com `--de` e `--ate` |
