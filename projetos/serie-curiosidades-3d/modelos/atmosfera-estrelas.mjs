import {material,sphere,line,link,ring,addOutline,clamp} from './base.mjs';
import {criarGuia,toon} from './personagem-guia.mjs';

const GOLD='#ffe59a',CYAN='#70dced',ICE='#a9f3ff',PINK='#ffa6bb',INK='#101b2b';
function point(T,parent,x,y,z=.2,r=.05,color='#fff5c7',name='ponto-luminoso'){
 const mat=new T.MeshStandardMaterial({color,emissive:color,emissiveIntensity:.18,roughness:.28,metalness:.02});
 return sphere(T,parent,r,mat,[x,y,z],[1,1,1],name)
}
function tube(T,parent,points,r,color,opacity=1,name='raio-de-luz'){
 const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
 const mat=new T.MeshStandardMaterial({color,emissive:color,emissiveIntensity:.24,roughness:.24,metalness:.03,transparent:opacity<1,opacity,depthWrite:false});
 const mesh=new T.Mesh(new T.TubeGeometry(curve,Math.max(24,points.length*7),r,10,false),mat);
 mesh.name=name;parent.add(mesh);return {mesh,curve}
}
function panel(T,parent,x,y,w,h,color='#142843',z=-.9){
 const mat=new T.MeshStandardMaterial({color,roughness:.78,metalness:.08});const mesh=new T.Mesh(new T.BoxGeometry(w,h,.42),mat);mesh.position.set(x,y,z);mesh.name='moldura-de-comparacao';mesh.castShadow=true;mesh.receiveShadow=true;addOutline(T,mesh,'#526982',32);parent.add(mesh);return mesh
}
const textureCache=new WeakMap();
function surfaceTexture(T,type='gas'){
 let byType=textureCache.get(T);if(!byType){byType=new Map();textureCache.set(T,byType)}if(byType.has(type))return byType.get(type);
 const width=384,height=192,data=new Uint8Array(width*height*4),wrap=d=>Math.atan2(Math.sin(d),Math.cos(d));
 const continents=[[-1.95,.42,.50,.34],[-1.25,-.15,.34,.48],[-.40,.74,.30,.19],[.18,.24,.46,.32],[.88,-.10,.45,.50],[1.75,.45,.58,.26],[2.35,-.52,.34,.23],[-2.65,-.60,.42,.30]];
 for(let py=0;py<height;py++)for(let px=0;px<width;px++){
  const lon=px/width*Math.PI*2-Math.PI,lat=(.5-py/height)*Math.PI,i=(py*width+px)*4;
  let c;if(type==='earth'){
   let land=false;for(const [cx,cy,rx,ry] of continents){const lx=wrap(lon-cx)/(rx*(.75+.25*Math.cos(lat))),ly=(lat-cy)/ry,n=.05*Math.sin(lon*11+lat*7)+.035*Math.sin(lon*23-lat*13);if(lx*lx+ly*ly<1+n){land=true;break}}
   const cloudNoise=Math.sin(lon*7+Math.sin(lat*9))*Math.sin(lat*18+Math.cos(lon*5));
   if(Math.abs(lat)>1.34){c=[194,221,230]}else if(land)c=[Math.round(45+14*Math.sin(lat*4)),Math.round(119+18*Math.sin(lon*5)),Math.round(79+12*Math.cos(lat*8))];else c=[Math.round(16+12*(.5+.5*Math.sin(lat*10))),Math.round(75+28*(.5+.5*Math.sin(lon*3+lat*4))),Math.round(145+48*(.5+.5*Math.cos(lon*4-lat*3)))];
   if(cloudNoise>.70)c=[Math.round(c[0]*.38+224*.62),Math.round(c[1]*.38+236*.62),Math.round(c[2]*.38+243*.62)]
  }else{
   const band=Math.sin(lat*19+Math.sin(lon*3.2)*.44+Math.sin(lon*7+lat*4)*.13),storm=Math.pow((wrap(lon-.72)/.32),2)+Math.pow((lat+.15)/.22,2)<1;
   c=storm?[174,79,52]:band>.35?[206,158,112]:band<-.58?[103,80,72]:[171,119,85];
  }
  data[i]=c[0];data[i+1]=c[1];data[i+2]=c[2];data[i+3]=255
 }
 const texture=new T.DataTexture(data,width,height,T.RGBAFormat);texture.colorSpace=T.SRGBColorSpace;texture.wrapS=T.RepeatWrapping;texture.magFilter=T.LinearFilter;texture.minFilter=T.LinearMipmapLinearFilter;texture.generateMipmaps=true;texture.needsUpdate=true;byType.set(type,texture);return texture
}
function star(T,parent,x,y,{radius=.18,z=.35,color=GOLD,glow=.72,name='estrela-pontual'}={}){
 const group=new T.Group();group.position.set(x,y,z);group.name=name;
 const shell=new T.Mesh(new T.SphereGeometry(radius*2.05,28,20),new T.MeshBasicMaterial({color,transparent:true,opacity:.105,depthWrite:false,side:T.BackSide,toneMapped:false}));shell.name='corona-volumetrica-da-estrela';group.add(shell);
 const aura=new T.Mesh(new T.SphereGeometry(radius*1.45,28,20),new T.MeshBasicMaterial({color:'#ffd878',transparent:true,opacity:.20,depthWrite:false,toneMapped:false}));aura.name='camada-incandescente-da-corona';group.add(aura);
 const body=new T.Mesh(new T.SphereGeometry(radius,36,28),new T.MeshStandardMaterial({color:'#ffe6a0',emissive:'#ffbf42',emissiveIntensity:1.35,roughness:.18,metalness:0}));body.name='fotosfera-estelar-volumetrica';body.castShadow=false;group.add(body);
 const core=sphere(T,group,radius*.40,new T.MeshBasicMaterial({color:'#fffdf0',toneMapped:false}),[0,0,radius*.40],[1,1,.78],'nucleo-luminoso-3d');
 const light=new T.PointLight('#ffd477',Math.max(.8,glow*2.1),radius*13,2);light.position.set(0,0,.05);light.name='luz-da-fotosfera';group.add(light);
 parent.add(group);return {group,body,core,aura,halo:shell,radius,light};
}
function planet(T,parent,x,y,{radius=.46,z=.25,color='#e9a870',name='planeta',surface='gas'}={}){
 const group=new T.Group();group.position.set(x,y,z);group.name=name;
 const geom=new T.SphereGeometry(radius,40,28);const body=new T.Mesh(geom,new T.MeshStandardMaterial({map:surfaceTexture(T,surface),color:'#fff',roughness:surface==='gas'?.62:.78,metalness:.025,emissive:surface==='gas'?'#392016':'#101d28',emissiveIntensity:.08}));body.name='globo-planetario-texturizado';body.castShadow=true;body.receiveShadow=true;group.add(body);
 const atmosphere=new T.Mesh(new T.SphereGeometry(radius*1.07,36,24),new T.MeshBasicMaterial({color:ICE,transparent:true,opacity:.12,side:T.BackSide,depthWrite:false,toneMapped:false}));atmosphere.name='atmosfera-sutil-do-planeta';group.add(atmosphere);
 const sources=[];for(let i=0;i<7;i++){const a=i/7*Math.PI*2,dx=Math.cos(a)*radius*.49,dy=Math.sin(a)*radius*.36,dz=Math.sqrt(Math.max(.01,radius*radius-dx*dx-dy*dy))+.012,p=point(T,group,dx,dy,dz,.031,i%2?'#e8fbff':'#fff5c7',`regiao-luminosa-${i+1}-do-disco`);p.visible=false;sources.push(p)}
 parent.add(group);return {group,body,rim:atmosphere,sources,radius,atmosphere};
}
function earth(T,parent,x,y,radius=.74,{color='#277ba0',name='terra'}={}){
 const group=new T.Group();group.position.set(x,y,.02);group.name=name;
 const body=new T.Mesh(new T.SphereGeometry(radius,40,28),new T.MeshStandardMaterial({map:surfaceTexture(T,'earth'),color:'#fff',roughness:.84,metalness:.015,emissive:'#071d35',emissiveIntensity:.07}));body.name='globo-terrestre-texturizado-3d';body.castShadow=true;body.receiveShadow=true;group.add(body);
 const atmosphere=new T.Mesh(new T.SphereGeometry(radius*1.085,36,26),new T.MeshBasicMaterial({color:'#56c9f0',transparent:true,opacity:.19,side:T.BackSide,depthWrite:false,toneMapped:false}));atmosphere.name='casca-volumetrica-da-atmosfera';group.add(atmosphere);
 const cloudLayer=new T.Mesh(new T.SphereGeometry(radius*1.018,32,22),new T.MeshBasicMaterial({color:'#eaf6fb',transparent:true,opacity:.085,side:T.FrontSide,depthWrite:false,toneMapped:false}));cloudLayer.name='faixa-de-nuvens-na-superficie';group.add(cloudLayer);
 parent.add(group);return {group,body,atmosphere,cloudLayer,radius};
}
function wave(T,parent,x1,x2,y,{amp=.15,phase=0,z=.05,color=CYAN,r=.027,opacity=.9,name='camada-de-ar'}={}){
 const pts=[];for(let i=0;i<=20;i++){const u=i/20,x=x1+(x2-x1)*u,yy=y+amp*Math.sin(u*8+phase)+amp*.26*Math.sin(u*17-phase*.7);pts.push([x,yy,z])}
 return tube(T,parent,pts,r,color,opacity,name);
}
function photonTrail(T,parent,points,{count=9,color='#fff2b8',speed=.12,radius=.045}={}){
 const path=tube(T,parent,points,.026,color,.70,'feixe-continuo-de-fotons'),particles=[];
 for(let i=0;i<count;i++)particles.push(point(T,parent,0,0,.48,radius,i%3===0?ICE:color,'pacote-de-luz-em-viagem'));
 return {path,particles,count,speed};
}
function movePhotons(trail,t){
 for(let i=0;i<trail.count;i++){const u=(t*trail.speed+i/trail.count)%1,p=trail.path.curve.getPoint(u);trail.particles[i].position.set(p.x,p.y,.50);trail.particles[i].visible=true}
}
function chart(T,parent,{x=0,y=-1.15,w=3.5,h=1.05,type='steady',color='#91f0cf'}={}){
 const g=new T.Group();g.position.set(x,y,.16);g.name=`grafico-${type}`;
 tube(T,g,[[-w/2,-h/2,0],[-w/2,h/2,0]],.014,'#9ab1c4',.58,'eixo-de-intensidade');
 tube(T,g,[[-w/2,-h/2,0],[w/2,-h/2,0]],.014,'#9ab1c4',.58,'eixo-do-tempo');
 for(let i=1;i<4;i++){const xx=-w/2+i*w/4;tube(T,g,[[xx,-h/2,0],[xx,h/2,0]],.008,'#6f879e',.18,'grade-vertical');const yy=-h/2+i*h/4;tube(T,g,[[-w/2,yy,0],[w/2,yy,0]],.008,'#6f879e',.18,'grade-horizontal')}
 const pts=[];for(let i=0;i<=32;i++){const u=i/32,xx=-w/2+.10+u*(w-.20);let yy=0;if(type==='jitter')yy=.22*Math.sin(u*42)+.10*Math.sin(u*77+.4);else if(type==='sum')yy=.06*Math.sin(u*24)+.035*Math.sin(u*55);pts.push([xx,yy,0.04])}
 const trace=tube(T,g,pts,.027,color,.96,`curva-de-brilho-${type}`);const marker=point(T,g,-w/2+.1,0,.09,.075,GOLD,'marcador-de-leitura');g.add(marker);parent.add(g);return {group:g,marker,w,h,type};
}
function makeEye(T,parent,x,y,scale=.55){
 const g=new T.Group();g.position.set(x,y,.58);g.scale.setScalar(scale);g.name='olho-volumetrico-do-observador';
 const white=sphere(T,g,.37,new T.MeshStandardMaterial({color:'#edf4f2',roughness:.34,metalness:.01}),[0,0,0],[1,.76,.62],'esclera-esferica');
 const iris=sphere(T,g,.165,new T.MeshStandardMaterial({color:'#318eaa',metalness:.12,roughness:.26}),[.12,0,.275],[1,1,.62],'iris-com-volume');
 const pupil=sphere(T,g,.082,new T.MeshStandardMaterial({color:'#111b27',roughness:.16}),[.15,0,.37],[1,1,.58],'pupila-esferica');
 const highlight=sphere(T,g,.033,new T.MeshBasicMaterial({color:'#fff',toneMapped:false}),[.19,.065,.414],[1,1,.55],'reflexo-no-olho');
 const lid=new T.Mesh(new T.TorusGeometry(.38,.026,10,40),new T.MeshStandardMaterial({color:'#8fc5ce',roughness:.33,metalness:.12}));lid.scale.y=.76;lid.position.z=.03;lid.name='aro-orbital-de-protecao';g.add(lid);
 parent.add(g);return {group:g,white,iris,pupil,highlight,lid};
}
function hill(T,parent,{x=0,y=-2.35,w=6.8,h=1.8,color='#214253',name='morro'}={}){
 const s=new T.Shape();s.moveTo(-w/2,-h);s.lineTo(-w/2,0);s.bezierCurveTo(-w*.32,h*.38,-w*.16,-h*.18,0,h*.15);s.bezierCurveTo(w*.16,h*.42,w*.28,-h*.04,w/2,h*.18);s.lineTo(w/2,-h);s.closePath();
 const geo=new T.ExtrudeGeometry(s,{depth:1.25,bevelEnabled:true,bevelSegments:3,steps:1,bevelSize:.10,bevelThickness:.08,curveSegments:18});geo.computeVertexNormals();
 const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({color,roughness:.92,metalness:.01}));mesh.position.set(x,y,-1.55);mesh.name=name;mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh;
}
function mountainRidge(T,parent){
 const s=new T.Shape();s.moveTo(-4.2,-4.75);s.lineTo(-4.2,-3.70);s.lineTo(-3.62,-3.48);s.lineTo(-3.02,-3.14);s.lineTo(-2.56,-3.28);s.lineTo(-2.02,-2.96);s.lineTo(-1.42,-2.67);s.lineTo(-.84,-2.49);s.lineTo(-.42,-2.37);s.lineTo(-.20,-2.25);s.lineTo(.18,-2.10);s.lineTo(1.45,-2.10);s.lineTo(1.74,-2.10);s.lineTo(2.10,-2.38);s.lineTo(2.55,-2.58);s.lineTo(3.10,-2.72);s.lineTo(3.56,-3.04);s.lineTo(4.2,-3.45);s.lineTo(4.2,-4.75);s.closePath();
 const geo=new T.ExtrudeGeometry(s,{depth:1.35,bevelEnabled:true,bevelSegments:2,steps:1,bevelSize:.07,bevelThickness:.06,curveSegments:4});geo.computeVertexNormals();
 const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({color:'#263e55',roughness:.94,metalness:.01}));mesh.position.set(0,0,-1.55);mesh.name='crista-rochosa-com-cume-plano';mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);addOutline(T,mesh,'#101f2c',28);return mesh;
}
function telescope(T,parent,x,y,{scale=1,angle=.56,color='#344b61'}={}){
 const g=new T.Group();g.position.set(x,y,.12);g.scale.setScalar(scale);g.name='telescopio-refrator-toon';
 const len=2.05,r=.28;
 const barrel=new T.Mesh(new T.CylinderGeometry(r,r,len,24,2),new T.MeshStandardMaterial({color,metalness:.34,roughness:.29}));barrel.rotation.z=angle;barrel.name='tubo-metalico-do-telescopio';barrel.castShadow=true;barrel.receiveShadow=true;g.add(barrel);addOutline(T,barrel,'#182735',28);
 const upper={x:-Math.sin(angle)*len/2,y:Math.cos(angle)*len/2},lower={x:Math.sin(angle)*len/2,y:-Math.cos(angle)*len/2};
 for(const along of [-.48,.42]){const band=new T.Mesh(new T.CylinderGeometry(r*1.10,r*1.10,.075,24),new T.MeshStandardMaterial({color:'#28394a',metalness:.48,roughness:.27}));band.position.set(-Math.sin(angle)*along,Math.cos(angle)*along,.015);band.rotation.z=angle;band.name='anel-de-acabamento-do-tubo';g.add(band)}
 const objective=opticalLens(T,g,upper.x,upper.y,.34,{scale:.42,color:'#75cfe2'});objective.group.name='objetiva-volumetrica-do-telescopio';objective.rim.material.color.set('#b99e62');objective.rim.material.metalness=.48;objective.rim.material.roughness=.31;objective.rim.castShadow=true;
 const eyepiece=ring(T,g,r*.48,.04,'#91b9c5',.88,[lower.x,lower.y,.34],'ocular-do-telescopio');
 const eyepieceLens=new T.Mesh(new T.CircleGeometry(r*.38,18),new T.MeshBasicMaterial({color:'#1a2939',toneMapped:false,side:T.DoubleSide}));eyepieceLens.position.set(lower.x,lower.y,.34);g.add(eyepieceLens);
 for(const [dx,dy] of [[-.64,-.78],[.64,-.78],[0,-.95]])link(T,g,[0,-.12,0],[dx,dy,-.08],.044,toon(T,'#485a66'),'perna-do-tripe');
 const hub=sphere(T,g,.10,toon(T,'#d2af69'),[0,-.12,.02],[1,1,.7],'articulacao-do-tripe');
 const feet=[];for(const x0 of [-.64,.64,0]){const f=new T.Mesh(new T.CylinderGeometry(.065,.085,.10,8),toon(T,'#3c4b56'));f.position.set(x0,-.82,-.08);g.add(f);feet.push(f)}
 parent.add(g);return {group:g,barrel,aperture:objective.rim,glass:objective.glass,objective,upper,lower,hub,feet};
}
function observatoryDome(T,parent,x,y,scale=1){
 const g=new T.Group();g.position.set(x,y,-.12);g.scale.setScalar(scale);g.name='domo-de-observatorio';
 const base=new T.Mesh(new T.CylinderGeometry(.76,.82,.62,32,2),new T.MeshStandardMaterial({color:'#52717d',roughness:.76,metalness:.12}));base.position.y=.31;base.castShadow=true;base.receiveShadow=true;g.add(base);addOutline(T,base,'#1b3444',25);
 const cap=new T.Mesh(new T.SphereGeometry(.78,36,24,0,Math.PI*2,0,Math.PI/2),new T.MeshStandardMaterial({color:'#bca36e',roughness:.49,metalness:.18}));cap.position.y=.62;cap.castShadow=true;cap.receiveShadow=true;g.add(cap);addOutline(T,cap,'#26394a',25);
 const slit=new T.Mesh(new T.BoxGeometry(.13,.82,.075),new T.MeshStandardMaterial({color:'#111d29',roughness:.58,metalness:.15}));slit.position.set(.17,.83,.73);slit.rotation.z=-.08;slit.name='fenda-de-observacao-do-domo';g.add(slit);
 const tiny=telescope(T,g,.05,.48,{scale:.52,angle:.50,color:'#465e70'});parent.add(g);return {group:g,base,cap,slit,telescope:tiny};
}
function addAirCells(T,parent){
 const colors=['#78bed1','#dfb77e','#9a99c4','#84c2ab'],cells=[];
 for(let i=0;i<4;i++){
  const group=new T.Group();group.position.set(-1.30+i*.82,.44+(i%2)*.42,-.18+i*.48);group.name='volume-tridimensional-de-ar-turbulento';
  for(let j=0;j<4;j++){
   const radius=.26+(j%3)*.07,mat=new T.MeshStandardMaterial({color:colors[(i+j)%colors.length],roughness:.96,metalness:0,transparent:true,opacity:.18,depthWrite:false});
   const puff=new T.Mesh(new T.SphereGeometry(radius,18,14),mat);puff.position.set((j-1.5)*.18,Math.sin(j*1.7+i)*.12,Math.cos(j*1.1)*.16);puff.scale.set(1.08,.92,1.18);puff.name='massa-esferica-de-ar';group.add(puff)
  }
  parent.add(group);cells.push({mesh:group,x:group.position.x,y:group.position.y,z:group.position.z,phase:i*.83});
 }
 return cells;
}
function cloudBank(T,parent,{x=0,y=-2.3,z=.2,width=5.2,count=8,color='#9fc0d1'}={}){
 const bank=new T.Group();bank.name='nuvens-volumetricas-no-vale';bank.position.set(x,y,z);
 for(let i=0;i<count;i++){
  const cluster=new T.Group();cluster.position.set(-width/2+i*width/(count-1),.04*Math.sin(i*1.4),-.35+(i%3)*.34);
  const n=3+(i%3);for(let j=0;j<n;j++){
   const radius=.26+(j%2)*.11,mat=new T.MeshStandardMaterial({color,roughness:1,metalness:0,transparent:true,opacity:.22,depthWrite:false});
   const puff=new T.Mesh(new T.SphereGeometry(radius,18,14),mat);puff.position.set((j-(n-1)/2)*.22,.10*Math.cos(j+i),.12*Math.sin(j*1.7));puff.scale.set(1.25,.78,1.05);puff.name='volume-de-nuvem';cluster.add(puff)
  }bank.add(cluster)
 }parent.add(bank);return bank
}
function opticalLens(T,parent,x,y,z=.35,{scale=1,color='#65d7eb'}={}){
 const g=new T.Group();g.position.set(x,y,z);g.scale.setScalar(scale);g.name='lente-de-vidro-volumetrica';
 const glass=new T.Mesh(new T.SphereGeometry(.86,36,28),new T.MeshPhysicalMaterial({color,transparent:true,opacity:.30,roughness:.06,metalness:.02,clearcoat:1,clearcoatRoughness:.04,side:T.DoubleSide,depthWrite:false}));glass.scale.set(.70,.70,.46);glass.name='elemento-optico-biconvexo';g.add(glass);
 const rim=new T.Mesh(new T.TorusGeometry(.83,.055,12,56),new T.MeshStandardMaterial({color:'#8cbac3',roughness:.28,metalness:.42}));rim.scale.y=.70;rim.rotation.x=.18;rim.name='aro-metalico-da-lente';g.add(rim);
 parent.add(g);return {group:g,glass,rim}
}

