import {clamp,progress,mode,sampleTime,ease,publicLink,localMedia} from './core/story-model.mjs';
import {createFramePlayer} from './core/frame-player.mjs';
import {installMediaTransport} from './core/media-transport.mjs';

const el=id=>document.getElementById(id),stage=el('stage'),space=el('story-space');
const videos={intro:el('intro'),main:el('main-video'),outro:el('outro')},canvas=el('story-frames');
const reduced=matchMedia('(prefers-reduced-motion:reduce)');
// Decide before assigning the main/outro source; phone decoding is not a gate.
const touchLayout=matchMedia('(max-width:700px), (pointer:coarse)').matches;
let profile;
try{const response=await fetch('profile.json',{credentials:'omit'});if(!response.ok)throw Error();profile=await response.json();}
catch{profile={name:'Your studio.',headline:'The content file could not load.',summary:'Serve this directory over HTTP and check profile.json.',projects:[],media:{},links:{}};}
const config=profile.media||{},projects=Array.isArray(profile.projects)?profile.projects:[],links=profile.links||{};
let duration=Number(config.duration)>0?Number(config.duration):16,frameRate=24,motion=!reduced.matches,p=0,target=0,cursor=0,rendered=0,raf=0,last=0,active='',copyKey='',inStory=true,dialogOpen=false;
let gaze=false,gazeTimer=0,nativeFailed=false,frames=null,loadTimer=0;
const base=location.href;
el('brand').textContent=profile.name||'Studio.';document.title=(profile.name||'Studio')+' — Portfolio';
el('example').hidden=!profile.example;
const cv=publicLink(links.cv,base);if(cv){el('cv-link').href=cv;el('cv-link').hidden=false;}
const contact=publicLink(links.contact,base);if(contact){el('contact-link').href=contact;el('contact-link').hidden=false;el('contact-copy').textContent=profile.tagline||'Start a useful conversation.';}
const poster=localMedia(config.poster,base);if(poster){el('poster').src=poster;el('poster').hidden=false;}

function notice(text,error=false){el('notice-message').textContent=text;el('notice').hidden=!text;el('retry').hidden=!error;}
function request(){if(!raf&&!document.hidden&&!dialogOpen&&inStory)raf=requestAnimationFrame(tick);}
function pendingNotice(){clearTimeout(loadTimer);loadTimer=setTimeout(()=>notice('The animation is loading. You can open the projects now.'),12000);}
function presented(time,index){rendered=time;stage.dataset.rendered=time.toFixed(4);if(index!==undefined)stage.dataset.frame=String(index);clearTimeout(loadTimer);notice('');request();}

if(touchLayout&&localMedia(config.frames,base)){
 try{
  const url=localMedia(config.frames,base),r=await fetch(url,{credentials:'omit'});if(!r.ok)throw Error();const m=await r.json();
  const prefix=localMedia(m.prefix,url);if(!prefix)throw Error();m.prefix=prefix;
  frames=createFramePlayer(canvas,m,window,{onFrame:presented,onError:()=>notice('A frame could not load. Keep exploring or retry.',true)});
  if(!frames)throw Error();duration=frames.duration;frameRate=m.fps;
 }catch{notice('The mobile frame set could not load. The projects are available.',true);}
}
stage.dataset.renderer=frames?'frames':'video';
const media={intro:localMedia(config.intro,base),main:localMedia(config.main,base),outro:localMedia(config.outro,base)};
for(const [key,v] of Object.entries(videos)){
 v.muted=v.defaultMuted=true;
 if(media[key]&&(!frames||key==='intro')){v.src=media[key];v.preload='auto';}
 v.addEventListener('error',()=>{if(key==='main'&&!frames){nativeFailed=true;notice('The story video is unavailable. Keep exploring the projects.',true);}request();});
 v.addEventListener('loadeddata',request);v.addEventListener('canplay',request);
}
const transport=installMediaTransport(document,window);
window.addEventListener('studio:media-error',()=>{if(!frames){nativeFailed=true;notice('The story could not load. Retry or open the projects.',true);}});
videos.main.pause();videos.main.addEventListener('play',()=>videos.main.pause());
videos.main.addEventListener('loadedmetadata',()=>{if(!frames&&Number.isFinite(videos.main.duration)&&videos.main.duration>0){duration=videos.main.duration;measure();}});
if('requestVideoFrameCallback' in videos.main){const shown=(_t,m)=>{presented(m.mediaTime);videos.main.requestVideoFrameCallback(shown);};videos.main.requestVideoFrameCallback(shown);}
videos.main.addEventListener('seeked',()=>{if(!('requestVideoFrameCallback' in videos.main))presented(videos.main.currentTime);request();});

