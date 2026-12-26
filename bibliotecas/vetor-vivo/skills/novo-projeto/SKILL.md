---
name: novo-projeto
description: Cria, numa pasta da pessoa, um projeto Vetor Vivo (estúdio de Shorts e Reels explicativos em vetor 3D feito em código) a partir deste plugin, no Mac, no Windows ou no Linux. Copia o estúdio sem sobrescrever nada, prepara o computador (o Node é o único pré-requisito; o ffmpeg e o navegador ele usa os do sistema ou baixa para dentro do projeto, com um único sim) e mostra que funciona com o exemplo do fígado. Use quando a pessoa disser "começar", "criar meu projeto", "instalar o vetor-vivo", "quero fazer vídeos no estilo do fígado" ou abrir o Claude Code numa pasta vazia depois de instalar o plugin.
---

# Novo projeto Vetor Vivo

O plugin traz o estúdio inteiro: a biblioteca de peças, o motor do vídeo, as ferramentas e o exemplo do fígado. Esta skill copia o estúdio para uma pasta da pessoa e deixa o computador pronto. Os vídeos são feitos **dentro dessa pasta**, com a skill `novo-video`.

Fale simples: quem pede não é técnico. Diga o que vai fazer antes de cada passo e mostre o resultado (abra a imagem e o vídeo) em vez de descrever.

Os comandos `node ...` e `npm run ...` são iguais no Mac, no Windows e no Linux. Use o terminal que você já usa (no Windows, PowerShell ou Git Bash). No PowerShell, se o `npm` der "a execução de scripts está desabilitada neste sistema", troque `npm` por `npm.cmd`.

> **Raiz do plugin (Claude Code e Codex).** Os comandos abaixo precisam da pasta do plugin, que o Claude Code chama de CLAUDE_PLUGIN_ROOT. O Claude Code troca a variável pelo caminho antes de você ler este texto. O Codex e outros agentes não trocam: lá a variável sai vazia, e o comando falha com "Cannot find module" ou "No such file". Se os comandos abaixo ainda mostram a variável escrita com cifrão e chaves, em vez de um caminho de pasta, **pare antes de rodar qualquer um**: a raiz do plugin é a pasta duas acima da pasta desta skill, a que tem o arquivo `.claude-plugin/plugin.json`. Confirme que o arquivo existe lá e use esse caminho absoluto no lugar da variável em todos os comandos. Nunca rode um comando com a raiz vazia.

## Antes de começar: o plugin está instalado para todas as pastas?

1. **Claude Code:** rode `claude plugin list --json` e procure `vetor-vivo@vetor-vivo`.
   - Com `"scope": "user"` e `"enabled": true`: está para todas as pastas. Siga.
   - Só com `"scope": "project"` ou `"local"`: vale só naquela pasta. Diga isso numa frase e ofereça `claude plugin install vetor-vivo@vetor-vivo --scope user` (só com o sim da pessoa).
   - Não aparece: mostre os comandos de instalação do `README.md` e siga só se ela quiser.
2. **Codex:** rode `codex plugin list` e procure `vetor-vivo@vetor-vivo` com `installed, enabled`. Se não estiver, ofereça `codex plugin add vetor-vivo@vetor-vivo`.
3. Se o comando `claude` ou `codex` não existir, ignore aquele item.

## Passos

1. **Veja onde está:** liste a pasta atual (com as suas ferramentas de arquivo, ou `ls -A` no Mac e no Linux, `dir -Force` no PowerShell).
   - Se a pasta já tem `estudio/vetor_vivo/` e um `package.json` com `"name": "vetor-vivo"`, ela **já é um projeto**: não copie nada. Se o plugin é mais novo que o projeto (compare o `version` dos dois `package.json`), use a skill `atualizar-projeto`; se não, siga para a skill `novo-video`.
   - Se a pasta tem outras coisas e não está claro que é ali, **pergunte antes** e sugira uma pasta nova (por exemplo `videos-vetor-vivo`). O script nunca sobrescreve: se houver conflito, ele para sem copiar.
