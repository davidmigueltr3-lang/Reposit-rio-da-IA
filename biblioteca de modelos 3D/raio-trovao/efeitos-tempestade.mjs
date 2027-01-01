// Peças autorais para composição didática. Escala, velocidades e brilho são ilustrativos.
import {criarContorno} from '../pessoas/contorno.mjs';
const validar=(n,a,b,nome)=>{if(!Number.isFinite(n)||n<a||n>b)throw new RangeError(`${nome}: esperado ${a}–${b}`);return n};
const caixa=(T,g,d,p,m)=>{const o=new T.Mesh(new T.BoxGeometry(...d),m);o.position.set(...p);g.add(o);return o};
const esfera=(T,g,d,p,m)=>{const geo=new T.SphereGeometry(1,22,16);geo.scale(...d);const o=new T.Mesh(geo,m);o.position.set(...p);g.add(o);return o};
const mat=(T,c)=>new T.MeshStandardMaterial({color:c,roughness:.86});
function rng(seed){let s=seed>>>0;return ()=>{s=(1664525*s+1013904223)>>>0;return s/4294967296}}
function segmento(T,p,a,b,r,m){let v=new T.Vector3().subVectors(b,a),o=new T.Mesh(new T.CylinderGeometry(r*.72,r,v.length(),8),m);o.position.copy(a).add(b).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());p.add(o);return o}