function loop(key){
 if(!motion||dialogOpen||!inStory||document.hidden||key==='main'||(frames&&key==='outro')||(key==='intro'&&gaze)||!media[key])return;
 videos[key].play()?.catch(()=>{}); // A static poster/placeholder remains; no playback claim.
}
function measure(){space.style.height=(document.documentElement.clientHeight*5)+'px';readScroll();}
function readScroll(){
 if(dialogOpen)return;
 const vh=document.documentElement.clientHeight,height=space.getBoundingClientRect().height;
 inStory=scrollY<height;p=progress(scrollY,height-vh);target=sampleTime(p,duration,frameRate);
 stage.classList.toggle('outside',!inStory);stage.inert=!inStory;
 if(!inStory){Object.values(videos).forEach(v=>v.pause());cancelAnimationFrame(raf);raf=0;}else request();
}
function copy(){
 const shown=frames||media.main?rendered:target;
 const n=Math.min(2,Math.floor(clamp(shown/duration)*3));
 const key=active==='main'?'beat-'+n:active;if(copyKey===key)return;copyKey=key;
 const defaults=[{title:'Start with a useful question.',headline:'Understand the workflow before choosing a model.',summary:'Show the input, the user and the scope.'},{title:'Connect. Check. Refine.',headline:'Bring the tools and decisions together.',summary:'Keep a real failure beside a useful result.'},{title:'Keep building.',headline:'Make the next handover easier.',summary:'Document what worked and what still needs judgement.'}];
 const item=active==='intro'?{title:profile.name,headline:profile.headline,summary:profile.summary}:active==='outro'?{title:'What could we build together?',headline:profile.tagline,summary:'Scroll on to open the projects.'}:(profile.story?.[n]||defaults[n]);
 el('name').textContent=item.title||'Your story.';el('headline').textContent=item.headline||'';el('summary').textContent=item.summary||'';
 el('chapter').textContent=active==='intro'?'OPEN STUDIO':active==='outro'?'NEXT CONVERSATION':`${String(n+1).padStart(2,'0')} / THE STORY`;
}
function tick(now){
 raf=0;if(dialogOpen||!inStory||document.hidden)return;const dt=last?Math.min(100,now-last):16;last=now;
 const nextMode=mode(p);if(nextMode!==active){active=nextMode;stage.dataset.mode=active;gaze=false;const visibleKey=active==='outro'&&!media.outro?'main':active;Object.entries(videos).forEach(([k,v])=>{v.classList.toggle('visible',!frames&&k===visibleKey);if(k!==active||k==='main')v.pause();});if(frames){canvas.classList.toggle('visible',active!=='intro');videos.intro.classList.toggle('visible',active==='intro');}loop(active);}
 stage.classList.toggle('static',!motion);let unsettled=false;
 const next=ease(cursor,target,dt);cursor=Math.abs(next-target)<1/120?target:next;
 if(motion){
  if(frames)frames.draw(cursor);
  else if(media.main&&!nativeFailed){const preparing=target>0&&transport.ensureSeekable(videos.main);if(!preparing&&videos.main.readyState>=2&&!videos.main.seeking&&Math.abs(videos.main.currentTime-cursor)>1/120)videos.main.currentTime=cursor;unsettled=Boolean(preparing)||videos.main.seeking;}
  unsettled ||= Math.abs(cursor-target)>1/120;
 }
 const hasStory=Boolean(frames||media.main&&!nativeFailed);
 const visibleKey=active==='outro'&&!media.outro?'main':active;
 const hasPixels=frames&&active!=='intro'?canvas.dataset.frame!==undefined:Boolean(media[visibleKey])&&videos[visibleKey].readyState>=2&&!(visibleKey==='main'&&nativeFailed);
 const showPoster=Boolean(poster)&&(!motion||!hasPixels);
 el('placeholder').hidden=Boolean(motion&&hasPixels||showPoster);
 if(poster)el('poster').classList.toggle('visible',showPoster);
 if(!media.main||nativeFailed){document.documentElement.style.setProperty('--lift',(motion?-Math.sin(p*Math.PI)*45:0)+'px');document.documentElement.style.setProperty('--tilt',(motion&&p>0.6?(p-.6)*45:0)+'deg');}
 const time=motion&&hasStory?rendered:target;const fmt=t=>`00:${String(Math.floor(t)).padStart(2,'0')}`;
 el('clock').textContent=`${fmt(active==='intro'?0:active==='outro'?duration:time)} / ${fmt(duration)}`;
 stage.dataset.progress=p.toFixed(5);stage.dataset.target=target.toFixed(4);copy();if(unsettled)request();
}

