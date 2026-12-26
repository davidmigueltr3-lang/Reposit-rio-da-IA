// Paleta do estilo (as famílias do design.js do espaco-em-codigo, linha "vivo"). Cada cor tem uma função.
// Sombra nunca é preta (o material a puxa para o roxo) e a luz puxa para o quente: aqui só se escolhe a cor BASE.
export const PAL = {
  // acentos
  magenta: '#E6287E', rosa: '#FF8FB8', coral: '#FF6B6B', vermelho: '#F2384A', laranja: '#FF8A1F', ouro: '#FFD166', amarelo: '#FFE14D',
  limao: '#B8E83A', verde: '#2FC46A', floresta: '#1F8A52', mata: '#146B45', turquesa: '#19CFC0', ciano: '#35D7FF', azul: '#2F6BFF',
  anil: '#5B3FE8', roxo: '#8A3FE0', violeta: '#3B1D7A', lilas: '#B9B3E8',
  // terra e materiais
  marrom: '#8B5A3C', madeira: '#B07A4A', madeiraEscura: '#6E452F', areia: '#F2D49A', terra: '#9B6B4A', tijolo: '#C4553A', pedra: '#9C93C4', rocha: '#7C739E',
  // neutros
  branco: '#F4F1FF', gelo: '#DDE8FF', prata: '#C3C8E0', cinza: '#8C88B8', aco: '#6F7A9A', grafite: '#2E2B55', tinta: '#14122E',
  // vidro e luzes (usar com emissivo)
  vidro: '#8FDDFF', luzQuente: '#FFE9A8', luzFria: '#BFF3FF',
  // pele e cabelo
  pelePorcelana: '#FFE0CF', peleClara: '#FFD6BF', peleRosada: '#F7BFA3', peleTrigo: '#EBC08A', peleDourada: '#D9A066', peleOliva: '#B98558', peleBronze: '#96603F', peleCastanha: '#6E4230', peleEbano: '#4A2A24',
  cabeloPreto: '#1B1633', cabeloCastanho: '#5A3524', cabeloClaro: '#8C5A33', cabeloRuivo: '#D8542A', cabeloLoiro: '#F0C14B', cabeloGrisalho: '#C9C6DC', cabeloAzul: '#2F6BFF', cabeloRosa: '#FF7DB5',
};
export const PELES = ['pelePorcelana', 'peleClara', 'peleRosada', 'peleTrigo', 'peleDourada', 'peleOliva', 'peleBronze', 'peleCastanha', 'peleEbano'];
export const CABELOS = ['cabeloPreto', 'cabeloCastanho', 'cabeloClaro', 'cabeloRuivo', 'cabeloLoiro', 'cabeloGrisalho', 'cabeloAzul', 'cabeloRosa'];
// "cor('azul')" devolve o hex da paleta; um hex ('#aabbcc') ou número passa direto.
export const cor = (c) => (typeof c === 'string' && PAL[c]) || c;
