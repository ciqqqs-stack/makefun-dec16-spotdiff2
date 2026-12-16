// The Clockwork Observatory — three original illustrated scenes.
// Each panel is drawn in a 640x480 logical space. The right panel is the
// same drawing with the active differences applied, so a difference is
// always exactly where its marker says it is.
(function(){
"use strict";
const W=640,H=480;
function grad(c,x0,y0,x1,y1,stops){const g=c.createLinearGradient(x0,y0,x1,y1);stops.forEach(s=>g.addColorStop(s[0],s[1]));return g;}
function circ(c,x,y,r,fill){c.beginPath();c.arc(x,y,r,0,7);c.fillStyle=fill;c.fill();}
function ell(c,x,y,rx,ry,fill,rot){c.beginPath();c.ellipse(x,y,rx,ry,rot||0,0,7);c.fillStyle=fill;c.fill();}
function rr(c,x,y,w,h,r,fill){c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill();}
function poly(c,pts,fill){c.beginPath();c.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)c.lineTo(pts[i][0],pts[i][1]);c.closePath();c.fillStyle=fill;c.fill();}
function line(c,x1,y1,x2,y2,col,w){c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.strokeStyle=col;c.lineWidth=w||3;c.lineCap="round";c.stroke();}
function txt(c,s,x,y,size,col,align,weight){c.fillStyle=col;c.font=(weight||700)+" "+size+"px Georgia,serif";c.textAlign=align||"center";c.textBaseline="middle";c.fillText(s,x,y);}
function star(c,x,y,r,col){c.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rad=i%2?r*.45:r;const px=x+Math.cos(a)*rad,py=y+Math.sin(a)*rad;i?c.lineTo(px,py):c.moveTo(px,py);}c.closePath();c.fillStyle=col;c.fill();}
function glow(c,x,y,r,col){const g=c.createRadialGradient(x,y,2,x,y,r);g.addColorStop(0,col);g.addColorStop(1,"rgba(255,220,120,0)");c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,7);c.fill();}
function pine(c,x,y,s,col,snow){c.fillStyle="#5b3a26";c.fillRect(x-4*s,y-14*s,8*s,16*s);for(let i=0;i<3;i++){const w=(44-i*10)*s,top=y-(58-i*20)*s;poly(c,[[x-w/2,y-(14+i*18)*s],[x+w/2,y-(14+i*18)*s],[x,top]],col);if(snow)poly(c,[[x-w/4,y-(34+i*18)*s],[x+w/4,y-(34+i*18)*s],[x,top]],"rgba(255,255,255,.85)");}}
function cat(c,x,y,s,col){ell(c,x,y,26*s,15*s,col);circ(c,x+22*s,y-13*s,13*s,col);poly(c,[[x+12*s,y-22*s],[x+16*s,y-34*s],[x+22*s,y-23*s]],col);poly(c,[[x+24*s,y-23*s],[x+32*s,y-33*s],[x+34*s,y-20*s]],col);c.beginPath();c.arc(x-28*s,y-4*s,16*s,.4,2.6);c.strokeStyle=col;c.lineWidth=7*s;c.stroke();circ(c,x+26*s,y-14*s,2.2*s,"#1d2433");line(c,x+30*s,y-8*s,x+42*s,y-10*s,"rgba(255,255,255,.7)",1.4*s);line(c,x+30*s,y-6*s,x+42*s,y-4*s,"rgba(255,255,255,.7)",1.4*s);}
function bird(c,x,y,s,col,belly){ell(c,x,y,17*s,12*s,col,-.25);ell(c,x+4*s,y+4*s,10*s,7*s,belly,-.25);circ(c,x+15*s,y-8*s,8*s,col);poly(c,[[x+22*s,y-9*s],[x+33*s,y-6*s],[x+22*s,y-3*s]],"#f2a541");circ(c,x+17*s,y-9*s,1.8*s,"#17202e");poly(c,[[x-14*s,y-2*s],[x-30*s,y-10*s],[x-27*s,y+4*s]],col);line(c,x,y+11*s,x,y+19*s,"#6b4a2c",2*s);line(c,x+7*s,y+11*s,x+7*s,y+19*s,"#6b4a2c",2*s);}
function lampPost(c,x,y,on){line(c,x,y,x,y-92,"#26334d",7);circ(c,x,y-104,17,"#26334d");circ(c,x,y-104,12,on?"#ffe08a":"#8fa3b8");if(on)glow(c,x,y-104,52,"rgba(255,214,110,.55)");rr(c,x-13,y-4,26,8,3,"#26334d");}
function fish(c,x,y,s,col,stripe,flip){c.save();c.translate(x,y);c.scale((flip?-1:1)*s,s);ell(c,0,0,26,13,col);poly(c,[[-22,0],[-40,-14],[-40,14]],col);if(stripe){c.fillStyle=stripe;c.fillRect(-4,-12,7,24);c.fillRect(9,-10,5,20);}circ(c,15,-3,3,"#10202e");ell(c,2,-13,10,5,col,-.4);c.restore();}
function bookRow(c,x,y,n,seed){const cols=["#c94f4f","#2e7f86","#e0a83c","#5b6fb8","#7a9e43","#9b5de5","#d97b4f"];let bx=x;for(let i=0;i<n;i++){const w=13+((i*7+seed)%8),h=34+((i*11+seed)%16);rr(c,bx,y-h,w,h,2,cols[(i+seed)%cols.length]);c.fillStyle="rgba(255,255,255,.35)";c.fillRect(bx+3,y-h+5,w-6,3);bx+=w+3;}}