window.addEventListener('scroll',readScroll,{passive:true});window.addEventListener('resize',measure,{passive:true});
document.querySelectorAll('a[href="#home"]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();history.replaceState(null,'','#home');window.scrollTo({top:0,behavior:'instant'});readScroll();}));
window.addEventListener('pageshow',readScroll);
window.addEventListener('pointermove',e=>{
 if(e.pointerType==='touch'||!motion||dialogOpen||!inStory)return;
 const x=clamp(e.clientX/innerWidth)*2-1,y=clamp(e.clientY/innerHeight)*2-1;
 document.documentElement.style.setProperty('--look-x',(x*7)+'px');document.documentElement.style.setProperty('--look-y',(y*5)+'px');
 document.documentElement.style.setProperty('--parallax-x',(x*7)+'px');document.documentElement.style.setProperty('--parallax-y',(y*4)+'px');
 if(active==='intro'&&media.intro&&videos.intro.readyState>=1){const pose=Math.abs(y)>Math.abs(x)?(y<-.3?'up':y>.3?'down':'front'):(x<-.3?'left':x>.3?'right':'front');const time=config.gaze?.[pose];if(Number.isFinite(time)&&time>=0){gaze=true;videos.intro.pause();if(!transport.ensureSeekable(videos.intro)&&videos.intro.readyState>=2)videos.intro.currentTime=Math.min(time,Math.max(0,videos.intro.duration-1/24));clearTimeout(gazeTimer);gazeTimer=setTimeout(()=>{gaze=false;loop('intro');},1500);}}
},{passive:true});
el('motion').addEventListener('click',()=>{motion=!motion;el('motion').textContent=motion?'Motion on':'Motion off';el('motion').setAttribute('aria-pressed',String(motion));if(!motion)Object.values(videos).forEach(v=>v.pause());else loop(active);request();});
reduced.addEventListener('change',e=>{motion=!e.matches;el('motion').textContent=motion?'Motion on':'Motion off';el('motion').setAttribute('aria-pressed',String(motion));if(!motion)Object.values(videos).forEach(v=>v.pause());request();});
el('motion').textContent=motion?'Motion on':'Motion off';el('motion').setAttribute('aria-pressed',String(motion));
el('dismiss').addEventListener('click',()=>notice(''));
el('retry').addEventListener('click',()=>{notice('');if(frames)frames.retry();else if(touchLayout&&localMedia(config.frames,base)){location.reload();return;}else{nativeFailed=false;transport.retry(videos.main);videos.main.load();}pendingNotice();request();});
document.addEventListener('visibilitychange',()=>{if(document.hidden){Object.values(videos).forEach(v=>v.pause());cancelAnimationFrame(raf);raf=0;}else{last=0;loop(active);readScroll();}});

const make=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;};
let opener=null,savedY=0;
function openProject(project){
 opener=document.activeElement;savedY=scrollY;dialogOpen=true;Object.values(videos).forEach(v=>v.pause());cancelAnimationFrame(raf);raf=0;
 const area=el('project-content');area.replaceChildren();
 const badge=make('p',project.evidence||'Project overview','evidence'),title=make('h2',project.title||'Project');title.id='project-title';
 area.append(badge,title,make('p',project.question||'','question'),make('p',project.contribution||''));
 const flow=make('div',undefined,'flow'),steps=Array.isArray(project.steps)?project.steps:[];
 steps.forEach((label,index)=>{const button=make('button');button.type='button';button.append(make('b',String(index+1).padStart(2,'0')),make('span',label));button.classList.toggle('active',index===0);button.setAttribute('aria-pressed',String(index===0));button.addEventListener('click',()=>{for(const b of flow.children){b.classList.remove('active');b.setAttribute('aria-pressed','false');}button.classList.add('active');button.setAttribute('aria-pressed','true');});flow.append(button);});
 area.append(flow);
 const image=localMedia(project.image,base);if(image){const img=make('img');img.src=image;img.alt=project.imageAlt||'Project evidence';img.style.width='100%';area.append(img,make('p',project.imageCredit||'Add the source and permission for this image.','evidence'));}
 area.append(make('p',project.limitation||'State the evidence and limitations.','project-limit'));
 const url=publicLink(project.url,base);if(url){const a=make('a','Open the source ↗','button');a.href=url;a.target='_blank';a.rel='noopener';area.append(a);}
 el('project-dialog').showModal();el('close-project').focus();
}
projects.forEach((project,index)=>{
 const button=make('button',undefined,'folder');button.type='button';button.setAttribute('aria-label','Open '+project.title);button.append(make('span',`${String(index+1).padStart(2,'0')} / ${project.category||'PROJECT'}`,'folder-number'),make('strong',project.title),make('small',project.evidence||'Project overview'));button.addEventListener('click',()=>openProject(project));el('folders').append(button);
 const shortcut=make('button',project.title);shortcut.type='button';shortcut.addEventListener('click',()=>openProject(project));el('hero-shortcuts').append(shortcut);
});
el('close-project').addEventListener('click',()=>el('project-dialog').close());
el('project-dialog').addEventListener('close',()=>{dialogOpen=false;window.scrollTo({top:savedY,behavior:'instant'});last=0;readScroll();loop(active);opener?.focus({preventScroll:true});});
if(media.main||frames)pendingNotice();measure();
