// Modelos autorais parametrizados para Three.js. Y é altura, X é comprimento.
// Cada função devolve { raiz, ...peças animáveis }; escalas são ilustrativas.
function material(T, cor, extra={}) { return new T.MeshStandardMaterial({color:cor,roughness:.72,metalness:.08,...extra}); }
function caixa(T,pai,dim,mat,pos=[0,0,0], nome='') {
 const m=new T.Mesh(new T.BoxGeometry(...dim),mat); m.position.set(...pos);m.name=nome;m.castShadow=true;m.receiveShadow=true;pai.add(m);return m;
}
function cilindro(T,pai,raio,altura,mat,pos=[0,0,0],segmentos=16){
 const m=new T.Mesh(new T.CylinderGeometry(raio,raio,altura,segmentos),mat);m.position.set(...pos);m.castShadow=true;m.receiveShadow=true;pai.add(m);return m;
}
function casco(T, comprimento, boca, altura, mat) {
 // Casco fechado com proa afilada; a popa, laterais e fundo são faces reais.
 const L=comprimento/2, W=boca/2;
 const p=[[-L,altura, -W*.72],[-L,altura,W*.72],[L*.55,altura,W],[L,altura,0],[L*.55,altura,-W],[-L*.88,0,-W*.48],[-L*.88,0,W*.48],[L*.48,0,W*.62],[L*.85,0,0],[L*.48,0,-W*.62]];
 const faces=[[0,1,2],[0,2,3],[0,3,4],[5,9,8],[5,8,7],[5,7,6],[0,5,6],[0,6,1],[1,6,7],[1,7,2],[2,7,8],[2,8,3],[3,8,9],[3,9,4],[4,9,5],[4,5,0]];
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p.flat(),3));g.setIndex(faces.flat());g.computeVertexNormals();const mesh=new T.Mesh(g,mat);mesh.castShadow=true;mesh.receiveShadow=true;return mesh;
}
function janela(T,pai,x,y,z,w,h,cor){return caixa(T,pai,[w,h,.025],cor,[x,y,z]);}
function corrimao(T,pai,L,W,y,metal){
 for(const z of [-W/2,W/2]){caixa(T,pai,[L,.045,.045],metal,[0,y+.29,z]);for(let i=0;i<11;i++)caixa(T,pai,[.035,.3,.035],metal,[-L/2+i*L/10,y+.15,z]);}
}
export function criarNavio(T,{corCasco='#b63e34',corCabine='#f3efe3'}={}) {
 const raiz=new T.Group();raiz.name='navio-carga';const cascoMat=material(T,corCasco),escuro=material(T,'#223642'),deck=material(T,'#5e7376'),branco=material(T,corCabine),metal=material(T,'#d6dbd6'),janelaMat=material(T,'#75b5c6',{metalness:.15,roughness:.28}),amarelo=material(T,'#e8b748');
 raiz.add(casco(T,10,2.7,1.05,cascoMat));caixa(T,raiz,[8.7,.11,2.35],deck,[-.35,1.08,0]);caixa(T,raiz,[8.9,.13,2.3],escuro,[-.35,.15,0]);
 // Pilha de contentores, com vincos em cada lateral.
 const cores=['#d58b41','#3b818c','#a74e44','#dbb153','#688d75'];
 for(let col=0;col<4;col++)for(let z of [-.54,.54])for(let nivel=0;nivel<2;nivel++){
  let x=-.7+col*1.5,y=1.38+nivel*.51;const mat=material(T,cores[(col+nivel+(z>0?1:0))%cores.length]);caixa(T,raiz,[1.35,.47,.98],mat,[x,y,z]);
  for(let k=-3;k<=3;k++)caixa(T,raiz,[.025,.4,.012],escuro,[x+k*.16,y,z+(z>0?.497:-.497)]);
 }
 // Superestrutura com janelas dos dois lados, chaminé, mastro e radar.
 caixa(T,raiz,[1.45,1.38,1.8],branco,[-3.65,1.82,0]);caixa(T,raiz,[1.65,.17,2],escuro,[-3.65,2.55,0]);caixa(T,raiz,[1.58,.12,1.94],branco,[-3.65,2.65,0]);
 for(const side of [-1,1])for(let i=0;i<4;i++)janela(T,raiz,-4.15+i*.32,2.22,side*.913,.22,.30,janelaMat);
 caixa(T,raiz,[.035,.30,1.4],janelaMat,[-2.91,2.22,0]);caixa(T,raiz,[.48,.65,.48],amarelo,[-4.1,3.0,-.48]);caixa(T,raiz,[.51,.12,.51],escuro,[-4.1,3.35,-.48]);
 const radar=new T.Group();radar.position.set(-3.3,2.72,0);raiz.add(radar);cilindro(T,radar,.04,.65,metal,[0,.32,0]);caixa(T,radar,[.9,.055,.08],branco,[0,.66,0]);
 corrimao(T,raiz,8.2,2.25,1.14,metal);for(let x of [-4.3,3.7])for(let z of [-.7,.7])cilindro(T,raiz,.11,.18,escuro,[x,1.2,z]);
 return {raiz,radar,animar(t){radar.rotation.y=t*2;}};
}
export function criarRebocador(T,{corCasco='#cf5944'}={}){
 const raiz=new T.Group();raiz.name='rebocador';const red=material(T,corCasco),black=material(T,'#243840'),cream=material(T,'#f5eee0'),glass=material(T,'#72bccd',{roughness:.3}),yellow=material(T,'#efb53c'),steel=material(T,'#aeb8b8');
 raiz.add(casco(T,4,1.85,.7,red));caixa(T,raiz,[3.2,.12,1.5],black,[-.2,.76,0]);caixa(T,raiz,[1.25,.75,1.05],cream,[-.35,1.18,0]);caixa(T,raiz,[1.4,.12,1.2],black,[-.35,1.6,0]);
 for(const z of [-.54,.54])for(let i=0;i<3;i++)janela(T,raiz,-.76+i*.37,1.28,z,.28,.30,glass);
 caixa(T,raiz,[.025,.35,.8],glass,[.29,1.27,0]);caixa(T,raiz,[.3,.65,.3],yellow,[-1.1,1.88,0]);cilindro(T,raiz,.035,.9,steel,[.1,2.03,0]);
 for(const z of [-.83,.83])for(let i=0;i<5;i++){const f=cilindro(T,raiz,.17,.12,black,[-1.45+i*.66,.56,z]);f.rotation.x=Math.PI/2;}
 const guincho=new T.Group();guincho.position.set(-1.4,.93,0);raiz.add(guincho);let carretel=cilindro(T,guincho,.18,.5,steel);carretel.rotation.x=Math.PI/2;caixa(T,guincho,[.38,.07,.7],yellow,[0,-.18,0]);
 return {raiz,guincho,animar(t){carretel.rotation.y=t*1.4;raiz.rotation.z=.025*Math.sin(t*1.7);}};
}
export function criarCarro(T,{cor='#df4c43'}={}){
 const raiz=new T.Group();raiz.name='carro';const paint=material(T,cor,{metalness:.25,roughness:.36}),dark=material(T,'#1b2932'),glass=material(T,'#8fc4d0',{metalness:.16,roughness:.18}),light=material(T,'#ffedb2',{emissive:'#8a6819',emissiveIntensity:.28}),rear=material(T,'#e43d31'),metal=material(T,'#b7c4c8');
 caixa(T,raiz,[3.2,.56,1.43],paint,[0,.63,0]);caixa(T,raiz,[1.7,.56,1.33],paint,[-.15,1.13,0]);caixa(T,raiz,[1.48,.39,1.35],glass,[-.15,1.14,0]);
 caixa(T,raiz,[.08,.49,1.39],paint,[-.14,1.15,0]);caixa(T,raiz,[1.65,.12,1.39],paint,[-.15,1.42,0]);
 caixa(T,raiz,[.025,.37,1.12],glass,[.71,1.15,0]);caixa(T,raiz,[.025,.37,1.12],glass,[-1.01,1.15,0]);
 for(const z of [-.72,.72]){caixa(T,raiz,[.36,.04,.04],metal,[-.65,.78,z]);caixa(T,raiz,[.36,.04,.04],metal,[.3,.78,z]);}
 for(const z of [-.46,.46]){caixa(T,raiz,[.07,.18,.34],light,[1.61,.72,z]);caixa(T,raiz,[.07,.18,.34],rear,[-1.61,.72,z]);}
 const rodas=[];for(const x of [-1.05,1.05])for(const z of [-.73,.73]){let roda=new T.Group();roda.position.set(x,.38,z);raiz.add(roda);let pneu=cilindro(T,roda,.38,.25,dark);pneu.rotation.x=Math.PI/2;let aro=cilindro(T,roda,.20,.26,metal);aro.rotation.x=Math.PI/2;rodas.push(roda);}
 caixa(T,raiz,[.08,.15,1.0],metal,[1.64,.45,0]);caixa(T,raiz,[.08,.15,1.0],metal,[-1.64,.45,0]);
 return {raiz,rodas,animar(t){for(const roda of rodas)roda.rotation.z=-t*2.5;}};
}
function moldura(T,comprimento,altura,largura,espessura,mat){
 // Extrusão de seção oca: eixo da extrusão vira X, sem tampa permanente.
 const outer=new T.Shape();outer.moveTo(-largura/2,0);outer.lineTo(largura/2,0);outer.lineTo(largura/2,altura);outer.lineTo(-largura/2,altura);outer.closePath();
 const hole=new T.Path();hole.moveTo(-largura/2+espessura,espessura);hole.lineTo(-largura/2+espessura,altura-espessura);hole.lineTo(largura/2-espessura,altura-espessura);hole.lineTo(largura/2-espessura,espessura);hole.closePath();outer.holes.push(hole);
 const geo=new T.ExtrudeGeometry(outer,{depth:comprimento,bevelEnabled:false});geo.rotateY(Math.PI/2);geo.translate(-comprimento/2,0,0);const mesh=new T.Mesh(geo,mat);mesh.castShadow=mesh.receiveShadow=true;return mesh;
}
export function criarSegmentoTunel(T,{comprimento=6,largura=2.8,altura=2.25,espessura=.18}={}){
 if(![comprimento,largura,altura,espessura].every(Number.isFinite)||comprimento<=0||espessura<=0||largura<=2*espessura||altura<=2*espessura)throw Error('Dimensões inválidas do segmento de túnel');
 const raiz=new T.Group();raiz.name='segmento-tunel-imerso';const concreto=material(T,'#c6c8be'),asfalto=material(T,'#354850'),faixa=material(T,'#eee6ca'),borracha=material(T,'#d1a233'),tampaMat=material(T,'#e2e0d2'),lamp=material(T,'#f7efc7',{emissive:'#c6b576',emissiveIntensity:.3});
 raiz.add(moldura(T,comprimento,altura,largura,espessura,concreto));
 caixa(T,raiz,[comprimento-.02,.055,largura-2*espessura],asfalto,[0,espessura+.03,0]);for(let x=-comprimento/2+.5;x<comprimento/2;x+=1)caixa(T,raiz,[.52,.008,.06],faixa,[x,espessura+.063,0]);
 for(const z of [-largura/2+.35,largura/2-.35]){caixa(T,raiz,[comprimento,.07,.07],faixa,[0,espessura+.07,z]);for(let x=-comprimento/2+.4;x<comprimento/2;x+=.8)caixa(T,raiz,[.30,.04,.06],lamp,[x,altura-espessura-.03,z]);}
 const junta=new T.Group();junta.name='junta-borracha';junta.add(moldura(T,.085,altura-.08,largura-.08,.10,borracha));junta.position.x=-comprimento/2-.045;junta.position.y=.04;raiz.add(junta);
 const tampaEsquerda=caixa(T,raiz,[.09,altura-2*espessura,largura-2*espessura],tampaMat,[-comprimento/2+.05,altura/2,0],'tampa-esquerda');
 const tampaDireita=caixa(T,raiz,[.09,altura-2*espessura,largura-2*espessura],tampaMat,[comprimento/2-.05,altura/2,0],'tampa-direita');
 function configurar({tampas=true,compressao=0}={}){tampaEsquerda.visible=tampaDireita.visible=!!tampas;junta.scale.x=1-.65*Math.max(0,Math.min(1,compressao));}
 return {raiz,junta,tampaEsquerda,tampaDireita,configurar};
}
