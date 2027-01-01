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
};window.renderAt(0);window.ready=true;
