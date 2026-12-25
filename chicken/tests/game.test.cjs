const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const html=fs.readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8');
const js=html.match(/<script>\s*"use strict";([\s\S]*?)<\/script>/)[1];
function harness(){
 const nodes=new Map(), timers=[];
 const ctx=new Proxy({}, {get(_t,k){if(k==='createLinearGradient'||k==='createRadialGradient')return ()=>({addColorStop(){}});if(k==='measureText')return s=>({width:String(s).length*14});return ()=>{}},set(){return true}});
 function el(id){if(nodes.has(id))return nodes.get(id);
   const cls=new Set(),handlers={};const node={id,style:{},textContent:'',disabled:false,
    classList:{add(...x){x.forEach(y=>cls.add(y))},remove(...x){x.forEach(y=>cls.delete(y))},toggle(x,on){if(on===undefined)on=!cls.has(x);on?cls.add(x):cls.delete(x)},contains(x){return cls.has(x)}},
    getContext:()=>ctx,addEventListener(k,f){handlers[k]=f},click(){return handlers.click?.({stopPropagation(){}})},setAttribute(){},removeAttribute(){},pause(){},load(){},play:()=>Promise.resolve(),closest(){return null},appendChild(){},remove(){},setPointerCapture(){}};nodes.set(id,node);return node;}
 for(const m of html.matchAll(/id="([^"]+)"/g))el(m[1]);
 const fakeWindow={addEventListener(){}};const box=vm.createContext({console:{log(){}},window:fakeWindow,
  document:{documentElement:{},getElementById:el,createElement:el,body:{appendChild(){}}},navigator:{userAgent:'Test',mediaDevices:{getUserMedia:async()=>{throw Error('Unavailable')}}},
  location:{hostname:'localhost'},localStorage:{getItem(){return null},setItem(){}},
  performance:{now:()=>0},Image:class{constructor(){this.complete=true;this.naturalWidth=250;this.naturalHeight=250}},
  requestAnimationFrame(){},setTimeout(f){timers.push(f);return timers.length},clearTimeout(){},setInterval(){return 1},clearInterval(){},
  Math,JSON,Blob,URL,File});
 vm.runInContext(js,box);
 return {box,nodes,el,timers,run:code=>vm.runInContext(code,box)};
}
test('all visible COK copy; every sprite embedded; no Santa or holidays in public menu',()=>{
 const h=harness();assert.match(h.el('soundSay').textContent,/COK COK COK!/);
 assert.match(h.el('tagText').textContent,/hen/);
 assert.ok(h.run('Object.keys(SPRITE_SRC).length')===9);
 assert.equal(h.run('Object.values(SPRITE_SRC).every(x=>x.startsWith("data:image/webp;base64,"))'),true);
 assert.equal(h.run('STR.en.hoho.includes("COK")'),true);
 assert.match(html,/<h1>CHICKEN<br>ESCAPE<\/h1>/);
});
test('preserved six-platform course is winnable with five correctly powered jumps',()=>{
 const h=harness();
 const result=h.run(`(()=>{resetVoice(true);screen="playing";let logs=[];
 for(let hop=0;hop<5;hop++){
  ij.x=floeEdge(ij.floe);ij.y=floeTop(ij.floe)-40;const band=targetBand();ijJump((band.lo+band.hi)/2);
  for(let n=0;n<150&&ij.state==="jump";n++){tGlobal+=16.7;updateVoice(16.7)}
  logs.push({floe:ij.floe,state:ij.state,band});
  if(ij.state==="splash")break;
 }
 return JSON.stringify({logs,gifts:ij.gifts,attempts:ij.attempts})
})()`);
 const r=JSON.parse(result);assert.equal(r.gifts,1,JSON.stringify(r));assert.equal(r.attempts,5);assert.deepEqual(r.logs.map(x=>x.floe),[1,2,3,4,5]);
});
test('failed jump splashes, recovers, and tired escalation preserves total fall count',()=>{
 const h=harness();
 const r=JSON.parse(h.run(`(()=>{resetVoice(true);screen="playing";
 for(let n=0;n<3;n++){ij.x=floeEdge(0);ij.y=floeTop(0)-40;ijJump(.05);
 // Deliberately cause a water landing if low power landed safely on the same log.
 for(let i=0;i<150&&ij.state==="jump";i++){tGlobal+=16.7;updateVoice(16.7)}
 if(ij.state!=="splash")ijSplash();
 for(let i=0;i<500&&ij.state!=="idle";i++){tGlobal+=16.7;updateVoice(16.7)}
 }return JSON.stringify({floe:ij.floe,state:ij.state,falls:ij.falls,total:ij.totalFalls})})()`));
 assert.equal(r.floe,0);assert.equal(r.state,'idle');assert.equal(r.total,3);assert.equal(r.falls,3);
});
test('ending without an egg is truthful and no false celebration',()=>{
 const h=harness();h.run('resetVoice(true);screen="playing"');
 h.el('doneBtn').click();
 assert.equal(h.run('endCard.msg'),'Your video is ready!');
 assert.match(h.run('endCard.scoreText'),/0 eggs · 0 jumps · 0 splashes/);
 assert.equal(h.run('particles.length'),0);
});
test('unavailable camera and microphone enter the touch fallback',async()=>{
 const h=harness();await h.run('startGame()');
 assert.equal(h.run('screen'),'playing');assert.equal(h.run('ij.touch'),true);assert.equal(h.run('recorder'),null);
 assert.match(h.el('banner').textContent,/Mic unavailable/);
 // Render an entire frame to exercise canvas paths and assets.
 h.run('loop(16.7)');
});
test('voice engine remains stationary in silence, walks softly, and jumps on loud peak',()=>{
 const h=harness();
 const r=JSON.parse(h.run(`(()=>{resetVoice(false);screen="playing";ambientLevel=.008;loudPeak=.20;let rms=0;readRMS=()=>rms;
 const a=ij.x;for(let i=0;i<60;i++){tGlobal+=16.7;updateVoice(16.7)}const quiet=ij.x;
 rms=.038;for(let i=0;i<30;i++){tGlobal+=16.7;updateVoice(16.7)}const soft=ij.x;
 rms=.18;for(let i=0;i<8;i++){tGlobal+=16.7;updateVoice(16.7)}rms=0;
 for(let i=0;i<20&&ij.state!=="jump";i++){tGlobal+=16.7;updateVoice(16.7)}
 return JSON.stringify({a,quiet,soft,jumps:ij.attempts,state:ij.state})})()`));
 assert.equal(r.quiet,r.a);assert.ok(r.soft>r.a);assert.equal(r.jumps,1);assert.equal(r.state,'jump');
});
test('mock recorder produces a clip, shows Save when native share unavailable, releases capture',()=>{
 const h=harness();h.run(`
  let stopped=0;class TestRecorder{static isTypeSupported(m){return m.includes("webm")}constructor(stream,opts){this.mimeType=opts?.mimeType||"video/webm";this.state="inactive"}start(){this.state="recording"}stop(){this.state="inactive";this.ondataavailable({data:new Blob(["mock video"],{type:"video/webm"})});this.onstop()}}
  window.MediaRecorder=TestRecorder;globalThis.MediaRecorder=TestRecorder;globalThis.MediaStream=class{};
  cv.captureStream=()=>({getVideoTracks:()=>[{stop(){stopped++}}]});
  resetVoice(true);screen="playing";startRecording();
 `);
 assert.equal(h.run('recorder.state'),'recording');
 h.el('doneBtn').click();h.timers.shift()();
 assert.equal(h.run('screen'),'end');assert.ok(h.run('recBlob.size')>0);
 assert.equal(h.el('shareBtn').classList.contains('hidden'),true);
 assert.equal(h.el('dlBtn').classList.contains('hidden'),false);
 assert.equal(h.run('stopped'),1);assert.equal(h.run('recorder'),null);
 assert.equal(h.el('againBtn').disabled,false);
});
