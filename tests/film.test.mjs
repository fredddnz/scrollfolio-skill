import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const {settings,ensureNewOutput}=require('../examples/silent-film/render.cjs');
const {scene}=require('../examples/silent-film/scene.cjs');

test('film rejects invalid durations, pixel sizes and uncontrolled frame counts',()=>{
  for(const args of [ ['--seconds','0'],['--seconds','NaN'],['--width','1079'],['--fps','61'],['--seconds','90','--fps','24'],['--unknown','x'] ])
    assert.throws(()=>settings(['--output','example-output',...args]));
});
test('film refuses an existing output and preserves its contents',()=>{
  const root=fs.mkdtempSync(path.join(os.tmpdir(),'scrollfolio-film-'));
  try{const out=path.join(root,'keep');fs.mkdirSync(out);fs.writeFileSync(path.join(out,'note.txt'),'original');
    assert.throws(()=>ensureNewOutput(out));assert.equal(fs.readFileSync(path.join(out,'note.txt'),'utf8'),'original');}
  finally{fs.rmSync(root,{recursive:true,force:true});}
});
test('public labels are XML escaped rather than interpreted as SVG',()=>{
  const s=scene(0,{name:'<script>&"',role:'Example',location:'Sample'});
  assert(!s.includes('<script>'));assert(s.includes('&lt;script&gt;'));assert(s.includes('&amp;'));
});
test('tutorial movie renders real frames with no audio when local tools are available',t=>{
  if(!process.env.SCROLLFOLIO_TEST_FFMPEG||!process.env.SCROLLFOLIO_SHARP){t.skip('Supply local FFmpeg and Sharp for actual encoding');return;}
  const root=fs.mkdtempSync(path.join(os.tmpdir(),'scrollfolio-film-encode-'));
  try{const out=path.join(root,'new');const run=spawnSync(process.execPath,['examples/silent-film/render.cjs','--output',out,'--seconds','1','--width','432','--height','540'],{encoding:'utf8'});
    assert.equal(run.status,0,run.stderr);const m=JSON.parse(fs.readFileSync(path.join(out,'render.json')));assert.equal(m.frames,24);assert.equal(m.audio,false);assert.equal(m.stages.at(-1).end,1);
    const decode=spawnSync(process.env.SCROLLFOLIO_TEST_FFMPEG,['-hide_banner','-xerror','-i',path.join(out,'film.mp4'),'-f','null','-','-progress','pipe:1'],{encoding:'utf8'});
    assert.equal(decode.status,0,decode.stderr);assert(!/Stream #0:\d[^\n]*Audio:/.test(decode.stderr));assert(/Duration: 00:00:01\.00/.test(decode.stderr));assert(/frame=24/.test(decode.stdout));
    const again=spawnSync(process.execPath,['examples/silent-film/render.cjs','--output',out],{encoding:'utf8'});assert.notEqual(again.status,0);assert.equal(fs.statSync(path.join(out,'film.mp4')).size,m.bytes);
  }finally{fs.rmSync(root,{recursive:true,force:true});}
});
