// Decupagem de cortes sobre os timestamps da narração original (segundos).
// As 20 falas transcritas viram 19 cenas: “sol” completa a frase anterior.
export const DURACAO_AUDIO = 79.725688;
export const SEQUENCIA = [
  { id: 1, start: 0.00, end: 4.26, caption: 'Como uma placa no telhado transforma a luz do Sol em eletricidade.', title: 'Da luz à eletricidade', kind: 'rooftop' },
  { id: 2, start: 4.26, end: 6.30, caption: 'E para onde vai o que sobra?', title: 'O excedente', kind: 'export-question' },
  { id: 3, start: 6.30, end: 11.42, caption: 'Cada painel reúne células fotovoltaicas, geralmente feitas de silício.', title: 'Células de silício', kind: 'module-macro' },
  { id: 4, start: 11.42, end: 15.16, caption: 'Os fótons da luz transferem energia para os elétrons.', title: 'Energia dos fótons', kind: 'photons' },
  { id: 5, start: 15.16, end: 18.90, caption: 'Com energia suficiente, alguns elétrons se soltam dos átomos', title: 'Elétron excitado', kind: 'electron-release' },
  { id: 6, start: 18.90, end: 22.52, caption: 'e deixam uma espécie de vaga chamada lacuna.', title: 'A lacuna', kind: 'hole' },
  { id: 7, start: 22.52, end: 26.38, caption: 'A junção de camadas diferentes cria um campo elétrico interno.', title: 'Junção de camadas', kind: 'junction' },
  { id: 8, start: 26.38, end: 31.34, caption: 'Esse campo separa as cargas e cria uma diferença de tensão.', title: 'Separação de cargas', kind: 'voltage' },
  { id: 9, start: 31.34, end: 36.26, caption: 'Quando o circuito se fecha, os elétrons fluem. É corrente contínua.', title: 'Corrente contínua', kind: 'dc-circuit' },
  { id: 10, start: 36.26, end: 42.62, caption: 'Um inversor converte essa corrente em corrente alternada e sincroniza sua saída com a rede da distribuidora,', title: 'O inversor', kind: 'inverter' },
  { id: 11, start: 42.62, end: 45.38, caption: 'como a Copel, para alimentar a casa.', title: 'Casa conectada', kind: 'house-feed' },
  { id: 12, start: 45.38, end: 52.26, caption: 'Se os painéis produzem mais do que a casa consome, o excedente é injetado na rede e registrado pelo medidor.', title: 'Energia excedente', kind: 'export-meter' },
  { id: 13, start: 52.26, end: 54.50, caption: 'A compensação segue as regras vigentes.', title: 'Compensação', kind: 'compensation' },
  { id: 14, start: 54.50, end: 59.74, caption: 'À noite, ou quando os painéis geram pouco, a casa usa energia da rede.', title: 'Energia da rede', kind: 'night-import' },
  { id: 15, start: 59.74, end: 63.52, caption: 'O sistema on-grid permanece conectado à distribuidora.', title: 'Sistema on-grid', kind: 'grid-link' },
  { id: 16, start: 63.52, end: 70.18, caption: 'Por isso, se a rede cai, o inversor on-grid tradicional desliga por segurança, mesmo com Sol.', title: 'Desligamento de segurança', kind: 'anti-islanding' },
  { id: 17, start: 70.18, end: 74.58, caption: 'Painéis solares sozinhos não garantem energia durante um apagão.', title: 'Sem bateria, sem backup', kind: 'blackout' },
  { id: 18, start: 74.58, end: 77.80, caption: 'Agora você sabe para onde vai o excedente.', title: 'Do telhado à rede', kind: 'recap' },
  { id: 19, start: 77.80, end: DURACAO_AUDIO, caption: 'Que tecnologia quer ver por dentro?', title: 'Próxima curiosidade?', kind: 'outro' },
];
