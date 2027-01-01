import {criarSinais} from './cena-sinais-narrativa.js';
import * as T from 'three';
import {GLTFLoader} from '/three/examples/jsm/loaders/GLTFLoader.js';
import {criarPessoa3D} from '/vetor/ativos/pessoa3d.js';
const project=document.body.dataset.project,W=540,H=960;
const renderer=new T.WebGLRenderer({canvas:document.querySelector('canvas'),antialias:true,preserveDrawingBuffer:true});renderer.setPixelRatio(window.devicePixelRatio||1);renderer.setSize(W,H,false);renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
const scene=new T.Scene(),camera=new T.PerspectiveCamera(34,W/H,.1,100);camera.position.set(0,0,14);camera.lookAt(0,0,0);
scene.add(new T.HemisphereLight(0xd3e9ff,0x101522,1.5));const lamp=new T.DirectionalLight(0xffd0a0,2.5);lamp.position.set(-4,5,8);scene.add(lamp);
const smooth=(a,b,t)=>{let k=Math.max(0,Math.min(1,(t-a)/(b-a)));return k*k*(3-2*k)}, fade=(t,a,b)=>(a===0?1:smooth(a,a+.45,t))*(1-smooth(b-.45,b,t)), mix=(a,b,t)=>a+(b-a)*t;
const mat=(color,em=0,metal=.1)=>new T.MeshStandardMaterial({color,roughness:.42,metalness:metal,emissive:color,emissiveIntensity:em});
const dark=mat('#111b2d'),light=mat('#eceff0'),blue=mat('#64c9ff',.6),orange=mat('#ffad55',.8),white=mat('#f6e9c8'),black=new T.MeshBasicMaterial({color:0x020208});
function sphere(radius,material,x=0,y=0,z=0){let o=new T.Mesh(new T.SphereGeometry(radius,48,32),material);o.position.set(x,y,z);return o}function box(w,h,d,material,x=0,y=0,z=0){let o=new T.Mesh(new T.BoxGeometry(w,h,d),material);o.position.set(x,y,z);return o}function torus(rad,tube,material){return new T.Mesh(new T.TorusGeometry(rad,tube,12,112),material)}
// Estrelas no fundo: distorção artística nas proximidades do buraco negro,
// não uma simulação relativística quantitativa.
const bgUniform={uTime:{value:0},uLens:{value:0},uCenter:{value:new T.Vector2(.5,.53)}};
const bg=new T.Mesh(new T.PlaneGeometry(40,40),new T.ShaderMaterial({uniforms:bgUniform,vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec2 v;uniform float uTime,uLens;uniform vec2 uCenter;float rnd(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}void main(){vec2 p=v;vec2 d=(p-uCenter)*vec2(1.,1.);float rr=max(dot(d,d),.00009);p+=d*(.00065/rr)*uLens;vec2 grid=p*520.;vec2 cell=floor(grid);vec2 q=fract(grid)-.5;float star=step(.992,rnd(cell))*smoothstep(.23,.02,length(q));float cloud=pow(max(0.,1.-length((p-vec2(.5,.58))*vec2(2.,1.))),4.);float band=exp(-abs(p.y-(.525+.009*sin(p.x*48.)))*48.);float threads=.5+.5*sin(p.x*110.+sin(p.y*86.)*2.);vec3 col=vec3(.005,.012,.033)+vec3(.008,.019,.039)*cloud+vec3(.025,.045,.075)*band*threads+star*vec3(.62,.75,.9);gl_FragColor=vec4(col,1.);}`}));bg.position.z=-12;scene.add(bg);
let sunU={time:{value:0},evolve:{value:0},white:{value:0}};
const sunMaterial=new T.ShaderMaterial({uniforms:sunU,vertexShader:`varying vec3 p;varying vec3 n;void main(){p=position;n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec3 p,n;uniform float time,evolve,white;void main(){vec3 q=normalize(p);float a=.5+.5*sin(q.x*18.+sin(q.y*15.+time*.65))*sin(q.y*19.+q.z*11.);float b=.5+.5*sin(q.z*37.+q.x*17.)*sin(q.y*31.);float edge=pow(1.-abs(n.z),2.);vec3 col=mix(vec3(.72,.17,.025),vec3(1.,.76,.18),a*.55+b*.18);col=mix(col,vec3(.9,.12,.015)*(a*.5+.5),evolve*.75);col=mix(col,vec3(.65,.8,.94),white);col*=1.-edge*.24;gl_FragColor=vec4(col,1.);}`});
const sun=sphere(1.48,sunMaterial);scene.add(sun);const glow=sphere(1.58,new T.MeshBasicMaterial({color:0xff9e30,transparent:true,opacity:.13,side:T.BackSide}));sun.add(glow);
let earthU={cold:{value:0},night:{value:0},time:{value:0}};
const earthMaterial=new T.ShaderMaterial({uniforms:earthU,vertexShader:`varying vec3 p,n;void main(){p=position;n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec3 p,n;uniform float cold,night,time;void main(){vec3 q=normalize(p);float a=sin(q.x*8.+sin(q.y*9.))*sin(q.z*9.+q.y*4.)+.5*sin(q.x*17.+q.z*11.);float land=smoothstep(.05,.35,a);vec3 col=mix(vec3(.025,.19,.47),vec3(.10,.38,.16),land);float pole=abs(q.y)+.035*sin(q.x*19.+q.z*13.)*sin(q.z*15.);float ice=smoothstep(.82-cold*.67,.91-cold*.60,pole);col=mix(col,vec3(.62,.79,.88),ice*.96);float lit=max(.13,dot(normalize(n),normalize(vec3(-.5,.5,1.))));col*=mix(.33,.92,lit);float city=step(.91,sin(q.x*92.)*sin(q.y*76.)*sin(q.z*83.))*land*(1.-ice)*night*(1.-cold);col=col*(1.-night*.65)+vec3(.65,.35,.08)*city*.55;gl_FragColor=vec4(col,1.);}`});
const earth=sphere(1.42,earthMaterial);scene.add(earth);earth.add(sphere(1.46,new T.MeshBasicMaterial({color:0x68aaff,transparent:true,opacity:.1,side:T.BackSide})));
function blackHole(){
 let g=new T.Group();g.add(sphere(.82,black));
 // O anel sugere lente gravitacional; o disco é gás hipotético, não propriedade obrigatória do buraco negro.
 let rim=torus(.84,.015,new T.MeshBasicMaterial({color:0xffcf92}));g.add(rim);
 let disk=new T.Group();disk.rotation.x=1.08;
 let dm=new T.ShaderMaterial({transparent:true,side:T.DoubleSide,depthWrite:false,uniforms:{clock:{value:0}},vertexShader:`varying vec2 v;void main(){v=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec2 v;uniform float clock;void main(){float r=length(v);float a=atan(v.y,v.x);float noise=.5+.25*sin(r*44.-a*5.+clock)+.25*sin(r*70.+a*7.-clock*.7);float edge=smoothstep(.88,1.04,r)*(1.-smoothstep(1.50,1.72,r));vec3 c=mix(vec3(.55,.12,.025),vec3(1.,.65,.22),clamp(noise,0.,1.));c*=1.15-.27*(v.x/1.7);gl_FragColor=vec4(c,edge*.9);}`});
 disk.add(new T.Mesh(new T.RingGeometry(.89,1.72,128,12),dm));g.add(disk);
 // Arcos tênues sugerem imagens de fontes ao fundo desviadas pela lente gravitacional;
 // são uma ilustração e não uma previsão da forma ou do brilho de um anel real.
 let lm=new T.MeshBasicMaterial({color:0xa2ddff,transparent:true,opacity:.42,depthWrite:false});
 for(let i=0;i<3;i++){let arc=new T.Mesh(new T.TorusGeometry(1.02+i*.065,.009,8,64,.6+i*.13),lm);arc.rotation.z=1.4+i*2.04;arc.position.z=-.07;g.add(arc)}
 g.userData.lensMat=lm;g.userData.disk=disk;g.userData.diskMat=dm;return g
}const bh=blackHole();scene.add(bh);
function clock(color){const g=new T.Group(),body=new T.Mesh(new T.CylinderGeometry(.64,.64,.16,64),dark);body.rotation.x=Math.PI/2;g.add(body);const face=new T.Mesh(new T.CylinderGeometry(.57,.57,.04,64),light);face.rotation.x=Math.PI/2;face.position.z=.1;g.add(face);const ring=torus(.61,.035,color);ring.position.z=.14;g.add(ring);for(let i=0;i<12;i++){let a=i*Math.PI/6,m=box(.025,i%3===0?.09:.05,.025,dark,Math.sin(a)*.45,Math.cos(a)*.45,.17);m.rotation.z=-a;g.add(m)}let hand=box(.045,.36,.025,dark,0,0,.20);hand.geometry.translate(0,.18,0);g.add(hand);g.userData.hand=hand;return g}
const ca=clock(blue),cb=clock(orange);scene.add(ca,cb);
// Marcadores fazem a diferença de ritmo aparecer no próprio objeto, não só no texto.
function addBeatMarkers(clock,color){let dots=[];for(let i=0;i<8;i++){let a=i*Math.PI/4,m=sphere(.045,new T.MeshBasicMaterial({color,transparent:true,opacity:.14}),Math.sin(a)*.73,Math.cos(a)*.73,.18);clock.add(m);dots.push(m)}return dots}
const beatsA=addBeatMarkers(ca,0x64c9ff),beatsB=addBeatMarkers(cb,0xffad55);
function ship(){
 const g=new T.Group(),shell=mat('#c7d8e2',0,.55),trim=mat('#2d4b63',0,.55),glass=mat('#5dd9fb',.35,.45),engine=mat('#ffd280',1.4,.1);
 let hull=new T.Mesh(new T.CapsuleGeometry(.19,.55,8,32),shell);hull.rotation.z=-Math.PI/2;g.add(hull);
 let nose=new T.Mesh(new T.ConeGeometry(.19,.28,32),shell);nose.rotation.z=-Math.PI/2;nose.position.x=.52;g.add(nose);
 let canopy=sphere(.16,glass,.12,.13,.05);canopy.scale.set(1.55,.65,.82);g.add(canopy);
 for(const x of [-.27,-.08]){let window=sphere(.055,glass,x,.11,.155);window.scale.set(1.25,.75,.4);g.add(window)}
 const shape=new T.Shape();shape.moveTo(-.32,-.11);shape.lineTo(-.52,-.31);shape.lineTo(-.12,-.27);shape.lineTo(.04,-.10);shape.closePath();
 let wing=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:.10,bevelEnabled:true,bevelSize:.025,bevelThickness:.02,bevelSegments:2}),trim);wing.position.z=-.05;g.add(wing);
 let fin=new T.Mesh(new T.ConeGeometry(.12,.28,4),trim);fin.position.set(-.30,.20,-.04);fin.rotation.z=-.45;g.add(fin);
 let nozzle=new T.Mesh(new T.CylinderGeometry(.13,.16,.18,24),trim);nozzle.rotation.z=Math.PI/2;nozzle.position.x=-.50;g.add(nozzle);
 let glow=sphere(.10,engine,-.62,0,0);glow.scale.set(1.65,.6,.65);g.add(glow);g.userData.glow=glow;return g
}const craft=ship();scene.add(craft);
// Experimento de encenação: modelos 3D reais dos dois kits, não bonecos planos.
const astronaut=(await new GLTFLoader().loadAsync('./heroi-canal38.glb')).scene;
const pilotArm=astronaut.getObjectByName('heroi_oB'), pilotElbow=astronaut.getObjectByName('heroi_cB');
if(!pilotArm||!pilotElbow)throw Error('Juntas do herói ausentes');
const armRest=pilotArm.quaternion.clone(),elbowRest=pilotElbow.quaternion.clone();
const observer=criarPessoa3D({genero:'m',corpo:'medio',escala:1,pele:'trigo',cabelo:{estilo:'curto',cor:'castanho'},roupa:{tipo:'camiseta-calca',cor:'laranja',cor2:'azul',corManga:'branco'},pose:'apontando',semente:4,acessorio:false});
scene.add(astronaut,observer.raiz);
const sinaisNarrativos=criarSinais(renderer,astronaut);
const platform=new T.Group();
// Cabine espacial: volumes com profundidade, iluminação e janela; os personagens apontam para mostradores, não relógios flutuando sem contexto.
const cabinDark=mat('#182b42',0,.55),cabinMetal=mat('#48627b',.08,.55),cabinAccent=mat('#5ec8fa',.5,.4);
platform.add(box(4.8,3.15,.20,cabinDark,0,1.23,-1.1));
platform.add(box(4.8,.20,1.7,cabinMetal,0,-.20,-.6));
platform.add(box(4.8,.12,.25,cabinMetal,0,2.83,-.94));
for(const X of [-2.27,2.27])platform.add(box(.18,3.05,.25,cabinMetal,X,1.27,-.94));
for(const X of [-1.75,1.75]){let port=new T.Mesh(new T.CircleGeometry(.38,48),new T.MeshBasicMaterial({color:0x07101c}));port.position.set(X,1.83,-.96);platform.add(port);let rim=torus(.40,.045,cabinMetal);rim.position.set(X,1.83,-.85);platform.add(rim);platform.add(box(.43,.045,.10,cabinAccent,X,.34,-.84))}
for(const X of [-.48,.48]){platform.add(box(.17,.5,.13,cabinMetal,X,1.37,-.72));platform.add(box(.52,.06,.16,cabinMetal,X,1.10,-.7))}
scene.add(platform);
// Interior da nave, para o relógio medido no referencial local do viajante.
const cockpit=new T.Group();cockpit.add(box(4.8,3.15,.20,mat('#142339',0,.45),0,1.23,-1.1));
cockpit.add(box(4.8,.2,1.7,cabinMetal,0,-.20,-.6));cockpit.add(box(4.8,.12,.25,cabinMetal,0,2.83,-.94));
for(const X of [-2.27,2.27])cockpit.add(box(.18,3.05,.25,cabinMetal,X,1.27,-.94));
let pane=new T.Mesh(new T.CircleGeometry(.65,48),new T.MeshBasicMaterial({color:0x071629}));pane.position.set(-1.5,1.75,-.96);cockpit.add(pane);let frame=torus(.67,.05,cabinMetal);frame.position.set(-1.5,1.75,-.85);cockpit.add(frame);
cockpit.add(box(.7,.42,.12,mat('#145073',.28,.4),-1.45,.65,-.80));for(let i=0;i<3;i++)cockpit.add(box(.11,.035,.04,cabinAccent,-1.65+i*.19,.65,-.70));
scene.add(cockpit);
const station=new T.Group();
const hull=new T.Mesh(new T.CylinderGeometry(.16,.16,.62,24),mat('#b7cad2',0,.55));hull.rotation.z=Math.PI/2;station.add(hull);
for(const side of [-1,1]){station.add(box(.62,.12,.10,mat('#194868',.15,.55),side*.65,0,0));for(let k=0;k<4;k++)station.add(box(.014,.12,.02,blue,side*(.42+k*.14),0,.06))}
station.add(box(.12,.2,.13,dark,0,.16,0));let antenna=new T.Mesh(new T.ConeGeometry(.16,.13,24,1,true),light);antenna.rotation.z=Math.PI;antenna.position.set(0,.33,.0);station.add(antenna);station.add(sphere(.045,blue,0,.40,0));
const receiverWaves=[];for(let i=0;i<3;i++){let m=new T.MeshBasicMaterial({color:0xff8175,transparent:true,opacity:0,depthWrite:false});let ring=new T.Mesh(new T.TorusGeometry(.17,.012,8,48),m);ring.position.set(0,.40,.10);station.add(ring);receiverWaves.push(ring)}
scene.add(station);
let particles=[];for(let i=0;i<5;i++){let p=sphere(.075,mat('#86cfff',.55));scene.add(p);particles.push(p)}const pulseBlue=new T.Color('#86cfff'),pulseRed=new T.Color('#ff5744');
const orbit=torus(1.8,.012,blue);orbit.rotation.x=.5;scene.add(orbit);const orbiter=sphere(.26,earthMaterial);scene.add(orbiter);
function place(o,x,y,z,scale){o.position.set(x,y,z);o.scale.setScalar(Math.max(.00001,scale));o.visible=scale>.002}
const cap=document.querySelector('#caption');const captions=await(await fetch('./legendas.json')).json();
const measure=document.createElement('canvas').getContext('2d');measure.font='900 36px Arial';
for(const cue of captions){const w=cue.text.split(/\s+/),limit=cap.clientWidth;if(w.length<3||w.length>6)throw Error('Legenda fora do limite: '+cue.text);if(cue.text.length<=28&&measure.measureText(cue.text).width<=limit)continue;let options=[];for(let i=1;i<w.length;i++){let a=w.slice(0,i).join(' '),b=w.slice(i).join(' ');if(a.length<=28&&b.length<=28&&measure.measureText(a).width<=limit&&measure.measureText(b).width<=limit)options.push([a,b])}if(!options.length)throw Error('Legenda não cabe em duas linhas: '+cue.text);options.sort((a,b)=>Math.abs(a[0].length-a[1].length)-Math.abs(b[0].length-b[1].length));cue.text=options[0].join('\n')}
window.renderAt=t=>{bgUniform.uTime.value=t;sunU.time.value=t;earthU.time.value=t;sunU.evolve.value=0;sunU.white.value=0;earthU.cold.value=0;earthU.night.value=0;let shot=Math.floor(t/2.8),local=(t%2.8)/2.8,breath=1+.045*local;camera.position.x=.20*Math.sin(t*.34);camera.position.y=.10*Math.sin(t*.29);camera.position.z=14-.85*(.5-.5*Math.cos(t*.94));camera.lookAt(0,0,0);
 for(let o of [sun,earth,bh,ca,cb,craft,station,orbit,orbiter,...particles])o.visible=false;
 if(project==='3'){
  // Hipótese no mesmo palco: transformação, órbita, luz, esfriamento e destino estelar.
  let a=fade(t,0,8.1),b=fade(t,7.7,18.8),c=fade(t,18.4,29.5),d=fade(t,29.1,43.5),e=fade(t,43.1,50.3),f=fade(t,49.9,61.8),h=fade(t,61.4,70.4),wide=fade(t,61.4,67.8),close=fade(t,67.4,70.4);
  let replace=a*smooth(1.2,1.75,t)+b*smooth(14.2,14.8,t);place(sun,0,1.35+d*1.1,0,breath*(a+b)*(1-replace)*1.08+d*.37*(1-smooth(37,38,t))+f*(1-smooth(58.2,59.4,t))*(.95+.27*smooth(52,56,t))+f*smooth(58.2,59.4,t)*.28);sunU.evolve.value=f*smooth(52,56,t)*(1-smooth(58,59,t));sunU.white.value=f*smooth(58.2,59.4,t);
  place(bh,0,1.35+(d+close)*1.10,0,(a+b)*replace*.84+(c+wide)*.68+d*.40*smooth(37,38,t)+close*.38);
  let orbitAngle=t*.62;place(orbit,0,1.35,-.4,(c+wide)*.8);place(orbiter,Math.cos(orbitAngle)*1.5,1.35+Math.sin(orbitAngle)*.76,.2,(c+wide)*.8);
  place(earth,(a+b)*(1.42+.18*Math.sin(t*.65))+close*.55*Math.cos(t*.34),1.25-(a+b)*1.55-d*1.0-close*.75+close*.18*Math.sin(t*.34),0,e*breath+close*.82*breath+d*.75+(a+b)*.34);earth.rotation.y=t*.28;earthU.cold.value=e*smooth(43,49.8,t)+h;earthU.night.value=d*smooth(36.8,40.5,t)+e*.7+h*.78;
  // Pulso da luz com direção consistente; tempo comprimido é ilustrativo.
  particles.forEach((p,i)=>{let u=(t*.28-i*.22+20)%1;place(p,0,mix(1.9,.9,u),1,d*(1-smooth(37,38,t))*(.7+.3*Math.sin(u*Math.PI)));p.material.color.set('#ffd37d');p.material.emissive.copy(p.material.color)});
  bgUniform.uLens.value=(a+b)*replace+c+d+h;
 }else{
  // Os relógios são visualizações didáticas; taxas não são valores previstos.
  let pair=fade(t,0,3.4)+fade(t,34.2,48.9)+fade(t,58.7,67.3)+fade(t,74,82.3);
  let journey=fade(t,3.0,26.8)+fade(t,48.5,59.2)+fade(t,66.9,74.5), aboard=fade(t,26.4,34.6);
  let comparing=smooth(33.8,34.6,t)*(1-smooth(48.4,49,t));let focus=.5+.5*Math.sin(t*1.15);
  place(ca,-.90,1.35,0,pair*(1.04+.18*comparing*focus));place(cb,.90,1.35,0,pair*(1.04+.18*comparing*(1.-focus))+aboard*(1.7+.13*Math.sin(t*.8)));if(aboard>.01)cb.position.x=0;
  ca.userData.hand.rotation.z=-t*.8;let travel=Math.max(0,Math.min(53,t-6));cb.userData.hand.rotation.z=-(t-.36*travel)*.8;
  for(const [dots,clock] of [[beatsA,ca],[beatsB,cb]]){let angle=-clock.userData.hand.rotation.z;for(let i=0;i<dots.length;i++){let d=Math.atan2(Math.sin(angle-i*Math.PI/4),Math.cos(angle-i*Math.PI/4));dots[i].visible=comparing>.12;dots[i].material.opacity=.13+.85*Math.exp(-d*d*5)}}

  place(bh,comparing*.45,1.35+comparing*1.40,-2,journey*1.10+comparing*.22);bh.userData.disk.rotation.z=t*.075;
  let away=smooth(3.1,8,t),turn=smooth(49,54,t),x=mix(-1.05,1.2,away);if(t>=9&&t<26.5)x+=.25*Math.sin((t-9)*.6);if(t>=48.5&&t<59.2)x=mix(1.2,-1.25,turn);if(t>=67&&t<74.5)x=1.1*Math.cos((t-67)*.4);
  let cabinShot=smooth(26.35,26.85,t)*(1-smooth(34.1,34.6,t));place(craft,mix(x,-1.12,cabinShot),mix(-.38,2.42,cabinShot),1,journey*.85+aboard*.50);place(station,-1.22,2.45,1,(t>=8.9&&t<26.5)?journey*.82:0);craft.rotation.z=(t>=48.5&&t<59.2?Math.PI*turn:0)+.08*Math.sin(t*1.1);
  receiverWaves.forEach((r,i)=>{let phase=(t*1.1-i/3+30)%1;r.scale.setScalar(.45+phase*1.1);r.material.opacity=(1-phase)*.58;r.visible=t>=8.9&&t<26.5});
  if(comparing>.01&&t>34.6&&t<48.4){place(station,-1.18,2.32,1,comparing*.53);place(craft,1.08,2.35,1,comparing*.36)}
  particles.forEach((p,i)=>{let k=(t*.17-i*.2+30)%1,u=Math.pow(k,1.4),show=(t>=8.9&&t<26.5)?journey:0;let px=(1-u)*(1-u)*x+2*(1-u)*u*1.65+u*u*(-1.22),py=(1-u)*(1-u)*(-.38)+2*(1-u)*u*2.8+u*u*2.45;place(p,px,py,1,show*(.85+.15*u));p.material.color.copy(pulseBlue).lerp(pulseRed,u*smooth(12.5,16,t));p.material.emissive.copy(p.material.color);});bgUniform.uLens.value=journey;
  // Abertura e reencontro: os personagens interagem com os mesmos relógios 3D.
  let meeting=fade(t,0,3.4)+fade(t,58.7,67.3);
  place(platform,0,.15,-1,meeting);place(astronaut,-1.18,-.10,0,meeting*1.13);place(observer.raiz,1.14,-.10,0,meeting*1.13);
  astronaut.rotation.y=.40+.08*Math.sin(t*1.2);
  pilotArm.quaternion.copy(armRest).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),-.3+.15*Math.sin(t*3)));
  pilotElbow.quaternion.copy(elbowRest).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),.25+.1*Math.sin(t*3-.4)));
  observer.animar(t,'apontando',{yaw:72,yawCabeca:76+5*Math.sin(t),yawOlhos:78});
  if(meeting>.01){bh.visible=false;craft.visible=false;station.visible=false;particles.forEach(p=>p.visible=false);place(ca,-.48,1.48,.15,meeting*.51);place(cb,.48,1.48,.15,meeting*.51)}
  // Transição cinematográfica curta, com ponto preto que impede objetos de cenas distintas atravessarem-se.
  let showCabin=t>=26.625&&t<34.35;place(cockpit,0,.15,-1,showCabin?1:0);
  if(showCabin){bh.visible=false;craft.visible=false;station.visible=false;particles.forEach(p=>p.visible=false);place(observer.raiz,1.15,-.10,0,1.13);place(cb,-.38,1.48,.15,.82);cb.userData.hand.rotation.z=-t*.8}
  else if((t>=26.4&&t<26.625)||(t>=34.35&&t<34.6))cb.visible=false;
  const blackout=(a,b)=>smooth(a,(a+b)/2,t)*(1-smooth((a+b)/2,b,t));document.querySelector('#transition').style.opacity=Math.max(blackout(26.4,26.85),blackout(34.1,34.6));


 }
 bh.userData.disk.rotation.z=t*.075;bh.userData.diskMat.uniforms.clock.value=t*.8;bh.userData.lensMat.opacity=.35+.06*Math.sin(t*.7);craft.userData.glow.scale.x=1.5+.5*(.5+.5*Math.sin(t*11));
 // Movimento suave de câmera motivado pela trajetória e pelos sinais, não mero piscar da legenda.
 if(project==='2'&&t>=3&&t<27){let q=smooth(3,4,t)*(1-smooth(26,27,t));let px=.32*Math.sin(t*.68)*q,py=.15*Math.sin(t*.79)*q;camera.position.x+=px;camera.position.y+=py;camera.lookAt(px,py,0)}
 // Inserções: emissor e receptor maiores, em planos próprios, preservando a direção do sinal.
 const inRange=(a,b)=>t>=a&&t<b;
 const shotShip=inRange(9.35,11.55)||inRange(21.45,23.65),shotStation=inRange(14.35,16.75);
 const tw=(a,b)=>smooth(a,(a+b)/2,t)*(1-smooth((a+b)/2,b,t));
 const fades=[[9.15,9.55],[11.35,11.75],[14.15,14.55],[16.55,16.95],[21.25,21.65],[23.45,23.85],[26.4,26.85],[34.1,34.6]];
 document.querySelector('#transition').style.opacity=Math.max(...fades.map(([a,b])=>tw(a,b)));
 if(shotShip||shotStation){bh.visible=false;if(shotShip){station.visible=false;let a=t<20?9.35:21.45,b=t<20?11.55:23.65,move=smooth(a,b,t);camera.position.set(craft.position.x+.45-.9*move,-1.12,8.3)}else{craft.visible=false;camera.position.set(-1.22,1.50,8.2)}camera.lookAt(camera.position.x,camera.position.y,0)}
 let cue=captions.find(x=>t>=x.start&&t<x.end+.04);cap.textContent=cue?cue.text:'';renderer.render(scene,camera);if(t>=8.5&&t<18.5)document.querySelector('#transition').style.opacity=sinaisNarrativos.draw(t)
};
// Medição aproximada da projeção 3D para triagem de cortes e sobreposição.
window.inspectFrame=()=>{let result={};for(const [name,o] of Object.entries({sol:sun,terra:earth,buraco:bh,relogioAzul:ca,relogioLaranja:cb,nave:craft,estacao:station,orbita:orbit,planeta:orbiter})){if(!o.visible)continue;let b=new T.Box3().setFromObject(o);if(b.isEmpty())continue;let points=[];for(const x of [b.min.x,b.max.x])for(const y of [b.min.y,b.max.y])for(const z of [b.min.z,b.max.z]){const p=new T.Vector3(x,y,z).project(camera);points.push({x:(p.x+1)*W/2,y:(1-p.y)*H/2})}result[name]={left:Math.min(...points.map(p=>p.x)),right:Math.max(...points.map(p=>p.x)),top:Math.min(...points.map(p=>p.y)),bottom:Math.max(...points.map(p=>p.y))}}return result};
window.renderAt(0);window.ready=true;
