// Estudo 3D para o trecho dos sinais: mesmas identidades, nave, caminho e receptor.
// Esquema ilustrativo; nenhuma escala ou dilatação é quantitativa.
import * as T from 'three';
import {criarPessoa3D} from '/vetor/ativos/pessoa3d.js';
const mat=(c,e=0,m=.18)=>new T.MeshStandardMaterial({color:c,roughness:.42,metalness:m,emissive:c,emissiveIntensity:e});
const smooth=(a,b,t)=>{let x=Math.max(0,Math.min(1,(t-a)/(b-a)));return x*x*(3-2*x)};
const box=(x,y,z,m,px=0,py=0,pz=0)=>{let o=new T.Mesh(new T.BoxGeometry(x,y,z),m);o.position.set(px,py,pz);return o};
const ball=(r,m,x=0,y=0,z=0)=>{let o=new T.Mesh(new T.SphereGeometry(r,32,20),m);o.position.set(x,y,z);return o};
const ring=(r,w,m)=>new T.Mesh(new T.TorusGeometry(r,w,10,96),m);
function sceneBase(){const s=new T.Scene();s.background=new T.Color('#050b17');s.add(new T.HemisphereLight(0xcce8ff,0x102037,1.6));let a=new T.DirectionalLight(0xffd1a0,2.3);a.position.set(-3,5,8);s.add(a);let b=new T.DirectionalLight(0x5daeff,1.5);b.position.set(5,2,-3);s.add(b);return s}
function stars(scene){let seed=701;function rand(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}let xyz=[];for(let i=0;i<700;i++)xyz.push((rand()-.5)*40,(rand()-.5)*40,-12-rand()*10);let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));scene.add(new T.Points(geo,new T.PointsMaterial({color:0xc5dfff,size:.025,transparent:true,opacity:.7})));}
function makeRoom(distant=false){const s=sceneBase();stars(s);let steel=mat('#385169',0,.7),dark=mat('#14253b',0,.45),cyan=mat('#54bcdf',.45,.35),amber=mat('#ffb364',.7,.15);
 s.add(box(5.5,3.6,.24,dark,0,1.38,-1.2),box(5.5,.18,2.4,steel,0,-.24,-.25));
 s.add(box(5.5,.15,.28,steel,0,3.15,-1),box(.16,3.6,.28,steel,-2.6,1.38,-1),box(.16,3.6,.28,steel,2.6,1.38,-1));
 // A vigia e as superfícies têm profundidade real, não são fotos ou recortes.
 let win=ball(.98,mat('#071a30',.15,.1),0,1.68,-.96);win.scale.set(1,.8,.05);s.add(win);let frame=ring(.99,.085,steel);frame.scale.y=.8;frame.position.set(0,1.68,-.86);s.add(frame);let rim=ring(.90,.012,cyan);rim.scale.y=.8;rim.position.set(0,1.68,-.75);s.add(rim);
 // No exterior, as mesmas estrelas e o buraco negro sustentam a continuidade do espaço.
 for(let i=0;i<20;i++){let x=Math.sin(i*11.3)*.73,y=Math.cos(i*7.7)*.55;let star=ball(.009+(i%3)*.003,new T.MeshBasicMaterial({color:0xd6eeff}),x,1.68+y,-.68);s.add(star)}
 let windowHole=makeHole();windowHole.position.set(.12,1.73,-.62);windowHole.scale.setScalar(distant?.15:.25);s.add(windowHole);
 for(const x of [-2.25,2.25]){s.add(box(.20,2.7,.18,steel,x,1.38,-.82));for(let j=0;j<5;j++)s.add(box(.08,.07,.03,j%2?cyan:amber,x,.5+j*.43,-.70))}
 const panel=new T.Group();panel.add(box(1.25,.32,.78,steel),box(1.08,.04,.65,mat('#203e56',.05,.3),0,.18,0));panel.rotation.x=1.02;panel.position.set(.45,.74,1);s.add(panel);
 let buttons=[];for(let k=0;k<5;k++){let bm=mat(k===1?'#ffb364':'#54bcdf',.3,.35);panel.add(box(.13,.032,.11,bm,-.42+k*.21,.21,.13));buttons.push(bm)}
 let glow=ball(.055,cyan,.67,.99,1.24);s.add(glow);let arcs=[];for(let i=0;i<3;i++){let m=new T.MeshBasicMaterial({color:0x64dfff,transparent:true,opacity:.3,depthWrite:false});let r=ring(.14,.012,m);r.position.set(.67,.99,1.3);s.add(r);arcs.push(r)}
 return {s,glow,arcs,buttons,windowHole};}
