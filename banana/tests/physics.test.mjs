import test from 'node:test';
import assert from 'node:assert/strict';
import { createRound, stepRound, headRoll, neutralCalibration, tiltFromRoll, ROUND_SECONDS, clamp } from '../physics.mjs';

function simulate(seed, control){
 let r=createRound(seed);
 for(let i=0;i<ROUND_SECONDS*120+100&&r.status==='playing';i++)r=stepRound(r,control(r),1/120);
 return r;
}
test('inactive input eventually topples the tower',()=>{
 for(const seed of [0,1,2,3,4,5,6]){
  const r=simulate(seed,()=>0);
  assert.equal(r.status,'fallen', 'seed '+seed);
  assert.ok(r.elapsed>1,'allow time to react');
 }
});
test('counter-leaning can complete every seeded round and add bananas',()=>{
 for(const seed of [0,1,2,3,4,5,6]){
  const r=simulate(seed,r=>clamp(-2.7*r.angle-.9*r.velocity,-1,1));
  assert.equal(r.status,'complete','seed '+seed);
  assert.equal(r.elapsed,ROUND_SECONDS);
  assert.ok(r.bananas>=20);
 }
});
test('right tilt drives angle right and left tilt drives it left',()=>{
 const r=createRound(0);assert.ok(stepRound(r,1,.1).angle>stepRound(r,-1,.1).angle);
});
test('finished states cannot mutate, and frame spikes are capped',()=>{
 const r=createRound();assert.ok(stepRound(r,0,500).elapsed<=.121);
 const ended={...r,status:'fallen'};assert.equal(stepRound(ended,1,1),ended);
 assert.equal(stepRound(r,0,0),r);
});
test('mirrored head roll corrects normalized landmark aspect ratio',()=>{
 const p=[];p[33]={x:.4,y:.45};p[263]={x:.6,y:.55};
 assert.ok(Math.abs(headRoll(p,640,480)+Math.atan2(48,128))<1e-9);
 assert.equal(headRoll([],640,480),null);
 p[263]={x:.41,y:.55};assert.equal(headRoll(p,640,480),null);
});
test('calibration rejects moving or sparse samples and maps comfortable tilt',()=>{
 assert.equal(neutralCalibration([0,.01]),null);
 assert.equal(neutralCalibration(Array.from({length:20},(_,i)=>i*.04)),null);
 assert.ok(Math.abs(neutralCalibration(Array.from({length:20},(_,i)=>.1+(i%3)*.01))-.11)<.001);
 assert.equal(tiltFromRoll(.11,.1),0);
 assert.ok(tiltFromRoll(.3,.1)>.3);
 assert.equal(tiltFromRoll(-1,0),-1);
});
