# vetor-vivo

Biblioteca de animação **Vetor Vivo** para criar, conversando com o Claude, **Shorts e Reels explicativos em vetor 3D**: cores chapadas e vivas, peças com volume, câmera que nunca para, um cenário por ato, personagens de elenco, o corpo humano por dentro, cidades, carros, espaço e o mundo microscópico. Tudo feito em código (Three.js): você escolhe a pergunta, o Claude pesquisa, escreve o roteiro, monta as cenas com as peças da biblioteca e entrega o MP4 vertical com voz, legenda, trilha e efeitos.

Vem com um exemplo completo: **"Você tem gordura no fígado e não sabia?"** (36 planos, uma escada de cinco degraus, 9 cenários).

## Comece

**1. Instale o plugin** (uma vez). O jeito mais fácil: no **aplicativo do Claude**, abra a aba **Code** e cole esta frase:

```
instala o plugin do GitHub paullabs/vetor-vivo
```

Ou no terminal, com o **Claude Code**:

```bash
claude plugin marketplace add paullabs/vetor-vivo
claude plugin install vetor-vivo@vetor-vivo --scope user
```

Ou dentro do Claude Code: `/plugin marketplace add paullabs/vetor-vivo` e depois `/plugin install vetor-vivo@vetor-vivo`.

No **Codex**:

```bash
codex plugin marketplace add paullabs/vetor-vivo
codex plugin add vetor-vivo@vetor-vivo
```

**2. Crie o seu projeto.** Abra o Claude Code (ou o Codex) numa **pasta nova** e peça:

```
/vetor-vivo:novo-projeto
```

Ele copia o estúdio para a pasta, prepara o computador (o único programa que você precisa ter é o Node) e mostra o exemplo do fígado funcionando.

**3. Faça o seu vídeo:**

```
/vetor-vivo:novo-video
```

O Claude guia você em fases, cada uma com o seu OK: a pergunta, a pesquisa e o roteiro, o teste do roteiro, o plano de cenas, a cena, a folha de quadros, o rascunho e o vídeo final.

Outros comandos: `/vetor-vivo:catalogo` (o catálogo visual das peças) e `/vetor-vivo:atualizar-projeto` (leva a versão nova do plugin para um projeto que você já criou).

Funciona no Mac, no Windows e no Linux. Requisitos, comandos e detalhes: [LEIAME.md](LEIAME.md).

## Licença

MIT ([LICENSE](LICENSE)). As peças de terceiros seguem as licenças delas ([LICENCAS_TERCEIROS.md](LICENCAS_TERCEIROS.md)).
