import test from 'node:test';
import assert from 'node:assert/strict';
import {frameIndex,tileFor,createFramePlayer} from '../skills/scrollfolio-studio/assets/starter/core/frame-player.mjs';
const manifest={duration:16,fps:24,frames:384,width:704,height:396,columns:2,rows:4,prefix:'assets/mobile-story/sheet-',extension:'webp'};
function fixture(){
 const requests=[],draws=[],presented=[],errors=[];
 class Image{naturalWidth=1408;naturalHeight=1584;set src(v){this.url=v;if(v)requests.push(this);}get src(){return this.url;}}
 const canvas={width:0,height:0,dataset:{},getContext:()=>({drawImage:(...args)=>draws.push(args)})};
 const player=createFramePlayer(canvas,manifest,{Image},{onFrame:(...a)=>presented.push(a),onError:e=>errors.push(e)});
 return{player,requests,draws,presented,errors,canvas,load(i){requests[i].onload();},fail(i){requests[i].onerror();}};
}
test('every source second and reverse movement maps to the correct frame',()=>{for(let s=0;s<=16;s++){assert.equal(frameIndex(s,manifest),Math.min(383,s*24));}for(let s=16;s>=0;s--)assert.equal(frameIndex(s,manifest),Math.min(383,s*24));assert.equal(frameIndex(-1,manifest),0);assert.equal(frameIndex(NaN,manifest),0);});
test('atlas crop crosses the eight-frame boundary without changing aspect ratio',()=>{assert.deepEqual(tileFor(7,manifest),{sheet:0,x:704,y:1188});assert.deepEqual(tileFor(8,manifest),{sheet:1,x:0,y:0});assert.equal(tileFor(383,manifest).sheet,47);});
test('painting the story requires images only, with no video metadata or autoplay',()=>{const f=fixture();f.player.draw(1);f.load(0);assert.equal(f.presented.at(-1)[0],1);assert.equal(f.canvas.width,704);assert.equal(f.canvas.height,396);assert.deepEqual(f.draws.at(-1).slice(1),[0,0,704,396,0,0,704,396]);});
test('the newest scroll intent wins when older requests finish out of order',()=>{const f=fixture();f.player.draw(0);f.player.draw(8);f.player.draw(15);assert.equal(f.requests.length,2);f.load(0);assert.equal(f.presented.length,0);assert.equal(f.requests.length,3);f.load(1);assert.equal(f.presented.length,0);f.load(2);assert.equal(f.presented.at(-1)[0],15);});
test('reverse scrolling paints the matching earlier frame',()=>{const f=fixture();f.player.draw(8);f.load(0);f.player.draw(7.5);f.load(f.requests.findIndex(x=>x.url.endsWith('23.webp')));assert.equal(f.presented.at(-1)[0],7.5);});
test('a failed sheet preserves the last painted frame and retries only explicitly',()=>{const f=fixture();f.player.draw(0);f.load(0);f.player.draw(10);f.fail(2);assert.equal(f.presented.at(-1)[0],0);assert.equal(f.errors.length,1);const n=f.requests.length;f.player.draw(10);assert.equal(f.requests.length,n);f.player.retry();assert.equal(f.requests.length,n+1);f.load(n);assert.equal(f.presented.at(-1)[0],10);});
test('decoded image references stay within three sheets',()=>{const f=fixture();for(let s=0;s<12;s+=2){f.player.draw(s);let n=f.requests.findLastIndex(x=>x.url.endsWith(String(s*3+1).padStart(2,'0')+'.webp'));if(n>=0)f.load(n);for(const req of [...f.requests])if(req.onload&&req.url&&req.url!==''&&f.player.stats().inflight>0){const index=f.requests.indexOf(req);if(index!==n){req.onload();}}assert.ok(f.player.stats().cached<=3);}assert.ok(f.player.stats().retainedDecodedBytes<=3*1408*1584*4);});
test('disposing prevents late downloads from painting or raising alerts',()=>{const f=fixture();f.player.draw(4);const late=f.requests[0].onload;f.player.dispose();late();assert.equal(f.draws.length,0);assert.equal(f.errors.length,0);});
test('unexpected atlas dimensions are a recoverable error, not a stretched fake frame',()=>{const f=fixture();f.player.draw(2);f.requests[0].naturalWidth=1;f.load(0);assert.equal(f.draws.length,0);assert.equal(f.errors.length,1);});
test('a prefetch failure becomes visible and retryable when scrolling into that sheet',()=>{const f=fixture();f.player.draw(0);f.load(0);f.fail(1);assert.equal(f.errors.length,0);f.player.draw(.5);assert.equal(f.errors.length,1);f.player.draw(.5);assert.equal(f.errors.length,1);});

test('a short final sheet has valid frames without entering its padding',()=>{const m={...manifest,frames:11,duration:11/24};assert.equal(frameIndex(1,m),10);assert.equal(tileFor(10,m).sheet,1);const images=[];class I{naturalWidth=1408;naturalHeight=1584;set src(v){if(v)images.push(this);}};const drawn=[];const p=createFramePlayer({dataset:{},getContext:()=>({drawImage:(...a)=>drawn.push(a)})},m,{Image:I});assert.ok(p);p.draw(1);images[0].onload();assert.equal(drawn.at(-1)[2],396);});
