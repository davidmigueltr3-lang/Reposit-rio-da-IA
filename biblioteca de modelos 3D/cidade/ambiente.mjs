// Componentes genéricos de cidade estilizada, independentes de qualquer vídeo.
import {criarContorno} from '../pessoas/contorno.mjs';

const validar=(x,min,max,nome)=>{if(!Number.isFinite(x)||x<min||x>max)throw new RangeError(`${nome}: esperado ${min}–${max}`);return x};
const caixa=(T,g,tam,pos,mat,nome='')=>{let m=new T.Mesh(new T.BoxGeometry(...tam),mat);m.position.set(...pos);m.name=nome;g.add(m);return m};
const esfera=(T,g,tam,pos,mat)=>{let geo=new T.SphereGeometry(1,20,14);geo.scale(...tam);let m=new T.Mesh(geo,mat);m.position.set(...pos);g.add(m);return m};
const material=(T,cor)=>new T.MeshStandardMaterial({color:cor,roughness:.8});
const contornar=(T,grupo,op={},esp=.018)=>criarContorno(T,grupo,{ativo:op.contorno!==false,espessura:op.espessuraContorno??esp});
const haste=(T,g,a,b,raio,mat)=>{let p=new T.Vector3(...a),q=new T.Vector3(...b),d=q.clone().sub(p);let m=new T.Mesh(new T.CylinderGeometry(raio,raio,d.length(),10),mat);m.position.copy(p).add(q).multiplyScalar(.5);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());g.add(m);return m};

