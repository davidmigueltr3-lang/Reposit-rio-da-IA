# Pessoas e acessórios 3D para vídeos

A versão atual usa o **modelo 3D `pessoa3d.js` do Vetor Vivo, de LABS**, com adaptações: variação de cabelo raspado, boca triste e sobrancelhas animáveis, adaptador de opções e relógio e corrente adicionais. A cópia do código do Vetor Vivo e sua licença MIT estão em `vetor_vivo/`; preserve `vetor_vivo/LICENSE` ao distribuir a cópia ou uma parte substancial dela. O vídeo do túnel em renderização é outro projeto e não usa esta versão atualizada.

## Pessoas

`criarPessoa(THREE, opções)` aceita:

- `cabelo`: `sem`, `curto`, `crespo`, `longo`, `rabo`, `raspado`, `topete`, `coque` ou `trancas`.
- `pele` e `corCabelo`: cor CSS convertida para a cor mais próxima das paletas do Vetor Vivo, ou nome da paleta.
- `camisa` e `calca`: cores CSS; `genero`, `corpo` e `semente` são encaminhados ao Vetor Vivo.
- `relogio` e `corrente`: `true` ou `false`.

O retorno contém `raiz`, `cabeca`, braços, pernas, relógio, corrente e `modeloVetorVivo`. São grupos 3D articulados, não arquivos GLB/FBX nem personagens fotorrealistas. A escala do adaptador é ilustrativa; ajuste `raiz.scale` para combinar com a cena. Frente em +Z.

```js
import * as THREE from 'three';
import { criarPessoa, criarRelogio, criarCorrente } from './pessoas.mjs';
const personagem = criarPessoa(THREE, {
  cabelo: 'crespo', pele: '#69422d', camisa: '#c35f59',
  corrente: true, relogio: true
});
cena.add(personagem.raiz);
personagem.expressar('surpresa');
personagem.animar(tempo, 'apontar'); // tempo em segundos
personagem.acessorios({ corrente: false, relogio: true });
```

Ações originais: `parado`, `andar`, `correr`, `acenar`, `apontar`, `sentar`, `conversar`, `pensar`, `celebrar`, `concordar` e `negar`; veja as novas na seção de ampliação abaixo. As seis primeiras vêm das poses do Vetor Vivo (com cadeira para sentar); as demais são sobreposições locais. A cadeira aparece somente em `sentar`; o movimento entre posições pelo mundo deve ser feito pela cena. `conversar` apenas alterna a boca e gesticula, sem sincronização labial com voz.

`expressar(nome)` mantém a expressão até outra ser escolhida. `expressoes.mjs` cataloga 44 presets (13 expressões existentes e 30 novas, além do modo automático), com combinações próprias de boca, sobrancelhas, abertura dos olhos, piscada e direção do olhar. O rosto procedural oferece sorriso amplo, dentes, grito, biquinho e língua de fora, além das formas originais. Combine com qualquer ação, chamando depois `animar(tempo, acao)` em cada quadro. As expressões não são captura facial nem sincronização automática. `criarRelogio(THREE)` e `criarCorrente(THREE)` criam acessórios isolados. `sapato` define a cor do calçado na criação.

## Visualizador e testes

`node projetos/pessoas-3d/servidor.mjs` abre o visualizador na porta 8018. Selecione cabelo, movimento, expressão e acessórios; marque “Aproximar rosto” para ver a expressão e arraste para girar. Para testar no Node, a partir da raiz do repositório, use:

```sh
node --no-warnings --experimental-loader ./projetos/pessoas-3d/three-loader.mjs projetos/pessoas-3d/testar.mjs
node --no-warnings --experimental-loader ./projetos/pessoas-3d/three-loader.mjs "biblioteca de modelos 3D/pessoas/testar-expressoes.mjs"
```

Os testes verificam opções, geometria, movimentos, expressões, visibilidade da cadeira e acessórios; `testar-expressoes.mjs` aplica todos os 44 presets e confirma uma única boca geométrica ativa para cada rosto. O loader aponta para a versão local do Three.js do estúdio.

## Vídeo de 10 segundos

