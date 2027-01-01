import { criarContorno } from '../pessoas/contorno.mjs';
import { criarEfeitosRobo } from './efeitos-robo.mjs';

/*
 * Robô terrestre 3D de reconhecimento e desativação de explosivos.
 * Modelo cartunesco ilustrativo, sem armas e sem escala/engenharia real.
 * Eixo frontal +Z, Y para cima. Não é um projeto de fabricação.
 */
const material=(T,color,props={})=>new T.MeshStandardMaterial({color,roughness:.64,metalness:.12,...props});
function box(T,parent,size,mat,pos,name=''){const m=new T.Mesh(new T.BoxGeometry(...size),mat);m.position.set(...pos);m.name=name;parent.add(m);return m}
function ball(T,parent,radius,mat,pos,scale=[1,1,1],name=''){const m=new T.Mesh(new T.SphereGeometry(radius,20,14),mat);m.position.set(...pos);m.scale.set(...scale);m.name=name;parent.add(m);return m}
function cylinder(T,parent,r1,r2,len,mat,pos,axis='y',segments=20,name=''){const m=new T.Mesh(new T.CylinderGeometry(r1,r2,len,segments),mat);m.position.set(...pos);m.name=name;if(axis==='x')m.rotation.z=Math.PI/2;else if(axis==='z')m.rotation.x=Math.PI/2;parent.add(m);return m}
function link(T,parent,a,b,r,mat,name=''){const A=new T.Vector3(...a),B=new T.Vector3(...b),d=B.clone().sub(A);const m=new T.Mesh(new T.CylinderGeometry(r*.76,r,d.length(),14),mat);m.position.copy(A).add(B).multiplyScalar(.5);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());m.name=name;parent.add(m);return m}
function roundedTrack(T,length,height,r){const half=length/2-r,cy=height/2,s=new T.Shape();s.moveTo(-half,cy-r);s.lineTo(half,cy-r);s.absarc(half,cy,r,-Math.PI/2,Math.PI/2,false);s.lineTo(-half,cy+r);s.absarc(-half,cy,r,Math.PI/2,3*Math.PI/2,false);s.closePath();return s}
function trilha(T,parent,side,mats){
 const g=new T.Group();g.name=side<0?'esteira-esquerda':'esteira-direita';g.position.x=side*.77;parent.add(g);
 const shape=roundedTrack(T,1.62,.56,.27);const geo=new T.ExtrudeGeometry(shape,{depth:.24,bevelEnabled:true,bevelSegments:2,steps:1,bevelSize:.018,bevelThickness:.018});geo.translate(0,0,-.12);geo.rotateY(Math.PI/2);
 const belt=new T.Mesh(geo,mats.borracha);belt.name='cinta-da-esteira';g.add(belt);
 const outline=shape.getSpacedPoints(126).slice(0,-1).map(p=>new T.Vector3(0,p.y,-p.x));const path=new T.CatmullRomCurve3(outline,true,'centripetal');const pads=[],padCount=42;
 for(let i=0;i<padCount;i++){const pad=box(T,g,[.035,.066,.13],mats.patim,[0,0,0],'patim');pads.push({mesh:pad,phase:i/padCount})}
 function sample(u){u=((u%1)+1)%1;const p=path.getPointAt(u),d=path.getTangentAt(u);return {p,angle:Math.atan2(-d.y,d.z)}}
 function updatePads(offset=0){for(const item of pads){const {p,angle}=sample(item.phase+offset);item.mesh.position.set(side*.14,p.y,p.z);item.mesh.rotation.x=angle}}
 updatePads();const rodas=[];
 function roda(radius,z,materialR,name){const pivot=new T.Group();pivot.name=`eixo-${name}`;pivot.position.set(0,.28,z);g.add(pivot);cylinder(T,pivot,radius,radius,.23,materialR,[0,0,0],'x',24,name);cylinder(T,pivot,radius*.59,radius*.59,.035,mats.aro,[side*.126,0,0],'x',20,'cubo-roda');cylinder(T,pivot,radius*.25,radius*.25,.042,mats.parafuso,[side*.15,0,0],'x',16,'eixo-roda');rodas.push(pivot)}
 for(const z of [-.51,-.27,0,.27,.51])roda(.178,z,mats.roda,'rolete');for(const z of [-.57,.57])roda(.213,z,mats.roda,'roda-motriz');
 function animar(t,velocidade=0){for(let i=0;i<rodas.length;i++)rodas[i].rotation.x=-t*velocidade;updatePads(t*velocidade*.047)}
 return {raiz:g,pads,rodas,animar};
}
function criarModuloTermico(T,parent,mats){
 const g=new T.Group();g.name='camera-infravermelha';box(T,g,[.39,.23,.29],mats.escuro,[0,0,0],'carcaca-termica');box(T,g,[.24,.04,.08],mats.metal,[0,.11,-.01],'tampa-termica');
 cylinder(T,g,.11,.11,.08,mats.aro,[0,0,.16],'z',28,'aro-lente');cylinder(T,g,.079,.079,.085,mats.lente,[0,0,.205],'z',28,'lente-infravermelha');ball(T,g,.022,mats.luzAzul,[.12,.055,.13],[1,1,1],'indicador-termico');
 for(const x of [-.14,.14])cylinder(T,g,.022,.022,.12,mats.parafuso,[x,.09,-.02],'y',12,'parafuso-termico');parent.add(g);return g;
}
function criarModuloLidar(T,parent,mats){
 const base=new T.Group();base.name='lidar-base';cylinder(T,base,.17,.20,.10,mats.metal,[0,0,0],'y',28,'base-lidar');
 const rotor=new T.Group();rotor.name='lidar-rotativo';rotor.position.y=.10;base.add(rotor);box(T,rotor,[.39,.18,.35],mats.grafite,[0,.04,0],'cabeca-lidar');box(T,rotor,[.31,.045,.25],mats.metal,[0,.145,0],'tampa-lidar');
 for(const side of [-1,1]){box(T,rotor,[.035,.075,.19],mats.lente,[side*.197,.04,0],'janela-lidar');ball(T,rotor,.025,mats.luzAzul,[side*.12,.145,.07],[1,.55,1],'led-lidar')}
 for(const z of [-.11,.11])box(T,rotor,[.28,.018,.018],mats.aco,[0,-.055,z],'friso-lidar');
 parent.add(base);return {raiz:base,rotor};
}
function criarModuloQuimico(T,parent,mats){const g=new T.Group();g.name='sensor-quimico';box(T,g,[.22,.14,.21],mats.grafite,[0,0,0],'carcaca-quimica');for(let i=0;i<5;i++)box(T,g,[.018,.075,.11],mats.metal,[-.075+i*.037,.02,.115],'entrada-amostra');ball(T,g,.025,mats.luzVerde,[.13,.035,.02],[1,1,1],'led-quimico');parent.add(g);return g}
function criarModuloMagnetico(T,parent,mats){const g=new T.Group();g.name='magnetometro';for(const side of [-1,1]){cylinder(T,g,.13,.13,.07,mats.aco,[side*.19,0,0],'x',20,'bobina-magnetica');cylinder(T,g,.074,.074,.078,mats.metal,[side*.19,0,0],'x',18,'nucleo-magnetico')}link(T,g,[-.2,0,0],[.2,0,0],.035,mats.escuro,'haste-magnetica');parent.add(g);return g}
function criarMicrofones(T,parent,mats){const g=new T.Group();g.name='microfones-direcionais';for(const x of [-1,1]){cylinder(T,g,.041,.052,.16,mats.grafite,[x*.12,0,0],'z',20,'capsula-microfone');cylinder(T,g,.027,.027,.012,mats.metal,[x*.12,0,.084],'z',16,'grade-microfone');for(let i=0;i<3;i++)cylinder(T,g,.006,.006,.014,mats.escuro,[x*.12+(i-1)*.012,0,.093],'z',8,'furo-microfone')}parent.add(g);return g}
function criarGarra(T,parent,mats){const g=new T.Group();g.name='garra-de-manipulacao';box(T,g,[.16,.075,.12],mats.aco,[0,0,.02],'punho-garra');const jaws=[];for(const side of [-1,1]){const j=new T.Group();j.name=side<0?'dedo-esquerdo':'dedo-direito';j.position.set(side*.068,0,.06);link(T,j,[0,0,0],[side*.048,0,.15],.025,mats.metal,'falange');link(T,j,[side*.048,0,.15],[side*.012,-.015,.23],.020,mats.aro,'ponta-falange');g.add(j);jaws.push(j)}parent.add(g);return {raiz:g,jaws}}

