# Efeitos cinematográficos procedurais

Utilitários de Three.js/WebGL e Web Audio para compor uma cena. Importação pública por `index.mjs`; todas as fábricas recebem a mesma instância `THREE` usada pelo projeto.

```js
import * as THREE from 'three';
import { criarOndaPropagacao, criarImpactoCinematico, criarNuvemParticulas, criarFeixeCinematico, criarSombraSuave } from './index.mjs';

const ondas = criarOndaPropagacao(THREE);
const impacto = criarImpactoCinematico(THREE);
const particulas = criarNuvemParticulas(THREE, { quantidade: 88 });
const luz = criarFeixeCinematico(THREE, { cor: '#ffd69a' });
const sombra = criarSombraSuave(THREE);
scene.add(ondas.raiz, impacto.raiz, particulas.raiz, luz.raiz, sombra.mesh);
ondas.disparar(tempo, new THREE.Vector3(0, 1, 0));
impacto.disparar(tempo, new THREE.Vector3(0, 0.8, 0), 1);
particulas.disparar(tempo, new THREE.Vector3(0, 1.1, 0));
// Em cada quadro: ondas.animar(tempo); impacto.animar(tempo); particulas.animar(tempo); luz.animar(tempo, 1.1).
```

## Efeitos visuais

- `criarOndaPropagacao`: frentes esféricas em wireframe mais círculos de seção, com `disparar(t, origem)`, `animar(t)` e `dispose()`.
- `criarImpactoCinematico`: anel de choque, poeira, faíscas pontuais e flash curto; `disparar(t, origem, energia)` reinicia. Não codifica dano, força ou material real.
- `criarNuvemParticulas`: chuva orbital multicolorida independente do impacto; `disparar(t, origem)`, `animar(t)` e `dispose()`. Quantidade configurável de 16 a 180 pontos.
- `criarFeixeCinematico`: cone com `ShaderMaterial`, spotlight e sombra configuráveis. `configurar({ ativo, cor, intensidade })` e `animar(t, intensidade)`.
- `criarShaderAmbiente`: gradiente ciano/âmbar animado, sem mapa externo.
- `criarSombraSuave`: queda gaussiana em shader para contato visual. Complementa, não substitui, shadow maps.
- `criarKitEfeitosCinematicos`: composição conveniente que libera todos os recursos com `dispose()`.

Nos objetos que animam, `t` é tempo absoluto em segundos. As expansões, cores, intensidades, emissões e dimensões são artísticas; não representam distâncias, velocidade do som, iluminação calibrada ou análise de colisão. O shader requer WebGL; a compatibilidade WebGPU não foi validada.

## Som sintético

`criarSonsSinteticos(audioContext, { volume })` retorna cues `onda`, `impacto`, `brilho`, `sopro`, `pulso`, `setVolume` e `dispose`. Chame apenas após interação do usuário para respeitar autoplay. O sintetizador usa osciladores e ruído filtrado gerados em runtime; são efeitos originais digitais, não gravações. O API não aplica limiter de master de vídeo. Ouça, nivele e confira em mais de um dispositivo antes de publicar.

## Demo e testes

- Demonstração integrada: [`projetos/laboratorio-efeitos-3d/`](../../projetos/laboratorio-efeitos-3d/).
- Geometria, parâmetros e descarte: `node "biblioteca de modelos 3D/efeitos/testar.mjs"`.
- Cues Web Audio, sem autoplay, volume e descarte: `node "biblioteca de modelos 3D/efeitos/testar-sons.mjs"`.
- Teste de navegador, ações e layout: `node projetos/laboratorio-efeitos-3d/testar-browser.mjs` com servidor local na porta 8077.

Todos os efeitos permanecem esquemáticos e não devem ser apresentados como dados de sensor, física validada, projeto executivo ou demonstração de segurança.