`pessoas-10s.mp4` apresenta seis pessoas e closes do relógio e da corrente. É um teste vertical 540×960/24 qps com trilha sintética própria e sem narração. O arquivo foi decodificado e `folha-video-05s.jpg` foi inspecionada; não houve audição da trilha. O visualizador de vídeo está na porta 8019; esse vídeo é de uma etapa anterior, não demonstra todas as novas ações e expressões. Versões anteriores estão em `pessoas-10s-v1.mp4`, `pessoas-10s-v2.mp4` e nos respectivos arquivos de código. `teste-10s.html` contém a sequência; `criar-trilha.py` gera o áudio temporário em `.cache/pessoas-video/`; `render-teste.mjs` gera o vídeo usando a porta 8018.

Se um vídeo for produzido usando o kit Espaco-em-Codigo, suas condições de licença, incluindo a marca d'água, continuam aplicáveis. Esta apresentação usa a cópia MIT do Vetor Vivo e Three.js, não o motor de vídeo do kit.

## Ampliação das pessoas: ações, expressões e detalhes

A versão ampliada mantém a API e acrescenta opções de cabelo `topete`, `coque` e `trancas`, além das seis anteriores. `sapato` agora define a cor do calçado; `oculos`, `brincos`, `fones` e `mochila` podem ser informados na criação. Também há brilho nos olhos e detalhes de dedos tridimensionais, que acompanham os pulsos mas não têm articulação individual. São personagens estilizados, não fotorrealistas.

Novas ações: `palmas`, `dancar`, `encolher`, `abracar`, `olharRelogio`, `pular` e `cansado`, além das 11 existentes. As ações são gestos aproximados em loop; `abracar` não conecta automaticamente duas pessoas. O catálogo facial foi ampliado com 30 presets distintos, além das 13 expressões existentes. O rosto permite olhos semicerrados, piscadas unilaterais, sobrancelhas assimétricas e formas variadas de boca; veja `expressoes.mjs`. O terceiro argumento opcional de `animar` aceita `yaw`, `yawCabeca` e `yawOlhos` em graus; o padrão continua sendo a frente.

```js
const pessoa = criarPessoa(THREE, { cabelo: 'trancas', oculos: true, sapato: '#753e29' });
pessoa.expressar('rindo');
pessoa.animar(tempo, 'dancar', { yaw: 90 });
```

`pessoas-melhorias-10s.mp4` mostra uma seleção das novidades, não todas. `demo-melhorias.html` é a cena do teste, com trilha sintética original. O teste automatizado inclui opções, matrizes finitas, piscada unilateral e escolha de ângulo. A fala da ação `conversar` continua sendo apenas aproximação visual, sem sincronização labial com áudio.

## Contorno cartunesco e refinamentos

O contorno preto é padrão nas pessoas: uma malha de verso expandida acompanha cada peça e suas juntas em 3D. Gola e cadarços receberam geometria adicional; os detalhes pequenos da face não recebem a mesma espessura para não encobrir as expressões. O contorno não é um filtro aplicado ao vídeo pronto. Pode ser ligado, desligado ou regulado:

```js
const p = criarPessoa(THREE, { cabelo: 'crespo', espessuraContorno: 0.022 });
p.contorno.configurar({ ativo: false });
p.contorno.configurar({ ativo: true, espessura: 0.03, cor: '#090b12' });
```

A espessura é em unidades locais do modelo, não pixels: varia na tela conforme distância e escala. Faixa aceita: 0 a 0,06. Para criar sem o traço visível, use `contorno: false`. O visualizador tem liga/desliga e controle de espessura. As cascas reutilizam a geometria, exceto em caixas de contorno suavizado, e dividem dois materiais por personagem (um para normais externas e outro para internas); acrescentam chamadas de desenho e devem ser descartadas junto com o personagem. Objetos das outras coleções não foram alterados. Os vídeos já renderizados não mudam automaticamente.

**Correção do contorno:** as cápsulas dos braços e das pernas e parte do cabelo usam orientação de faces oposta à do tronco. O renderizador agora identifica a orientação e extruda no sentido correto; o teste valida cobertura das partes articuladas e a casca do cabelo.

**Corrente ajustada ao peito:** ao criar a pessoa, a corrente é moldada por amostragem da superfície do tronco e acompanha a respiração e a pose. A peça avulsa `criarCorrente` continua genérica; o ajuste ao corpo ocorre na corrente de `criarPessoa`. Ver testes e visualizador em `../passarinho-eletricidade/`.
