/* Modelos 3D didáticos, esquemáticos e sem escala/medição física. */
export function criarDiagramaGpr(T){
 const raiz=new T.Group();raiz.name='diagrama-didatico-de-pulso-e-retorno-gpr';
 const flecha=(a,b,color)=>{const start=new T.Vector3(...a),end=new T.Vector3(...b),dir=end.clone().sub(start),arrow=new T.ArrowHelper(dir.clone().normalize(),start,dir.length(),color,.16,.075);arrow.line.material.transparent=true;arrow.line.material.opacity=.88;arrow.cone.material.transparent=true;arrow.cone.material.opacity=.88;raiz.add(arrow);return arrow};
 const emissao=flecha([-.08,.13,1.30],[.42,-.47,1.30],'#ffe277');const retorno=flecha([.42,-.47,1.31],[-.34,.12,1.31],'#73e8ff');
 const gotas=new T.Group();gotas.name='gotas-esquematicas-de-umidade';const agua=new T.MeshStandardMaterial({color:'#74d9ed',emissive:'#0d5269',emissiveIntensity:.38,transparent:true,opacity:.76,roughness:.16,metalness:.08});const drops=[];
 for(let i=0;i<11;i++){const x=-1.65+(i*0.31)%3.2,z=.47+(i%3)*.24,y=.15+(i%2)*.025;const mesh=new T.Mesh(new T.SphereGeometry(.046,12,10),agua);mesh.scale.set(.72,1.26,.72);mesh.position.set(x,y,z);mesh.name='gota-de-umidade-esquematica';gotas.add(mesh);drops.push({mesh,x,y,z,phase:i*.71})}
 raiz.add(gotas);gotas.visible=false;
 function animar(t,umido=false){gotas.visible=umido;for(const d of drops)d.mesh.position.y=d.y+.012*Math.sin(t*2.2+d.phase);const pulse=.68+.22*(.5+.5*Math.sin(t*3.4));emissao.line.material.opacity=umido ? .28 : pulse;emissao.cone.material.opacity=umido ? .28 : pulse;retorno.line.material.opacity=umido ? .35 : pulse;retorno.cone.material.opacity=umido ? .35 : pulse}
 return {raiz,gotas,emissao,retorno,animar};
}

export function criarDiagramaLidar(T){
 const raiz=new T.Group();raiz.name='diagrama-didatico-de-pulso-lidar';const a=new T.Vector3(.08,2.08,.42),b=new T.Vector3(.60,1.52,-2.15);
 const outgoing=new T.Line(new T.BufferGeometry().setFromPoints([a,b]),new T.LineDashedMaterial({color:'#68edff',transparent:true,opacity:.86,dashSize:.16,gapSize:.11,depthWrite:false}));outgoing.computeLineDistances();outgoing.name='trajeto-esquematico-de-emissao';
 const incoming=new T.Line(new T.BufferGeometry().setFromPoints([b,a]),new T.LineDashedMaterial({color:'#ffdf77',transparent:true,opacity:.62,dashSize:.09,gapSize:.13,depthWrite:false}));incoming.computeLineDistances();incoming.name='trajeto-esquematico-de-retorno';raiz.add(outgoing,incoming);
 const pulseMat=new T.MeshBasicMaterial({color:'#72f1ff',toneMapped:false}),echoMat=new T.MeshBasicMaterial({color:'#ffe277',toneMapped:false});const geo=new T.SphereGeometry(.055,12,10),pulse=new T.Mesh(geo,pulseMat),echo=new T.Mesh(geo,echoMat);pulse.name='pulso-lidar-ilustrativo';echo.name='retorno-lidar-ilustrativo';raiz.add(pulse,echo);
 function animar(t){const p=(t*.72)%1,q=(t*.72+.5)%1;pulse.position.lerpVectors(a,b,p);echo.position.lerpVectors(b,a,q);pulse.scale.setScalar(.8+.28*Math.sin(t*8)**2);echo.scale.setScalar(.8+.28*Math.sin(t*8+1)**2)}animar(0);return {raiz,pulse,echo,animar};
}

export function criarEscalaTermicaDidatica(T){
 const raiz=new T.Group();raiz.name='escala-falsa-cor-termica-didatica';const back=new T.Mesh(new T.BoxGeometry(.17,.98,.07),new T.MeshStandardMaterial({color:'#17202a',roughness:.86}));back.position.set(0,.49,0);back.name='base-da-escala-termica';raiz.add(back);
 const palette=['#28154f','#69266e','#b52259','#ee4931','#ffae3d','#fff17a'];for(let i=0;i<palette.length;i++){const m=new T.MeshBasicMaterial({color:palette[i],toneMapped:false}),bar=new T.Mesh(new T.BoxGeometry(.12,.135,.09),m);bar.position.set(0,.12+i*.148,.07);bar.name=i===0?'faixa-fria':i===palette.length-1?'faixa-quente':'faixa-falsa-cor';raiz.add(bar)}
 raiz.position.set(1.28,.18,-.12);return {raiz};
}
