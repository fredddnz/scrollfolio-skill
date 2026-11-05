import test from 'node:test';
import assert from 'node:assert/strict';
import {installMediaTransport} from '../skills/scrollfolio-studio/assets/starter/core/media-transport.mjs';

function fixture({seekEnd=0,bufferEnd=16,fail=false}={}){
 const range=end=>({length:1,start:()=>0,end:()=>end});
 class Video extends EventTarget{
  id='main-video';dataset={};duration=16;readyState=4;currentTime=0;src='assets/main.mp4';autoplay=false;paused=true;loads=0;
  seekable=range(seekEnd);buffered=range(bufferEnd);
  getAttribute(){return this.src;} pause(){this.paused=true;} load(){this.loads++;}
 }
 const video=new Video(),notice={textContent:''},events=new EventTarget(),created=[],revoked=[];let fetches=0;
 class MediaURL extends URL{static createObjectURL(blob){assert.equal(blob.type,'video/mp4');created.push(blob);return 'blob:fixture-video';}static revokeObjectURL(url){revoked.push(url);}}
 const env={URL:MediaURL,Event,AbortSignal,location:{href:'https://fixture.test/',origin:'https://fixture.test'},fetch:async()=>{fetches++;if(fail)throw Error('fictional network failure');return {ok:true,blob:async()=>new Blob(['fictional-video'],{type:'video/mp4'})};},addEventListener:events.addEventListener.bind(events),removeEventListener:events.removeEventListener.bind(events),dispatchEvent:events.dispatchEvent.bind(events)};
 const root={querySelectorAll:()=>[video],getElementById:()=>notice};
 return {video,root,env,notice,created,revoked,range,get fetches(){return fetches;}};
}

test('fully buffered media with zero seekable range gets a seekable local source without playing main',async()=>{
 const f=fixture(),run=installMediaTransport(f.root,f.env);await run.settled();
 assert.equal(f.fetches,1);assert.equal(f.video.src,'blob:fixture-video');assert.equal(f.video.loads,1);
 assert.equal(f.video.paused,true);assert.equal(f.video.autoplay,false);assert.equal(f.video.dataset.mediaTransport,'blob');
 run.dispose();assert.deepEqual(f.revoked,['blob:fixture-video']);
});
test('native seek support stays native and partially buffered input waits for completion',async()=>{
 const native=fixture({seekEnd:16});await installMediaTransport(native.root,native.env).settled();assert.equal(native.fetches,0);
 const f=fixture({bufferEnd:3}),run=installMediaTransport(f.root,f.env);await run.settled();assert.equal(f.fetches,0);
 f.video.buffered=f.range(16);f.video.dispatchEvent(new Event('progress'));await run.settled();assert.equal(f.fetches,1);
});
test('failed fallback emits a recoverable UI event and only retries on an explicit action',async()=>{
 const f=fixture({fail:true});let errors=0;f.env.addEventListener('studio:media-error',()=>errors++);
 const run=installMediaTransport(f.root,f.env);await run.settled();
 f.video.dispatchEvent(new Event('canplaythrough'));await run.settled();assert.equal(f.fetches,1);
 assert.equal(f.video.dataset.mediaTransport,'unavailable');assert.equal(errors,1);
 run.retry(f.video);f.video.dispatchEvent(new Event('progress'));await run.settled();assert.equal(f.fetches,2);assert.equal(errors,2);
});

test('explicit seek intent escapes a paused partially-buffered host with no native seek range',async()=>{
 const f=fixture({bufferEnd:3.257}),run=installMediaTransport(f.root,f.env);await run.settled();assert.equal(f.fetches,0);
 assert.equal(typeof run.ensureSeekable,'function');
 assert.equal(run.ensureSeekable(f.video),true);run.ensureSeekable(f.video);await run.settled();
 assert.equal(f.fetches,1);assert.equal(f.video.src,'blob:fixture-video');assert.equal(f.video.paused,true);assert.equal(f.video.autoplay,false);
});
test('explicit seek intent preserves native range support and disposed transports',async()=>{
 const f=fixture({seekEnd:16,bufferEnd:3}),run=installMediaTransport(f.root,f.env);
 assert.equal(typeof run.ensureSeekable,'function');assert.equal(run.ensureSeekable(f.video),false);await run.settled();assert.equal(f.fetches,0);
 const partial=fixture({bufferEnd:3}),closed=installMediaTransport(partial.root,partial.env);closed.dispose();
 assert.equal(closed.ensureSeekable(partial.video),false);await closed.settled();assert.equal(partial.fetches,0);
});


test('metadata-only media without any preload buffer can recover on explicit scroll intent',async()=>{const f=fixture({bufferEnd:0});f.video.readyState=1;f.video.buffered={length:0};const run=installMediaTransport(f.root,f.env);assert.equal(run.ensureSeekable(f.video),true);await run.settled();assert.equal(f.fetches,1);assert.equal(f.video.paused,true);});
