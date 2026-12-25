import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// Lightweight integration harness: exercises actual DOM wiring and animation
// transitions without pretending to exercise browser media or MediaPipe.
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const ids=[...html.matchAll(/id="([^"]+)"/g)].map(m=>m[1]);
const ctx=new Proxy({}, {get(_t,key){
 if(key==='createLinearGradient'||key==='createRadialGradient') return ()=>({addColorStop(){}});
 return ()=>{};
 },set(){return true}});
function element(id){
 const events=new Map();
 return {id,hidden:false,disabled:false,checked:false,value:0,textContent:'',style:{},
  addEventListener(n,fn){if(!events.has(n))events.set(n,[]);events.get(n).push(fn)},
  emit(n,e={}){const ev={preventDefault(){},pointerId:1,key:'',...e};return Promise.all((events.get(n)||[]).map(fn=>fn(ev)))},
  getContext(){return ctx},pause(){},play(){return Promise.resolve()},load(){},
  removeAttribute(){},setPointerCapture(){},remove(){},click(){}};
}
test('touch game starts, early Done is truthful, replay resets, crash recovers to results',async()=>{
 const dom=Object.fromEntries(ids.map(id=>[id,element(id)]));
 const callbacks=[];const listeners={};const map=new Map();
 globalThis.document={getElementById:id=>dom[id],createElement:()=>element('new'),addEventListener(){},hidden:false,body:{append(){}}};
 Object.defineProperty(globalThis,'navigator',{configurable:true,value:{userAgent:'Test'}});
 globalThis.window={addEventListener(n,fn){listeners[n]=fn}};
 globalThis.localStorage={getItem:k=>map.get(k)||null,setItem:(k,v)=>map.set(k,v)};
 globalThis.requestAnimationFrame=fn=>callbacks.push(fn);
 await import('../game.mjs');
 const start=performance.now();let now=start;
 function advance(ms){for(let i=0;i<ms;i+=16.67){now+=16.67;const fn=callbacks.shift();assert.ok(fn);fn(now)}}
 await dom.touchPlay.emit('click');
 assert.equal(dom.menu.hidden,true);assert.equal(dom.hud.hidden,false);assert.equal(dom.touchControls.hidden,false);
 assert.equal(dom.count.textContent,3);
 await dom.left.emit('pointerdown');advance(200);await dom.left.emit('pointerup');
 await dom.done.emit('click');advance(2200);
 assert.equal(dom.result.hidden,false);assert.equal(dom.resultLabel.textContent,'YOUR SCORE');
 assert.match(dom.resultMessage.textContent,/Your round is complete/);
 assert.match(dom.exportStatus.textContent,/not supported/);
 assert.equal(dom.again.disabled,false);
 await dom.again.emit('click');assert.equal(dom.result.hidden,true);assert.equal(dom.count.textContent,3);
 // No user input eventually falls; animation must not soft-lock.
 advance(25000);
 assert.equal(dom.result.hidden,false);assert.match(dom.resultCount.textContent,/bananas/);
 assert.equal(dom.resultLabel.textContent,'YOUR SCORE');
 await dom.home.emit('click');assert.equal(dom.menu.hidden,false);
 // Camera unavailable: retain a clear fallback route.
 await dom.play.emit('click');assert.equal(dom.setupTitle.textContent,'Head tracking unavailable');
 await dom.useTouch.emit('click');assert.equal(dom.touchControls.hidden,false);
});
