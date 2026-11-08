const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process'),crypto=require('node:crypto'),{once}=require('node:events');
const {scene,stages}=require('./scene.cjs');
function settings(args){
 const a={seconds:30,fps:24,width:1080,height:1350,name:'Alex.',role:'AI Integration & Automation',location:'Your city'},seen=new Set();
 for(let i=0;i<args.length;i+=2){const key=args[i]?.replace(/^--/,'');if(!['output','seconds','fps','width','height','name','role','location'].includes(key)||args[i+1]===undefined||seen.has(key))throw Error('Unknown, missing or duplicate argument');seen.add(key);a[key]=['seconds','fps','width','height'].includes(key)?Number(args[i+1]):args[i+1];}
 if(!a.output)throw Error('Supply --output <new-directory>');
 if(!Number.isFinite(a.seconds)||a.seconds<=0||a.seconds>60||!Number.isInteger(a.fps)||a.fps<1||a.fps>60||a.seconds*a.fps>1800||!Number.isInteger(a.seconds*a.fps))throw Error('Use a positive duration, integer fps 1–60 and at most 1800 whole frames');
 if(![a.width,a.height].every(n=>Number.isInteger(n)&&n>=320&&n<=3840&&n%2===0))throw Error('Pixel dimensions must be even integers from 320 to 3840');
 for(const key of ['name','role','location'])if(a[key].length>80)throw Error('Keep labels under 81 characters');
 a.output=path.resolve(a.output);return a;
}
function ensureNewOutput(out){
 if(fs.existsSync(out))throw Error('Output already exists. Choose a new directory; existing work is preserved.');
 fs.mkdirSync(out,{recursive:true});
}
async function render(a){
 const sharp=require(process.env.SCROLLFOLIO_SHARP||'sharp');sharp.concurrency(1);sharp.cache({memory:16,files:2,items:8});
 ensureNewOutput(a.output);const film=path.join(a.output,'film.mp4'),frames=a.seconds*a.fps,ffmpeg=process.env.FFMPEG||process.env.SCROLLFOLIO_TEST_FFMPEG||'ffmpeg';
 const encoder=cp.spawn(ffmpeg,['-hide_banner','-n','-f','image2pipe','-framerate',String(a.fps),'-vcodec','png','-i','pipe:0','-an','-c:v','libx264','-preset','medium','-crf','18','-pix_fmt','yuv420p','-r',String(a.fps),'-frames:v',String(frames),'-threads','1','-movflags','+faststart','-map_metadata','-1',film],{stdio:['pipe','ignore','pipe']});
 let log='',writeError;encoder.stderr.on('data',x=>log+=x);encoder.stdin.on('error',e=>{writeError=e;});
 const done=new Promise((resolve,reject)=>{encoder.once('error',reject);encoder.once('close',resolve);});done.catch(()=>{});
 const picks=new Set([0,Math.floor(frames*.23),Math.floor(frames*.4),Math.floor(frames*.56),Math.floor(frames*.73),Math.floor(frames*.92)]),previews=[];
 try{
  for(let f=0;f<frames;f++){
   if(writeError)throw writeError;
   const png=await sharp(Buffer.from(scene(f/frames*30,a))).resize(a.width,a.height).png({compressionLevel:2}).toBuffer();
   if(picks.has(f)){if(f===0)fs.writeFileSync(path.join(a.output,'poster.png'),png);previews.push({input:await sharp(png).resize(216,270).png().toBuffer(),left:(previews.length%3)*228+12,top:Math.floor(previews.length/3)*282+12});}
   if(!encoder.stdin.write(png))await Promise.race([once(encoder.stdin,'drain'),done.then(()=>{throw Error('Encoder stopped before all frames were written');})]);
   if(f%120===119)console.log(JSON.stringify({frames:f+1,total:frames}));
  }
  encoder.stdin.end();if(await done!==0)throw Error('FFmpeg failed: '+log.slice(-1000));
 }catch(e){encoder.stdin.destroy();encoder.kill();await done.catch(()=>{});fs.writeFileSync(path.join(a.output,'failed-render.log'),log);throw e;}
 await sharp({create:{width:696,height:576,channels:3,background:'#e8edf2'}}).composite(previews).png().toFile(path.join(a.output,'contact.png'));
 const bytes=fs.statSync(film).size,sha256=crypto.createHash('sha256').update(fs.readFileSync(film)).digest('hex');
 const m={kind:'Original geometry-based tutorial example, not Frederick media or a live AI workflow',seconds:a.seconds,fps:a.fps,frames,width:a.width,height:a.height,audio:false,bytes,sha256,stages:stages.map(s=>({...s,start:s.start*a.seconds/30,end:s.end*a.seconds/30})),method:'SVG to PNG via Sharp; streamed serially into FFmpeg H.264; silence enforced with -an'};
 fs.writeFileSync(path.join(a.output,'render.json'),JSON.stringify(m,null,2)+'\n');console.log(JSON.stringify(m));return m;
}
if(require.main===module)render(settings(process.argv.slice(2))).catch(e=>{console.error(e.message);process.exitCode=1;});
module.exports={settings,ensureNewOutput,render};