/** Robô terrestre compacto de reconhecimento/bombas, modular e sem armas. */
export function criarRoboMilitar(T,op={}){
 const raiz=new T.Group();raiz.name='robo-terrestre-reconhecimento';const plataforma=new T.Group();plataforma.name='plataforma-com-movimento';raiz.add(plataforma);const mats={
  casco:material(T,op.corCasco??'#66764b',{metalness:.25,roughness:.58}),cascoClaro:material(T,'#879264',{metalness:.2}),grafite:material(T,'#242c32',{metalness:.25,roughness:.72}),patim:material(T,'#56605a',{metalness:.06,roughness:.9}),borracha:material(T,'#171c20',{roughness:.95}),roda:material(T,'#30383b',{roughness:.84}),aco:material(T,'#59666a',{metalness:.55,roughness:.42}),metal:material(T,'#a0a79a',{metalness:.52,roughness:.4}),aro:material(T,'#d0b968',{metalness:.55,roughness:.36}),parafuso:material(T,'#e0d7b5',{metalness:.6,roughness:.33}),lente:material(T,'#163644',{metalness:.32,roughness:.2,emissive:'#126880',emissiveIntensity:.38}),luzAzul:material(T,'#66ddff',{emissive:'#21b8e8',emissiveIntensity:1.3}),luzVerde:material(T,'#9ce67c',{emissive:'#56bd52',emissiveIntensity:.75}),amarelo:material(T,'#efbf43',{roughness:.62}),preto:material(T,'#11171b',{roughness:.8}),cabo:material(T,'#1a2023',{roughness:.9})};
 const chassi=new T.Group();chassi.name='chassi-blindado';plataforma.add(chassi);const esteiras=[trilha(T,chassi,-1,mats),trilha(T,chassi,1,mats)];
 box(T,chassi,[1.22,.42,1.42],mats.casco,[0,.68,-.02],'corpo-principal');box(T,chassi,[1.30,.14,1.18],mats.cascoClaro,[0,.92,-.04],'tampa-superior');box(T,chassi,[1.38,.13,.12],mats.grafite,[0,.57,.69],'parachoque-frontal');
 for(const side of [-1,1]){
  box(T,chassi,[.075,.24,.92],mats.cascoClaro,[side*.625,.72,-.06],'placa-lateral');box(T,chassi,[.09,.12,.52],mats.aco,[side*.65,.49,-.06],'protetor-esteira');
  for(let i=0;i<4;i++)box(T,chassi,[.018,.034,.14],mats.grafite,[side*.674,.76,-.35+i*.19],'ranhura-de-ventilacao');
  for(const z of [-.48,.45])ball(T,chassi,.026,mats.parafuso,[side*.67,.84,z],[1,1,1],'parafuso-painel');
 }
 for(const x of [-.43,.43]){cylinder(T,chassi,.105,.105,.055,mats.aro,[x,.83,.768],'z',24,'aro-farol');cylinder(T,chassi,.073,.073,.06,mats.lente,[x,.83,.80],'z',24,'farol');ball(T,chassi,.025,mats.luzAzul,[x,.83,.839],[1,1,1],'led-farol')}
 box(T,chassi,[.52,.11,.09],mats.amarelo,[0,.63,.77],'faixa-seguranca');for(const x of [-.18,0,.18])box(T,chassi,[.07,.11,.02],mats.preto,[x,.63,.82],'marca-faixa');
 for(const z of [-.48,-.28,.28,.48]){box(T,chassi,[.15,.12,.022],mats.grafite,[.27,.98,z],'tampa-de-servico');ball(T,chassi,.018,mats.parafuso,[.33,1.05,z],[1,1,1],'parafuso-tampa')}
 // Antena curta e flexível, sem emissor de comunicação modelado como armamento.
 const antenaBase=cylinder(T,chassi,.07,.09,.09,mats.grafite,[-.48,1.04,-.43],'y',18,'base-antena');link(T,chassi,[-.48,1.08,-.43],[-.53,1.47,-.49],.018,mats.aco,'antena');ball(T,chassi,.035,mats.amarelo,[-.53,1.47,-.49],[1,1,1],'ponta-antena');
 // Módulo do radar de penetração no solo, instalado baixo na parte frontal.
 const gpr=new T.Group();gpr.name='antena-gpr';gpr.position.set(.12,.28,.78);box(T,gpr,[.42,.09,.34],mats.grafite,[0,0,.02],'placa-radar-solo');box(T,gpr,[.30,.025,.23],mats.aco,[0,-.052,.02],'blindagem-antena-solo');for(const x of [-.13,.13])cylinder(T,gpr,.035,.035,.03,mats.amarelo,[x,.018,.16],'z',14,'indicador-gpr');link(T,gpr,[-.17,.10,-.11],[.17,.10,-.11],.018,mats.metal,'suporte-gpr');chassi.add(gpr);
 // Torre compacta com sensores independentes e eixo de varredura.
 const torre=new T.Group();torre.name='torre-de-sensores';torre.position.set(0,1.04,-.05);chassi.add(torre);cylinder(T,torre,.37,.42,.12,mats.grafite,[0,0,0],'y',32,'anel-da-torre');cylinder(T,torre,.33,.34,.055,mats.aro,[0,.085,0],'y',32,'anel-dourado');box(T,torre,[.86,.27,.78],mats.casco,[0,.24,-.03],'carcaca-da-torre');box(T,torre,[.73,.06,.65],mats.cascoClaro,[0,.405,-.03],'painel-superior');
 for(const side of [-1,1]){box(T,torre,[.08,.18,.42],mats.grafite,[side*.46,.22,-.02],'placa-protecao');for(let i=0;i<3;i++)ball(T,torre,.018,mats.parafuso,[side*.51,.22,-.14+i*.12],[1,1,1],'parafuso-torre')}
 const mastro=new T.Group();mastro.name='mastro-optico';mastro.position.set(.19,.42,-.20);torre.add(mastro);cylinder(T,mastro,.045,.058,.36,mats.aco,[0,.18,0],'y',18,'mastro');box(T,mastro,[.12,.09,.12],mats.aro,[0,.37,0],'placa-mastro');
 const termica=criarModuloTermico(T,mastro,mats);termica.position.set(0,.49,.11);
 const lidar=criarModuloLidar(T,mastro,mats);lidar.raiz.position.set(0,.69,-.17);
 const magnetico=criarModuloMagnetico(T,mastro,mats);magnetico.position.set(.24,.08,-.12);magnetico.scale.setScalar(.72);
 const quimico=criarModuloQuimico(T,mastro,mats);quimico.position.set(-.24,.06,-.13);quimico.scale.setScalar(.78);
 const microfones=criarMicrofones(T,mastro,mats);microfones.position.set(0,-.02,-.23);microfones.scale.setScalar(.85);
 const armBase=new T.Group();armBase.name='base-braco-articulado';armBase.position.set(-.39,.34,.30);torre.add(armBase);cylinder(T,armBase,.12,.14,.14,mats.grafite,[0,0,0],'x',20,'servo-ombro');ball(T,armBase,.105,mats.amarelo,[0,0,.02],[1,1,1],'junta-ombro');
 const ombro=new T.Group();ombro.name='ombro';armBase.add(ombro);link(T,ombro,[0,0,0],[0,0,.53],.058,mats.aco,'braco-superior');link(T,ombro,[.052,.045,.07],[.052,.045,.43],.018,mats.grafite,'cilindro-hidraulico');ball(T,ombro,.077,mats.amarelo,[0,0,.52],[1,1,1],'cotovelo');
 const cotovelo=new T.Group();cotovelo.name='cotovelo';cotovelo.position.set(0,0,.53);ombro.add(cotovelo);link(T,cotovelo,[0,0,0],[0,0,.43],.046,mats.cascoClaro,'antebraco');link(T,cotovelo,[.041,.034,.06],[.041,.034,.34],.014,mats.aco,'pistao-antebraco');ball(T,cotovelo,.060,mats.amarelo,[0,0,.42],[1,1,1],'junta-punho');
 const punho=new T.Group();punho.name='punho';punho.position.set(0,0,.43);cotovelo.add(punho);const garra=criarGarra(T,punho,mats);
 const contorno=op.contorno===false?null:criarContorno(T,raiz,{espessura:op.espessuraContorno??.018,cor:op.corContorno??'#10140f'});
 const efeitos=criarEfeitosRobo(T);plataforma.add(efeitos.raiz);
 const acoes=['parado','patrulhar','curvar','recuar','varrer','investigar','termica','escutar','analisar','detectar','manipular','seguro','varreduraCompleta'];
 function animar(t,acao='parado'){
  if(!Number.isFinite(t))throw new Error('Tempo de animação inválido');if(!acoes.includes(acao))throw new Error('Ação desconhecida: '+acao);
  const drive=(acao==='patrulhar'||acao==='recuar'||acao==='curvar'),reverse=acao==='recuar';let left=0,right=0;
  if(acao==='patrulhar'){left=2.25;right=2.25;plataforma.position.x=.10*Math.sin(t*.58);plataforma.position.z=.28*Math.sin(t*.46);plataforma.rotation.y=.12*Math.sin(t*.42)}
  else if(reverse){left=-1.8;right=-1.8;plataforma.position.z=-.32*(.5+.5*Math.sin(t*.65));plataforma.rotation.y=.035*Math.sin(t*.8)}
  else if(acao==='curvar'){left=-1.25;right=1.25;plataforma.rotation.y=.42*Math.sin(t*.78);plataforma.position.x=.04*Math.sin(t*.78)}
  else{plataforma.position.x=0;plataforma.position.z=0;plataforma.rotation.set(0,0,0)}
  const move=drive ? .020+.018*(.5+.5*Math.sin(t*6.2)) : 0;plataforma.position.y=move+.008*Math.sin(t*1.6);
  chassi.rotation.x=drive ? .018*Math.sin(t*4.2) : acao==='investigar' ? .025 : 0;chassi.rotation.z=drive ? .014*Math.sin(t*3.1) : 0;
  esteiras[0].animar(t,left);esteiras[1].animar(t,right);
  const varre=['varrer','patrulhar','varreduraCompleta'].includes(acao);torre.rotation.y=acao==='curvar' ? -.16 : varre ? .48*Math.sin(t*(acao==='patrulhar' ? .55 : 1.05)) : acao==='investigar' ? .16*Math.sin(t*.8) : 0;
  mastro.rotation.y=acao==='termica' ? .40*Math.sin(t*1.55) : acao==='escutar' ? .25*Math.sin(t*.9) : acao==='varrer' ? .18*Math.sin(t*.75) : acao==='varreduraCompleta' ? .32*Math.sin(t*.8) : 0;
  mastro.rotation.x=acao==='investigar' ? .16+.10*Math.sin(t*1.1) : acao==='analisar' ? .26+.07*Math.sin(t*1.5) : acao==='termica' ? .05*Math.sin(t*1.3) : 0;
  termica.rotation.y=acao==='termica' ? .26*Math.sin(t*2.05) : 0;lidar.rotor.rotation.y=varre ? t*(acao==='patrulhar' ? .8 : 2.5) : 0;
  const reach=['investigar','analisar','manipular','seguro'].includes(acao);ombro.rotation.x=acao==='investigar' ? .32+.09*Math.sin(t*1.1) : acao==='analisar' ? .25+.07*Math.sin(t*1.7) : acao==='manipular' ? .50+.10*Math.sin(t*1.25) : acao==='seguro' ? .10 : 0;
  cotovelo.rotation.x=acao==='investigar' ? .24+.07*Math.sin(t*1.1+1) : acao==='analisar' ? .30+.08*Math.sin(t*1.7) : acao==='manipular' ? -.52+.09*Math.sin(t*1.25) : acao==='seguro' ? .08 : 0;
  const pinça=acao==='manipular' ? .12+.16*(.5+.5*Math.sin(t*2.3)) : reach ? .22 : .34;for(let i=0;i<garra.jaws.length;i++)garra.jaws[i].rotation.y=(i===0?-1:1)*pinça;
  antenaBase.rotation.z=acao==='escutar' ? .035*Math.sin(t*4) : acao==='detectar' ? .055*Math.sin(t*8) : .008*Math.sin(t*1.4);
  mats.luzAzul.emissiveIntensity=acao==='detectar' ? 1.5+.9*(.5+.5*Math.sin(t*9)) : .55+.65*(.5+.5*Math.sin(t*3.1));
  mats.luzVerde.emissiveIntensity=acao==='analisar' ? 1.1+.75*(.5+.5*Math.sin(t*6)) : .25+.5*(.5+.5*Math.sin(t*2.4+1));
  const fx=efeitos.animar(t,acao);return {acao,torre:torre.rotation.y,lidar:lidar.rotor.rotation.y,esteiras:{esquerda:left,direita:right},efeitos:fx.grupoAtivo};
 }
 animar(0,'parado');return {raiz,plataforma,chassi,torre,mastro,termica,lidar,magnetico,quimico,microfones,gpr,braco:armBase,ombro,cotovelo,garra,antena:antenaBase,esteiras,efeitos,contorno,materiais:mats,animar,acoes};
}

