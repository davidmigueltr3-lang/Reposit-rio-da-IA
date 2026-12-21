/** Contorno em malha 3D invertida; independente de resolução e preserva articulações.
 * A espessura é em unidades locais do modelo (mundo não representa metros reais).
 */
export function criarContorno(T, raiz, {espessura=.022,cor='#090b12',ativo=true}={}) {
 if(!Number.isFinite(espessura)||espessura<0||espessura>.06)throw new RangeError('Espessura deve ficar entre 0 e 0.06');
 // As geometrias do Vetor Vivo misturam orientações de faces: cápsulas e
 // cascas de cabelo têm normais internas; cabeça e tronco, normais externas.
 const uniforms={espessura:{value:espessura},cor:{value:new T.Color(cor)}};
 const criarMaterial=(invertida)=>new T.ShaderMaterial({
  name:invertida?'contorno-toon-normais-internas':'contorno-toon',
  side:invertida?T.FrontSide:T.BackSide,depthWrite:false,uniforms,
  vertexShader:`uniform float espessura; void main() { vec3 p = position ${invertida?'-':'+'} normal * espessura; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }`,
  fragmentShader:`uniform vec3 cor; void main() { gl_FragColor = vec4(cor, 1.0); }`
 });
 const material=criarMaterial(false),materialInvertido=criarMaterial(true);
 // Inferência geométrica: produto escalar médio da normal e vetor a partir
 // do centro da caixa; para os tipos do modelo é testada inclusive no browser.
 function normaisInternas(geom){
  geom.computeBoundingBox();const center=geom.boundingBox.getCenter(new T.Vector3());
  const p=geom.attributes.position,n=geom.attributes.normal;let sum=0;
  for(let i=0;i<p.count;i++)sum+=(p.getX(i)-center.x)*n.getX(i)+(p.getY(i)-center.y)*n.getY(i)+(p.getZ(i)-center.z)*n.getZ(i);
  return sum<0;
 }
 const selecionar=(m)=>{
  if(!m.isMesh || !m.geometry?.attributes?.normal || m.name==='contorno-3d')return false;
  let nomes=[];for(let p=m;p&&p!==raiz;p=p.parent)nomes.push(p.name);
  if(nomes.some(n=>['sombra','corrente','relogio','cadeira','olho','boca','sobrancelha','nariz','oculos','detalhe-roupa'].includes(n)))return false;
  // Desenha a palma, mas não cada dedo em separado: a espessura maior engoliria as pontas.
  if(nomes.some(n=>/^mao[01]$/.test(n))&&m.geometry.attributes.position.count===99)return false;
  return true;
 };
 // As caixas usam vértices duplicados com normais duras. Sem suavizar só
 // a geometria do contorno, os cantos abrem fendas e perdem o traço.
 function geometriaCasca(g){
  if(g.type!=='BoxGeometry')return g;
  const copia=g.clone(),p=copia.attributes.position,n=copia.attributes.normal,groups=new Map();
  for(let i=0;i<p.count;i++){let k=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>v.toFixed(6)).join(',');let a=groups.get(k)||new T.Vector3();a.add(new T.Vector3(n.getX(i),n.getY(i),n.getZ(i)));groups.set(k,a)}
  for(let i=0;i<p.count;i++){let k=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>v.toFixed(6)).join(',');let v=groups.get(k).clone().normalize();n.setXYZ(i,v.x,v.y,v.z)}n.needsUpdate=true;return copia;
 }
 const originais=[];raiz.traverse(m=>{if(selecionar(m))originais.push(m)});const contornos=[];
 for(const mesh of originais){const geo=geometriaCasca(mesh.geometry),invertida=normaisInternas(geo);const casca=new T.Mesh(geo,invertida?materialInvertido:material);casca.userData.normaisInternas=invertida;casca.name='contorno-3d';casca.frustumCulled=false;casca.visible=ativo;casca.userData.eContorno=true;mesh.add(casca);contornos.push(casca)}
 function configurar(op={}){
  if(op.espessura!==undefined){if(!Number.isFinite(op.espessura)||op.espessura<0||op.espessura>.06)throw new RangeError('Espessura deve ficar entre 0 e 0.06');material.uniforms.espessura.value=op.espessura}
  if(op.cor!==undefined)material.uniforms.cor.value.set(op.cor);
  if(op.ativo!==undefined)contornos.forEach(m=>m.visible=!!op.ativo);
 }
 return {configurar,contornos,material,materiais:[material,materialInvertido]};
}
