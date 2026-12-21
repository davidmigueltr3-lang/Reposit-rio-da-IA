# Playbook de qualidade — curtas 3D narrativos

## Direção

A referência interna é `projetos/passarinho-eletricidade`: um personagem grande o bastante para ler no celular, uma ação visível ligada à fala e legendas que acompanham a palavra ativa. Não é para copiar a estética quadro a quadro; é o padrão mínimo de clareza, gesto e presença de personagem.

Pesquisei orientações públicas das próprias plataformas, não “fórmulas de viralização”: o TikTok recomenda que a abertura estabeleça o tema e prenda a atenção nos primeiros 3–6 segundos, com gancho coerente com a história, texto/legendas e som pensado junto da imagem; a própria página ressalta que são observações, não regras universais ([TikTok Creative Strategies](https://ads.tiktok.com/business/creativecenter/quicktok/online/creative-tips-for-home-and-lifestyle/pc/en)). O YouTube recomenda que a abertura entregue a promessa, que a narrativa sustente o interesse e que o resultado seja avaliado pelos sinais de audiência e satisfação — não por uma alegação de que determinado corte “viraliza” ([YouTube Help — desempenho e recomendações](https://support.google.com/youtube/answer/16559650?hl=en), [dicas de edição de Shorts](https://support.google.com/youtube/answer/13380879)).

A decisão editorial aqui é **curiosidade com compreensão, não estímulo sem pausa**: cortes, aproximações e efeitos só entram quando tornam uma ação ou explicação mais fácil de acompanhar. A métrica que faltará até haver publicação é a retenção real do público; nenhum teste local consegue prometer visualizações.

## Regras para cada novo episódio

1. **Quadro zero já é a história.** Sem tela preta, logo, personagem parado ou plano de estabelecimento antes do assunto. O objeto principal precisa ser reconhecível no primeiro segundo; a pergunta visual abre uma lacuna, sem prometer uma coisa que o roteiro não entrega.
2. **Gancho legível sem áudio.** Uma frase curta, de até sete palavras, acompanha movimento relevante e a narração original. Um único efeito sonoro curto pode pontuar o começo; não deve cobrir a voz nem virar trilha genérica.
3. **Ação a cada ideia, não decoração a cada palavra.** As palavras-chave (substantivos/verbos que carregam a ideia) provocam gesto, reação, aproximação ou mudança de estado. Artigos e preposições não precisam causar um corte artificial. A palavra destacada continua obedecendo ao tempo já transcrito.
4. **Ritmo com causa e efeito.** Nos primeiros 12 segundos, buscar um novo enquadramento, reação ou micro-revelação a cada 2–4 segundos; depois, a cada mudança de ideia, normalmente até 5–7 segundos. Movimento contínuo pode unir planos, mas não substitui uma ação compreensível.
5. **Objeto primeiro, abstração depois.** Mostrar o avião/janela, estrela/planeta, duas colheres, lagartixa ou cubo de gelo como objetos concretos antes do detalhe molecular ou do diagrama. Manter personagem/objeto em escala legível no 9:16 e reservar a faixa inferior para legendas.
6. **Uma explicação por tomada.** Contraste, seta, brilho, cor ou rótulo só aparece quando responde a uma pergunta da narração. Gestos da personagem precisam ter um alvo legível no mesmo enquadramento; se a mão ou o olhar apontar para espaço vazio, trocar por uma pose de observação ou retirar a personagem. Evitar excesso de partículas, brilho, shakes e textos concorrentes.
7. **Áudio íntegro.** Não cortar, acelerar, regravar, nivelar ou comprimir a fala recebida. O arquivo MP3 original permanece intocado. Se houver efeito, ele é uma camada separada e curta, somada em nível baixo na mix final; verificar que não mascara a primeira frase nem gera clipping.
8. **Legenda fiel.** Não reescrever, corrigir ou deslocar palavras silenciosamente. Texto e início/fim de cada palavra vêm do JSON existente; só a janela visual/realce muda para manter poucas palavras legíveis na tela.
9. **Final que fecha a ideia.** A última ação resolve a pergunta e deixa um quadro final limpo; as narrações que ficam abaixo de 80 s não recebem fala inventada.
10. **Mínimo de oito cenas reais por episódio.** Cada cena precisa trazer uma ação, escala, enquadramento, diagrama ou estado 3D que avance a explicação. Número, selo, título ou troca de legenda não contam como cena; evitar repetir o mesmo quadro sob rótulos diferentes. Revisar uma folha de contato das capturas completas e ignorar mentalmente os selos/notas: se as composições e ações 3D não forem distinguíveis, o episódio falha mesmo que cada chave de modelo seja única.
11. **Nota didática com propósito.** Uma frase curta por cena explica o que o modelo mostra, mantém termos científicos corretos e não substitui a narração nem a legenda original.
12. **Contato físico e volume legível.** Personagens devem apoiar os pés em terreno/plataforma e estruturas devem encostar numa base com contato/sombra visíveis; não basta ajustar rótulos. Verificar volume por silhueta, iluminação, perspectiva e oclusão. Linhas podem ilustrar raios/camadas, mas não devem atravessar ou fazer uma construção parecer repousar em ondas.
13. **Sem rótulo interno no vídeo final.** Não queimar o contador “CENA X/Y” nem o nome interno da cena no MP4; esses metadados ficam na prévia e nos artefatos de QA. Preservar título do episódio, nota didática, legenda e narração.

## Portões de revisão (falha bloqueia a entrega)

- Render técnico: H.264/AAC, 1080 × 1920, CFR 30 fps; áudio da fala com duração compatível com o MP3 fonte; decodificação FFmpeg do começo ao fim.
- Sincronia: hash dos cinco MP3s e dos cinco JSONs antes/depois igual; teste de legenda no início, em transições e no fim.
- Gancho: assistir a 0–3 s com áudio e sem áudio; a pergunta/objeto fica claro até 1,5 s; há movimento já no quadro zero e um evento perceptível antes de 1 s.
- Ritmo: conferir quadro a cada 0,5 s nos 3 primeiros segundos, depois amostras em cada mudança de cena e palavra-chave; não aprovar se o plano inicial for uma imagem parada por 3 s ou se o objeto principal ficar pequeno/abstrato.
- Clareza visual: em miniatura de celular, identificar em até 2 s o assunto sem depender do título; confirmar que a ação coincide com a palavra/ideia e que legendas não cobrem mãos, rosto nem objeto. Conferir cada uma das pelo menos oito cenas: a geometria/ação/enquadramento precisa mudar de forma significativa e a explicação deve acrescentar algo; o selo e a nota sobrepostos, sozinhos, não passam.
- 3D e contato: revisar em tela cheia objetos esféricos/texturizados, sombras e faces de profundidade; procurar pés sem apoio, estruturas separadas de sua base, plataformas sem contato e linhas de ar sobrepostas à construção. Se a cena parece um cartaz plano quando os badges/notas são ignorados, redesenhar a geometria ou o ângulo, não acrescentar mais efeitos.
- JavaScript/render: zero erros de console, recursos ausentes, geometrias não finitas ou cenas não prontas; cinco vídeos visíveis na galeria e os cinco carregam um quadro real.
- Áudio: verificar início com fones/alto-falante, confirmar inteligibilidade da voz e ausência de pico/clipping; ouvir o efeito isolado e a mix, não declarar “aprovado por audição” sem escuta humana.
- Editorial: a transcrição automática e os fatos científicos ainda exigem revisão humana antes de publicação.

## Registro desta revisão

Foram priorizados cinco ganchos visuais diferentes: o respiro da janela em macro; uma estrela pontual que se desloca ao atravessar ar ondulante; o toque simultâneo em metal e madeira; a lagartixa escalando e desprendendo a pata; e um cubo de gelo que cai na água, faz uma pequena onda e volta a flutuar enquanto um sólido de comparação afunda. A câmera aproxima/abre por intenção narrativa; a legenda continua vindo do mesmo JSON.

## Escala de qualidade (1–5)

- **1 — falha:** a ideia/objeto não se reconhece, a ação contradiz ou não acompanha a fala, ou há defeito técnico/editorial bloqueador.
- **2 — fraco:** há intenção, mas a leitura exige explicação, o gancho demora ou a imagem e a fala parecem desconectadas.
- **3 — mínimo aceitável:** ideia compreensível e sincronismo funcional, porém com trechos genéricos, pouco expressivos ou visualmente planos.
- **4 — forte:** leitura imediata no celular, ação deliberada, personagem/objeto expressivos, transições e texto organizados sem disputar atenção.
- **5 — exemplar:** clareza e surpresa visual sustentadas com economia; cada mudança acrescenta compreensão e o acabamento permanece consistente.

Avaliar cada episódio em sete dimensões: **gancho/movimento**, **reconhecimento do objeto**, **clareza de causa e efeito**, **sincronia fala–ação**, **progressão/ritmo**, **personagem/expressividade** e **hierarquia/legendas**. Registrar ainda áudio e integridade técnica como portões objetivos (passa/falha), não como impressão subjetiva. Para liberar uma prévia, todos os portões devem passar, nenhuma dimensão pode ficar abaixo de 3 e a média precisa ser pelo menos 4,0; gancho, objeto e sincronismo precisam atingir 4 ou mais. Nota 5 não é meta obrigatória nem substitui revisão humana.

## Autoavaliação reutilizável

1. **Teste sem áudio e sem título**: mostre 0–3 s em tela de celular. Até 1,5 s, alguém que não conhece o roteiro deve apontar o objeto e dizer o que está acontecendo; deve haver um evento visual perceptível antes de 1 s.
2. **Teste de movimento**: comparar quadro 0, 0,35, 0,85 e 1,5 s. O objeto, o personagem ou a câmera precisam mudar com intenção; um zoom discreto, partículas decorativas ou apenas a legenda mudando não contam como ação.
3. **Mapa de sincronismo**: selecionar início, cada mudança de ideia e ao menos uma palavra-chave por tomada. Anotar `tempo da palavra → ação visível → resultado`; corrigir atrasos, gestos que começam cedo demais e mudanças que não correspondem à fala.
4. **Miniatura e legibilidade**: revisar em 540 × 960, com o brilho de tela normal. Objeto, gesto, rosto e legenda devem ser distinguidos; título/gancho não pode tampar o detalhe que explica a ação.
5. **Ritmo e narrativa**: verificar as mudanças nos primeiros 12 s e depois por ideia narrada, não por regra de corte mecânica. Se dois planos seguidos comunicam a mesma coisa sem acrescentar nada, remover ou redesenhar um deles.
6. **Áudio e integridade**: ouvir começo/mix em fones e alto-falante; confirmar que a voz continua inteligível, o SFX não mascara a primeira frase e o pico fica abaixo de clipping. Comparar SHA-256 de MP3 e JSON antes/depois; a camada de efeitos é separada.
7. **Entrega**: confirmar H.264/AAC, 1080 × 1920, CFR 30 fps, decodificação integral, duração de áudio compatível e zero erro de console/rede. Registrar qualquer item não ouvido ou não verificado como pendente; nunca marcar por suposição.
8. **Ciclo de melhoria**: pontuar as sete dimensões; anotar no máximo três falhas de maior impacto, corrigir primeiro a causa visual (não compensar com mais brilho/texto), repetir as mesmas amostras e guardar notas/data. Resultados de retenção só podem ser julgados após publicação e não são prometidos pela pontuação.

### Ficha por episódio

| Dimensão | Nota 1–5 | Evidência/tempo | Ajuste seguinte |
|---|---:|---|---|
| Gancho/movimento |  |  |  |
| Reconhecimento do objeto |  |  |  |
| Clareza de causa e efeito |  |  |  |
| Sincronia fala–ação |  |  |  |
| Progressão/ritmo |  |  |  |
| Personagem/expressividade |  |  |  |
| Hierarquia/legendas |  |  |  |

**Portões:** áudio ouvido por uma pessoa: __; voz/SFX inteligíveis: __; hash MP3/JSON igual: __; decodificação integral: __; formato/fps: __; erros de console/rede: __. **Média:** __/5. **Aprovado para prévia:** sim/não. **Revisão humana pendente:** __.
