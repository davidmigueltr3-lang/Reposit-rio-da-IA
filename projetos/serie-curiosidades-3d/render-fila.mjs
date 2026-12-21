import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {spawn,spawnSync} from 'node:child_process';
import {once} from 'node:events';
import {createRequire} from 'node:module';
import {createHash} from 'node:crypto';
const dir=path.dirname(fileURLToPath(import.meta.url)),repo=path.resolve(dir,'../..'),sfxGain=.65,forceAll=process.argv.includes('--force'),forceIds=new Set(process.argv.filter(a=>a.startsWith('--force-ids=')).flatMap(a=>a.slice('--force-ids='.length).split(',').filter(Boolean)));
const manifest=JSON.parse(fs.readFileSync(path.join(dir,'manifest.json'),'utf8')),fps=Number(manifest.fps||30),renderFps=Number(manifest.renderFps||15),renderScale=Number(manifest.renderScale||.8),width=Number(manifest.width||540),height=Number(manifest.height||960);
const onlyIds=new Set(process.argv.filter(a=>a.startsWith('--only-ids=')).flatMap(a=>a.slice('--only-ids='.length).split(',').filter(Boolean)));
const renderVideos=onlyIds.size?manifest.videos.filter(video=>onlyIds.has(video.id)):manifest.videos;
if(onlyIds.size&&renderVideos.length!==onlyIds.size)throw new Error(`ID desconhecido em --only-ids: ${[...onlyIds].filter(id=>!renderVideos.some(video=>video.id===id)).join(', ')}`);
const ffmpeg=path.join(repo,'espaco-em-codigo-main/estudio/ferramentas_locais/node_modules/@ffmpeg-installer/linux-x64/ffmpeg');
const ffprobe=path.join(repo,'espaco-em-codigo-main/estudio/ferramentas_locais/node_modules/@ffprobe-installer/linux-x64/ffprobe');
const playwrightPath=path.join(repo,'espaco-em-codigo-main/estudio/motor3d/node_modules/playwright-core/index.mjs');
const chromiumPath=path.join(repo,'espaco-em-codigo-main/estudio/ferramentas_locais/node_modules/@sparticuz/chromium/build/index.js');
const chromiumRuntime=path.join(repo,'espaco-em-codigo-main/estudio/ferramentas_locais/node_modules/@sparticuz/chromium/runtime');
const statusFile=process.env.RENDER_STATUS_FILE?path.resolve(process.env.RENDER_STATUS_FILE):path.join(dir,'status-fila.json'),previewBase='http://127.0.0.1:8028/serie-curiosidades-3d';
const {chromium}=await import(pathToFileURL(playwrightPath));const require=createRequire(import.meta.url);const serverlessChromium=require(chromiumPath);const chromiumExecutable=await serverlessChromium.executablePath();
let browser=null,activeChild=null,activePage=null,interrupted=false;
const startedAt=new Date().toISOString();
const status={stage:'iniciando',startedAt,updatedAt:startedAt,total:manifest.videos.length,completed:0,current:null,percent:0,videos:{},note:onlyIds.size?`Renderizador independente; esta execução foi limitada a: ${renderVideos.map(video=>video.id).join(', ')}.`:'Renderizador independente: a página de galeria não controla este processo.'};
function save(){status.updatedAt=new Date().toISOString();const tmp=statusFile+'.tmp';fs.writeFileSync(tmp,JSON.stringify(status,null,2));fs.renameSync(tmp,statusFile)}
function log(obj){console.log(JSON.stringify(obj))}
function probe(file){const p=spawnSync(ffprobe,['-v','error','-show_entries','format=duration,size:format_tags=comment:stream=codec_type,codec_name,width,height,r_frame_rate,sample_rate,channels,duration','-of','json',file],{encoding:'utf8'});if(p.status!==0)throw new Error(`ffprobe falhou: ${p.stderr||p.error||p.status}`);return JSON.parse(p.stdout)}
function sha256(file){return createHash('sha256').update(fs.readFileSync(file)).digest('hex')}
function maxAudioPeakDb(file){const p=spawnSync(ffmpeg,['-hide_banner','-nostats','-i',file,'-map','0:a:0','-af','volumedetect','-f','null','-'],{encoding:'utf8',maxBuffer:1024*1024});if(p.status!==0)throw new Error(`Medição de pico falhou: ${p.stderr||p.error||p.status}`);const match=(p.stderr||'').match(/max_volume:\s*(-?\d+(?:\.\d+)?) dB/i);if(!match)throw new Error(`Pico de áudio não medido em ${file}`);return Number(match[1])}
const mixMarker='arena-hook-sfx-v1',sourceFiles=manifest.videos.flatMap(item=>[path.join(dir,item.audio),path.join(dir,item.transcript),path.join(dir,item.hookSound)]),sourceHashes=new Map(sourceFiles.map(file=>[file,sha256(file)]));
const verifiedExisting=new Map();
for(const item of manifest.videos){try{const audioDuration=readDuration(path.join(dir,item.audio)),existing=validExisting(path.join(dir,item.output),item,audioDuration);if(existing){verifiedExisting.set(item.id,existing);status.videos[item.id]={stage:'concluido',...existing}}}catch{}}
status.completed=Object.values(status.videos).filter(video=>video.stage==='concluido').length;
function assertSourceIntegrity(){for(const [file,expected] of sourceHashes){if(sha256(file)!==expected)throw new Error(`Arquivo de origem foi alterado durante o render: ${path.relative(dir,file)}`)}}
function checkOutput(file,item,audioDuration){const info=probe(file),video=info.streams?.find(s=>s.codec_type==='video'),sound=info.streams?.find(s=>s.codec_type==='audio'),duration=Number(info.format?.duration),soundDuration=Number(sound?.duration||audioDuration),minimum=Number(manifest.minimumDurationSeconds||80),extended=duration>audioDuration+.10;if(!video||video.codec_name!=='h264'||video.width!==width||video.height!==height||video.r_frame_rate!==`${fps}/1`)throw new Error(`MP4 fora do formato H.264, ${width} × ${height}, ${fps} fps esperado`);if(!sound||sound.codec_name!=='aac'||Number(sound.channels)!==1)throw new Error('Faixa AAC mono não encontrada');if(info.format?.tags?.comment!==mixMarker)throw new Error(`Mix de gancho/SFX ausente em ${item.id}`);if(Math.abs(soundDuration-audioDuration)>.12)throw new Error(`A faixa de voz de ${item.id} difere da duração do MP3 original`);const audioPeakDb=maxAudioPeakDb(file);if(audioPeakDb>=-.1)throw new Error(`Pico de áudio muito próximo de clipping em ${item.id}: ${audioPeakDb} dBFS`);if(extended){if(duration<minimum-.03||duration>minimum+.15)throw new Error(`Extensão visual inesperada: ${duration}s`)}else if(duration<audioDuration-.12||duration>audioDuration+.15)throw new Error(`Duração inesperada (${duration}s; áudio ${audioDuration}s)`);return {durationSeconds:duration,sizeBytes:Number(info.format.size),videoCodec:video.codec_name,audioCodec:sound.codec_name,resolution:`${video.width}x${video.height}`,fps,audioDurationSeconds:soundDuration,audioPeakDb:Number(audioPeakDb.toFixed(2)),visualTailSeconds:Number(Math.max(0,duration-audioDuration).toFixed(3)),audio:`MP3 original sem alteração de fonte + SFX WAV (ganho linear ${sfxGain}; sem normalização da mistura)`};}
function validExisting(file,item,audioDuration){try{return checkOutput(file,item,audioDuration)}catch{return null}}
function readDuration(audio){const info=probe(audio),stream=info.streams?.find(s=>s.codec_type==='audio');const n=Number(stream?.duration||info.format?.duration);if(!Number.isFinite(n)||n<1)throw new Error(`Não consegui medir a narração: ${audio}`);return n}
async function waitChild(child){return await new Promise((resolve,reject)=>{child.once('error',reject);child.once('close',(code,signal)=>resolve({code,signal}))})}
async function ensureBrowser(){if(browser)return;const ld=[path.join(chromiumRuntime,'lib'),chromiumRuntime,process.env.LD_LIBRARY_PATH].filter(Boolean).join(path.delimiter);browser=await chromium.launch({executablePath:chromiumExecutable,headless:true,args:serverlessChromium.args,env:{...process.env,LD_LIBRARY_PATH:ld}})}
async function renderOne(item,index){
 const audio=path.join(dir,item.audio),hookSound=path.join(dir,item.hookSound),output=path.join(dir,item.output),videoTmp=output.replace(/\.mp4$/,'-video.tmp.mp4'),tmp=output.replace(/\.mp4$/,'-renderizando.tmp.mp4');
 if(!fs.existsSync(audio))throw new Error(`Áudio não encontrado: ${audio}`);if(!fs.existsSync(hookSound))throw new Error(`SFX de gancho não encontrado: ${hookSound}`);
 const audioDuration=readDuration(audio),duration=Math.max(audioDuration,Number(manifest.minimumDurationSeconds||80)),outDir=path.dirname(output);
 fs.mkdirSync(outDir,{recursive:true});
 const existing=verifiedExisting.get(item.id)||validExisting(output,item,audioDuration);
 if(existing&&!(forceAll||forceIds.has(item.id))){status.videos[item.id]={stage:'concluido',...existing};status.completed=Object.values(status.videos).filter(v=>v.stage==='concluido').length;save();log({stage:'ja-pronto',id:item.id,file:item.output,duration:existing.durationSeconds});return}
 for(const f of [tmp,videoTmp])if(fs.existsSync(f))fs.rmSync(f,{force:true});
 status.stage='renderizando';status.current={id:item.id,title:item.title};status.videos[item.id]={stage:'renderizando',frame:0,percent:0,audioDurationSeconds:audioDuration,videoDurationSeconds:duration};status.completed=Object.values(status.videos).filter(video=>video.stage==='concluido').length;status.percent=0;save();
 const renderFrames=Math.ceil(duration*renderFps),outputFrames=Math.ceil(duration*fps);
 log({stage:'renderizando',index:index+1,total:renderVideos.length,id:item.id,title:item.title,audioDurationSeconds:Number(audioDuration.toFixed(3)),videoDurationSeconds:Number(duration.toFixed(3)),renderFrames,outputFrames,inputFps:renderFps,outputFps:fps,renderScale});
 await ensureBrowser();if(!activePage)activePage=await browser.newPage({viewport:{width,height},deviceScaleFactor:1});
 let browserError=null,childExit=null;const onPageError=e=>{browserError=e},onResponse=r=>{if(r.status()>=400)browserError=new Error(`${r.status()} ${r.url()}`)};
 activePage.on('pageerror',onPageError);activePage.on('response',onResponse);
 try{
  await activePage.goto(`${previewBase}/cena.html?id=${encodeURIComponent(item.id)}&renderScale=${renderScale}&captureScale=${Math.round(width/540)}`,{waitUntil:'domcontentloaded'});
  await activePage.waitForFunction(()=>window.__pronto===true,null,{timeout:60000});
  await activePage.evaluate(async()=>{await document.fonts.ready;window.__rendering=true;window.__prepareExport()});
  const videoArgs=['-hide_banner','-loglevel','error','-y','-f','image2pipe','-framerate',String(renderFps),'-vcodec','mjpeg','-i','pipe:0','-vf',`scale=${width}:${height}:flags=bicubic`,'-frames:v',String(outputFrames),'-r',String(fps),'-vsync','1','-c:v','libx264','-preset','veryfast','-crf','19','-pix_fmt','yuv420p','-an','-movflags','+faststart',videoTmp];
  activeChild=spawn(ffmpeg,videoArgs,{stdio:['pipe','ignore','pipe']});let stderr='';activeChild.stderr.on('data',b=>{stderr=(stderr+b.toString()).slice(-12000)});childExit=waitChild(activeChild);
  const batchSize=6,progressInterval=Math.max(batchSize,Math.ceil(renderFps*2/batchSize)*batchSize);let lastSavedFrame=0;for(let start=0;start<renderFrames;start+=batchSize){
   if(interrupted)throw new Error('Fila interrompida por solicitação do processo');if(browserError)throw browserError;const count=Math.min(batchSize,renderFrames-start);for(let j=0;j<count;j++){const frameTime=(start+j)/renderFps,jpgData=await activePage.evaluate(t=>{window.__frame(t);return window.__captureJpeg()},frameTime),jpg=Buffer.from(jpgData.slice(jpgData.indexOf(',')+1),'base64');if(!activeChild.stdin.write(jpg))await once(activeChild.stdin,'drain')}
   const completedFrames=start+count;if(completedFrames-lastSavedFrame>=progressInterval||completedFrames===renderFrames){const percent=Math.min(99,Math.floor(completedFrames/renderFrames*100));status.percent=percent;status.videos[item.id]={stage:'renderizando',frame:completedFrames,percent,audioDurationSeconds:audioDuration,videoDurationSeconds:duration};save();lastSavedFrame=completedFrames;if(completedFrames%300===0||completedFrames===renderFrames)log({stage:'progresso',id:item.id,frame:completedFrames,totalFrames:renderFrames,percent})}
  }
  activeChild.stdin.end();const videoExit=await childExit;if(videoExit.code!==0)throw new Error(`ffmpeg (vídeo) encerrou com código ${videoExit.code}: ${stderr}`);activeChild=null;childExit=null;
  status.stage='verificando';status.videos[item.id]={stage:'verificando',percent:99,note:'Mixando o SFX com compensação da normalização implícita do FFmpeg antigo; ganho da voz preservado'};save();
  const padSamples=Math.ceil((audioDuration+1)*44100),muxArgs=['-hide_banner','-loglevel','error','-y','-i',videoTmp,'-i',audio,'-i',hookSound,'-filter_complex',`[1:a:0]aresample=44100[voice];[2:a:0]aresample=44100,volume=${sfxGain},apad=whole_len=${padSamples}[sfx];[voice][sfx]amix=inputs=2:duration=first:dropout_transition=0[mixed];[mixed]volume=2[aout]`,'-map','0:v:0','-map','[aout]','-c:v','copy','-c:a','aac','-b:a','128k','-ar','44100','-ac','1','-metadata',`comment=${mixMarker}`,'-movflags','+faststart',tmp];
  activeChild=spawn(ffmpeg,muxArgs,{stdio:['ignore','ignore','pipe']});stderr='';activeChild.stderr.on('data',b=>{stderr=(stderr+b.toString()).slice(-12000)});childExit=waitChild(activeChild);const muxExit=await childExit;if(muxExit.code!==0)throw new Error(`ffmpeg (mix de áudio) encerrou com código ${muxExit.code}: ${stderr}`);activeChild=null;childExit=null;
  const result=checkOutput(tmp,item,audioDuration);fs.renameSync(tmp,output);fs.rmSync(videoTmp,{force:true});status.videos[item.id]={stage:'concluido',...result};status.completed=Object.values(status.videos).filter(v=>v.stage==='concluido').length;status.percent=0;status.current=null;save();log({stage:'concluido',id:item.id,file:item.output,...result});
 }catch(e){try{activeChild?.stdin?.destroy();activeChild?.kill('SIGTERM')}catch{}if(childExit)await childExit.catch(()=>{});activeChild=null;for(const f of [tmp,videoTmp])try{if(fs.existsSync(f))fs.rmSync(f,{force:true})}catch{}throw e}
 finally{activePage?.off('pageerror',onPageError);activePage?.off('response',onResponse);if(activePage){await activePage.close().catch(()=>{});activePage=null}if(browser){await browser.close().catch(()=>{});browser=null}}
}
async function stop(signal){if(interrupted)return;interrupted=true;status.stage='pausado';status.note=`Fila pausada (${signal}); MP4s concluídos estão preservados. Rode novamente para continuar.`;try{activeChild?.kill('SIGTERM')}catch{}save()}
process.on('SIGTERM',()=>stop('SIGTERM'));process.on('SIGINT',()=>stop('SIGINT'));
try{
 for(let i=0;i<renderVideos.length;i++){if(interrupted)break;await renderOne(renderVideos[i],i)}
 if(interrupted){status.stage='pausado';status.current=null;save();process.exitCode=143}
 else{
  assertSourceIntegrity();status.stage='concluido';status.current=null;status.percent=100;status.completed=Object.values(status.videos).filter(v=>v.stage==='concluido').length;
  const tails=renderVideos.map(video=>({video,info:status.videos[video.id]})).filter(x=>Number(x.info?.visualTailSeconds)>.1);
  status.note=`Narrações MP3 originais intactas; fontes (MP3, JSON das legendas e SFX) permaneceram byte a byte estáveis durante esta execução; SFX somados à mix AAC (ganho linear ${sfxGain}, sem normalização da fala).${tails.length?` Pausas visuais até ${manifest.minimumDurationSeconds||80} s em ${tails.map(x=>`${x.video.title} (+${x.info.visualTailSeconds.toFixed(3)} s)`).join('; ')}.`:''}`;
  save();log({stage:'fila-concluida',completed:status.completed,total:status.total,files:renderVideos.map(v=>v.output)})
 }
}
catch(e){if(interrupted){status.stage='pausado';status.current=null;status.percent=0;status.note='Fila pausada por sinal; arquivos concluídos estão preservados e a fila pode ser retomada.';save();log({stage:'pausado',error:String(e.message||e)});process.exitCode=143}else{status.stage='falhou';status.current=status.current||null;status.error=String(e?.stack||e);status.note='O processo foi separado da página e pode ser retomado; arquivos concluídos são preservados.';if(status.current?.id)status.videos[status.current.id]={...status.videos[status.current.id],stage:'falhou',error:String(e.message||e)};save();log({stage:'falhou',error:String(e?.stack||e)});process.exitCode=1}}
finally{if(browser)await browser.close().catch(()=>{})}