/* ---------------- Scene 1: Alpine Observatory Terrace ---------------- */
function drawObservatory(c,d){
 c.fillStyle=grad(c,0,0,0,H,[[0,"#1d2b5c"],[.45,"#5a5f9e"],[.72,"#e88ca0"],[1,"#f7c489"]]);c.fillRect(0,0,W,H);
 // stars
 for(let i=0;i<70;i++){const x=(i*83)%640,y=(i*47)%190;circ(c,x,y,i%5?1.3:2.2,"rgba(255,255,255,"+(.35+(i%4)*.15)+")");}
 star(c,96,58,7,"#fff3b0");star(c,452,44,6,"#fff3b0");
 // moon (diff 1: crescent gold vs full pale)
 if(d.has("moon")){circ(c,562,68,30,"#f4f1de");circ(c,552,60,6,"#ddd6bd");circ(c,574,78,4,"#ddd6bd");}
 else{circ(c,562,68,30,"#ffd97a");circ(c,578,58,26,"#39406f");}
 glow(c,562,68,66,"rgba(255,220,140,.35)");
 // distant peaks
 poly(c,[[-20,330],[90,190],[170,285],[250,170],[350,320],[430,205],[540,320],[660,230],[660,480],[-20,480]],"#4a5486");
 poly(c,[[250,170],[282,205],[250,218],[222,202]],"#eef2ff");poly(c,[[90,190],[116,222],[90,232],[66,218]],"#e6ecff");poly(c,[[430,205],[456,234],[430,244],[408,230]],"#e6ecff");
 poly(c,[[-20,390],[130,300],[280,385],[430,305],[660,395],[660,480],[-20,480]],"#33406e");
 // observatory building
 rr(c,205,238,230,150,10,"#8d6e63");rr(c,205,238,230,150,10,"rgba(0,0,0,0)");
 c.fillStyle=grad(c,205,238,435,388,[[0,"rgba(255,214,170,.28)"],[1,"rgba(30,20,50,.25)"]]);c.beginPath();c.roundRect(205,238,230,150,10);c.fill();
 for(let r=0;r<5;r++)for(let i=0;i<7;i++){c.fillStyle="rgba(60,35,30,.18)";c.fillRect(216+i*31+(r%2)*14,252+r*27,22,4);}
 // dome
 c.beginPath();c.arc(320,240,104,Math.PI,0);c.closePath();c.fillStyle=grad(c,216,136,424,240,[[0,"#7fd1c8"],[.6,"#3e7f96"],[1,"#2b5873"]]);c.fill();
 c.strokeStyle="rgba(255,255,255,.35)";c.lineWidth=3;for(let i=-2;i<=2;i++){c.beginPath();c.arc(320,240,104,Math.PI,0);c.stroke();line(c,320+i*38,152+Math.abs(i)*16,320+i*46,240,"rgba(255,255,255,.22)",3);}
 rr(c,206,232,228,16,6,"#26455e");
 // dome slit + telescope (diff 2 lens colour)
 poly(c,[[338,142],[376,150],[352,240],[322,240]],"#16283f");
 c.save();c.translate(402,196);c.rotate(-.62);rr(c,-72,-15,118,30,14,"#c8a24a");rr(c,-72,-15,118,10,5,"rgba(255,255,255,.35)");circ(c,48,0,16,d.has("lens")?"#ff6b9d":"#7fe7ff");circ(c,48,0,9,d.has("lens")?"#ffd1e3":"#e8fbff");rr(c,-86,-10,18,20,5,"#7a5c22");c.restore();
 line(c,388,222,362,272,"#3b2d20",8);line(c,388,222,416,272,"#3b2d20",8);line(c,388,222,388,274,"#3b2d20",7);
 // clock on dome base (diff 3 hands)
 circ(c,252,196,24,"#fff7e0");c.beginPath();c.arc(252,196,24,0,7);c.strokeStyle="#8a6224";c.lineWidth=5;c.stroke();
 for(let i=0;i<12;i++){const a=i*Math.PI/6;line(c,252+Math.sin(a)*18,196-Math.cos(a)*18,252+Math.sin(a)*21,196-Math.cos(a)*21,"#8a6224",2);}
 if(d.has("clock")){line(c,252,196,252,180,"#26334d",4);line(c,252,196,266,204,"#26334d",4);}
 else{line(c,252,196,240,184,"#26334d",4);line(c,252,196,252,214,"#26334d",4);}
 circ(c,252,196,3.5,"#c94f4f");
 // flag (diff 4 colour)
 line(c,150,250,150,118,"#e8e2d0",5);circ(c,150,114,6,"#ffd97a");
 poly(c,[[150,120],[202,132],[150,148]],d.has("flag")?"#3fa7d6":"#e4572e");
 star(c,168,134,7,"#fff7e0");
 // windows: lit window diff 5
 [[238,294],[300,294],[362,294]].forEach((p,i)=>{
   const lit=!(i===1&&d.has("window"));
   rr(c,p[0],p[1],42,48,18,lit?"#ffdf8e":"#2c3e57");c.strokeStyle="#4a3226";c.lineWidth=4;c.beginPath();c.roundRect(p[0],p[1],42,48,18);c.stroke();
   line(c,p[0]+21,p[1],p[0]+21,p[1]+48,"#4a3226",3);if(lit)glow(c,p[0]+21,p[1]+24,40,"rgba(255,214,110,.4)");
 });
 // door + sign (diff 6 sign text)
 rr(c,296,344,48,44,18,"#4a3226");circ(c,334,368,4,"#ffd97a");
 rr(c,238,254,164,26,8,"#26334d");txt(c,d.has("sign")?"STAR LAB":"OBSERVATORY",320,268,16,"#ffe9b0");
 // terrace
 c.fillStyle=grad(c,0,388,0,480,[[0,"#6b5878"],[1,"#3d3358"]]);c.fillRect(0,388,W,92);
 for(let i=0;i<9;i++)line(c,i*80,388,i*80-30,480,"rgba(255,255,255,.12)",3);
 line(c,0,404,W,404,"rgba(255,255,255,.16)",3);
 // railing + festoon bulbs (diff 7 bulb colour run)
 line(c,18,382,622,382,"#d9c9a3",5);
 for(let x=34;x<630;x+=42)line(c,x,382,x,404,"#d9c9a3",4);
 c.beginPath();c.moveTo(20,352);c.quadraticCurveTo(320,392,620,352);c.strokeStyle="rgba(20,20,40,.65)";c.lineWidth=3;c.stroke();
 for(let i=0;i<=14;i++){const t=i/14,x=20+600*t,y=352+40*Math.sin(t*Math.PI)*.9+6;
   const col=d.has("bulbs")&&i%2?"#7fe7ff":(i%3?"#ffd97a":"#ff9db0");
   circ(c,x,y,6,col);glow(c,x,y,18,"rgba(255,214,110,.35)");}
 // lamp (diff 8 on/off)
 lampPost(c,74,430,!d.has("lamp"));
 // table, mug (diff 9), star chart, astronomer
 ell(c,196,428,58,12,"rgba(0,0,0,.25)");rr(c,150,392,92,10,4,"#7a4b2a");line(c,162,402,154,438,"#5b3a26",7);line(c,230,402,238,438,"#5b3a26",7);
 rr(c,176,374,34,20,3,"#fff7e0");star(c,193,384,7,"#e0a83c");line(c,182,390,204,378,"#8aa0c8",2);
 rr(c,218,376,20,17,4,d.has("mug")?"#3fa7d6":"#e4572e");c.beginPath();c.arc(241,384,7,-1.2,1.2);c.strokeStyle=d.has("mug")?"#3fa7d6":"#e4572e";c.lineWidth=4;c.stroke();
 c.beginPath();c.moveTo(224,368);c.quadraticCurveTo(220,358,226,350);c.strokeStyle="rgba(255,255,255,.75)";c.lineWidth=3;c.stroke();
 // astronomer with scarf
 circ(c,128,352,17,"#f2c49b");poly(c,[[108,344],[148,344],[138,322],[118,322]],"#31517d");rr(c,104,340,48,8,4,"#223a5e");
 poly(c,[[112,370],[144,370],[152,424],[104,424]],"#7a4b8f");rr(c,112,364,32,12,6,"#e0a83c");line(c,140,382,172,392,"#7a4b8f",11);circ(c,174,393,6,"#f2c49b");
 // cat (diff 10 present/absent)
 if(!d.has("cat"))cat(c,500,438,.95,"#f0e6da");
 ell(c,500,452,42,8,"rgba(0,0,0,.22)");
 // owl on pine (diff 11) + pines, snowman-ish rocks
 pine(c,566,442,1.15,"#24504a",true);pine(c,36,448,.9,"#2c5f55",true);pine(c,606,430,.8,"#24504a",true);
 if(d.has("owl")){line(c,540,382,592,382,"#5b3a26",6);ell(c,566,362,15,19,"#b08968");ell(c,566,368,9,12,"#e8d5b5");circ(c,560,354,6,"#fff7e0");circ(c,572,354,6,"#fff7e0");circ(c,560,354,2.6,"#17202e");circ(c,572,354,2.6,"#17202e");poly(c,[[562,360],[570,360],[566,366]],"#f2a541");}
 // crates + globe (diff 12 globe colour)
 rr(c,452,404,44,36,4,"#8a6224");line(c,452,404,496,440,"rgba(60,35,10,.5)",4);line(c,496,404,452,440,"rgba(60,35,10,.5)",4);
 circ(c,474,386,19,d.has("globe")?"#e88ca0":"#7fd1c8");ell(c,466,380,9,6,"#7a9e43",-.5);ell(c,482,394,8,5,"#7a9e43",.4);line(c,474,405,474,414,"#5b3a26",5);
 // snow specks on terrace
 for(let i=0;i<26;i++)circ(c,(i*97)%640,412+(i*29)%58,2,"rgba(255,255,255,.5)");
}

