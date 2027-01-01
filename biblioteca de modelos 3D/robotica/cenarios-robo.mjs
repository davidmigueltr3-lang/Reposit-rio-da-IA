import { criarContorno } from '../pessoas/contorno.mjs';
const mat=(T,color,p={})=>new T.MeshStandardMaterial({color,roughness:.8,...p});
function box(T,g,s,m,p,n=''){const o=new T.Mesh(new T.BoxGeometry(...s),m);o.position.set(...p);o.name=n;g.add(o);return o}
function esfera(T,g,r,m,p,scale=[1,1,1],n=''){const o=new T.Mesh(new T.SphereGeometry(r,16,12),m);o.position.set(...p);o.scale.set(...scale);o.name=n;g.add(o);return o}
function haste(T,g,a,b,r,m,n=''){const A=new T.Vector3(...a),B=new T.Vector3(...b),d=B.clone().sub(A),o=new T.Mesh(new T.CylinderGeometry(r*.82,r,d.length(),12),m);o.position.copy(A).add(B).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());o.name=n;g.add(o);return o}

/** Diorama de solo em corte: camadas e materiais ilustrativos, sem escala geológica. */
export function criarCorteSolo(T,op={}){
 const raiz=new T.Group();raiz.name='corte-didatico-do-solo';const verde=mat(T,'#43885b'),grama=mat(T,'#62a85d'),topsoil=mat(T,'#795339'),terra=mat(T,'#604537'),subsolo=mat(T,'#453d39'),pedra=mat(T,'#85735e'),raizMat=mat(T,'#38352e');
 const w=op.largura??4.8,d=op.profundidade??2.5;box(T,raiz,[w,.14,d],verde,[0,.02,0],'tapete-superficial');box(T,raiz,[w,.53,d],topsoil,[0,-.31,0],'camada-organica');box(T,raiz,[w,.82,d],subsolo,[0,-.985,0],'camada-profunda');box(T,raiz,[w,.055,d+.015],terra,[0,-.57,0],'estrato-ilustrativo');
 for(let i=0;i<19;i++){let x=-w*.46+(i%10)*(w*.092),z=-d*.40+Math.floor(i/10)*.31;const h=.10+(i%4)*.025;const shape=new T.Shape();shape.moveTo(0,0);shape.lineTo(.045,h);shape.lineTo(.09,0);shape.closePath();const mesh=new T.Mesh(new T.ShapeGeometry(shape),grama);mesh.position.set(x,.095,z);mesh.rotation.y=(i%3)*.8;mesh.name='tufo-grama';raiz.add(mesh)}
 for(let i=0;i<10;i++){const x=-1.95+(i*.41)%3.9,y=-.20-(i%4)*.28,z=d/2+.015;esfera(T,raiz,.095,i%2?pedra:terra,[x,y,z],[1.25,.65,.42],'pedra-no-perfil')}
 for(const x of [-1.55,-.62,.85,1.7]){haste(T,raiz,[x,-.03,d/2-.04],[x+.12,-.32,d/2-.02],.024,raizMat,'raiz-esquematica');haste(T,raiz,[x+.12,-.32,d/2-.02],[x-.02,-.58,d/2-.02],.016,raizMat,'raiz-esquematica')}
 const alvo=criarObjetoMetalico(T);alvo.raiz.position.set(op.alvoX??.72,op.alvoY??-.61,d/2+.10);raiz.add(alvo.raiz);alvo.raiz.visible=op.mostrarAlvo!==false;
 const contorno=op.contorno===false?null:criarContorno(T,raiz,{espessura:.018,cor:'#211c19'});return {raiz,alvo,contorno,camadas:{superficie:0,organica:-.31,subsolo:-.985}};
}

/** Fragmento metálico genérico, inerte e não funcional, para ilustrar um retorno GPR. */
export function criarObjetoMetalico(T,op={}){
 const raiz=new T.Group();raiz.name='fragmento-metalico-esquematico';const a=mat(T,op.cor??'#7e8580',{metalness:.45,roughness:.55}),b=mat(T,'#4c5553',{metalness:.38}),brilho=mat(T,'#b3a36e',{metalness:.56});
 box(T,raiz,[.58,.15,.24],a,[0,0,0],'chapa-irregular');box(T,raiz,[.29,.12,.20],b,[-.11,.09,-.06],'fragmento');box(T,raiz,[.22,.09,.15],brilho,[.20,-.075,.055],'face-metalica');const paraf=mat(T,'#c1c0a4',{metalness:.65});for(const x of [-.21,.21])esfera(T,raiz,.028,paraf,[x,.085,.132],[1,1,1],'ponto-de-reflexao');
 const contorno=op.contorno===false?null:criarContorno(T,raiz,{espessura:.014,cor:'#1d2525'});return {raiz,contorno};
}

