# Direção visual revisada — série toon narrativa

## Intenção

A primeira tentativa foi rejeitada: parecia um conjunto de modelos 3D genéricos, sem a expressividade dos vídeos anteriores. Esta revisão usa a família de personagens toon já existente em `projetos/pessoas-3d` / Vetor Vivo, com silhuetas legíveis, contorno escuro, cores chapadas, poses claras e cenários que contem uma pequena história. O público deve entender a ação antes de ler o detalhe técnico; não transformar os vídeos em infográficos abstratos.

Uma personagem-guia pode aparecer quando ajuda a leitura, com roupa, expressão e gesto coerentes com a explicação; não precisa permanecer em toda tomada. Nenhum gesto de apontar deve ficar sem um alvo claro no enquadramento: quando não houver um objeto legível para indicar, usar observação/pensamento ou retirar a personagem. Os objetos científicos continuam visíveis e integrados à ação. A personagem é um recurso didático ilustrativo, não uma simulação física.

## Direção por episódio

| Episódio | Abertura e arco visual |
|---|---|
| Avião | Passageira já sentada observa a janela e o pequeno respiro; nuvens e asa aparecem do lado de fora. A janela passa de montada a corte explodido para revelar as três placas, o espaço de equalização, a pressão e a condensação. A passageira acompanha os detalhes com o olhar e aponta durante a explicação. |
| Estrelas | A personagem observa o céu no gancho, sem apontar para o vazio; depois sai do quadro. Doze composições próprias mostram, em ordem, ponto versus disco, fonte estável, viagem da luz, camadas atmosféricas, desvio da imagem, soma do disco planetário, caminho longo no horizonte, foco do telescópio, observatório acima do vale turbulento e a atmosfera como janela óptica. |
| Metal | A personagem apresenta duas colheres no mesmo ambiente, compara o toque, observa o termômetro e aponta para o fluxo de energia; o sentido se inverte quando o objeto está quente. O fechamento conecta a ideia a panela, madeira e piso. |
| Lagartixa | A lagartixa é o personagem animal expressivo; a personagem-guia propõe e testa as hipóteses de cola e ventosas. A lupa vira uma cena macro contínua dos dedos, das microcerdas e de muitos contatos; a ação retorna ao passo da lagartixa e mostra poeira/água como interferência. |
| Gelo | A personagem conduz uma transformação visual: moléculas próximas e em movimento viram uma rede aberta, que ocupa mais volume. A mesma rede se conecta ao corte de um lago com gelo, água líquida, peixes, plantas e camadas de temperatura. |

## Linguagem de imagem

- Personagens com olhos e expressões legíveis, poses animadas e contorno toon; evitar bonecos sem rosto e objetos soltos sem escala narrativa.
- Contraste claro entre personagem, ambiente e informação principal; limitar elementos decorativos que disputem com legendas e título.
- Preferir cenas concretas e transições por continuidade (olhar, apontar, acompanhar, ampliar) em vez de trocar para diagramas isolados.
- Rótulos técnicos de cena (contador e nome interno) ficam na prévia de trabalho, nunca queimados no MP4 final.
- Preservar as explicações visuais científicas sem sugerir precisão de engenharia ou uma simulação literal.

## Entrega e validação

Manter as cinco narrações MP3 originais sem corte, edição ou alteração; preservar o timing das legendas e corrigir erros claros de transcrição sem alterar a fala. Renderizar MP4 H.264/AAC, 1080 × 1920, CFR 30 fps, e verificar duração, decodificação, faixa de áudio e amostras visuais do início, das transições e do fechamento de cada vídeo. As versões visuais anteriores rejeitadas não são finais.

## Reencenação V3 — storytelling contextual

A revisão `v3-contextual-story` preserva os MP4s da V2 e muda o caminho do manifesto para `previews/v3/`. A direção mantém as locuções originais; correções ortográficas claras são aplicadas apenas à transcrição e preservam os tempos de palavra (neste corte, `Pueira` → `Poeira` na lagartixa).

- **Avião:** avião em voo durante a explicação, vetores ciano de pressão da cabine e vetores externos menores integrados à fuselagem; o corte da janela permanece conectado à aeronave e depois acompanha o respiro e o embaçamento.
- **Estrelas:** feixe ondula entre camadas de ar; a imagem da estrela se desloca, o disco do planeta distribui os raios, o planeta desce até o horizonte e a sequência resolve no observatório. Telescópio, estrela e camadas de ar permanecem no enquadramento durante a conclusão narrada.
- **Metal:** mãos tocam as duas colheres; fluxos de calor têm velocidades visuais diferentes e se invertem no exemplo quente; o fechamento abre para panela, madeira, ferramenta e piso, sem manter as colheres sobrepostas na cena de uso.
- **Lagartixa:** uma pata se liga à lupa por uma linha de continuidade; o macro mostra pontas, contatos múltiplos, desprendimento progressivo do pé e interferência de poeira/água; a guia sai do enquadramento nas tomadas macro.
- **Gelo:** moléculas líquidas se organizam em rede aberta; a rede expande em uma comparação de volumes sem sobreposição; a cena abre para o lago, a camada isolante, a vida subaquática e a circulação por camadas.

A validação local cobre estados narrativos, ausência de erros de navegador/rede e geometrias finitas. Revisão editorial, conferência científica e escuta humana da mix continuam sendo portões separados; não declarar a série aprovada para publicação até concluí-los.

## Correção após a revisão do episódio de estrelas

A inspeção do MP4 V4 confirmou a crítica: vários selos diferentes estavam sobre o mesmo tableau de céu/faixas, e a personagem apontava sem um alvo inequívoco. O modelo foi refeito em doze conjuntos de cena com composições distintas: abertura no céu; comparação ponto/disco; fonte estável com gráfico; viagem do feixe até a Terra; corte de camadas atmosféricas; desvio e cintilação da imagem; escala aparente do planeta; soma de raios do disco; trajetória longa junto ao horizonte; telescópio e plano focal; observatório alto contra vale turbulento; e fechamento com a atmosfera como janela óptica. A personagem agora só participa da abertura, observando sem apontar. As doze cenas foram capturadas localmente sem erros de navegador e com transformações finitas. O MP4 `previews/v4/02-estrela-piscando.mp4` foi re-renderizado; o FFmpeg decodificou o arquivo inteiro, que saiu em H.264/AAC, 540 × 960, 30 fps, com 83,967 s de vídeo e 83,957 s de áudio. O processo confirmou que o MP3 original, o JSON de legendas e os SFX ficaram byte a byte inalterados. A mix não foi ouvida por uma pessoa; conferência científica e revisão editorial continuam pendentes.