/* ---------------- Scene 2: Reef Research Dome ---------------- */
function drawReef(c,d){
 c.fillStyle=grad(c,0,0,0,H,[[0,"#7fe0e8"],[.45,"#2e9db8"],[1,"#14506e"]]);c.fillRect(0,0,W,H);
 // sun rays
 c.save();c.globalAlpha=.16;c.fillStyle="#fffbe0";for(let i=0;i<5;i++)poly(c,[[60+i*130,0],[130+i*130,0],[60+i*130,480],[-30+i*130,480]],"#fffbe0");c.restore();
 // far reef silhouettes
 poly(c,[[-20,480],[-20,350],[90,300],[170,370],[270,315],[390,380],[500,320],[660,380],[660,480]],"rgba(18,80,105,.55)");
 // sandy floor
 c.fillStyle=grad(c,0,402,0,480,[[0,"#f2d492"],[1,"#d9a860"]]);c.beginPath();c.moveTo(0,420);c.quadraticCurveTo(320,392,640,424);c.lineTo(640,480);c.lineTo(0,480);c.fill();
 for(let i=0;i<40;i++)circ(c,(i*71)%640,430+(i*37)%44,2,"rgba(160,110,50,.45)");
 // research dome (glass)
 c.beginPath();c.arc(320,404,168,Math.PI,0);c.closePath();c.fillStyle="rgba(200,245,255,.20)";c.fill();
 c.strokeStyle="rgba(240,255,255,.85)";c.lineWidth=5;c.stroke();
 for(let i=-3;i<=3;i++){c.beginPath();c.ellipse(320,404,Math.abs(i)*48+8,168,0,Math.PI,0);c.strokeStyle="rgba(240,255,255,.4)";c.lineWidth=3;c.stroke();}
 line(c,152,404,488,404,"#e8f6f8",8);
 // inside: console, chair, researcher, bookshelf, plant
 rr(c,238,342,150,58,10,"#31517d");rr(c,252,314,72,44,6,"#9fe8ff");poly(c,[[260,348],[282,328],[300,340],[318,322]],"#14506e");star(c,306,330,6,"#ffd97a");
 for(let i=0;i<5;i++)circ(c,338+i*11,374,4,["#ff6b6b","#ffd97a","#7fe7a0","#7fe7ff","#ff9db0"][i]);
 circ(c,438,318,16,"#8a5a3b");poly(c,[[420,312],[456,312],[448,292],[428,292]],"#e0a83c");
 poly(c,[[424,336],[452,336],[458,388],[418,388]],"#2e7f86");line(c,430,350,402,366,"#2e7f86",10);
 bookRow(c,182,402,6,2);
 // hanging lamp inside dome (diff: lamp)
 line(c,320,238,320,272,"#31517d",4);circ(c,320,284,15,"#31517d");circ(c,320,284,10,d.has("dlamp")?"#7d94a8":"#ffe08a");if(!d.has("dlamp"))glow(c,320,284,48,"rgba(255,224,138,.55)");
 // sign on dome base (diff sign)
 rr(c,252,406,136,28,8,"#123a52");txt(c,d.has("dsign")?"REEF LAB":"AQUA DOME",320,421,17,"#bff3ff");
 // turtle (diff: extra turtle)
 if(d.has("turtle")){ell(c,112,132,42,26,"#4e9e6a",-.15);ell(c,112,128,30,18,"#7ab86a",-.15);circ(c,156,122,13,"#7ab86a");circ(c,160,119,2.5,"#10202e");ell(c,84,156,16,8,"#4e9e6a",.6);ell(c,140,154,16,8,"#4e9e6a",-.6);poly(c,[[96,116],[112,104],[128,116],[112,126]],"#2e7f4f");}
 // fish school + hero fish colour diff
 fish(c,86,84,.8,"#ffb84d","#e4572e");fish(c,150,64,.6,"#7fe7ff",null);fish(c,520,78,.75,"#ff9db0","#c94f7d",true);fish(c,574,118,.55,"#ffe08a",null,true);
 fish(c,478,168,1.05,d.has("herofish")?"#9b5de5":"#ff7b54",d.has("herofish")?"#ffd97a":"#fff3b0",true);
 fish(c,120,214,.65,"#7fe7a0","#2e7f4f");fish(c,548,238,.6,"#7fb8ff",null,true);
 // jellyfish (diff: extra jelly)
 function jelly(x,y,s,col){c.beginPath();c.arc(x,y,24*s,Math.PI,0);c.closePath();c.fillStyle=col;c.fill();for(let i=-2;i<=2;i++){c.beginPath();c.moveTo(x+i*9*s,y);c.quadraticCurveTo(x+i*9*s+8*s,y+22*s,x+i*9*s,y+44*s);c.strokeStyle=col;c.lineWidth=4*s;c.stroke();}circ(c,x-7*s,y-10*s,3*s,"rgba(255,255,255,.8)");}
 jelly(66,300,.9,"rgba(255,157,176,.85)");
 if(d.has("jelly"))jelly(584,320,.8,"rgba(159,232,255,.9)");
 // coral left (diff: coral missing) + right coral
 function coral(x,y,s,col){c.strokeStyle=col;c.lineCap="round";const br=[[0,0,0,-52],[-6,-22,-30,-48],[6,-28,30,-56],[-24,-40,-42,-62],[24,-46,44,-66]];br.forEach(b=>{c.lineWidth=11*s;c.beginPath();c.moveTo(x+b[0]*s,y+b[1]*s);c.lineTo(x+b[2]*s,y+b[3]*s);c.stroke();circ(c,x+b[2]*s,y+b[3]*s,7*s,col);});}
 if(!d.has("coral"))coral(74,452,1,"#ff7b8a");
 coral(574,458,.9,"#ff9e5e");coral(524,466,.6,"#c94f7d");
 // seaweed (diff: tall weed)
 function weed(x,h,col){c.beginPath();c.moveTo(x,466);c.quadraticCurveTo(x-16,466-h*.5,x+4,466-h);c.strokeStyle=col;c.lineWidth=10;c.lineCap="round";c.stroke();c.beginPath();c.moveTo(x+14,466);c.quadraticCurveTo(x+28,466-h*.4,x+16,466-h*.75);c.stroke();}
 weed(150,d.has("weed")?128:76,"#2e9e6a");weed(492,92,"#35b57a");weed(36,84,"#2e9e6a");
 // starfish colour diff, shell diff, crab diff
 star(c,206,448,17,d.has("starfish")?"#9b5de5":"#ff9e5e");circ(c,206,448,4,"#fff3b0");
 if(!d.has("shell")){c.beginPath();c.arc(428,452,20,Math.PI,0);c.closePath();c.fillStyle="#ffd1e3";c.fill();for(let i=-2;i<=2;i++)line(c,428,452,428+i*9,434,"#e88ca0",3);}
 if(d.has("crab")){ell(c,252,458,24,14,"#e4572e");circ(c,244,448,4,"#fff");circ(c,260,448,4,"#fff");circ(c,244,448,2,"#10202e");circ(c,260,448,2,"#10202e");circ(c,222,446,10,"#e4572e");circ(c,282,446,10,"#e4572e");for(let i=0;i<3;i++){line(c,234,464,214,472+i*2,"#c94f2e",4);line(c,270,464,290,472+i*2,"#c94f2e",4);}}
 // diver outside (diff: helmet stripe)
 circ(c,540,150,0,"#000"); // anchor no-op keeps layout honest
 c.save();c.translate(178,150);c.rotate(.25);ell(c,0,18,17,34,"#31517d");circ(c,0,-24,19,"#f2c49b");c.beginPath();c.arc(0,-24,21,Math.PI*.95,Math.PI*2.05);c.strokeStyle=d.has("diver")?"#ff6b9d":"#ffd97a";c.lineWidth=7;c.stroke();rr(c,-26,-8,12,38,6,"#c8a24a");line(c,-14,28,-38,52,"#31517d",11);line(c,14,28,36,46,"#31517d",11);line(c,-8,50,-20,82,"#31517d",12);line(c,10,50,26,80,"#31517d",12);poly(c,[[-30,82],[-8,82],[-16,96]],"#ffd97a");poly(c,[[16,80],[38,80],[30,94]],"#ffd97a");c.restore();
 // bubbles (diff: bubble cluster)
 function bubbles(x,y,n){for(let i=0;i<n;i++){c.beginPath();c.arc(x+(i%3)*16-14,y-i*20,5+(i%3)*2.5,0,7);c.strokeStyle="rgba(255,255,255,.85)";c.lineWidth=2;c.stroke();circ(c,x+(i%3)*16-16,y-i*20-3,1.8,"rgba(255,255,255,.9)");}}
 bubbles(214,120,d.has("bubbles")?7:3);bubbles(500,300,4);
 // treasure chest (diff: chest open glow)
 rr(c,96,424,58,36,6,"#7a4b2a");c.beginPath();c.arc(125,424,29,Math.PI,0);c.closePath();c.fillStyle=d.has("chest")?"#a86a34":"#8a5a34";c.fill();
 if(d.has("chest")){glow(c,125,416,44,"rgba(255,217,122,.7)");for(let i=0;i<6;i++)circ(c,104+i*9,418-(i%2)*6,6,"#ffd97a");}
 rr(c,118,424,14,18,3,"#ffd97a");
 // anchor prop
 line(c,600,392,600,448,"#5a6b7d",7);c.beginPath();c.arc(600,384,10,0,7);c.strokeStyle="#5a6b7d";c.lineWidth=6;c.stroke();c.beginPath();c.arc(600,430,26,.2,Math.PI-.2);c.stroke();line(c,578,420,622,420,"#5a6b7d",6);
}

