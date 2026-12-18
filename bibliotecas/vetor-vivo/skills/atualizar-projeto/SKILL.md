---
name: atualizar-projeto
description: Leva a versão nova do vetor-vivo (a do plugin) para um projeto que a pessoa já criou, sem tocar no .env e nos vídeos dela, e guardando cópia de tudo o que substitui. Use quando a pessoa disser "atualizar o projeto", "pegar a versão nova do estúdio", "atualizei o plugin e o meu projeto não tem a novidade", ou depois de rodar `claude plugin update vetor-vivo@vetor-vivo`.
---

# Atualizar um projeto Vetor Vivo

O plugin instala uma **cópia** do estúdio na pasta da pessoa. Quando o plugin atualiza, os projetos que já existem continuam com a versão antiga até alguém rodar isto. Aqui você leva a biblioteca e as ferramentas novas sem estragar o que é dela.

> **Raiz do plugin (Claude Code e Codex).** Os comandos abaixo precisam da pasta do plugin, que o Claude Code chama de CLAUDE_PLUGIN_ROOT. O Claude Code troca a variável pelo caminho antes de você ler este texto. O Codex e outros agentes não trocam: lá a variável sai vazia, e o comando falha com "Cannot find module" ou "No such file". Se os comandos abaixo ainda mostram a variável escrita com cifrão e chaves, em vez de um caminho de pasta, **pare antes de rodar qualquer um**: a raiz do plugin é a pasta duas acima da pasta desta skill, a que tem o arquivo `.claude-plugin/plugin.json`. Confirme que o arquivo existe lá e use esse caminho absoluto no lugar da variável em todos os comandos. Nunca rode um comando com a raiz vazia.

## Passos

1. **Confirme que está num projeto.** Liste a pasta atual: tem de haver `estudio/vetor_vivo/` e um `package.json` com `"name": "vetor-vivo"`. Se não houver, esta não é a skill (use `novo-projeto`, numa pasta vazia).
2. **Compare as versões.**
   ```bash
   node -p "JSON.parse(require('fs').readFileSync('package.json','utf8')).version"
   node -p "JSON.parse(require('fs').readFileSync('${CLAUDE_PLUGIN_ROOT}/package.json','utf8')).version"
   ```
   A primeira é a do projeto, a segunda a do plugin. Se a do projeto for maior, o plugin está velho: diga para rodar `claude plugin update vetor-vivo@vetor-vivo` e reiniciar o Claude Code. Se forem iguais, não há o que atualizar.
3. **Simule e conte o plano em palavras simples:**
   ```bash
   node "${CLAUDE_PLUGIN_ROOT}/estudio/atualizar_projeto.mjs" --simular
   ```
   Diga quantos arquivos são novos e quantos mudam, e o que o `CHANGELOG.md` do plugin conta de novo entre as duas versões. O que é da pessoa nunca é tocado: o `.env`, o `.gitignore`, o `estudio.config.json` e **todo vídeo que já está em `estudio/vetor_vivo/projetos/`** (os dela e também os exemplos, que ela pode ter mexido).
4. **Peça o OK e rode:**
   ```bash
   node "${CLAUDE_PLUGIN_ROOT}/estudio/atualizar_projeto.mjs"
   ```
   O script guarda a cópia de tudo o que substitui em `.atualizacao/<de>-para-<para>/arquivos-antigos/`.
5. **Confira:** `node estudio/preparar.mjs --simular`. Se as dependências mudaram ou falta algo, peça o sim e rode `node estudio/preparar.mjs --sim`. Depois `npm run doctor`. Se a pessoa já tem vídeos, tire a folha de um deles para ver que a versão nova lê o projeto antigo: `npm run video -- folha <nome>`.
6. **Termine dizendo** o que ficou novo (uma ou duas frases do CHANGELOG), que a cópia de segurança está em `.atualizacao/`, e que o Claude Code deve ser fechado e aberto de novo na pasta.

## Regras

- Nunca apague nada, nem a pasta `.atualizacao/`.
- Se o script disser "Seus arquivos e projetos que eu NÃO toco" (a versão nova é diferente da dela), diga que a versão nova está em `.atualizacao/<de>-para-<para>/modelos-novos/` e ofereça comparar, sem sobrescrever o dela.
- Um exemplo novo que o plugin trouxe (uma pasta nova em `projetos/`) entra sozinho; avise a pessoa.
- Não rode `--forcar` sem a pessoa pedir.
