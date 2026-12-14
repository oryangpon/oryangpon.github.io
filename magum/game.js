(function(){
'use strict';
const $=id=>document.getElementById(id);
const TAU=Math.PI*2;
function mkR(s){s=(s>>>0)||1;return function(){s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;return s/4294967296}}
const UN=['','만','억','조','경','해','자','양','구','간','정','재','극'];
function fmt(n){if(!isFinite(n))return '∞';n=Math.floor(n);if(n<10000)return n.toLocaleString();let i=0;while(n>=1e4&&i<UN.length-1){n/=1e4;i++}let s=n>=100?String(Math.floor(n)):n>=10?n.toFixed(1):n.toFixed(2);if(s.indexOf('.')>=0){while(s.slice(-1)==='0')s=s.slice(0,-1);if(s.slice(-1)==='.')s=s.slice(0,-1)}return s+UN[i]}

/* ================= DATA ================= */
const UPG=[
 {k:'atk',n:'공격력',ic:'⚔️',val:L=>10*(1+L)*Math.pow(1.045,L),cost:L=>12*Math.pow(1.12,L),f:v=>fmt(v)},
 {k:'crit',n:'치명타 확률',ic:'🎯',max:90,val:L=>5+L*.5,cost:L=>60*Math.pow(1.26,L),f:v=>v.toFixed(1)+'%'},
 {k:'cdmg',n:'치명타 피해',ic:'💥',val:L=>150+L*12,cost:L=>90*Math.pow(1.2,L),f:v=>Math.round(v)+'%'},
 {k:'spd',n:'공격 속도',ic:'⚡',max:85,val:L=>1.2+L*.05,cost:L=>70*Math.pow(1.24,L),f:v=>v.toFixed(2)+'/초'},
 {k:'gold',n:'골드 획득',ic:'🪙',val:L=>100+L*6,cost:L=>110*Math.pow(1.19,L),f:v=>Math.round(v)+'%'}];
const SLOTS=[{k:'w',n:'마검',ic:'🗡️',st:'공격력',v:[20,60,180,500,1400,4000]},{k:'r',n:'반지',ic:'💍',st:'치명 피해',v:[15,35,80,180,400,900]},{k:'n',n:'목걸이',ic:'📿',st:'골드',v:[15,35,80,180,400,900]},{k:'c',n:'부적',ic:'🧿',st:'공격 속도',v:[4,8,15,25,40,65]}];
const GR=['일반','고급','희귀','영웅','전설','신화'],GCOL=['#b8c0d0','#5ad06a','#4a9aff','#b05aff','#ffc23a','#ff5ab0'];
const ODDS=[50,30,13,5.5,1.3,.2];
const SK=[{k:'storm',n:'검기 폭풍',ic:'🌪️',st:1,cd:12,d:'10연타 (각 150%)'},{k:'thunder',n:'천둥 일섬',ic:'⚡',st:15,cd:25,d:'벼락과 함께 3000% 일격'},{k:'rage',n:'광폭화',ic:'🔥',st:30,cd:40,d:'8초간 공속 2배 + 치명 25%'}];
const ZONES=[
 {n:'초록 숲',kind:'forest',sky:['#5ab8ff','#bfeaff'],mons:[['slime','#7ae86a','숲 슬라임'],['mush','#ff5a5a','독버섯'],['bat','#b08a6a','숲 박쥐'],['slime','#ffd36a','꿀 슬라임']],boss:['slime','#4ad04a','킹 슬라임']},
 {n:'수정 동굴',kind:'cave',sky:['#1a1240','#3a2a6a'],mons:[['bat','#9a6aff','동굴 박쥐'],['skull','#e8e0d0','해골 병사'],['golem','#8a9ab8','수정 골렘'],['eye','#ff6a9a','동굴 눈알']],boss:['golem','#6a8aff','고대 골렘']},
 {n:'용암 지대',kind:'lava',sky:['#3a0a08','#a8301a'],mons:[['spirit','#ff8a2a','불꽃 정령'],['slime','#ff5a2a','용암 슬라임'],['imp','#ff3a3a','화염 임프'],['skull','#ffb08a','불타는 해골']],boss:['imp','#ff2a1a','화염 군주']},
 {n:'얼음 빙하',kind:'ice',sky:['#3a6ab0','#c8e8ff'],mons:[['slime','#8ae8ff','얼음 슬라임'],['spirit','#bfefff','서리 정령'],['bat','#6ab0ff','눈보라 박쥐'],['golem','#cfefff','빙하 골렘']],boss:['golem','#9ae0ff','서리 거인']},
 {n:'심연',kind:'abyss',sky:['#08040f','#2a0a3a'],mons:[['eye','#c07aff','공허의 눈'],['slime','#7a4aca','그림자 슬라임'],['skull','#9a7aff','망령 해골'],['spirit','#ff5ad0','심연 정령']],boss:['eye','#ff3ad0','심연의 눈']}];
const zoneOf=s=>ZONES[Math.floor((s-1)/20)%5];
const hpOf=s=>30*Math.pow(1.175,s-1)*(1+.05*(s-1));
const goldOf=s=>2.2*Math.pow(1.128,s-1);

/* ================= SAVE ================= */
let S;
function fresh(){return {gold:0,gem:300,soul:0,stage:1,kills:0,farm:false,max:1,lv:{atk:0,crit:0,cdmg:0,spd:0,gold:0},inv:{w:[0,0,0,0,0,0],r:[0,0,0,0,0,0],n:[0,0,0,0,0,0],c:[0,0,0,0,0,0]},auto:true,last:Date.now(),gps:0,re:0,cl:{},best:1,enh:0,prot:false,pets:{},peq:[],q:{},ach:{},tot:{kills:0,boss:0,enh:0,gacha:0,pg:0},nick:'',fast:false}}
function load(){let o=null;try{o=JSON.parse(localStorage.getItem('magum1')||'null')}catch(e){}S=fresh();if(o&&typeof o==='object'){for(const k in o)S[k]=o[k];S.lv=Object.assign(fresh().lv,o.lv||{});S.inv=Object.assign(fresh().inv,o.inv||{});S.cl=o.cl||{};S.tot=Object.assign(fresh().tot,o.tot||{});S.pets=o.pets||{};S.peq=o.peq||[];S.q=o.q||{};S.ach=o.ach||{};S.best=Math.max(o.best||1,o.max||1)}}
function save(){S.last=Date.now();try{localStorage.setItem('magum1',JSON.stringify(S))}catch(e){}cloudQ()}
setInterval(save,5000);addEventListener('visibilitychange',()=>{if(document.hidden){HIDE_AT=Date.now();save();cloudSave(true)}else offline()});addEventListener('pagehide',save);

/* ================= STATS ================= */
const best=k=>{const a=S.inv[k];for(let i=5;i>=0;i--)if(a[i]>0)return i;return -1};
const gv=k=>{const b=best(k);return b<0?0:SLOTS.find(s=>s.k===k).v[b]};
const uv=k=>UPG.find(u=>u.k===k).val(S.lv[k]);
const soulM=()=>1+.1*S.soul;
let RAGE=0;
function stats(){const pp=petPass();const atk=uv('atk')*(1+gv('w')/100)*soulM()*enhMult(S.enh)*(1+pp.atk/100);const cc=Math.min(100,uv('crit')+pp.cc+(RAGE>0?25:0))/100;const cd=(uv('cdmg')+gv('r')+pp.cd)/100;const sp=Math.min(14,uv('spd')*(1+(gv('c')+pp.sp)/100)*(RAGE>0?2:1));const gm=(uv('gold')+gv('n')+pp.gold)/100*soulM();const pd=petDps(atk);return {atk:atk,cc:cc,cd:cd,sp:sp,gm:gm,pd:pd,dps:atk*sp*(1+cc*(cd-1))+pd}}

/* ================= AUDIO ================= */
let AC=null;const LAST={};
function ac(){if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(AC&&AC.state==='suspended')AC.resume()}
function tone(f,d,ty,v,w,sl){const a=AC;if(!a)return;const t=a.currentTime+(w||0),o=a.createOscillator(),gn=a.createGain();o.type=ty||'sine';o.frequency.setValueAtTime(f,t);if(sl)o.frequency.exponentialRampToValueAtTime(sl,t+d);gn.gain.setValueAtTime(.0001,t);gn.gain.exponentialRampToValueAtTime(v||.1,t+.01);gn.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(gn).connect(a.destination);o.start(t);o.stop(t+d+.05)}
function noise(d,v,f,q){const a=AC;if(!a)return;const n=Math.floor(a.sampleRate*d),b=a.createBuffer(1,n,a.sampleRate),ch=b.getChannelData(0);for(let i=0;i<n;i++)ch[i]=(Math.random()*2-1)*Math.pow(1-i/n,1.6);const s=a.createBufferSource();s.buffer=b;const fl=a.createBiquadFilter();fl.type='bandpass';fl.frequency.value=f||2000;fl.Q.value=q||.7;const gn=a.createGain();gn.gain.value=v||.2;s.connect(fl).connect(gn).connect(a.destination);s.start()}
function sfx(k){if(!AC)return;const now=performance.now(),gap={hit:60,coin:50,crit:80}[k]||0;if(gap&&LAST[k]&&now-LAST[k]<gap)return;LAST[k]=now;
 switch(k){case'hit':noise(.07,.12,3500,2);tone(300+Math.random()*80,.06,'square',.025,0,120);break;
 case'crit':noise(.15,.25,2500,1.2);tone(900,.12,'sawtooth',.05,0,200);break;
 case'kill':tone(660,.08,'square',.04);tone(990,.1,'square',.035,.05);break;
 case'coin':tone(1500+Math.random()*400,.06,'sine',.03);break;
 case'buy':tone(880,.06,'triangle',.05);tone(1320,.08,'triangle',.04,.04);break;
 case'boss':tone(80,1,'sawtooth',.09,0,50);noise(.8,.2,300,.5);break;
 case'clear':[0,4,7,12].forEach((s,i)=>tone(523*Math.pow(2,s/12),.3,'triangle',.07,i*.07));break;
 case'fail':[0,-4,-7].forEach((s,i)=>tone(330*Math.pow(2,s/12),.35,'sine',.07,i*.15));break;
 case'storm':noise(1.2,.18,1800,.6);tone(300,1.2,'sawtooth',.03,0,900);break;
 case'thunder':noise(1,.5,500,.4);noise(.2,.4,5000,1);tone(60,.8,'sine',.3,0,30);break;
 case'rage':tone(110,.6,'sawtooth',.08,0,220);noise(.5,.2,800,.6);break;
 case'flip':noise(.06,.15,4000,2);break;
 case'rare':[0,4,7,12,16].forEach((s,i)=>tone(523*Math.pow(2,s/12),.5,'triangle',.07,i*.06));break;
 case'myth':[0,4,7,12,16,19,24].forEach((s,i)=>tone(523*Math.pow(2,s/12),.9,'triangle',.07,i*.07));tone(90,1,'sine',.25,0,40);break}}
function vib(p){try{navigator.vibrate&&navigator.vibrate(p)}catch(e){}}

/* ================= GLOW ================= */
const GS={};
const PX0=document.createElement('canvas').getContext('2d');
function glow(c){if(GS[c])return GS[c];const key=c;if(c.charAt(0)!=='#'||c.length!==7){PX0.fillStyle=c;c=PX0.fillStyle;if(GS[c])return GS[key]=GS[c]}const s=document.createElement('canvas');s.width=s.height=64;const x=s.getContext('2d'),gr=x.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,c);gr.addColorStop(.35,c+'88');gr.addColorStop(1,c+'00');x.fillStyle=gr;x.fillRect(0,0,64,64);return GS[key]=GS[c]=s}
function gl(c,col,x,y,r,a){c.globalAlpha=a==null?1:a;c.drawImage(glow(col),x-r,y-r,r*2,r*2);c.globalAlpha=1}
function hsl(h,s,l){h=Math.round(h/10)*10%360;return 'hsl('+h+','+s+'%,'+l+'%)'}

/* ================= SWORD ================= */
const TIER=[{gw:'#ff3a3a',gem:'#ff5a3a',bd:'#2a0c14'},{gw:'#7aff3a',gem:'#9aff5a',bd:'#0e2010'},{gw:'#3ab8ff',gem:'#5ad0ff',bd:'#0c1428'},{gw:'#c04aff',gem:'#d07aff',bd:'#1c0c2a'},{gw:'#ffb02a',gem:'#ffd36a',bd:'#2a1608'},{gw:'#ff5ab0',gem:'#ffffff',bd:'#1a0820'}];
const SWI=[0,1,2,3,4,5].map(i=>{const im=new Image();im.src='img/sw'+i+'.webp';return im});
function drawSword(c,x,y,L,tier,t,ang,rage,enh){tier=Math.max(0,tier);const im=SWI[tier];if(!im.complete||!im.naturalWidth)return drawSwordP(c,x,y,L,tier,t,ang,rage,enh);enh=enh||0;const T=TIER[tier];let gw=T.gw;if(tier===5)gw=hsl((t*90)%360,100,62);if(rage)gw='#ff2a1a';
 const beat=Math.pow(Math.max(0,Math.sin(t*5.2)),12)+Math.pow(Math.max(0,Math.sin(t*5.2-.7)),16)*.6;const ca=Math.cos(ang),sa=Math.sin(ang);const w=L*1.4,h=w*im.naturalHeight/im.naturalWidth,x0=-w*.31,tip=x0+w,b0=x0+w*.32;
 c.save();c.translate(x,y);
 gl(c,'#000000',ca*L*.2,sa*L*.2,L*.6,.5);
 for(let i=0;i<8;i++){const up=((t*.45+i*.29)%1),k=(i+.5)/8,d=b0+(tip-b0)*k;gl(c,'#0a0006',ca*d+Math.sin(t*1.3+i)*L*.04,sa*d-up*L*.3,L*(.09+up*.1),.55*(1-up))}
 gl(c,gw,ca*L*.2,sa*L*.2,L*(.5+tier*.05),.2+tier*.04+beat*.2);
 if(rage)gl(c,'#ff2a00',ca*L*.2,sa*L*.2,L*.85,.45+Math.sin(t*20)*.15);
 if(enh>=10){c.globalCompositeOperation='lighter';for(let i=0;i<7;i++){const d=b0+(tip-b0)*Math.random();gl(c,enh>=30?hsl((t*120+i*50)%360,100,60):enh>=20?'#ffd36a':'#ff4a1a',ca*d+(Math.random()-.5)*L*.08,sa*d-Math.random()*L*.14,L*(.07+Math.random()*.08),.6)}c.globalCompositeOperation='source-over';if(enh>=30){c.strokeStyle=hsl((t*90)%360,100,70);c.lineWidth=2;c.globalAlpha=.8;c.beginPath();c.ellipse(ca*L*.2,sa*L*.2,L*.72,L*.18,ang+Math.sin(t)*.2,0,TAU);c.stroke();c.globalAlpha=1}}
 if(tier>=3){for(let i=0;i<tier+1;i++){const a=t*(1.5+i*.2)+i*TAU/(tier+1),r=L*.42;gl(c,tier===5?hsl((t*90+i*60)%360,100,65):T.gw,ca*L*.2+Math.cos(a)*r,sa*L*.2+Math.sin(a)*r*.45,L*.05,.9)}}
 c.rotate(ang);
 c.drawImage(im,x0,-h*.47,w,h);
 c.globalCompositeOperation='lighter';
 if(tier===5){c.globalAlpha=.35;for(let i=0;i<5;i++){const d=b0+(tip-b0)*(i/4);gl(c,hsl((t*90+i*40)%360,100,60),d,0,L*.12,1)}c.globalAlpha=1}
 if(rage){c.globalAlpha=.4;c.drawImage(im,x0,-h*.47,w,h);c.globalAlpha=1}
 const gx=x0+w*.31;gl(c,gw,gx,0,L*(.07+beat*.07),.5+beat*.5);gl(c,gw,x0+w*.02,0,L*(.05+beat*.05),.5+beat*.5);
 const pp=((t*.9)%1.4);if(pp<1){const px=b0+(tip-b0)*pp*.95;gl(c,gw,px,0,L*.09,.55)}
 if(((t*1.7)%1)<.12||tier>=4&&((t*2.3+.5)%1)<.1){c.strokeStyle=gw;c.lineWidth=Math.max(1,L*.008);c.beginPath();let px=b0+Math.random()*(tip-b0)*.4,py=-h*.1;c.moveTo(px,py);for(let j=0;j<6;j++){px+=L*(.04+Math.random()*.05);py=(Math.random()-.5)*h*.5;c.lineTo(px,py)}c.stroke();c.strokeStyle='#fff';c.lineWidth=Math.max(.6,L*.003);c.stroke()}
 c.globalCompositeOperation='source-over';c.restore();
 c.save();c.translate(x,y);c.globalCompositeOperation='lighter';for(let i=0;i<10+tier*3;i++){const u=((t*.55+i*.137)%1),k=((i*.618)%1)*.95,d=b0+(tip-b0)*k;const ex=ca*d+Math.sin(t*2+i*3)*L*.03,ey=sa*d-u*L*.32;c.globalAlpha=(1-u)*.9;c.fillStyle=i%3?gw:'#fff3c0';c.fillRect(ex-1.2,ey-1.2,2.4,2.4)}c.globalAlpha=1;c.globalCompositeOperation='source-over';c.restore()}
function drawSwordP(c,x,y,L,tier,t,ang,rage,enh){enh=enh||0;tier=Math.max(0,tier);const T=TIER[tier];let gw=T.gw;if(tier===5)gw=hsl((t*90)%360,100,62);if(rage)gw='#ff2a1a';
 const beat=Math.pow(Math.max(0,Math.sin(t*5.2)),12)+Math.pow(Math.max(0,Math.sin(t*5.2-.7)),16)*.6;
 const bw=L*(.072+tier*.005),g0=-L*.12,b0=g0+L*.05,tip=L*.72,ca=Math.cos(ang),sa=Math.sin(ang);
 c.save();c.translate(x,y);
 /* shadow aura + smoke */
 gl(c,'#000000',ca*L*.25,sa*L*.25,L*.62,.55);
 for(let i=0;i<8;i++){const up=((t*.45+i*.29)%1),k=(i+.5)/8,px=ca*L*(-.1+k*.75),py=sa*L*(-.1+k*.75);gl(c,'#0a0006',px+Math.sin(t*1.3+i)*L*.04,py-up*L*.3,L*(.09+up*.1),.6*(1-up))}
 gl(c,gw,ca*L*.25,sa*L*.25,L*(.55+tier*.05),.22+tier*.04+beat*.2);
 if(rage)gl(c,'#ff2a00',0,0,L*.85,.45+Math.sin(t*20)*.15);
 if(enh>=10){c.globalCompositeOperation='lighter';for(let i=0;i<6;i++){const d=(Math.random()-.2)*L*.6;gl(c,enh>=30?hsl((t*120+i*50)%360,100,60):enh>=20?'#ffd36a':'#ff4a1a',ca*d+(Math.random()-.5)*L*.1,sa*d-Math.random()*L*.14,L*(.07+Math.random()*.08),.65)}c.globalCompositeOperation='source-over';if(enh>=30){c.strokeStyle=hsl((t*90)%360,100,70);c.lineWidth=2;c.globalAlpha=.8;c.beginPath();c.ellipse(ca*L*.2,sa*L*.2,L*.7,L*.18,ang+Math.sin(t)*.2,0,TAU);c.stroke();c.globalAlpha=1}}
 c.rotate(ang);
 /* ---- dark flames behind blade ---- */
 const NF=9+tier*2;c.globalCompositeOperation='lighter';
 for(let i=0;i<NF;i++){const u=((t*1.1+i*.618)%1),k=((i*.381)%1),fx=b0+(tip-b0)*k*.92,wk=bw*(1-.4*k),side=i%2?-1:1,h=bw*(2.2+tier*.35)*(1-u)*(.6+.4*Math.sin(i*7.3)),sw=Math.sin(t*6+i)*bw*.6;
  const g2=c.createLinearGradient(fx,side*wk,fx,side*(wk+h));g2.addColorStop(0,gw);g2.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g2;c.globalAlpha=.85*(1-u*.6);c.beginPath();c.moveTo(fx-bw*1.1,side*wk*.6);c.quadraticCurveTo(fx-bw*.8+sw*.5,side*(wk+h*.55),fx+sw,side*(wk+h));c.quadraticCurveTo(fx+bw*.9+sw*.5,side*(wk+h*.5),fx+bw*1.1,side*wk*.6);c.closePath();c.fill()}
 c.globalAlpha=1;c.globalCompositeOperation='source-over';
 for(let i=0;i<NF;i+=2){const u=((t*1.1+i*.618)%1),k=((i*.381)%1),fx=b0+(tip-b0)*k*.92,wk=bw*(1-.4*k),side=i%2?-1:1,h=bw*(1.4+tier*.2)*(1-u),sw=Math.sin(t*6+i)*bw*.5;c.fillStyle='rgba(6,0,4,'+(.7*(1-u))+')';c.beginPath();c.moveTo(fx-bw*.4,side*wk*.6);c.quadraticCurveTo(fx-bw*.2+sw*.4,side*(wk+h*.5),fx+sw*.8,side*(wk+h));c.quadraticCurveTo(fx+bw*.3+sw*.4,side*(wk+h*.4),fx+bw*.4,side*wk*.6);c.closePath();c.fill()}
 /* ---- flamberge obsidian blade ---- */
 const N=36,wv=k=>Math.sin(k*Math.PI*7)*bw*.08*(1-k*.5),wd=k=>bw*(1-.45*Math.pow(k,1.5)),tb=tip-L*.1;
 c.beginPath();for(let i=0;i<=N;i++){const k=i/N,xx=b0+(tb-b0)*k;c.lineTo(xx,-(wd(k)+wv(k)))}c.quadraticCurveTo(tip-L*.03,-bw*.35,tip,0);c.quadraticCurveTo(tip-L*.03,bw*.35,tb,wd(1)+wv(1+.06));for(let i=N;i>=0;i--){const k=i/N,xx=b0+(tb-b0)*k;c.lineTo(xx,wd(k)+wv(k+.06))}c.closePath();
 const bg=c.createLinearGradient(0,-bw,0,bw);bg.addColorStop(0,'#6a6a7a');bg.addColorStop(.08,'#141018');bg.addColorStop(.42,'#2a2632');bg.addColorStop(.5,'#8a8898');bg.addColorStop(.56,'#1c1822');bg.addColorStop(.92,'#07050a');bg.addColorStop(1,'#4a4656');c.fillStyle=bg;c.fill();c.strokeStyle='rgba(0,0,0,.9)';c.lineWidth=Math.max(1,L*.006);c.stroke();
 c.save();c.clip();
 /* lava fissures */
 const crack=(sd,x1,x2,amp)=>{c.beginPath();let px=x1,py=0;c.moveTo(px,py);let j=0;while(px<x2){j++;px+=L*.028;py=Math.sin(j*2.7+sd)*bw*amp+Math.sin(j*1.3+sd*2)*bw*amp*.5;c.lineTo(px,py)}};
 c.globalCompositeOperation='lighter';const hot=.6+.4*Math.sin(t*2.4)+beat*.6;
 crack(1,b0+L*.01,tb-L*.04,.22);c.strokeStyle=gw;c.globalAlpha=.25*hot;c.lineWidth=bw*.55;c.stroke();c.globalAlpha=.7*hot;c.lineWidth=bw*.18;c.stroke();c.strokeStyle='#fff3e0';c.globalAlpha=.8*hot;c.lineWidth=Math.max(.8,bw*.05);c.stroke();
 for(let b=0;b<6;b++){const bx=b0+L*.05+b*(tb-b0)*.15,dir=b%2?-1:1;c.beginPath();c.moveTo(bx,Math.sin(b*3)*bw*.15);c.lineTo(bx+L*.025,dir*bw*.45);c.lineTo(bx+L*.045,dir*bw*.62);c.strokeStyle=gw;c.globalAlpha=.6*hot;c.lineWidth=Math.max(.8,bw*.09);c.stroke()}
 /* energy pulse travelling to tip */
 const pp=((t*.9)%1.4);if(pp<1){const px=b0+(tb-b0)*pp;const pg=c.createRadialGradient(px,0,0,px,0,L*.08);pg.addColorStop(0,gw);pg.addColorStop(1,'rgba(0,0,0,0)');c.globalAlpha=.8;c.fillStyle=pg;c.fillRect(px-L*.08,-bw*1.3,L*.16,bw*2.6)}
 c.globalAlpha=1;c.globalCompositeOperation='source-over';
 /* edge bevel sheen */
 c.strokeStyle='rgba(220,220,240,.35)';c.lineWidth=Math.max(.7,L*.004);c.beginPath();for(let i=0;i<=N;i++){const k=i/N;c.lineTo(b0+(tb-b0)*k,-(wd(k)+wv(k))+bw*.12)}c.stroke();
 c.restore();
 /* crackle lightning */
 if(((t*1.7)%1)<.12||tier>=4&&((t*2.3+.5)%1)<.1){c.globalCompositeOperation='lighter';c.strokeStyle=gw;c.lineWidth=Math.max(1,L*.008);c.beginPath();let px=b0+Math.random()*(tb-b0)*.4,py=-bw*.5;c.moveTo(px,py);for(let j=0;j<6;j++){px+=L*(.04+Math.random()*.05);py=(Math.random()-.5)*bw*3.2;c.lineTo(px,py)}c.stroke();c.strokeStyle='#fff';c.lineWidth=Math.max(.6,L*.003);c.stroke();c.globalCompositeOperation='source-over'}
 /* ---- winged skull guard ---- */
 const wsz=L*(.2+tier*.018),metal=c.createLinearGradient(g0,-wsz,g0+L*.1,wsz);metal.addColorStop(0,'#3a3440');metal.addColorStop(.45,'#0e0a12');metal.addColorStop(.55,'#5a5266');metal.addColorStop(1,'#0a080e');
 [-1,1].forEach(d=>{c.beginPath();c.moveTo(g0-L*.03,d*bw*.6);c.lineTo(g0-L*.06,d*wsz*.55);c.lineTo(g0-L*.02,d*wsz*.48);c.lineTo(g0-L*.03,d*wsz*.85);c.lineTo(g0+L*.03,d*wsz*.62);c.lineTo(g0+L*.05,d*wsz*1.05);c.lineTo(g0+L*.09,d*wsz*.62);c.lineTo(g0+L*.16,d*wsz*.78);c.quadraticCurveTo(g0+L*.1,d*wsz*.35,g0+L*.04,d*bw*.9);c.closePath();c.fillStyle=metal;c.fill();c.strokeStyle='rgba(0,0,0,.95)';c.lineWidth=Math.max(1,L*.007);c.stroke();
  c.save();c.clip();c.globalCompositeOperation='lighter';c.strokeStyle=gw;c.globalAlpha=.55+beat*.4;c.lineWidth=Math.max(1,L*.006);c.beginPath();c.moveTo(g0-L*.06,d*wsz*.55);c.lineTo(g0-L*.03,d*wsz*.85);c.lineTo(g0+L*.05,d*wsz*1.05);c.lineTo(g0+L*.16,d*wsz*.78);c.stroke();c.globalAlpha=.25;c.lineWidth=Math.max(1,L*.02);c.stroke();c.restore()});
 /* skull */
 const sk=L*.062,sx=g0+L*.005;const bone=c.createRadialGradient(sx+sk*.3,-sk*.3,sk*.1,sx,0,sk*1.3);bone.addColorStop(0,'#b8ab98');bone.addColorStop(.55,'#5e5246');bone.addColorStop(1,'#1a1410');c.fillStyle=bone;c.beginPath();c.ellipse(sx+sk*.15,0,sk*1.05,sk*.95,0,0,TAU);c.fill();c.beginPath();c.moveTo(sx-sk*.5,-sk*.55);c.lineTo(sx-sk*1.25,-sk*.38);c.lineTo(sx-sk*1.25,sk*.38);c.lineTo(sx-sk*.5,sk*.55);c.closePath();c.fill();c.strokeStyle='rgba(0,0,0,.85)';c.lineWidth=Math.max(1,L*.006);c.stroke();
 c.strokeStyle='rgba(30,20,20,.9)';for(let i=-2;i<=2;i++){c.beginPath();c.moveTo(sx-sk*1.25,i*sk*.15);c.lineTo(sx-sk*.95,i*sk*.15);c.stroke()}
 c.strokeStyle='rgba(0,0,0,.6)';c.lineWidth=Math.max(.7,L*.004);c.beginPath();c.moveTo(sx+sk*.9,-sk*.1);c.lineTo(sx+sk*.55,sk*.05);c.lineTo(sx+sk*.6,sk*.25);c.stroke();[-1,1].forEach(d=>{c.fillStyle='#000';c.beginPath();c.moveTo(sx+sk*.35,d*sk*.18);c.quadraticCurveTo(sx+sk*.3,d*sk*.7,sx-sk*.15,d*sk*.62);c.quadraticCurveTo(sx-sk*.3,d*sk*.3,sx+sk*.35,d*sk*.18);c.fill();c.globalCompositeOperation='lighter';gl(c,gw,sx+sk*.05,d*sk*.42,sk*(.32+beat*.25),.95);gl(c,gw,sx+sk*.05,d*sk*.42,sk*.14,1);c.globalCompositeOperation='source-over'});
 c.fillStyle='#050205';c.beginPath();c.moveTo(sx-sk*.45,0);c.lineTo(sx-sk*.25,-sk*.12);c.lineTo(sx-sk*.25,sk*.12);c.closePath();c.fill();
 c.fillStyle='#d8ccb8';[-1,1].forEach(d=>{c.beginPath();c.moveTo(sx+sk*.6,d*sk*.6);c.quadraticCurveTo(sx+sk*1.4,d*sk*1.1,sx+sk*1.9,d*sk*.75);c.quadraticCurveTo(sx+sk*1.2,d*sk*.75,sx+sk*.75,d*sk*.3);c.closePath();c.fill();c.strokeStyle='rgba(0,0,0,.8)';c.stroke()});
 /* grip: spiral leather + bone rings */
 const gx0=g0-L*.36,gx1=g0-sk*1.2;c.fillStyle='#120a0e';c.fillRect(gx0,-L*.024,gx1-gx0,L*.048);c.strokeStyle='#2e1e24';c.lineWidth=Math.max(1,L*.009);for(let px=gx0;px<gx1;px+=L*.022){c.beginPath();c.moveTo(px,-L*.024);c.lineTo(px+L*.018,L*.024);c.stroke()}c.fillStyle='#8a7a6a';[gx0+L*.02,(gx0+gx1)/2,gx1-L*.01].forEach(px=>{c.fillRect(px-L*.006,-L*.03,L*.012,L*.06)});
 /* claw pommel holding heart core */
 const px=gx0-L*.035;c.fillStyle='#1a141c';[-1,0,1].forEach(d=>{c.beginPath();c.moveTo(px+L*.03,d*L*.018);c.quadraticCurveTo(px+L*.01,d*L*.06,px-L*.035,d*L*.045+(d?0:-L*.0));c.lineTo(px-L*.02,d*L*.03);c.closePath();c.fill();c.strokeStyle='rgba(0,0,0,.9)';c.lineWidth=Math.max(1,L*.005);c.stroke()});
 const cr=L*(.03+beat*.008);gl(c,gw,px-L*.005,0,L*(.1+beat*.08),1);const cg=c.createRadialGradient(px-L*.012,-cr*.3,0,px-L*.005,0,cr);cg.addColorStop(0,'#ffffff');cg.addColorStop(.35,T.gem);cg.addColorStop(1,shade(T.gw.charAt(0)==='#'?T.gw:'#ff5ab0',-.6));c.fillStyle=cg;c.beginPath();c.arc(px-L*.005,0,cr,0,TAU);c.fill();
 /* embers */
 c.restore();c.save();c.translate(x,y);c.globalCompositeOperation='lighter';for(let i=0;i<10+tier*3;i++){const u=((t*.55+i*.137)%1),k=((i*.618)%1)*.95,bx2=ca*(b0+(tip-b0)*k)-sa*0,by2=sa*(b0+(tip-b0)*k);const ex=bx2+Math.sin(t*2+i*3)*L*.03,ey=by2-u*L*.32;c.globalAlpha=(1-u)*.9;c.fillStyle=i%3?gw:'#fff3c0';c.fillRect(ex-1.2,ey-1.2,2.4,2.4)}c.globalAlpha=1;c.globalCompositeOperation='source-over';
 c.restore()}

/* ================= MONSTERS ================= */
function drawMon(c,m,x,y,s,t){const col=m.c,k=m.k,sq=m.sq||0,hitw=m.hw>0;const bob=Math.sin(t*4+m.id)*s*.03;
 c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.ellipse(x,y+s*.02,s*.42,s*.08,0,0,TAU);c.fill();
 c.save();c.translate(x,y);c.scale(1+sq*.25,1-sq*.25);if(m.boss)gl(c,col,0,-s*.4,s*.9,.4+Math.sin(t*3)*.1);
 const OL='#1a1024',lw=Math.max(2,s*.035);c.lineWidth=lw;c.strokeStyle=OL;c.lineJoin='round';
 const eye=(ex,ey,r,look)=>{c.fillStyle='#fff';c.beginPath();c.ellipse(ex,ey,r,r*1.1,0,0,TAU);c.fill();c.stroke();c.fillStyle='#120818';c.beginPath();c.arc(ex-r*.3*(look||1),ey+r*.1,r*.55,0,TAU);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(ex-r*.45,ey-r*.25,r*.2,0,TAU);c.fill()};
 const bodyG=(r)=>{const g=c.createRadialGradient(-r*.35,-r*.4,r*.1,0,0,r*1.2);g.addColorStop(0,'#fff');g.addColorStop(.18,col);g.addColorStop(1,shade(col,-.45));return g};
 switch(k){
 case'slime':{const r=s*.4;c.translate(0,bob*.5);c.beginPath();c.moveTo(-r*1.05,0);c.bezierCurveTo(-r*1.1,-r*1.1,-r*.3,-r*1.55,0,-r*1.5);c.bezierCurveTo(r*.3,-r*1.55,r*1.1,-r*1.1,r*1.05,0);c.quadraticCurveTo(0,r*.12,-r*1.05,0);c.closePath();c.fillStyle=bodyG(r);c.translate(0,0);c.fill();c.stroke();c.globalAlpha=.5;c.fillStyle='#fff';c.beginPath();c.ellipse(-r*.45,-r*1.05,r*.18,r*.1,-.6,0,TAU);c.fill();c.globalAlpha=1;eye(-r*.35,-r*.62,r*.2);eye(r*.2,-r*.62,r*.2);c.beginPath();c.arc(-r*.08,-r*.32,r*.12,.2,Math.PI-.2);c.stroke();if(m.boss){crown(c,0,-r*1.5,r*.8)}break}
 case'mush':{const r=s*.38;c.translate(0,bob);c.fillStyle='#f4e8d0';c.beginPath();c.roundRect(-r*.45,-r*.9,r*.9,r*.9,r*.25);c.fill();c.stroke();c.beginPath();c.moveTo(-r*1.15,-r*.8);c.bezierCurveTo(-r*1.2,-r*2.1,r*1.2,-r*2.1,r*1.15,-r*.8);c.quadraticCurveTo(0,-r*.55,-r*1.15,-r*.8);c.closePath();c.fillStyle=bodyG(r);c.fill();c.stroke();c.fillStyle='#fff';[[-.5,-1.3,.18],[.35,-1.5,.15],[.6,-1.05,.12],[-.1,-1.65,.1]].forEach(p=>{c.beginPath();c.arc(p[0]*r,p[1]*r,p[2]*r,0,TAU);c.fill()});eye(-r*.18,-r*.5,r*.14);eye(r*.2,-r*.5,r*.14);break}
 case'bat':{const r=s*.3,f=Math.sin(t*16+m.id);c.translate(0,-s*.55+bob*2);c.fillStyle=shade(col,-.3);[-1,1].forEach(d=>{c.save();c.scale(d,1);c.rotate(f*.4);c.beginPath();c.moveTo(r*.6,0);c.quadraticCurveTo(r*1.6,-r*1.3,r*2.3,-r*.5);c.quadraticCurveTo(r*1.9,-r*.1,r*1.95,r*.25);c.quadraticCurveTo(r*1.5,0,r*1.4,r*.4);c.quadraticCurveTo(r*1.05,r*.1,r*.6,r*.3);c.closePath();c.fill();c.stroke();c.restore()});c.beginPath();c.arc(0,0,r,0,TAU);c.fillStyle=bodyG(r);c.fill();c.stroke();c.fillStyle=shade(col,-.2);[-1,1].forEach(d=>{c.beginPath();c.moveTo(d*r*.35,-r*.8);c.lineTo(d*r*.75,-r*1.45);c.lineTo(d*r*.85,-r*.55);c.fill();c.stroke()});eye(-r*.35,-r*.15,r*.26);eye(r*.35,-r*.15,r*.26);c.fillStyle='#fff';c.beginPath();c.moveTo(-r*.2,r*.35);c.lineTo(-r*.12,r*.55);c.lineTo(-r*.04,r*.35);c.moveTo(r*.2,r*.35);c.lineTo(r*.12,r*.55);c.lineTo(r*.04,r*.35);c.fill();break}
 case'skull':{const r=s*.34;c.translate(0,bob);c.fillStyle=shade(col,-.25);c.beginPath();c.roundRect(-r*.5,-r*.9,r,r*.9,r*.2);c.fill();c.stroke();c.strokeStyle=OL;for(let i=0;i<3;i++){c.beginPath();c.moveTo(-r*.4,-r*.7+i*r*.22);c.lineTo(r*.4,-r*.7+i*r*.22);c.stroke()}c.beginPath();c.moveTo(-r*.95,-r*1.55);c.bezierCurveTo(-r*1.05,-r*2.6,r*1.05,-r*2.6,r*.95,-r*1.55);c.lineTo(r*.6,-r*1.05);c.lineTo(-r*.6,-r*1.05);c.closePath();c.fillStyle=bodyG(r);c.fill();c.stroke();c.fillStyle='#120818';c.beginPath();c.ellipse(-r*.38,-r*1.65,r*.26,r*.3,0,0,TAU);c.ellipse(r*.38,-r*1.65,r*.26,r*.3,0,0,TAU);c.fill();gl(c,m.ec||'#ff4a4a',-r*.38,-r*1.65,r*.35,.9);gl(c,m.ec||'#ff4a4a',r*.38,-r*1.65,r*.35,.9);c.fillStyle='#120818';c.beginPath();c.moveTo(0,-r*1.42);c.lineTo(-r*.1,-r*1.25);c.lineTo(r*.1,-r*1.25);c.fill();c.strokeStyle=OL;c.lineWidth=lw*.8;for(let i=-2;i<=2;i++){c.beginPath();c.moveTo(i*r*.15,-r*1.12);c.lineTo(i*r*.15,-r*1.02);c.stroke()}break}
 case'golem':{const r=s*.42;c.translate(0,bob*.4);const sh=shade(col,-.35);c.fillStyle=sh;[-1,1].forEach(d=>{c.beginPath();c.roundRect(d*r*.95-r*.25,-r*1.25,r*.5,r*1.1,r*.15);c.fill();c.stroke()});c.beginPath();c.moveTo(-r*.8,-r*.15);c.lineTo(-r*.95,-r*1.4);c.lineTo(-r*.4,-r*1.85);c.lineTo(r*.4,-r*1.85);c.lineTo(r*.95,-r*1.4);c.lineTo(r*.8,-r*.15);c.closePath();c.fillStyle=bodyG(r);c.fill();c.stroke();c.strokeStyle='rgba(20,10,30,.45)';c.beginPath();c.moveTo(-r*.5,-r*1.2);c.lineTo(-r*.2,-r*.9);c.lineTo(-r*.3,-r*.5);c.moveTo(r*.5,-r*.6);c.lineTo(r*.25,-r*.35);c.stroke();c.strokeStyle=OL;gl(c,m.ec||'#5affe0',0,-r*1.35,r*.6,.8);c.fillStyle=m.ec||'#5affe0';c.beginPath();c.roundRect(-r*.45,-r*1.45,r*.9,r*.2,r*.1);c.fill();c.fillStyle='#fff';c.fillRect(-r*.3,-r*1.4,r*.12,r*.1);c.fillRect(r*.18,-r*1.4,r*.12,r*.1);[[-.5,-.15],[.5,-.15]].forEach(p=>{c.fillStyle=sh;c.beginPath();c.roundRect(p[0]*r-r*.22,p[1]*r,r*.44,r*.2,r*.08);c.fill();c.stroke()});if(m.boss)crown(c,0,-r*1.85,r*.7);break}
 case'eye':{const r=s*.36;c.translate(0,-s*.5+bob*2);for(let i=0;i<5;i++){const a=Math.PI*.25+i*Math.PI*.125,w=Math.sin(t*3+i)*.3;c.strokeStyle=shade(col,-.3);c.lineWidth=r*.16;c.lineCap='round';c.beginPath();c.moveTo(Math.cos(a)*r*.8,Math.sin(a)*r*.8);c.quadraticCurveTo(Math.cos(a+w)*r*1.5,Math.sin(a+w)*r*1.5,Math.cos(a-w)*r*1.9,Math.sin(a-w)*r*1.9);c.stroke()}c.strokeStyle=OL;c.lineWidth=lw;c.beginPath();c.arc(0,0,r,0,TAU);c.fillStyle=bodyG(r);c.fill();c.stroke();c.fillStyle='#fff';c.beginPath();c.ellipse(0,0,r*.7,r*.6,0,0,TAU);c.fill();c.stroke();const lk=Math.sin(t*.8+m.id)*r*.1;c.fillStyle=m.ec||'#ff3a5a';c.beginPath();c.arc(-r*.2+lk,0,r*.36,0,TAU);c.fill();c.fillStyle='#120818';c.beginPath();c.ellipse(-r*.2+lk,0,r*.1,r*.3,0,0,TAU);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(-r*.32+lk,-r*.15,r*.08,0,TAU);c.fill();if(m.boss)crown(c,0,-r,r*.7);break}
 case'spirit':{const r=s*.33;c.translate(0,-s*.42+bob*2);c.globalCompositeOperation='lighter';for(let i=0;i<6;i++){const a=t*3+i;gl(c,col,Math.sin(a)*r*.4,r*.6+i*r*.18,r*(.7-i*.08),.5)}gl(c,col,0,0,r*1.8,.7);c.globalCompositeOperation='source-over';c.beginPath();for(let i=0;i<=20;i++){const a=i/20*TAU,rr=r*(1+(a>Math.PI*.15&&a<Math.PI*.85?Math.sin(a*6+t*8)*.15+.25:0)+(a>Math.PI*1.2&&a<Math.PI*1.8?Math.sin(t*10+a*5)*.12+.15:0));c.lineTo(Math.cos(a)*rr,Math.sin(a)*rr)}c.closePath();c.fillStyle=bodyG(r);c.fill();c.strokeStyle=shade(col,-.4);c.stroke();eye(-r*.32,-r*.1,r*.2);eye(r*.28,-r*.1,r*.2);c.strokeStyle=OL;c.beginPath();c.arc(0,r*.2,r*.12,0,Math.PI);c.stroke();break}
 case'imp':{const r=s*.36;c.translate(0,bob);const f=Math.sin(t*12);c.fillStyle=shade(col,-.45);[-1,1].forEach(d=>{c.save();c.scale(d,1);c.rotate(f*.25);c.beginPath();c.moveTo(r*.5,-r*1.1);c.lineTo(r*1.7,-r*2);c.lineTo(r*1.4,-r*1.2);c.lineTo(r*1.8,-r*1);c.lineTo(r*.7,-r*.6);c.closePath();c.fill();c.stroke();c.restore()});c.beginPath();c.ellipse(0,-r*.95,r*.85,r*.95,0,0,TAU);c.fillStyle=bodyG(r);c.fill();c.stroke();c.fillStyle='#f0e0c0';[-1,1].forEach(d=>{c.beginPath();c.moveTo(d*r*.4,-r*1.7);c.quadraticCurveTo(d*r*.9,-r*2.2,d*r*.75,-r*2.5);c.quadraticCurveTo(d*r*.6,-r*2.05,d*r*.15,-r*1.85);c.closePath();c.fill();c.stroke()});c.fillStyle='#ffe14a';gl(c,'#ffe14a',-r*.3,-r*1.1,r*.3,.9);gl(c,'#ffe14a',r*.3,-r*1.1,r*.3,.9);c.beginPath();c.ellipse(-r*.3,-r*1.1,r*.17,r*.12,.3,0,TAU);c.ellipse(r*.3,-r*1.1,r*.17,r*.12,-.3,0,TAU);c.fill();c.stroke();c.strokeStyle=OL;c.beginPath();c.moveTo(-r*.3,-r*.65);c.quadraticCurveTo(0,-r*.45,r*.3,-r*.65);c.stroke();c.fillStyle='#fff';c.beginPath();c.moveTo(-r*.18,-r*.6);c.lineTo(-r*.1,-r*.45);c.lineTo(-r*.02,-r*.56);c.fill();if(m.boss){crown(c,0,-r*2,r*.6);for(let i=0;i<4;i++)gl(c,'#ff7a1a',(Math.random()-.5)*r*1.6,-r*(.5+Math.random()*1.6),r*.3,.6)}break}}
 if(hitw){c.globalCompositeOperation='lighter';c.globalAlpha=Math.min(1,m.hw*6);gl(c,'#ffffff',0,-s*.35,s*.55,1);c.globalAlpha=1;c.globalCompositeOperation='source-over'}
 c.restore()}
function crown(c,x,y,w){c.save();c.translate(x,y);gl(c,'#ffd36a',0,-w*.2,w*.9,.6);c.fillStyle='#ffd36a';c.strokeStyle='#1a1024';c.lineWidth=2;c.beginPath();c.moveTo(-w*.5,0);c.lineTo(-w*.55,-w*.5);c.lineTo(-w*.25,-w*.25);c.lineTo(0,-w*.6);c.lineTo(w*.25,-w*.25);c.lineTo(w*.55,-w*.5);c.lineTo(w*.5,0);c.closePath();c.fill();c.stroke();c.fillStyle='#ff3a5a';c.beginPath();c.arc(0,-w*.15,w*.08,0,TAU);c.fill();c.restore()}
function shade(hex,k){const n=parseInt(hex.slice(1),16);let r=n>>16,g=(n>>8)&255,b=n&255;if(k<0){r*=1+k;g*=1+k;b*=1+k}else{r+=(255-r)*k;g+=(255-g)*k;b+=(255-b)*k}return 'rgb('+Math.round(r)+','+Math.round(g)+','+Math.round(b)+')'}

/* ================= BACKGROUNDS ================= */
const bc=$('bc'),bx=bc.getContext('2d');let BW=360,BH=280,DPR=1,GY=0;const LAY={};
function layers(zi){const key=zi+'_'+BW+'_'+BH;if(LAY[key])return LAY[key];const Z=ZONES[zi],R=mkR(zi*131+7),w=Math.ceil(BW*2),mk=()=>{const c=document.createElement('canvas');c.width=w*DPR;c.height=BH*DPR;const x=c.getContext('2d');x.scale(DPR,DPR);return [c,x]};
 const [fc,f]=mk(),[mc,m]=mk(),[gc,gg]=mk();const H=BH,gy=GY;
 const wrapDraw=(fn)=>{for(let o of [0,w])fn(o)};
 if(Z.kind==='forest'){f.fillStyle='rgba(70,140,130,.55)';mount(f,w,gy-H*.05,H*.35,R,7);f.fillStyle='rgba(50,110,90,.7)';mount(f,w,gy,H*.22,R,11);
  for(let i=0;i<16;i++){const x=i/16*w+R()*20,h=H*(.25+R()*.2);m.fillStyle=i%2?'#2a6a44':'#225a3a';if(R()<.5){m.beginPath();m.moveTo(x,gy-h);m.lineTo(x-h*.3,gy);m.lineTo(x+h*.3,gy);m.fill()}else{m.beginPath();m.arc(x,gy-h*.6,h*.35,0,TAU);m.arc(x-h*.2,gy-h*.4,h*.28,0,TAU);m.arc(x+h*.2,gy-h*.4,h*.28,0,TAU);m.fill();m.fillStyle='#3a2a1a';m.fillRect(x-h*.05,gy-h*.3,h*.1,h*.3)}}
  ground(gg,w,gy,H,'#5ac04a','#2a7a2a',R,(x,y)=>{gg.strokeStyle='#7ae86a';gg.lineWidth=2;gg.beginPath();gg.moveTo(x,y);gg.lineTo(x-3,y-8);gg.moveTo(x+3,y);gg.lineTo(x+5,y-9);gg.stroke();if(R()<.3){gg.fillStyle=['#ff7aa0','#ffe066','#fff'][Math.floor(R()*3)];gg.beginPath();gg.arc(x+8,y-6,2.5,0,TAU);gg.fill()}})}
 else if(Z.kind==='cave'){f.fillStyle='rgba(40,25,80,.9)';for(let i=0;i<22;i++){const x=R()*w,h=H*(.1+R()*.3);f.beginPath();f.moveTo(x-h*.2,0);f.lineTo(x,h);f.lineTo(x+h*.2,0);f.fill()}f.fillStyle='rgba(30,20,60,.9)';mount(f,w,gy,H*.25,R,9);
  for(let i=0;i<9;i++){const x=R()*w,y=gy-R()*H*.12,col=['#7a5aff','#5affe0','#ff6aff'][i%3];crystal(m,x,y,H*(.08+R()*.12),col,R)}
  ground(gg,w,gy,H,'#3a2a5a','#1e1436',R,(x,y)=>{if(R()<.35)crystal(gg,x,y+2,H*.04,R()<.5?'#5affe0':'#b07aff',R)})}
 else if(Z.kind==='lava'){f.fillStyle='rgba(60,10,8,.9)';mount(f,w,gy-H*.02,H*.4,R,4);for(let i=0;i<3;i++){const x=R()*w;gl(f,'#ff5a1a',x,gy-H*.38,H*.2,.6)}f.fillStyle='rgba(40,8,6,.95)';mount(f,w,gy,H*.2,R,10);
  for(let i=0;i<12;i++){const x=R()*w,h=H*(.08+R()*.18);m.fillStyle='#2a0a08';m.beginPath();m.moveTo(x-h*.4,gy);m.lineTo(x-h*.1,gy-h);m.lineTo(x+h*.15,gy-h*.7);m.lineTo(x+h*.4,gy);m.fill()}
  ground(gg,w,gy,H,'#3a1410','#1a0806',R,(x,y)=>{if(R()<.5){gg.strokeStyle='#ff6a1a';gg.lineWidth=2;gg.shadowColor='#ff3a00';gg.shadowBlur=8;gg.beginPath();gg.moveTo(x,y+4);gg.lineTo(x+8,y+10);gg.lineTo(x+4,y+18);gg.stroke();gg.shadowBlur=0}})}
 else if(Z.kind==='ice'){f.fillStyle='rgba(220,240,255,.85)';mount(f,w,gy-H*.04,H*.38,R,6);f.fillStyle='rgba(170,210,240,.9)';mount(f,w,gy,H*.22,R,9);
  for(let i=0;i<14;i++){const x=R()*w,h=H*(.08+R()*.16);const g2=m.createLinearGradient(x-h*.2,0,x+h*.2,0);g2.addColorStop(0,'#8ac8f0');g2.addColorStop(.5,'#eaf8ff');g2.addColorStop(1,'#6aa8e0');m.fillStyle=g2;m.beginPath();m.moveTo(x-h*.2,gy);m.lineTo(x,gy-h);m.lineTo(x+h*.2,gy);m.fill()}
  ground(gg,w,gy,H,'#f4fbff','#a8d0f0',R,(x,y)=>{if(R()<.3){gg.fillStyle='rgba(255,255,255,.9)';gg.beginPath();gg.arc(x,y+6,4,0,TAU);gg.fill()}})}
 else{for(let i=0;i<80;i++){f.fillStyle='rgba(255,255,255,'+R()+')';f.fillRect(R()*w,R()*gy,1.5,1.5)}for(let i=0;i<7;i++){const x=R()*w,y=H*(.15+R()*.4),r=H*(.05+R()*.06);f.fillStyle='#1a0a2a';f.beginPath();f.moveTo(x-r*1.4,y);f.lineTo(x+r*1.4,y);f.lineTo(x+r*.4,y+r*1.6);f.lineTo(x-r*.5,y+r*1.2);f.fill();gl(f,'#b06aff',x,y,r*1.6,.25)}
  for(let i=0;i<8;i++){const x=R()*w,h=H*(.2+R()*.25);m.fillStyle='#1a0a2a';m.fillRect(x-h*.06,gy-h,h*.12,h);gl(m,'#ff3ad0',x,gy-h,h*.12,.8)}
  ground(gg,w,gy,H,'#2a1040','#120620',R,(x,y)=>{if(R()<.3){gl(gg,'#b06aff',x,y+8,8,.8)}})}
 return LAY[key]={f:fc,m:mc,g:gc,w:w}}
function mount(c,w,base,h,R,n){c.beginPath();c.moveTo(0,base);const pts=[];for(let i=0;i<=n;i++)pts.push(R());pts[n]=pts[0];for(let i=0;i<=n;i++){const x=i/n*w,y=base-h*(.35+pts[i]*.65);c.lineTo(x-w/n*.5,base-h*(.2+R()*.2));c.lineTo(x,y)}c.lineTo(w,base);c.lineTo(w,base+2);c.lineTo(0,base+2);c.fill()}
function ground(c,w,gy,H,top,bot,R,deco){const g=c.createLinearGradient(0,gy,0,H);g.addColorStop(0,top);g.addColorStop(.15,bot);g.addColorStop(1,shade(bot.charAt(0)==='#'?bot:'#000000',-.4));c.fillStyle=g;c.fillRect(0,gy,w,H-gy);c.fillStyle='rgba(255,255,255,.12)';c.fillRect(0,gy,w,2);for(let x=0;x<w;x+=18+R()*20)deco(x,gy)}
function crystal(c,x,y,h,col,R){gl(c,col,x,y-h*.5,h*.9,.5);for(let i=0;i<3;i++){const ox=(i-1)*h*.25,hh=h*(i===1?1:.65);const g=c.createLinearGradient(x+ox-h*.1,0,x+ox+h*.1,0);g.addColorStop(0,shade(col,-.3));g.addColorStop(.5,shade(col,.5));g.addColorStop(1,shade(col,-.2));c.fillStyle=g;c.beginPath();c.moveTo(x+ox-h*.1,y);c.lineTo(x+ox-h*.1,y-hh*.75);c.lineTo(x+ox,y-hh);c.lineTo(x+ox+h*.1,y-hh*.75);c.lineTo(x+ox+h*.1,y);c.fill()}}

/* ================= BATTLE ================= */
const B={mon:null,hero:{x:0,y:0,ang:-.7,mode:'idle',t:0},scroll:0,walk:0,F:[],P:[],amb:[],shake:0,bossT:0,atkT:0,spawnT:.3,trail:[],sk:{storm:0,thunder:0,rage:0},storm:null,drop:null,dark:0,hitStop:0};
let MID=0;
function newMon(){const z=zoneOf(S.stage),boss=!S.farm&&S.kills>=10;const d=boss?z.boss:z.mons[Math.floor(Math.random()*4)];const cyc=Math.floor((S.stage-1)/100);const hp=hpOf(S.stage)*(boss?9:1);
 B.mon={id:MID++,k:d[0],c:d[1],n:(cyc?'★'.repeat(Math.min(5,cyc))+' ':'')+d[2],boss:boss,hp:hp,mx:hp,x:BW+60,tx:BW*.7,sq:0,hw:0,dead:0,ec:null,sz:boss?1.55:1};
 if(boss){B.bossT=30;sfx('boss');banner('BOSS',d[2],'#ff6a6a');vib([60,40,60])}
 B.walk=1}
function hx(){return BW*.26}function hy(){return GY-BH*.3}
function monCenter(m){const s=BH*.36*m.sz;return [m.x,GY-s*.45]}
function dealHit(mult,noCrit){const m=B.mon;if(!m||m.dead)return;const st=stats();const cr=!noCrit&&Math.random()<st.cc;const d=st.atk*mult*(cr?st.cd:1)*(.95+Math.random()*.1);m.hp-=d;m.hw=.1;m.sq=cr?.5:.3;const c=monCenter(m);
 B.F.push({k:'num',x:c[0]+(Math.random()-.5)*BH*.15,y:c[1]-BH*.12,t:fmt(d),c:cr?'#ffcf3a':'#ffffff',s:cr?26:16,cr:cr,l:1});
 B.F.push({k:'slash',x:c[0],y:c[1],a:-.6+Math.random()*1.2,r:BH*.22*m.sz*(cr?1.3:1),c:tierCol(),l:1});
 burst(c[0],c[1],[tierCol(),'#fff',m.c],cr?14:6,cr?5:3);
 if(cr){B.shake=Math.max(B.shake,5);B.hitStop=.035;sfx('crit')}else sfx('hit');
 S._dmg=(S._dmg||0)+d;
 if(m.hp<=0)killMon()}
function tierCol(){const t=Math.max(0,best('w'));if(RAGE>0)return '#ff5a3a';return t===5?hsl((performance.now()*.09)%360,100,70):TIER[t].gw}
function killMon(){const m=B.mon;m.dead=1;S.tot.kills++;qAdd('kills',1);const c=monCenter(m),st=stats();const g=goldOf(S.stage)*(m.boss?12:1)*st.gm;S.gold+=g;S._gold=(S._gold||0)+g;burst(c[0],c[1],[m.c,'#fff',shade(m.c,-.3)],m.boss?60:22,m.boss?7:4.5);B.F.push({k:'ring',x:c[0],y:c[1],r:BH*.3*m.sz,c:m.c,l:1});sfx('kill');coins(c[0],c[1],m.boss?14:Math.min(6,3+Math.floor(Math.random()*3)));B.F.push({k:'num',x:c[0],y:c[1]-BH*.3,t:'+'+fmt(g)+' 🪙',c:'#ffe066',s:14,l:1});
 if(m.boss){B.shake=12;vib([40,30,80]);const fc=!S.cl[S.stage];S.cl[S.stage]=1;let gm=5+Math.floor(S.stage/10)*2;if(fc&&S.stage%10===0)gm+=50;S.gem+=gm;sfx('clear');S.stage++;S.max=Math.max(S.max,S.stage);S.best=Math.max(S.best||1,S.max);S.tot.boss++;qAdd('boss',1);rankPush();S.kills=0;banner('STAGE CLEAR','💎 +'+gm+(fc&&S.stage%10===1?' (10스테이지 돌파 보너스!)':''),'#ffe066');
  if(fc&&Math.random()<.3){const sl=SLOTS[Math.floor(Math.random()*4)].k,gr=rollGrade(Math.min(2,S.stage/40));S.inv[sl][gr]++;setTimeout(()=>toast('보스 전리품! '+GR[gr]+' '+SLOTS.find(s=>s.k===sl).n+' 획득'),900);dot('gear')}
  if((S.stage-1)%20===0&&S.stage>1)setTimeout(()=>banner(zoneOf(S.stage).n,'새로운 지역 진입','#9ae0ff'),1700);save()}
 else{if(!S.farm)S.kills++}
 B.spawnT=.35;uiStage();hudU(true)}
function bossFail(){S.farm=true;S.kills=0;B.mon=null;B.spawnT=.6;sfx('fail');banner('보스 실패','강해져서 다시 도전하자','#ff8a8a');uiStage()}
function burst(x,y,cols,n,sp){for(let i=0;i<n;i++){const a=Math.random()*TAU,v=(sp||3)*(.4+Math.random())*BH/280*60;if(B.P.length>400)B.P.shift();B.P.push({x:x,y:y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-v*.4,l:1,d:1.5+Math.random()*1.5,c:cols[i%cols.length],s:2+Math.random()*3.5})}}
/* coins on fx canvas */
const fx=$('fx'),fg=fx.getContext('2d');let CO=[];
function coins(x,y,n){const r=bc.getBoundingClientRect(),px=r.left+x*r.width/BW,py=r.top+y*r.height/BH;for(let i=0;i<n;i++){const a=-Math.PI/2+(Math.random()-.5)*2.2,v=120+Math.random()*180;CO.push({x:px,y:py,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:0,d:.3+Math.random()*.25})}}
function fxResize(){const d=Math.min(2,devicePixelRatio||1);fx.width=innerWidth*d;fx.height=innerHeight*d;fg.setTransform(d,0,0,d,0,0)}
function stepCoins(dt){if(!CO.length){fg.clearRect(0,0,innerWidth,innerHeight);return}const tr=$('pG').getBoundingClientRect(),tx=tr.left+16,ty=tr.top+tr.height/2;fg.clearRect(0,0,innerWidth,innerHeight);
 for(const c of CO){c.t+=dt;if(c.t<c.d){c.x+=c.vx*dt;c.y+=c.vy*dt;c.vy+=500*dt;c.vx*=.95}else{const dx=tx-c.x,dy=ty-c.y,d=Math.hypot(dx,dy),sp=(c.t-c.d)*2400+200;if(d<14){c.done=1;sfx('coin');bumpP('pG');continue}c.x+=dx/d*Math.min(d,sp*dt);c.y+=dy/d*Math.min(d,sp*dt)}
  const sx=Math.abs(Math.cos(c.t*12));fg.save();fg.translate(c.x,c.y);gl(fg,'#ffd36a',0,0,12,.6);fg.scale(.4+sx*.6,1);fg.fillStyle='#ffd23a';fg.strokeStyle='#a86a00';fg.lineWidth=1.5;fg.beginPath();fg.arc(0,0,6,0,TAU);fg.fill();fg.stroke();fg.fillStyle='#fff3b0';fg.fillRect(-1,-3.5,2,7);fg.restore()}CO=CO.filter(c=>!c.done)}
/* skills */
function useSkill(k){const sk=SK.find(s=>s.k===k);if(S.max<sk.st&&S.stage<sk.st)return;if(B.sk[k]>0)return;if(k!=='rage'&&(!B.mon||B.mon.dead||B.walk))return;if(B.storm||B.drop)return;ac();B.sk[k]=sk.cd;
 if(k==='storm'){B.storm={t:0,n:0};B.hero.mode='storm';sfx('storm')}
 else if(k==='thunder'){B.drop={t:0};B.hero.mode='drop';B.dark=1;sfx('thunder')}
 else{RAGE=8;sfx('rage');banner('광폭화','공속 2배 · 치명 +25%','#ff6a4a');B.shake=6}
 uiSkills()}
/* main battle step */
function bstep(dt){
 if(B.hitStop>0){B.hitStop-=dt;return}
 for(const k in B.sk)B.sk[k]=Math.max(0,B.sk[k]-dt);if(RAGE>0)RAGE-=dt;
 if(S.auto){for(const s of SK)if(B.sk[s.k]<=0&&S.max>=s.st)useSkill(s.k)}
 const h=B.hero,st=stats();
 if(!B.mon){B.spawnT-=dt;if(B.spawnT<=0)newMon()}
 const m=B.mon;
 if(m){m.hw=Math.max(0,m.hw-dt);m.sq*=.82;
  if(m.dead){m.dl=(m.dl||0)+dt;if(m.dl>.25)B.mon=null}
  else{if(m.x>m.tx){const v=BW*1.3*dt;m.x=Math.max(m.tx,m.x-v);B.scroll+=v*.9;if(m.x<=m.tx)B.walk=0}
   if(m.boss&&!B.walk){B.bossT-=dt;if(B.bossT<=0){bossFail();return}}}}
 if(!m||B.walk)B.scroll+=BW*.15*dt;
 /* hero */
 const homeX=hx(),homeY=hy()+Math.sin(performance.now()/500)*BH*.02;
 if(h.mode==='storm'){const S2=B.storm;S2.t+=dt;const c=m&&!m.dead?monCenter(m):[BW*.7,GY-BH*.2];const a=S2.t*22;h.x=c[0]+Math.cos(a)*BH*.2;h.y=c[1]+Math.sin(a)*BH*.12;h.ang=a+Math.PI/2;if(S2.t>S2.n*.11&&S2.n<10){S2.n++;if(m&&!m.dead)dealHit(1.5)}if(S2.t>1.25){B.storm=null;h.mode='back';h.t=0}}
 else if(h.mode==='drop'){const D=B.drop;D.t+=dt;const c=m&&!m.dead?monCenter(m):[BW*.7,GY-BH*.2];if(D.t<.45){h.x+=(c[0]-h.x)*Math.min(1,dt*10);h.y+=(-BH*.3-h.y)*Math.min(1,dt*10);h.ang=Math.PI/2}else if(D.t<.6){const k=(D.t-.45)/.15;h.y=-BH*.3+(c[1]+BH*.05+BH*.3)*k;h.x=c[0]}else if(!D.hit){D.hit=1;B.F.push({k:'bolt',x:c[0],l:1});B.shake=16;flashB(.9);vib([50,30,120]);burst(c[0],c[1],['#fff27a','#fff','#8ad8ff'],60,8);B.F.push({k:'ring',x:c[0],y:c[1],r:BH*.5,c:'#fff27a',l:1});if(m&&!m.dead)dealHit(30)}else if(D.t>1){B.drop=null;h.mode='back';h.t=0;B.dark=0}}
 else{B.atkT+=dt;const iv=1/st.sp;const go=Math.min(.12,iv*.33);
  if(h.mode==='idle'){h.x+=(homeX-h.x)*Math.min(1,dt*10);h.y+=(homeY-h.y)*Math.min(1,dt*10);h.ang+=(-.75-h.ang)*Math.min(1,dt*8);if(m&&!m.dead&&!B.walk&&B.atkT>=iv){B.atkT=0;h.mode='out';h.t=0;h.sx=h.x;h.sy=h.y}if(B.atkT>iv)B.atkT=iv}
  else if(h.mode==='out'){h.t+=dt;const k=Math.min(1,h.t/go);if(!m||m.dead){h.mode='back';h.t=0}else{const c=monCenter(m),tx=c[0]-BH*.16*m.sz,ty=c[1]-BH*.02;h.x=h.sx+(tx-h.sx)*easeO(k);h.y=h.sy+(ty-h.sy)*easeO(k)-Math.sin(k*Math.PI)*BH*.1;h.ang=Math.atan2(ty-h.sy,tx-h.sx)+(1-k)*-.8;if(k>=1){dealHit(1);h.mode='back';h.t=0;h.sx=h.x;h.sy=h.y}}}
  else if(h.mode==='back'){h.t+=dt;const k=Math.min(1,h.t/(go*1.3));if(h.sx==null){h.sx=h.x;h.sy=h.y}h.x=h.sx+(homeX-h.sx)*easeO(k);h.y=h.sy+(homeY-h.sy)*easeO(k);h.ang+=(-.75-h.ang)*Math.min(1,dt*14);if(k>=1){h.mode='idle';h.sx=null}}}
 const L=swordLen(),tip=[h.x+Math.cos(h.ang)*L*.9,h.y+Math.sin(h.ang)*L*.9];B.trail.push(tip);if(B.trail.length>9)B.trail.shift();petStep(dt);
 for(const p of B.P){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=BH*1.4*dt;p.vx*=.97;p.l-=p.d*dt;if(p.y>GY+4&&p.vy>0){p.y=GY+4;p.vy*=-.35;p.vx*=.7}}B.P=B.P.filter(p=>p.l>0);
 for(const f of B.F)f.l-=dt/(f.k==='num'?.8:f.k==='bolt'?.5:.3);B.F=B.F.filter(f=>f.l>0);
 /* ambient */
 const Z=zoneOf(S.stage);if(B.amb.length<34&&Math.random()<dt*14){const k=Z.kind;B.amb.push(k==='ice'?{x:Math.random()*BW,y:-5,vx:-10-Math.random()*20,vy:25+Math.random()*25,s:1.5+Math.random()*2,c:'#ffffff',l:1}:k==='lava'?{x:Math.random()*BW,y:GY,vx:(Math.random()-.5)*15,vy:-20-Math.random()*40,s:1.5+Math.random()*2,c:'#ff8a2a',l:1}:k==='forest'?{x:Math.random()*BW,y:GY-Math.random()*BH*.5,vx:(Math.random()-.5)*10,vy:(Math.random()-.5)*10,s:1.5+Math.random()*1.5,c:'#e8ff7a',l:1}:k==='cave'?{x:Math.random()*BW,y:Math.random()*GY,vx:0,vy:-4,s:1+Math.random()*1.5,c:'#9ae0ff',l:1}:{x:Math.random()*BW,y:Math.random()*GY,vx:(Math.random()-.5)*8,vy:-8,s:1.5+Math.random()*2,c:'#d07aff',l:1})}
 for(const a of B.amb){a.x+=a.vx*dt-(B.walk?BW*.6*dt:0);a.y+=a.vy*dt;a.l-=dt*.25}B.amb=B.amb.filter(a=>a.l>0&&a.y<BH+5&&a.y>-10&&a.x>-10)}
const easeO=k=>1-Math.pow(1-k,3);
const swordLen=()=>BH*.36*(1+Math.max(0,best('w'))*.06);
let FL=0;function flashB(a){FL=Math.max(FL,a)}

/* ================= DRAW ================= */
function bdraw(t){const c=bx;c.setTransform(DPR,0,0,DPR,0,0);const zi=Math.floor((S.stage-1)/20)%5,Z=ZONES[zi],Lr=layers(zi);
 let sx=0,sy=0;if(B.shake>0){sx=(Math.random()-.5)*B.shake;sy=(Math.random()-.5)*B.shake;B.shake*=.86;if(B.shake<.3)B.shake=0}
 const g0=c.createLinearGradient(0,0,0,GY);g0.addColorStop(0,Z.sky[0]);g0.addColorStop(1,Z.sky[1]);c.fillStyle=g0;c.fillRect(0,0,BW,BH);
 if(Z.kind==='ice'){c.globalCompositeOperation='lighter';for(let i=0;i<3;i++){c.strokeStyle='rgba('+(i===1?'120,255,200':'140,180,255')+','+(.15+Math.sin(t*.7+i)*.06)+')';c.lineWidth=BH*.06;c.beginPath();for(let x=0;x<=BW;x+=10)c.lineTo(x,BH*(.15+i*.05)+Math.sin(x*.02+t*.5+i)*BH*.04);c.stroke()}c.globalCompositeOperation='source-over'}
 if(Z.kind==='forest'){gl(c,'#fff8d0',BW*.82,BH*.18,BH*.25,.8)}
 c.save();c.translate(sx,sy);
 const par=(img,k)=>{const w=Lr.w,o=-((B.scroll*k)%w);c.drawImage(img,o,0,w,BH);c.drawImage(img,o+w,0,w,BH)};
 par(Lr.f,.15);par(Lr.m,.45);par(Lr.g,1);
 for(const a of B.amb){c.globalCompositeOperation='lighter';gl(c,a.c,a.x,a.y,a.s*3,Math.min(1,a.l)*.8);c.globalCompositeOperation='source-over'}
 if(B.dark>0){c.fillStyle='rgba(0,0,20,.45)';c.fillRect(-10,-10,BW+20,BH+20)}
 const m=B.mon;
 if(m){const s=BH*.36*m.sz;const al=m.dead?Math.max(0,1-m.dl*4):1;c.globalAlpha=al;drawMon(c,m,m.x,GY,s,t);c.globalAlpha=1;
  if(!m.dead){const bw=m.boss?BW*.5:s*1.1,bx2=m.boss?BW*.25:m.x-bw/2,by=m.boss?BH-22:GY-s*(m.k==='bat'||m.k==='eye'||m.k==='spirit'?1.35:1.15)-16;c.fillStyle='rgba(0,0,0,.6)';c.beginPath();c.roundRect(bx2-2,by-2,bw+4,m.boss?12:8,4);c.fill();const k=Math.max(0,m.hp/m.mx);c.fillStyle=m.boss?'#ff3a5a':'#ff5a5a';c.beginPath();c.roundRect(bx2,by,bw*k,m.boss?8:4,3);c.fill();
   c.font='900 '+(m.boss?12:10)+'px "Noto Sans KR"';c.textAlign='center';c.lineWidth=3;c.strokeStyle='rgba(0,0,0,.8)';const ny=m.boss?by-4:by-4,nx=m.boss?BW/2:m.x;const nm=m.n+(m.boss?'  '+fmt(m.hp)+'/'+fmt(m.mx):'');c.strokeText(nm,nx,ny);c.fillStyle=m.boss?'#ffd0d0':'#fff';c.fillText(nm,nx,ny)}}
 /* trail */
 const h=B.hero,tc=tierCol();if(h.mode!=='idle'&&B.trail.length>2){c.globalCompositeOperation='lighter';c.lineCap='round';for(let i=1;i<B.trail.length;i++){const a=B.trail[i-1],b=B.trail[i],k=i/B.trail.length;c.strokeStyle=tc.charAt(0)==='#'?tc:'#ffffff';c.globalAlpha=k*.7;c.lineWidth=BH*.05*k;c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.stroke()}c.globalAlpha=1;c.globalCompositeOperation='source-over'}
 drawPets(c,t);drawSword(c,h.x,h.y,swordLen(),best('w'),t,h.ang,RAGE>0,S.enh);if(S.enh>0){c.font='900 13px "Black Han Sans",sans-serif';c.textAlign='center';c.lineWidth=3;c.strokeStyle='rgba(0,0,0,.8)';const ec=S.enh>=30?'#ff9adf':S.enh>=20?'#ffd36a':S.enh>=10?'#ff9a5a':'#cfe4ff';c.strokeText('+'+S.enh,h.x,h.y-BH*.2);c.fillStyle=ec;c.fillText('+'+S.enh,h.x,h.y-BH*.2)}
 /* particles */
 c.globalCompositeOperation='lighter';for(const p of B.P){c.globalAlpha=Math.min(1,p.l*1.5);c.fillStyle=p.c;c.fillRect(p.x-p.s/2,p.y-p.s/2,p.s,p.s)}c.globalAlpha=1;
 for(const f of B.F){if(f.k==='slash'){c.save();c.translate(f.x,f.y);c.rotate(f.a);c.globalAlpha=f.l;c.fillStyle=f.c.charAt(0)==='#'?f.c:'#fff';const r=f.r*(1.2-f.l*.3);c.beginPath();c.arc(0,0,r,-1.2,1.2);c.arc(-r*.25,0,r*.85,1.1,-1.1,true);c.closePath();c.fill();c.fillStyle='#fff';c.beginPath();c.arc(0,0,r,-.9,.9);c.arc(-r*.12,0,r*.93,.85,-.85,true);c.closePath();c.fill();c.restore();c.globalAlpha=1}
  else if(f.k==='ring'){c.strokeStyle=f.c;c.globalAlpha=f.l;c.lineWidth=6*f.l;c.beginPath();c.arc(f.x,f.y,f.r*(1.2-f.l),0,TAU);c.stroke();c.globalAlpha=1}
  else if(f.k==='bolt'){c.globalAlpha=f.l;c.strokeStyle='#fff27a';c.lineWidth=10*f.l;c.lineJoin='round';c.beginPath();let x=f.x,y=0;c.moveTo(x,y);while(y<GY){y+=BH*.08;x=f.x+(Math.random()-.5)*BH*.12;c.lineTo(x,y)}c.stroke();c.strokeStyle='#fff';c.lineWidth=3*f.l;c.stroke();c.globalAlpha=1}}
 c.globalCompositeOperation='source-over';
 for(const f of B.F){if(f.k!=='num')continue;const k=1-f.l,sc=f.cr?(k<.15?1+(.15-k)*6:1):1;c.globalAlpha=Math.min(1,f.l*2.5);c.font='900 '+(f.s*sc)+'px "Black Han Sans",sans-serif';c.textAlign='center';c.lineWidth=4;c.strokeStyle='rgba(0,0,0,.85)';const y=f.y-k*BH*.12;if(f.cr){c.strokeText(f.t,f.x,y);c.fillStyle=f.c;c.fillText(f.t,f.x,y);c.font='900 11px "Noto Sans KR"';c.strokeText('치명타!',f.x,y-f.s*sc*.85);c.fillStyle='#ff7a3a';c.fillText('치명타!',f.x,y-f.s*sc*.85)}else{c.strokeText(f.t,f.x,y);c.fillStyle=f.c;c.fillText(f.t,f.x,y)}c.globalAlpha=1}
 c.restore();
 if(RAGE>0){c.fillStyle='rgba(255,40,20,'+(.08+Math.sin(t*10)*.04)+')';c.fillRect(0,0,BW,BH)}
 if(FL>0){c.fillStyle='rgba(255,255,230,'+FL+')';c.fillRect(0,0,BW,BH);FL*=.85;if(FL<.02)FL=0}
 /* boss timer bar */
 if(m&&m.boss&&!m.dead){$('bar').classList.add('boss');$('bar').firstChild.style.width=(Math.max(0,B.bossT)/30*100)+'%';$('stS').textContent='보스 제한시간 '+Math.ceil(B.bossT)+'초'}}

/* ================= UI ================= */
function bumpP(id){const p=$(id);p.classList.remove('bump');void p.offsetWidth;p.classList.add('bump')}
function toast(m){const t=$('toast');t.textContent=m;t.classList.add('on');clearTimeout(t._t);t._t=setTimeout(()=>t.classList.remove('on'),1900)}
function banner(t,s,col){const b=$('ban');b.className='';void b.offsetWidth;b.innerHTML=t+(s?'<small>'+s+'</small>':'');b.style.color=col;b.style.textShadow='0 3px 0 #000,0 0 22px '+col;b.className='on'}
function dot(t){const b=document.querySelector('.tab[data-t='+t+'] .dot');if(b&&TAB!==t)b.classList.add('on')}
function uiStage(){const z=zoneOf(S.stage),zi=Math.floor((S.stage-1)/20);$('stT').textContent=(zi+1)+'-'+(((S.stage-1)%20)+1)+'  ·  STAGE '+S.stage;$('stS').textContent=S.farm?z.n+' · 파밍 중 (보스 도전 가능)':z.n+' · 처치 '+S.kills+'/10';const bar=$('bar');bar.classList.remove('boss');bar.firstChild.style.width=(S.farm?100:S.kills/10*100)+'%';$('bossBtn').classList.toggle('on',S.farm)}
$('bossBtn').onclick=()=>{ac();S.farm=false;S.kills=10;if(B.mon&&!B.mon.dead&&!B.mon.boss){B.mon=null;B.spawnT=.2}uiStage()};
let HC={};
function hudU(force){const st=stats();const v=[fmt(S.gold),fmt(S.gem),S.soul,fmt(st.dps)];if(!force&&v.join('|')===HC.v)return;HC.v=v.join('|');$('gold').textContent=v[0];$('gem').textContent=v[1];$('soul').textContent=v[2];$('pS').style.display=S.soul>0||S.re>0?'flex':'none';$('dps').textContent=v[3];refreshPanel()}
function uiSkills(){const box=$('skills');if(!box.children.length){SK.forEach(s=>{const b=document.createElement('button');b.className='sk';b.dataset.k=s.k;b.innerHTML='<b>'+s.ic+'</b>'+s.n+'<div class="cd"></div><div class="ct"></div>';b.onclick=()=>{ac();if(S.max<s.st){toast(s.st+'스테이지에서 해금돼');return}useSkill(s.k)};box.appendChild(b)});const a=document.createElement('button');a.className='sk';a.id='auto';a.innerHTML='<b>🔁</b>자동 스킬';a.onclick=()=>{S.auto=!S.auto;uiSkills()};box.appendChild(a)}
 SK.forEach(s=>{const b=box.querySelector('[data-k='+s.k+']');const lock=S.max<s.st;b.classList.toggle('lock',lock);const k=lock?1:B.sk[s.k]/s.cd;b.querySelector('.cd').style.height=(k*100)+'%';b.querySelector('.ct').textContent=lock?'🔒'+s.st:B.sk[s.k]>0?Math.ceil(B.sk[s.k]):'';b.classList.toggle('act',s.k==='rage'&&RAGE>0)});$('auto').classList.toggle('on',S.auto)}
/* ---- panel ---- */
let TAB='up',MUL=1;
document.querySelectorAll('.tab').forEach(b=>b.onclick=()=>{TAB=b.dataset.t;document.querySelectorAll('.tab').forEach(x=>x.classList.toggle('on',x===b));b.querySelector('.dot').classList.remove('on');renderPanel()});
function buyN(u,n){let L=S.lv[u.k],c=0,k=0;const mx=u.max||1e9;while(k<n&&L<mx){const cc=u.cost(L);if(n>=1e6&&c+cc>S.gold)break;c+=cc;L++;k++}return {c:c,k:k}}
function renderPanel(){const p=$('panel');p.innerHTML='';if(TAB==='pet'){renderPet(p);return}if(TAB==='forge'){renderForge(p);return}if(TAB==='quest'){renderQuest(p);return}if(TAB==='rank'){renderRank(p);return}
 if(TAB==='up'){const mb=document.createElement('div');mb.className='mul';mb.innerHTML='<span style="opacity:.7">구매 단위</span>';[[1,'x1'],[10,'x10'],[1e6,'MAX']].forEach(o=>{const b=document.createElement('button');b.textContent=o[1];b.className=MUL===o[0]?'on':'';b.onclick=()=>{MUL=o[0];renderPanel()};mb.appendChild(b)});p.appendChild(mb);
  UPG.forEach(u=>{const r=document.createElement('div');r.className='ur';const L=S.lv[u.k],mx=u.max&&L>=u.max;r.innerHTML='<div class="ic">'+u.ic+'</div><div class="tx"><b>'+u.n+'</b> <span class="lv">Lv.'+L+'</span><br>'+u.f(u.val(L))+(mx?' (최대)':' <span class="nx">→ '+u.f(u.val(L+Math.max(1,buyN(u,MUL).k)))+'</span>')+'</div>';const b=document.createElement('button');b.className='bb';b.dataset.u=u.k;b.onclick=()=>{const o=buyN(u,MUL);if(!o.k||o.c>S.gold)return;S.gold-=o.c;S.lv[u.k]+=o.k;sfx('buy');const rr=b.getBoundingClientRect();hudU(true);renderPanel()};r.appendChild(b);p.appendChild(r)});
  const n=document.createElement('div');n.className='note';n.innerHTML='💡 공격력이 제일 중요하고, 치명타랑 공속은 곱으로 붙어서 후반에 커져.<br>보스를 30초 안에 못 잡으면 파밍 모드가 돼. 강해진 다음 👑 보스 도전!';p.appendChild(n);refreshPanel();return}
 if(TAB==='gear'){const sl=document.createElement('div');sl.className='slots';SLOTS.forEach(s=>{const b=best(s.k),d=document.createElement('div');d.className='slot g'+(b<0?0:b);d.appendChild(itemIcon(s.k,b,64));d.insertAdjacentHTML('beforeend','<b style="color:'+(b<0?'#888':GCOL[b])+'">'+(b<0?'없음':GR[b])+' '+s.n+'</b><span>'+s.st+' <i>+'+(b<0?0:s.v[b])+'%</i></span>');sl.appendChild(d)});p.appendChild(sl);
  const ga=document.createElement('div');ga.className='gacha';const g1=document.createElement('button');g1.className='bb gem';g1.innerHTML='장비 뽑기 1회<small>💎 50</small>';g1.onclick=()=>gacha(1);const g2=document.createElement('button');g2.className='bb gem';g2.innerHTML='장비 뽑기 11회<small>💎 500</small>';g2.onclick=()=>gacha(11);g1.id='g1';g2.id='g2';ga.append(g1,g2);p.appendChild(ga);
  const iv=document.createElement('div');iv.className='inv';iv.innerHTML='<div></div>'+GR.map((g,i)=>'<div class="h" style="color:'+GCOL[i]+'">'+g+'</div>').join('');SLOTS.forEach(s=>{iv.insertAdjacentHTML('beforeend','<div style="font-weight:900">'+s.ic+' '+s.n+'</div>'+S.inv[s.k].map(n=>'<div class="c'+(n?'':' z')+'">'+n+'</div>').join(''))});p.appendChild(iv);
  const mg=document.createElement('button');mg.className='bb';mg.style.width='100%';mg.textContent='⚒️ 일괄 합성 (같은 등급 3개 → 상위 1개)';mg.onclick=()=>{let n=0,top=-1;SLOTS.forEach(s=>{for(let g=0;g<5;g++){while(S.inv[s.k][g]>=3){S.inv[s.k][g]-=3;S.inv[s.k][g+1]++;n++;top=Math.max(top,g+1)}}});if(!n){toast('합성할 장비가 없어');return}sfx(top>=4?'rare':'buy');toast('합성 '+n+'회 완료! 최고 '+GR[top]);save();hudU(true);renderPanel()};p.appendChild(mg);
  const n=document.createElement('div');n.className='note';n.style.marginTop='8px';n.innerHTML='확률: '+GR.map((g,i)=>g+' '+ODDS[i]+'%').join(' · ')+'<br>💎는 보스 처치로 얻고, 10스테이지마다 첫 돌파 보너스 +50. 각 부위 최고 등급이 자동 장착돼.';p.appendChild(n);refreshPanel();return}
 if(TAB==='re'){const can=S.max>=40,gain=soulGain();p.innerHTML='<div class="ur" style="flex-direction:column;align-items:stretch;text-align:center;padding:16px"><div style="font-size:44px">👻</div><b style="font-size:18px">환생</b><div class="note" style="opacity:.85;margin:6px 0">스테이지·골드·강화 레벨을 초기화하고 <b>영혼</b>을 얻어.<br>영혼 1개당 공격력·골드 <b>+10%</b> 영구 증가 (장비·💎는 유지)</div><div style="font-size:14px">현재 영혼 👻 '+S.soul+' → 배율 x'+soulM().toFixed(1)+'</div><div style="font-size:14px;margin:4px 0 10px">최고 스테이지 '+S.max+' · 환생하면 <b style="color:#ff9adf">👻 +'+gain+'</b></div></div>';const b=document.createElement('button');b.className='bb soul';b.style.cssText='width:100%;padding:14px;font-size:16px';b.textContent=can?'👻 환생하기 (+'+gain+')':'40스테이지부터 환생 가능 (현재 최고 '+S.max+')';b.disabled=!can;b.onclick=()=>{if(!can)return;confirmOv('정말 환생할까?','스테이지 1부터 다시 시작하지만 영혼 👻 +'+gain+'으로 훨씬 강해져',()=>{S.soul+=gain;S.re++;S.stage=1;S.max=1;S.kills=0;S.farm=false;S.gold=0;for(const k in S.lv)S.lv[k]=0;B.mon=null;B.spawnT=.5;sfx('myth');banner('REBIRTH','영혼 x'+soulM().toFixed(1),'#ff9adf');flashB(1);save();uiStage();hudU(true);renderPanel()})};p.appendChild(b);return}}
function refreshPanel(){if(TAB==='up'){document.querySelectorAll('#panel .bb[data-u]').forEach(b=>{const u=UPG.find(x=>x.k===b.dataset.u),o=buyN(u,MUL);const mx=u.max&&S.lv[u.k]>=u.max;if(mx){b.disabled=true;b.innerHTML='MAX';return}const k=Math.max(1,o.k),c=o.k?o.c:u.cost(S.lv[u.k]);b.disabled=c>S.gold||!o.k;b.innerHTML='🪙 '+fmt(c)+'<small>+'+k+'레벨</small>'})}
 if(TAB==='forge')refreshForge();if(TAB==='gear'){const a=$('g1'),b=$('g2');if(a)a.disabled=S.gem<50;if(b)b.disabled=S.gem<500}
 if(questReady())dot('quest');let up=false;UPG.forEach(u=>{if(!(u.max&&S.lv[u.k]>=u.max)&&u.cost(S.lv[u.k])<=S.gold)up=true});if(up)dot('up')}
const soulGain=()=>S.max<40?0:Math.floor(Math.pow(S.max-30,1.5)/3);
function confirmOv(t,s,fn){const o=$('ov');o.innerHTML='<h2>'+t+'</h2><div style="opacity:.8">'+s+'</div>';const r=document.createElement('div');r.style.cssText='display:flex;gap:8px';const y=document.createElement('button');y.className='bigb';y.textContent='확인';y.onclick=()=>{o.classList.remove('on');fn()};const n=document.createElement('button');n.className='bigb';n.style.background='#3a3456';n.style.color='#fff';n.textContent='취소';n.onclick=()=>o.classList.remove('on');r.append(y,n);o.appendChild(r);o.classList.add('on')}
/* ---- items ---- */
function itemIcon(k,g,sz){const c=document.createElement('canvas');c.width=c.height=sz*2;const x=c.getContext('2d');x.scale(2,2);const col=g<0?'#555':GCOL[g];const bg=x.createRadialGradient(sz/2,sz/2,0,sz/2,sz/2,sz*.6);bg.addColorStop(0,g<0?'#222':col+'55');bg.addColorStop(1,'#00000000');x.fillStyle=bg;x.fillRect(0,0,sz,sz);
 if(k==='w'){drawSword(x,sz/2,sz/2,sz*.95,Math.max(0,g),1.2,-Math.PI/4,false);if(g<0){x.globalAlpha=.6;x.fillStyle='#000';x.fillRect(0,0,sz,sz)}}
 else{x.font=(sz*.55)+'px serif';x.textAlign='center';x.textBaseline='middle';if(g>=0)gl(x,col,sz/2,sz/2,sz*.45,.6);x.globalAlpha=g<0?.3:1;x.fillText(SLOTS.find(s=>s.k===k).ic,sz/2,sz/2+2);x.globalAlpha=1}
 return c}
function rollGrade(boost){const o=ODDS.map((p,i)=>p*Math.pow(1+(boost||0),i));let t=0;o.forEach(v=>t+=v);let r=Math.random()*t;for(let i=0;i<6;i++){r-=o[i];if(r<=0)return i}return 0}
function gacha(n){ac();const cost=n===1?50:500;if(S.gem<cost){toast('💎 부족 · 보스를 잡아 모으자');return}S.gem-=cost;S.tot.gacha+=n;qAdd('gacha',n);const res=[];for(let i=0;i<n;i++){const sl=SLOTS[Math.floor(Math.random()*4)].k,g=rollGrade(0);res.push([sl,g]);S.inv[sl][g]++}if(n===11&&!res.some(r=>r[1]>=2)){const i=Math.floor(Math.random()*11);S.inv[res[i][0]][res[i][1]]--;res[i][1]=2;S.inv[res[i][0]][2]++}save();hudU(true);
 const top=Math.max(...res.map(r=>r[1]));const o=$('ov');o.innerHTML='<h2>장비 획득!</h2>';const gr=document.createElement('div');gr.className='gres';if(n===1)gr.style.gridTemplateColumns='120px';o.appendChild(gr);
 res.sort((a,b)=>a[1]-b[1]).forEach((r,i)=>{const d=document.createElement('div');d.className='gc g'+r[1];if(n===1){d.style.width='120px';d.style.height='150px'}d.appendChild(itemIcon(r[0],r[1],n===1?90:56));if(n===1){d.lastChild.style.width='90px';d.lastChild.style.height='90px'}d.insertAdjacentHTML('beforeend','<span style="color:'+GCOL[r[1]]+'">'+GR[r[1]]+'</span><span>'+SLOTS.find(s=>s.k===r[0]).n+'</span>');gr.appendChild(d);const dl=i*120+(r[1]>=4?400:0);setTimeout(()=>{d.classList.add('show');sfx(r[1]>=5?'myth':r[1]>=4?'rare':'flip');if(r[1]>=4){flashB(.6);vib([40,30,80]);const rr=d.getBoundingClientRect();bigBurst(rr.left+rr.width/2,rr.top+rr.height/2,r[1])}},dl)});
 const b=document.createElement('button');b.className='bigb';b.textContent='확인';b.onclick=()=>{o.classList.remove('on');renderPanel()};o.appendChild(b);o.classList.add('on');if(top>=4)setTimeout(()=>banner(top===5?'✦ 신화 ✦':'전설 등장!','','#ffe066'),res.length*120)}
function bigBurst(x,y,g){const cols=g===5?['#ff5ab0','#ffd36a','#5affc0','#5ab4ff','#fff']:['#ffd36a','#fff3b0','#fff'];for(let i=0;i<50;i++){const a=Math.random()*TAU,v=150+Math.random()*350;CO.push({x:x,y:y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:0,d:9,sp:1,c:cols[i%cols.length]})}}
/* override coin draw for sparks */
const _sc=stepCoins;
/* ---- offline ---- */
let HIDE_AT=0;
function offline(){const now=Date.now(),from=HIDE_AT||S.last||now;HIDE_AT=0;last=0;catchUp((now-from)/1000,true)}
function catchUp(sec,pop){sec=Math.min(8*3600,sec);if(!(sec>=3))return;const st=stats();if(!(st.dps>0))return;const s0=S.stage;let t=sec,gold=0,kills=0,bosses=0,gems=0,drops=[],g=0;const OVH=.65;
 while(t>0&&g++<100000){const hp=hpOf(S.stage);
  if(!S.farm&&S.kills>=10){const tk=hp*9/st.dps+OVH;if(tk<=30+OVH){if(t<tk)break;t-=tk;gold+=goldOf(S.stage)*12*st.gm;kills++;bosses++;const fc=!S.cl[S.stage];S.cl[S.stage]=1;let gm=5+Math.floor(S.stage/10)*2;if(fc&&S.stage%10===0)gm+=50;gems+=gm;if(fc&&Math.random()<.3){const sl=SLOTS[Math.floor(Math.random()*4)].k,gr=rollGrade(Math.min(2,S.stage/40));S.inv[sl][gr]++;drops.push(GR[gr]+' '+SLOTS.find(x=>x.k===sl).n)}S.stage++;S.max=Math.max(S.max,S.stage);S.best=Math.max(S.best||1,S.max);S.kills=0}else{t-=Math.min(t,30+OVH);S.farm=true;S.kills=0}}
  else{const tk=hp/st.dps+OVH;if(S.farm){const n=Math.floor(t/tk);kills+=n;gold+=n*goldOf(S.stage)*st.gm;t=0}else{const need=10-S.kills,n=Math.min(need,Math.floor(t/tk));kills+=n;gold+=n*goldOf(S.stage)*st.gm;S.kills+=n;t-=n*tk;if(n<need)break}}}
 S.gold+=gold;S.gem+=gems;S.tot.kills+=kills;S.tot.boss+=bosses;qAdd('kills',kills);qAdd('boss',bosses);B.mon=null;B.spawnT=.3;S.last=Date.now();save();cloudSave(true);rankPush(true);uiStage();hudU(true);renderPanel();
 if(!pop||sec<20){if(kills)toast('자리 비운 동안 '+kills+'마리 처치 · 🪙 +'+fmt(gold));return}
 const h=Math.floor(sec/3600),m=Math.floor(sec%3600/60),ss=Math.floor(sec%60);const o=$('ov');o.innerHTML='<div style="font-size:52px">💤</div><h2>방치 보상</h2><div style="opacity:.8">'+(h?h+'시간 ':'')+(m?m+'분 ':'')+(h?'':ss+'초 ')+'동안 마검이 혼자 사냥했어</div><div style="font-family:Black Han Sans;font-size:32px;color:#ffe066;text-shadow:0 0 16px #ffaa1a">🪙 +'+fmt(gold)+'</div><div style="font-size:14px;line-height:1.8">⚔️ 몬스터 '+fmt(kills)+'마리 · 👑 보스 '+bosses+'마리'+(S.stage>s0?'<br>📈 스테이지 '+s0+' → <b style="color:#7affa0">'+S.stage+'</b>':'')+(gems?'<br>💎 +'+gems:'')+(drops.length?'<br>🎁 '+drops.join(', '):'')+(S.farm?'<br><span style="color:#ff9a9a">보스에 막혀서 파밍 중 · 강화하고 👑 보스 도전!</span>':'')+'</div>';const b=document.createElement('button');b.className='bigb';b.textContent='받기';b.onclick=()=>{o.classList.remove('on');sfx('clear');coins(BW/2,BH/2,20)};o.appendChild(b);o.classList.add('on')}
/* gps tracking */
let gpsT=0;function trackGps(dt){gpsT+=dt;if(gpsT>=10){const r=(S._gold||0)/gpsT;S.gps=S.gps?S.gps*.7+r*.3:r;S._gold=0;gpsT=0}}

/* ================= PETS ================= */
const PETS=[['p1','반딧불 정령','orb','#d8ff6a',0,'gold',10],['p2','물방울','drop','#5ab4ff',0,'cd',15],['p3','새싹 요정','fairy','#7aff8a',0,'atk',5],['p4','불여우','fox','#ff8a3a',1,'atk',10],['p5','번개 참새','bird','#ffe23a',1,'sp',5],['p6','돌거북','turtle','#c8a070',1,'gold',25],['p7','서리 나비','moth','#8ae8ff',2,'cd',40],['p8','그림자 박쥐','bat','#b06aff',2,'cc',3],['p9','별고래','whale','#7a8aff',3,'gold',60],['p10','폭풍 그리폰','bird','#5affd0',3,'sp',12],['p11','황금 용','dragon','#ffc23a',4,'atk',50],['p12','불사조','phoenix','#ff5a3a',5,'atk',120]];
const PST={gold:'골드',cd:'치명 피해',atk:'공격력',sp:'공격 속도',cc:'치명 확률'};
const P_DMG=[15,30,60,120,250,500],PODDS=[45,30,15,7,2.5,.5];
const pLv=id=>Math.min(10,S.pets[id]||0);
function petPass(){const o={gold:0,cd:0,atk:0,sp:0,cc:0};for(const p of PETS){const l=pLv(p[0]);if(l)o[p[5]]+=p[6]*(1+.2*(l-1))}return o}
function petDps(atk){let d=0;for(const id of S.peq){const p=PETS.find(x=>x[0]===id),l=pLv(id);if(p&&l)d+=atk*P_DMG[p[4]]/100*(1+.25*(l-1))}return d}
function drawPet(c,k,col,x,y,s,t,g){c.save();c.translate(x,y);const C2=g===5?hsl((t*90)%360,100,65):col;gl(c,g===5?'#ff9adf':col,0,0,s*1.1,.5+g*.07);
 const OL='#1a1024',r=s*.5,f=Math.sin(t*14+x);c.lineWidth=Math.max(1.3,s*.06);c.strokeStyle=OL;c.lineJoin='round';
 const body=rr=>{const gr=c.createRadialGradient(-rr*.3,-rr*.35,rr*.1,0,0,rr*1.1);gr.addColorStop(0,'#fff');gr.addColorStop(.3,C2);gr.addColorStop(1,shade(col,-.4));return gr};
 const eyes=(rr,dx,dy)=>{dx=dx||0;c.fillStyle=OL;c.beginPath();c.ellipse(dx-rr*.32,dy,rr*.11,rr*.15,0,0,TAU);c.ellipse(dx+rr*.32,dy,rr*.11,rr*.15,0,0,TAU);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(dx-rr*.35,dy-rr*.06,rr*.045,0,TAU);c.arc(dx+rr*.29,dy-rr*.06,rr*.045,0,TAU);c.fill();c.fillStyle='rgba(255,110,150,.55)';c.beginPath();c.ellipse(dx-rr*.55,dy+rr*.2,rr*.12,rr*.07,0,0,TAU);c.ellipse(dx+rr*.55,dy+rr*.2,rr*.12,rr*.07,0,0,TAU);c.fill()};
 const wing=(dir,len,h,fill,ang)=>{c.save();c.scale(dir,1);c.rotate(ang||0);c.beginPath();c.moveTo(r*.4,0);c.quadraticCurveTo(r*.9+len*.4,-h,r*.4+len,-h*.6);c.quadraticCurveTo(r*.6+len*.5,h*.2,r*.4,r*.25);c.closePath();c.fillStyle=fill;c.fill();c.stroke();c.restore()};
 switch(k){
 case'orb':c.beginPath();c.arc(0,0,r,0,TAU);c.fillStyle=body(r);c.fill();c.stroke();for(let i=0;i<3;i++){const a=t*3+i*2.1;gl(c,'#ffff9a',Math.cos(a)*r*1.4,Math.sin(a)*r*1.4,r*.3,.9)}eyes(r,0,0);break;
 case'drop':c.beginPath();c.moveTo(0,-r*1.35);c.bezierCurveTo(r*.3,-r*.8,r*1.05,-r*.2,r*.95,r*.25);c.arc(0,r*.2,r*.95,0,Math.PI);c.bezierCurveTo(-r*1.05,-r*.2,-r*.3,-r*.8,0,-r*1.35);c.closePath();c.fillStyle=body(r);c.fill();c.stroke();eyes(r,0,r*.2);break;
 case'fairy':{c.globalAlpha=.8;const sx=.6+Math.abs(f)*.4;c.save();c.scale(sx,1);[-1,1].forEach(d=>{c.beginPath();c.ellipse(d*r*.95,-r*.5,r*.75,r*.5,d*.5,0,TAU);c.fillStyle='rgba(200,255,210,.7)';c.fill();c.stroke();c.beginPath();c.ellipse(d*r*.8,r*.35,r*.45,r*.3,-d*.4,0,TAU);c.fill();c.stroke()});c.restore();c.globalAlpha=1;c.beginPath();c.arc(0,0,r*.7,0,TAU);c.fillStyle=body(r*.7);c.fill();c.stroke();c.fillStyle='#4ad04a';c.beginPath();c.ellipse(r*.15,-r*.85,r*.3,r*.13,-.6,0,TAU);c.fill();c.stroke();eyes(r*.7,0,0);break}
 case'fox':gl(c,'#ff6a1a',-r*1.1,r*.2,r*.8,.9);c.fillStyle='#ffb050';c.beginPath();c.ellipse(-r*1,r*.2,r*.6,r*.3,-.5+f*.15,0,TAU);c.fill();c.stroke();[-1,1].forEach(d=>{c.beginPath();c.moveTo(d*r*.25,-r*.65);c.lineTo(d*r*.7,-r*1.35);c.lineTo(d*r*.85,-r*.45);c.fillStyle=C2;c.fill();c.stroke()});c.beginPath();c.arc(0,0,r*.9,0,TAU);c.fillStyle=body(r);c.fill();c.stroke();c.fillStyle='#fff';c.beginPath();c.ellipse(0,r*.35,r*.45,r*.3,0,0,TAU);c.fill();eyes(r,0,-r*.05);c.fillStyle=OL;c.beginPath();c.arc(0,r*.2,r*.07,0,TAU);c.fill();break;
 case'bird':wing(-1,r*1.3,r*.9,shade(col,-.15),f*.5);wing(1,r*1.3,r*.9,shade(col,-.15),f*.5);c.beginPath();c.arc(0,0,r*.85,0,TAU);c.fillStyle=body(r);c.fill();c.stroke();c.fillStyle=C2;c.beginPath();c.moveTo(-r*.1,-r*.8);c.lineTo(r*.05,-r*1.3);c.lineTo(r*.25,-r*.75);c.fill();c.stroke();c.fillStyle='#ff9a2a';c.beginPath();c.moveTo(r*.7,r*.05);c.lineTo(r*1.15,r*.2);c.lineTo(r*.7,r*.35);c.fill();c.stroke();eyes(r,r*.1,-r*.05);break;
 case'turtle':c.fillStyle='#8a9a5a';[-.6,.6].forEach(dx=>{c.beginPath();c.ellipse(dx*r,r*.55,r*.22,r*.15,0,0,TAU);c.fill();c.stroke()});c.beginPath();c.arc(r*.95,-r*.05,r*.42,0,TAU);c.fillStyle='#b8c87a';c.fill();c.stroke();c.beginPath();c.moveTo(-r*1.05,r*.45);c.quadraticCurveTo(-r*1.1,-r*.95,0,-r*.95);c.quadraticCurveTo(r*1.1,-r*.95,r*1.05,r*.45);c.closePath();c.fillStyle=body(r);c.fill();c.stroke();c.strokeStyle='rgba(26,16,36,.5)';c.beginPath();c.moveTo(-r*.35,-r*.5);c.lineTo(r*.35,-r*.5);c.lineTo(r*.55,0);c.lineTo(r*.3,r*.35);c.lineTo(-r*.3,r*.35);c.lineTo(-r*.55,0);c.closePath();c.stroke();c.strokeStyle=OL;eyes(r*.42,r*.95,-r*.1);break;
 case'moth':{const sx=.55+Math.abs(f)*.45;c.save();c.scale(sx,1);c.globalAlpha=.9;[-1,1].forEach(d=>{c.beginPath();c.moveTo(0,0);c.bezierCurveTo(d*r*1.4,-r*1.6,d*r*2,-r*.2,d*r*.3,0);c.fillStyle=C2;c.fill();c.stroke();c.beginPath();c.moveTo(0,0);c.bezierCurveTo(d*r*1.3,r*.3,d*r*1.1,r*1.2,d*r*.2,r*.3);c.fillStyle=shade(col,-.2);c.fill();c.stroke();gl(c,'#ffffff',d*r*.9,-r*.6,r*.25,.8)});c.restore();c.globalAlpha=1;c.beginPath();c.ellipse(0,0,r*.35,r*.6,0,0,TAU);c.fillStyle=body(r*.5);c.fill();c.stroke();c.beginPath();c.moveTo(-r*.1,-r*.55);c.quadraticCurveTo(-r*.4,-r*1.1,-r*.5,-r*1.05);c.moveTo(r*.1,-r*.55);c.quadraticCurveTo(r*.4,-r*1.1,r*.5,-r*1.05);c.stroke();eyes(r*.5,0,-r*.2);break}
 case'bat':wing(-1,r*1.2,r*.7,shade(col,-.3),f*.4);wing(1,r*1.2,r*.7,shade(col,-.3),f*.4);[-1,1].forEach(d=>{c.beginPath();c.moveTo(d*r*.3,-r*.6);c.lineTo(d*r*.6,-r*1.2);c.lineTo(d*r*.75,-r*.4);c.fillStyle=C2;c.fill();c.stroke()});c.beginPath();c.arc(0,0,r*.8,0,TAU);c.fillStyle=body(r);c.fill();c.stroke();eyes(r,0,-r*.05);break;
 case'whale':c.beginPath();c.moveTo(-r*1,0);c.lineTo(-r*1.6,-r*.5+f*r*.1);c.lineTo(-r*1.5,r*.4+f*r*.1);c.closePath();c.fillStyle=shade(col,-.2);c.fill();c.stroke();c.beginPath();c.ellipse(0,0,r*1.15,r*.75,0,0,TAU);c.fillStyle=body(r);c.fill();c.stroke();c.fillStyle='#e8f0ff';c.beginPath();c.ellipse(r*.1,r*.35,r*.8,r*.3,0,0,Math.PI);c.fill();for(let i=0;i<4;i++)gl(c,'#ffffff',-r*.5+i*r*.3,-r*.35+((i%2)*r*.2),r*.12,.9);gl(c,'#9ae0ff',r*.3,-r*1.1-Math.abs(f)*r*.2,r*.3,.9);eyes(r*.8,r*.45,-r*.05);break;
 case'dragon':gl(c,'#ffd36a',0,0,r*1.6,.4);wing(-1,r*1.2,r*1,shade(col,-.25),-.3+f*.3);wing(1,r*1.2,r*1,shade(col,-.25),-.3+f*.3);c.beginPath();c.arc(0,0,r*.85,0,TAU);c.fillStyle=body(r);c.fill();c.stroke();c.fillStyle='#fff3c0';[-1,1].forEach(d=>{c.beginPath();c.moveTo(d*r*.35,-r*.7);c.quadraticCurveTo(d*r*.75,-r*1.25,d*r*.55,-r*1.45);c.quadraticCurveTo(d*r*.45,-r*1.05,d*r*.1,-r*.8);c.fill();c.stroke()});eyes(r,0,-r*.05);break;
 case'phoenix':c.globalCompositeOperation='lighter';for(let i=0;i<7;i++){const a=Math.PI*.55+i*.12+Math.sin(t*4+i)*.05;gl(c,i%2?'#ffd36a':'#ff5a1a',Math.cos(a)*r*1.6,Math.sin(a)*r*1.5,r*.5,.8)}[-1,1].forEach(d=>{for(let i=0;i<5;i++){const a=-Math.PI/2+d*(.6+i*.25)+f*.15*d;gl(c,i%2?'#ffb040':'#ff3a1a',Math.cos(a)*r*1.4,Math.sin(a)*r*1.2,r*.55,.85)}});c.globalCompositeOperation='source-over';c.beginPath();c.arc(0,0,r*.8,0,TAU);c.fillStyle=body(r);c.fill();c.stroke();c.fillStyle='#ffd36a';for(let i=-1;i<=1;i++){c.beginPath();c.moveTo(i*r*.2,-r*.7);c.lineTo(i*r*.35,-r*1.3);c.lineTo(i*r*.2+r*.12,-r*.75);c.fill()}c.fillStyle='#ffb02a';c.beginPath();c.moveTo(r*.7,0);c.lineTo(r*1.1,r*.12);c.lineTo(r*.7,r*.25);c.fill();c.stroke();eyes(r,r*.05,-r*.05);break}
 c.restore()}
const PJ=[];let PTM=[0,0,0];
function petHome(i){const ang=[2.5,3.5,4.4][i],h=B.hero;const hx0=hx(),hy0=hy();return [hx0+Math.cos(ang)*BH*.24,hy0+Math.sin(ang)*BH*.2+Math.sin(performance.now()/400+i*2)*BH*.025]}
function petStep(dt){const m=B.mon,st=null;S.peq.forEach((id,i)=>{const p=PETS.find(x=>x[0]===id);if(!p||!pLv(id))return;PTM[i]=(PTM[i]||0)+dt;if(PTM[i]>=1&&m&&!m.dead&&!B.walk){PTM[i]=0;const h=petHome(i),c=monCenter(m);const atk=stats().atk,d=atk*P_DMG[p[4]]/100*(1+.25*(pLv(id)-1));PJ.push({x:h[0],y:h[1],col:p[3],d:d,g:p[4]})}});
 for(const q of PJ){const m2=B.mon;if(!m2||m2.dead){q.done=1;continue}const c=monCenter(m2),dx=c[0]-q.x,dy=c[1]-q.y,dd=Math.hypot(dx,dy),v=BW*1.6*dt;if(dd<=v+6){q.done=1;m2.hp-=q.d;m2.hw=.06;burst(c[0],c[1],[q.col,'#fff'],5,2.5);B.F.push({k:'num',x:c[0]+(Math.random()-.5)*BH*.2,y:c[1]-BH*.05,t:fmt(q.d),c:q.col,s:13,l:1});if(m2.hp<=0)killMon()}else{q.x+=dx/dd*v;q.y+=dy/dd*v}}
 for(let i=PJ.length-1;i>=0;i--)if(PJ[i].done)PJ.splice(i,1)}
function drawPets(c,t){S.peq.forEach((id,i)=>{const p=PETS.find(x=>x[0]===id);if(!p||!pLv(id))return;const h=petHome(i);drawPet(c,p[2],p[3],h[0],h[1],BH*.11,t,p[4])});c.globalCompositeOperation='lighter';for(const q of PJ){gl(c,q.col,q.x,q.y,BH*.05,1);c.fillStyle='#fff';c.beginPath();c.arc(q.x,q.y,2.5,0,TAU);c.fill()}c.globalCompositeOperation='source-over'}
function petIcon(p,sz,lock){const c=document.createElement('canvas');c.width=c.height=sz*2;const x=c.getContext('2d');x.scale(2,2);if(lock){x.globalAlpha=.25;x.filter='brightness(0)'}drawPet(x,p[2],p[3],sz/2,sz/2+2,sz*.42,1.3,p[4]);return c}
function rollPet(){let r=Math.random()*100,g=0;for(;g<5;g++){r-=PODDS[g];if(r<=0)break}const L=PETS.filter(p=>p[4]===g);return L[Math.floor(Math.random()*L.length)]}
function petGacha(n){ac();const cost=n===1?100:1000;if(S.gem<cost){toast('💎 부족');return}S.gem-=cost;S.tot.pg+=n;qAdd('pg',n);const res=[];for(let i=0;i<n;i++){const p=rollPet();const nw=!S.pets[p[0]];S.pets[p[0]]=(S.pets[p[0]]||0)+1;res.push([p,nw])}if(!S.peq.length)S.peq=[res[0][0][0]];save();hudU(true);
 const o=$('ov');o.innerHTML='<h2>동료 소환!</h2>';const gr=document.createElement('div');gr.className='gres';if(n===1)gr.style.gridTemplateColumns='120px';o.appendChild(gr);
 res.sort((a,b)=>a[0][4]-b[0][4]).forEach((r,i)=>{const p=r[0],d=document.createElement('div');d.className='gc g'+p[4];if(n===1){d.style.width='120px';d.style.height='150px'}const ic=petIcon(p,n===1?90:56);if(n===1){ic.style.width='90px';ic.style.height='90px'}d.appendChild(ic);d.insertAdjacentHTML('beforeend','<span style="color:'+GCOL[p[4]]+'">'+GR[p[4]]+(r[1]?' NEW':'')+'</span><span>'+p[1]+'</span>');gr.appendChild(d);setTimeout(()=>{d.classList.add('show');sfx(p[4]>=5?'myth':p[4]>=4?'rare':'flip');if(p[4]>=4){flashB(.6);vib([40,30,80]);const rr=d.getBoundingClientRect();bigBurst(rr.left+rr.width/2,rr.top+rr.height/2,p[4])}},i*120+(p[4]>=4?400:0))});
 const b=document.createElement('button');b.className='bigb';b.textContent='확인';b.onclick=()=>{o.classList.remove('on');renderPanel()};o.appendChild(b);o.classList.add('on')}
function renderPet(p){const pp=petPass();p.insertAdjacentHTML('beforeend','<div class="note" style="opacity:.85;margin-bottom:8px">동료는 <b>최대 3마리</b> 데리고 다니면서 같이 싸워. 데려가지 않아도 <b>보유 효과</b>는 전부 적용돼. 중복으로 뽑으면 레벨 업 (최대 Lv.10)<br>보유 효과 합계: 공격력 +'+Math.round(pp.atk)+'% · 치명 피해 +'+Math.round(pp.cd)+'% · 치명 확률 +'+pp.cc.toFixed(1)+'%p · 공속 +'+Math.round(pp.sp)+'% · 골드 +'+Math.round(pp.gold)+'%</div>');
 const ga=document.createElement('div');ga.className='gacha';const g1=document.createElement('button');g1.className='bb gem';g1.innerHTML='동료 소환 1회<small>💎 100</small>';g1.onclick=()=>petGacha(1);g1.disabled=S.gem<100;const g2=document.createElement('button');g2.className='bb gem';g2.innerHTML='동료 소환 11회<small>💎 1000</small>';g2.onclick=()=>petGacha(11);g2.disabled=S.gem<1000;ga.append(g1,g2);p.appendChild(ga);
 const g=document.createElement('div');g.className='pgrid';PETS.forEach(pt=>{const l=pLv(pt[0]),eq=S.peq.includes(pt[0]),d=document.createElement('div');d.className='pc g'+pt[4]+(eq?' eq':'')+(l?'':' lk');d.appendChild(petIcon(pt,58,!l));d.insertAdjacentHTML('beforeend','<b style="color:'+GCOL[pt[4]]+'">'+(l?pt[1]:'???')+'</b><span>'+(l?'Lv.'+l+(S.pets[pt[0]]>10?' (MAX)':'')+' · 공격 '+Math.round(P_DMG[pt[4]]*(1+.25*(l-1)))+'%':GR[pt[4]])+'</span><span class="ps">'+PST[pt[5]]+' +'+(pt[6]*(1+.2*(Math.max(1,l)-1))).toFixed(pt[5]==='cc'?1:0)+(pt[5]==='cc'?'%p':'%')+'</span>'+(eq?'<i class="eqb">출전</i>':''));if(l)d.onclick=()=>{if(eq)S.peq=S.peq.filter(x=>x!==pt[0]);else{if(S.peq.length>=3){toast('최대 3마리! 하나 빼고 넣어줘');return}S.peq.push(pt[0])}sfx('buy');save();renderPet2()};g.appendChild(d)});p.appendChild(g);
 p.insertAdjacentHTML('beforeend','<div class="note" style="margin-top:8px">확률: '+GR.map((x,i)=>x+' '+PODDS[i]+'%').join(' · ')+'</div>')}
function renderPet2(){renderPanel();hudU(true)}

/* ================= FORGE (강화 도박) ================= */
const ER=[100,100,95,95,90,85,80,75,70,65,60,55,50,45,40,35,32,30,27,25,22,20,18,16,14,12,10,8,6,5];
function enhMult(l){return (1+.1*l)*(l>=10?1.5:1)*(l>=15?1.5:1)*(l>=20?2:1)*(l>=25?2:1)*(l>=30?2:1)}
const enhCost=l=>Math.max(100,goldOf(Math.max(5,S.max))*15)*(1+l*.35)*Math.pow(1.08,l);
const protCost=l=>10+l*5;
const boomP=l=>l<3?0:Math.min(60,(l-2)*2.2);
function failInfo(l){const bp=boomP(l);const dn=l>=5?' · 아니면 50% 확률로 -1':' · 아니면 단계 유지';return bp?'실패 시 <b style="color:#ff6a6a">'+bp.toFixed(1)+'% 확률로 파괴 💥 (+0)</b>'+dn:'실패해도 단계 유지'}
function renderForge(p){const l=S.enh,mx=l>=30;const box=document.createElement('div');box.className='forge';const cv=document.createElement('canvas');cv.width=520;cv.height=260;cv.style.cssText='width:100%;max-width:260px;height:auto;display:block;margin:0 auto';box.appendChild(cv);const x=cv.getContext('2d');x.scale(2,2);const fr=()=>{if(!cv.isConnected)return;x.clearRect(0,0,260,130);drawSword(x,130,68,150,Math.max(0,best('w')),performance.now()/1000,-.15,false,S.enh);requestAnimationFrame(fr)};requestAnimationFrame(fr);
 box.insertAdjacentHTML('beforeend','<div class="fl">+'+l+' 마검</div><div class="note" style="text-align:center;opacity:.9">공격력 배율 <b style="color:#ffd36a">x'+enhMult(l).toFixed(2)+'</b>'+(mx?' (최대)':' → <b style="color:#7affa0">x'+enhMult(l+1).toFixed(2)+'</b>')+'<br>'+(mx?'전설의 +30 마검 완성!':'성공 확률 <b style="color:'+(ER[l]>=70?'#7affa0':ER[l]>=35?'#ffd36a':'#ff6a6a')+'">'+ER[l]+'%</b> · '+failInfo(l))+'</div>');p.appendChild(box);
 if(!mx){const row=document.createElement('div');row.className='frow';const b=document.createElement('button');b.className='bb';b.id='enhB';b.style.cssText='flex:1;padding:14px;font-size:16px';const pc=protCost(l);b.innerHTML='🔨 강화하기<small>🪙 '+fmt(enhCost(l))+(S.prot&&boomP(l)>0?' + 💎 '+pc:'')+'</small>';b.onclick=()=>enhTry();row.appendChild(b);p.appendChild(row);
  const op=document.createElement('div');op.className='fopt';op.innerHTML='<label><input type="checkbox" id="prot" '+(S.prot?'checked':'')+'> 🛡️ 파괴 방지권 사용 (+3부터, 💎 '+pc+')</label><label><input type="checkbox" id="fast" '+(S.fast?'checked':'')+'> ⚡ 빠른 강화 (연출 짧게)</label>';p.appendChild(op);$('prot').onchange=e=>{S.prot=e.target.checked;renderPanel()};$('fast').onchange=e=>{S.fast=e.target.checked}}
 p.insertAdjacentHTML('beforeend','<div class="note" style="margin-top:8px">+3부터 실패하면 검이 깨질 수 있고, 단계가 높을수록 파괴 확률이 커져 (최대 60%). +10 / +15 / +20 / +25 / +30 달성 때마다 배율이 크게 뛰어. 비용은 최고 스테이지에 맞춰 올라가.<br>마검이 +10부터 불꽃, +20부터 번개, +30이면 무지개 오라를 둘러.</div>');refreshForge()}
function refreshForge(){const b=$('enhB');if(!b)return;const l=S.enh;b.disabled=S.gold<enhCost(l)||(S.prot&&boomP(l)>0&&S.gem<protCost(l))||BUSY}
let BUSY=false;
function enhTry(){const l=S.enh;if(l>=30||BUSY)return;const c=enhCost(l);if(S.gold<c){toast('골드 부족');return}const useP=S.prot&&boomP(l)>0;if(useP&&S.gem<protCost(l)){toast('💎 부족 · 파괴 방지 끄고 하거나 💎 모으자');return}ac();S.gold-=c;if(useP)S.gem-=protCost(l);S.tot.enh++;qAdd('enh',1);
 let res;if(Math.random()*100<ER[l]){res='up';S.enh++}else if(Math.random()*100<boomP(l)){if(useP)res='saved';else{res='boom';S.enh=0;S.tot.boom=(S.tot.boom||0)+1}}else if(l>=5&&Math.random()<.5){res='down';S.enh--}else res='stay'
 save();hudU(true);enhAnim(l,res)}
function enhAnim(l0,res){BUSY=true;const o=$('ov');o.innerHTML='';const cv=document.createElement('canvas');cv.width=600;cv.height=480;cv.style.cssText='width:300px;height:240px';o.appendChild(cv);const tx=document.createElement('h2');tx.style.minHeight='40px';tx.textContent='+'+l0+' → +'+(l0+1);o.appendChild(tx);const sub=document.createElement('div');sub.style.cssText='opacity:.8;min-height:20px';o.appendChild(sub);o.classList.add('on');
 const x=cv.getContext('2d');x.scale(2,2);const P=[];const T0=performance.now(),HIT=S.fast?[60]:[250,550,850],END=S.fast?160:1150;let shown=false,ham=-1,shk=0,flash=0,broke=false;
 const fin=()=>{shown=true;const ok=res==='up';tx.textContent=ok?'+'+S.enh+' 강화 성공!':res==='boom'?'파괴!!':res==='saved'?'🛡️ 방지권 발동!':res==='down'?'실패… +'+S.enh:'실패';tx.style.color=ok?'#ffe066':res==='boom'?'#ff4a4a':'#b8b0d8';tx.style.textShadow=ok?'0 0 18px #ffaa1a':res==='boom'?'0 0 20px #ff0000':'none';sub.textContent=ok?'공격력 배율 x'+enhMult(S.enh).toFixed(2):res==='boom'?'마검이 산산조각 났다… +0으로 돌아감':res==='saved'?'파괴될 뻔했지만 방지권이 지켜줬어 (단계 유지)':res==='down'?'한 단계 내려갔어':'단계는 그대로야';
  if(ok){sfx(S.enh>=20?'myth':S.enh>=10?'rare':'clear');flash=1;for(let i=0;i<70;i++){const a=Math.random()*TAU,v=2+Math.random()*6;P.push({x:150,y:110,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:1,c:['#ffd36a','#fff','#ffb040'][i%3]})}vib([30,30,60]);const rr=cv.getBoundingClientRect();bigBurst(rr.left+rr.width/2,rr.top+rr.height/2,S.enh>=20?5:4)}
  else if(res==='boom'){broke=true;sfx('thunder');shk=14;flash=1;for(let i=0;i<90;i++){const a=Math.random()*TAU,v=2+Math.random()*7;P.push({x:150+(Math.random()-.5)*120,y:110,vx:Math.cos(a)*v,vy:Math.sin(a)*v-2,l:1,c:['#cfe0ff','#ffffff','#ff4a4a','#8a96a8'][i%4],sh:1})}vib([100,50,200])}
  else{sfx('fail');shk=5}
  const r=document.createElement('div');r.style.cssText='display:flex;gap:8px';const again=document.createElement('button');again.className='bigb';again.textContent='🔨 한 번 더';again.disabled=S.enh>=30;again.onclick=()=>{o.classList.remove('on');BUSY=false;enhTry()};const cl=document.createElement('button');cl.className='bigb';cl.style.background='#3a3456';cl.style.color='#fff';cl.textContent='닫기';cl.onclick=()=>{o.classList.remove('on');BUSY=false;renderPanel()};r.append(again,cl);o.appendChild(r);renderPanel()};
 const fr=()=>{const t=performance.now()-T0;x.setTransform(2,0,0,2,0,0);x.clearRect(0,0,300,240);let sx=0,sy=0;if(shk>0){sx=(Math.random()-.5)*shk;sy=(Math.random()-.5)*shk;shk*=.9}x.translate(sx,sy);
  gl(x,'#ff7a2a',150,200,140,.25);x.fillStyle='#3a3040';x.beginPath();x.moveTo(70,200);x.lineTo(230,200);x.lineTo(210,180);x.lineTo(90,180);x.closePath();x.fill();x.fillStyle='#5a4a60';x.fillRect(95,170,110,12);
  if(!broke)drawSword(x,150,150,170,Math.max(0,best('w')),t/1000,0,false,shown?S.enh:l0);
  for(let i=0;i<HIT.length;i++){if(t>=HIT[i]&&ham<i){ham=i;shk=6;sfx('hit');noise(.15,.3,5000,2);tone(1200+i*300,.2,'triangle',.06);for(let k=0;k<18;k++){const a=-Math.PI/2+(Math.random()-.5)*2.4,v=2+Math.random()*5;P.push({x:150+(Math.random()-.5)*20,y:148,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:1,c:['#ffd36a','#ff9a2a','#fff'][k%3]})}}}
  const nh=HIT.find(h=>h>t);if(!shown&&nh!=null){const k=1-Math.min(1,(nh-t)/250);x.save();x.translate(190,150-60+k*k*55);x.rotate(-.9+k*k*1.2);x.fillStyle='#6a4a2a';x.fillRect(-4,-10,8,70);x.fillStyle='#9aa0b0';x.strokeStyle='#1a1024';x.lineWidth=2;x.beginPath();x.roundRect(-24,-26,48,22,4);x.fill();x.stroke();x.restore()}
  x.globalCompositeOperation='lighter';for(const q of P){q.x+=q.vx;q.y+=q.vy;q.vy+=.18;q.l-=.018;if(q.l<=0)continue;x.globalAlpha=q.l;x.fillStyle=q.c;if(q.sh){x.save();x.translate(q.x,q.y);x.rotate(q.l*8);x.fillRect(-4,-1.5,8,3);x.restore()}else x.fillRect(q.x-1.5,q.y-1.5,3,3)}x.globalAlpha=1;x.globalCompositeOperation='source-over';
  if(flash>0){x.fillStyle=res==='boom'?'rgba(255,60,60,'+flash+')':'rgba(255,250,220,'+flash+')';x.fillRect(-20,-20,340,280);flash*=.88}
  if(!shown&&t>=END)fin();if(o.classList.contains('on')&&(t<END+3000||P.some(q=>q.l>0)))requestAnimationFrame(fr)};requestAnimationFrame(fr)}

/* ================= QUESTS & ACHIEVEMENTS ================= */
function dayKey(){const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()}
function qReset(){const k=dayKey();if(!S.q||S.q.day!==k)S.q={day:k,kills:0,boss:0,enh:0,gacha:0,pg:0,c:{}}}
function qAdd(k,n){qReset();S.q[k]=(S.q[k]||0)+n}
const QD=[['kills','몬스터 300마리 처치',300,30],['boss','보스 5마리 처치',5,30],['enh','마검 강화 10회 시도',10,20],['gacha','장비 뽑기 1회',1,15],['pg','동료 소환 1회',1,15]];
const ACH=[];[10,20,30,40,50,75,100,150,200,300].forEach((v,i)=>ACH.push(['st'+v,'스테이지 '+v+' 도달',()=>S.best||S.max,v,30+i*30]));[100,1000,5000,20000,100000].forEach((v,i)=>ACH.push(['k'+v,'몬스터 '+fmt(v)+'마리 처치',()=>S.tot.kills,v,20+i*40]));[1,3,5,10,20].forEach((v,i)=>ACH.push(['r'+v,'환생 '+v+'회',()=>S.re,v,100+i*100]));[5,10,15,20,25,30].forEach((v,i)=>ACH.push(['e'+v,'마검 +'+v+' 달성',()=>S.enh,v,30+i*60]));[3,6,9,12].forEach((v,i)=>ACH.push(['p'+v,'동료 '+v+'종 모으기',()=>PETS.filter(p=>pLv(p[0])).length,v,50+i*80]));
function questReady(){qReset();if(QD.some(q=>(S.q[q[0]]||0)>=q[2]&&!S.q.c[q[0]]))return true;if(QD.every(q=>S.q.c[q[0]])&&!S.q.c.all)return true;return ACH.some(a=>!S.ach[a[0]]&&a[2]()>=a[3])}
function renderQuest(p){qReset();const row=(name,cur,goal,rw,done,claim)=>{const r=document.createElement('div');r.className='ur';const k=Math.min(1,cur/goal);r.innerHTML='<div class="tx"><b>'+name+'</b><div class="qbar"><i style="width:'+(k*100)+'%"></i></div><span style="opacity:.7">'+fmt(Math.min(cur,goal))+' / '+fmt(goal)+'</span></div>';const b=document.createElement('button');b.className='bb gem';b.style.minWidth='82px';b.innerHTML=done?'완료 ✓':'💎 '+rw+'<small>'+(k>=1?'받기':'진행 중')+'</small>';b.disabled=done||k<1;b.onclick=()=>{claim();S.gem+=rw;sfx('clear');toast('💎 +'+rw);save();hudU(true);renderPanel()};r.appendChild(b);return r};
 p.insertAdjacentHTML('beforeend','<div class="sect">📅 일일 퀘스트 <small>매일 자정 초기화</small></div>');QD.forEach(q=>p.appendChild(row(q[1],S.q[q[0]]||0,q[2],q[3],!!S.q.c[q[0]],()=>{S.q.c[q[0]]=1})));const dn=QD.filter(q=>S.q.c[q[0]]).length;p.appendChild(row('일일 퀘스트 전부 완료',dn,QD.length,60,!!S.q.c.all,()=>{S.q.c.all=1}));
 p.insertAdjacentHTML('beforeend','<div class="sect">🏅 업적</div>');const L=ACH.slice().sort((a,b)=>{const ra=!S.ach[a[0]]&&a[2]()>=a[3],rb=!S.ach[b[0]]&&b[2]()>=b[3];return (rb-ra)||((!!S.ach[a[0]])-(!!S.ach[b[0]]))});L.forEach(a=>p.appendChild(row(a[1],a[2](),a[3],a[4],!!S.ach[a[0]],()=>{S.ach[a[0]]=1})))}

/* ================= FIREBASE: LOGIN · CLOUD · RANK ================= */
const FB_CFG={apiKey:'AIzaSyCJ7wGfuP_FYKgtJAn3VS0PTrK4yapkKtM',authDomain:'oryang-survivor.firebaseapp.com',projectId:'oryang-survivor',storageBucket:'oryang-survivor.firebasestorage.app',messagingSenderId:'473275415662',appId:'1:473275415662:web:4232f14ba0a365093dfa7f'};
const FB={ready:false,user:null,db:null,auth:null,err:'',nick:'',lastSave:0,lastRank:0,rankErr:false,saveErr:false};
function loadJS(src){return new Promise((ok,no)=>{const sc=document.createElement('script');sc.src=src;sc.onload=ok;sc.onerror=no;document.head.append(sc)})}
async function initFB(){try{const b='https://www.gstatic.com/firebasejs/10.12.2/';await loadJS(b+'firebase-app-compat.js');await loadJS(b+'firebase-auth-compat.js');await loadJS(b+'firebase-firestore-compat.js');firebase.initializeApp(FB_CFG);FB.auth=firebase.auth();FB.db=firebase.firestore();FB.ready=true;FB.auth.getRedirectResult().catch(()=>{});FB.auth.onAuthStateChanged(onUser)}catch(e){FB.err='load'}acct()}
const prog=o=>(o.re||0)*100000+Math.max(o.best||1,o.max||1);
function applySave(o){const keep=S;S=fresh();for(const k in o)S[k]=o[k];S.lv=Object.assign(fresh().lv,o.lv||{});S.inv=Object.assign(fresh().inv,o.inv||{});S.tot=Object.assign(fresh().tot,o.tot||{});S.pets=o.pets||{};S.peq=o.peq||[];S.q=o.q||{};S.ach=o.ach||{};S.cl=o.cl||{};S.best=Math.max(o.best||1,o.max||1);S.last=Date.now();B.mon=null;B.spawnT=.3;try{localStorage.setItem('magum1',JSON.stringify(S))}catch(e){}uiStage();uiSkills();renderPanel();hudU(true)}
async function onUser(u){FB.user=u||null;acct();if(!u)return;try{const d=await FB.db.collection('users').doc(u.uid).get();const D=d.exists?d.data():{};FB.nick=D.nick||'';const cm=D.mg;
 if(cm&&typeof cm==='object'){if(prog(cm)>=prog(S)||(S.max<=1&&!S.re)){applySave(cm);toast('☁️ 클라우드 기록 불러옴 (스테이지 '+(cm.max||1)+')')}else{cloudSave(true);toast('☁️ 이 기기 기록이 더 앞서서 클라우드에 올렸어')}}else{cloudSave(true);toast('로그인 완료 · 이제 기록이 클라우드에 저장돼 ☁️')}
 if(!S.nick)S.nick=(FB.nick||(u.displayName||'').split(' ')[0]||'마검사').slice(0,10);rankPush(true)}catch(e){toast('클라우드 불러오기 실패: '+((e&&e.code)||''))}acct()}
function cloudQ(){if(FB.user&&Date.now()-FB.lastSave>30000)cloudSave(true)}
function cloudSave(){if(!FB.user||!FB.db)return;FB.lastSave=Date.now();const data=JSON.parse(JSON.stringify(S));delete data._gold;delete data._dmg;FB.db.collection('users').doc(FB.user.uid).set({mg:data,mgAt:Date.now()},{merge:true}).then(()=>{FB.saveErr=false}).catch(e=>{if(!FB.saveErr)toast('클라우드 저장 실패: '+((e&&e.code)||''));FB.saveErr=true})}
function rankPush(force){if(!FB.user||!FB.db)return;if(!force&&Date.now()-FB.lastRank<60000)return;FB.lastRank=Date.now();FB.db.collection('mgrank').doc(FB.user.uid).set({nick:(S.nick||'마검사').slice(0,10),best:S.best||S.max,re:S.re|0,enh:S.enh|0,pw:Math.floor(stats().dps),at:Date.now()}).then(()=>{FB.rankErr=false}).catch(()=>{FB.rankErr=true})}
function login(){if(!FB.ready){toast(FB.err?'로그인 모듈을 못 불러왔어':'로그인 준비 중…');return}const pv=new firebase.auth.GoogleAuthProvider();pv.setCustomParameters({prompt:'select_account'});FB.auth.signInWithPopup(pv).catch(e=>{const c=(e&&e.code)||'';if(c==='auth/popup-blocked'||c==='auth/operation-not-supported-in-this-environment')FB.auth.signInWithRedirect(pv);else if(c==='auth/unauthorized-domain')toast('여기선 로그인 불가 · oryangpon.github.io/magum 에서 해줘');else if(c!=='auth/popup-closed-by-user'&&c!=='auth/cancelled-popup-request')toast('로그인 실패 '+c)})}
function acct(){const b=$('acct');if(!b)return;b.textContent=FB.user?'☁️ '+(S.nick||'저장 중'):'👤 로그인';b.classList.toggle('on',!!FB.user)}
function acctOv(){const o=$('ov');o.innerHTML='';const u=FB.user;o.insertAdjacentHTML('beforeend','<div style="font-size:46px">'+(u?'☁️':'👤')+'</div><h2>'+(u?'계정':'로그인')+'</h2>');const info=document.createElement('div');info.style.cssText='opacity:.85;font-size:13px;line-height:1.6;max-width:300px';info.textContent=u?(u.email||'')+' · 기록이 자동으로 클라우드에 저장돼. 다른 폰에서 로그인해도 이어서 할 수 있어.':'구글로 로그인하면 기록이 클라우드에 저장되고, 랭킹에 이름이 올라가. (낙서 서바이벌이랑 같은 계정)';o.appendChild(info);
 if(u){const w=document.createElement('div');w.style.cssText='display:flex;gap:6px;align-items:center';const inp=document.createElement('input');inp.maxLength=10;inp.value=S.nick||'';inp.placeholder='랭킹 닉네임';inp.style.cssText='padding:10px 12px;border-radius:12px;border:1px solid #5a4a9a;background:#17132a;color:#fff;font-size:15px;font-family:inherit;width:170px';const sv=document.createElement('button');sv.className='bigb';sv.style.padding='10px 16px';sv.textContent='저장';sv.onclick=()=>{const v=inp.value.trim().slice(0,10);if(!v){toast('닉네임을 적어줘');return}S.nick=v;save();cloudSave(true);rankPush(true);acct();toast('닉네임 저장: '+v)};w.append(inp,sv);o.appendChild(w)}
 const r=document.createElement('div');r.style.cssText='display:flex;gap:8px';if(u){const lo=document.createElement('button');lo.className='bigb';lo.style.background='#3a3456';lo.style.color='#fff';lo.textContent='로그아웃';lo.onclick=()=>{cloudSave(true);FB.auth.signOut();o.classList.remove('on');toast('로그아웃 · 이 기기에는 기록이 남아 있어')};r.appendChild(lo)}else{const li=document.createElement('button');li.className='bigb';li.textContent='G 구글 로그인';li.onclick=()=>{o.classList.remove('on');login()};r.appendChild(li)}const cl=document.createElement('button');cl.className='bigb';cl.style.background='#3a3456';cl.style.color='#fff';cl.textContent='닫기';cl.onclick=()=>o.classList.remove('on');r.appendChild(cl);o.appendChild(r);o.classList.add('on')}
function renderRank(p){p.insertAdjacentHTML('beforeend','<div class="sect">🏆 랭킹 <small>최고 스테이지 순</small></div>');const box=document.createElement('div');p.appendChild(box);const msg=t=>{box.innerHTML='<div class="note" style="text-align:center;padding:20px">'+t+'</div>'};
 if(!FB.user){msg('랭킹은 로그인해야 볼 수 있어.');const b=document.createElement('button');b.className='bb';b.style.cssText='display:block;margin:0 auto;padding:12px 20px';b.textContent='G 구글 로그인';b.onclick=login;box.appendChild(b);return}
 msg('불러오는 중…');rankPush(true);FB.db.collection('mgrank').orderBy('best','desc').limit(50).get().then(qs=>{box.innerHTML='';let i=0;qs.forEach(d=>{const v=d.data();i++;const me=d.id===FB.user.uid;const r=document.createElement('div');r.className='rk'+(me?' me':'');const md=i===1?'🥇':i===2?'🥈':i===3?'🥉':i;const a=document.createElement('div');a.className='rn';a.textContent=md;const nm=document.createElement('div');nm.className='rx';const nb=document.createElement('b');nb.textContent=String(v.nick||'마검사').slice(0,10);const sm=document.createElement('span');sm.textContent='환생 '+(v.re|0)+' · +'+(v.enh|0)+' 마검 · 전투력 '+fmt(v.pw||0);nm.append(nb,sm);const st=document.createElement('div');st.className='rs';st.textContent='STAGE '+(v.best|0);r.append(a,nm,st);box.appendChild(r)});if(!i)msg('아직 아무도 없어. 1등 먹자!')}).catch(e=>{msg('랭킹을 못 불러왔어 ('+((e&&e.code)||'오류')+')<br>Firebase 보안 규칙에 mgrank 컬렉션 허용이 필요할 수 있어')})}

/* ================= LAYOUT & LOOP ================= */
function resize(){DPR=Math.min(2,devicePixelRatio||1);const app=$('app').getBoundingClientRect();BW=app.width;BH=Math.round(Math.max(230,Math.min(BW*.68,innerHeight*.4)));GY=BH*.8;bc.width=Math.round(BW*DPR);bc.height=Math.round(BH*DPR);bc.style.height=BH+'px';for(const k in LAY)delete LAY[k];B.hero.x=hx();B.hero.y=hy();if(B.mon){B.mon.tx=BW*.7;if(!B.walk)B.mon.x=B.mon.tx}fxResize()}
let last=0,acc=0;
function frame(ts){const gap=last?(ts-last)/1000:0;if(gap>2&&!document.hidden&&!HIDE_AT)catchUp(gap,gap>=20);const dt=Math.min(.05,(ts-last)/1000||0);last=ts;bstep(dt);trackGps(dt);const t=ts/1000;bdraw(t);
 /* coins & sparks */
 const tr=$('pG').getBoundingClientRect(),tx=tr.left+16,ty=tr.top+tr.height/2;fg.clearRect(0,0,innerWidth,innerHeight);
 for(const c of CO){c.t+=dt;if(c.sp){c.x+=c.vx*dt;c.y+=c.vy*dt;c.vy+=300*dt;c.vx*=.97;c.l=(c.l==null?1:c.l)-dt*.9;if(c.l<=0)c.done=1;fg.globalCompositeOperation='lighter';gl(fg,c.c,c.x,c.y,8,c.l);fg.globalCompositeOperation='source-over';continue}
  if(c.t<c.d){c.x+=c.vx*dt;c.y+=c.vy*dt;c.vy+=500*dt;c.vx*=.95}else{const dx=tx-c.x,dy=ty-c.y,d=Math.hypot(dx,dy),sp=(c.t-c.d)*2400+200;if(d<14){c.done=1;sfx('coin');bumpP('pG');continue}c.x+=dx/d*Math.min(d,sp*dt);c.y+=dy/d*Math.min(d,sp*dt)}
  const sx=Math.abs(Math.cos(c.t*12));fg.save();fg.translate(c.x,c.y);gl(fg,'#ffd36a',0,0,12,.6);fg.scale(.4+sx*.6,1);fg.fillStyle='#ffd23a';fg.strokeStyle='#a86a00';fg.lineWidth=1.5;fg.beginPath();fg.arc(0,0,6,0,TAU);fg.fill();fg.stroke();fg.fillStyle='#fff3b0';fg.fillRect(-1,-3.5,2,7);fg.restore()}CO=CO.filter(c=>!c.done);
 acc+=dt;if(acc>.15){acc=0;hudU();uiSkills()}requestAnimationFrame(frame)}
document.addEventListener('pointerdown',ac,{once:true});
bc.addEventListener('pointerdown',()=>{ac();if(B.mon&&!B.mon.dead&&!B.walk&&B.hero.mode==='idle'){B.atkT=99}});
load();qReset();$('acct').onclick=acctOv;addEventListener('resize',resize);resize();uiStage();uiSkills();renderPanel();hudU(true);offline();requestAnimationFrame(frame);initFB();
window.__mg={drawSword:drawSword,catchUp:catchUp,FB:FB,enhTry:enhTry,petGacha:petGacha,applySave:applySave,S:()=>S,B:B,step:bstep,stats:stats,fmt:fmt,gacha:gacha,newMon:newMon,useSkill:useSkill,UPG:UPG,save:save};
})();
