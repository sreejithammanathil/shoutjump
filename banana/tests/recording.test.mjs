import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('mock recorder finalizes, shows save not unsupported share, and releases stream',async()=>{
 const html=readFileSync(new URL('../index.html',import.meta.url),'utf8'), ids=[...html.matchAll(/id="([^"]+)"/g)].map(x=>x[1]);
 const ctx=new Proxy({}, {get(_t,k){if(k==='createLinearGradient'||k==='createRadialGradient')return ()=>({addColorStop(){}});return ()=>{}},set(){return true}});
 let stopped=0,downloadName='',saved=0;const callbacks=[];
 const track={stop(){stopped++}};
 class MockStream{constructor(tracks=[]){this.tracks=tracks}getTracks(){return this.tracks}getVideoTracks(){return this.tracks}getAudioTracks(){return []}}
 class MockRecorder{static isTypeSupported(t){return t.startsWith('video/webm')}constructor(stream,opts){this.stream=stream;this.mimeType=opts?.mimeType||'video/webm';this.state='inactive'}start(){this.state='recording'}stop(){this.state='inactive';this.ondataavailable({data:new Blob(['mock clip'],{type:'video/webm'})});this.onstop()}}
 function el(id){const handlers={};return {id,hidden:false,checked:false,disabled:false,textContent:'',addEventListener(n,fn){handlers[n]=fn},async emit(n){await handlers[n]?.({preventDefault(){},pointerId:1})},getContext(){return ctx},pause(){},play(){return Promise.resolve()},load(){},removeAttribute(){},remove(){},click(){if(id==='a'){saved++;downloadName=this.download}}}}
 const dom=Object.fromEntries(ids.map(id=>[id,el(id)]));
 dom.game.captureStream=()=>new MockStream([track]);
 globalThis.document={getElementById:id=>dom[id],createElement:tag=>el(tag),addEventListener(){},hidden:false,body:{append(){}}};
 Object.defineProperty(globalThis,'navigator',{configurable:true,value:{userAgent:'Test',canShare:()=>false}});
 globalThis.window={addEventListener(){},MediaRecorder:MockRecorder};globalThis.MediaRecorder=MockRecorder;globalThis.MediaStream=MockStream;
 globalThis.requestAnimationFrame=fn=>callbacks.push(fn);
 await import('../game.mjs');
 let now=performance.now();function advance(ms){for(let i=0;i<ms;i+=16){now+=16;callbacks.shift()(now)}}
 await dom.touchPlay.emit('click');assert.equal(dom.rec.hidden,false);
 await dom.done.emit('click');advance(1400);
 assert.equal(dom.result.hidden,false);assert.equal(dom.preview.hidden,false);
 assert.equal(dom.save.hidden,false);assert.equal(dom.share.hidden,true);
 assert.equal(dom.again.disabled,false);assert.equal(stopped,1);
 await dom.save.emit('click');assert.equal(saved,1);assert.match(downloadName,/banana-balance-3-bananas\.webm/);
 await dom.again.emit('click');assert.equal(dom.preview.hidden,true);assert.equal(dom.result.hidden,true);
});