function makeHole(){let g=new T.Group();let black=new T.MeshBasicMaterial({color:0x010104});g.add(ball(.68,black));let disk=new T.Group();disk.rotation.x=1.12;let dm=new T.ShaderMaterial({transparent:true,side:T.DoubleSide,depthWrite:false,uniforms:{u:{value:0}},vertexShader:'varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 p;uniform float u;void main(){float r=length(p),a=atan(p.y,p.x);float v=.5+.25*sin(r*50.-a*4.+u)+.25*sin(r*72.+a*8.-u*.7);float k=smoothstep(.72,.88,r)*(1.-smoothstep(1.32,1.58,r));vec3 c=mix(vec3(.42,.045,.008),vec3(1.,.62,.16),v);gl_FragColor=vec4(c,k*.95);}'});disk.add(new T.Mesh(new T.RingGeometry(.72,1.58,128,8),dm));g.add(disk);let rim=ring(.695,.014,new T.MeshBasicMaterial({color:0xffd6a0}));g.add(rim);g.userData.disk=dm;return g;}
function makeShip(){let g=new T.Group(),white=mat('#cddce3',0,.6),blue=mat('#5bd6f7',.3,.35),steel=mat('#263e52',0,.6),light=mat('#ffe4a4',1.1,.1);
 let hull=new T.Mesh(new T.CapsuleGeometry(.22,.66,8,32),white);hull.rotation.z=-Math.PI/2;g.add(hull);let n=new T.Mesh(new T.ConeGeometry(.22,.30,32),white);n.rotation.z=-Math.PI/2;n.position.x=.58;g.add(n);
 let glass=ball(.16,blue,.16,.16,.02);glass.scale.set(1.6,.75,.85);g.add(glass);for(let x of [-.30,-.1]){let w=ball(.053,blue,x,.13,.18);w.scale.set(1.2,.8,.35);g.add(w)}
 let shape=new T.Shape();shape.moveTo(-.35,-.10);shape.lineTo(-.56,-.35);shape.lineTo(-.1,-.30);shape.lineTo(.07,-.10);shape.closePath();let wing=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:.1,bevelEnabled:true,bevelSize:.025,bevelThickness:.02,bevelSegments:2}),steel);wing.position.z=-.05;g.add(wing);
 let nozzle=new T.Mesh(new T.CylinderGeometry(.14,.18,.19,24),steel);nozzle.rotation.z=Math.PI/2;nozzle.position.x=-.56;g.add(nozzle);let fire=ball(.11,light,-.67,0,0);fire.scale.set(1.7,.6,.6);g.add(fire);g.userData.fire=fire;return g;}
function makeStation(){let g=new T.Group(),metal=mat('#b7c8d0',0,.7),dark=mat('#1a3856',0,.6),cyan=mat('#61c9ea',.35,.4);
 let body=new T.Mesh(new T.CylinderGeometry(.20,.20,.70,32),metal);body.rotation.z=Math.PI/2;g.add(body);
 for(let side of [-1,1]){g.add(box(.67,.16,.1,dark,side*.72,0,0));for(let k=0;k<4;k++)g.add(box(.015,.16,.03,cyan,side*(.46+k*.15),0,.07))}
 g.add(box(.12,.20,.12,dark,0,.20,0));let dish=new T.Mesh(new T.ConeGeometry(.19,.14,32,1,true),metal);dish.rotation.z=Math.PI;dish.position.y=.37;g.add(dish);g.add(ball(.045,cyan,0,.44,0));return g;}
