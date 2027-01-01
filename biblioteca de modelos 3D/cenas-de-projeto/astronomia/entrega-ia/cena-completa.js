// Prévia autoral em Three.js baseada nos objetos e câmera do primeiro plano de entrega_ia.
// Luz e lente são interpretações artísticas, não uma simulação de raios.
import * as T from 'three';
const W=1080,H=1920;
const renderer=new T.WebGLRenderer({canvas:document.querySelector('canvas'),antialias:true,preserveDrawingBuffer:true,alpha:true});
renderer.setSize(W,H,false);renderer.setClearColor(0,0);renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(35,W/H,.1,100);cam.position.set(0,0,12);cam.lookAt(0,0,0);
const group=new T.Group();group.position.y=.8;scene.add(group);
// Camadas finas do disco em órbita. O ruído filamental varia com o tempo.
const U={time:{value:0}};
const mat=new T.ShaderMaterial({uniforms:U,transparent:true,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending,
vertexShader:`varying vec2 uv2;void main(){uv2=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
fragmentShader:`varying vec2 uv2;uniform float time;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p), f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);}
void main(){float r=length(uv2);float a=atan(uv2.y,uv2.x);float u=(r-.88)/1.15;float phi=a-time*(.7/(r*r+.4));vec2 p=vec2(phi*4.+log(r)*5.,r*13.);float n=noise(p)+.5*noise(p*2.3)+.2*noise(p*5.2);float streak=pow(max(.0,sin(r*39.-phi*3.+noise(p*1.1)*4.)),6.);float density=smoothstep(.88,1.0,r)*(1.-smoothstep(1.75,2.05,r));density*=smoothstep(.12,.85,n)*(.48+streak*.65);float heat=clamp((1.9-r)*.8+n*.25,0.,1.);vec3 c=mix(vec3(.55,.065,.015),vec3(1.,.72,.28),heat);c=mix(c,vec3(1.,.91,.72),streak*.28);float beaming=.65+.5*smoothstep(-1.8,1.8,uv2.x);gl_FragColor=vec4(c*beaming,density*.8);}`});
const disk=new T.Mesh(new T.RingGeometry(.88,2.05,160,8),mat);disk.rotation.x=1.16;group.add(disk);
// Art-directed rear image of the accretion disk bent above the shadow.
const lensMat=new T.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,vertexShader:`varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec2 p;uniform float time;void main(){float r=length(vec2(p.x,p.y*.95));float a=atan(p.y,p.x);float width=.05+.12*abs(sin(a));float g=exp(-pow((r-1.03)/width,2.)*1.4);float arc=smoothstep(-.25,.35,p.y);float n=.65+.2*sin(a*23.-time*1.4+r*67.)+.15*sin(a*41.+time*1.8);gl_FragColor=vec4(vec3(1.,.36,.09)*g*n, g*arc*.88);}`});
const lensed=new T.Mesh(new T.PlaneGeometry(2.8,2.8),lensMat);lensed.position.z=-.15;group.add(lensed);
const haloMat=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexShader:`varying vec2 p;void main(){p=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec2 p;void main(){float r=length(p);float g=exp(-abs(r-.40)*12.)*.19;gl_FragColor=vec4(1.,.23,.03,g);}`});
const halo=new T.Mesh(new T.PlaneGeometry(5,5),haloMat);halo.position.z=-.2;group.add(halo);
const hole=new T.Mesh(new T.SphereGeometry(.82,64,48),new T.MeshBasicMaterial({color:0x010103}));group.add(hole);
const rim=new T.Mesh(new T.TorusGeometry(.84,.012,8,128),new T.MeshBasicMaterial({color:'#ffe4ac'}));rim.position.z=.1;group.add(rim);
// As partículas passam pela câmera na direção do horizonte: movimento de queda.
let seed=23817;function rnd(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
const positions=new Float32Array(180*6), seeds=[];for(let i=0;i<180;i++)seeds.push([rnd()*2-1,rnd()*2-1,rnd(),.25+rnd()*.8]);
const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(positions,3));const streaks=new T.LineSegments(g,new T.LineBasicMaterial({color:0x9bc9ed,transparent:true,opacity:.45,depthWrite:false}));scene.add(streaks);
const caption=document.querySelector('#caption');const cues=[{s:0,e:1.78,t:'Você cai num\nburaco negro.'},{s:2.35,e:3.3,t:'O que você vê'},{s:3.3,e:4.58,t:'nos últimos 30 segundos?'},{s:5.27,e:7.18,t:'Primeiro, o céu encolhe.'},{s:7.81,e:10,t:'A luz do universo'}];
const sm=(a,b,t)=>{let x=Math.max(0,Math.min(1,(t-a)/(b-a)));return x*x*(3-2*x)};
window.renderAt=t=>{
 const fall=.72*sm(0,2.4,t)+.28*sm(2.4,5.25,t),close=sm(5.27,9.8,t);U.time.value=t;
 // Aproximação contínua, seguindo a direção 60 -> 20 do plano em escala adaptada.
 cam.position.set(.15*Math.sin(t*.3),-.45+.22*fall,12-5.1*fall);cam.lookAt(0,0,0);
 disk.rotation.z=t*.07;group.rotation.y=.035*Math.sin(t*.3);rim.material.opacity=1;
 const a=g.attributes.position.array;for(let i=0;i<seeds.length;i++){const [x,y,z,b]=seeds[i];const phase=(z+t*.22)%1;let depth=1.0+phase*9;let xx=x*(2.3+phase*6), yy=y*(3.7+phase*8);const j=i*6;a[j]=xx;a[j+1]=yy;a[j+2]=depth;a[j+3]=xx*(1+.035*b);a[j+4]=yy*(1+.035*b);a[j+5]=depth+.2+.3*b;}g.attributes.position.needsUpdate=true;streaks.material.opacity=.28+fall*.28;
 document.getElementById('ceu').style.transform=`scale(${1+fall*.18+close*.1}) rotate(${fall*2}deg)`;
 document.getElementById('shade').style.background=`radial-gradient(ellipse ${95-30*close}% ${76-24*close}% at 48% 35%,transparent ${24-8*close}%,rgba(0,0,0,.78) 100%)`;
 const sky=sm(5.15,5.65,t), shrinking=sm(5.35,9.9,t);const f=document.getElementById('skyfield');document.getElementById('skyview').style.opacity=sky;const d=1450-930*shrinking;f.style.width=d+'px';f.style.height=d+'px';f.style.backgroundSize='100%';f.style.boxShadow=`0 0 ${24+shrinking*30}px rgba(159,214,255,.8),0 0 ${80+shrinking*70}px rgba(60,140,255,.4)`;caption.textContent=(cues.find(c=>t>=c.s&&t<c.e)||{}).t||'';
 renderer.render(scene,cam);
};window.renderAt(0);window.ready=false;

// Extensão da prévia: acontecimentos das seções A1.2 a A6 do plano.
const cuesFull=await (await fetch('/legendas-alinhamento.json')).json();
const baseAt=window.renderAt;
scene.add(new T.AmbientLight(0x8ea7d2,1.6));
const sun=new T.DirectionalLight(0xffbd74,3);sun.position.set(3,4,7);scene.add(sun);
const white=new T.MeshStandardMaterial({color:0xd6e6f1,metalness:.25,roughness:.4});
const darkMetal=new T.MeshStandardMaterial({color:0x17283d,metalness:.65,roughness:.35});
const gold=new T.MeshStandardMaterial({color:0xf6b363,emissive:0x4b1800,metalness:.65,roughness:.32});
function part(parent, geo, mat, x,y,z){const m=new T.Mesh(geo,mat);m.position.set(x,y,z);parent.add(m);return m}
const astronaut=new T.Group();scene.add(astronaut);
const torso=part(astronaut,new T.CapsuleGeometry(.23,.52,6,12),white,0,0,0);
const head=part(astronaut,new T.SphereGeometry(.23,24,16),white,0,.64,0);
const visor=part(astronaut,new T.SphereGeometry(.185,24,16,0,Math.PI*2,0,Math.PI*.55),darkMetal,0,.64,.11);visor.rotation.x=Math.PI*.5;
const backpack=part(astronaut,new T.BoxGeometry(.42,.55,.20),darkMetal,0,.02,-.2);
function bone(parent,from,to,rad,material){const a=new T.Vector3(...from),b=new T.Vector3(...to),d=b.clone().sub(a);const m=part(parent,new T.CapsuleGeometry(rad,Math.max(.001,d.length()-2*rad),5,10),material,...a.clone().add(b).multiplyScalar(.5).toArray());m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return m}
const leftArm=bone(astronaut,[-.20,.22,0],[-.48,-.10,.02],.075,white), rightArm=bone(astronaut,[.20,.22,0],[.48,.03,.02],.075,white);
const leftLeg=bone(astronaut,[-.12,-.22,0],[-.18,-.68,0],.09,white),rightLeg=bone(astronaut,[.12,-.22,0],[.18,-.68,0],.09,white);
part(astronaut,new T.SphereGeometry(.095,12,8),gold,-.48,-.10,.02);part(astronaut,new T.SphereGeometry(.095,12,8),gold,.48,.03,.02);
const arrowGroup=new T.Group();scene.add(arrowGroup);
const arr1=new T.ArrowHelper(new T.Vector3(1,0,0),new T.Vector3(-.32,.55,3.05),.38,0xff6950,.12,.08);arrowGroup.add(arr1);
const arr2=new T.ArrowHelper(new T.Vector3(1,0,0),new T.Vector3(-.32,-.3,3.05),.68,0xffaa64,.16,.10);arrowGroup.add(arr2);
// Singularidade anelar ilustrativa e feixes de movimento.
const singular=new T.Group();scene.add(singular);
for(let i=0;i<3;i++){const m=new T.Mesh(new T.TorusGeometry(.8+i*.07,.018+i*.01,12,128),new T.MeshBasicMaterial({color:i===0?0xffe3ad:0xff812e,transparent:true,opacity:.85-i*.2}));m.rotation.x=.45+i*.14;singular.add(m)}
const emission=new T.Group();scene.add(emission);const particles=[];
for(let i=0;i<80;i++){const m=part(emission,new T.SphereGeometry(.065+(i%3)*.012,8,6),i%2?gold:white,0,0,0);particles.push(m)}
// Objeto 3D esquemático do satélite usado para observar raios gama.
const craft=new T.Group();scene.add(craft);
part(craft,new T.BoxGeometry(.58,.68,.48),darkMetal,0,0,0);
part(craft,new T.CylinderGeometry(.14,.25,.28,12),gold,0,.46,0);
part(craft,new T.BoxGeometry(.9,.40,.035),new T.MeshStandardMaterial({color:0x1d4778,metalness:.45,roughness:.35}),-.8,0,0);
part(craft,new T.BoxGeometry(.9,.40,.035),new T.MeshStandardMaterial({color:0x1d4778,metalness:.45,roughness:.35}),.8,0,0);
for(let i=-2;i<=2;i++){part(craft,new T.BoxGeometry(.012,.4,.04),gold,-.8+i*.14,0,.01);part(craft,new T.BoxGeometry(.012,.4,.04),gold,.8+i*.14,0,.01)}
const sinais=new T.Group();scene.add(sinais);const ondas=[];for(let i=0;i<4;i++){const o=new T.Mesh(new T.TorusGeometry(.35,.012,6,64),new T.MeshBasicMaterial({color:0xffb17d,transparent:true,opacity:.4}));sinais.add(o);ondas.push(o)}
const mapTexture=new T.TextureLoader().load('/ceu-estrelado.png');mapTexture.colorSpace=T.SRGBColorSpace;
const skyMap=new T.Mesh(new T.SphereGeometry(1,48,24),new T.MeshBasicMaterial({map:mapTexture,transparent:true,opacity:.5,depthWrite:false}));skyMap.position.set(0,.9,-1.5);skyMap.scale.set(2.2,.85,.1);scene.add(skyMap);
const asteroid=new T.Mesh(new T.IcosahedronGeometry(.64,2),new T.MeshStandardMaterial({color:0x75808a,metalness:.12,roughness:.95}));
const pa=asteroid.geometry.attributes.position;for(let i=0;i<pa.count;i++){const v=new T.Vector3(pa.getX(i),pa.getY(i),pa.getZ(i));let n=.85+.14*Math.sin(v.x*13+v.y*17+v.z*11);v.multiplyScalar(n);pa.setXYZ(i,v.x,v.y,v.z)}asteroid.geometry.computeVertexNormals();scene.add(asteroid);
const infoBits=new T.Group();scene.add(infoBits);const bits=[];for(let i=0;i<28;i++){let m=part(infoBits,new T.BoxGeometry(.09,.09,.09),i%2?gold:white,0,0,0);bits.push(m)}
const starFx=document.createElement('div');starFx.style.cssText='position:absolute;inset:0;pointer-events:none';document.getElementById('skyview').appendChild(starFx);const skyStars=[];
for(let i=0;i<12;i++){let e=document.createElement('div');e.style.cssText='position:absolute;border-radius:50%;background:#fff;transform:translate(-50%,-50%);box-shadow:0 0 22px 8px #ffe2a2,0 0 60px 20px #ee7744';starFx.appendChild(e);skyStars.push(e)}
const burst=new T.Mesh(new T.SphereGeometry(.7,24,16),new T.MeshBasicMaterial({color:0x9bdeff,transparent:true,opacity:0}));scene.add(burst);
const cap=document.querySelector('#caption');
function applyCaption(t){const cue=cuesFull.find(c=>t>=c.start&&t<c.end+.08);if(!cue){cap.innerHTML='';return}cap.innerHTML=cue.words.map((w,i)=>{let x=w.word.trim().replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));return `<span class="${t>=w.start&&t<w.end?'active':''}">${i?' ':''}${x}</span>`}).join('')}
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
window.renderAt=t=>{
  // A prévia aprovada permanece a base da abertura, com legendas alinhadas por reconhecimento local.
  baseAt(Math.min(t,9.999));applyCaption(t);let fade=0;for(const c of [20.1,32.94,47.4,61.4,72.6,83.62])fade=Math.max(fade,Math.max(0,1-Math.abs(t-c)/.22));document.getElementById('transition').style.opacity=fade*.94;
  astronaut.visible=arrowGroup.visible=singular.visible=emission.visible=craft.visible=burst.visible=asteroid.visible=infoBits.visible=sinais.visible=skyMap.visible=false;starFx.style.opacity='0';
  if(t<10){renderer.render(scene,cam);return}
  const skyview=document.getElementById('skyview'),skyfield=document.getElementById('skyfield');
  if(t<20.1){
    // O céu vai se concentrando num anel, seguido de envelhecimento estelar ilustrativo.
    const ring=sm(10.10,11.4,t),age=sm(14.1,19.7,t);skyview.style.opacity=1;
    let d=520+250*sm(10,12.3,t);skyfield.style.width=d+'px';skyfield.style.height=d+'px';skyfield.style.backgroundSize='100%';
    skyfield.style.maskImage=`radial-gradient(circle,transparent ${ring*51}%,black ${ring*60+1}%)`;
    skyfield.style.webkitMaskImage=skyfield.style.maskImage;
    skyfield.style.filter=`sepia(${age*.85}) brightness(${1-.58*age})`;
    skyfield.style.transform=`translate(-50%,-50%) rotate(${(t-10)*(t>=14?16:4)}deg)`; if(t>=14.14){starFx.style.opacity='1';skyStars.forEach((e,i)=>{let a=i*2.399+(t-14)*.12,r=d*(.36+.08*Math.sin(i)),phase=(t-14.14-i*.22);let glow=phase>0?Math.exp(-Math.abs(phase%1.4-.25)*4)*(1-sm(18.5,19.9,t)):0;e.style.left=(.46*W+Math.cos(a)*r)+'px';e.style.top=(.34*H+Math.sin(a)*r)+'px';let z=6+glow*35;e.style.width=z+'px';e.style.height=z+'px';e.style.opacity=glow;});}
    skyfield.style.boxShadow=`0 0 45px rgba(164,222,255,.9),0 0 115px rgba(59,139,255,.55)`;
    renderer.render(scene,cam);return;
  }
  skyview.style.opacity=0;skyfield.style.maskImage='none';skyfield.style.webkitMaskImage='none';skyfield.style.filter='none';
  group.visible=true;group.position.set(.55,.8,0);group.scale.setScalar(.8);group.rotation.set(0,0,0);rim.material.color.set('#ffe4ac');
  cam.position.set(.18*Math.sin(t*.45),.09*Math.sin(t*.35),10.3-.35*Math.sin(t*.4));cam.lookAt(0,0,0);disk.rotation.z=t*.12;streaks.visible=false;
  document.getElementById('ceu').style.opacity='.72';
  const phase=t;
  if(phase<32.94){
    astronaut.visible=true;astronaut.position.set(-.40,.57,3.1);astronaut.scale.setScalar(.9);astronaut.rotation.z=-.35+.5*sm(20.16,26.26,t);astronaut.position.x+=.26*sm(20.16,26.26,t);
    leftArm.rotation.z=.55*Math.sin(t*2.4);rightArm.rotation.z=-.55*Math.sin(t*2.0);leftLeg.rotation.z=.30*Math.sin(t*2.1);rightLeg.rotation.z=-.30*Math.sin(t*2.1);arrowGroup.scale.setScalar(1+.2*Math.sin(t*5));
    arrowGroup.visible=t<27.35;let stretch=sm(26.26,29.4,t);astronaut.scale.y=.9+stretch*.7;astronaut.scale.x=.9-stretch*.48;astronaut.position.x+=stretch*.35;
    particles.forEach((p,i)=>{let a=i*2.399,z=((i*7)%19)/19;p.position.set(.45+z*.8,1.05+Math.sin(a)*.8,2);p.scale.setScalar(.3+z)});emission.visible=t>=29.5&&t<32.94;
  }else if(phase<47.4){
    // Visão externa: pulsos emitidos se alongam e avermelham enquanto a imagem congela.
    sinais.visible=t<41.7;sinais.position.set(.3,.84,1.3);ondas.forEach((o,i)=>{let q=((t-32.94)*.42+i/4)%1;o.scale.setScalar(.5+q*3.2);o.material.opacity=(1-q)*.5;o.material.color.set('#ffe1a2').lerp(new T.Color('#e63227'),sm(36.8,40.5,t));});
    astronaut.visible=t<41.8;astronaut.position.set(.3,.84,1.1);astronaut.scale.setScalar(.55*(1-.7*sm(40.4,41.8,t)));astronaut.rotation.z=-.65;
    white.color.set('#d6e6f1').lerp(new T.Color('#b7483d'),sm(36.84,40.2,t));white.emissive.set('#000000').lerp(new T.Color('#4b0804'),sm(36.84,40.2,t));cam.position.z+=sm(33,40,t)*1.1;
    group.scale.setScalar(.83);group.position.set(.12,.9,0);
    document.getElementById('ceu').style.opacity=String(.72-.58*sm(44.3,47.3,t)); if(t>=44.28){skyview.style.opacity=sm(44.28,44.7,t);skyfield.style.width='850px';skyfield.style.height='850px';skyfield.style.backgroundSize='100%';skyfield.style.filter=`sepia(.7) brightness(${1-.9*sm(44.4,47.2,t)})`;skyfield.style.transform=`translate(-50%,-50%) rotate(${(t-44.28)*14}deg)`;}
  }else if(phase<61.4){
    // Giro do buraco e aproximação da singularidade em anel (modelo idealizado).
    white.color.set('#d6e6f1');white.emissive.set('#000000');group.position.set(0,.8,0);group.rotation.z=(t-47.4)*.11;
    let transition=sm(49.1,51.7,t);group.scale.setScalar(.85*(1-transition*.55));
    singular.visible=t>=49.1;singular.position.set(0,.83,2.1);singular.rotation.set(.35,(t-49.1)*.35,(t-49.1)*.17);singular.scale.setScalar(.35+1.0*transition+.28*sm(55.1,60.5,t));
    arrowGroup.visible=t>=55.1;arrowGroup.rotation.z=(t-55.1)*.12;arrowGroup.position.set(.25,.4,-1.1);
  }else if(phase<72.6){
    // Evaporação: partículas deixam o buraco enquanto ele encolhe.
    const decay=sm(61.4,71.9,t);group.position.set(0,.9,0);group.scale.setScalar(.90-.52*decay);emission.visible=true;
    particles.forEach((p,i)=>{let a=i*2.399+(t-61.4)*.24;let q=((i*.173+(t-61.4)*.22)%1),r=.5+q*2.2;p.position.set(Math.cos(a)*r,.8+Math.sin(a)*r*.8,1+Math.sin(a*2)*.3);p.scale.setScalar((1-q)*.8)});
    document.getElementById('ceu').style.opacity=String(.72-.6*sm(70.4,72.5,t));
  }else if(phase<83.62){
    // Representação da hipótese de primordial, seguida de brilho gama e satélite.
    group.position.set(t<77.8?.55:0,.9,0);group.scale.setScalar(.32+.07*sm(73.86,77.8,t));asteroid.visible=t<77.8;asteroid.position.set(-.55,.86,2.0);asteroid.rotation.set(t*.12,t*.4,t*.17);asteroid.scale.setScalar(.9+.1*Math.sin(t));burst.visible=t>=78.35&&t<80.1;
    let flash=sm(78.35,78.7,t)*(1-sm(78.9,80.0,t));burst.material.opacity=.55*flash;burst.position.set(0,.9,1);burst.scale.setScalar(.3+1.0*sm(78.35,79.2,t));
    emission.visible=t>=78.35;particles.forEach((p,i)=>{let a=i*2.399,q=((i*.093+(t-78.35)*.4)%1),r=.3+q*2.8;p.position.set(Math.cos(a)*r,.9+Math.sin(a)*r,1);p.scale.setScalar((1-q)*1.3)});
    craft.visible=t>=81.15;skyMap.visible=t>=81.15;craft.position.set(0,.9,2.8);craft.scale.setScalar(.9);craft.rotation.set(.15,.2+.12*Math.sin(t),-.15);group.visible=t<81.5;
  }else{
    // Encerramento: recuo e informação em aberto, sem resposta inventada.
    group.position.set(0,.9,0);group.scale.setScalar(.9-.5*sm(83.62,94.7,t));infoBits.visible=t>=88.9;bits.forEach((p,i)=>{let a=i*2.399+t*.55,q=((i*.061+(t-88.9)*.12)%1),r=2.0*(1-q)+.25;p.position.set(Math.cos(a)*r,.9+Math.sin(a)*r*.6,1.3);p.rotation.set(t*.6+i,t*.4,t*.7);p.scale.setScalar(.5+q*.6)});
    emission.visible=true;particles.forEach((p,i)=>{let a=i*2.399,q=((i*.071+(t-83.62)*.12)%1),r=3.2-q*2.6;p.position.set(Math.cos(a)*r,.9+Math.sin(a)*r,1);p.scale.setScalar(.4+.4*(1-q))});
  }
  renderer.render(scene,cam)
};
window.renderAt(0);window.ready=true;
