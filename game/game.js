// The Clockwork Observatory — game state, input, markers and screens.
// Click either panel to ring a difference; combos, hearts, hints, a
// magnifying lens and full keyboard play are all handled here.
(function(){
"use strict";
const {SCENES,W,H}=window.ClockworkScenes;
const Audio=window.ClockworkAudio;
const $=id=>document.getElementById(id);
const panels=[$("panelA"),$("panelB")];
const ctxs=panels.map(p=>p.getContext("2d"));

const DIFFS={
 cozy:{label:"Cozy",count:7,time:300,hearts:5,hints:5,radius:1.25},
 classic:{label:"Classic",count:10,time:210,hearts:3,hints:3,radius:1},
 sharp:{label:"Sharp Eye",count:12,time:180,hearts:3,hints:1,radius:.8}
};

let state="title";           // title | playing | paused | complete | over | win
let diffKey="classic";
let level=0,campaign=0,levelScore=0,combo=0,bestCombo=0;
let active=[],found=new Set(),hearts=3,hints=3,timeLeft=0,mistakes=0,elapsed=0;
let sparkles=[],popups=[],wrongMarks=[],hintPulse=null;
let aim={panel:0,x:W/2,y:H/2,visible:false};
let lensOn=false,mouse={panel:-1,x:0,y:0,clientX:0,clientY:0};
let lastTick=0,toastTimer=null,seedBase=Date.now()%100000;

function rng(seed){let s=seed>>>0||1;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296;};}
function shuffled(arr,rand){const a=arr.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function fmt(t){t=Math.max(0,Math.ceil(t));return Math.floor(t/60)+":"+String(t%60).padStart(2,"0");}
function scene(){return SCENES[level];}
function activeSet(){return new Set(active.map(d=>d.id));}

function startLevel(lv,keepCampaign){
 level=lv;
 if(!keepCampaign)campaign=0;
 const cfg=DIFFS[diffKey];
 const rand=rng(seedBase+lv*7919+cfg.count*131);
 active=shuffled(scene().diffs,rand).slice(0,cfg.count);
 found=new Set();hearts=cfg.hearts;hints=cfg.hints;timeLeft=cfg.time;
 levelScore=0;combo=0;bestCombo=0;mistakes=0;elapsed=0;
 sparkles=[];popups=[];wrongMarks=[];hintPulse=null;
 state="playing";
 $("overlay").hidden=true;
 $("sceneLabel").textContent="Scene "+(lv+1)+" of 3 · "+scene().name+" — "+scene().sub;
 setMessage("Find "+cfg.count+" differences. Click either picture!");
 updateHud();draw();
}
function setMessage(s){$("message").textContent=s;}
function toast(s){
 const t=$("toast");t.textContent=s;t.hidden=false;
 clearTimeout(toastTimer);toastTimer=setTimeout(()=>{t.hidden=true;},2200);
}
function updateHud(){
 const remaining=active.length-found.size;
 $("remaining").textContent=remaining;
 $("foundCount").textContent=found.size+"/"+active.length;
 $("timer").textContent=fmt(timeLeft);
 $("timer").className="v"+(timeLeft<=30&&state==="playing"?" low":"");
 $("hearts").textContent="♥".repeat(Math.max(0,hearts))+"♡".repeat(Math.max(0,DIFFS[diffKey].hearts-hearts));
 $("score").textContent=(state==="complete"||state==="win")?campaign:campaign+levelScore;
 $("combo").textContent="×"+(1+combo*.25).toFixed(2).replace(/\.?0+$/,"");
 $("hintsLeft").textContent="("+hints+")";
 $("hintBtn").disabled=hints<=0||state!=="playing";
 const prog=$("progress");prog.innerHTML="";
 active.forEach(d=>{const i=document.createElement("i");if(found.has(d.id)){i.className="done";i.textContent="✓";}prog.appendChild(i);});
}

/* ---------------- drawing ---------------- */
function drawPanel(idx){
 const c=ctxs[idx];
 c.clearRect(0,0,W,H);
 scene().draw(c,idx===0?new Set():activeSet());
 // found rings on BOTH panels
 active.forEach(d=>{
  if(!found.has(d.id))return;
  c.beginPath();c.arc(d.x,d.y,d.r*.82,0,7);
  c.strokeStyle="#ffd97a";c.lineWidth=5;c.shadowColor="rgba(255,200,60,.9)";c.shadowBlur=12;c.stroke();
  c.shadowBlur=0;
  c.beginPath();c.arc(d.x,d.y,d.r*.82,0,7);c.strokeStyle="rgba(90,55,0,.65)";c.lineWidth=1.6;c.stroke();
  // check badge
  const bx=d.x+d.r*.58,by=d.y-d.r*.58;
  c.beginPath();c.arc(bx,by,13,0,7);c.fillStyle="#3fae5a";c.fill();
  c.strokeStyle="#fff7e0";c.lineWidth=2.5;c.stroke();
  c.beginPath();c.moveTo(bx-6,by);c.lineTo(bx-1.5,by+5);c.lineTo(bx+7,by-6);
  c.strokeStyle="#fff";c.lineWidth=3.4;c.lineCap="round";c.lineJoin="round";c.stroke();
 });
 // wrong marks (fade)
 const now=performance.now();
 wrongMarks=wrongMarks.filter(m=>now-m.at<650);
 wrongMarks.forEach(m=>{
  if(m.panel!==idx)return;
  const a=1-(now-m.at)/650;
  c.strokeStyle="rgba(255,90,110,"+a+")";c.lineWidth=5;c.lineCap="round";
  c.beginPath();c.moveTo(m.x-14,m.y-14);c.lineTo(m.x+14,m.y+14);
  c.moveTo(m.x+14,m.y-14);c.lineTo(m.x-14,m.y+14);c.stroke();
 });
 // hint pulse on both panels
 if(hintPulse&&now-hintPulse.at<1800){
  const t=(now-hintPulse.at)/1800,r=26+Math.sin(t*Math.PI*4)*10+hintPulse.d.r*.4;
  c.beginPath();c.arc(hintPulse.d.x,hintPulse.d.y,r,0,7);
  c.strokeStyle="rgba(127,231,255,"+(1-t*.6)+")";c.lineWidth=4;c.setLineDash([9,7]);c.stroke();c.setLineDash([]);
 }
 // sparkles
 sparkles=sparkles.filter(s=>now-s.at<900);
 sparkles.forEach(s=>{
  const t=(now-s.at)/900,x=s.x+s.vx*t*70,y=s.y+s.vy*t*70+40*t*t;
  c.save();c.translate(x,y);c.rotate(t*4+s.rot);c.globalAlpha=1-t;
  c.fillStyle=s.col;c.beginPath();
  c.moveTo(0,-7);c.quadraticCurveTo(1.8,-1.8,7,0);c.quadraticCurveTo(1.8,1.8,0,7);
  c.quadraticCurveTo(-1.8,1.8,-7,0);c.quadraticCurveTo(-1.8,-1.8,0,-7);c.fill();c.restore();
 });
 // score popups
 popups=popups.filter(p=>now-p.at<1100);
 popups.forEach(p=>{
  if(p.panel!==idx)return;
  const t=(now-p.at)/1100;
  c.globalAlpha=1-t;c.font="700 26px Georgia,serif";c.textAlign="center";
  c.fillStyle="#fff7e0";c.strokeStyle="rgba(90,55,0,.85)";c.lineWidth=4;
  const y=p.y-34-t*44;c.strokeText(p.text,p.x,y);c.fillText(p.text,p.x,y);c.globalAlpha=1;
 });
 // keyboard aim crosshair
 if(aim.visible&&aim.panel===idx&&state==="playing"){
  c.strokeStyle="#fff7e0";c.lineWidth=2.5;c.shadowColor="rgba(0,0,0,.8)";c.shadowBlur=4;
  c.beginPath();c.arc(aim.x,aim.y,20,0,7);c.stroke();
  c.beginPath();c.moveTo(aim.x-28,aim.y);c.lineTo(aim.x-9,aim.y);c.moveTo(aim.x+9,aim.y);c.lineTo(aim.x+28,aim.y);
  c.moveTo(aim.x,aim.y-28);c.lineTo(aim.x,aim.y-9);c.moveTo(aim.x,aim.y+9);c.lineTo(aim.x,aim.y+28);c.stroke();
  c.shadowBlur=0;
 }
 if(state==="paused"){
  c.fillStyle="rgba(18,14,44,.62)";c.fillRect(0,0,W,H);
  c.fillStyle="#ffe9b0";c.font="700 44px Georgia,serif";c.textAlign="center";
  c.fillText("Paused",W/2,H/2);c.font="italic 19px Georgia,serif";c.fillStyle="#f6ecd8";
  c.fillText("Press P to keep hunting",W/2,H/2+40);
 }
}
function draw(){drawPanel(0);drawPanel(1);drawLens();}
function drawLens(){
 const lens=$("lens");
 if(!lensOn||mouse.panel<0||state!=="playing"){lens.hidden=true;return;}
 const board=$("board").getBoundingClientRect();
 lens.hidden=false;
 lens.style.left=(mouse.clientX-board.left-110)+"px";
 lens.style.top=(mouse.clientY-board.top-110)+"px";
 const c=lens.getContext("2d");
 c.clearRect(0,0,220,220);
 const src=panels[mouse.panel],zoom=2.1,sw=220/zoom;
 c.drawImage(src,mouse.x-sw/2,mouse.y-sw/2,sw,sw,0,0,220,220);
 c.strokeStyle="rgba(255,247,224,.85)";c.lineWidth=2;
 c.beginPath();c.moveTo(110,88);c.lineTo(110,132);c.moveTo(88,110);c.lineTo(132,110);c.stroke();
}

/* ---------------- play ---------------- */
function burst(x,y){
 const cols=["#ffd97a","#fff3b0","#7fe7ff","#ff9db0"];
 for(let i=0;i<22;i++){
  const a=Math.random()*Math.PI*2,v=.35+Math.random()*.9;
  sparkles.push({x:x,y:y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-.55,at:performance.now(),rot:Math.random()*3,col:cols[i%4]});
 }
}
function guess(panel,x,y){
 if(state!=="playing")return;
 Audio.unlock();Audio.startMusic();
 const cfg=DIFFS[diffKey];
 let best=null,bestDist=1e9;
 active.forEach(d=>{
  if(found.has(d.id))return;
  const dist=Math.hypot(d.x-x,d.y-y);
  if(dist<d.r*cfg.radius&&dist<bestDist){best=d;bestDist=dist;}
 });
 if(best){
  found.add(best.id);combo++;bestCombo=Math.max(bestCombo,combo);
  const pts=Math.round(100*(1+(combo-1)*.25));
  levelScore+=pts;
  burst(best.x,best.y);
  popups.push({panel:panel,x:best.x,y:best.y,text:"+"+pts,at:performance.now()});
  Audio.found(combo);
  const left=active.length-found.size;
  setMessage("Found — "+best.label+". "+(left?left+" still hiding.":"That was the last one!"));
  updateHud();draw();
  if(left===0)completeLevel();
 }else{
  // clicking an already-found ring is free
  const already=active.some(d=>found.has(d.id)&&Math.hypot(d.x-x,d.y-y)<d.r*cfg.radius);
  if(already){setMessage("Already ringed — keep hunting.");return;}
  hearts--;mistakes++;combo=0;timeLeft=Math.max(0,timeLeft-5);
  wrongMarks.push({panel:panel,x:x,y:y,at:performance.now()});
  Audio.wrong();
  setMessage("Not there — a heart and 5 seconds gone. "+Math.max(0,hearts)+" hearts left.");
  updateHud();draw();
  if(hearts<=0)gameOver("Out of hearts");
  else if(timeLeft<=0)gameOver("Time ran out");
 }
}
function starsFor(){
 if(mistakes===0&&timeLeft>DIFFS[diffKey].time*.25)return 3;
 if(mistakes<=2)return 2;
 return 1;
}
function completeLevel(){
 state=level>=2?"win":"complete";
 const timeBonus=Math.ceil(timeLeft)*5,heartBonus=hearts*150;
 levelScore+=timeBonus+heartBonus;
 campaign+=levelScore;
 Audio.fanfare();
 const stars=starsFor();
 try{
  const best=+localStorage.getItem("clockwork-best")||0;
  if(campaign>best)localStorage.setItem("clockwork-best",String(campaign));
 }catch(e){}
 updateHud();draw();
 showEnd(stars,timeBonus,heartBonus);
}
function gameOver(why){
 state="over";Audio.lose();updateHud();draw();
 $("overlay").hidden=false;$("titleCard").hidden=true;$("endCard").hidden=false;
 $("endBadge").textContent="☾ ☾ ☾";
 $("endTitle").textContent=why;
 $("endText").textContent="The "+scene().name+" keeps "+(active.length-found.size)+" secrets… this time.";
 $("endStats").innerHTML=statHtml(found.size+"/"+active.length,"found")+statHtml(campaign+levelScore,"score")+statHtml(fmt(elapsed),"time");
 $("nextBtn").textContent="Try this scene again";
}
function statHtml(v,k){return "<div><b>"+v+"</b><span>"+k+"</span></div>";}
function showEnd(stars,timeBonus,heartBonus){
 $("overlay").hidden=false;$("titleCard").hidden=true;$("endCard").hidden=false;
 $("endBadge").textContent="★ ".repeat(stars)+"☆ ".repeat(3-stars);
 if(state==="win"){
  $("endTitle").textContent="Campaign complete!";
  $("endText").textContent="All three places give up their secrets. The clockwork dome turns, satisfied.";
  $("nextBtn").textContent="Play the campaign again";
 }else{
  $("endTitle").textContent=scene().name+" — solved!";
  $("endText").textContent="Every difference ringed. Next: "+SCENES[level+1].name+".";
  $("nextBtn").textContent="Next scene →";
 }
 $("endStats").innerHTML=
  statHtml(levelScore,"scene score")+statHtml("+"+timeBonus,"time bonus")+
  statHtml("+"+heartBonus,"heart bonus")+statHtml(campaign,"campaign")+
  statHtml("×"+bestCombo,"best combo");
}
function useHint(){
 if(state!=="playing"||hints<=0)return;
 const left=active.filter(d=>!found.has(d.id));
 if(!left.length)return;
 hints--;levelScore=Math.max(0,levelScore-50);combo=0;
 hintPulse={d:left[Math.floor(Math.random()*left.length)],at:performance.now()};
 Audio.hint();toast("✦ Something glimmers… (−50)");
 setMessage("Follow the blue dashed ring.");
 updateHud();draw();
}

/* ---------------- input ---------------- */
function panelPos(panel,ev){
 const r=panels[panel].getBoundingClientRect();
 return{x:(ev.clientX-r.left)/r.width*W,y:(ev.clientY-r.top)/r.height*H};
}
panels.forEach((p,idx)=>{
 p.addEventListener("pointerdown",ev=>{
  const pos=panelPos(idx,ev);aim={panel:idx,x:pos.x,y:pos.y,visible:false};
  guess(idx,pos.x,pos.y);
 });
 p.addEventListener("pointermove",ev=>{
  const pos=panelPos(idx,ev);
  mouse={panel:idx,x:pos.x,y:pos.y,clientX:ev.clientX,clientY:ev.clientY};
  if(lensOn)drawLens();
 });
 p.addEventListener("pointerleave",()=>{mouse.panel=-1;drawLens();});
});
document.addEventListener("keydown",ev=>{
 const k=ev.key.toLowerCase();
 if(["arrowup","arrowdown","arrowleft","arrowright","tab"," "].includes(k))ev.preventDefault();
 if(k==="m"){toggleMute();return;}
 if(state==="title"&&(k==="enter"||k===" ")){beginCampaign();return;}
 if(k==="p"&&(state==="playing"||state==="paused")){togglePause();return;}
 if(k==="r"&&(state==="playing"||state==="paused"||state==="over")){startLevel(level,true);return;}
 if(state!=="playing")return;
 const step=ev.shiftKey?6:18;
 if(k==="arrowleft"){aim.x=Math.max(0,aim.x-step);aim.visible=true;}
 else if(k==="arrowright"){aim.x=Math.min(W,aim.x+step);aim.visible=true;}
 else if(k==="arrowup"){aim.y=Math.max(0,aim.y-step);aim.visible=true;}
 else if(k==="arrowdown"){aim.y=Math.min(H,aim.y+step);aim.visible=true;}
 else if(k==="tab"){aim.panel=1-aim.panel;aim.visible=true;setMessage("Aiming at the "+(aim.panel?"right":"left")+" picture.");}
 else if(k==="enter"||k===" "){aim.visible=true;guess(aim.panel,aim.x,aim.y);return;}
 else if(k==="h"){useHint();return;}
 else if(k==="z"){toggleLens();return;}
 else return;
 draw();
});
function togglePause(){
 if(state==="playing"){state="paused";$("pauseBtn").textContent="▶";}
 else if(state==="paused"){state="playing";$("pauseBtn").textContent="❚❚";}
 updateHud();draw();
}
function toggleLens(){
 lensOn=!lensOn;$("zoomBtn").classList.toggle("on",lensOn);
 setMessage(lensOn?"Magnifier on — hover a picture for a 2× view.":"Magnifier off.");
 draw();
}
function toggleMute(){
 const m=Audio.toggleMute();$("muteBtn").textContent=m?"✕":"♪";
 $("muteBtn").classList.toggle("on",m);
}
function beginCampaign(){
 Audio.unlock();Audio.startMusic();Audio.click();
 seedBase=Date.now()%100000;
 startLevel(0,false);
}
$("playBtn").addEventListener("click",beginCampaign);
$("hintBtn").addEventListener("click",useHint);
$("zoomBtn").addEventListener("click",toggleLens);
$("pauseBtn").addEventListener("click",()=>{if(state==="playing"||state==="paused")togglePause();});
$("muteBtn").addEventListener("click",toggleMute);
$("restartBtn").addEventListener("click",()=>{if(state!=="title")startLevel(level,true);});
$("nextBtn").addEventListener("click",()=>{
 Audio.click();
 if(state==="win")beginCampaign();
 else if(state==="over")startLevel(level,true);
 else startLevel(level+1,true);
});
$("againBtn").addEventListener("click",beginCampaign);
document.querySelectorAll("[data-diff]").forEach(b=>{
 b.addEventListener("click",()=>{
  diffKey=b.dataset.diff;
  document.querySelectorAll("[data-diff]").forEach(x=>x.classList.toggle("sel",x===b));
  Audio.click();previewTitle();
 });
});

/* ---------------- timer / animation ---------------- */
function frame(now){
 requestAnimationFrame(frame);
 if(!lastTick)lastTick=now;
 const dt=Math.min(.1,(now-lastTick)/1000);lastTick=now;
 if(state==="playing"){
  const before=Math.ceil(timeLeft);
  timeLeft-=dt;elapsed+=dt;
  if(Math.ceil(timeLeft)!==before){
   if(timeLeft<=10&&timeLeft>0)Audio.tick();
   updateHud();
  }
  if(timeLeft<=0){timeLeft=0;updateHud();gameOver("Time ran out");}
 }
 if(sparkles.length||popups.length||wrongMarks.length||hintPulse)draw();
}

/* ---------------- title preview + screenshot states ---------------- */
function previewTitle(){
 level=0;const cfg=DIFFS[diffKey];
 const rand=rng(4242);
 active=shuffled(scene().diffs,rand).slice(0,cfg.count);
 found=new Set(active.slice(0,3).map(d=>d.id));
 hearts=cfg.hearts;hints=cfg.hints;timeLeft=cfg.time;levelScore=0;combo=0;
 $("sceneLabel").textContent="Spot the difference · three illustrated places";
 setMessage("Pick a difficulty and start the hunt.");
 updateHud();draw();
}
function shotSetup(kind){
 // Deterministic mid-game frames for screenshots/ (see shots.json).
 seedBase=20261216;diffKey="classic";
 document.querySelectorAll("[data-diff]").forEach(x=>x.classList.toggle("sel",x.dataset.diff==="classic"));
 if(kind==="title"){
  state="title";previewTitle();
  $("overlay").hidden=false;$("titleCard").hidden=false;$("endCard").hidden=true;
  return;
 }
 if(kind==="scene2"){
  startLevel(1,false);
  active.slice(0,4).forEach(d=>found.add(d.id));
  levelScore=475;combo=4;bestCombo=4;timeLeft=148;elapsed=62;hearts=3;
  burst(active[3].x,active[3].y);
  setMessage("Found — "+active[3].label+". 6 still hiding.");
 }else if(kind==="win"){
  campaign=2875;startLevel(2,true);
  active.forEach(d=>found.add(d.id));
  mistakes=1;hearts=2;timeLeft=74;elapsed=136;bestCombo=8;combo=8;
  levelScore=1425;campaign=4300;state="win";
  burst(active[0].x,active[0].y);burst(active[5].x,active[5].y);
  showEnd(3,370,300);
 }else{ // cover: scene 1 mid-game, five ringed, five hiding
  startLevel(0,false);
  active.slice(0,5).forEach(d=>found.add(d.id));
  levelScore=625;combo=5;bestCombo=5;timeLeft=134;elapsed=76;hearts=3;
  burst(active[4].x,active[4].y);
  popups.push({panel:0,x:active[4].x,y:active[4].y,text:"+200",at:performance.now()});
  setMessage("Found — "+active[4].label+". 5 still hiding.");
 }
 updateHud();draw();
}

try{
 const best=+localStorage.getItem("clockwork-best")||0;
 if(best)$("bestLine").textContent="Best campaign score so far: "+best;
}catch(e){}
const params=new URLSearchParams(location.search);
const shot=params.get("shot");
if(shot)shotSetup(shot);
else{state="title";previewTitle();}
requestAnimationFrame(frame);
})();
