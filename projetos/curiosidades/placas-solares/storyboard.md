# Storyboard sincronizado — placas solares on-grid

**Fonte canônica:** `placas solares roteiro.mp3`, cópia byte a byte do áudio original da raiz de `main`  
**Duração medida:** 79,725688 s  
**Formato de trabalho:** vertical 9:16; sequência implementada em Three.js, com 19 cenas distintas e cortes nas entradas das falas.  
**Transcrição com os tempos de fala:** `transcricao.json`  
**Faixas de tempo:** `sequencia.mjs`

A transcrição tem 20 segmentos. A última palavra “Sol”, em 69,42–69,68 s, completa a frase que começa em 63,52 s; por isso a decupagem tem 19 cenas, não 20. As pausas curtas permanecem cobertas pelo plano anterior até a entrada da fala seguinte. A legenda usa a grafia **Copel**.

| # | Fala original | Cena 3D implementada e movimento |
|---:|---|---|
| 01 · 0,00–3,74 | Como uma placa no telhado transforma a luz do Sol em eletricidade. | Casa suburbana modelada com telhas cerâmicas curvas, seis módulos, ferragens e jardim; aproximação aérea oblíqua até o telhado. |
| 02 · 4,26–5,58 | E para onde vai o que sobra? | A câmera desce do telhado para medidor e poste; pulsos de energia atravessam o caminho entre casa, medidor e rede. |
| 03 · 6,30–10,78 | Cada painel reúne células fotovoltaicas, geralmente feitas de silício. | Macro oblíquo de um módulo ampliado; malha de células, contatos, moldura, vidro e trilho passam pela câmera em travelling lateral. |
| 04 · 11,42–14,54 | Os fótons da luz transferem energia para os elétrons. | Fóton âmbar percorre a rede cristalina cúbica de diamante do silício e chega a um sítio da estrutura. |
| 05 · 15,16–18,90 | Com energia suficiente, alguns elétrons se soltam dos átomos | A câmera se aproxima da rede enquanto um elétron azul deixa um sítio e segue uma trajetória curva para fora do cristal. |
| 06 · 18,90–21,96 | e deixam uma espécie de vaga chamada lacuna. | Macro da lacuna positiva marcada por halo rosado; o elétron vizinho se desloca, mantendo a diferença entre sítio atômico e portador de carga. |
| 07 · 22,52–26,38 | A junção de camadas diferentes cria um campo elétrico interno. | Corte 3D entre regiões P e N; partículas e setas âmbar revelam o campo interno na interface. |
| 08 · 26,38–30,80 | Esse campo separa as cargas e cria uma diferença de tensão. | Movimento lateral acompanha cargas azuis e vermelhas indo a lados opostos; um multímetro com ponteiro registra a diferença de potencial sem fixar valor fictício. |
| 09 · 31,34–35,64 | Quando o circuito se fecha, os elétrons fluem. É corrente contínua. | Circuito de cobre com painel, chave e lâmpada; a chave fecha, partículas avançam num único sentido e a lâmpada acende. |
| 10 · 36,26–42,52 | Um inversor converte essa corrente em corrente alternada e sincroniza sua saída com a rede da distribuidora, | Órbita curta em torno de inversor com dissipadores, tela e terminais; linha contínua na entrada, senoide alternada e referência de rede sincronizada na saída. |
| 11 · 42,62–44,72 | como a Copel, para alimentar a casa. | Crane oblíquo liga o transformador da distribuidora, o medidor e a residência; pulsos seguem para o interior da casa. |
| 12 · 45,38–51,72 | Se os painéis produzem mais do que a casa consome, o excedente é injetado na rede e registrado pelo medidor. | Plano da residência com inversor, medidor bidirecional e poste; um fluxo alimenta a casa e outro leva o excedente à rede. |
| 13 · 52,26–54,50 | A compensação segue as regras vigentes. | Close no medidor e documento genérico de compensação; não aparecem valores, tarifas ou créditos inventados. |
| 14 · 54,50–59,20 | À noite, ou quando os painéis geram pouco, a casa usa energia da rede. | A luz cai para noite azul; o sentido do fluxo se inverte e a energia vem da distribuidora para a casa. |
| 15 · 59,74–63,08 | O sistema on-grid permanece conectado à distribuidora. | Vista alta de residências, postes e cabos interligados; travelling panorâmico acompanha a continuidade da rede. |
| 16 · 63,52–69,68 | Por isso, se a rede cai, o inversor on-grid tradicional desliga por segurança, mesmo com Sol. | Em dia claro, relé de proteção abre durante a fala; o inversor mostra saída desligada enquanto os módulos continuam sob o Sol. |
| 17 · 70,18–74,04 | Painéis solares sozinhos não garantem energia durante um apagão. | Push-in da fachada ensolarada para a janela escura; o inversor on-grid permanece sem saída e não há bateria na cena. |
| 18 · 74,58–77,26 | Agora você sabe para onde vai o excedente. | Pull-back de um diorama ao entardecer revela o percurso painel → casa → medidor → rede, com pulsos contínuos. |
| 19 · 77,80–79,46 | Que tecnologia quer ver por dentro? | A câmera sobe do telhado para a vizinhança no pôr do sol; a pergunta final permanece legível sobre o plano. |

## Direção visual e precisão

- Materiais com variação de rugosidade, reflexo controlado no vidro, células texturizadas, molduras e trilhos metálicos, telhas com relevo, cabo, caixa do inversor ventilada, medidor e poste com transformador.
- Escalas alternadas: arquitetura, detalhe de módulo, cristal, circuito, equipamento e rede. Cada fala tem composição e movimento próprios; o telhado reaparece como continuidade, não como plano estático repetido.
- Bloom discreto em fótons e fluxos, vinheta e granulação sutis; efeitos ficam abaixo da legenda e não encobrem a locução.
- O excedente vai à rede da distribuidora e é registrado pelo medidor; não foram criados valores de compensação. Um inversor on-grid tradicional se desliga quando a rede cai. Nenhuma cena mistura o sistema com armazenamento em baterias.

A página interativa sincroniza os 19 planos ao MP3 original. A renderização final e a checagem de áudio/imagem ainda precisam terminar antes de afirmar que o vídeo está pronto para publicação.