/** Céu de tempestade; o clarão fica limitado e não ocupa a tela de branco. */
export function criarCeuTempestade(T,{raio=80,topo='#263b5a',horizonte='#728797'}={}){
 validar(raio,10,10000,'raio');const uniformes={topo:{value:new T.Color(topo)},horizonte:{value:new T.Color(horizonte)},clarão:{value:0}};
 const material=new T.ShaderMaterial({uniforms:uniformes,side:T.BackSide,depthWrite:false,toneMapped:false,vertexShader:`varying vec3 vCeu;void main(){vCeu=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`uniform vec3 topo,horizonte;uniform float clarão;varying vec3 vCeu;void main(){float h=smoothstep(-.18,.8,normalize(vCeu).y);vec3 c=mix(horizonte,topo,h);c=mix(c,vec3(.55,.70,.86),clarão*.24);gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}`});
 // GLSL ES identifiers must be ASCII, regardless of JS property names.
 material.fragmentShader=material.fragmentShader.replaceAll('clarão','clarao');uniformes.clarao=uniformes.clarão;delete uniformes.clarão;
 const raiz=new T.Mesh(new T.SphereGeometry(raio,40,20),material);raiz.name='ceu-tempestade';raiz.frustumCulled=false;raiz.renderOrder=-10;
 return {raiz,material,uniformes,iluminar(v){uniformes.clarao.value=validar(v,0,1,'clarão')}};
}

/** Nuvem carregada feita de volumes, com linhas de contorno. */
export function criarNuvemTempestade(T,{cor='#596979',contorno=true}={}){
 const raiz=new T.Group();raiz.name='nuvem-tempestade';const cinza=mat(T,cor),escuro=mat(T,'#435664'),claro=mat(T,'#738394');
 esfera(T,raiz,[2.35,.42,.76],[0,0,0],escuro);for(const [x,y,z,s,c] of [[-1.5,.24,0,.7,cinza],[-.75,.46,.02,.9,claro],[.12,.62,-.1,1.05,cinza],[.95,.44,.04,.85,claro],[1.65,.20,0,.62,cinza]])esfera(T,raiz,[s,s*.66,s*.65],[x,y,z],c);
 const borda=criarContorno(T,raiz,{ativo:contorno,espessura:.018});return {raiz,contorno:borda,animar(t,vento=.5){if(!Number.isFinite(t))throw Error('tempo inválido');validar(vento,0,2,'vento');raiz.rotation.z=.014*vento*Math.sin(t*.8)}};
}

/** Raio ramificado construído em malhas 3D; horários e formato não são simulação física. */
export function criarRaio(T,{altura=5.5,semente=43,cor='#fff6c5',ramificacoes=4}={}){
 validar(altura,.2,100,'altura');if(!Number.isInteger(semente)||!Number.isInteger(ramificacoes)||ramificacoes<0||ramificacoes>12)throw Error('Parâmetros de raio inválidos');const aleatorio=rng(semente),raiz=new T.Group();raiz.name='raio';
 const brilho=new T.MeshBasicMaterial({color:cor,transparent:true,opacity:1,depthWrite:false}),borda=new T.MeshBasicMaterial({color:'#cceaff',transparent:true,opacity:.22,depthWrite:false,blending:T.AdditiveBlending});const principal=[],trechos=[],n=10;
 for(let i=0;i<=n;i++){let u=i/n;principal.push(new T.Vector3(i===0||i===n?0:(aleatorio()-.5)*.48, -altura*u, i===0||i===n?0:(aleatorio()-.5)*.32));}
 function unir(a,b,escala=1){segmento(T,raiz,a,b,.032*escala,brilho);segmento(T,raiz,a,b,.085*escala,borda);trechos.push([a.clone(),b.clone()])}
 for(let i=0;i<n;i++)unir(principal[i],principal[i+1]);
 for(let j=0;j<ramificacoes;j++){let i=2+Math.floor(aleatorio()*6),p=principal[i].clone(),lado=aleatorio()<.5?-1:1;for(let k=0;k<2;k++){let q=p.clone().add(new T.Vector3(lado*(.3+aleatorio()*.38),-.35-aleatorio()*.48,(aleatorio()-.5)*.3));unir(p,q,.54);p=q}}
 const luz=new T.PointLight('#c6dfff',0,11,1.5);luz.position.set(0,-altura*.52,0);raiz.add(luz);
 function intensidade(t){if(!Number.isFinite(t))throw Error('tempo inválido');const pulso=(inicio,fim)=>{let u=(t-inicio)/(fim-inicio);return u<0||u>1?0:Math.sin(Math.PI*u)};return Math.max(pulso(.04,.22),.75*pulso(.28,.42));}
 function animar(t){let k=intensidade(t);raiz.visible=k>.005;brilho.opacity=k;borda.opacity=k*.22;luz.intensity=k*4;return k}animar(-1);return {raiz,luz,trechos,principal,animar,intensidade};
}

/** Onda sonora representada por cascas esféricas; tamanho/tempo são didáticos. */
export function criarOndasSonoras(T,{cor='#84dfff',velocidade=1.25,duracao=3.8,quantidade=3}={}){
 validar(velocidade,.01,20,'velocidade');validar(duracao,.1,20,'duração');if(!Number.isInteger(quantidade)||quantidade<1||quantidade>8)throw Error('quantidade inválida');const raiz=new T.Group();raiz.name='ondas-sonoras-ilustrativas';const geo=new T.SphereGeometry(1,40,24),ondas=[];
 for(let i=0;i<quantidade;i++){const u={cor:{value:new T.Color(cor)},opacidade:{value:0}};const material=new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,side:T.FrontSide,vertexShader:`varying vec3 nVista;varying vec3 pVista;void main(){vec4 p=modelViewMatrix*vec4(position,1.0);pVista=p.xyz;nVista=normalize(normalMatrix*normal);gl_Position=projectionMatrix*p;}`,fragmentShader:`uniform vec3 cor;uniform float opacidade;varying vec3 nVista;varying vec3 pVista;void main(){float borda=pow(1.0-abs(dot(normalize(nVista),normalize(-pVista))),2.5);gl_FragColor=vec4(cor,borda*opacidade);\n#include <colorspace_fragment>\n}`});let m=new T.Mesh(geo,material);m.visible=false;raiz.add(m);ondas.push({malha:m,uniformes:u})}
 function animar(t){if(!Number.isFinite(t))throw Error('tempo inválido');ondas.forEach((o,i)=>{let u=t-i*.38;o.malha.visible=u>=0&&u<duracao;if(o.malha.visible){o.malha.scale.setScalar(.28+u*velocidade);o.uniformes.opacidade.value=.72*(1-u/duracao)}})}animar(-1);return {raiz,ondas,animar,descartar(){geo.dispose();for(const o of ondas)o.malha.material.dispose()}};
}

/** Chuva como pontos alongados em GPU. */
export function criarChuva(T,{quantidade=650,largura=15,altura=8,profundidade=8,semente=19,velocidade=3.2,excluir=()=>false}={}){
 if(!Number.isInteger(quantidade)||quantidade<1||quantidade>10000||!Number.isInteger(semente)||typeof excluir!=='function')throw Error('Parâmetros de chuva inválidos');for(const x of [largura,altura,profundidade])validar(x,.1,200,'dimensão');validar(velocidade,0,30,'velocidade');let r=rng(semente),pos=[],dados=[];for(let tent=0;tent<quantidade*30&&dados.length<quantidade*2;tent++){let x=(r()-.5)*largura,z=(r()-.5)*profundidade;if(excluir(x,z))continue;pos.push(x,r()*altura,z);dados.push(.7+r()*.7,r()*6.28)}const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('gota',new T.Float32BufferAttribute(dados,2));const uniformes={tempo:{value:0},altura:{value:altura},velocidade:{value:velocidade},opacidade:{value:.42}};
 const material=new T.ShaderMaterial({uniforms:uniformes,transparent:true,depthWrite:false,vertexShader:`uniform float tempo,altura,velocidade;attribute vec2 gota;void main(){vec3 p=position;p.y=mod(position.y-tempo*velocidade*gota.x+altura*1000.,altura);p.x+=sin(tempo*.7+gota.y)*.08;vec4 v=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=clamp(90./max(1.,-v.z),3.,13.);}`,fragmentShader:`uniform float opacidade;void main(){vec2 p=gl_PointCoord-vec2(.5);float a=(1.-smoothstep(.05,.20,abs(p.x)))*(1.-smoothstep(.33,.49,abs(p.y)));if(a<.01)discard;gl_FragColor=vec4(.72,.84,.95,a*opacidade);}`});let raiz=new T.Points(geo,material);raiz.frustumCulled=false;raiz.name='chuva';return {raiz,uniformes,animar(t){if(!Number.isFinite(t))throw Error('tempo inválido');uniformes.tempo.value=t},configurar({ativo,velocidade:v}={}){if(ativo!==undefined)raiz.visible=!!ativo;if(v!==undefined)uniformes.velocidade.value=validar(v,0,30,'velocidade')},descartar(){geo.dispose();material.dispose()}};
}

/** Casa em corte, para mostrar um observador já em abrigo. Frente aberta em +Z. */
export function criarAbrigo(T,{contorno=true}={}){
 const raiz=new T.Group();raiz.name='abrigo-em-corte';const parede=mat(T,'#e9c59b'),madeira=mat(T,'#a36248'),vidro=mat(T,'#a7d5dc'),fundo=mat(T,'#d8d7bc'),escuro=mat(T,'#52656b');
 caixa(T,raiz,[3.5,.15,2.5],[0,.05,0],madeira);caixa(T,raiz,[3.5,2.6,.14],[0,1.35,-1.18],parede);caixa(T,raiz,[.14,2.6,2.4],[-1.68,1.35,0],parede);caixa(T,raiz,[.14,2.6,2.4],[1.68,1.35,0],parede);caixa(T,raiz,[3.7,.16,2.6],[0,2.69,0],madeira);for(const x of [-1.62,1.62])caixa(T,raiz,[.08,2.48,.08],[x,1.37,1.17],madeira);caixa(T,raiz,[3.18,.08,.08],[0,2.59,1.17],madeira);
 caixa(T,raiz,[1.05,.85,.035],[.7,1.66,-1.095],fundo);caixa(T,raiz,[.88,.68,.035],[.7,1.66,-1.065],vidro);caixa(T,raiz,[.04,.68,.035],[.7,1.66,-1.035],fundo);caixa(T,raiz,[.88,.04,.035],[.7,1.66,-1.035],fundo);
 caixa(T,raiz,[.75,.08,.44],[-.82,.72,-.65],madeira);for(let x of [-1.12,-.52])for(let z of [-.8,-.5])caixa(T,raiz,[.06,.72,.06],[x,.36,z],escuro);
 const linha=criarContorno(T,raiz,{ativo:contorno,espessura:.022});return {raiz,contorno:linha};
}

/** Relógio didático 3D com ponteiro giratório, sem medidas temporais implícitas. */
export function criarRelogio3D(T,{contorno=true}={}){
 const raiz=new T.Group();raiz.name='relogio';const borda=mat(T,'#344e5f'),face=mat(T,'#f8f3df'),risco=mat(T,'#364f5b'),ponteiro=mat(T,'#ef784e');let corpo=new T.Mesh(new T.CylinderGeometry(.58,.58,.1,40),borda);corpo.rotation.x=Math.PI/2;raiz.add(corpo);let frente=new T.Mesh(new T.CylinderGeometry(.49,.49,.11,40),face);frente.rotation.x=Math.PI/2;raiz.add(frente);
 for(let i=0;i<12;i++){let ang=i*Math.PI/6,o=caixa(T,raiz,[.035,.095,.025],[Math.sin(ang)*.39,Math.cos(ang)*.39,.065],risco);o.rotation.z=-ang}const agulha=new T.Group();agulha.position.z=.10;caixa(T,agulha,[.035,.34,.025],[0,.15,0],ponteiro);raiz.add(agulha);const linha=criarContorno(T,raiz,{ativo:contorno,espessura:.012});return {raiz,agulha,contorno:linha,animar(t){if(!Number.isFinite(t))throw Error('tempo inválido');agulha.rotation.z=-t*Math.PI/30}};
}

/** Marcador móvel de luz. Sua duração e dimensão são exageradas para visualização. */
export function criarPulsoLuz(T,{inicio=[0,4,0],fim=[4,2,0],duracao=.7,cor='#ffe589'}={}){
 if(![inicio,fim].every(v=>Array.isArray(v)&&v.length===3&&v.every(Number.isFinite)))throw Error('Pontos inválidos');validar(duracao,.01,20,'duração');const a=new T.Vector3(...inicio),b=new T.Vector3(...fim);if(a.distanceTo(b)<.001)throw Error('Pontos devem ser distintos');const raiz=new T.Group();raiz.name='pulso-luz-ilustrativo';const núcleo=new T.MeshBasicMaterial({color:cor}),halo=new T.MeshBasicMaterial({color:cor,transparent:true,opacity:.18,depthWrite:false,blending:T.AdditiveBlending});esfera(T,raiz,[.1,.1,.1],[0,0,0],núcleo);esfera(T,raiz,[.22,.22,.22],[0,0,0],halo);function animar(t){if(!Number.isFinite(t))throw Error('tempo inválido');raiz.visible=t>=0&&t<=duracao;if(raiz.visible)raiz.position.copy(a).lerp(b,t/duracao)}animar(-1);return {raiz,animar};
}

/** Brilho quente no canal: é uma alegoria do aquecimento do ar, não temperatura real. */
export function criarArAquecido(T,{altura=5.5,raio=.20,cor='#ffb76a',caminho}={}){
 validar(altura,.2,100,'altura');validar(raio,.03,4,'raio');const uniformes={cor:{value:new T.Color(cor)},opacidade:{value:0}};
 const material=new T.ShaderMaterial({uniforms:uniformes,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,vertexShader:`varying vec2 vUv;varying vec3 vNorm;varying vec3 vPos;void main(){vUv=uv;vec4 p=modelViewMatrix*vec4(position,1.);vPos=p.xyz;vNorm=normalize(normalMatrix*normal);gl_Position=projectionMatrix*p;}`,fragmentShader:`uniform vec3 cor;uniform float opacidade;varying vec2 vUv;varying vec3 vNorm;varying vec3 vPos;void main(){float borda=pow(1.-abs(dot(normalize(vNorm),normalize(-vPos))),1.7);float fade=smoothstep(0.,.15,vUv.y)*(1.-smoothstep(.86,1.,vUv.y));gl_FragColor=vec4(cor,borda*fade*opacidade);\n#include <colorspace_fragment>\n}`});const raiz=new T.Group();raiz.name='ar-aquecido-ilustrativo';let pontos=caminho??[new T.Vector3(0,0,0),new T.Vector3(0,-altura,0)];if(!Array.isArray(pontos)||pontos.length<2||pontos.some(p=>!p?.isVector3||![p.x,p.y,p.z].every(Number.isFinite)))throw Error('Caminho inválido');for(let i=1;i<pontos.length;i++){if(pontos[i].distanceTo(pontos[i-1])<1e-6)throw Error('Pontos repetidos no caminho');segmento(T,raiz,pontos[i-1],pontos[i],raio,material)}function animar(t){if(!Number.isFinite(t))throw Error('tempo inválido');raiz.visible=t>=0&&t<1.8;uniformes.opacidade.value=raiz.visible?.34*Math.exp(-t*1.7):0}animar(-1);return {raiz,material,uniformes,animar};
}

/** Régua 3D genérica para uma comparação de distância; sem valor ou escala implícita. */
export function criarReguaDistancia(T,{comprimento=4,contorno=true}={}){
 validar(comprimento,.5,40,'comprimento');const raiz=new T.Group();raiz.name='regua-distancia';const linha=mat(T,'#e5f0e9'),marca=mat(T,'#405b69'),destaque=mat(T,'#efc75c');caixa(T,raiz,[comprimento,.08,.13],[comprimento/2,.12,0],linha);for(let i=0;i<=6;i++)caixa(T,raiz,[.045,i%3===0?.27:.16,.15],[comprimento*i/6,.23,0],marca);const cursor=new T.Group();esfera(T,cursor,[.12,.12,.12],[0,.32,0],destaque);raiz.add(cursor);const borda=criarContorno(T,raiz,{ativo:contorno,espessura:.012});return {raiz,cursor,contorno:borda,definir(u){validar(u,0,1,'progresso');cursor.position.x=u*comprimento}};
}

/** Ondas de diversos pontos do canal para ilustrar a chegada em instantes diferentes. */
export function criarOndasCanal(T,{pontos=[[0,0,0],[0,1,0],[0,2,0]],...op}={}){
 if(!Array.isArray(pontos)||pontos.length<1||pontos.length>8||pontos.some(p=>!Array.isArray(p)||p.length!==3||!p.every(Number.isFinite)))throw Error('Pontos do canal inválidos');const raiz=new T.Group();raiz.name='ondas-do-canal';const emissores=pontos.map(p=>{let o=criarOndasSonoras(T,op);o.raiz.position.set(...p);raiz.add(o.raiz);return o});return {raiz,emissores,animar(t){for(const o of emissores)o.animar(t)},descartar(){for(const o of emissores)o.descartar()}};
}
