// TRAÇADO À MÃO sobre a prancha Gray 490 ("Heart and lungs", Gray's Anatomy, 1918, domínio público), numa cópia
// de 600 x 585 px. Pontos em PIXELS da prancha (x para a direita, y para baixo), lidos em grades
// ampliadas (2x a 4x) e conferidos desenhando o traço por cima dela (com um script de sobreposição). A gravura não deixa medir por cor (as
// hachuras se confundem com o tecido), então o traço é à mão, com margem de uns 5 px (1 px da prancha = 0,463 mm).
// Onde a prancha esconde a forma, o traço completa pela anatomia e está marcado "(anatomia)": a borda medial do pulmão direito
// (atrás da veia cava e do átrio), a carina e os brônquios (atrás do arco da aorta), a veia cava inferior e as veias pulmonares.
// E onde a prancha é dissecção (pulmões afastados, base caída) e não o pulmão vivo: as bases em CÚPULA sobre o diafragma e a
// incisura do esquerdo mais rasa, com a língula indo para dentro por baixo da ponta do coração (30/10, depois do teste às cegas:
// "pulmão esquerdo em banana", "bases sem a cúpula"). A versão só da prancha ficou guardada como medida de comparação.
// Lado: como na prancha, o lado DIREITO do corpo fica à ESQUERDA da tela.
export const PX_MM = 0.463;

