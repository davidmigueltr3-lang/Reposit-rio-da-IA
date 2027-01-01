// Reutiliza a família toon do Vetor Vivo, vendorizada sob licença MIT em ./pessoas/.
import {criarPessoa} from './pessoas/pessoas.mjs';

export function criarGuia(T,{semente=17,camisa='#38a9a5',calca='#304355',pele='#d9a066',cabelo='coque',corCabelo='#241a2b'}={}){
 const guia=criarPessoa(T,{semente,corpo:'medio',genero:'f',pele,cabelo,corCabelo,camisa,calca,sapato:'#f2d39b',corrente:false,relogio:false,contorno:true,espessuraContorno:.024,corContorno:'#10131d'});
 let expressao='';
 guia.posar=(t,{acao='parado',expressaoNova='curiosa',yaw=90,yawCabeca=yaw,yawOlhos=yaw,olharCima=0,inclinacao=0}={})=>{
  if(expressao!==expressaoNova){guia.expressar(expressaoNova);expressao=expressaoNova}
  guia.animar(t,acao,{yaw,yawCabeca,yawOlhos});
  // Eixos do Vetor Vivo: +X é a frente e +Y é cima. Rotacionar a cabeça
  // em Z simula olhar para cima sem inclinar o corpo inteiro; a expressão curiosa
  // já desloca também as pupilas para cima/diagonal.
  guia.modeloVetorVivo.juntas.cabeca.rotation.z-=inclinacao+olharCima*.16;
 };
 return guia;
}

export function toon(T,color='#273b4b',extra={}){return new T.MeshToonMaterial({color,...extra})}
export function roundedRect(T,parent,w,h,r,mat,z=0,name='forma-toon'){
 const s=new T.Shape();s.moveTo(-w/2+r,-h/2);s.lineTo(w/2-r,-h/2);s.quadraticCurveTo(w/2,-h/2,w/2,-h/2+r);s.lineTo(w/2,h/2-r);s.quadraticCurveTo(w/2,h/2,w/2-r,h/2);s.lineTo(-w/2+r,h/2);s.quadraticCurveTo(-w/2,h/2,-w/2,h/2-r);s.lineTo(-w/2,-h/2+r);s.quadraticCurveTo(-w/2,-h/2,-w/2+r,-h/2);const mesh=new T.Mesh(new T.ShapeGeometry(s,12),mat);mesh.position.z=z;mesh.name=name;parent.add(mesh);return mesh;
}