export function criarAtmosferaEstrelas(T){
 const raiz=new T.Group();raiz.name='sequencia-cientifica-da-cintilacao-estrelar';
 const stars=[];let seed=531;const random=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296};const positions=[];
 for(let i=0;i<62;i++)positions.push(-3.1+random()*6.2,-4.35+random()*8.7,-1.5+random()*.45);
 const skyGeometry=new T.BufferGeometry();skyGeometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));const sky=new T.Points(skyGeometry,new T.PointsMaterial({color:0xc6dfff,size:.032,transparent:true,opacity:.62,sizeAttenuation:true}));sky.name='estrelas-de-fundo';raiz.add(sky);
 const sets={};for(const key of ['abertura','comparacao','estavel','viagem','camadas','desvio','planeta','disco','horizonte','telescopio','observatorio','final']){sets[key]=new T.Group();sets[key].name=`cena-estelar-${key}`;raiz.add(sets[key])}

 // 01 — Pergunta: uma observadora realmente acompanha o céu, sem apontar ao vazio.
 const opening=sets.abertura;hill(T,opening,{x:0,y:-2.68,w:7,h:1.58,color:'#1b3748',name:'horizonte-da-noite'});
 const guideLedge=new T.Mesh(new T.BoxGeometry(1.48,.16,1.10),new T.MeshStandardMaterial({color:'#536b77',roughness:.94,metalness:.01}));guideLedge.position.set(-1.76,-2.58,-.18);guideLedge.name='patamar-rochoso-de-contato-dos-pes';guideLedge.castShadow=true;guideLedge.receiveShadow=true;opening.add(guideLedge);addOutline(T,guideLedge,'#162735',28);
 const guideContactShadow=new T.Mesh(new T.CircleGeometry(.43,36),new T.MeshBasicMaterial({color:'#0c1520',transparent:true,opacity:.20,depthWrite:false,side:T.DoubleSide}));guideContactShadow.rotation.x=-Math.PI/2;guideContactShadow.scale.set(1,.50,1);guideContactShadow.position.set(-1.76,-2.492,-.18);guideContactShadow.name='sombra-de-contato-no-patamar';opening.add(guideContactShadow);
 for(const [x,y,s] of [[-2.65,-2.38,.68],[2.56,-2.40,.74]]){
  const tree=new T.Group();tree.position.set(x,y,-.30);tree.scale.setScalar(s);const trunk=new T.Mesh(new T.CylinderGeometry(.08,.12,.48,7),toon(T,'#765040'));trunk.position.y=.24;tree.add(trunk);for(let i=0;i<3;i++){const cone=new T.Mesh(new T.ConeGeometry(.38-i*.06,.62,7),toon(T,['#315d61','#3b756b','#24484d'][i]));cone.position.y=.48+i*.34;tree.add(cone)}opening.add(tree)
 }
 const guide=criarGuia(T,{semente:17,camisa:'#51a6a1',calca:'#304355',cabelo:'coque',pele:'#d9a066'});guide.raiz.position.set(-1.76,-2.50,-.18);guide.raiz.scale.setScalar(.84);guide.modeloVetorVivo.juntas.sombra.visible=false;opening.add(guide.raiz);
 const openingStar=star(T,opening,1.22,1.45,{radius:.22,name:'estrela-brilhante-observada'});
 const openingPlanet=planet(T,opening,1.27,-.13,{radius:.44,name:'planeta-brilhante-no-ceu',surface:'gas'});
 const openingTwinkle=openingStar.aura;

 // 02 — Comparação legível em dois painéis independentes.
 const compare=sets.comparacao;panel(T,compare,-1.12,.08,1.92,3.34,'#142a45',-.70);panel(T,compare,1.12,.08,1.92,3.34,'#263249',-.70);
 const compareStar=star(T,compare,-1.12,.70,{radius:.19,name:'fonte-pontual-em-comparacao'});const comparePlanet=planet(T,compare,1.12,.70,{radius:.38,name:'disco-planetario-em-comparacao'});
 ring(T,compare,.34,.016,'#f5ca79',.66,[-1.12,.70,.16],'mira-sobre-a-estrela-pontual');ring(T,compare,.65,.014,'#8ee8f1',.68,[1.12,.70,.16],'mira-sobre-o-disco-planetario');
 const graphStar=chart(T,compare,{x:-1.12,y:-.88,w:1.48,h:.80,type:'jitter',color:'#f8c46d'});const graphPlanet=chart(T,compare,{x:1.12,y:-.88,w:1.48,h:.80,type:'steady',color:'#83e4d0'});
 const pointOutputs=[];for(let i=0;i<3;i++)pointOutputs.push(point(T,compare,-1.12+(i-1)*.12,-1.88,.20,.045,PINK,'imagem-pontual-deslocada'));
 const diskOutput=ring(T,compare,.18,.035,'#8debd8',.92,[1.12,-1.88,.20],'imagem-planetaria-mais-estavel');

 // 03 — A fonte permanece constante; a curva de emissão não oscila.
 const steady=sets.estavel;const steadyStar=star(T,steady,0,1.18,{radius:.34,glow:.9,name:'fonte-estelar-constante'});
 const steadyHalo=ring(T,steady,.62,.025,'#ffdf8a',.76,[0,1.18,.17],'aureola-estavel-da-estrela');
 const steadyGraph=chart(T,steady,{x:0,y:-1.18,w:4.45,h:1.42,type:'steady',color:'#86f0d0'});
 const steadyPulse=ring(T,steady,.88,.018,'#81dfd1',.50,[0,1.18,.12],'anel-de-emissao-constante');

 // 04 — A luz percorre uma grande distância pelo espaço até a Terra.
 const journey=sets.viagem;const farStar=star(T,journey,-2.08,1.68,{radius:.24,glow:.85,name:'estrela-distante'});
 const earthTrip=earth(T,journey,1.38,-1.68,.72);const observerTrip=makeEye(T,journey,2.43,-1.54,.34);
 const travel=photonTrail(T,journey,[[-1.84,1.58,-.05],[-.92,1.06,-.02],[.06,.47,.02],[.88,-.41,.06],[2.10,-1.43,.10]],{count:10,speed:.10,radius:.052});

 // 05 — Corte da atmosfera: camadas separadas e raio que muda de direção.
 const layerScene=sets.camadas;hill(T,layerScene,{x:0,y:-3.58,w:7.5,h:2.20,color:'#1a4050',name:'curvatura-da-terra'});
 const earthRim=ring(T,layerScene,3.12,.08,'#378baa',.62,[0,-4.88,-.25],'borda-do-planeta-terra');earthRim.scale.x=1.16;earthRim.scale.y=.42;
 const layerStar=star(T,layerScene,-2.16,2.05,{radius:.19,name:'estrela-antes-da-atmosfera'});const layerEye=makeEye(T,layerScene,1.83,-.98,.35);
 const layerLines=[];for(let i=0;i<4;i++)layerLines.push(wave(T,layerScene,-2.72,2.74,-.70+i*.45,{amp:.09+i*.012,phase:i*.72,z:.02+i*.018,color:['#70dced','#f4c277','#b2a5f4','#77e3c7'][i],r:.041,opacity:.88,name:`fronteira-da-camada-atmosferica-${i+1}`}));
 const layerRay=photonTrail(T,layerScene,[[-1.98,1.92,.24],[-1.10,1.46,.25],[-.50,.55,.26],[.24,.20,.27],[.86,-.22,.29],[1.63,-.79,.31]],{count:8,speed:.13,radius:.045});
 const layerArrow=line(T,layerScene,[[-2.02,1.93,.29],[-1.55,1.68,.29]],'#fff0a8',.92,false,'sentido-da-luz-que-chega');

 // 06 — Close-up da turbulência: a fonte fica fixa, a imagem observada se move.
 const distortion=sets.desvio;const fixedStar=star(T,distortion,-2.24,1.58,{radius:.20,name:'estrela-real-fixa'});
 const cells=addAirCells(T,distortion);const distortionRay=photonTrail(T,distortion,[[-2.02,1.48,.25],[-1.36,1.23,.27],[-.73,.56,.29],[-.10,.92,.31],[.62,.35,.33],[1.44,.13,.35]],{count:9,speed:.17,radius:.047});
 const sensor=panel(T,distortion,1.67,-.05,.94,1.05,'#2f4358',-.15);const sensorFace=ring(T,distortion,.32,.035,'#e5f4f3',.87,[1.67,-.05,.08],'plano-focal-do-observador');
 const sensorCenter=point(T,distortion,1.67,-.05,.15,.086,GOLD,'imagem-aparente-da-estrela');const sensorGhosts=[];for(const [dx,dy,color] of [[-.15,.08,CYAN],[.12,-.06,PINK],[.02,.16,'#f2d17f']]){const g=point(T,distortion,1.67+dx,-.05+dy,.16,.052,color,'posicao-alternativa-da-imagem');g.material.opacity=.42;g.material.transparent=true;sensorGhosts.push(g)}
 const jitterGraph=chart(T,distortion,{x:-.16,y:-1.32,w:3.60,h:1.00,type:'jitter',color:'#f7c678'});

 // 07 — Escala aparente: uma estrela é ponto, o planeta apresenta área.
 const planetScene=sets.planeta;const pointSource=star(T,planetScene,-1.72,1.12,{radius:.20,name:'estrela-com-aparencia-pontual'});
 const planetDisk=planet(T,planetScene,1.28,.78,{radius:.56,color:'#df9b70',name:'disco-planetario-resolvido'});
 const pointSingleRay=photonTrail(T,planetScene,[[-1.48,.94,.16],[-.74,.18,.18],[.16,-.08,.20],[1.03,-.44,.22]],{count:4,speed:.16,radius:.034,color:'#f6c579'});
 const diskSources=[];for(let i=0;i<6;i++){const a=i/6*Math.PI*2,p=point(T,planetScene,1.28+Math.cos(a)*.39,.78+Math.sin(a)*.25,.72,.047,i%2?ICE:'#fff1ad',`ponto-de-luz-${i+1}-do-disco`);diskSources.push(p)}
 const pointWobble=[];for(let i=0;i<3;i++){const p=point(T,planetScene,1.11+i*.15,-.92,.20,.055,[PINK,CYAN,GOLD][i],'imagem-do-ponto-deslocada-pelo-ar');p.material.transparent=true;p.material.opacity=.5;pointWobble.push(p)}
 const broadImage=ring(T,planetScene,.29,.028,'#8fe8dc',.84,[-1.20,-.92,.22],'imagem-somada-de-um-disco-mais-amplo');
 const compareScale=ring(T,planetScene,.76,.014,'#93eaf3',.52,[1.28,.78,.34],'contorno-do-disco-aparente');

 // 08 — Raios de várias regiões do planeta chegam juntos ao observador.
 const diskScene=sets.disco;const largePlanet=planet(T,diskScene,-1.56,1.08,{radius:.66,color:'#d99a70',name:'planeta-com-disco-ampliado'});
 largePlanet.sources.forEach((p,i)=>{p.visible=true;p.material.color.set(i%2?'#aef5ff':'#fff1b5')});
 const bundleGroup=new T.Group();bundleGroup.name='feixes-de-regioes-diferentes-do-planeta';diskScene.add(bundleGroup);
 const bundles=[];for(let i=0;i<5;i++){const a=i/5*Math.PI*2,r=.43,sx=-1.56+Math.cos(a)*r,sy=1.08+Math.sin(a)*r*.62;const p=[[sx,sy,.88],[sx+.36,sy-.22,.90],[sx+.88,-.04,.92],[1.52,-.75,.94]];bundles.push(photonTrail(T,bundleGroup,p,{count:3,speed:.12+i*.004,radius:.034,color:i%2?CYAN:'#ffe7a2'}))}
 const bundleEye=makeEye(T,diskScene,1.63,-.90,.48);const sumGraph=chart(T,diskScene,{x:.02,y:-2.10,w:3.55,h:.74,type:'sum',color:'#84edcf'});
 const turbulentStrip=[];for(let i=0;i<3;i++)turbulentStrip.push(wave(T,diskScene,-.32,.88,.40+i*.25,{amp:.09,phase:i*.8,z:.22+i*.01,color:[CYAN,'#f3c47c','#b19ded'][i],r:.023,opacity:.65,name:'ar-em-movimento-entre-regioes-do-disco'}));

 // 09 — Perto do horizonte, o mesmo tipo de luz atravessa mais ar.
 const horizon=sets.horizonte;hill(T,horizon,{x:0,y:-3.23,w:7.5,h:2.30,color:'#20485a',name:'curvatura-da-terra-no-horizonte'});
 const horizonArc=ring(T,horizon,3.18,.09,'#459fba',.72,[0,-4.70,-.22],'limite-curvo-do-horizonte');horizonArc.scale.set(1.18,.48,1);
 const lowPlanet=planet(T,horizon,-2.18,-1.30,{radius:.34,color:'#dba275',name:'planeta-baixo-no-horizonte'});
 const zenithStar=star(T,horizon,-1.46,1.83,{radius:.16,name:'estrela-alta-com-caminho-curto'});const horizonEye=makeEye(T,horizon,1.78,-1.05,.34);
 const horizonLayers=[];for(let i=0;i<4;i++)horizonLayers.push(wave(T,horizon,-2.78,2.82,-1.02+i*.40,{amp:.055,phase:i*.66,z:.12+i*.015,color:['#72dced','#f0bd78','#a997eb','#74e0c9'][i],r:.036,opacity:.78,name:'camada-curva-perto-do-horizonte'}));
 const shortRay=photonTrail(T,horizon,[[-1.31,1.66,-.02],[-.78,.98,0],[.24,.30,.03],[1.64,-.72,.06]],{count:4,speed:.13,radius:.035,color:'#b7eaf4'});
 const longRay=photonTrail(T,horizon,[[-1.83,-1.20,.30],[-1.12,-.82,.32],[-.25,-.70,.34],[.64,-.77,.36],[1.55,-.92,.38]],{count:8,speed:.17,radius:.044,color:'#ffd584'});

 // 10 — Telescópio terrestre e plano focal borrado pela turbulência.
 const telescopeScene=sets.telescopio;const telescopeStar=star(T,telescopeScene,-1.40,2.00,{radius:.18,name:'estrela-observada-pelo-telescopio'});
 for(let i=0;i<3;i++)wave(T,telescopeScene,-2.25,2.12,1.16+i*.28,{amp:.09,phase:i*.90,z:.10+i*.02,color:[CYAN,'#ecc17e','#b3a7ef'][i],r:.033,opacity:.74,name:'onda-de-ar-acima-do-telescopio'});
 const scope=telescope(T,telescopeScene,.36,-.62,{scale:1.12,angle:.57});
 const scopeRay=photonTrail(T,telescopeScene,[[-1.22,1.83,.34],[-.85,1.35,.35],[-.47,.84,.37],[-.20,.53,.39]],{count:7,speed:.15,radius:.038,color:'#ffe8a4'});
 const focalPlane=panel(T,telescopeScene,1.42,-1.20,.84,.70,'#1d2a3d',.20);const focalRing=ring(T,telescopeScene,.23,.028,'#e6f5f3',.9,[1.42,-1.20,.34],'plano-focal');
 const focalBlur=[];for(const [dx,dy,c] of [[-.12,.04,CYAN],[0,0,GOLD],[.13,-.06,PINK]]){const p=point(T,telescopeScene,1.42+dx,-1.20+dy,.40,.08,c,'imagem-estelar-espalhada-no-foco');p.material.transparent=true;p.material.opacity=.72;focalBlur.push(p)}
 const focusHalo=ring(T,telescopeScene,.38,.016,'#90dce9',.50,[1.42,-1.20,.30],'halo-do-borramento');

 // 11 — O sítio alto fica acima do ar turbulento; a construção tem apoio físico visível.
 const observatoryScene=sets.observatorio;mountainRidge(T,observatoryScene);
 const valley=hill(T,observatoryScene,{x:-2.70,y:-3.18,w:3.25,h:1.12,color:'#1a3549',name:'vale-profundo-abaixo-da-crista'});valley.position.z=-.62;
 const foundation=new T.Mesh(new T.BoxGeometry(1.74,.18,1.42),new T.MeshStandardMaterial({color:'#66747d',roughness:.88,metalness:.04}));foundation.position.set(.58,-2.05,-.05);foundation.name='plataforma-de-fundacao-assentada-na-crista';foundation.castShadow=true;foundation.receiveShadow=true;observatoryScene.add(foundation);addOutline(T,foundation,'#182a39',28);
 const ridgePier=new T.Mesh(new T.CylinderGeometry(.12,.17,.15,10,1),new T.MeshStandardMaterial({color:'#566873',roughness:.94,metalness:.01}));ridgePier.position.set(-.18,-2.215,-.22);ridgePier.name='pilar-de-apoio-ancorado-na-rocha';ridgePier.castShadow=true;ridgePier.receiveShadow=true;observatoryScene.add(ridgePier);addOutline(T,ridgePier,'#1c2b37',26);
 const domeHigh=observatoryDome(T,observatoryScene,.58,-1.96,.80);
 const observatoryStar=star(T,observatoryScene,.94,1.78,{radius:.18,name:'estrela-vista-do-observatorio'});
 const valleyStar=star(T,observatoryScene,-2.88,1.42,{radius:.16,color:'#ffe0a0',glow:.65,name:'estrela-observada-no-vale-turbulento'});
 const valleyAir=cloudBank(T,observatoryScene,{x:-2.10,y:-2.55,z:.40,width:2.55,count:6,color:'#92aab5'});
 const calmRay=photonTrail(T,observatoryScene,[[.82,1.62,.35],[.88,.92,.37],[.72,.25,.39],[.58,-.62,.42],[.58,-1.30,.45]],{count:7,speed:.12,radius:.038,color:'#ffeba9'});
 const valleyRay=photonTrail(T,observatoryScene,[[-2.72,1.28,.32],[-2.66,.72,.34],[-2.51,.16,.36],[-2.46,-.62,.38],[-2.30,-1.30,.40],[-2.30,-2.03,.42]],{count:8,speed:.17,radius:.038,color:'#f3c77d'});
 const valleyImage=star(T,observatoryScene,-2.30,-2.10,{radius:.12,color:'#fff2bd',glow:.55,name:'imagem-borrada-no-vale'});
 const valleyGhosts=[];for(const [dx,dy] of [[-.14,.08],[.15,-.05]]){const p=point(T,observatoryScene,-2.30+dx,-2.10+dy,.44,.057,PINK,'borramento-da-imagem-no-vale');p.material.transparent=true;p.material.opacity=.46;valleyGhosts.push(p)}

 // 12 — Fechamento: a atmosfera funciona como uma janela ondulante.
 const final=sets.final;const finalStar=star(T,final,-1.92,1.38,{radius:.20,name:'estrela-real-que-nao-treme'});
 const windowFrame=panel(T,final,0,.28,1.46,2.62,'#18374b',-.46);windowFrame.material.transparent=true;windowFrame.material.opacity=.47;windowFrame.material.depthWrite=false;
 const windowRim=[];for(let i=0;i<3;i++)windowRim.push(wave(T,final,-.72,.72,-.50+i*.64,{amp:.16,phase:i*.93,z:.18+i*.02,color:[CYAN,'#e9bd78','#a99bea'][i],r:.043,opacity:.93,name:'ondulacao-da-janela-de-ar'}));
 const finalEye=makeEye(T,final,1.72,-.36,.64);const finalRay=photonTrail(T,final,[[-1.69,1.27,.28],[-.90,.98,.30],[-.38,.32,.32],[.36,.48,.34],[1.15,-.02,.37]],{count:8,speed:.16,radius:.043,color:'#ffe6a1'});
 const finalImage=point(T,final,1.13,.00,.50,.12,GOLD,'imagem-que-se-move-na-retina');const finalGhost=[];for(const [dx,dy] of [[-.20,.12],[.18,-.11]]){const p=point(T,final,1.13+dx,dy,.48,.064,[CYAN,PINK][finalGhost.length],'trajetoria-aparente-da-imagem');p.material.transparent=true;p.material.opacity=.54;finalGhost.push(p)}

 function animar(t,stage='abertura',cue={}){
  for(const [name,set] of Object.entries(sets))set.visible=name===stage;
  sky.material.opacity=['abertura','comparacao','viagem','horizonte','observatorio','final'].includes(stage)?.64:.35;
  const seeSky=stage==='abertura';guide.raiz.visible=seeSky;
  if(seeSky){guide.posar(t,{acao:'pensar',expressaoNova:'curiosa',yaw:74,yawCabeca:45,yawOlhos:40,inclinacao:.10,olharCima:.85});guide.raiz.position.set(-1.76,-2.50,-.18);guide.raiz.scale.setScalar(.84)}
  openingStar.group.scale.setScalar(1+.035*Math.sin(t*3.4));openingPlanet.group.rotation.y=.06*Math.sin(t*.5);
  compareStar.group.scale.setScalar(1+.08*Math.sin(t*6.8));graphStar.marker.position.x=-graphStar.w/2+.1+((t*.52)%(graphStar.w-.2));graphStar.marker.position.y=.22*Math.sin((graphStar.marker.position.x+1.12)*18);graphPlanet.marker.position.x=-graphPlanet.w/2+.1+((t*.52)%(graphPlanet.w-.2));graphPlanet.marker.position.y=0;
  steadyGraph.marker.position.x=-steadyGraph.w/2+.1+((t*.33)%(steadyGraph.w-.2));steadyGraph.marker.position.y=0;steadyStar.group.scale.setScalar(1+.018*Math.sin(t*1.6));steadyHalo.material.opacity=.68+.05*Math.sin(t*1.2);
  movePhotons(travel,t);movePhotons(layerRay,t);movePhotons(distortionRay,t);movePhotons(pointSingleRay,t);movePhotons(shortRay,t);movePhotons(longRay,t);movePhotons(scopeRay,t);movePhotons(calmRay,t);movePhotons(valleyRay,t);movePhotons(finalRay,t);for(const bundle of bundles)movePhotons(bundle,t);
  for(const c of cells){c.mesh.position.x=c.x+.05*Math.sin(t*1.7+c.phase);c.mesh.position.y=c.y+.07*Math.sin(t*2.1+c.phase)}
  const wobble=.12*Math.sin(t*7.2)+.065*Math.sin(t*12.6+.4);sensorCenter.position.set(1.67+wobble,-.05+.08*Math.sin(t*6.1),.17);sensorGhosts.forEach((p,i)=>{p.material.opacity=.24+.18*(.5+.5*Math.sin(t*5+i));p.visible=Math.sin(t*3.7+i*1.8)>.25});jitterGraph.marker.position.x=-jitterGraph.w/2+.1+((t*.44)%(jitterGraph.w-.2));jitterGraph.marker.position.y=.22*Math.sin(t*5.8);
  planetDisk.group.scale.setScalar(1+.012*Math.sin(t*1.1));pointWobble.forEach((p,i)=>{p.position.x=-1.20+.09*Math.sin(t*6+i*2.1);p.position.y=-.92+.07*Math.cos(t*5.5+i)});broadImage.material.opacity=.74+.12*(.5+.5*Math.sin(t*2));
  sumGraph.marker.position.x=-sumGraph.w/2+.1+((t*.32)%(sumGraph.w-.2));sumGraph.marker.position.y=.04*Math.sin(t*2.1);bundles.forEach((b,i)=>b.particles.forEach(p=>p.material.opacity=.58+.34*(.5+.5*Math.sin(t*2+i))));
  lowPlanet.group.position.y=-1.30+.024*Math.sin(t*.9);lowPlanet.group.scale.setScalar(1+.025*Math.sin(t*4));
  focalBlur.forEach((p,i)=>{p.position.x=1.42+[-.12,0,.13][i]+.045*Math.sin(t*6+i);p.position.y=-1.20+[.04,0,-.06][i]+.04*Math.cos(t*5.4+i)});focusHalo.material.opacity=.34+.16*(.5+.5*Math.sin(t*4));
  valleyAir.position.x=-2.10+.06*Math.sin(t*.55);valleyAir.position.y=-2.55+.025*Math.cos(t*.7);valleyImage.group.scale.setScalar(1+.035*Math.sin(t*6));valleyGhosts.forEach((p,i)=>{p.material.opacity=.28+.20*(.5+.5*Math.sin(t*5+i));p.visible=Math.sin(t*4+i*2)>.15});domeHigh.telescope.group.rotation.z=.035*Math.sin(t*.55);
  finalImage.position.x=1.13+.14*Math.sin(t*6.6);finalImage.position.y=.00+.11*Math.sin(t*5.4+.5);finalGhost.forEach((p,i)=>{p.position.x=finalImage.position.x+[-.18,.18][i];p.position.y=finalImage.position.y+[.10,-.10][i];p.material.opacity=.22+.20*(.5+.5*Math.sin(t*5+i));p.visible=Math.sin(t*5+i*2)>.18});
  const semanticPulse=['cintilar','piscar','brilho'].includes(cue.action)?Number(cue.pulse)||0:0;openingTwinkle.material.opacity=.11+.09*(.5+.5*Math.sin(t*4.1))+.08*semanticPulse;openingStar.light.intensity=1.25+.85*semanticPulse;
 }
 return {raiz,hero:guide,estrela:openingStar,planeta:openingPlanet,camadas:sets.camadas,observatorio:sets.observatorio,animar};
}
