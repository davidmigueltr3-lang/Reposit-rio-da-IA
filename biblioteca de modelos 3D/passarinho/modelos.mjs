// Coleção autoral ilustrativa em Three.js; Y para cima. Não representa instalação elétrica real.
import {criarContorno} from '../pessoas/contorno.mjs';
import {criarMaterialFolhagem} from './efeitos.mjs';
const mat=(T,cor)=>new T.MeshStandardMaterial({color:cor,roughness:.8,metalness:0});
function caixa(T,p,d,c,pos,nome=''){let m=new T.Mesh(new T.BoxGeometry(...d),c);m.position.set(...pos);m.name=nome;p.add(m);return m}
function bola(T,p,dim,c,pos,nome=''){let g=new T.SphereGeometry(1,24,16);g.scale(...dim);let m=new T.Mesh(g,c);m.position.set(...pos);m.name=nome;p.add(m);return m}
function barra(T,p,a,b,raio,c,nome=''){a=new T.Vector3(...a);b=new T.Vector3(...b);let d=new T.Vector3().subVectors(b,a),g=new T.CylinderGeometry(raio,raio,d.length(),12),m=new T.Mesh(g,c);m.position.copy(a).add(b).multiplyScalar(.5);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());m.name=nome;p.add(m);return m}
function contornar(T,raiz,o={},espessura=.025){return criarContorno(T,raiz,{espessura:o.espessuraContorno??espessura,ativo:o.contorno!==false});}
/** Casa com frente em +Z, porta/janelas com relevo e telhado inclinado. */
export function criarCasa(T,op={}){
 const r=new T.Group();r.name='casa';const parede=mat(T,op.corParede??'#edcf9e'),telha=mat(T,op.corTelhado??'#bb5242'),mold=mat(T,'#f2e6cb'),vidro=mat(T,'#75b8c3'),madeira=mat(T,'#795045'),escuro=mat(T,'#283841');
 caixa(T,r,[2.5,1.7,1.8],parede,[0,.90,0],'paredes');caixa(T,r,[2.65,.16,1.95],mold,[0,.08,0]);
 const g=new T.Shape();g.moveTo(-1.32,0);g.lineTo(1.32,0);g.lineTo(0,.8);g.closePath();let geom=new T.ExtrudeGeometry(g,{depth:1.9,bevelEnabled:false});geom.translate(0,1.75,-.95);r.add(new T.Mesh(geom,parede));
 for(const s of [-1,1]){let tel=caixa(T,r,[1.57,.14,2.05],telha,[s*.68,2.17,0],'telhado');tel.rotation.z=-s*Math.atan2(.8,1.32)}
 caixa(T,r,[.5,1.1,.07],madeira,[0,.65,.945],'porta');bola(T,r,[.035,.035,.025],mold,[.16,.65,.996],'macaneta');
 for(let x of [-.83,.83]){caixa(T,r,[.59,.64,.075],mold,[x,1.1,.96],'janela');caixa(T,r,[.47,.51,.035],vidro,[x,1.10,1.012]);caixa(T,r,[.035,.52,.025],mold,[x,1.1,1.037]);caixa(T,r,[.47,.035,.025],mold,[x,1.1,1.037]);}
 caixa(T,r,[.32,.75,.32],parede,[-.7,2.42,-.4],'chamine');caixa(T,r,[.39,.09,.39],escuro,[-.7,2.8,-.4]);const contorno=contornar(T,r,op,.035);return {raiz:r,contorno};
}
/** Passarinho ilustrativo, frente +X; asas articuladas e patas na base. */
export function criarPassarinho(T,op={}){
 const r=new T.Group();r.name='passarinho';const modelo=new T.Group();modelo.name='corpo-animado';r.add(modelo);
 const plumagem=mat(T,op.cor??'#da934f'),asaMat=mat(T,op.corAsa??'#a95d39'),bicoMat=mat(T,'#efbd4e'),olho=mat(T,'#131b22'),branco=mat(T,'#fdf8ea');
 bola(T,modelo,[.40,.29,.26],plumagem,[0,.36,0],'corpo');
 // A cabeça é articulada para olhar e bicar; olhos e bico se movem com ela.
 const cabeca=new T.Group();cabeca.name='cabeca';cabeca.position.set(.18,.5,0);modelo.add(cabeca);bola(T,cabeca,[.235,.23,.215],plumagem,[.10,.01,0],'cabeca-malha');
 const bicoTopo=new T.Group(),bicoBaixo=new T.Group();bicoTopo.position.set(.29,-.02,0);bicoBaixo.position.copy(bicoTopo.position);cabeca.add(bicoTopo,bicoBaixo);
 function parteBico(upper){const forma=new T.Shape();forma.moveTo(0,0);forma.lineTo(.19,0);forma.lineTo(0,upper?.075:-.075);forma.closePath();const geom=new T.ExtrudeGeometry(forma,{depth:.13,bevelEnabled:false});geom.translate(0,0,-.065);return new T.Mesh(geom,bicoMat)}
 bicoTopo.add(parteBico(true));bicoBaixo.add(parteBico(false));
 const olhos=[];for(let side of [-1,1]){const grupo=new T.Group();grupo.name='olho';grupo.position.set(.18,.06,side*.196);cabeca.add(grupo);const abertos=new T.Group();grupo.add(abertos);bola(T,abertos,[.053,.053,.025],branco,[0,0,0],'olho');bola(T,abertos,[.025,.027,.015],olho,[.025,0,side*.022],'olho');let linha=caixa(T,grupo,[.08,.010,.016],olho,[.003,0,side*.025],'olho');linha.visible=false;olhos.push({abertos,linha})}
 let cauda=caixa(T,modelo,[.36,.10,.22],asaMat,[-.38,.43,0],'cauda');cauda.rotation.z=-.22;
 const asas=[];for(let side of [-1,1]){let g=new T.Group();g.position.set(-.02,.43,side*.20);modelo.add(g);let m=bola(T,g,[.24,.16,.075],asaMat,[-.07,0,side*.015],'asa');m.rotation.z=-.32;asas.push(g)}
 const patas=[];for(let side of [-1,1]){let g=new T.Group();g.name='pata';g.position.set(.04,.21,side*.115);modelo.add(g);barra(T,g,[0,0,0],[.02,-.15,0],.018,asaMat,'pata');for(let x of [-.025,.04,.10])barra(T,g,[.02,-.15,0],[x-.04,-.185,side*.045],.012,asaMat,'pata');patas.push(g)}
 const contorno=contornar(T,r,op,.014),acoes=['pousado','voando','cantar','olhar','bicar','dormir','pular','andar','limpar','assustado','abrirAsas'];
 function animar(t,acao='pousado'){
  if(!Number.isFinite(t))throw Error('Tempo inválido');if(!acoes.includes(acao))throw Error('Ação inválida: '+acao);
  // Somente o grupo interno muda: a posição e rotação da raiz continuam livres para a cena.
  modelo.position.y=0;modelo.rotation.z=.025*Math.sin(t*2);cabeca.rotation.set(0,0,0);asas[0].rotation.x=.08;asas[1].rotation.x=-.08;for(const p of patas)p.rotation.z=0;bicoTopo.rotation.z=0;bicoBaixo.rotation.z=0;
  let piscar=acao==='dormir'||(acao!=='assustado'&&((t%4+4)%4)<.13);for(const o of olhos){o.abertos.visible=!piscar;o.linha.visible=piscar}
  if(acao==='voando'){asas[0].rotation.x=.75+.65*Math.sin(t*12);asas[1].rotation.x=-.75-.65*Math.sin(t*12);modelo.rotation.z=.06*Math.sin(t*3)}
  else if(acao==='cantar'){let k=Math.max(0,Math.sin(t*10));bicoTopo.rotation.z=.20*k;bicoBaixo.rotation.z=-.26*k;cabeca.rotation.z=.08*Math.sin(t*3)}
  else if(acao==='olhar'){cabeca.rotation.y=.38*Math.sin(t*2.6);cabeca.rotation.z=.12*Math.sin(t*2.6)}
  else if(acao==='bicar'){let k=(1-Math.cos(t*5))/2;cabeca.rotation.z=-.62*k;modelo.rotation.z=-.12*k}
  else if(acao==='dormir'){cabeca.rotation.z=-.20+.015*Math.sin(t);modelo.rotation.z=.015*Math.sin(t)}
  else if(acao==='pular'){let h=Math.max(0,Math.sin(t*5));modelo.position.y=.20*h;asas[0].rotation.x=.35*h;asas[1].rotation.x=-.35*h}
  else if(acao==='andar'){let k=Math.sin(t*7);patas[0].rotation.z=.35*k;patas[1].rotation.z=-.35*k;modelo.position.y=.025*(1+Math.cos(t*14));cabeca.rotation.z=.06*k}
  else if(acao==='limpar'){cabeca.rotation.y=.35;cabeca.rotation.z=-.38+.1*Math.sin(t*4);asas[0].rotation.x=.30}
  else if(acao==='assustado'){asas[0].rotation.x=.65;asas[1].rotation.x=-.65;cabeca.rotation.z=.10*Math.sin(t*8);modelo.position.y=.02*Math.abs(Math.sin(t*8))}
  else if(acao==='abrirAsas'){let k=.5+.5*Math.sin(t*2);asas[0].rotation.x=.3+.7*k;asas[1].rotation.x=-.3-.7*k}
 }
 animar(0);return {raiz:r,modelo,cabeca,bicoTopo,bicoBaixo,olhos,asas,patas,contorno,animar,acoes:[...acoes]};
}
/** Poste estilizado com cruzeta, isoladores e três pontos para prender fios. */
export function criarPoste(T,op={}){
 const r=new T.Group();r.name='poste';const madeira=mat(T,op.cor??'#856957'),ferro=mat(T,'#314650'),ceramica=mat(T,'#e2e6d6');
 let haste=new T.Mesh(new T.CylinderGeometry(.105,.17,4.5,16),madeira);haste.position.y=2.25;r.add(haste);
 caixa(T,r,[1.6,.14,.15],ferro,[0,4.18,0],'cruzeta');barra(T,r,[-.55,4.15,0],[0,3.7,0],.035,ferro);barra(T,r,[.55,4.15,0],[0,3.7,0],.035,ferro);
 const fixacoes=[];for(let x of [-.62,0,.62]){let isol=new T.Mesh(new T.CylinderGeometry(.09,.12,.14,16),ceramica);isol.position.set(x,4.33,0);r.add(isol);let topo=new T.Mesh(new T.CylinderGeometry(.055,.07,.10,16),ceramica);topo.position.set(x,4.45,0);r.add(topo);let p=new T.Object3D();p.position.set(x,4.52,0);r.add(p);fixacoes.push(p)}
 const contorno=contornar(T,r,op,.025);return {raiz:r,fixacoes,contorno};
}
/** Fio curvo entre extremos; as coordenadas são locais à raiz retornada. */
export function criarFio(T,op={}){
 let {inicio=[-3,4.52,0],fim=[3,4.52,0],flecha=.34,cor='#66747a',raio=.035}=op;
 if(!Array.isArray(inicio)||!Array.isArray(fim)||inicio.length!==3||fim.length!==3||![...inicio,...fim,flecha,raio].every(Number.isFinite)||flecha<0||raio<=0)throw Error('Parâmetros de fio inválidos');
 let a=new T.Vector3(...inicio),b=new T.Vector3(...fim);if(a.distanceTo(b)<.001)throw Error('Extremos do fio devem ser distintos');
 let mid=a.clone().add(b).multiplyScalar(.5);mid.y-=flecha*2;let curva=new T.QuadraticBezierCurve3(a,mid,b),r=new T.Group();r.name='fio';r.add(new T.Mesh(new T.TubeGeometry(curva,64,raio,12,false),mat(T,cor)));
 let contorno=contornar(T,r,op,.012);return {raiz:r,curva,contorno,ponto(u){return curva.getPoint(Math.max(0,Math.min(1,u)))}};
}
/** Marcador didático móvel; posição, sentido e cor são ilustrativos, não simulação de corrente. */
export function criarMarcador(T,op={}){let r=new T.Group();r.name='marcador';bola(T,r,[.085,.085,.085],mat(T,op.cor??'#ffd366'),[0,0,0]);let contorno=contornar(T,r,op,.012);return {raiz:r,contorno};}
/** Elemento de cenário genérico que NÃO representa uma ligação de aterramento real. */
export function criarArvore(T,op={}){
 let r=new T.Group();r.name='arvore';let tronco=mat(T,'#85604c'),luz=criarMaterialFolhagem(T,{cor:op.cor??'#60986c'});caixa(T,r,[.24,1.3,.24],tronco,[0,.65,0]);
 // A copa é um grupo articulado: o contorno é filho das malhas e se move junto.
 let copa=new T.Group();copa.name='copa';copa.position.y=1.15;r.add(copa);bola(T,copa,[.72,.65,.65],luz.material,[0,.40,0]);bola(T,copa,[.46,.43,.45],luz.material,[-.44,.28,0]);bola(T,copa,[.43,.43,.43],luz.material,[.43,.33,0]);
 let contorno=contornar(T,r,op,.024);function animar(t,vento=.65){if(!Number.isFinite(t)||!Number.isFinite(vento)||vento<0||vento>2)throw Error('Vento ou tempo inválido');copa.rotation.z=.055*vento*Math.sin(t*1.35);copa.rotation.x=.022*vento*Math.sin(t*.9+.4);luz.animar(t)}animar(0,0);return {raiz:r,copa,contorno,animar,luz};
}
/** Estrutura metálica para comparação visual; NÃO é projeto de aterramento. */
export function criarEstruturaMetalica(T,op={}){
 const r=new T.Group();r.name='estrutura-metalica';const metal=mat(T,op.cor??'#71878b'),escuro=mat(T,'#344b52'),claro=mat(T,'#c7d1cc');
 caixa(T,r,[.75,1.5,.48],metal,[0,.85,0],'gabinete');caixa(T,r,[.64,1.24,.04],claro,[0,.85,.26],'tampa');caixa(T,r,[.07,.18,.06],escuro,[.22,.85,.30],'fecho');
 for(let x of [-.27,.27])caixa(T,r,[.10,.24,.12],escuro,[x,.12,0]);const contorno=contornar(T,r,op,.025);return {raiz:r,contorno};
}
/** Casa urbana de dois andares com laje e varanda, em estilo cartunesco. */
export function criarCasaUrbana(T,op={}){
 const r=new T.Group();r.name='casa-urbana';const parede=mat(T,op.corParede??'#c1d0bd'),det=mat(T,'#f1e3c7'),vidro=mat(T,'#79b6c1'),escuro=mat(T,'#3a555a'),porta=mat(T,'#806152');
 caixa(T,r,[2.35,2.65,1.85],parede,[0,1.37,0]);caixa(T,r,[2.5,.18,2],det,[0,.09,0]);caixa(T,r,[2.48,.18,1.98],det,[0,2.75,0]);
 caixa(T,r,[.52,1,.08],porta,[-.55,.68,.97],'porta');bola(T,r,[.025,.025,.018],det,[-.39,.68,1.03]);
 function janela(x,y){caixa(T,r,[.62,.66,.07],det,[x,y,.96]);caixa(T,r,[.50,.53,.03],vidro,[x,y,1.02]);caixa(T,r,[.035,.53,.02],det,[x,y,1.04]);caixa(T,r,[.5,.035,.02],det,[x,y,1.04])}
 janela(.55,.95);janela(-.58,2.0);janela(.58,2.0);caixa(T,r,[1.72,.10,.37],det,[0,1.52,1.03]);
 caixa(T,r,[1.72,.07,.06],escuro,[0,1.94,1.25]);for(let x of [-.8,-.4,0,.4,.8])caixa(T,r,[.045,.42,.045],escuro,[x,1.73,1.25]);
 let contorno=contornar(T,r,op,.035);return {raiz:r,contorno};
}