/** Anéis horizontais estilizados para explicar o pulso GPR; velocidade e raio não são reais. */
export function criarOndasSubsolo(T,op={}){
 const raiz=new T.Group();raiz.name='pulsos-ilustrativos-no-solo';const rings=[],count=op.quantidade??4;
 for(let i=0;i<count;i++){const matPulse=new T.MeshBasicMaterial({color:i%2?'#8ce8ff':'#ffe277',transparent:true,opacity:.72,depthWrite:false,toneMapped:false});const mesh=new T.Mesh(new T.TorusGeometry(1,.018,8,56),matPulse);mesh.name='onda-radar';raiz.add(mesh);rings.push({mesh,mat:matPulse,phase:i/count})}
 function animar(t){for(const {mesh,mat,phase} of rings){const p=(t*.62+phase)%1;mesh.scale.setScalar(.12+p*.83);mesh.position.y=.04-p*(op.profundidade??.78);mat.opacity=.68*(1-p)}}animar(0);return {raiz,rings,animar};
}

/** Pessoa estilizada em paleta térmica para inserção numa tela/ilustração noturna. */
export function criarAlvoTermico(T,op={}){
 const raiz=new T.Group();raiz.name='silhueta-termica-ilustrativa';const pal={sombra:new T.MeshBasicMaterial({color:'#30124d',toneMapped:false}),frio:new T.MeshBasicMaterial({color:'#9c234d',toneMapped:false}),quente:new T.MeshBasicMaterial({color:'#f34b2f',toneMapped:false}),muitoQuente:new T.MeshBasicMaterial({color:'#ffad38',toneMapped:false}),pico:new T.MeshBasicMaterial({color:'#fff081',toneMapped:false})};
 const torso=new T.Group();torso.name='corpo-termico';raiz.add(torso);box(T,torso,[.43,.54,.24],pal.quente,[0,1.01,0],'tronco-quente');esfera(T,torso,.23,pal.muitoQuente,[0,1.06,.025],[.86,1.08,.74],'centro-termico');esfera(T,raiz,.174,pal.pico,[0,1.53,0],[.92,1.08,.85],'cabeca-quente');
 for(const s of [-1,1]){const shoulder=[s*.22,1.20,0],elbow=[s*.31,.91,.005],hand=[s*.34,.70,.02];haste(T,raiz,shoulder,elbow,.075,pal.frio,'braco-termico');esfera(T,raiz,.085,pal.quente,elbow,[1,1,1],'cotovelo-quente');haste(T,raiz,elbow,hand,.055,pal.muitoQuente,'antebraco-termico');esfera(T,raiz,.064,pal.pico,hand,[1,1.1,.85],'mao-quente')}
 for(const s of [-1,1]){const hip=[s*.12,.76,0],knee=[s*.14,.43,.015],foot=[s*.15,.13,.08];haste(T,raiz,hip,knee,.092,pal.frio,'coxa-termica');esfera(T,raiz,.094,pal.quente,knee,[1,1,1],'joelho-termico');haste(T,raiz,knee,foot,.065,pal.frio,'perna-termica');box(T,raiz,[.19,.10,.30],pal.muitoQuente,[s*.15,.06,.10],'pe-termico')}
 const aura=esfera(T,raiz,.62,new T.MeshBasicMaterial({color:'#f34828',transparent:true,opacity:.12,depthWrite:false,toneMapped:false}),[0,.94,-.08],[.75,1.3,.5],'aura-calor');function animar(t){torso.position.y=.012*Math.sin(t*2.1);aura.material.opacity=.10+.035*(.5+.5*Math.sin(t*2.6))}animar(0);return {raiz,torso,aura,animar,paleta:pal};
}

/** Fumaça ilustrativa composta de volumes leves; não representa opacidade/calor real. */
export function criarFumaca(T,op={}){
 const raiz=new T.Group();raiz.name='nuvem-de-fumaca-ilustrativa';const rng=(()=>{let x=(op.semente??31)>>>0;return()=>{x=(1664525*x+1013904223)>>>0;return x/4294967296}})(),puffs=[];const cores=['#707a7f','#8b9393','#566269'];
 for(let i=0;i<(op.quantidade??12);i++){const m=new T.MeshStandardMaterial({color:cores[i%cores.length],transparent:true,opacity:.32+(i%3)*.035,roughness:1,depthWrite:false});const radius=.38+rng()*.30,o=new T.Mesh(new T.SphereGeometry(radius,16,12),m);o.position.set((rng()-.5)*(op.largura??2.4),rng()*1.35,(rng()-.5)*.65);o.scale.set(1.15,.8,.85);o.name='volume-fumaca';raiz.add(o);puffs.push({o,x:o.position.x,y:o.position.y,z:o.position.z,phase:rng()*Math.PI*2,speed:.3+rng()*.35})}
 function animar(t){for(const p of puffs){p.o.position.x=p.x+.10*Math.sin(t*p.speed+p.phase);p.o.position.y=p.y+.12*Math.sin(t*.65+p.phase)+t*.025%1.2;p.o.rotation.y=.10*Math.sin(t+p.phase)}}animar(0);return {raiz,puffs,animar};
}

