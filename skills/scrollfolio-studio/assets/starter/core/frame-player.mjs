/* Scroll presents frames extracted from the approved MP4. No video playback,
   seek ranges or autoplay permission is needed on the touch-device path. */
export function frameIndex(time,m){return Math.max(0,Math.min(m.frames-1,Math.floor((Number.isFinite(time)?time:0)*m.fps+1e-6)));}
export function tileFor(frame,m){const size=m.columns*m.rows,local=frame%size;return{sheet:Math.floor(frame/size),x:(local%m.columns)*m.width,y:Math.floor(local/m.columns)*m.height};}
export function createFramePlayer(canvas,m,env,hooks={}){
 const ctx=canvas?.getContext('2d',{alpha:false});
 if(!ctx||!Number.isFinite(m.duration)||m.duration<=0||!Number.isInteger(m.frames)||m.frames<1||!Number.isFinite(m.fps)||m.fps<=0||![m.width,m.height,m.columns,m.rows].every(n=>Number.isInteger(n)&&n>0)||typeof m.prefix!=='string'||typeof m.extension!=='string')return null;
 canvas.width=m.width;canvas.height=m.height;
 const cache=new Map(),pending=new Map(),failed=new Set(),reported=new Set();
 const sheetCount=Math.ceil(m.frames/(m.columns*m.rows)),maxCached=3;
 let desired=0,painted=-1,direction=1,disposed=false;
 function trim(){while(cache.size>maxCached){const keep=tileFor(desired,m).sheet;const old=[...cache.keys()].find(k=>k!==keep);if(old===undefined)break;const image=cache.get(old);cache.delete(old);image.src='';}}
 function paint(){
  if(disposed||desired===painted)return;
  const tile=tileFor(desired,m),image=cache.get(tile.sheet);if(!image)return;
  cache.delete(tile.sheet);cache.set(tile.sheet,image);
  ctx.drawImage(image,tile.x,tile.y,m.width,m.height,0,0,m.width,m.height);painted=desired;
  canvas.dataset.frame=String(painted);canvas.dataset.time=(painted/m.fps).toFixed(4);canvas.dataset.state='ready';
  hooks.onFrame?.(painted/m.fps,painted);
 }
 function ensureDesired(){
  if(disposed)return;const sheet=tileFor(desired,m).sheet;
  if(failed.has(sheet)){report(sheet);return;}
  if(cache.has(sheet)){paint();const near=sheet+direction;if(near>=0&&near<sheetCount)request(near);}
  else request(sheet);
 }
 function request(sheet){
  if(disposed||cache.has(sheet)||pending.has(sheet)||failed.has(sheet)||pending.size>=2)return;
  const image=new env.Image();pending.set(sheet,image);
  image.onload=()=>{
   if(disposed||!pending.has(sheet))return;pending.delete(sheet);
   if(image.naturalWidth!==m.width*m.columns||image.naturalHeight!==m.height*m.rows){reject(sheet);ensureDesired();return;}
   cache.set(sheet,image);trim();ensureDesired();
  };
  image.onerror=()=>{if(disposed||!pending.has(sheet))return;pending.delete(sheet);reject(sheet);ensureDesired();};
  image.decoding='async';image.src=m.prefix+String(sheet+1).padStart(2,'0')+'.'+m.extension;
 }
 function report(sheet){if(reported.has(sheet))return;reported.add(sheet);canvas.dataset.state='error';hooks.onError?.(sheet);}
 function reject(sheet){failed.add(sheet);if(tileFor(desired,m).sheet===sheet)report(sheet);}
 return{
  duration:m.duration,
  draw(time){if(disposed)return;const next=frameIndex(time,m);if(next!==desired)direction=next>desired?1:-1;desired=next;ensureDesired();},
  retry(){failed.clear();reported.clear();ensureDesired();},
  stats(){return{cached:cache.size,inflight:pending.size,frame:painted,retainedDecodedBytes:cache.size*m.width*m.columns*m.height*m.rows*4};},
  dispose(){disposed=true;for(const image of [...cache.values(),...pending.values()]){image.onload=image.onerror=null;image.src='';}cache.clear();pending.clear();}
 };
}