/* ---------------- Scene 3: Autumn Bookshop Street ---------------- */
function drawBookshop(c,d){
 c.fillStyle=grad(c,0,0,0,H,[[0,"#f7d9a8"],[.55,"#f2a56b"],[1,"#c96f4a"]]);c.fillRect(0,0,W,H);
 circ(c,84,74,34,"#fff0c0");glow(c,84,74,80,"rgba(255,224,138,.6)");
 for(let i=0;i<5;i++)ell(c,150+i*118,58+(i%2)*26,46,15,"rgba(255,244,220,.75)");
 // rooftops behind
 poly(c,[[-10,250],[70,170],[150,250]],"#8a4b4b");poly(c,[[470,250],[560,160],[650,250]],"#7a4460");
 rr(c,20,238,110,120,4,"#b87a5e");rr(c,500,232,120,126,4,"#a86a7a");
 for(let i=0;i<6;i++)rr(c,36+(i%3)*34,258+Math.floor(i/3)*44,20,28,8,i%2?"#ffe08a":"#5a6b8a");
 for(let i=0;i<6;i++)rr(c,518+(i%3)*34,252+Math.floor(i/3)*44,20,28,8,i%2?"#5a6b8a":"#ffe08a");
 // main bookshop
 rr(c,168,150,304,252,8,"#f2e0c0");c.fillStyle=grad(c,168,150,472,402,[[0,"rgba(255,255,255,.25)"],[1,"rgba(120,60,30,.22)"]]);c.beginPath();c.roundRect(168,150,304,252,8);c.fill();
 poly(c,[[152,156],[320,86],[488,156]],"#7a3b3b");poly(c,[[152,156],[320,86],[488,156],[470,156],[320,102],[170,156]],"rgba(255,255,255,.14)");
 // chimney + smoke (diff: smoke hearts vs puffs -> extra puff ring)
 rr(c,404,84,34,52,4,"#9b5a4a");rr(c,398,76,46,12,4,"#7a4438");
 ell(c,424,58,15,11,"rgba(255,255,255,.85)");ell(c,440,38,20,14,"rgba(255,255,255,.7)");
 if(d.has("smoke"))ell(c,464,20,15,10,"rgba(255,255,255,.55)");
 // sign (diff sign text)
 rr(c,196,158,248,42,10,"#31517d");txt(c,d.has("bsign")?"THE BOOK NOOK":"THE CLOCKWORK BOOKS",320,180,19,"#ffe9b0");
 star(c,214,180,8,"#ffd97a");star(c,426,180,8,"#ffd97a");
 // awning stripes (diff awning colour)
 for(let i=0;i<8;i++){const x=184+i*34;poly(c,[[x,222],[x+34,222],[x+28,254],[x+6,254]],i%2?(d.has("awning")?"#2e7f86":"#c94f4f"):"#fff3d6");}
 line(c,184,222,456,222,"#7a3b3b",6);
 // big window with books + cat in window (diff)
 rr(c,196,262,150,104,10,"#bfe3ea");c.strokeStyle="#7a4b2a";c.lineWidth=6;c.beginPath();c.roundRect(196,262,150,104,10);c.stroke();
 line(c,271,262,271,366,"#7a4b2a",5);poly(c,[[206,356],[252,272],[278,272],[232,356]],"rgba(255,255,255,.35)");
 bookRow(c,206,362,5,1);bookRow(c,284,362,4,4);
 if(!d.has("wincat"))cat(c,306,338,.72,"#3d3358");
 // door + wreath (diff wreath)
 rr(c,372,258,72,144,26,"#2e7f86");c.strokeStyle="#1f5a61";c.lineWidth=5;c.beginPath();c.roundRect(372,258,72,144,26);c.stroke();
 rr(c,386,274,44,52,16,"#ffe08a");circ(c,430,344,5,"#ffd97a");
 if(!d.has("wreath")){c.beginPath();c.arc(408,300,17,0,7);c.strokeStyle="#3f7d3a";c.lineWidth=9;c.stroke();for(let i=0;i<7;i++){const a=i/7*6.28;circ(c,408+Math.cos(a)*17,300+Math.sin(a)*17,3.4,"#e4572e");}}
 // poster (diff poster art)
 rr(c,352,214,44,58,4,"#fff7e0");c.strokeStyle="#c9a86a";c.lineWidth=3;c.strokeRect(352,214,44,58);
 if(d.has("poster")){star(c,374,238,15,"#e0a83c");txt(c,"SALE",374,262,11,"#c94f4f");}
 else{circ(c,374,236,13,"#7fd1c8");ell(c,368,232,6,4,"#7a9e43",-.4);txt(c,"MAPS",374,262,11,"#31517d");}
 // street
 c.fillStyle=grad(c,0,402,0,480,[[0,"#8a6a72"],[1,"#5a4458"]]);c.fillRect(0,402,W,78);
 for(let i=0;i<10;i++)line(c,i*70,402,i*70-24,480,"rgba(255,255,255,.13)",3);
 ell(c,320,452,120,13,"rgba(255,214,170,.28)"); // puddle sheen
 // autumn tree left (diff: bird) + falling leaves
 line(c,96,430,104,300,"#5b3a26",16);line(c,102,340,58,282,"#5b3a26",9);line(c,104,322,152,268,"#5b3a26",9);
 [[70,258,46],[118,238,52],[156,272,40],[96,292,42]].forEach((p,i)=>circ(c,p[0],p[1],p[2],["#e07b39","#d95d39","#e0a83c","#c94f4f"][i]));
 for(let i=0;i<22;i++)ell(c,40+(i*53)%180,220+(i*37)%150,6,3.5,["#e0a83c","#e4572e","#d95d39"][i%3],i);
 if(d.has("bird"))bird(c,142,252,.95,"#31517d","#f2e0c0");
 // lamp right (diff lamp)
 lampPost(c,548,438,!d.has("blamp"));
 // bicycle (diff: basket flowers)
 c.strokeStyle="#26334d";c.lineWidth=5;
 [486,556].forEach(x=>{c.beginPath();c.arc(x,430,24,0,7);c.stroke();for(let i=0;i<4;i++){const a=i*Math.PI/4;line(c,x-Math.cos(a)*22,430-Math.sin(a)*22,x+Math.cos(a)*22,430+Math.sin(a)*22,"rgba(38,51,77,.45)",2);}});
 line(c,486,430,520,398,"#c94f4f",6);line(c,520,398,556,430,"#c94f4f",6);line(c,520,398,514,430,"#c94f4f",6);line(c,514,430,486,430,"#c94f4f",5);
 line(c,556,430,548,394,"#26334d",6);line(c,534,392,562,392,"#26334d",6);rr(c,504,390,30,8,4,"#5b3a26");
 rr(c,552,398,34,24,4,"#c9a86a");
 if(!d.has("flowers"))for(let i=0;i<5;i++)circ(c,558+i*6,396-(i%2)*6,6,["#ff6b9d","#ffd97a","#ff7b54"][i%3]);
 // book cart / stack (diff: top book colour), pumpkin (diff), reader character
 rr(c,196,398,86,12,4,"#7a4b2a");line(c,208,410,202,438,"#5b3a26",7);line(c,270,410,276,438,"#5b3a26",7);
 rr(c,206,378,58,14,3,"#31517d");rr(c,212,364,48,14,3,"#7a9e43");rr(c,218,350,38,14,3,d.has("topbook")?"#9b5de5":"#e0a83c");
 if(d.has("pumpkin")){ell(c,330,430,26,20,"#e07b39");ell(c,330,430,12,20,"#d95d39");rr(c,326,404,8,12,3,"#3f7d3a");circ(c,320,428,3,"#5b3a26");circ(c,340,428,3,"#5b3a26");}
 // reader with umbrella? scarf + book
 circ(c,126,356,16,"#6b4226");poly(c,[[108,350],[144,350],[136,328],[116,328]],"#c94f4f");
 poly(c,[[112,374],[142,374],[150,432],[104,432]],"#31517d");rr(c,114,368,28,11,5,"#ffd97a");
 poly(c,[[138,386],[168,378],[168,404],[138,412]],"#fff7e0");line(c,153,382,153,408,"#c9a86a",3);
 // clock tower mini on roof (diff: clock hands via tower clock)
 rr(c,300,58,40,52,6,"#f2e0c0");poly(c,[[294,60],[320,34],[346,60]],"#31517d");
 circ(c,320,82,15,"#fff7e0");c.beginPath();c.arc(320,82,15,0,7);c.strokeStyle="#8a6224";c.lineWidth=4;c.stroke();
 if(d.has("bclock")){line(c,320,82,320,71,"#26334d",3);line(c,320,82,329,87,"#26334d",3);}
 else{line(c,320,82,312,75,"#26334d",3);line(c,320,82,320,93,"#26334d",3);}
 // bunting across street (diff: bunting colour)
 c.beginPath();c.moveTo(150,196);c.quadraticCurveTo(320,232,500,190);c.strokeStyle="rgba(60,35,30,.6)";c.lineWidth=3;c.stroke();
 for(let i=0;i<9;i++){const t=(i+.5)/9,x=150+350*t,y=196+36*Math.sin(t*Math.PI)-4*t;
   poly(c,[[x-11,y],[x+11,y],[x,y+20]],d.has("bunting")&&i%2?"#7fd1c8":["#e4572e","#ffd97a","#2e7f86"][i%3]);}
}