/** Cenário de sala e nuvem de pontos LIDAR; pontos e dimensões são esquemáticos. */
export function criarSalaLidar(T,op={}){
 const raiz=new T.Group();raiz.name='ambiente-mapeado-por-lidar';const parede=mat(T,'#364c59'),piso=mat(T,'#263944'),borda=mat(T,'#73848a');box(T,raiz,[4.6,.12,4.6],piso,[0,-.07,0],'piso');box(T,raiz,[4.6,2.7,.14],parede,[0,1.28,-2.25],'parede-fundo');
 box(T,raiz,[.14,2.7,1.25],parede,[-2.25,1.28,-1.58],'parede-lateral');box(T,raiz,[.14,2.7,1.25],parede,[-2.25,1.28,.98],'parede-lateral');box(T,raiz,[.14,.55,1.3],parede,[-2.25,2.36,-.30],'lintel-da-porta');box(T,raiz,[.12,.08,1.42],borda,[-2.15,.04,-.30],'soleira');box(T,raiz,[.14,2.7,4.6],parede,[2.25,1.28,0],'parede-direita');
 const pts=[],cols=[],rng=(()=>{let x=(op.semente??73)>>>0;return()=>{x=(1664525*x+1013904223)>>>0;return x/4294967296}})(),n=op.pontos??1800;
 for(let i=0;i<n;i++){const which=i%3,u=rng(),y=.06+rng()*2.55;if(which===0)pts.push(-2.16+u*4.32,y,-2.16+(rng()-.5)*.09);else if(which===1)pts.push(2.16+(rng()-.5)*.08,y,-2.1+u*4.2);else pts.push(-2.12+u*4.22,.015+rng()*.055,-2.1+(rng()-.5)*4.2);const hot=.55+.4*rng();cols.push(.22,hot,.92)}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));geo.setAttribute('color',new T.Float32BufferAttribute(cols,3));const pm=new T.PointsMaterial({size:.036,sizeAttenuation:true,vertexColors:true,transparent:true,opacity:.88,depthWrite:false});const cloud=new T.Points(geo,pm);cloud.name='pontos-de-varredura';raiz.add(cloud);function animar(t){cloud.rotation.y=.015*Math.sin(t*.5)}return {raiz,nuvem:cloud,animar};
}

/** Monitor 3D com uma silhueta térmica simplificada; interface apenas ilustrativa. */
export function criarMonitorTermico(T,op={}){
 const raiz=new T.Group();raiz.name='monitor-termico-ilustrativo';const moldura=mat(T,op.cor??'#364149',{metalness:.24}),borda=mat(T,'#161d24'),vidro=new T.MeshBasicMaterial({color:'#190f34',toneMapped:false}),frio=new T.MeshBasicMaterial({color:'#b01f54',toneMapped:false}),quente=new T.MeshBasicMaterial({color:'#f15a31',toneMapped:false}),pico=new T.MeshBasicMaterial({color:'#ffdf68',toneMapped:false});
 box(T,raiz,[.96,.66,.12],moldura,[0,0,0],'carcaca-monitor');box(T,raiz,[.83,.53,.035],borda,[0,.015,.071],'moldura-tela');box(T,raiz,[.76,.46,.012],vidro,[0,.015,.096],'tela-infravermelha');esfera(T,raiz,.09,pico,[0,.12,.108],[.85,1,.25],'mancha-termica-cabeca');box(T,raiz,[.20,.22,.02],quente,[0,-.055,.108],'mancha-termica-tronco');
 for(const s of [-1,1]){haste(T,raiz,[s*.10,.025,.11],[s*.19,-.09,.11],.034,frio,'mancha-termica-braco');haste(T,raiz,[s*.06,-.16,.11],[s*.08,-.29,.11],.040,frio,'mancha-termica-perna')}
 for(let i=0;i<4;i++)box(T,raiz,[.07,.018,.012],i===0?pico:frio,[-.27+i*.18,-.18,.108],'indicador-termico');for(const x of [-.40,.40])esfera(T,raiz,.018,pico,[x,-.265,.108],[1,1,1],'indicador-de-sinal');
 const contorno=op.contorno===false?null:criarContorno(T,raiz,{espessura:.014,cor:'#11151a'});return {raiz,contorno};
}
