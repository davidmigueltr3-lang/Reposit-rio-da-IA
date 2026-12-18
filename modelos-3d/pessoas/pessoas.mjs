// Adaptador da pessoa 3D do Vetor Vivo (LABS, licença MIT em vetor_vivo/LICENSE).
// Mantém a API da coleção anterior e acrescenta relógio e corrente removíveis.
import { criarPessoa3D } from './vetor_vivo/ativos/pessoa3d.js';
import { criarRelogio, criarCorrente } from './pessoas-v2.mjs';
import { criarContorno } from './contorno.mjs';
export { criarRelogio, criarCorrente } from './pessoas-v2.mjs';

const peleHex={clara:'#FFD6BF',rosada:'#F7BFA3',trigo:'#EBC08A',dourada:'#D9A066',oliva:'#B98558',bronze:'#96603F',castanha:'#6E4230',ebano:'#4A2A24'};
const cabelosHex={preto:'#1B1633',castanho:'#5A3524',castanhoClaro:'#8C5A33',ruivo:'#D8542A',loiro:'#F0C14B',grisalho:'#C9C6DC',branco:'#F1EEFF'};
const estilos={sem:'careca',curto:'curto',crespo:'cacheado',longo:'longo',rabo:'rabo',raspado:'raspado',topete:'topete',coque:'coque',trancas:'trancas'};
function maisProximo(T,valor,paleta,padrao){
 if(!valor)return padrao;if(paleta[valor])return valor;
 let c;try{c=new T.Color(valor)}catch{return padrao}
 let melhor=padrao,dist=Infinity;for(const [nome,hex] of Object.entries(paleta)){const d=c.distanceToSquared?c.distanceToSquared(new T.Color(hex)):((c.r-new T.Color(hex).r)**2+(c.g-new T.Color(hex).g)**2+(c.b-new T.Color(hex).b)**2);if(d<dist){dist=d;melhor=nome}}return melhor;
}
export function criarPessoa(T,opcoes={}){
 const config={cabelo:'curto',corCabelo:'#282024',pele:'#b97950',camisa:'#397f8b',calca:'#304355',sapato:'#263239',relogio:true,corrente:true,...opcoes};
 if(!estilos[config.cabelo])throw new Error('Cabelo inválido; use sem, curto, crespo, longo, rabo, raspado, topete, coque ou trancas');
 const cabelo=estilos[config.cabelo],genero=config.genero??(['longo','rabo'].includes(config.cabelo)?'f':'m');
 const modelo=criarPessoa3D({semente:config.semente??15,corpo:config.corpo??'medio',genero,pele:maisProximo(T,config.pele,peleHex,'trigo'),cabelo:{estilo:cabelo,cor:maisProximo(T,config.corCabelo,cabelosHex,'castanho')},roupa:{tipo:'camiseta-calca',cor:config.camisa,cor2:config.calca,sapato:config.sapato},barba:config.barba,acessorio:false,aderecos:config.mochila?['mochila']:[],cabeca:[...(config.oculos?['oculos']:[]),...(config.brincos?['brincos']:[]),...(config.fones?['fones']:[])],sardas:false,cadeira:true});
 const raiz=new T.Group();raiz.name='pessoa-3d';modelo.raiz.scale.setScalar(1.35);raiz.add(modelo.raiz);
 // Peças presas ao tronco e ao antebraço acompanham as juntas animadas.
 // A corrente é construída sobre a superfície real de cada tronco (+X é a frente local).
 // Amostrar a geometria evita que um posicionamento fixo flutue ou atravesse corpos diferentes.
 const corrente=new T.Group();corrente.name='corrente';const peito=modelo.juntas.peito;
 const camisa=peito.children.find(x=>x.isMesh&&x.geometry);if(!camisa)throw Error('Tronco não encontrado');
 const superficie=new T.Mesh(camisa.geometry,new T.MeshBasicMaterial({side:T.DoubleSide}));superficie.updateMatrixWorld(true);
 const ray=new T.Raycaster(),M=modelo.medidas,amostras=[];let pontos=[];
 for(let i=0;i<=36;i++){
  const u=i/36,z=(u-.5)*M.ombroX*.72,y=M.tronco*(.87-.34*Math.sin(Math.PI*u));
  ray.set(new T.Vector3(2,y,z),new T.Vector3(-1,0,0));const hit=ray.intersectObject(superficie,false)[0];
  if(!hit)throw Error('Corrente fora da superfície da camisa');
  const ponto=new T.Vector3(hit.point.x+.006*M.c,y,z);pontos.push(ponto);amostras.push({x:ponto.x,y,z,superficie:hit.point.x});
 }
 superficie.material.dispose();const dourado=new T.MeshStandardMaterial({color:'#d9ae50',metalness:.7,roughness:.3});
 const fio=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pontos),72,.0045*M.c,8,false),dourado);corrente.add(fio);
 const centro=pontos[18],pendente=new T.Mesh(new T.SphereGeometry(.023*M.c,16,10),dourado);pendente.scale.set(.35,1.15,1);pendente.position.set(centro.x+.002*M.c,centro.y-.01*M.c,0);corrente.add(pendente);corrente.userData.amostras=amostras;peito.add(corrente);
 const relogio=criarRelogio(T).raiz;relogio.name='relogio';relogio.rotation.y=Math.PI/2;relogio.scale.setScalar(.65);relogio.position.set(0,-modelo.medidas.antebraco*.80,0);modelo.juntas.bracos[0].cot.add(relogio);
 function acessorios({corrente:c,relogio:r}={}){if(c!==undefined)corrente.visible=!!c;if(r!==undefined)relogio.visible=!!r}
 acessorios(config);
 const contorno=criarContorno(T,raiz,{ativo:config.contorno!==false,espessura:config.espessuraContorno??.022,cor:config.corContorno??'#090b12'});
 const acoes={parado:'parado',andar:'andando',correr:'correndo',acenar:'acenando',apontar:'apontando',sentar:'sentado',conversar:'parado',pensar:'parado',celebrar:'parado',concordar:'parado',negar:'parado',palmas:'parado',dancar:'parado',encolher:'parado',abracar:'parado',olharRelogio:'parado',pular:'parado',cansado:'parado'};
 const expressoes={automatica:null,neutra:{boca:'neutra',sobr:0},alegre:{boca:'sorriso',sobr:.25},triste:{boca:'triste',sobr:.2,olhar:[0,-.7]},surpresa:{boca:'o',sobr:.95,piscar:0},brava:{boca:'neutra',sobr:-1},curiosa:{boca:'o',sobr:.48,olhar:[.5,.3]},piscando:{boca:'sorriso',sobr:.28,piscar:0,piscarLado:1},confiante:{boca:'sorriso',sobr:.1,aberturaOlhos:.7},preocupada:{boca:'triste',sobr:.65,sobrAssimetria:.3,olhar:[0,-.35]},sonolenta:{boca:'neutra',sobr:-.1,piscar:0,aberturaOlhos:.38},rindo:{boca:'aberta',sobr:.35,piscar:1},confusa:{boca:'o',sobr:.15,sobrAssimetria:.8,olhar:[.5,.3]},animada:{boca:'aberta',sobr:.85,piscar:0}};
 let expressaoAtual='automatica';
 function expressar(nome='automatica'){if(!Object.hasOwn(expressoes,nome))throw new Error('Expressão inválida');expressaoAtual=nome;}
 const rad=(g)=>g*Math.PI/180;
 function animar(t,acao='parado',vista={}){
  if(!Number.isFinite(t))throw new Error('Tempo inválido');if(!Object.hasOwn(acoes,acao))throw new Error('Ação inválida');
  const face=expressoes[expressaoAtual];modelo.opcoes.rosto=face?{...face}:{};
  // Conversa é uma simulação visual, não é sincronização labial automática.
  if(acao==='conversar'&&expressaoAtual==='automatica')modelo.opcoes.rosto.boca=Math.sin(t*9)>.0?'aberta':'neutra';
  modelo.animar(t,acoes[acao],{yaw:vista.yaw??90,yawCabeca:vista.yawCabeca??vista.yaw??90,yawOlhos:vista.yawOlhos??vista.yawCabeca??vista.yaw??90});
  if(modelo.juntas.cadeira)modelo.juntas.cadeira.visible=acao==='sentar';
  const [d,e]=modelo.juntas.bracos;const cab=modelo.juntas.cabeca;cab.rotation.z=0;
  if(acao==='conversar'){
   d.ombro.rotation.z=rad(35+9*Math.sin(t*3));d.cot.rotation.z=rad(45+12*Math.sin(t*3+.5));
   e.ombro.rotation.z=rad(23+8*Math.sin(t*3+.9));e.cot.rotation.z=rad(38+14*Math.sin(t*3+1.2));
   cab.rotation.z=rad(3*Math.sin(t*2));
  }else if(acao==='pensar'){
   d.ombro.rotation.z=rad(78);d.cot.rotation.z=rad(115);cab.rotation.z=rad(-8+2*Math.sin(t*1.2));
  }else if(acao==='celebrar'){
   d.ombro.rotation.x=rad(-148+8*Math.sin(t*4));e.ombro.rotation.x=rad(148-8*Math.sin(t*4));
   d.cot.rotation.x=rad(10);e.cot.rotation.x=rad(-10);
  }else if(acao==='concordar'){cab.rotation.z=rad(12*Math.sin(t*3));}
  else if(acao==='negar'){cab.rotation.y+=rad(18*Math.sin(t*3));}
  else if(acao==='palmas'){
   let k=(1+Math.cos(t*8))/2; d.ombro.rotation.x=rad(38+22*k);e.ombro.rotation.x=rad(-38-22*k);d.ombro.rotation.z=rad(15);e.ombro.rotation.z=rad(15);d.cot.rotation.z=rad(30);e.cot.rotation.z=rad(30);
  }else if(acao==='dancar'){
   const a=Math.sin(t*4);d.ombro.rotation.x=rad(-90-30*a);e.ombro.rotation.x=rad(90-30*a);cab.rotation.z=rad(10*a);modelo.juntas.tronco.rotation.x=rad(12*a);modelo.juntas.pernas[0].hip.rotation.z=rad(16*a);modelo.juntas.pernas[1].hip.rotation.z=rad(-16*a);
  }else if(acao==='encolher'){
   d.ombro.rotation.x=rad(-65);e.ombro.rotation.x=rad(65);d.cot.rotation.z=rad(55);e.cot.rotation.z=rad(55);cab.rotation.z=rad(8);modelo.juntas.tronco.rotation.x=rad(-5);
  }else if(acao==='abracar'){
   let k=.5+.5*Math.sin(t*2);d.ombro.rotation.x=rad(30+25*k);e.ombro.rotation.x=rad(-30-25*k);d.ombro.rotation.z=rad(15);e.ombro.rotation.z=rad(15);d.cot.rotation.z=rad(35);e.cot.rotation.z=rad(35);cab.rotation.z=rad(5);
  }else if(acao==='olharRelogio'){
   d.ombro.rotation.x=rad(60);d.ombro.rotation.z=0;d.cot.rotation.z=rad(90);cab.rotation.z=rad(-14);cab.rotation.y+=rad(-12);e.ombro.rotation.z=rad(20);
  }else if(acao==='pular'){
   let salto=Math.max(0,Math.sin(t*4));modelo.juntas.corpo.position.y+=.18*salto;d.ombro.rotation.x=rad(-120);e.ombro.rotation.x=rad(120);modelo.juntas.pernas[0].joelho.rotation.z=rad(20*salto);modelo.juntas.pernas[1].joelho.rotation.z=rad(20*salto);
  }else if(acao==='cansado'){
   cab.rotation.z=rad(16+3*Math.sin(t*2));modelo.juntas.tronco.rotation.z=rad(9);d.ombro.rotation.z=rad(12);e.ombro.rotation.z=rad(12);
  }
 }
 animar(0);
 return {raiz,cabeca:modelo.juntas.cabeca,cabelos:modelo.juntas.cabeca,bracos:modelo.juntas.bracos.map(b=>b.ombro),antebracos:modelo.juntas.bracos.map(b=>b.cot),pernas:modelo.juntas.pernas.map(p=>p.hip),panturrilhas:modelo.juntas.pernas.map(p=>p.joelho),corrente,relogio,acessorios,animar,expressar,contorno,config,modeloVetorVivo:modelo};
}
