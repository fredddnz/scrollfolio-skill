/* Some static hosts return an entire MP4 even for Range requests. A fully
   buffered video may still expose a [0,0] seekable range. Keep native seeking
   when it works; otherwise use the same bytes through a local object URL. */
export function installMediaTransport(root,env){
 const attempted=new WeakSet(),pending=[],urls=[],cleanups=[];let disposed=false;
 function lacksSeekRange(video){
  if(video.readyState<1||!Number.isFinite(video.duration)||video.duration<=0)return false;
  if(video.seekable.length&&video.seekable.end(video.seekable.length-1)>.05)return false;
  return true;
 }
 function needsFallback(video){
  return lacksSeekRange(video)&&video.buffered.length>0&&video.buffered.end(video.buffered.length-1)>=video.duration-.05;
 }
 async function replaceSource(video,source){
  video.dataset.mediaTransport='buffering';
  try{
   const response=await env.fetch(source.href,{cache:'force-cache',credentials:'omit',signal:env.AbortSignal?.timeout?.(20000)});
   if(!response.ok)throw Error('Media response unavailable');
   const blob=await response.blob();if(disposed)return;
   const url=env.URL.createObjectURL(blob);urls.push(url);const previousTime=video.currentTime;
   const loaded=()=>{if(previousTime>0)video.currentTime=Math.min(previousTime,Math.max(0,video.duration-1/24));env.dispatchEvent(new env.Event('resize'));};
   video.addEventListener('loadedmetadata',loaded,{once:true});cleanups.push(()=>video.removeEventListener('loadedmetadata',loaded));
   video.pause();video.src=url;video.dataset.mediaTransport='blob';video.load();
  }catch{
   if(disposed)return;video.dataset.mediaTransport='unavailable';
   if(video.id==='main-video')env.dispatchEvent(new env.Event('studio:media-error'));
  }
 }
 function requestSource(video){
  if(disposed)return false;
  if(attempted.has(video))return video.dataset.mediaTransport==='buffering';
  const source=new env.URL(video.getAttribute('src'),env.location.href);
  if(source.origin!==env.location.origin)return false;
  attempted.add(video);pending.push(replaceSource(video,source));return true;
 }
 for(const video of root.querySelectorAll('video')){
  const inspect=()=>{
   if(disposed||attempted.has(video)||!needsFallback(video))return;
   requestSource(video);
  };
  for(const name of ['loadeddata','canplaythrough','progress']){video.addEventListener(name,inspect);cleanups.push(()=>video.removeEventListener(name,inspect));}
  inspect();
 }
 function dispose(){if(disposed)return;disposed=true;cleanups.forEach(fn=>fn());urls.forEach(url=>env.URL.revokeObjectURL(url));}
 const leave=event=>{if(!event.persisted)dispose();};env.addEventListener('pagehide',leave);cleanups.push(()=>env.removeEventListener('pagehide',leave));
 // A paused browser can stop preloading after a few seconds forever. Once a
 // real gaze/scroll seek is requested, do not wait for that buffer to fill.
 return {settled:()=>Promise.all([...pending]),ensureSeekable(video){
  if(!lacksSeekRange(video))return false;
  return requestSource(video);
 },retry(video){attempted.delete(video);video.dataset.mediaTransport='native';},dispose};
}
