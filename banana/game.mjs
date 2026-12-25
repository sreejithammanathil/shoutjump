import { createRound, stepRound, headRoll, tiltFromRoll, neutralCalibration, clamp } from './physics.mjs';
import { createRenderer } from './art.mjs';
const $=id=>document.getElementById(id);
const canvas=$('game'), renderer=createRenderer(canvas);
const MODEL_ROOT='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21';
const MODEL_FILE='https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';
const LINK='https://shoutjump.com/banana/';
let phase='menu', mode='head', preferredMode='head', gen=0;
let video=null, camera=null, mic=null, detector=null, modelPromise=null;
let round=createRound(), baseline=0, samples=[], sampleStart=0, calibrationStart=0;
let lastDetection=0, lastVideoTime=-1, detectedAt=0, currentRoll=0, trackingReady=false;
let input=0, touchInput=0, last=0, parts=[], fallStart=0, endingStart=0, endMessage='', resultReason='';
let recorder=null, capture=null, chunks=[], clip=null, clipUrl='', recordError='', recordingToken=0;
let best=0;try{best=Number(localStorage.getItem('banana-balance-best')||0)||0}catch{}
const messages=['Banana avalanche!','I blame the bananas!','That was NOT the plan!','My snack is gone!','I trusted you!'];
let activePointer=null;
let events=new Set();
// Same aggregate-event contract as ShoutJump, with a separate event prefix.
// Preview/local hosts never write into production analytics.
function track(name){
 if(events.has(name))return;events.add(name);
 if(!['shoutjump.com','www.shoutjump.com'].includes(window.location?.hostname))return;
 try{const payload=JSON.stringify({event:'banana_'+name});
  if(!navigator.sendBeacon?.('/api/event',new Blob([payload],{type:'text/plain'})))
    fetch('/api/event',{method:'POST',body:payload,headers:{'Content-Type':'text/plain'},keepalive:true}).catch(()=>{});
 }catch{}
}
const show=(id,on)=>{$(id).hidden=!on};
const stopStream=s=>{s?.getTracks().forEach(t=>t.stop())};
function resetInput(){input=0;touchInput=0;activePointer=null}
function stopCamera(){stopStream(camera);camera=null;if(video){video.pause();video.srcObject=null;video=null}lastVideoTime=-1}
function stopMic(){stopStream(mic);mic=null}
function clearClip(){
 if(clipUrl)URL.revokeObjectURL(clipUrl);
 clipUrl='';clip=null;$('preview').pause();$('preview').removeAttribute('src');$('preview').load();
 show('preview',false);show('share',false);show('save',false);
}
function showMenu(){
 gen++;phase='menu';resetInput();stopCamera();stopMic();clearClip();
 show('menu',true);show('setup',false);show('hud',false);show('tracking',false);show('touchControls',false);show('result',false);show('rec',false);
}
function setup(title,text,progress=false){
 phase='setup';$('setupTitle').textContent=title;$('setupText').textContent=text;
 show('menu',false);show('result',false);show('setup',true);show('hud',false);show('tracking',false);show('touchControls',false);show('calProgress',progress);
}
const stale=t=>t!==gen;
const delay=(promise,ms)=>new Promise((resolve,reject)=>{
 const timer=setTimeout(()=>reject(new Error('Timed out')),ms);
 promise.then(x=>{clearTimeout(timer);resolve(x)},e=>{clearTimeout(timer);reject(e)});
});
async function getCamera(token){
 if(!navigator.mediaDevices?.getUserMedia)throw new Error('Camera unavailable');
 const opts={video:{facingMode:'user',width:{ideal:1280},height:{ideal:720},resizeMode:'none'},audio:false};
 let stream;
 try{stream=await navigator.mediaDevices.getUserMedia(opts)}
 catch(e){if(stale(token)||e.name==='NotAllowedError'||e.name==='SecurityError')throw e;stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user'},audio:false})}
 if(stale(token)){stopStream(stream);return false}
 const v=document.createElement('video');v.playsInline=true;v.muted=true;v.srcObject=stream;
 camera=stream;video=v;
 try{await delay(v.play(),6000)}catch(e){if(!stale(token))stopCamera();throw e}
 if(stale(token))return false;
 const track=stream.getVideoTracks()[0];
 // Keep native camera distance, following ShoutJump's camera approach.
 try{const caps=track?.getCapabilities?.();if(caps?.zoom?.min!==undefined)track.applyConstraints({advanced:[{zoom:caps.zoom.min}]}).catch(()=>{})}catch{}
 track?.addEventListener('ended',()=>{if(camera===stream){stopCamera();trackingReady=false;if(phase==='running'&&mode==='head')showLost('Camera stopped. Use touch or start another round.');}});
 return true;
}
async function getMic(token){
 if(!$('mic').checked || !navigator.mediaDevices?.getUserMedia)return;
 try{const stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true},video:false});
  if(stale(token)){stopStream(stream);return}mic=stream;
 }catch{recordError='Microphone unavailable; the clip will be silent.'}
}
function getDetector(){
 if(detector)return Promise.resolve(detector);
 if(!modelPromise){
  modelPromise=(async()=>{
   const {FaceLandmarker,FilesetResolver}=await import(MODEL_ROOT+'/vision_bundle.mjs');
   const files=await FilesetResolver.forVisionTasks(MODEL_ROOT+'/wasm');
   const d=await FaceLandmarker.createFromOptions(files,{baseOptions:{modelAssetPath:MODEL_FILE,delegate:'CPU'},runningMode:'VIDEO',numFaces:1,minFaceDetectionConfidence:.5,minFacePresenceConfidence:.5,minTrackingConfidence:.5});
   detector=d;return d;
  })().catch(e=>{modelPromise=null;throw e});
 }
 return modelPromise;
}
function calibrate(){
 phase='calibration';samples=[];sampleStart=0;calibrationStart=performance.now();detectedAt=0;lastVideoTime=-1;trackingReady=false;
 $('setupTitle').textContent='Look straight ahead';
 $('setupText').textContent='Hold your head steady for a moment.';
 $('calProgress').value=0;show('calProgress',true);
}
async function start(wanted, keepCamera=false){
 const token=++gen;
 preferredMode=wanted;mode=wanted;events=new Set();resetInput();clearClip();round=createRound(Math.random()*Math.PI*2);parts=[];
 recordError='';trackingReady=false;
 if(!keepCamera)stopCamera();
 stopMic();
 setup(wanted==='head'?'Opening your camera…':'Getting ready…',wanted==='head'?'Allow the front camera to play.':'Touch controls need no camera.');
 if(wanted==='head'){
  try{
   if(!camera && !await getCamera(token))return;
   if(stale(token))return;
   $('setupTitle').textContent='Loading face tracking…';
   $('setupText').textContent='Downloading the on-device model. Use touch if this takes too long.';
   await delay(getDetector(),16000);
   if(stale(token))return;
  }catch{
   if(stale(token))return;
   $('setupTitle').textContent='Head tracking unavailable';
   $('setupText').textContent='You can still play with touch. For camera play, try Safari or Chrome.';
   return;
  }
 }
 if(stale(token))return;
 if($('mic').checked){$('setupText').textContent='Allow the optional microphone for your recording.';await getMic(token)}
 if(stale(token))return;
 if(wanted==='head')calibrate();else begin();
}
function begin(){
 phase='running';samples=[];round=createRound(round.seed);parts=[];resetInput();trackingReady=mode==='touch'||detectedAt>0;
 $('count').textContent=round.bananas;show('setup',false);show('result',false);show('menu',false);show('hud',true);show('tracking',false);show('touchControls',mode==='touch');show('recenter',mode==='head');
 track('game_start');if(mode==='head')track('calibration_done');else track('touch_mode');
 // First capture an actual gameplay frame, not the loading screen.
 draw(performance.now());startRecording();
}
function switchToTouch(){
 if(phase==='setup'||phase==='calibration'){
   // Invalidate any permission or model promise. Retain camera only if
   // already granted so the optional selfie recording still works.
   start('touch',!!camera);return;
 }
 if(phase==='running'){mode='touch';preferredMode='touch';track('touch_mode');resetInput();show('tracking',false);show('recenter',false);show('touchControls',true);trackingReady=true}
}
function showLost(message){
 trackingReady=false;resetInput();$('trackingText').textContent=message;
 show('tracking',true);show('recenter',!!camera&&!!detector);
}
function detect(now){
 if(mode!=='head'||!detector||!video||video.readyState<2||now-lastDetection<80||video.currentTime===lastVideoTime)return;
 lastDetection=now;lastVideoTime=video.currentTime;
 try{
  const result=detector.detectForVideo(video,now);
  const roll=headRoll(result.faceLandmarks?.[0],video.videoWidth,video.videoHeight);
  if(roll===null)return;
  currentRoll=roll;detectedAt=now;
  if(phase==='calibration'){
    if(!sampleStart)sampleStart=now;
    samples.push(roll);
    $('calProgress').value=Math.min(1,(now-sampleStart)/1100);
    if(now-sampleStart>=1100){
     const value=neutralCalibration(samples);
     if(value!==null){baseline=value;trackingReady=true;begin()}
     else{samples=[];sampleStart=0;$('setupText').textContent='Keep your head still and face the camera.'}
    }
  }
 }catch{
  if(phase==='calibration'){$('setupTitle').textContent='Face tracking stopped';$('setupText').textContent='Play with touch instead.';show('calProgress',false);phase='setup'}
  else if(phase==='running')showLost('Face tracking stopped. Try touch mode.');
 }
}
function recMime(hasAudio){
 if(!window.MediaRecorder)return null;
 const candidates=hasAudio?['video/mp4;codecs=avc1,mp4a.40.2','video/mp4','video/webm;codecs=vp8,opus','video/webm']:['video/mp4','video/webm;codecs=vp8','video/webm'];
 return candidates.find(t=>{try{return MediaRecorder.isTypeSupported(t)}catch{return false}})||'';
}
function startRecording(){
 if(!canvas.captureStream||!window.MediaRecorder){recordError='Video recording is not supported in this browser. You can still play.';return}
 try{
   capture=canvas.captureStream(30);const all=[...capture.getVideoTracks(),...(mic?.getAudioTracks()||[])];
   const mime=recMime(!!mic?.getAudioTracks().length);
   if(mime===null)throw new Error('Unsupported');
   const stream=new MediaStream(all), opts={videoBitsPerSecond:2500000};if(mime)opts.mimeType=mime;
   let r;try{r=new MediaRecorder(stream,opts)}catch{r=new MediaRecorder(stream)}
   const token=++recordingToken;chunks=[];recorder=r;
   r.ondataavailable=e=>{if(token===recordingToken&&e.data?.size)chunks.push(e.data)};
   r.onstop=()=>{
     if(token!==recordingToken)return;
     const type=r.mimeType||chunks[0]?.type||'video/webm';
     clip=chunks.length?new Blob(chunks,{type}):null;chunks=[];recorder=null;
     stopStream(capture);capture=null;stopMic();stopCamera();show('rec',false);showRecording();
   };
   r.onerror=()=>{if(token!==recordingToken)return;recordError='Recording failed. Try again in Safari or Chrome.';stopRecording()};
   r.start(500);show('rec',true);
 }catch{stopStream(capture);capture=null;recorder=null;recordError='Recording unavailable in this browser.'}
}
function stopRecording(){
 if(!recorder){stopCamera();stopMic();show('rec',false);showRecording();return}
 try{
  if(recorder.state!=='inactive')recorder.stop();
 }catch{
  // If the encoder fails, don't leave the player stuck on a preparation state.
  recordingToken++;recorder=null;chunks=[];stopStream(capture);capture=null;stopCamera();stopMic();show('rec',false);recordError='Could not finalize the video.';showRecording();
 }
}
function showRecording(){
 $('again').disabled=false;$('home').disabled=false;
 if(phase!=='result')return;
 if(!clip?.size){$('exportStatus').textContent=recordError||'No video was recorded. You can still copy the challenge link.';return}
 if(clipUrl)URL.revokeObjectURL(clipUrl);clipUrl=URL.createObjectURL(clip);track('recording_ready');
 const pv=$('preview');pv.src=clipUrl;show('preview',true);pv.play().catch(()=>{});
 show('save',true);
 let native=false;try{native=!!navigator.share&&!!navigator.canShare?.({files:[clipFile()]})}catch{}
 show('share',native);
 $('exportStatus').textContent=recordError||'Save your funniest moment and post it to Reels, Shorts or TikTok.';
}
function clipFile(){const ext=clip.type.includes('mp4')?'mp4':'webm';return new File([clip],'banana-balance-'+round.bananas+'-bananas.'+ext,{type:clip.type})}
function save(){
 if(!clip||!clipUrl)return;track('download_click');
 const a=document.createElement('a');a.href=clipUrl;a.download=clipFile().name;document.body.append(a);a.click();a.remove();
 $('exportStatus').textContent='Video save requested. Post your clip and challenge a friend!';
}
async function share(){
 if(!clip)return;track('share_intent');
 try{await navigator.share({files:[clipFile()],title:'Banana Balance',text:'Can you beat my '+round.bananas+' bananas? '+LINK});$('exportStatus').textContent='Share sheet closed. Challenge a friend!'}
 catch(e){if(e.name!=='AbortError')$('exportStatus').textContent='Video sharing unavailable. Use Save video instead.'}
}
async function copy(){
 const text='Can you beat my '+round.bananas+' bananas? '+LINK;
 try{await navigator.clipboard.writeText(text);$('exportStatus').textContent='Challenge link copied!'}
 catch{ $('exportStatus').textContent=LINK; }
}
function crash(now){
 phase='falling';fallStart=now;resultReason='fallen';endMessage=messages[Math.floor(Math.random()*messages.length)];
 show('touchControls',false);show('tracking',false);resetInput();
 const sign=Math.sign(round.angle)||1;
 parts=Array.from({length:Math.min(round.bananas,15)},(_,i)=>({x:270+Math.sin(round.angle)*(i%7+1)*36,y:695-(i%7)*23,s:1.0-(i%7)*.035,r:round.angle,vx:(50+Math.random()*180)*sign,vy:-100-Math.random()*170,spin:(Math.random()-.5)*7}));
}
function finish(reason,now=performance.now()){
 if(!['running','falling'].includes(phase))return;
 resultReason=reason;track('round_end');if(reason==='complete')track('round_complete');phase='ending';endingStart=now;resetInput();show('touchControls',false);show('tracking',false);show('hud',false);
 endMessage=reason==='fallen'?endMessage:reason==='complete'?'Amazing balancing!':'Your round is complete.';
 best=Math.max(best,round.bananas);try{localStorage.setItem('banana-balance-best',String(best))}catch{}
}
function result(){
 phase='result';show('result',true);
 $('resultLabel').textContent=resultReason==='complete'?'45 SECONDS SURVIVED':'YOUR SCORE';
 $('resultCount').textContent=round.bananas+' bananas';
 $('resultMessage').textContent=endMessage+' · Best: '+best;
 $('exportStatus').textContent=recorder?'Preparing your video…':recordError;
 $('again').disabled=!!recorder;$('home').disabled=!!recorder;
 stopRecording();
 // A stalled encoder must not prevent replay indefinitely.
 const token=recordingToken;
 if(recorder)setTimeout(()=>{if(recorder&&token===recordingToken){recordingToken++;recorder=null;chunks=[];stopStream(capture);capture=null;stopMic();stopCamera();show('rec',false);recordError='Video preparation timed out. Try another browser.';showRecording()}},7000);
}
function draw(now){renderer.draw({video,phase,angle:phase==='menu'?.08+Math.sin(now/1100)*.04:round.angle,score:round.bananas,elapsed:round.elapsed,tilt:input,parts,message:endMessage,best,mode,tracking:trackingReady,now})}
function frame(now){
 const dt=last?Math.min(.05,(now-last)/1000):0;last=now;
 if(document.hidden){requestAnimationFrame(frame);return}
 if(phase==='calibration'){
   detect(now);
   if(phase==='calibration'&&sampleStart&&now-detectedAt>400){samples=[];sampleStart=0;$('calProgress').value=0}
   if(phase==='calibration'&&now-calibrationStart>14000){$('setupText').textContent='No steady face found. Look at the camera or use touch instead.';calibrationStart=now}
 } else if(phase==='running'){
   if(mode==='head'){
     detect(now);
     if(now-detectedAt>500){if(trackingReady||$('tracking').hidden)showLost('Bring your face back into view. The round is paused.')}
     else{
       if(!trackingReady){trackingReady=true;show('tracking',false)}
       const target=tiltFromRoll(currentRoll,baseline);
       input+=(target-input)*(1-Math.exp(-dt*13));
     }
   }else{trackingReady=true;input+=(touchInput-input)*(1-Math.exp(-dt*15))}
   if(trackingReady){
     round=stepRound(round,input,dt);$('count').textContent=round.bananas;if(round.bananas>3)track('first_stack');
     if(round.status==='fallen')crash(now);
     else if(round.status==='complete')finish('complete',now);
   }
 } else if(phase==='falling'){
   parts.forEach(p=>{p.vy+=640*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=p.spin*dt;if(p.y>912){p.y=912;p.vy*=-.32;p.vx*=.75}});
   if(now-fallStart>1450)finish('fallen',now);
 } else if(phase==='ending'&&now-endingStart>1150)result();
 draw(now);requestAnimationFrame(frame);
}
function bindTouch(id,value){
 const el=$(id);
 el.addEventListener('pointerdown',e=>{if(mode!=='touch'||phase!=='running')return;e.preventDefault();activePointer=e.pointerId;el.setPointerCapture?.(e.pointerId);touchInput=value});
 for(const event of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(event,e=>{if(activePointer===e.pointerId){activePointer=null;touchInput=0}});
 el.addEventListener('keydown',e=>{if((e.key===' '||e.key==='Enter')&&phase==='running'&&mode==='touch'){e.preventDefault();touchInput=value}});
 el.addEventListener('keyup',e=>{if(e.key===' '||e.key==='Enter')touchInput=0});
}
bindTouch('left',-.78);bindTouch('right',.78);
window.addEventListener('keydown',e=>{if(mode==='touch'&&phase==='running'&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();touchInput=e.key==='ArrowLeft'?-.78:.78}});
window.addEventListener('keyup',e=>{if(['ArrowLeft','ArrowRight'].includes(e.key))touchInput=0});
window.addEventListener('blur',resetInput);
document.addEventListener('visibilitychange',()=>{resetInput();if(document.hidden){detectedAt=0;trackingReady=false}});
window.addEventListener('pagehide',()=>{gen++;try{if(recorder?.state!=='inactive')recorder?.stop()}catch{}stopStream(capture);stopCamera();stopMic();if(clipUrl)URL.revokeObjectURL(clipUrl);try{detector?.close()}catch{}});
window.addEventListener('pageshow',e=>{if(e.persisted)showMenu()});
$('play').addEventListener('click',()=>start('head'));
$('touchPlay').addEventListener('click',()=>start('touch'));
$('useTouch').addEventListener('click',switchToTouch);
$('trackingTouch').addEventListener('click',switchToTouch);
$('cancel').addEventListener('click',showMenu);
$('recenter').addEventListener('click',()=>{if(mode==='head'&&detectedAt&&performance.now()-detectedAt<500){baseline=currentRoll;input=0;trackingReady=true;show('tracking',false)}else if(mode==='head'){showLost('Face not found. Look straight at the camera or use touch.');}});
$('done').addEventListener('click',()=>finish(phase==='falling'?'fallen':'done'));
$('again').addEventListener('click',()=>start(preferredMode));
$('home').addEventListener('click',showMenu);
$('save').addEventListener('click',save);$('share').addEventListener('click',share);$('copy').addEventListener('click',copy);
show('inapp',/Instagram|FBAN|FBAV|FB_IAB/i.test(navigator.userAgent));
requestAnimationFrame(frame);
