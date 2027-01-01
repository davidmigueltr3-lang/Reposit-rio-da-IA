import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
const renderer=new T.WebGLRenderer({canvas:document.querySelector('canvas'),antialias:true,preserveDrawingBuffer:true});renderer.setSize(540,960,false);renderer.setPixelRatio(1);renderer.outputColorSpace=T.SRGBColorSpace;
const scene=new T.Scene();scene.background=new T.Color('#050a19');scene.fog=new T.FogExp2('#050a19',.012);
const camera=new T.PerspectiveCamera(42,540/960,.1,100);camera.position.set(0,0,16);camera.lookAt(0,0,0);
scene.add(new T.HemisphereLight(0xcdeeff,0x273158,2));const light=new T.DirectionalLight(0xffd5a0,2.3);light.position.set(3,7,8);scene.add(light);
const material=(c,metal=0,rough=.5,em=0)=>new T.MeshStandardMaterial({color:c,metalness:metal,roughness:rough,emissive:c,emissiveIntensity:em});
const cyan=material('#68dfff',.1,.4,.25),orange=material('#ffab69',.2,.4,.3),silver=material('#bdced8',.65,.3),dark=material('#25394d',.5,.35),white=material('#e8f6fb',.3,.35),black=new T.MeshBasicMaterial({color:'#02030a'});
function mesh(g,m,x=0,y=0,z=0){const o=new T.Mesh(g,m);o.position.set(x,y,z);return o}function sphere(r,m,x=0,y=0,z=0){return mesh(new T.SphereGeometry(r,20,14),m,x,y,z)}
function ring(r,thick,m){const o=mesh(new T.TorusGeometry(r,thick,10,80),m);return o}
const stars=new T.BufferGeometry(),coords=[];let seed=49;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};for(let i=0;i<500;i++)coords.push((rand()-.5)*70,(rand()-.5)*100,-15-rand()*30);stars.setAttribute('position',new T.Float32BufferAttribute(coords,3));scene.add(new T.Points(stars,new T.PointsMaterial({color:0xb8def9,size:.055,transparent:true,opacity:.75})));
// O objeto e o disco são malhas volumétricas: ilustração artística, não uma simulação de lente gravitacional.
function blackhole(){let g=new T.Group();g.add(sphere(1.15,black));for(let i=0;i<13;i++){let r=1.25+i*.075,m=material(i%3===0?'#ffdf98':i%3===1?'#ff893e':'#e3535e',.1,.4,.1+(13-i)/20);let q=ring(r,.025+i*.001,m);q.rotation.x=1.12;g.add(q)}let glow=ring(1.17,.035,material('#ffe3a8',0,.5,.7));g.add(glow);return g}
const hole=blackhole();hole.position.set(0,-.55,-3.2);scene.add(hole);
function ship(color){let g=new T.Group();let body=mesh(new T.CapsuleGeometry(.43,1.2,6,16),silver);body.rotation.z=-Math.PI/2;g.add(body);let nose=mesh(new T.ConeGeometry(.42,.65,16),color,1.05,0,0);nose.rotation.z=-Math.PI/2;g.add(nose);let cockpit=sphere(.34,dark,.25,.29,.22);cockpit.scale.set(1,.7,.8);g.add(cockpit);for(let z of [-1,1]){let w=mesh(new T.BoxGeometry(.85,.10,.6),dark,-.35,-.12,z*.43);w.rotation.y=z*.28;g.add(w);let engine=sphere(.12,color,-1.06,-.1,z*.24);g.add(engine)}return g}
const near=ship(orange), far=ship(cyan);scene.add(near,far);
function clock(color){const g=new T.Group();g.add(mesh(new T.CylinderGeometry(.72,.72,.15,48),dark).rotateX(Math.PI/2));let face=mesh(new T.CircleGeometry(.64,48),white,0,0,.09);g.add(face);let outer=ring(.72,.045,color);outer.position.z=.11;g.add(outer);for(let i=0;i<12;i++){let a=i*Math.PI/6, tick=mesh(new T.BoxGeometry(.035,.1,.03),dark,Math.sin(a)*.54,Math.cos(a)*.54,.12);tick.rotation.z=-a;g.add(tick)}let hand=mesh(new T.BoxGeometry(.04,.47,.03),color,0,0,.15);hand.geometry.translate(0,.19,0);g.add(hand);let short=mesh(new T.BoxGeometry(.06,.28,.03),dark,0,0,.16);short.geometry.translate(0,.11,0);g.add(short);g.userData={hand,short};return g}
const c1=clock(cyan),c2=clock(orange);scene.add(c1,c2);const platforms=new T.Group();for(let x of [-1.55,1.55]){const base=mesh(new T.CylinderGeometry(.64,.74,.15,32),dark,x,-2.95,0);platforms.add(base);let edge=ring(.65,.025,x<0?cyan:orange);edge.rotation.x=Math.PI/2;edge.position.set(x,-2.86,0);platforms.add(edge)}scene.add(platforms);
const interior=new T.Group();let windowFrame=ring(3.1,.17,dark);windowFrame.scale.set(1,.76,1);windowFrame.position.set(0,-.6,-4.8);interior.add(windowFrame);let windowEdge=ring(2.95,.035,cyan);windowEdge.scale.set(1,.76,1);windowEdge.position.set(0,-.6,-4.7);interior.add(windowEdge);let consoleBase=mesh(new T.BoxGeometry(5.7,.5,.5),dark,0,-3.15,-.4);interior.add(consoleBase);for(let x of [-2.1,-1.4,1.4,2.1]){let button=sphere(.09,x<0?cyan:orange,x,-2.93,-.08);interior.add(button)}scene.add(interior);const gltf=await new GLTFLoader().loadAsync('/projeto/heroi-canal38.glb');const h1=gltf.scene,h2=h1.clone();scene.add(h1,h2);for(const h of [h1,h2]){h.userData.shoulder=h.getObjectByName('heroi_oB');h.userData.q=h.userData.shoulder.quaternion.clone();}
// Pulsos são esferas de luz em 3D. Espaçamento e mudança de cor são esquemas, não cálculo de uma órbita específica.
const pulses=[];for(let i=0;i<10;i++){let p=sphere(.09,cyan);scene.add(p);pulses.push(p)}
const guide=new T.Group();for(let i=0;i<30;i++){let p=sphere(.035,i%2?cyan:orange);guide.add(p)}scene.add(guide);
const title=document.querySelector('#title'),sub=document.querySelector('#sub'),bottom=document.querySelector('#bottom'),fine=document.querySelector('#fine');
const clamp=x=>Math.max(0,Math.min(1,x)), ease=x=>{x=clamp(x);return x*x*(3-2*x)}, mix=(a,b,x)=>a+(b-a)*x;
const tags=[
[0,'Dois relógios.\nUma viagem.','Acertados no início.',''],
[3.1,'A viagem começa','Seu amigo parte. Você observa de longe.',''],
[9,'Sinais de luz','A nave envia sinais durante a viagem.',''],
[12.5,'A luz muda','Os sinais podem chegar mais espaçados e avermelhados.',''],
[18.4,'O que você vê','Não depende apenas da gravidade.',''],
[21.7,'Três fatores','Gravidade, movimento e tempo de viagem da luz.',''],
[26.7,'Dentro da nave','O relógio funciona normalmente.',''],
[34.5,'Tempos diferentes','Os dois seguem caminhos diferentes.',''],
[37.9,'Gravidade e tempo','Perto do buraco negro, o tempo pode passar mais devagar.',''],
[45.1,'A velocidade também conta','O movimento influencia o tempo transcorrido.',''],
[48.9,'A volta','A nave retorna antes de cruzar o horizonte.',''],
[54,'O limite','Depois do horizonte, não há retorno.',''],
[59,'O reencontro','Agora, os relógios podem ser comparados.',''],
[63,'Um tempo menor','O relógio da nave marcou menos nesta viagem.',''],
[67,'A trajetória importa','Caminho, velocidade e tempo perto do buraco negro.',''],
[74.4,'Dois tempos.\nDois relógios certos.','Para um, a espera foi maior.','']];
function reset(){for(let a of [near,far,c1,c2,h1,h2,hole,guide,platforms,interior,...pulses])a.visible=false}
window.renderAt=(t)=>{reset();let tag=tags[0];for(const x of tags)if(t>=x[0])tag=x;title.innerText=tag[1];sub.innerText=tag[2];bottom.innerText=tag[3];fine.innerText=(t>=9&&t<26.7)?'Cores, distâncias e ritmo dos sinais: representação ilustrativa.':(t>=34.5&&t<74.4)?'Ritmos e trajetórias ilustrativos; não estão em escala.':'';
let v=Math.sin(t*.35);camera.position.set(.10*Math.sin(t*.18),.10*Math.sin(t*.23),16);camera.lookAt(0,0,0);camera.fov=42;camera.updateProjectionMatrix();hole.visible=true;hole.rotation.z=.07*Math.sin(t*.13);const nearTime=t-.45*Math.max(0,Math.min(49,t-5));for(const h of [h1,h2])h.userData.shoulder.quaternion.copy(h.userData.q).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),.07*Math.sin(t*2)));
if(t<3.1||t>=59&&t<67||t>=74.4){c1.visible=c2.visible=true;h1.visible=h2.visible=platforms.visible=true;let u=t<3.1?0:ease((t-59)/3);hole.position.set(0,-1.4,-7);hole.scale.setScalar(.8);c1.position.set(-1.55,-.25,1);c2.position.set(1.55,-.25,1);c1.scale.setScalar(1.15);c2.scale.setScalar(1.15);h1.position.set(-1.58,-3.0,.2);h2.position.set(1.55,-3.0,.2);h1.scale.setScalar(.60);h2.scale.setScalar(.60);h1.rotation.y=.15;h2.rotation.y=-.15;c1.userData.hand.rotation.z=-t*.8;c2.userData.hand.rotation.z=-nearTime*.8;c1.userData.short.rotation.z=-t*.08;c2.userData.short.rotation.z=-nearTime*.08}
else if(t>=26.7&&t<34.5){hole.position.set(0,-1,-8);hole.scale.setScalar(.8);interior.visible=true;h1.visible=true;h1.position.set(0,-2.8,.2);h1.scale.setScalar(1.22);h1.rotation.y=.18*Math.sin(t*.7);c2.visible=true;c2.position.set(1.55,.0,1.1);c2.scale.setScalar(1.1);c2.userData.hand.rotation.z=-t*.8;c2.userData.short.rotation.z=-t*.08}
else{hole.position.set(0,-.8,-3.2);hole.scale.setScalar(1);near.visible=far.visible=true;far.position.set(-1.9+.05*Math.sin(t*.45),1.1+.08*Math.sin(t*.3),1);far.scale.setScalar(.52);far.rotation.z=.1;let p=t<9?ease((t-3.1)/5.9):t<48.9?1:t<54?1-ease((t-48.9)/5.1):0;near.position.set(mix(1.75,.8,p)+.23*p*Math.sin(t*.23),mix(.8,-.24,p)+.16*p*Math.sin(t*.31),1.1);near.scale.setScalar(.7);near.rotation.z=t<48.9?-.4*p:Math.PI*ease((t-48.9)/2);near.rotation.y=.15*Math.sin(t*.7);if(t>=9&&t<26.7){for(let i=0;i<pulses.length;i++){let q=pulses[i];q.visible=true;let speed=t<12.5?.28:.18;let f=(t*speed-i*.14+20)%1;q.position.lerpVectors(near.position,far.position,f);q.scale.setScalar(1+f*.5);q.material=t<12.5||f<.5?cyan:orange}}if(t>=34.5&&t<48.9||t>=67){c1.visible=c2.visible=true;c1.position.set(-1.9,-2.45,1);c2.position.set(1.8,-2.45,1);c1.scale.setScalar(.67);c2.scale.setScalar(.67);c1.userData.hand.rotation.z=-t*.8;c2.userData.hand.rotation.z=-nearTime*.8;c1.userData.short.rotation.z=-t*.08;c2.userData.short.rotation.z=-nearTime*.08}if(t>=48.9&&t<59||t>=67&&t<74.4){guide.visible=true;guide.children.forEach((o,i)=>{let a=(i/29)*Math.PI*1.3+.5;o.position.set(Math.cos(a)*2.1,Math.sin(a)*1.1-.8,-.3)})}}
renderer.render(scene,camera)};
window.renderAt(0);window.ready=true;