export function criarSinais(renderer,heroTemplate){
 const cabin=makeRoom(false),control=makeRoom(true);let p=criarPessoa3D({genero:'m',corpo:'medio',escala:1,pele:'trigo',cabelo:{estilo:'curto',cor:'castanho'},roupa:{tipo:'camiseta-calca',cor:'laranja',cor2:'azul',corManga:'branco'},pose:'apontando',semente:4,acessorio:false});p.raiz.position.set(-.65,-.08,0);p.raiz.scale.set(-1.3,1.3,1.3);cabin.s.add(p.raiz);
 let observer=heroTemplate.clone(true);observer.position.set(-.65,-.08,0);observer.scale.setScalar(1.3);control.s.add(observer);let arm=observer.getObjectByName('heroi_oB'),elbow=observer.getObjectByName('heroi_cB');let arm0=arm?.quaternion.clone(),elbow0=elbow?.quaternion.clone();
 const wide=sceneBase();stars(wide);let hole=makeHole();hole.position.set(-.15,1.60,-1);wide.add(hole);let ship=makeShip();wide.add(ship);let station=makeStation();station.position.set(-1.20,2.7,.2);station.scale.setScalar(.85);wide.add(station);
 let pulses=[];for(let i=0;i<5;i++){let m=mat('#7adfff',.9,.1);let dot=ball(.055,m);wide.add(dot);pulses.push(dot)}
 const recv=sceneBase();stars(recv);let receiver=makeStation();receiver.scale.setScalar(1.08);receiver.position.set(0,1.42,0);recv.add(receiver);let recvDots=[];for(let i=0;i<3;i++){let d=ball(.08,mat('#ff7c68',1.0,.05));recv.add(d);recvDots.push(d)}let recvRings=[];for(let i=0;i<3;i++){let m=new T.MeshBasicMaterial({color:0xff8570,transparent:true,opacity:.3,depthWrite:false});let r=ring(.30,.015,m);r.position.set(0,2.11,.3);recv.add(r);recvRings.push(r)}
 let cam=new T.PerspectiveCamera(35,540/960,.1,100);let axis=new T.Vector3(0,0,1);
 function animateRoom(obj,t,isControl){let v=(t*1.7)%1;obj.glow.material.emissiveIntensity=.45+.8*(.5+.5*Math.sin(t*5));obj.windowHole.userData.disk.uniforms.u.value=t;obj.buttons.forEach((b,i)=>b.emissiveIntensity=.25+.7*Math.max(0,Math.sin(t*4-i*.8)));obj.arcs.forEach((a,i)=>{let q=(v-i*.24+2)%1;a.scale.setScalar(.45+q*1.8);a.material.opacity=(1-q)*.55;a.material.color.set(isControl?0xff806e:0x64dfff)});}
 const transitions=[11.75,14.2,16.35];
 function draw(t){let k=t<11.75?0:t<14.2?1:t<16.35?2:3;let s=k===0?cabin.s:k===1?wide:k===2?recv:control.s;cam.position.set(.03*Math.sin(t*.7),.27+.03*Math.sin(t*.6),9.5);cam.lookAt(0,.30,0);
 if(k===0){p.animar(t,'apontando',{yaw:108,yawCabeca:100,yawOlhos:100});let reach=smooth(8.7,9.4,t)*(1-smooth(10.45,11.3,t));p.juntas.bracos[0].ombro.rotation.z-=.65*(1-reach);p.juntas.bracos[0].cot.rotation.z+=.65*(1-reach);cam.position.z=9.5-.55*smooth(8.7,11.5,t);animateRoom(cabin,t,false)}
 if(k===1){cam.position.set(0,.15,13);cam.lookAt(0,.15,0);let u=smooth(11.75,14.2,t);ship.position.set(.95+.2*u,-.10,0);ship.scale.setScalar(.85);ship.rotation.z=.04*Math.sin(t);ship.userData.fire.scale.x=1.5+.5*Math.sin(t*11);hole.userData.disk.uniforms.u.value=t;for(let i=0;i<pulses.length;i++){let q=(t*.35-i*.23+30)%1,x=(1-q)*(1-q)*ship.position.x+2*(1-q)*q*1.55+q*q*(-1.2),y=(1-q)*(1-q)*ship.position.y+2*(1-q)*q*2.8+q*q*2.7;let d=pulses[i];d.position.set(x,y,1);d.material.color.set('#80ddff').lerp(new T.Color('#ff7667'),q*.75);d.material.emissive.copy(d.material.color);d.scale.setScalar(.8+.25*Math.sin(q*Math.PI));}}
 if(k===2){cam.position.set(0,.7,8.5);cam.lookAt(0,.7,0);for(let i=0;i<recvDots.length;i++){let q=(t*.52-i*.35+30)%1;recvDots[i].position.set(1.7-1.7*q,2.1+.06*Math.sin(q*6),.5);recvDots[i].scale.setScalar(.8+.25*q)}recvRings.forEach((r,i)=>{let q=(t*1.1-i/3+30)%1;r.scale.setScalar(.5+q);r.material.opacity=(1-q)*.6})}
 if(k===3){observer.rotation.y=.12*Math.sin(t*.6);if(arm&&elbow){arm.quaternion.copy(arm0).multiply(new T.Quaternion().setFromAxisAngle(axis,-1.05-.48*smooth(16.5,17.1,t)*(1-smooth(17.6,18.25,t))));elbow.quaternion.copy(elbow0).multiply(new T.Quaternion().setFromAxisAngle(axis,.2+.08*Math.sin(t*2-.4)))}animateRoom(control,t,true)}
 renderer.render(s,cam);let fade=0;for(const x of transitions){fade=Math.max(fade,smooth(x-.2,x,t)*(1-smooth(x,x+.2,t)))}return fade;
 }
 return {draw};
}