const SCENES=[
 {id:"observatory",name:"Alpine Observatory Terrace",sub:"Dawn over the clockwork dome",draw:drawObservatory,diffs:[
  {id:"moon",x:562,y:68,r:40,label:"the moon changed phase"},
  {id:"lens",x:438,y:168,r:36,label:"the telescope lens changed colour"},
  {id:"clock",x:252,y:196,r:34,label:"the dome clock tells another time"},
  {id:"flag",x:176,y:134,r:36,label:"the flag changed colour"},
  {id:"window",x:321,y:318,r:36,label:"a window went dark"},
  {id:"sign",x:320,y:268,r:42,label:"the sign was repainted"},
  {id:"bulbs",x:320,y:382,r:52,label:"the festoon bulbs changed colour"},
  {id:"lamp",x:74,y:326,r:38,label:"the terrace lamp went out"},
  {id:"mug",x:228,y:384,r:32,label:"the mug changed colour"},
  {id:"cat",x:500,y:432,r:44,label:"the cat slipped away"},
  {id:"owl",x:566,y:362,r:38,label:"an owl arrived on the pine"},
  {id:"globe",x:474,y:386,r:34,label:"the globe changed colour"}]},
 {id:"reef",name:"Reef Research Dome",sub:"Morning shift under the waves",draw:drawReef,diffs:[
  {id:"turtle",x:122,y:132,r:52,label:"a turtle swam in"},
  {id:"herofish",x:478,y:168,r:44,label:"the big fish changed colour"},
  {id:"dlamp",x:320,y:284,r:36,label:"the dome lamp went out"},
  {id:"dsign",x:320,y:421,r:44,label:"the dome sign was repainted"},
  {id:"jelly",x:584,y:336,r:46,label:"a jellyfish drifted in"},
  {id:"coral",x:74,y:414,r:48,label:"the pink coral vanished"},
  {id:"weed",x:156,y:392,r:48,label:"the seaweed grew taller"},
  {id:"starfish",x:206,y:448,r:32,label:"the starfish changed colour"},
  {id:"shell",x:428,y:444,r:36,label:"the shell vanished"},
  {id:"crab",x:252,y:454,r:42,label:"a crab scuttled in"},
  {id:"diver",x:178,y:122,r:42,label:"the diver's helmet stripe changed"},
  {id:"bubbles",x:214,y:82,r:48,label:"more bubbles rose"}]},
 {id:"bookshop",name:"Autumn Bookshop Street",sub:"Leaf-fall on Clockwork Lane",draw:drawBookshop,diffs:[
  {id:"bsign",x:320,y:180,r:52,label:"the shop sign was repainted"},
  {id:"awning",x:320,y:238,r:56,label:"the awning changed colour"},
  {id:"wincat",x:306,y:338,r:42,label:"the window cat slipped away"},
  {id:"wreath",x:408,y:300,r:36,label:"the door wreath vanished"},
  {id:"poster",x:374,y:243,r:40,label:"the poster changed"},
  {id:"bird",x:142,y:252,r:40,label:"a bird landed in the tree"},
  {id:"blamp",x:548,y:334,r:38,label:"the street lamp went out"},
  {id:"flowers",x:569,y:404,r:38,label:"the bicycle flowers vanished"},
  {id:"topbook",x:237,y:357,r:36,label:"the top book changed colour"},
  {id:"pumpkin",x:330,y:428,r:40,label:"a pumpkin appeared"},
  {id:"bclock",x:320,y:82,r:34,label:"the tower clock tells another time"},
  {id:"bunting",x:330,y:212,r:54,label:"the bunting changed colour"}]}
];
window.ClockworkScenes={W:W,H:H,SCENES:SCENES};
})();
