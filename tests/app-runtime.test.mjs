// Actual starter controller executed with a deterministic DOM/Image shim.
// This exercises state/ownership; it is not a browser or pixel-layout check.
import test from 'node:test';import assert from 'node:assert/strict';import vm from 'node:vm';import {readFileSync} from 'node:fs';
import * as model from '../skills/scrollfolio-studio/assets/starter/core/story-model.mjs';
import {createFramePlayer} from '../skills/scrollfolio-studio/assets/starter/core/frame-player.mjs';
import {installMediaTransport} from '../skills/scrollfolio-studio/assets/starter/core/media-transport.mjs';
async function boot({fps=24,mobile=true}={}){
 const manifest={duration:3.125,fps,frames:Math.round(3.125*fps),width:128,height:72,columns:2,rows:4,prefix:'./sheet-',extension:'webp'};
 const images=[],ids=new Map(),queue=new Map();let seq=0,clock=0,ctx;
 class Element{
  constructor(id=''){this.id=id;this.dataset={};this.children=[];this.listeners=new Map();this.values=new Set();this.classList={add:v=>this.values.add(v),remove:v=>this.values.delete(v),contains:v=>this.values.has(v),toggle:(v,b)=>{if(b===undefined)b=!this.values.has(v);b?this.values.add(v):this.values.delete(v);}};this.style={setProperty(k,v){this[k]=v;}};this.hidden=['poster','notice','cv-link','contact-link','example'].includes(id);this.readyState=0;this.duration=NaN;this.currentTime=0;this.seeking=false;this.src='';this.paused=true;this.seekable={length:1,end:()=>16};this.buffered={length:1,end:()=>16};}
  addEventListener(k,f){this.listeners.set(k,[...(this.listeners.get(k)||[]),f]);}removeEventListener(){}emit(k,e={}){for(const fn of this.listeners.get(k)||[])fn(e);}append(...a){this.children.push(...a);}replaceChildren(...a){this.children=a;}setAttribute(k,v){this[k]=v;}getAttribute(k){return this[k]??null;}getBoundingClientRect(){return{height:parseFloat(this.style.height)||0};}pause(){this.paused=true;}play(){this.paused=false;return Promise.resolve();}load(){}focus(){doc.activeElement=this;}showModal(){this.open=true;}close(){this.open=false;this.emit('close');}getContext(){return{drawImage:()=>{this.draws=(this.draws||0)+1;}};}
 }
 const el=id=>{if(!ids.has(id))ids.set(id,new Element(id));return ids.get(id);};
 class Image{constructor(){this.naturalWidth=256;this.naturalHeight=288;this.complete=false;images.push(this);}set src(v){this.url=v;}get src(){return this.url;}succeed(){this.complete=true;this.onload?.();}}
 const doc=Object.assign(new Element(),{documentElement:Object.assign(new Element(),{clientHeight:900}),hidden:false,getElementById:el,createElement:tag=>new Element(tag),querySelectorAll:s=>s==='video'?['intro','main-video','outro'].map(el):s==='a[href="#home"]'?[el('home-link')]:[]});
 const profile={name:'Example.',projects:[],links:{},media:{main:'assets/main.mp4',frames:mobile?'assets/frames/manifest.json':null}};
 const env=Object.assign(new Element(),{Image,URL,Event,AbortSignal,location:{href:'https://fixture.test/#home',origin:'https://fixture.test',reload(){}},scrollTo:({top})=>{ctx.scrollY=top;}});
 const fetch=async url=>({ok:true,json:async()=>url==='profile.json'?profile:manifest});env.fetch=fetch;
 ctx=vm.createContext({document:doc,window:env,location:env.location,history:{replaceState(){}},scrollY:0,innerWidth:mobile?390:1280,innerHeight:900,fetch,...model,createFramePlayer,installMediaTransport,URL,Event,Number,matchMedia:q=>({matches:q.includes('prefers-reduced-motion')?false:mobile,addEventListener(){}}),setTimeout:()=>++seq,clearTimeout(){},requestAnimationFrame:fn=>{const id=++seq;queue.set(id,fn);return id;},cancelAnimationFrame:id=>queue.delete(id)});
 const source=readFileSync(new URL('../skills/scrollfolio-studio/assets/starter/app.mjs',import.meta.url),'utf8').replace(/^import .+;\r?\n/gm,'');
 await vm.runInContext('(async()=>{'+source+'})()',ctx);
 function tick(){const row=queue.entries().next().value;if(row){queue.delete(row[0]);row[1](clock+=80);}}
 function settle(){for(let i=0;i<35;i++){for(const image of images)if(image.url&&!image.complete)image.succeed();tick();}}
 function scroll(y){ctx.scrollY=y;env.emit('scroll');tick();}
 tick();return{el,ctx,env,images,tick,settle,scroll};
}
test('first mobile frame pending retains a visible fallback',async()=>{const a=await boot();a.scroll(900);assert.equal(a.el('stage').dataset.renderer,'frames');assert.ok(a.el('story-frames').dataset.frame!==undefined||a.el('poster').classList.contains('visible')||!a.el('placeholder').hidden);});
test('a 48fps atlas reaches its actual last frame',async()=>{const a=await boot({fps:48});a.settle();a.scroll(3600);a.settle();assert.equal(a.el('stage').dataset.frame,'149');});
test('Motion off keeps a visible fallback even without a poster',async()=>{const a=await boot();a.settle();a.scroll(900);a.settle();a.el('motion').emit('click');a.tick();assert.equal(a.el('stage').classList.contains('static'),true);assert.equal(a.el('placeholder').hidden,false);});
test('desktop holds its final main frame when optional outro is absent',async()=>{const a=await boot({mobile:false});a.el('main-video').readyState=2;a.el('main-video').duration=16;a.el('main-video').emit('loadedmetadata');a.scroll(3600);a.settle();assert.equal(a.el('main-video').classList.contains('visible'),true);assert.equal(a.el('main-video').paused,true);});
