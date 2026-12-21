import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const base=path.dirname(fileURLToPath(import.meta.url)),repo=path.resolve(base,'../..'),series=path.join(repo,'projetos/serie-curiosidades-3d'),threeBuild=path.join(repo,'espaco-em-codigo-main/estudio/motor3d/node_modules/three/build'),port=Number(process.env.PORT||8028);
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.ttf':'font/ttf','.glb':'model/gltf-binary','.gltf':'model/gltf+json','.obj':'text/plain; charset=utf-8','.mp4':'video/mp4','.png':'image/png','.jpg':'image/jpeg','.css':'text/css; charset=utf-8'};
http.createServer((req,res)=>{
 if(req.method!=='GET'&&req.method!=='HEAD'){res.writeHead(405);return res.end()}
 let name;try{name=decodeURIComponent(new URL(req.url,'http://local').pathname)}catch{res.writeHead(400);return res.end()}
 let root=base,relative=name;if(name==='/'){res.writeHead(302,{Location:'/serie-curiosidades-3d/index.html'});return res.end()}const prefix='/serie-curiosidades-3d',threePrefix=prefix+'/lib/three/',assetsPrefix='/skills e ferramentas/';if(name===prefix||name===prefix+'/') {root=series;relative='/index.html'}else if(name.startsWith(threePrefix)){root=threeBuild;relative='/'+name.slice(threePrefix.length)}else if(name.startsWith(assetsPrefix)){root=repo;relative=name}else if(name.startsWith(prefix+'/')){root=series;relative=name.slice(prefix.length)}const f=path.resolve(root,'.'+relative);if(f!==root&&!f.startsWith(root+path.sep)){res.writeHead(403);return res.end()}
 fs.stat(f,(err,st)=>{
  if(err||!st.isFile()){res.writeHead(404);return res.end('Not found')}
  const type=mime[path.extname(f)]||'application/octet-stream',common={'Content-Type':type,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'};
  const range=req.headers.range;
  if(range){
   const match=/^bytes=(\d*)-(\d*)$/.exec(range);
   if(match){let start=match[1]?Number(match[1]):Math.max(0,st.size-Number(match[2]||0)),end=match[2]?Number(match[2]):st.size-1;
    if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start<0||start>=st.size||end<start){res.writeHead(416,{...common,'Content-Range':`bytes */${st.size}`,'Accept-Ranges':'bytes'});return res.end()}
    end=Math.min(end,st.size-1);res.writeHead(206,{...common,'Content-Length':end-start+1,'Content-Range':`bytes ${start}-${end}/${st.size}`,'Accept-Ranges':'bytes'});if(req.method==='HEAD')return res.end();const stream=fs.createReadStream(f,{start,end});stream.on('error',()=>res.destroy());return stream.pipe(res)
   }
  }
  res.writeHead(200,{...common,'Content-Length':st.size,...(type==='video/mp4'?{'Accept-Ranges':'bytes'}:{})});if(req.method==='HEAD')return res.end();fs.createReadStream(f).on('error',()=>res.destroy()).pipe(res)
 })
}).listen(port,'0.0.0.0',()=>console.log(`Modelos do robô: http://0.0.0.0:${port}`));
