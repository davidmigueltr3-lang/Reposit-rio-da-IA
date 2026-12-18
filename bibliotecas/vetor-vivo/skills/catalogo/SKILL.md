---
name: catalogo
description: Abre o catálogo visual das peças da biblioteca Vetor Vivo (personagens, pessoas, corpo humano, bactérias, cidades, carros, espaço e ambientes, cada peça animada, com as variantes e o código para copiar) para a pessoa escolher o que entra no vídeo; também lista as peças e as opções no terminal e tira a folha de contato de uma família. Use quando a pessoa disser "catálogo", "quais peças tem", "me mostra os personagens", "tem coração?", "quero ver as opções de fígado", "o que dá para usar no vídeo" ou digitar /vetor-vivo:catalogo.
---

# Catálogo das peças

Ajude a pessoa a **ver** as peças e escolher. Fale simples e mostre (o navegador, a imagem) em vez de descrever.

1. **Confira se está num projeto:** precisa existir `estudio/vetor_vivo/catalogo.html` e um `package.json` com `"name": "vetor-vivo"`. Se não, use a skill `novo-projeto` antes. Se faltarem os pacotes (o comando avisa), rode `npm run preparar` com o sim da pessoa.
2. **O catálogo visual** (o melhor jeito de escolher): rode em segundo plano, porque ele fica aberto até alguém fechar:
   ```bash
   npm run catalogo
   ```
   Ele abre o navegador em `http://127.0.0.1:8777/vetor_vivo/catalogo.html` (se a porta estiver ocupada, usa a seguinte e mostra o endereço). Diga à pessoa como usar: as famílias na lateral, a busca no alto, clicar numa peça mostra ela animada, as variantes embaixo e os humores (a paleta) no alto. Para abrir já numa família: `npm run catalogo -- --familia corpo`. Quando ela terminar, pare o processo.
3. **Sem navegador, no terminal** (útil para você também, antes de escrever o plano):
   ```bash
   npm run catalogo -- itens            # todas as famílias e peças, uma linha cada
   npm run catalogo -- itens corpo      # as peças de uma família, com as opções de cada variante, quando usar e o que evitar
   ```
4. **Uma imagem com todas as peças de uma família** (para mandar ou guardar):
   ```bash
   npm run catalogo -- folha corpo
   ```
   Grava `estudio/vetor_vivo/saida/folha_corpo.png`. Abra a imagem para a pessoa (`open` no Mac, `start ""` no Windows, `xdg-open` no Linux).
5. **Anote a escolha** do jeito que o vídeo usa: `familia/item` e as opções da variante (por exemplo `corpo/figado-estados` com `{ "estado": "gordura" }`). Isso vai para a coluna "peças" do `plano.json` e para o `v.peca(...)` da `cena.js` (veja a skill `novo-video`).

Quando usar cada peça, com o que ela combina e o que evitar: `estudio/vetor_vivo/GUIA_DE_USO.md`. A lista completa com o número de variantes: `estudio/vetor_vivo/INDICE.md`.