/** Ponto de observação ilustrativo para câmeras térmicas (não contém mira/arma). */
export function criarCameraTermica(T,op={}){const M={casco:material(T,op.cor??'#39464a'),metal:material(T,'#829097',{metalness:.45}),lente:material(T,'#173c4d',{emissive:'#177fa0',emissiveIntensity:.55}),led:material(T,'#75e2ed',{emissive:'#24c7e4',emissiveIntensity:1})};const raiz=new T.Group();raiz.name='camera-termica-3d';box(T,raiz,[.55,.31,.38],M.casco,[0,0,0],'corpo-camera');cylinder(T,raiz,.15,.15,.12,M.metal,[0,0,.22],'z',30,'anel-lente');cylinder(T,raiz,.115,.115,.13,M.lente,[0,0,.29],'z',30,'lente-termica');ball(T,raiz,.028,M.led,[.19,.10,.18],[1,1,1],'indicador');for(const x of [-.22,.22])box(T,raiz,[.12,.04,.12],M.metal,[x,-.18,0],'suporte');const contorno=op.contorno===false?null:criarContorno(T,raiz,{espessura:.018});return {raiz,contorno,materiais:M};}

/** Módulo de escaneamento LIDAR ilustrativo, sem alcance ou leitura real. */
export function criarLidar(T,op={}){const M={base:material(T,'#353e43'),casco:material(T,'#718187',{metalness:.32}),lente:material(T,'#75d7ee',{emissive:'#34b4d4',emissiveIntensity:.6})};const raiz=new T.Group();raiz.name='lidar-3d';cylinder(T,raiz,.24,.29,.18,M.base,[0,0,0],'y',32,'base');const rotor=new T.Group();rotor.position.y=.13;raiz.add(rotor);box(T,rotor,[.58,.22,.43],M.casco,[0,0,0],'cabeça-lidar');for(const s of [-1,1])box(T,rotor,[.04,.10,.27],M.lente,[s*.295,0,0],'janela-lidar');cylinder(T,rotor,.08,.08,.07,M.base,[0,.14,0],'y',24,'tampa-superior');const contorno=op.contorno===false?null:criarContorno(T,raiz,{espessura:.018});function animar(t){rotor.rotation.y=t*1.5}return {raiz,rotor,contorno,animar};}
