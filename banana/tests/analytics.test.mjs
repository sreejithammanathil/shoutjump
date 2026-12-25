import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const code=readFileSync(new URL('../../analytics-worker/worker.js',import.meta.url),'utf8');
const {default:worker}=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'));
test('Santa events remain accepted and banana events use distinct aggregate buckets',async()=>{
 const rows=[];const env={DB:{prepare(){return{bind(...args){rows.push(args);return{run:async()=>{}}}}}}};
 const post=(event,origin='https://shoutjump.com')=>worker.fetch(new Request('https://shoutjump.com/api/event',{method:'POST',headers:{Origin:origin},body:JSON.stringify({event})}),env);
 assert.equal((await post('win')).status,204);
 assert.equal((await post('banana_round_complete')).status,204);
 assert.equal((await post('banana_unknown')).status,400);
 assert.equal((await post('banana_game_start','https://unapproved.example')).status,403);
 assert.deepEqual(rows.map(x=>x[1]),['win','banana_round_complete']);
 assert.ok(rows.every(x=>x.length===2));
});
