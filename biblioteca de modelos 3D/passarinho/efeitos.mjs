// Efeitos ilustrativos para a coleção; determinísticos para render por tempo.
// Folhas/brisa não representam comportamento aerodinâmico real.
export function criarMaterialFolhagem(T,{cor='#60986c',intensidade=.025}={}){
 if(!Number.isFinite(intensidade)||intensidade<0||intensidade>.1)throw new RangeError('Intensidade de luz entre 0 e 0.1');
 const tempo={value:0},forca={value:intensidade};
 const material=new T.MeshStandardMaterial({color:cor,roughness:.85,metalness:0});
 material.onBeforeCompile=shader=>{
  shader.uniforms.tempoBrisa=tempo;shader.uniforms.luzBrisa=forca;
  shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 localBrisa;').replace('#include <begin_vertex>','#include <begin_vertex>\nlocalBrisa = position;');
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nuniform float tempoBrisa; uniform float luzBrisa; varying vec3 localBrisa;').replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb *= 1.0 + luzBrisa * sin(tempoBrisa * 1.15 + localBrisa.y * 3.0 + localBrisa.x * 2.0);');
 };
 material.customProgramCacheKey=()=> 'folhagem-luz-brisa-v1';
 function animar(t){if(!Number.isFinite(t))throw Error('Tempo inválido');tempo.value=t}
 function configurar({intensidade:i}={}){if(i!==undefined){if(!Number.isFinite(i)||i<0||i>.1)throw new RangeError('Intensidade de luz entre 0 e 0.1');forca.value=i}}
 return {material,animar,configurar,uniformes:{tempo,forca}};
}

/** Partículas de poeira/folhas: sprites na GPU, distribuídas em volume local. */
export function criarParticulasBrisa(T,{quantidade=90,largura=9,altura=5,profundidade=7,semente=21,forca=.65,cor='#c6d9a1',opacidade=.50,pixelRatio=1}={}){
 if(!Number.isInteger(quantidade)||quantidade<1||quantidade>2000||![largura,altura,profundidade].every(x=>Number.isFinite(x)&&x>0)||!Number.isInteger(semente)||!Number.isFinite(forca)||forca<0||forca>2||!Number.isFinite(opacidade)||opacidade<0||opacidade>1||!Number.isFinite(pixelRatio)||pixelRatio<=0)throw Error('Parâmetros de partículas inválidos');
 let seed=semente>>>0;const rnd=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296};
 const pos=[],dados=[];for(let i=0;i<quantidade;i++){pos.push((rnd()-.5)*largura,rnd()*altura,(rnd()-.5)*profundidade);dados.push(.5+rnd()*.65,rnd()*6.283, .7+rnd()*.7)}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('dadosBrisa',new T.Float32BufferAttribute(dados,3));
 const uniforms={tempo:{value:0},forca:{value:forca},largura:{value:largura},altura:{value:altura},cor:{value:new T.Color(cor)},opacidade:{value:opacidade},pixelRatio:{value:pixelRatio}};
 const material=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,vertexShader:`
  uniform float tempo,forca,largura,altura,pixelRatio; attribute vec3 dadosBrisa; varying float vPulso;
  void main(){
   vec3 p=position; float f=dadosBrisa.y; float t=tempo;
   p.x=mod(p.x+largura*.5+t*forca*dadosBrisa.x,largura)-largura*.5;
   p.y=clamp(p.y+forca*.09*sin(t*1.1+f),.03,altura);p.z+=forca*.12*sin(t*.7+f);
   vec4 mv=modelViewMatrix*vec4(p,1.0);gl_Position=projectionMatrix*mv;
   gl_PointSize=clamp((34.0*dadosBrisa.z*pixelRatio)/max(1.0,-mv.z),2.0,18.0);
   vPulso=.65+.35*sin(t*1.2+f);
  }`,fragmentShader:`
  uniform vec3 cor;uniform float opacidade;varying float vPulso;
  void main(){vec2 uv=gl_PointCoord-vec2(.5);float d=length(vec2(uv.x*1.35,uv.y));float a=(1.0-smoothstep(.30,.49,d))*opacidade*vPulso;if(a<.01)discard;gl_FragColor=vec4(cor,a);}
 `});
 const raiz=new T.Points(geo,material);raiz.name='particulas-brisa';raiz.frustumCulled=false;
 function animar(t){if(!Number.isFinite(t))throw Error('Tempo inválido');uniforms.tempo.value=t}
 function configurar({ativo,forca:f,opacidade:o}={}){if(ativo!==undefined)raiz.visible=!!ativo;if(f!==undefined){if(!Number.isFinite(f)||f<0||f>2)throw Error('Força inválida');uniforms.forca.value=f}if(o!==undefined){if(!Number.isFinite(o)||o<0||o>1)throw Error('Opacidade inválida');uniforms.opacidade.value=o}}
 return {raiz,animar,configurar,uniformes:uniforms,descartar(){geo.dispose();material.dispose()}};
}

/** Marcações de movimento explicativas, NÃO simulação de elétrons ou velocidade real. */
export function criarFluxoIlustrativo(T,fio,{quantidade=4,velocidade=.12,cor='#f5c35c'}={}){
 if(!fio?.raiz?.isObject3D||typeof fio.ponto!=='function'||!Number.isInteger(quantidade)||quantidade<1||quantidade>20||!Number.isFinite(velocidade))throw Error('Parâmetros de fluxo inválidos');
 const raiz=new T.Group(),geo=new T.SphereGeometry(.055,12,8),mat=new T.MeshBasicMaterial({color:cor}),pontos=[];raiz.name='fluxo-ilustrativo';
 for(let i=0;i<quantidade;i++){let p=new T.Mesh(geo,mat);raiz.add(p);pontos.push(p)}fio.raiz.add(raiz);
 function animar(t){if(!Number.isFinite(t))throw Error('Tempo inválido');for(let i=0;i<pontos.length;i++){const u=((t*velocidade+i/pontos.length)%1+1)%1;pontos[i].position.copy(fio.ponto(u))}}
 animar(0);return {raiz,pontos,animar,descartar(){fio.raiz.remove(raiz);geo.dispose();mat.dispose()}};
}
