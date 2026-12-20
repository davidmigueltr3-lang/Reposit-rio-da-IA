// Pessoas procedurais para Three.js. Dimensões ilustrativas, Y para cima e rosto para +Z.
const cabelosValidos=new Set(['sem','curto','crespo','longo','rabo','raspado']);
function material(T,cor,extra={}){return new T.MeshStandardMaterial({color:cor,roughness:.72,metalness:0,...extra});}
function esfera(T,pai,escala,mat,pos=[0,0,0],nome=''){const o=new T.Mesh(new T.SphereGeometry(1,20,14),mat);o.scale.set(...escala);o.position.set(...pos);o.castShadow=true;o.receiveShadow=true;o.name=nome;pai.add(o);return o;}
function caixa(T,pai,escala,mat,pos=[0,0,0],nome=''){const o=new T.Mesh(new T.BoxGeometry(...escala),mat);o.position.set(...pos);o.castShadow=true;o.receiveShadow=true;o.name=nome;pai.add(o);return o;}
function grupo(T,pai,nome,pos=[0,0,0]){const o=new T.Group();o.name=nome;o.position.set(...pos);pai.add(o);return o;}
function cilindro(T,pai,r1,r2,h,mat,pos=[0,0,0]){const o=new T.Mesh(new T.CylinderGeometry(r1,r2,h,18),mat);o.position.set(...pos);o.castShadow=true;o.receiveShadow=true;pai.add(o);return o;}
function capsula(T,pai,raio,comprimento,mat,pos=[0,0,0]){const o=new T.Mesh(new T.CapsuleGeometry(raio,comprimento,6,16),mat);o.position.set(...pos);o.castShadow=true;o.receiveShadow=true;pai.add(o);return o;}
function camisaModelada(T,pai,mat){
 const pontos=[[0,-.39],[.20,-.39],[.255,-.37],[.27,-.22],[.28,.05],[.32,.24],[.31,.29],[.245,.34],[.12,.36],[0,.36]].map(([x,y])=>new T.Vector2(x,y));
 const mesh=new T.Mesh(new T.LatheGeometry(pontos,32),mat);mesh.scale.z=.67;mesh.castShadow=true;mesh.receiveShadow=true;mesh.name='camisa';pai.add(mesh);return mesh;
}
function cabelo(T,head,estilo,cor){
 const g=grupo(T,head,'cabelo-'+estilo),m=material(T,cor,{roughness:.9});
 if(estilo==='sem')return g;
 if(estilo==='raspado'){const cap=new T.Mesh(new T.SphereGeometry(1,24,12,0,Math.PI*2,0,Math.PI*.43),m);cap.scale.set(.232,.273,.22);cap.position.y=.01;cap.castShadow=true;g.add(cap);return g;}
 if(estilo==='crespo'){
  for(let row=0;row<4;row++){const level=.095+row*.055,y=level+.072;const radius=.205*Math.sqrt(Math.max(0,1-(level/.30)**2));const n=12+row*3;for(let i=0;i<n;i++){const a=2*Math.PI*i/n;esfera(T,g,[.050,.052,.050],m,[radius*Math.cos(a),y,radius*Math.sin(a)]);}}
  esfera(T,g,[.115,.055,.115],m,[0,.335,0]);
 }else{
  // Calota superior: não cobre o rosto.
  const cap=new T.Mesh(new T.SphereGeometry(1,24,14,0,Math.PI*2,0,Math.PI*.43),m);cap.scale.set(.242,.275,.23);cap.position.y=.025;cap.castShadow=true;g.add(cap);
  const franja=esfera(T,g,[.19,.052,.054],m,[0,.167,.157]);franja.rotation.z=-.10;
  if(estilo==='longo'||estilo==='rabo'){
   esfera(T,g,[.23,.30,.095],m,[0,-.085,-.17]);
   if(estilo==='longo')for(const x of [-.20,.20])esfera(T,g,[.06,.27,.085],m,[x,-.15,-.035]);
   if(estilo==='rabo'){const pony=grupo(T,g,'rabo',[0,.01,-.23]);esfera(T,pony,[.13,.25,.12],m,[0,-.18,-.04]);let elastic=cilindro(T,pony,.07,.07,.035,material(T,'#dfb453'),[0,-.02,0]);elastic.rotation.x=Math.PI/2;}
  }
 }
 return g;
}
function adicionarCorrente(T,torso){
 const g=grupo(T,torso,'corrente'),gold=material(T,'#d8b970',{metalness:.55,roughness:.34});
 const curve=new T.QuadraticBezierCurve3(new T.Vector3(-.17,.22,.185),new T.Vector3(0,-.04,.198),new T.Vector3(.17,.22,.185));
 const chain=new T.Mesh(new T.TubeGeometry(curve,40,.006,7,false),gold);chain.castShadow=true;g.add(chain);
 const pingente=caixa(T,g,[.038,.055,.012],gold,[0,.075,.205],'pingente');return {raiz:g,pingente};
}
function adicionarRelogio(T,antebraco){
 const g=grupo(T,antebraco,'relogio',[0,-.30,0]),band=material(T,'#292e34'),rim=material(T,'#e2bc68',{metalness:.7,roughness:.2}),face=material(T,'#f4f0df');
 cilindro(T,g,.075,.075,.065,band);const dial=cilindro(T,g,.064,.064,.018,rim,[0,0,.076]);dial.rotation.x=Math.PI/2;const d=cilindro(T,g,.052,.052,.019,face,[0,0,.087]);d.rotation.x=Math.PI/2;
 caixa(T,g,[.004,.027,.004],band,[0,.005,.099]);const ponteiro=caixa(T,g,[.025,.004,.004],band,[.01,0,.099]);ponteiro.rotation.z=.4;return g;
}
export function criarPessoa(T,opcoes={}){
 const config={cabelo:'curto',corCabelo:'#282024',pele:'#b97950',camisa:'#397f8b',calca:'#304355',sapato:'#263239',relogio:true,corrente:true,...opcoes};
 if(!cabelosValidos.has(config.cabelo))throw new Error('Cabelo inválido; use sem, curto, crespo, longo, rabo ou raspado');
 const root=new T.Group();root.name='pessoa-3d';const skin=material(T,config.pele),roupa=material(T,config.camisa),pants=material(T,config.calca),shoes=material(T,config.sapato),branco=material(T,'#fff9eb'),iris=material(T,'#29282a'),mouth=material(T,'#6c3835'),belt=material(T,'#343839'),gold=material(T,'#caa659',{metalness:.5});
 // Tronco com roupa e uma cabeça expressiva, nariz e orelhas 3D.
 const torso=grupo(T,root,'torso',[0,1.39,0]);camisaModelada(T,torso,roupa);
 // Gola, costura e caimento: substituem a silhueta esférica e o cinto exagerado.
 const gola=cilindro(T,torso,.116,.12,.035,roupa,[0,.35,0]);gola.scale.z=.72;
 cilindro(T,root,.075,.088,.15,skin,[0,1.81,0]);const cabeca=grupo(T,root,'cabeca',[0,2.095,0]);esfera(T,cabeca,[.215,.265,.205],skin,[0,0,0],'rosto');
 for(const x of [-.215,.215])esfera(T,cabeca,[.034,.055,.025],skin,[x,-.005,0],'orelha');
 for(const x of [-.077,.077]){esfera(T,cabeca,[.035,.024,.010],branco,[x,.035,.190]);esfera(T,cabeca,[.013,.016,.009],iris,[x,.035,.201]);const eyebrow=caixa(T,cabeca,[.065,.009,.008],material(T,config.corCabelo),[x,.092,.19]);eyebrow.rotation.z=x<0?-.06:.06;}
 esfera(T,cabeca,[.023,.036,.025],skin,[0,-.02,.201],'nariz');esfera(T,cabeca,[.040,.006,.007],mouth,[0,-.105,.189],'boca');
 cabeca.scale.setScalar(.98);
 const cabelos=cabelo(T,cabeca,config.cabelo,config.corCabelo);
 const bracos=[],antebracos=[],pernas=[],panturrilhas=[];
 // Quadril discreto e membros com volumes contínuos e articulações discretas.
 esfera(T,root,[.25,.16,.165],pants,[0,1.00,0],'quadril');
 for(const side of [-1,1]){
  const a=grupo(T,root,side<0?'braco-direito':'braco-esquerdo',[side*.29,1.65,0]);a.rotation.z=side*.08;
  capsula(T,a,.093,.14,roupa,[0,-.085,0]);capsula(T,a,.068,.16,skin,[0,-.29,0]);
  const elbow=grupo(T,a,side<0?'cotovelo-direito':'cotovelo-esquerdo',[0,-.39,0]);esfera(T,elbow,[.067,.067,.067],skin);
  capsula(T,elbow,.067,.18,skin,[0,-.13,0]);esfera(T,elbow,[.072,.085,.046],skin,[0,-.29,.012],'mao');
  for(let i=0;i<4;i++)esfera(T,elbow,[.014,.042,.016],skin,[(i-1.5)*.027,-.36,.015]);esfera(T,elbow,[.021,.04,.02],skin,[-side*.068,-.29,.01]);
  bracos.push(a);antebracos.push(elbow);
  const leg=grupo(T,root,side<0?'perna-direita':'perna-esquerda',[side*.125,1.01,0]);
  capsula(T,leg,.12,.23,pants,[0,-.20,0]);const knee=grupo(T,leg,side<0?'joelho-direito':'joelho-esquerdo',[0,-.44,0]);esfera(T,knee,[.103,.103,.103],pants);
  capsula(T,knee,.10,.22,pants,[0,-.19,0]);esfera(T,knee,[.115,.075,.195],shoes,[0,-.43,.045],'sapato');pernas.push(leg);panturrilhas.push(knee);
 }
 const corrente=adicionarCorrente(T,torso),relogio=adicionarRelogio(T,antebracos[0]);corrente.raiz.visible=!!config.corrente;relogio.visible=!!config.relogio;
 function acessorios({corrente:comCorrente,relogio:comRelogio}={}){if(comCorrente!==undefined)corrente.raiz.visible=!!comCorrente;if(comRelogio!==undefined)relogio.visible=!!comRelogio;}
 function animar(t,acao='parado'){
  if(!Number.isFinite(t))throw new Error('Tempo inválido');
  // Estado inteiramente determinístico: o mesmo tempo gera sempre a mesma pose.
  for(const o of [...bracos,...antebracos,...pernas,...panturrilhas])o.rotation.set(0,0,0);
  torso.rotation.set(0,0,0);cabeca.rotation.set(0,0,0);bracos[0].rotation.z=-.12;bracos[1].rotation.z=.12;
  if(acao==='andar'){const s=Math.sin(t*5);pernas[0].rotation.x=s*.38;pernas[1].rotation.x=-s*.38;bracos[0].rotation.x=-s*.35;bracos[1].rotation.x=s*.35;panturrilhas[0].rotation.x=Math.max(0,-s)*.26;panturrilhas[1].rotation.x=Math.max(0,s)*.26;torso.rotation.z=Math.sin(t*5)*.025;}
  else if(acao==='acenar'){bracos[1].rotation.z=2.35;antebracos[1].rotation.z=-.4+.35*Math.sin(t*5);cabeca.rotation.z=-.06;}
  else if(acao==='apontar'){bracos[1].rotation.x=-1.35;antebracos[1].rotation.x=-.18;cabeca.rotation.y=-.12;}
  else if(acao!=='parado')throw new Error('Ação inválida; use parado, andar, acenar ou apontar');
 }
 return {raiz:root,cabeca,cabelos,bracos,antebracos,pernas,panturrilhas,corrente:corrente.raiz,relogio,acessorios,animar,config};
}

// Acessórios também podem ser usados isoladamente em outras cenas.
export function criarRelogio(T){const suporte=new T.Group();const raiz=adicionarRelogio(T,suporte);suporte.remove(raiz);raiz.position.set(0,0,0);return {raiz};}
export function criarCorrente(T){const suporte=new T.Group();const acessorio=adicionarCorrente(T,suporte);suporte.remove(acessorio.raiz);return acessorio;}
