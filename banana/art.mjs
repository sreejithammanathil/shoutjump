// Original vector-like canvas artwork, adapted from the approved demo.
export function createRenderer(canvas) {
const g = canvas.getContext('2d', {alpha:false});
const W=540,H=960;
const blurCanvas=document.createElement('canvas');blurCanvas.width=135;blurCanvas.height=240;
const blur=blurCanvas.getContext('2d',{alpha:false});
function ell(x,y,rx,ry,color){g.fillStyle=color;g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fill()}
function grad(x,y,r,a,b){let v=g.createRadialGradient(x-r*.2,y-r*.3,r*.12,x,y,r);v.addColorStop(0,a);v.addColorStop(1,b);return v}
function banana(x,y,scale=1,rot=0){
 g.save();g.translate(x,y);g.rotate(rot);g.scale(scale,scale);
 let v=g.createLinearGradient(0,-22,0,24);v.addColorStop(0,'#fff4a0');v.addColorStop(.46,'#ffda4e');v.addColorStop(1,'#e69822');
 g.fillStyle=v;g.beginPath();g.moveTo(-55,-12);g.bezierCurveTo(-37,12,14,20,49,-13);g.quadraticCurveTo(57,-18,57,-7);g.bezierCurveTo(38,41,-32,47,-60,-3);g.quadraticCurveTo(-62,-13,-55,-12);g.fill();
 g.strokeStyle='#fff5a9aa';g.lineWidth=3;g.beginPath();g.moveTo(-48,-2);g.bezierCurveTo(-20,27,23,24,47,0);g.stroke();
 g.strokeStyle='#99632b';g.lineWidth=7;g.lineCap='round';g.beginPath();g.moveTo(-57,-9);g.lineTo(-61,-17);g.moveTo(54,-10);g.lineTo(58,-15);g.stroke();g.restore();
}
function monkey(x,y,lean,scared){
 g.save();g.translate(x,y);g.rotate(lean*.20);
 ell(0,102,118,17,'#042d2470');
 g.strokeStyle='#713c25';g.lineWidth=24;g.lineCap='round';g.beginPath();g.moveTo(54,54);g.bezierCurveTo(106,56,135,3,103,-16);g.stroke();
 ell(-38,78,33,38,grad(-38,78,44,'#ab7141','#633318'));ell(38,78,33,38,grad(38,78,44,'#ab7141','#633318'));
 ell(0,47,70,79,grad(0,20,86,'#ba814b','#69361e'));ell(0,58,45,52,grad(0,48,62,'#f5d398','#c78d57'));
 const armY=scared?-55:8;ell(-77,armY+25,24,51,grad(-77,armY,60,'#a96b3c','#65351e'));ell(77,armY+25,24,51,grad(77,armY,60,'#a96b3c','#65351e'));
 ell(-76,-47,32,37,grad(-76,-47,40,'#b87e4a','#6e381f'));ell(76,-47,32,37,grad(76,-47,40,'#b87e4a','#6e381f'));ell(-76,-47,19,23,'#e8a57b');ell(76,-47,19,23,'#e8a57b');
 ell(0,-51,83,73,grad(-12,-60,97,'#b78752','#6d381c'));ell(0,-44,66,56,grad(0,-57,72,'#ffe1a1','#d6a46a'));
 ell(-25,-59,24,27,'#fff7df');ell(25,-59,24,27,'#fff7df');ell(-25+lean*10,-58,10,15,'#302319');ell(25+lean*10,-58,10,15,'#302319');ell(-28+lean*10,-64,3.5,4,'white');ell(22+lean*10,-64,3.5,4,'white');
 ell(0,-20,38,28,'#f5ca8d');ell(0,-30,11,7,'#633c24');
 if(scared){ell(0,-9,16,20,'#622c21');ell(0,0,11,6,'#e58068')}else{g.strokeStyle='#6d442e';g.lineWidth=4;g.beginPath();g.arc(0,-15,17,.15,Math.PI-.15);g.stroke()}
 ell(-48,-23,13,7,'#d88b6b99');ell(48,-23,13,7,'#d88b6b99');
 g.restore();
}
function rr(x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
function text(s,x,y,size,color='#fff',weight=700,align='center'){
 g.save();g.fillStyle=color;g.font=weight+' '+size+'px system-ui,sans-serif';g.textAlign=align;g.textBaseline='middle';g.shadowColor='#09251dbb';g.shadowBlur=4;g.fillText(s,x,y);g.restore()
}
function background(video){
 const v=g.createLinearGradient(0,0,0,H);v.addColorStop(0,'#174a3e');v.addColorStop(.48,'#719e7d');v.addColorStop(.76,'#d7d493');v.addColorStop(1,'#135149');g.fillStyle=v;g.fillRect(0,0,W,H);
 if(video?.readyState>=2 && video.videoWidth && video.videoHeight){
  const vw=video.videoWidth,vh=video.videoHeight,cs=Math.max(135/vw,240/vh);
  blur.save();blur.translate(135,0);blur.scale(-1,1);
  blur.drawImage(video,(135-vw*cs)/2,(240-vh*cs)/2,vw*cs,vh*cs);blur.restore();
  g.save();g.filter='blur(14px) brightness(.70)';g.drawImage(blurCanvas,-12,-12,W+24,H+24);g.restore();
  // Mirrored, contain-fit full camera image. No zoom or crop.
  const sc=Math.min(W/vw,H*.72/vh),dw=vw*sc,dh=vh*sc,dy=Math.max(0,(H*.72-dh)/2);
  g.save();g.translate(W,0);g.scale(-1,1);g.drawImage(video,(W-dw)/2,dy,dw,dh);g.restore();
 } else {
  g.save();g.globalAlpha=.35;g.fillStyle='#123d2f';
  for(let i=0;i<9;i++){const x=(i*137)%610-35;g.beginPath();g.moveTo(x,0);g.bezierCurveTo(x+30,85,x+95,100,x+32,180);g.bezierCurveTo(x+18,90,x-60,60,x,0);g.fill()}g.restore();
  for(let i=0;i<12;i++){const x=(i*193+22)%540,y=153+(i*137)%470;ell(x,y,2+(i%3),2+(i%3),'#eaf3bb2c')}
 }
 const fade=g.createLinearGradient(0,650,0,960);fade.addColorStop(0,'#0c493e00');fade.addColorStop(.65,'#0c493e80');fade.addColorStop(1,'#06382f');g.fillStyle=fade;g.fillRect(0,650,540,310);
 // Soft, painted jungle floor; game occupies the lower third.
 g.fillStyle='#0c493e';g.beginPath();g.moveTo(0,844);g.quadraticCurveTo(135,818,270,842);g.quadraticCurveTo(423,810,540,836);g.lineTo(540,960);g.lineTo(0,960);g.fill();
 g.fillStyle='#063d35';g.beginPath();g.moveTo(0,893);g.quadraticCurveTo(125,862,270,895);g.quadraticCurveTo(422,854,540,890);g.lineTo(540,960);g.lineTo(0,960);g.fill();
 for(let i=0;i<17;i++){const x=(i*97)%560,y=862+(i*17)%98;ell(x,y,16,3,'#92ca8b20')}
 // Leaf silhouettes are confined to bottom corners.
 for(const side of [-1,1])for(let i=0;i<4;i++){g.save();g.translate(side<0?0:540,912-i*11);g.rotate(side*(.25+i*.15));g.fillStyle=i%2?'#226c4d':'#185c45';g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(-side*47,-58,-side*113,-45);g.quadraticCurveTo(-side*64,4,0,0);g.fill();g.restore()}
}
function tower(angle,score,monkeyX){
 // Fit all visible rows under the selfie; larger stacks become bunches.
 const rows=Math.min(score,7),baseY=695;
 for(let i=0;i<rows;i++){
   const scale=1.0-i*.035;
   const offset=(i%2===0?-1:1)*8;
   const x=monkeyX+Math.sin(angle)*(i+1)*36+offset;
   const y=baseY-i*23-Math.abs(angle)*i*2;
   if(score>7 && i<Math.min(7,score-7))banana(x-12,y+2,scale*.9,angle-.14);
   banana(x,y,scale,angle+(i%2===0?-.10:.10));
   if(score>14 && i<Math.min(7,score-14))banana(x+12,y+4,scale*.84,angle+.16);
 }
}
function balanceMeter(angle,active){
 const x=192,y=526,w=156;
 g.fillStyle='#12382fba';rr(x,y,w,10,5);g.fill();
 g.fillStyle='#a6ebbd';rr(x+w/2-14,y,28,10,5);g.fill();
 g.fillStyle=Math.abs(angle)>.49?'#ff806a':'#fff0a0';rr(x+w/2+Math.max(-71,Math.min(71,angle/.78*71))-5,y-4,10,18,5);g.fill();
 if(!active)text(Math.abs(angle)>.49?'TOO FAR!':'TILT AGAINST THE LEAN',270,y-17,15);
}
function draw({video,phase,angle=0,score=3,elapsed=0,tilt=0,parts=[],message='',best=0,mode='head',tracking=true,now=0}){
 background(video);
 const px=270+tilt*10, idle=phase==='menu'?Math.sin(now/700)*2:0;
 monkey(px,810+idle,angle*.35,phase==='falling'||Math.abs(angle)>.49);
 if(phase==='falling'||phase==='ending'||phase==='result'){
  if(parts.length)parts.forEach(p=>banana(p.x,p.y,p.s,p.r));
  else tower(angle,score,px);
 }else tower(angle,score,px);
 // Domain and score are burned in to every exported frame.
 text('shoutjump.com/banana',270,26,15,'#ffffffdc',650);
 if(phase==='running'||phase==='falling'||phase==='ending'){
   g.fillStyle='#102f29e0';rr(18,48,115,70,13);g.fill();text('BANANAS',75,65,13,'#c9e8d5',800);text(String(score),75,94,29,'#fff5cc',900);
 }
 if(phase==='running'){
   balanceMeter(angle,tracking);
   if(elapsed<4)text(mode==='head'?'TILT YOUR HEAD AGAINST THE LEAN':'HOLD LEFT OR RIGHT TO BALANCE',270,507,17,'#fff',800);
   if(!tracking)text('WAITING FOR YOUR FACE',270,460,18,'#fff4a0',800);
   // Quiet round limit indicator, away from the face.
   g.fillStyle='#ffffff35';rr(205,912,130,5,2.5);g.fill();g.fillStyle='#dbeeb6';rr(205,912,Math.max(1,130*(1-elapsed/45)),5,2.5);g.fill();
 }
 if(phase==='falling'){
   g.fillStyle='#fff4d7';rr(66,484,408,69,18);g.fill();
   g.fillStyle='#fff4d7';g.beginPath();g.moveTo(249,552);g.lineTo(276,572);g.lineTo(291,552);g.fill();
   text(message||'Banana avalanche!',270,519,23,'#362717',850);
 }
 if(phase==='ending'){
   g.fillStyle='#10392ef0';rr(58,132,424,125,22);g.fill();
   text(message,270,165,23,'#fff',800);
   text(score+' bananas',270,212,43,'#ffda67',950);
 }
}
return {draw};
}