export const TRACADO_490 = {
  pulmaoD: {
    // do ápice, descendo pela borda medial (anatomia: atrás da cava e do átrio), pela base côncava, subindo pela borda lateral
    contorno: [[226, 37], [240, 46], [246, 62], [247, 85], [245, 120], [241, 160], [238, 200], [240, 235], [238, 270], [233, 300], [230, 345], [229, 385], [229, 420], [226, 448], [220, 470], [206, 476], [186, 471], [164, 469], [142, 473], [120, 481], [98, 493], [76, 507], [54, 523], [36, 539], [26, 545], [22, 530], [19, 500], [18, 450], [22, 400], [26, 370], [31, 342], [34, 322], [38, 300], [43, 275], [50, 248], [58, 222], [67, 198], [78, 174], [90, 150], [103, 125], [117, 103], [133, 85], [150, 70], [168, 56], [188, 45], [206, 39]],
    fissuraHorizontal: [[233, 300], [180, 305], [120, 312], [70, 318], [34, 322]], // (anatomia: a gravura não mostra as fissuras com clareza) da borda medial à lateral
    fissuraObliqua: [[31, 342], [55, 390], [84, 428], [108, 452], [128, 466], [142, 473]], // (anatomia) da borda lateral à base
    hilo: [248, 256],
  },
  pulmaoE: {
    // do ápice, descendo pela borda lateral, pela base, subindo pela língula e pela incisura cardíaca (onde o coração se encaixa)
    contorno: [[382, 37], [398, 40], [416, 50], [434, 63], [452, 80], [469, 99], [484, 119], [499, 140], [512, 163], [524, 188], [534, 214], [543, 240], [549, 267], [553, 300], [560, 330], [563, 350], [566, 378], [568, 400], [570, 425], [572, 450], [573, 475], [573, 500], [573, 525], [571, 546], [562, 552], [548, 550], [532, 542], [516, 539], [504, 546], [496, 556], [478, 566], [458, 558], [440, 546], [430, 530], [432, 512], [440, 498], [448, 478], [451, 455], [452, 430], [450, 405], [446, 385], [440, 365], [432, 350], [420, 336], [412, 320], [395, 305], [384, 285], [376, 255], [370, 220], [366, 185], [363, 150], [362, 115], [363, 85], [366, 62], [372, 46]],
    fissuraObliqua: [[562, 335], [545, 380], [525, 420], [510, 455], [500, 490], [497, 520], [496, 554]], // da borda lateral ao entalhe entre a língula e o lobo inferior
    hilo: [364, 268],
  },
  // traqueia e brônquios; a carina e os brônquios ficam atrás do arco da aorta na prancha (anatomia)
  traqueia: { eixo: [[297, -45], [297, 80], [297, 208]], larg: 56 },
  bronquioD: { eixo: [[297, 204], [286, 234], [276, 262]], larg: [40, 37, 34] }, // mais curto e mais vertical
  bronquioE: { eixo: [[297, 204], [328, 226], [358, 250]], larg: [30, 27, 24] }, // mais longo e mais deitado
  lobares: [ // as pontas entram uns 15 px no pulmão, para sumirem atrás dele
    { eixo: [[279, 252], [256, 236], [226, 224]], larg: [22, 18, 15] }, // lobo superior direito
    { eixo: [[276, 262], [262, 292], [244, 322]], larg: [27, 23, 19] }, // intermédio (médio e inferior)
    { eixo: [[355, 247], [372, 238], [394, 232]], larg: [18, 15, 13] }, // lobo superior esquerdo
    { eixo: [[358, 251], [370, 284], [382, 318]], larg: [20, 17, 15] }, // lobo inferior esquerdo
  ],
  coracao: {
    ventriculos: [[290, 320], [300, 318], [345, 318], [362, 330], [385, 345], [420, 360], [443, 378], [453, 405], [455, 435], [450, 462], [445, 486], [434, 503], [412, 508], [370, 508], [330, 506], [295, 500], [265, 490], [243, 478], [240, 445], [243, 410], [250, 375], [262, 345], [278, 328]],
    sulcoIV: [[360, 333], [372, 360], [380, 385], [390, 425], [400, 460], [416, 506]], // sulco interventricular anterior (artéria descendente anterior)
    atrioD: [[214, 300], [205, 325], [198, 355], [197, 385], [200, 415], [208, 442], [222, 468], [240, 480], [245, 458], [242, 430], [246, 395], [254, 365], [265, 340], [276, 322], [272, 305], [256, 296], [235, 294]],
    auriculaE: [[352, 330], [364, 318], [383, 318], [400, 328], [408, 343], [400, 356], [382, 354], [366, 345]],
    aorta: { eixo: [[252, 318], [244, 290], [243, 258], [248, 232], [262, 212], [284, 198], [310, 192], [335, 196], [355, 210], [366, 232], [370, 255]], larg: [62, 68, 70, 66, 60, 55, 52, 50, 48, 46, 44] },
    ramos: [
      { eixo: [[278, 198], [272, 158], [266, 118]], larg: [30, 28, 26] }, // tronco braquiocefálico
      { eixo: [[333, 190], [337, 150], [340, 115]], larg: [22, 21, 20] }, // carótida comum esquerda
      { eixo: [[352, 195], [360, 155], [372, 118]], larg: [26, 24, 23] }, // subclávia esquerda
    ],
    // (anatomia, legibilidade) na prancha o tronco é um bulbo e a bifurcação fica atrás do arco; os dois revisores às cegas leram o bulbo
    // como "bola azul": aqui ele é um tubo que sobe do cone e se divide em T logo abaixo do arco
    troncoPulmonar: { eixo: [[312, 326], [314, 300], [319, 278], [324, 262]], larg: [52, 56, 58, 56] },
    cavaSup: { eixo: [[214, 296], [211, 250], [211, 200], [213, 160]], larg: [36, 37, 37, 37] }, // cortada mais baixo que na prancha (lia como cano comprido)
    cavaInf: { eixo: [[232, 472], [234, 494], [236, 514]], larg: [34, 34, 34] }, // (anatomia) atrás, entra no átrio por baixo
    ramosPulm: [ // (anatomia) as artérias pulmonares direita e esquerda: na prancha ficam atrás do arco; saem do alto do tronco, cortadas
      { eixo: [[324, 262], [348, 268], [374, 270], [398, 266]], larg: [34, 32, 30, 29] }, // esquerda, à vista embaixo do arco
      { eixo: [[324, 262], [298, 258], [262, 254], [222, 252], [190, 252]], larg: [34, 33, 32, 31, 30] }, // direita, passa atrás da aorta e da cava
    ],
    veiasPulm: [ // (anatomia) atrás do coração: só as pontas aparecem dos lados
      { eixo: [[236, 322], [208, 326], [186, 330]], larg: 18 }, { eixo: [[238, 350], [210, 356], [189, 362]], larg: 18 },
      { eixo: [[392, 322], [418, 318], [440, 316]], larg: 18 }, { eixo: [[398, 345], [424, 346], [444, 348]], larg: 18 },
    ],
    coronarias: {
      direita: [[262, 318], [258, 332], [250, 356], [245, 390], [241, 425], [241, 455], [250, 482]],
      marginal: [[243, 476], [270, 488], [302, 500]],
      ramoVD: [[260, 345], [292, 352], [322, 348]],
      diagonais: [[[375, 372], [405, 382], [438, 398]], [[388, 418], [415, 435], [444, 450]]],
    },
  },
};
