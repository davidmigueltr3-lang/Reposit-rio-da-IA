// Amostra visual ilustrativa baseada no início do plano fornecido.
import * as T from 'three';
const W=1080,H=1920;
const renderer=new T.WebGLRenderer({canvas:document.querySelector('canvas'),antialias:true,preserveDrawingBuffer:true});renderer.setSize(W,H,false);renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.0;
const scene=new T.Scene();scene.background=new T.Color('#030713');const camera=new T.PerspectiveCamera(35,W/H,.1,100);camera.position.set(0,0,12);camera.lookAt(0,0,0);
let seed=9311;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
const pts=[];for(let i=0;i<1000;i++)pts.push((rand()-.5)*30,(rand()-.5)*35,-6-rand()*12);const starGeo=new T.BufferGeometry();starGeo.setAttribute('position',new T.Float32BufferAttribute(pts,3));const stars=new T.Points(starGeo,new T.PointsMaterial({color:'#bad6ff',size:.035,sizeAttenuation:true,transparent:true,opacity:.8}));scene.add(stars);
const bh=new T.Group();bh.position.y=1.1;scene.add(bh);const dark=new T.Mesh(new T.SphereGeometry(.82,64,48),new T.MeshBasicMaterial({color:'#010103'}));bh.add(dark);
const rim=new T.Mesh(new T.TorusGeometry(.845,.018,12,128),new T.MeshBasicMaterial({color:'#ffcf91'}));bh.add(rim);
const u={clock:{value:0}};const diskMat=new T.ShaderMaterial({transparent:true,side:T.DoubleSide,depthWrite:false,uniforms:u,vertexShader:`varying vec2 v;void main(){v=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec2 v;uniform float clock;void main(){float r=length(v);float a=atan(v.y,v.x);float n=.5+.25*sin(r*44.-a*5.+clock)+.25*sin(r*70.+a*7.-clock*.7);float edge=smoothstep(.88,1.04,r)*(1.-smoothstep(1.50,1.72,r));vec3 c=mix(vec3(.48,.07,.012),vec3(1.,.62,.18),clamp(n,0.,1.));c*=1.15-.27*(v.x/1.7);gl_FragColor=vec4(c,edge*.92);}`});const disk=new T.Mesh(new T.RingGeometry(.89,1.72,128,12),diskMat);disk.rotation.x=1.08;bh.add(disk);
// Faixas luminosas curvas são uma representação artística da distorção, não uma simulação quantitativa.
const arcs=[];for(let i=0;i<6;i++){const x=(i-2.5)*.34;let curve=new T.CubicBezierCurve3(new T.Vector3(x-1.6,2.0,-.5),new T.Vector3(x-1.35,1.6,-.3),new T.Vector3(x+.2,.3,.2),new T.Vector3(x+1.4,.9,.35));let m=new T.MeshBasicMaterial({color:i%2?'#6fcfff':'#d1e7ff',transparent:true,opacity:0,depthWrite:false});let mesh=new T.Mesh(new T.TubeGeometry(curve,64,.009,5,false),m);bh.add(mesh);arcs.push(mesh)}

// Human scale in the falling POV: a small silhouette pulled toward the horizon.
const traveler = new T.Group(); scene.add(traveler);
const silhouette = new T.MeshBasicMaterial({color:0x131822});
const edge = new T.MeshBasicMaterial({color:0xffb16a});
function limb(a,b,r,mat=silhouette){const d=new T.Vector3().subVectors(b,a);const m=new T.Mesh(new T.CylinderGeometry(r,r*.72,d.length(),8),mat);m.position.copy(a).add(b).multiplyScalar(.5);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());traveler.add(m)}
const head=new T.Mesh(new T.SphereGeometry(.12,16,12),silhouette);head.position.y=.38;traveler.add(head);
limb(new T.Vector3(0,.23,0),new T.Vector3(0,-.2,0),.11);
limb(new T.Vector3(-.04,.16,0),new T.Vector3(-.3,.28,0),.045);limb(new T.Vector3(.04,.16,0),new T.Vector3(.3,.28,0),.045);
limb(new T.Vector3(-.05,-.16,0),new T.Vector3(-.15,-.52,0),.05);limb(new T.Vector3(.05,-.16,0),new T.Vector3(.15,-.52,0),.05);
const helmet=new T.Mesh(new T.TorusGeometry(.125,.011,5,24),edge);helmet.position.set(0,.38,.1);traveler.add(helmet);
const ringGroup=new T.Group();scene.add(ringGroup);ringGroup.position.set(0,1.05,.6);
const skyRings=[];for(let i=0;i<7;i++){let m=new T.MeshBasicMaterial({color:i%2?0xa3ddff:0xf0f4ff,transparent:true,opacity:0,depthWrite:false});let r=new T.Mesh(new T.TorusGeometry(1.28+i*.16,.012+i*.003,8,128),m);ringGroup.add(r);skyRings.push(r)}
const caption=document.querySelector('#caption');const cues=[{s:0,e:1.78,t:'Você cai num\nburaco negro.'},{s:2.35,e:3.3,t:'O que você vê'},{s:3.3,e:4.58,t:'nos últimos 30 segundos?'},{s:5.27,e:7.18,t:'Primeiro, o céu encolhe.'},{s:7.81,e:9.5,t:'A luz do universo'},{s:9.5,e:10.02,t:'inteiro comprime num anel.'}];
const smooth=(a,b,t)=>{const q=Math.max(0,Math.min(1,(t-a)/(b-a)));return q*q*(3-2*q)};
window.renderAt=(t)=>{
  // Acceleration, then a new angle as the sky closes and the lens ring forms.
  const dive=smooth(0,2.25,t), reset=smooth(2.25,2.65,t), close=smooth(5.15,7.3,t), focus=smooth(7.7,9.8,t);
  camera.position.set(.8*Math.sin(t*.7)*(1-close),.05+close*.5,12-5*dive+4*reset-1.5*close);
  camera.lookAt(.24*Math.sin(t*.6),.9+close*.3,0);
  bh.rotation.y=.14*Math.sin(t*.7);bh.rotation.z=.05*Math.sin(t*.8);disk.rotation.z=t*.19;u.clock.value=t*2.8;
  stars.rotation.z=t*.04+close*.28;stars.scale.setScalar(1-close*.4);
  traveler.visible=t<4.6; traveler.position.set(-.45+.35*dive,-.2+.75*dive,3.8-2.5*dive);traveler.rotation.z=-.5+.5*dive;traveler.scale.setScalar(.95-.6*dive);
  ringGroup.rotation.z=t*.14;ringGroup.scale.setScalar(1.8-.65*close-.25*focus);
  skyRings.forEach((r,i)=>{r.material.opacity=smooth(5.25+i*.13,6.1+i*.13,t)*(.22+.28*focus);r.scale.setScalar(1+.02*Math.sin(t*3+i));});
  arcs.forEach((arc,i)=>{arc.material.opacity=smooth(5.1+i*.1,6+i*.1,t)*(.2+.2*(.5+.5*Math.sin(t*2.2-i)));arc.rotation.z=.06*Math.sin(t*.6+i)});
  caption.textContent=(cues.find(c=>t>=c.s&&t<c.e)||{}).t||'';renderer.render(scene,camera)
};window.renderAt(0);window.ready=true;