2. **Node:** rode `node --version`; precisa do 18 ou mais novo. É a **única peça que o projeto não instala sozinho**.
   - Se não existir ou for antigo, diga isso em palavras simples, mostre o comando e **espere o sim**: Windows `winget install --id OpenJS.NodeJS.LTS -e --accept-package-agreements --accept-source-agreements` (pode abrir um pedido de permissão do Windows que só a pessoa aceita: avise antes); Mac `brew install node` ou o instalador de nodejs.org; Linux, o gerenciador de pacotes ou nodejs.org.
   - Depois de instalar, a pessoa fecha e abre o Claude Code (um terminal aberto antes não enxerga o programa novo) e pede de novo.
3. **Copie o estúdio** para a pasta:
   ```bash
   node "${CLAUDE_PLUGIN_ROOT}/estudio/novo_projeto.mjs" "<pasta>"
   ```
   Sem a pasta, ele usa a atual. Escreva o caminho **sem barra no final** e depois entre na pasta (`cd`): os passos seguintes rodam dentro dela. Com `--simular`, só mostra o que copiaria.
4. **Prepare o computador, na pasta do projeto.** Primeiro só confira:
   ```bash
   node estudio/preparar.mjs --simular
   ```
   Ele olha o Node, os pacotes do estúdio (three.js e Playwright), o ffmpeg e o navegador. **O que a pessoa já tem é usado**: ffmpeg do sistema, Chrome, Chromium ou Edge (o Windows já vem com o Edge). Conte em palavras simples o que está pronto (✔) e o que falta, com os tamanhos, e peça **um único sim** para baixar tudo (vai para dentro da pasta do projeto, sem senha de administrador). Com o sim:
   ```bash
   node estudio/preparar.mjs --sim
   ```
   Pode levar alguns minutos (até uns 400 MB se faltar tudo): rode em segundo plano ou com o tempo limite máximo e espere terminar. Se for interrompido, é seguro rodar de novo. No fim ele roda o `doctor` (placa de vídeo, WebGL2 e a estimativa do tempo de render): explique cada `[FALTA]` e `[AVISO]` em palavras simples; só `[FALTA]` impede de renderizar. Se um download falhar, o `preparar` mostra o comando manual de cada item.
5. **Mostre que funciona com o exemplo do fígado:**
   ```bash
   npm run video -- folha figado
   ```
   Grava a voz-guia grátis do computador, mede os tempos e tira um quadro por plano: `estudio/vetor_vivo/projetos/figado/saida/folha.jpg` (36 quadros, uns 10 a 30 segundos). Abra a imagem para a pessoa ver (`open` no Mac, `start ""` no Windows, `xdg-open` no Linux) e olhe você também: nenhum quadro vazio ou cortado. Depois, um trecho em vídeo:
   ```bash
   npm run video -- rascunho figado --ate 12
   ```
   São os primeiros 12 segundos com voz-guia, legenda, trilha e efeitos: `estudio/vetor_vivo/projetos/figado/saida/rascunho.mp4`. Abra o vídeo. Se o computador estiver pesado, acrescente `--leve`. Sem voz em português no sistema, o rascunho sai sem fala (o `doctor` e o comando avisam).
6. **Próximo passo:** a pessoa abre o Claude Code (ou o Codex) **dentro da pasta do projeto** e pede o vídeo dela, ou digita `/vetor-vivo:novo-video`. Para ver as peças da biblioteca: `/vetor-vivo:catalogo`.

## Regras

- Nunca copie para dentro da pasta do próprio plugin nem sobrescreva arquivos.
- Nunca instale nada fora da pasta do projeto sem o sim da pessoa. O `preparar` só baixa para dentro do projeto; Node, `brew` e `winget` só com o sim dela.
- Não gaste crédito de voz nem de nenhum serviço pago, e não publique nada, sem o sim da pessoa.
- A voz final da ElevenLabs usa a chave **da própria pessoa**, no arquivo `.env` do projeto (copiado de `.env.example`). Nunca peça a chave no chat: ela mesma cola no arquivo.
- Se algo falhar, mostre a saída do `preparar` e do `doctor`, explique em palavras simples e proponha o próximo passo.
