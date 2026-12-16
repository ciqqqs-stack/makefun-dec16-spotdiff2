// Clockwork Observatory audio: every sound is synthesised with WebAudio.
// A gentle music-box waltz loops under soft chimes, buzzes and a fanfare.
(function(){
"use strict";
let ctx=null,master=null,musicGain=null,muted=false,musicTimer=null,step=0;
function ensure(){
 if(ctx)return true;
 try{
  ctx=new (window.AudioContext||window.webkitAudioContext)();
  master=ctx.createGain();master.gain.value=muted?0:.9;master.connect(ctx.destination);
  musicGain=ctx.createGain();musicGain.gain.value=.32;musicGain.connect(master);
  return true;
 }catch(e){return false;}
}
function tone(freq,at,dur,type,vol,dest){
 if(!ctx)return;
 const o=ctx.createOscillator(),g=ctx.createGain();
 o.type=type||"sine";o.frequency.value=freq;
 g.gain.setValueAtTime(0,at);
 g.gain.linearRampToValueAtTime(vol||.18,at+.015);
 g.gain.exponentialRampToValueAtTime(.0001,at+dur);
 o.connect(g);g.connect(dest||master);o.start(at);o.stop(at+dur+.05);
}
// Original waltz in C major: melody + soft bass, 24 eighth-note steps.
const MEL=[523.25,659.25,783.99,659.25,880,783.99,659.25,587.33,523.25,587.33,659.25,587.33,
           440,523.25,659.25,587.33,523.25,493.88,440,392,440,493.88,523.25,0];
const BASS=[130.81,196,164.81,196,146.83,220,130.81,196];
function musicStep(){
 if(!ctx||muted)return;
 const t=ctx.currentTime+.03;
 const m=MEL[step%MEL.length];
 if(m){tone(m,t,.55,"triangle",.16,musicGain);tone(m*2,t,.3,"sine",.045,musicGain);}
 if(step%3===0)tone(BASS[(step/3)%BASS.length],t,.9,"sine",.14,musicGain);
 step++;
}
const api={
 unlock(){if(ensure()&&ctx.state==="suspended")ctx.resume();},
 startMusic(){if(!ensure())return;api.unlock();if(musicTimer)return;musicStep();musicTimer=setInterval(musicStep,340);},
 stopMusic(){if(musicTimer){clearInterval(musicTimer);musicTimer=null;}},
 toggleMute(){muted=!muted;if(master)master.gain.value=muted?0:.9;return muted;},
 isMuted(){return muted;},
 click(){if(!ensure())return;api.unlock();tone(740,ctx.currentTime,.12,"triangle",.12);tone(1108,ctx.currentTime+.04,.1,"sine",.05);},
 found(combo){if(!ensure())return;api.unlock();const t=ctx.currentTime,base=620+Math.min(combo||0,6)*70;
   tone(base,t,.35,"sine",.2);tone(base*1.25,t+.09,.4,"sine",.18);tone(base*1.5,t+.18,.55,"triangle",.16);},
 wrong(){if(!ensure())return;api.unlock();const t=ctx.currentTime;
   tone(185,t,.28,"sawtooth",.07);tone(147,t+.1,.34,"sawtooth",.07);},
 hint(){if(!ensure())return;api.unlock();const t=ctx.currentTime;
   [1046.5,1318.5,1568].forEach((f,i)=>tone(f,t+i*.1,.5,"sine",.1));},
 tick(){if(!ensure())return;tone(980,ctx.currentTime,.07,"square",.035);},
 fanfare(){if(!ensure())return;api.unlock();const t=ctx.currentTime;
   [523.25,659.25,783.99,1046.5,783.99,1046.5].forEach((f,i)=>{tone(f,t+i*.16,.7,"triangle",.2);tone(f/2,t+i*.16,.7,"sine",.1);});},
 lose(){if(!ensure())return;api.unlock();const t=ctx.currentTime;
   [392,349.23,311.13,261.63].forEach((f,i)=>tone(f,t+i*.22,.6,"triangle",.16));}
};
window.ClockworkAudio=api;
})();