/** Material iluminado por luzes reais Three.js, com modulação artística suave opcional. WebGL. */
export function criarMaterialLuz(T,{cor='#6ebf4b',intensidade=.22,velocidade=.4}={}){
 validar(intensidade,0,1,'intensidade');validar(velocidade,0,4,'velocidade');
 const u={tempo:{value:0},intensidade:{value:intensidade},velocidade:{value:velocidade}};
 const mat=new T.MeshStandardMaterial({color:cor,roughness:.85});
 mat.onBeforeCompile=s=>{s.uniforms.tempoLuzCena=u.tempo;s.uniforms.forcaLuzCena=u.intensidade;s.uniforms.velLuzCena=u.velocidade;
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vLuzLocal;').replace('#include <begin_vertex>','#include <begin_vertex>\nvLuzLocal=position;');
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vLuzLocal; uniform float tempoLuzCena; uniform float forcaLuzCena; uniform float velLuzCena;').replace('#include <color_fragment>','#include <color_fragment>\nfloat ondaLuz = 0.5 + 0.5*sin(vLuzLocal.x*0.7 + vLuzLocal.z*0.5 + tempoLuzCena*velLuzCena);\ndiffuseColor.rgb *= 1.0 + forcaLuzCena * (ondaLuz*0.22);');};
 mat.customProgramCacheKey=()=> 'cidade-iluminacao-v1';
 return {material:mat,uniformes:u,animar(t){if(!Number.isFinite(t))throw Error('tempo inválido');u.tempo.value=t},configurar({intensidade:i,velocidade:v}={}){if(i!==undefined)u.intensidade.value=validar(i,0,1,'intensidade');if(v!==undefined)u.velocidade.value=validar(v,0,4,'velocidade')}};
}

/** Cúpula gradiente com halo de sol, sem simulação atmosférica. */
export function criarCeu(T,{topo='#0872cb',horizonte='#75cbe9',sol='#fff1bb',raio=80}={}){
 validar(raio,10,10000,'raio');const u={topo:{value:new T.Color(topo)},horizonte:{value:new T.Color(horizonte)},sol:{value:new T.Color(sol)},direcaoSol:{value:new T.Vector3(-.55,.7,-.4).normalize()}};
 const m=new T.ShaderMaterial({uniforms:u,side:T.BackSide,depthWrite:false,toneMapped:false,vertexShader:`varying vec3 vDir;void main(){vDir=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,fragmentShader:`uniform vec3 topo,horizonte,sol,direcaoSol;varying vec3 vDir;void main(){vec3 d=normalize(vDir);float h=smoothstep(-0.12,0.75,d.y);vec3 cor=mix(horizonte,topo,h);float a=max(dot(d,normalize(direcaoSol)),0.0);cor=mix(cor,sol,pow(a,128.0)*.38+pow(a,8.0)*.10);gl_FragColor=vec4(cor,1.0);#include <colorspace_fragment>
}`.replace(';#include',';\n#include')});
 const raiz=new T.Mesh(new T.SphereGeometry(raio,48,24),m);raiz.name='ceu-gradiente';raiz.frustumCulled=false;raiz.renderOrder=-10;
 return {raiz,material:m,uniformes:u};
}

/** Grama em instâncias, com movimento de vento em shader. */
export function criarGrama(T,{quantidade=1800,largura=18,profundidade=15,semente=128,vento=.7,excluir=()=>false}={}){
 if(!Number.isInteger(quantidade)||quantidade<1||quantidade>30000||!Number.isInteger(semente)||typeof excluir!=='function')throw Error('Parâmetros de grama inválidos');validar(largura,.1,500,'largura');validar(profundidade,.1,500,'profundidade');validar(vento,0,2,'vento');
 let seed=semente>>>0;const rnd=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296};
 // Três lâminas cruzadas por instância, de base comum.
 const verts=[];for(let a of [0,Math.PI/3,2*Math.PI/3]){let dx=Math.cos(a)*.07,dz=Math.sin(a)*.07;verts.push(-dx,0,-dz, dx,0,dz, 0,.34,0)}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.computeVertexNormals();const u={tempo:{value:0},vento:{value:vento}};
 const mat=new T.MeshStandardMaterial({color:'#72ce48',side:T.DoubleSide,roughness:1});mat.onBeforeCompile=s=>{s.uniforms.tempoGrama=u.tempo;s.uniforms.ventoGrama=u.vento;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float tempoGrama; uniform float ventoGrama;').replace('#include <begin_vertex>',`#include <begin_vertex>
#ifdef USE_INSTANCING
float faseGrama=instanceMatrix[3].x*.8+instanceMatrix[3].z*1.1;
transformed.x+=position.y*position.y*ventoGrama*.85*sin(tempoGrama*1.5+faseGrama);
transformed.z+=position.y*position.y*ventoGrama*.3*cos(tempoGrama+faseGrama);
#endif`)};mat.customProgramCacheKey=()=> 'cidade-grama-vento-v1';
 const raiz=new T.InstancedMesh(geo,mat,quantidade);raiz.name='grama-instanciada';let ob=new T.Object3D(),cor=new T.Color(),cores=['#59b83f','#7ad84a','#8bd45a','#48a948'];let n=0;for(let tentativa=0;tentativa<quantidade*25&&n<quantidade;tentativa++){let x=(rnd()-.5)*largura,z=(rnd()-.5)*profundidade;if(excluir(x,z))continue;ob.position.set(x,.015,z);ob.rotation.set(0,rnd()*Math.PI*2,0);ob.scale.setScalar(.55+rnd()*.8);ob.updateMatrix();raiz.setMatrixAt(n,ob.matrix);raiz.setColorAt(n,cor.set(cores[Math.floor(rnd()*cores.length)]));n++}raiz.count=n;raiz.instanceMatrix.needsUpdate=true;if(raiz.instanceColor)raiz.instanceColor.needsUpdate=true;raiz.frustumCulled=false;
 return {raiz,uniformes:u,animar(t){if(!Number.isFinite(t))throw Error('tempo inválido');u.tempo.value=t},configurar({vento:v,ativo}={}){if(v!==undefined)u.vento.value=validar(v,0,2,'vento');if(ativo!==undefined)raiz.visible=!!ativo},descartar(){geo.dispose();mat.dispose()}};
}

/** Nuvem volumétrica 3D. Movimento de deslocamento é opcional e determinístico. */
export function criarNuvem(T,op={}){
 const raiz=new T.Group();raiz.name='nuvem';const branco=material(T,op.cor??'#f6fafa');esfera(T,raiz,[.85,.34,.40],[0,.12,0],branco);esfera(T,raiz,[.40,.37,.36],[-.42,.27,0],branco);esfera(T,raiz,[.48,.49,.43],[.05,.38,0],branco);esfera(T,raiz,[.36,.31,.34],[.52,.25,0],branco);const contorno=contornar(T,raiz,op,.012);let inicio=raiz.position.x;return {raiz,contorno,animar(t,{vento=.3}={}){if(!Number.isFinite(t))throw Error('tempo inválido');validar(vento,0,2,'vento');raiz.position.x=inicio+Math.sin(t*.08)*vento},fixarOrigem(){inicio=raiz.position.x}};
}
/** Rua, calçadas e faixa em geometria 3D. O eixo longitudinal é X. */
export function criarRua(T,{comprimento=18,largura=3.4}={}){
 validar(comprimento,2,500,'comprimento');validar(largura,1,50,'largura');const raiz=new T.Group();raiz.name='rua';let asfalto=material(T,'#5a6870'),calcada=material(T,'#c8c5af'),faixa=material(T,'#fff8dd'),meio=material(T,'#8d9994');
 caixa(T,raiz,[comprimento,.06,largura],[0,.01,0],asfalto);for(const z of [-1,1]){caixa(T,raiz,[comprimento,.13,.9],[0,.045,z*(largura/2+.45)],calcada);caixa(T,raiz,[comprimento,.14,.09],[0,.055,z*(largura/2+.045)],meio)}
 for(let x=-comprimento/2+1;x<comprimento/2;x+=1.7)caixa(T,raiz,[.8,.012,.08],[x,.045,0],faixa);
 for(let z=-largura/2+.28;z<largura/2;z+=.52)caixa(T,raiz,[.7,.014,.28],[2.5,.049,z],faixa);
 return {raiz};
}
/** Banco de praça. */
export function criarBanco(T,op={}){const r=new T.Group();r.name='banco';let wood=material(T,'#ba7746'),metal=material(T,'#3c5154');for(const z of [-.15,.15])caixa(T,r,[1.18,.08,.22],[0,.48,z],wood);for(let y of [.69,.91])caixa(T,r,[1.18,.14,.07],[0,y,-.23],wood);for(const x of [-.45,.45]){caixa(T,r,[.07,.47,.08],[x,.24,-.2],metal);caixa(T,r,[.07,.47,.08],[x,.24,.2],metal);caixa(T,r,[.07,.63,.07],[x,.69,-.24],metal)}let contorno=contornar(T,r,op);return {raiz:r,contorno};}
/** Poste de iluminação de rua, luz visual sem lâmpada física por padrão. */
export function criarLuminaria(T,op={}){const r=new T.Group();r.name='luminaria';let metal=material(T,'#40555c'),luz=new T.MeshStandardMaterial({color:'#ffe9a6',emissive:'#f5c65e',emissiveIntensity:.3});haste(T,r,[0,.1,0],[0,2.7,0],.055,metal);haste(T,r,[0,2.7,0],[.38,2.7,0],.05,metal);caixa(T,r,[.44,.12,.27],[.43,2.65,0],metal);caixa(T,r,[.32,.025,.19],[.43,2.57,0],luz);let contorno=contornar(T,r,op);return {raiz:r,contorno};}
/** Semáforo ilustrativo, as luzes são controláveis mas não simulam trânsito. */
export function criarSemaforo(T,op={}){const r=new T.Group();r.name='semaforo';let metal=material(T,'#354953');haste(T,r,[0,0,0],[0,2.4,0],.045,metal);caixa(T,r,[.35,.83,.26],[0,2.13,0],metal);let lamps=[];for(const [y,c] of [[2.39,'#e5483e'],[2.13,'#f3c444'],[1.87,'#4abd67']]){let m=new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:.1});esfera(T,r,[.103,.103,.025],[0,y,.145],m);lamps.push(m)}let contorno=contornar(T,r,op,.012);return {raiz:r,contorno,definir(luz){if(!['vermelho','amarelo','verde'].includes(luz))throw Error('Luz inválida');lamps.forEach((m,i)=>m.emissiveIntensity=i===['vermelho','amarelo','verde'].indexOf(luz)?.65:.05)}};}
/** Carro com rodas 3D, faróis, cabine e contorno. */
export function criarCarro(T,op={}){const r=new T.Group();r.name='carro';const rodas=[];let car=material(T,op.cor??'#ee704e'),vidro=material(T,'#80cbd9'),borracha=material(T,'#2c4147'),aro=material(T,'#d9e1d7'),luz=material(T,'#ffe9a1');caixa(T,r,[1.65,.42,.78],[0,.47,0],car);caixa(T,r,[.93,.35,.69],[-.05,.82,0],car);caixa(T,r,[.76,.24,.705],[-.06,.83,0],vidro);caixa(T,r,[.09,.26,.73],[-.05,.83,0],car);for(let x of [-.5,.5])for(let z of [-.41,.41]){let w=new T.Mesh(new T.CylinderGeometry(.19,.19,.12,20),borracha);w.rotation.x=Math.PI/2;w.position.set(x,.22,z);r.add(w);rodas.push(w);let disk=new T.Mesh(new T.CylinderGeometry(.095,.095,.13,16),aro);disk.rotation.x=Math.PI/2;disk.position.copy(w.position);r.add(disk);rodas.push(disk)}for(let z of [-.25,.25])caixa(T,r,[.035,.12,.17],[.84,.49,z],luz);let contorno=contornar(T,r,op,.015);return {raiz:r,contorno,rodas};}
/** Prédio genérico: fachada para +Z, janelas em volume. */
export function criarPredio(T,{andares=3,cor='#efc99b',contorno=true}={}){if(!Number.isInteger(andares)||andares<1||andares>12)throw Error('andares deve ser inteiro de 1 a 12');const r=new T.Group();r.name='predio';let parede=material(T,cor),borda=material(T,'#eee8d4'),janela=material(T,'#72bbcd'),porta=material(T,'#6d7c7a'),h=andares*.72+.25;caixa(T,r,[1.8,h,1.38],[0,h/2,0],parede);caixa(T,r,[1.95,.12,1.52],[0,h+.03,0],borda);for(let y=0;y<andares;y++)for(let x of [-.5,0,.5]){if(y===0&&x===0)continue;caixa(T,r,[.35,.43,.055],[x,.48+y*.72,.71],borda);caixa(T,r,[.27,.33,.03],[x,.48+y*.72,.755],janela)}caixa(T,r,[.39,.68,.06],[0,.34,.71],porta);let linha=contornar(T,r,{contorno},.022);return {raiz:r,contorno:linha};}
/** Árvore ornamental com copa articulada. */
export function criarArvoreUrbana(T,op={}){const r=new T.Group();r.name='arvore-urbana';let tronco=material(T,'#90613d'),folha=material(T,op.cor??'#4dab55');haste(T,r,[0,.05,0],[0,1.43,0],.13,tronco);const copa=new T.Group();copa.position.y=1.35;r.add(copa);esfera(T,copa,[.75,.65,.65],[0,.4,0],folha);esfera(T,copa,[.45,.42,.45],[-.48,.22,.02],folha);esfera(T,copa,[.47,.42,.47],[.46,.25,0],folha);let contorno=contornar(T,r,op,.02);return {raiz:r,copa,contorno,animar(t,vento=.7){if(!Number.isFinite(t))throw Error('tempo inválido');validar(vento,0,2,'vento');copa.rotation.z=.035*vento*Math.sin(t*1.1);copa.rotation.x=.015*vento*Math.cos(t*.8)}};}
/** Lixeira de calçada. */
export function criarLixeira(T,op={}){const r=new T.Group();r.name='lixeira';let corpo=material(T,op.cor??'#458b73'),borda=material(T,'#344e49');let m=new T.Mesh(new T.CylinderGeometry(.23,.19,.6,12),corpo);m.position.y=.36;r.add(m);let tampa=new T.Mesh(new T.CylinderGeometry(.25,.25,.07,12),borda);tampa.position.y=.69;r.add(tampa);for(let x of [-.1,.1])caixa(T,r,[.025,.42,.02],[x,.37,.225],borda);let contorno=contornar(T,r,op,.014);return {raiz:r,contorno};}

/** Movimento por um segmento em laço; reposiciona nas pontas, não simula trânsito. */
export function criarMovimentoCarro(carro,{inicio=-9,fim=9,velocidade=1.2,fase=0}={}){
 if(!carro?.raiz?.isObject3D||!Array.isArray(carro.rodas)||![inicio,fim,fase].every(Number.isFinite)||inicio===fim)throw Error('Percurso de carro inválido');
 validar(velocidade,0,20,'velocidade');let vel=velocidade,instanteBase=0,viagemBase=fase,ultimoTempo=0;const comprimento=Math.abs(fim-inicio),sentido=Math.sign(fim-inicio);
 carro.raiz.rotation.y=sentido<0?Math.PI:0;
 return {animar(t){if(!Number.isFinite(t))throw Error('tempo inválido');let viagem=viagemBase+(t-instanteBase)*vel,dist=((viagem%comprimento)+comprimento)%comprimento;ultimoTempo=t;carro.raiz.position.x=inicio+sentido*dist;for(const roda of carro.rodas)roda.rotation.y=-viagem/.19;},configurar({velocidade:v}={}){if(v!==undefined){validar(v,0,20,'velocidade');viagemBase+=(ultimoTempo-instanteBase)*vel;instanteBase=ultimoTempo;vel=v}},get velocidade(){return vel}};
}

/** Shader de luz artística para materiais Standard/Physical em WebGL.
 * Ele reforça as faces voltadas ao sol; as luzes Three.js continuam necessárias.
 * A aplicação é reversível e preserva shaders existentes, inclusive a grama. */
export function criarShaderIluminacao(T,{intensidade=.55,direcao=[-5,9,5],cor='#fff2d2'}={}){
 validar(intensidade,0,1,'intensidade');if(!Array.isArray(direcao)||direcao.length!==3||!direcao.every(Number.isFinite)||Math.hypot(...direcao)<1e-6)throw Error('direção inválida');
 const uniformes={intensidade:{value:intensidade},direcao:{value:new T.Vector3(...direcao).normalize()},cor:{value:new T.Color(cor)}};const aplicados=new Map();
 function aplicar(raiz){if(!raiz?.isObject3D)throw Error('raiz inválida');let total=0;raiz.traverse(obj=>{if(!obj.isMesh||obj.userData.eContorno)return;for(const mat of Array.isArray(obj.material)?obj.material:[obj.material]){if(!mat||!(mat.isMeshStandardMaterial||mat.isMeshPhysicalMaterial)||aplicados.has(mat))continue;const anterior=mat.onBeforeCompile,chaveAnterior=mat.customProgramCacheKey,chave=mat.customProgramCacheKey();
  mat.onBeforeCompile=function(shader,renderer){anterior.call(this,shader,renderer);shader.uniforms.forcaSolCidade=uniformes.intensidade;shader.uniforms.dirSolCidade=uniformes.direcao;shader.uniforms.corSolCidade=uniformes.cor;
   shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying float vSolCidade; uniform vec3 dirSolCidade;').replace('#include <defaultnormal_vertex>',`#include <defaultnormal_vertex>
vec3 direcaoCameraCidade = (viewMatrix * vec4(dirSolCidade, 0.0)).xyz;
vSolCidade = max(dot(normalize(transformedNormal), normalize(direcaoCameraCidade)), 0.0);`);
   shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nvarying float vSolCidade; uniform float forcaSolCidade; uniform vec3 corSolCidade;').replace('#include <color_fragment>',`#include <color_fragment>
float brilhoSolCidade = forcaSolCidade * vSolCidade;
diffuseColor.rgb *= 1.0 + brilhoSolCidade * 0.32;
diffuseColor.rgb *= mix(vec3(1.0), corSolCidade, brilhoSolCidade * 0.35);`);
  };mat.customProgramCacheKey=()=>chave+'|cidade-sol-v1';mat.needsUpdate=true;aplicados.set(mat,{anterior,chaveAnterior});total++}});return total}
 function configurar({intensidade:i,direcao:d,cor:c}={}){if(i!==undefined)uniformes.intensidade.value=validar(i,0,1,'intensidade');if(d!==undefined){if(!Array.isArray(d)||d.length!==3||!d.every(Number.isFinite)||Math.hypot(...d)<1e-6)throw Error('direção inválida');uniformes.direcao.value.set(...d).normalize()}if(c!==undefined)uniformes.cor.value.set(c)}
 function descartar(){for(const [mat,v] of aplicados){mat.onBeforeCompile=v.anterior;mat.customProgramCacheKey=v.chaveAnterior;mat.needsUpdate=true}aplicados.clear()}
 return {uniformes,aplicar,configurar,descartar};
}
