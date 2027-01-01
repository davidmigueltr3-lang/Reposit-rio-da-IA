/* Efeitos visuais ilustrativos para os sensores: sem alcance/retorno físico real. */
const basic=(T,color,props={})=>new T.MeshBasicMaterial({color,toneMapped:false,...props});
const ring=(T,r,thickness,color,opacity=.5)=>new T.Mesh(new T.TorusGeometry(r,thickness,8,56),basic(T,color,{transparent:true,opacity,depthWrite:false,side:T.DoubleSide}));
const point=(T,color,size=.035)=>new T.Mesh(new T.SphereGeometry(size,12,8),basic(T,color,{transparent:true,opacity:1,depthWrite:false}));
function line(T,a,b,color,opacity=.8){const geo=new T.BufferGeometry().setFromPoints([new T.Vector3(...a),new T.Vector3(...b)]);const m=new T.Line(geo,basic(T,color,{transparent:true,opacity,depthWrite:false}));m.frustumCulled=false;return m}

/**
 * FX procedurais sincronizáveis com as ações do robô.
 * Posição local relativa ao centro do veículo; adicione raiz como filha do grupo do robô.
 */
export function criarEfeitosRobo(T){
 const raiz=new T.Group();raiz.name='efeitos-visuais-dos-sensores';
 // Pulso GPR: anéis que se afastam do módulo frontal sobre um corte didático.
 const gpr=new T.Group();gpr.name='efeito-pulso-gpr';gpr.position.set(.12,.09,1.02);raiz.add(gpr);const gprRings=[];
 for(let i=0;i<4;i++){const m=ring(T,.76,.013,i%2?'#ffe07a':'#5fe5f2',.65);m.rotation.x=Math.PI/2;gpr.add(m);gprRings.push(m)}
 const gprPoints=[];for(let i=0;i<15;i++){const p=point(T,i%3?'#64e6f1':'#ffe08a',.018+(i%3)*.006);gpr.add(p);gprPoints.push(p)}
 // Varredura LIDAR em forma de leque translúcido, linha e retornos em pontos.
 const lidar=new T.Group();lidar.name='efeito-varredura-lidar';lidar.position.set(.19,2.25,-.42);raiz.add(lidar);const lidarRing=ring(T,1.12,.009,'#53e9d5',.14);lidarRing.rotation.x=Math.PI/2;lidarRing.position.y=-.32;lidar.add(lidarRing);
 const fanGeo=new T.BufferGeometry();fanGeo.setAttribute('position',new T.Float32BufferAttribute([0,0,0,-.42,0,3.05,0,0,0,0,0,3.05,0,0,0,.42,0,3.05],3));fanGeo.setIndex([0,1,2,3,4,5]);const fan=new T.Mesh(fanGeo,new T.MeshBasicMaterial({color:'#70ffe2',transparent:true,opacity:.16,depthWrite:false,side:T.DoubleSide,toneMapped:false}));fan.name='leque-lidar';lidar.add(fan);
 const lidarBeam=line(T,[0,.015,.06],[0,.015,3.0],'#9affed',.95);lidar.add(lidarBeam);const lidarDot=point(T,'#b8fff4',.043);lidarDot.position.set(0,.015,3);lidar.add(lidarDot);const lidarReturns=[];for(let i=0;i<11;i++){const p=point(T,i%2?'#59e6db':'#c0fff5',.018+(i%3)*.008);p.position.set(Math.sin(i*2.399)*(.6+(i%4)*.4),.04+(i%3)*.06,1.05+(i%5)*.43);lidar.add(p);lidarReturns.push(p)}
 // Feixe de campo de visão térmico, com um plano de varredura móvel.
 const thermal=new T.Group();thermal.name='efeito-campo-termico';thermal.position.set(.19,1.95,.065);raiz.add(thermal);
 const edgeLeft=line(T,[0,0,.10],[-.40,0,1.12],'#ff9869',.38),edgeRight=line(T,[0,0,.10],[.40,0,1.12],'#ff9869',.38);edgeLeft.name='limite-esquerdo-do-campo';edgeRight.name='limite-direito-do-campo';thermal.add(edgeLeft,edgeRight);
 const scanLine=line(T,[0,-.38,1.12],[0,.38,1.12],'#ffe2a0',.9);scanLine.name='linha-de-varredura-termica';thermal.add(scanLine);
 const thermalTarget=point(T,'#ffe99a',.045);thermalTarget.position.set(0,0,1.14);thermal.add(thermalTarget);
 // Linhas de campo magnético ao redor do módulo, em três planos elípticos.
 const magnetic=new T.Group();magnetic.name='pulsos-magneticos-ilustrativos';magnetic.position.set(.43,1.54,-.32);raiz.add(magnetic);const magRings=[];
 for(let i=0;i<3;i++){const m=ring(T,.25+i*.15,.012,'#78caff',.5);m.rotation.y=Math.PI/2;m.scale.set(1,.72,1);magnetic.add(m);magRings.push(m)}
 // Eco de áudio: anéis que se expandem a partir dos microfones direcionais.
 const sound=new T.Group();sound.name='ondas-sonoras-microfone';sound.position.set(.19,1.42,-.43);raiz.add(sound);const soundRings=[];
 for(let i=0;i<4;i++){const m=ring(T,.27,.014,i%2?'#9cddff':'#f2d67e',.6);sound.add(m);soundRings.push(m)}
 // Amostras químicas: pequenas partículas sobem e oscilam junto à entrada do sensor.
 const chem=new T.Group();chem.name='particulas-sensor-quimico';chem.position.set(-.05,1.52,-.33);raiz.add(chem);const chemPts=[];
 for(let i=0;i<18;i++){const p=point(T,i%3?'#8ee5a4':'#c7f18e',.015+(i%4)*.006);p.userData.base={x:((i*37)%13-6)*.035,y:(i%5)*.055,z:((i*19)%11-5)*.025,phase:i*1.71};chem.add(p);chemPts.push(p)}
 // Marcador de descoberta: colchetes e pino de alerta, não uma mira.
 const alert=new T.Group();alert.name='marcador-de-sinal-detectado';alert.position.set(.65,.12,1.35);raiz.add(alert);const alertRing=ring(T,.47,.018,'#ffd56e',.8);alertRing.rotation.x=Math.PI/2;alert.add(alertRing);
 const amber=basic(T,'#ffc85b',{transparent:true,opacity:.9});for(const sx of [-1,1])for(const sz of [-1,1]){const corner=new T.Group();corner.position.set(sx*.32,0,sz*.32);const h=new T.Mesh(new T.BoxGeometry(.13,.025,.025),amber),v=new T.Mesh(new T.BoxGeometry(.025,.025,.13),amber);h.position.set(-sx*.055,.22,0);v.position.set(0,.22,-sz*.055);corner.add(h,v);alert.add(corner)}
 const stem=new T.Mesh(new T.CylinderGeometry(.018,.018,.42,10),amber);stem.position.set(0,.40,0);alert.add(stem);const exclamation=point(T,'#fff0ad',.042);exclamation.position.set(0,.64,0);alert.add(exclamation);
 // Baliza âmbar no topo: apenas sinalização visual de estado.
 const beacon=new T.Group();beacon.name='baliza-de-alerta';beacon.position.set(0,1.58,-.25);raiz.add(beacon);const base=new T.Mesh(new T.CylinderGeometry(.11,.12,.05,20),basic(T,'#30363a'));beacon.add(base);
 const domeMat=new T.MeshStandardMaterial({color:'#ffbd48',emissive:'#ff7a16',emissiveIntensity:.7,transparent:true,opacity:.3,roughness:.42,metalness:.08});const dome=new T.Mesh(new T.SphereGeometry(.105,16,12,0,Math.PI*2,0,Math.PI/2),domeMat);dome.position.y=.025;beacon.add(dome);
 const beaconGlow=ring(T,.20,.018,'#ffc85b',.5);beaconGlow.rotation.x=Math.PI/2;beaconGlow.position.y=.08;beacon.add(beaconGlow);
 // Pontos de poeira junto ao solo durante a varredura GPR.
 const dust=[];for(let i=0;i<16;i++){const p=point(T,i%2?'#ddc985':'#70dce8',.012+(i%3)*.005);p.userData.base={x:((i*17)%15-7)*.09,y:.06+(i%4)*.05,z:.72+((i*11)%12)*.07,phase:i*2.13};raiz.add(p);dust.push(p)}
 const allGroups={gpr,lidar,thermal,magnetic,sound,chem,alert,beacon};for(const g of Object.values(allGroups))g.visible=false;
 const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
 function animar(t,acao='parado'){
  let current=acao,cycle=0;
  if(acao==='varreduraCompleta'){cycle=(t%18+18)%18;current=cycle<3.5?'varrer':cycle<7?'investigar':cycle<10.5?'termica':cycle<14?'analisar':'escutar'}
  for(const g of Object.values(allGroups))g.visible=false;
  if(current==='varrer')lidar.visible=true;
  if(current==='investigar'){gpr.visible=true}
  if(current==='termica'){thermal.visible=true}
  if(current==='escutar'){sound.visible=true}
  if(current==='analisar'){chem.visible=true;magnetic.visible=true}
  if(current==='detectar'){magnetic.visible=true;alert.visible=true;beacon.visible=true;gpr.visible=true}
  if(acao==='varreduraCompleta'){lidar.visible=cycle<3.5;gpr.visible=cycle>=3.5&&cycle<7;thermal.visible=cycle>=7&&cycle<10.5;chem.visible=cycle>=10.5&&cycle<14;magnetic.visible=cycle>=10.5&&cycle<14;sound.visible=cycle>=14;beacon.visible=cycle>=10.5&&cycle<14}
  const pulse=(t*1.35)%1;for(let i=0;i<gprRings.length;i++){const p=(pulse+i/gprRings.length)%1;gprRings[i].scale.setScalar(.16+p*1.12);gprRings[i].material.opacity=.70*(1-p)}
  gprPoints.forEach((o,i)=>{const a=i*2.399+t*.22,r=.25+((i*7)%11)*.055;o.position.set(Math.cos(a)*r,.02+((i%5)*.045),Math.sin(a)*r);o.visible=i%3!==Math.floor(t*2)%3});
  lidar.rotation.y=(current==='varrer'||current==='patrulhar'||acao==='varreduraCompleta')?t*2.15:0;lidarBeam.material.opacity=.55+.4*(.5+.5*Math.sin(t*8));lidarDot.material.opacity=.62+.38*(.5+.5*Math.sin(t*8));
  scanLine.position.x=.34*Math.sin(t*2.2);thermalTarget.position.x=scanLine.position.x;scanLine.material.opacity=.58+.34*(.5+.5*Math.sin(t*2.7));
  magRings.forEach((m,i)=>{m.scale.y=.70+.12*Math.sin(t*2+i);m.material.opacity=.28+.25*(.5+.5*Math.sin(t*3-i))});
  for(let i=0;i<soundRings.length;i++){const p=((t*.48)+i/soundRings.length)%1;const m=soundRings[i];m.scale.setScalar(.35+p*1.8);m.material.opacity=.64*(1-p)}
  chemPts.forEach(p=>{const b=p.userData.base;p.position.set(b.x+.025*Math.sin(t*1.6+b.phase),b.y+(t*.16+b.phase*.07)% .75,b.z+.025*Math.cos(t*1.3+b.phase));p.material.opacity=.45+.45*(.5+.5*Math.sin(t*2+b.phase))});
  alert.scale.setScalar(.92+.10*Math.sin(t*4.5));alert.rotation.y=.08*Math.sin(t*1.3);alertRing.material.opacity=.54+.36*(.5+.5*Math.sin(t*5.2));
  dome.material.opacity=current==='detectar'||(acao==='varreduraCompleta'&&cycle>=10.5&&cycle<14)?(.18+.72*(.5+.5*Math.sin(t*9))):.12;dome.material.emissiveIntensity=.2+1.1*(.5+.5*Math.sin(t*7));beaconGlow.scale.setScalar(.8+.5*(.5+.5*Math.sin(t*6)));
  for(const p of dust){const b=p.userData.base;p.position.set(b.x+.035*Math.sin(t*2+b.phase),b.y+.08*(.5+.5*Math.sin(t*3+b.phase)),b.z+.02*Math.cos(t*2+b.phase));p.visible=current==='investigar'||current==='detectar';p.material.opacity=.2+.65*(.5+.5*Math.sin(t*4+b.phase))}
  return {acao:current,grupoAtivo:Object.entries(allGroups).filter(([,g])=>g.visible).map(([n])=>n)};
 }
 animar(0,'parado');return {raiz,animar,grupos:allGroups};
}
