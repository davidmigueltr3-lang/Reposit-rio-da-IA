import * as T from 'three';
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
const noiseGLSL=`
float hash3(vec3 p){p=fract(p*.3183099+vec3(.71,.113,.419));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float noise3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hash3(i),hash3(i+vec3(1,0,0)),f.x),mix(hash3(i+vec3(0,1,0)),hash3(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash3(i+vec3(0,0,1)),hash3(i+vec3(1,0,1)),f.x),mix(hash3(i+vec3(0,1,1)),hash3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm3(vec3 p){float a=.53,v=0.;for(int i=0;i<5;i++){v+=a*noise3(p);p=p*2.03+vec3(1.7,9.2,3.1);a*=.5;}return v;}
`;
const sunMaterial=new T.ShaderMaterial({uniforms:sunU,vertexShader:`varying vec3 p;varying vec3 n;void main(){p=position;n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec3 p,n;uniform float time,evolve,white;${noiseGLSL}void main(){vec3 q=normalize(p);vec3 w=q*8.+vec3(time*.10,-time*.045,time*.03);float gran=fbm3(w+1.4*vec3(fbm3(w*.6),fbm3(w*.6+3.),fbm3(w*.6+7.)));float detail=fbm3(q*33.+vec3(time*.08));float edge=pow(1.-abs(n.z),2.3);vec3 col=mix(vec3(.78,.14,.015),vec3(1.,.75,.16),smoothstep(.20,.76,gran*.74+detail*.26));col+=vec3(.23,.08,.01)*detail;col=mix(col,vec3(.85,.09,.015)*(gran*.65+.45),evolve*.75);col=mix(col,vec3(.62,.76,.94),white);col*=1.-edge*.20;gl_FragColor=vec4(col,1.);}`});
const sun=sphere(1.48,sunMaterial);scene.add(sun);const glow=sphere(1.58,new T.MeshBasicMaterial({color:0xff9e30,transparent:true,opacity:.13,side:T.BackSide}));sun.add(glow);
let earthU={cold:{value:0},night:{value:0},time:{value:0}};
const earthMaterial=new T.ShaderMaterial({uniforms:earthU,vertexShader:`varying vec3 p,n;void main(){p=position;n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec3 p,n;uniform float cold,night,time;${noiseGLSL}void main(){vec3 q=normalize(p);vec3 warp=q*2.7+vec3(fbm3(q*3.+2.),fbm3(q*3.+5.),fbm3(q*3.+9.))*.9;float terrain=fbm3(warp);float land=smoothstep(.46,.52,terrain);float relief=fbm3(q*18.);vec3 ocean=mix(vec3(.008,.055,.14),vec3(.02,.20,.37),relief);vec3 ground=mix(vec3(.07,.20,.11),vec3(.36,.31,.19),relief);vec3 col=mix(ocean,ground,land);float latitude=abs(q.y);float frost=latitude+(fbm3(q*7.)-.5)*.24;float ice=smoothstep(.85-cold*.58,.94-cold*.54,frost);col=mix(col,vec3(.58,.72,.79),ice*.91);float clouds=smoothstep(.59,.73,fbm3(q*10.+vec3(time*.017,0.,0.)));col=mix(col,vec3(.72,.78,.80),clouds*.25*(1.-cold*.45));float light=clamp(dot(normalize(n),normalize(vec3(-.45,.35,1.))),0.,1.);col*=.22+.78*light;float city=step(.80,noise3(q*110.))*land*(1.-ice)*(1.-cold)*night;col=col*(1.-night*.60)+vec3(.9,.38,.08)*city*.45;gl_FragColor=vec4(col,1.);}`});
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
function ship(){const g=new T.Group();let hull=new T.Mesh(new T.CapsuleGeometry(.18,.55,6,24),light);hull.rotation.z=-Math.PI/2;g.add(hull);let nose=new T.Mesh(new T.ConeGeometry(.18,.26,24),light);nose.rotation.z=-Math.PI/2;nose.position.x=.5;g.add(nose);let cockpit=sphere(.13,blue,.05,.15,.06);cockpit.scale.set(1,.7,.8);g.add(cockpit);for(let x of [-.22,.05]){let fin=box(.22,.07,.45,dark,x,-.08,0);g.add(fin)}g.add(sphere(.08,orange,-.43,0,0));return g}const craft=ship();scene.add(craft);
const station=new T.Group();station.add(box(.36,.20,.2,light));station.add(box(.34,.03,.3,blue,-.40,0,0),box(.34,.03,.3,blue,.40,0,0));scene.add(station);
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
  let replace=a*smooth(1.2,1.75,t)+b*smooth(14.2,14.8,t);place(sun,0,1.35+d*1.1,0,breath*(a+b)*(1-replace)*1.08+d*.37*(1-smooth(37,38,t))+f*(1-smooth(58.2,59.4,t))*(.91+.08*smooth(52,56,t))+f*smooth(58.2,59.4,t)*.28);sunU.evolve.value=f*smooth(52,56,t)*(1-smooth(58,59,t));sunU.white.value=f*smooth(58.2,59.4,t);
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
  place(bh,0,1.35+comparing*1.35,-2,journey*1.10+comparing*.27);bh.userData.disk.rotation.z=t*.075;
  let away=smooth(3.1,8,t),turn=smooth(49,54,t),x=mix(-1.05,1.2,away);if(t>=9&&t<26.5)x+=.25*Math.sin((t-9)*.6);if(t>=48.5&&t<59.2)x=mix(1.2,-1.25,turn);if(t>=67&&t<74.5)x=1.1*Math.cos((t-67)*.4);
  let cabinShot=smooth(26.35,26.85,t)*(1-smooth(34.1,34.6,t));place(craft,mix(x,-1.12,cabinShot),mix(-.38,2.42,cabinShot),1,journey*.85+aboard*.50);place(station,-1.22,2.45,1,(t>=8.9&&t<26.5)?journey*.82:0);craft.rotation.z=(t>=48.5&&t<59.2?Math.PI*turn:0)+.08*Math.sin(t*1.1);
  particles.forEach((p,i)=>{let k=(t*.17-i*.2+30)%1,u=Math.pow(k,1.4),show=(t>=8.9&&t<26.5)?journey:0;let px=(1-u)*(1-u)*x+2*(1-u)*u*1.65+u*u*(-1.22),py=(1-u)*(1-u)*(-.38)+2*(1-u)*u*2.8+u*u*2.45;place(p,px,py,1,show*(.85+.15*u));p.material.color.copy(pulseBlue).lerp(pulseRed,u*smooth(12.5,16,t));p.material.emissive.copy(p.material.color);});bgUniform.uLens.value=journey;
 }
 bh.userData.disk.rotation.z=t*.075;bh.userData.diskMat.uniforms.clock.value=t*.8;bh.userData.lensMat.opacity=.35+.06*Math.sin(t*.7);
 // Movimento suave de câmera motivado pela trajetória e pelos sinais, não mero piscar da legenda.
 if(project==='2'&&t>=3&&t<27){let q=smooth(3,4,t)*(1-smooth(26,27,t));let px=.32*Math.sin(t*.68)*q,py=.15*Math.sin(t*.79)*q;camera.position.x+=px;camera.position.y+=py;camera.lookAt(px,py,0)}
 // Aproximação da Terra em sua trajetória; escala é ilustrativa, não uma representação em escala real.
 {const shot=t>=22.4&&t<25.65;const tw=(a,b)=>smooth(a,(a+b)/2,t)*(1-smooth((a+b)/2,b,t));document.querySelector('#transition').style.opacity=Math.max(tw(22.15,22.65),tw(25.4,25.9));if(shot){bh.visible=false;orbit.visible=false;orbiter.scale.setScalar(1.45);orbiter.rotation.y=t*1.0;camera.position.set(orbiter.position.x,orbiter.position.y-.30,3.4);camera.lookAt(camera.position.x,camera.position.y,0)}}
 let cue=captions.find(x=>t>=x.start&&t<x.end+.04);cap.textContent=cue?cue.text:'';renderer.render(scene,camera)
};
// Medição aproximada da projeção 3D para triagem de cortes e sobreposição.
window.inspectFrame=()=>{let result={};for(const [name,o] of Object.entries({sol:sun,terra:earth,buraco:bh,relogioAzul:ca,relogioLaranja:cb,nave:craft,estacao:station,orbita:orbit,planeta:orbiter})){if(!o.visible)continue;let b=new T.Box3().setFromObject(o);if(b.isEmpty())continue;let points=[];for(const x of [b.min.x,b.max.x])for(const y of [b.min.y,b.max.y])for(const z of [b.min.z,b.max.z]){const p=new T.Vector3(x,y,z).project(camera);points.push({x:(p.x+1)*W/2,y:(1-p.y)*H/2})}result[name]={left:Math.min(...points.map(p=>p.x)),right:Math.max(...points.map(p=>p.x)),top:Math.min(...points.map(p=>p.y)),bottom:Math.max(...points.map(p=>p.y))}}return result};
window.renderAt(0);window.ready=true;
