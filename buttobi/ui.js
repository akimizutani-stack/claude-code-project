/* 画面・そうさ・音・セーブ */
{
const $=i=>document.getElementById(i),cv=$('cv'),X=cv.getContext('2d'),ui=$('ui'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches,keyb=matchMedia('(hover:hover) and (pointer:fine)').matches;
const KEY='buttobi-v1',pick=a=>a[Math.random()*a.length|0],sum=a=>a.reduce((p,q)=>p+q,0);
let W=1,H=1,D=1,AH=1,scr='title',arg={},paused=false,me=null,node=null,demo=false;

/* ---------- セーブ ---------- */
const fresh=()=>({own:{0:{lv:1,xp:0},1:{lv:1,xp:0},2:{lv:1,xp:0}},team:[0,1,2],clear:{},diff:1,t:0,mute:false,free:{n:1,lv:4,w:0,st:3,opp:[-1,-1,-1]}});
let S=fresh();try{const v=JSON.parse(localStorage.getItem(KEY));if(v?.own)S={...fresh(),...v}}catch{}
let doc=null,busy=false,again=false;
const cloud=async()=>{if(!doc)return;if(busy){again=true;return}busy=true;try{await doc.set({json:JSON.stringify(S),t:S.t})}catch{}busy=false;if(again){again=false;cloud()}};
const save=()=>{S.t=Date.now();try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}cloud()};
(async()=>{try{const u=await window.claude?.use?.('user'),db=await window.claude?.use?.('db');if(!u||!db)return;const id=await u.id();if(!id)return;const d=db.doc(`data/users/${id}/save`),s=await d.get();if(s.metadata?.fromCache&&!s.exists)return;
  if(s.exists){const r=s.data(),v=JSON.parse(r.json);if(v?.own&&r.t>S.t){S={...fresh(),...v};try{localStorage.setItem(KEY,r.json)}catch{}if(scr!=='battle')show(scr,arg)}}doc=d;if(S.t)cloud()}catch{}})();

const own=id=>S.own[id],owned=()=>CH.filter(c=>own(c.id));
const stats=id=>own(id)?.s||CH[id].base,room=id=>sum(CH[id].base)+(own(id).lv-1)-sum(stats(id));
const mem=id=>({id,stats:stats(id),wave:own(id)?.w,magic:own(id)?.m});
const need=lv=>10+lv*6,LVMAX=20;
function gain(id,xp){const o=own(id),a=o.lv;o.xp+=xp;while(o.lv<LVMAX&&o.xp>=need(o.lv)){o.xp-=need(o.lv);o.lv++}return o.lv-a}
const open=i=>i===0||S.clear[i-1];

/* ---------- 音 ---------- */
let ac=null,nb=null,mt=0,ms=0;
function audio(){try{if(!ac){ac=new(window.AudioContext||window.webkitAudioContext)();nb=ac.createBuffer(1,ac.sampleRate*.5,ac.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}if(ac.state!=='running')ac.resume().catch(()=>{})}catch{}}
addEventListener('pointerdown',audio,true);addEventListener('keydown',audio,true);
function tone(f,d,v=.1,ty='square',to=f,at=0){if(!ac||S.mute)return;const n=ac.currentTime+at,o=ac.createOscillator(),g=ac.createGain();o.type=ty;o.frequency.setValueAtTime(f,n);o.frequency.exponentialRampToValueAtTime(Math.max(20,to),n+d);g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.0008,n+d);o.connect(g).connect(ac.destination);o.start(n);o.stop(n+d)}
function noise(d,v,f,at=0){if(!ac||S.mute)return;const n=ac.currentTime+at,s=ac.createBufferSource(),q=ac.createBiquadFilter(),g=ac.createGain();s.buffer=nb;q.type='lowpass';q.frequency.setValueAtTime(f,n);q.frequency.exponentialRampToValueAtTime(80,n+d);g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.001,n+d);s.connect(q).connect(g).connect(ac.destination);s.start(n);s.stop(n+d)}
const SND={small:()=>{noise(.07,.22,2600);tone(300,.06,.06,'square',160)},mid:()=>{noise(.13,.32,2000);tone(220,.12,.1,'square',80)},big:()=>{noise(.32,.5,1500);tone(170,.3,.2,'sawtooth',45)},block:()=>tone(900,.09,.08,'triangle',1300),break:()=>{noise(.4,.35,5000);tone(1200,.4,.08,'triangle',200)},swish:()=>noise(.06,.09,5000),swing:()=>noise(.16,.16,3600),jump:()=>tone(280,.12,.05,'triangle',560),wave:()=>tone(700,.2,.07,'sawtooth',220),magic:()=>[0,1,2].forEach(i=>tone(520*1.25**i,.14,.05,'triangle',640*1.25**i,i*.045)),ult:()=>{tone(110,.8,.14,'sawtooth',880);noise(.8,.14,4000)},ko:()=>{noise(.7,.6,3000);tone(420,.7,.2,'sawtooth',40)},join:()=>[523,784].forEach((f,i)=>tone(f,.15,.06,'square',f,i*.08)),go:()=>tone(880,.35,.09,'square'),tap:()=>tone(660,.05,.05,'square',880),win:()=>[392,494,587,784,587,784,988].forEach((f,i)=>tone(f,.24,.08,'square',f,i*.12)),lose:()=>[392,349,294,247].forEach((f,i)=>tone(f,.32,.08,'triangle',f,i*.2))};
snd=k=>{if(!demo)SND[k]?.()};
const BASS=[55,55,65.4,49,55,55,73.4,82.4],SCL=[220,261.6,293.7,329.6,392,440,523.3,587.3];
function music(){if(!ac||S.mute||paused||document.hidden)return;const n=ac.currentTime;if(mt<n)mt=n+.05;while(mt<n+.12){const at=mt-n,b=ms%16,bar=(ms>>4)%8,fight=scr==='battle';
  if(b%4===0)tone(BASS[bar]*2,.16,fight?.09:.05,'triangle',BASS[bar]*2,at);if(fight&&b%4===2)tone(BASS[bar]*4,.08,.045,'triangle',BASS[bar]*4,at);
  if(fight){if(b%8===0)tone(130,.1,.13,'sine',40,at);if(b%8===4)noise(.09,.08,5200,at);if(b%2)noise(.025,.03,9000,at)}
  const q=(b*5+bar*3+(b>>2)*2)%11;if(q<(fight?5:4))tone(SCL[(q*2+bar+(b>>3))%8]*(fight?1:2),.13,.028,'square',SCL[(q*2+bar+(b>>3))%8]*(fight?1:2),at);
  ms++;mt+=fight?.108:.16}}

/* ---------- そうさ ---------- */
const st={x:0,y:0,id:null},hold={},keys={};
const press=k=>{hold[k]=1;if(me&&me.buf[k]!==undefined)me.buf[k]=8};
const stick=$('stick'),knob=stick.querySelector('b');
function stm(e){const r=stick.firstElementChild.getBoundingClientRect(),R=r.width*.36;let x=(e.clientX-r.left-r.width/2)/R,y=(e.clientY-r.top-r.height/2)/R;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}st.x=Math.abs(x)<.22?0:x;st.y=Math.abs(y)<.22?0:y;knob.style.transform=`translate(${x*R}px,${y*R}px)`}
stick.addEventListener('pointerdown',e=>{e.preventDefault();st.id=e.pointerId;try{stick.setPointerCapture(e.pointerId)}catch{}stm(e)});
stick.addEventListener('pointermove',e=>{if(e.pointerId===st.id)stm(e)});
const stu=e=>{if(e.pointerId===st.id){st.id=null;st.x=st.y=0;knob.style.transform=''}};for(const n of['pointerup','pointercancel','lostpointercapture'])stick.addEventListener(n,stu);
for(const b of $('pad').children){const k=b.dataset.k;b.addEventListener('pointerdown',e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch{}b.classList.add('dn');press(k)});for(const n of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,()=>{b.classList.remove('dn');hold[k]=0})}
for(const n of['contextmenu','gesturestart'])document.addEventListener(n,e=>e.preventDefault());
document.addEventListener('touchmove',e=>{if(scr==='battle'&&!paused)e.preventDefault()},{passive:false});
const KM={KeyJ:'p',KeyZ:'p',KeyK:'w',KeyX:'w',KeyL:'m',KeyC:'m',KeyI:'g',KeyV:'g',ShiftLeft:'g',Space:'j',KeyU:'u',KeyB:'u'};
if(keyb)for(const[k,t]of Object.entries({u:'B',m:'C',w:'X',g:'V',p:'Z',j:'スペース'})){const s=document.createElement('small');s.textContent=t;document.querySelector(`#pad [data-k=${k}] span`).append(s)}
addEventListener('keydown',e=>{if(scr!=='battle')return;if(e.code==='Escape'){pause(!paused);return}if(/^Arrow|Space/.test(e.code))e.preventDefault();if(e.repeat)return;keys[e.code]=1;if(KM[e.code])press(KM[e.code])});
addEventListener('keyup',e=>{keys[e.code]=0;if(KM[e.code])hold[KM[e.code]]=0});
addEventListener('blur',()=>{for(const k in keys)keys[k]=0;for(const k in hold)hold[k]=0});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&scr==='battle'&&!B.over)pause(true)});
function feed(){if(!me)return;const i=me.in,k=(...a)=>a.some(c=>keys[c])?1:0,kx=k('ArrowRight','KeyD')-k('ArrowLeft','KeyA'),ky=k('ArrowDown','KeyS')-k('ArrowUp','KeyW');i.x=kx||st.x;i.y=ky||st.y;i.p=hold.p;i.w=hold.w;i.g=hold.g}

/* ---------- バトルの 絵 ---------- */
function size(){D=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;cv.width=W*D;cv.height=H*D;AH=scr==='battle'&&H>W?H*.6+4:H}
addEventListener('resize',size);
function pose(f){const q={t:f.anim,air:!f.ground,run:f.ground&&['free','wchg'].includes(f.st)?f.vx/6:0};
  if(f.st==='atk'){const A=f.A,k=f.t<=A.s?0:f.t<=A.s+A.a?1:1-(f.t-A.s-A.a)/A.e;q.arm=Math.max(.01,k);q.ang=(A.pa||0)*Math.PI/180;q.mood='yell';if(A.spin)q.lean=f.t/22*TAU;else q.lean=k*.12}
  if(f.st==='chg'){q.crouch=1;q.lean=-.12+(f.t>9?Math.sin(f.t)*.03:0);q.mood='yell'}if(f.st==='wchg'){q.arm=.35;q.lean=-.08}if(f.st==='cast'){q.arm=.8;q.mood='yell'}if(f.st==='rush'){q.lean=.6;q.arm=1;q.mood='yell'}if(f.st==='rise'){q.arm=1;q.ang=Math.PI/2;q.mood='yell'}
  if(f.st==='hit'){q.mood='hurt';q.lean=f.kb>11?-f.anim*.28:-.3}if(f.st==='dizzy'){q.mood='hurt';q.lean=Math.sin(f.anim*.12)*.15}if(f.st==='roll')q.lean=-f.t/20*TAU;if(f.st==='shield')q.crouch=.7;if(f.st==='ledge'){q.arm=.6;q.ang=1.4}return q}
const FONT='"Dela Gothic One",sans-serif';
function txt(s,x,y,z,f='#fff',w=z*.28){X.font=`${z}px ${FONT}`;X.textAlign='center';X.lineJoin='round';X.strokeStyle=INK;X.lineWidth=w;X.strokeText(s,x,y);X.fillStyle=f;X.fillText(s,x,y)}
function drawP(p,P){const c=EL[p.el][1],c2=EL[p.el][2],t=B.t,d=Math.sign(p.vx)||1;X.save();X.translate(p.x,p.y);
  if(p.T==='wide'){X.scale(d,1);P.s(`M${-p.r*.5} ${-p.r*1.25}C${p.r*1.1} ${-p.r*.8} ${p.r*1.1} ${p.r*.8} ${-p.r*.5} ${p.r*1.25}C${p.r*.25} ${p.r*.5} ${p.r*.25} ${-p.r*.5} ${-p.r*.5} ${-p.r*1.25}Z`,c);P.l([p.r*.42,-p.r*.4,p.r*.42,p.r*.4],c2,5)}
  else if(p.T==='boom'){X.rotate(t*.45);P.star(0,0,p.r*1.35,c,3,.38);P.e(0,0,p.r*.4,p.r*.4,c2)}
  else if(p.T==='tornado'){for(let i=0;i<5;i++)P.e(Math.sin(t*.4+i)*7,42-i*24,14+i*10,8+i*2,i%2?c2:c)}
  else if(p.T==='trap'){P.e(0,0,p.r,p.r*.92,INK);P.star(0,0,p.r*.72,p.arm?'#8a8398':t%20<10?c:c2,8,.7,0);P.e(0,0,6,6,'#fff')}
  else if(p.T==='meteor'){X.rotate(Math.atan2(p.vy,p.vx)-Math.PI/2);P.s(`M${-p.r*.8} 0L0 ${-p.r*3.2}L${p.r*.8} 0Z`,c2,0);P.star(0,0,p.r*1.15,c,6,.72,3,t*.15);P.e(0,0,p.r*.45,p.r*.45,c2,0)}
  else if(p.T==='gravity'){X.globalAlpha=.25;P.e(0,0,100+Math.sin(t*.3)*12,100+Math.sin(t*.3)*12,c,0);X.globalAlpha=1;for(let i=0;i<3;i++)X.rotate(t*.05),P.e(0,0,p.r*(1.7-i*.3),p.r*.6,i%2?c2:c,3);P.e(0,0,p.r*.6,p.r*.6,INK)}
  else{P.s(new Path2D(`M0 ${-p.r}L${-d*p.r*2.6} 0L0 ${p.r}Z`),c2,0);P.e(0,0,p.r,p.r,c);P.e(-p.r*.2,-p.r*.25,p.r*.5,p.r*.45,c2,0)}X.restore()}
function drawZ(z,P){const c=EL[z.el][1],c2=EL[z.el][2],n=z.t-z.dl,w=n<=0,k=w?z.t/z.dl:Math.max(0,1-n/z.l);X.save();
  if(z.look==='pillar'){if(w){X.globalAlpha=.3+.4*k;P.e(z.x+z.w/2,z.y+z.h,z.w*.6*k,10,c,0);P.l([z.x+z.w/2,z.y+z.h-14,z.x+z.w/2,z.y+z.h-14-60*k],c2,5)}else{const q=z.w*(.55+.45*k);P.b(z.x+z.w/2-q/2,z.y,q,z.h+4,q/2,c,4);P.b(z.x+z.w/2-q/4,z.y+16,q/2,z.h-14,q/4,c2,0);P.e(z.x+z.w/2,z.y+z.h,z.w*.75,13,c2)}}
  if(z.look==='beam'){const m=z.y+z.h/2,o=z.dir>0?z.x:z.x+z.w;if(w){P.star(o,m,z.h*.55*k+8,c2,8,.5,3,B.t*.2)}else{const h=z.h*(.35+.65*Math.sin(Math.min(1,k*1.6)*Math.PI/2))*(1+Math.sin(B.t)*.06);P.b(z.x,m-h/2,z.w,h,h/2,c,4);P.b(z.x+8,m-h*.24,z.w-16,h*.48,h*.24,c2,0);P.star(o,m,h*.75,c2,8,.55,3,B.t*.2)}}
  if(z.look==='nova'){if(w){X.globalAlpha=.35;P.e(z.x,z.y,z.r*(1.15-k*.7),z.r*(1.15-k*.7),c2,4)}else{X.globalAlpha=.3+.7*k;P.star(z.x,z.y,z.r*(1.15-k*.25),c,12,.78,4,z.t*.05);P.star(z.x,z.y,z.r*.7,c2,12,.78,0,-z.t*.05)}}X.restore()}
function drawFx(e,P){const k=e.t/e.l;X.save();
  if(e.k==='dust'){X.globalAlpha=(1-k)*.85;P.e(e.x,e.y,e.r*(1+k*.5),e.r*(1+k*.5),e.c,0)}
  if(e.k==='spark'){X.globalAlpha=1-k;P.star(e.x,e.y,e.r,e.c,4,.35,0)}
  if(e.k==='ring'){X.globalAlpha=1-k;X.beginPath();X.arc(e.x,e.y,e.r*(.4+k),0,TAU);X.strokeStyle=e.c;X.lineWidth=9*(1-k)+1;X.stroke()}
  if(e.k==='block'){X.globalAlpha=1-k;X.beginPath();X.arc(e.x,e.y,50+k*14,0,TAU);X.strokeStyle='#fff';X.lineWidth=8*(1-k)+1;X.stroke()}
  if(e.k==='hit'){const r=e.r*(k<.3?.6+k*1.6:1.1-(k-.3)*1.2);if(r>2){P.star(e.x,e.y,r*1.25,e.c2,9,.5,3,e.a);P.star(e.x,e.y,r*.72,e.c,9,.5,0,e.a+.3)}}
  if(e.k==='boom'){X.globalAlpha=1-k*.8;P.star(e.x,e.y,e.r*(.6+k*.5),e.c,10,.7,3,k);P.star(e.x,e.y,e.r*.5*(1-k)+1,'#fff',10,.7,0,-k)}
  if(e.k==='num'){X.globalAlpha=Math.min(1,2-k*2);txt(e.s,e.x,e.y-k*26,24,e.c)}
  if(e.k==='txt'){X.globalAlpha=Math.min(1,3-k*3);txt(e.s,e.x,e.y-k*20,30,e.c)}
  if(e.k==='ko'){X.translate(e.x,e.y);X.rotate(e.a);const w=(1-k)*90+4;X.globalAlpha=1-k*.6;P.b(-60,-w,1200*Math.min(1,k*5),w*2,w,e.c,5);P.b(-60,-w*.5,1100*Math.min(1,k*5),w,w*.5,'#fff',0)}X.restore()}
function render(x0=0){const c=B.cam,A=B.F.filter(alive);let a=1e9,b=-1e9,t=1e9,d=-1e9;for(const f of A){const x=clamp(f.x,-B.bx,B.bx),y=clamp(f.y,B.top+100,B.bot-60);a=Math.min(a,x);b=Math.max(b,x);t=Math.min(t,y-60);d=Math.max(d,y)}
  if(A.length){const top=demo?0:58,vh=AH-top,px=W<500?120:190,z=clamp(Math.min(W/(b-a+px*2),vh/(d-t+230)),Math.max(W/1750,.27),Math.min(1.25,vh/380)),cy=(t+d)/2-10+ -top/2/z,cx=(a+b)/2;const s=B.cut?.02:.08;c.x+=(cx-c.x)*s;c.y+=(cy-c.y)*s;c.z+=(z-c.z)*s}
  X.setTransform(D,0,0,D,0,0);X.save();X.beginPath();X.rect(0,0,W,AH);X.clip();backdrop(X,W,AH,B.w,c.x,B.t);
  const sh=calm?0:B.shake;X.translate(W/2+rand(-sh,sh)*.6,AH/2+rand(-sh,sh)*.6);X.scale(c.z,c.z);X.translate(-c.x,-c.y);const P=pen(X);
  ground(X,B.w,B.pl,B.t);
  for(const z of B.Z)if(z.look!=='nova')drawZ(z,P);for(const p of B.P)if(p.T==='tornado'||p.T==='gravity')drawP(p,P);for(const z of B.Z)if(z.look==='nova')drawZ(z,P);
  const F=[...B.F].sort((p,q)=>(p===me)-(q===me));
  for(const f of F){if(!alive(f))continue;X.save();X.translate(f.x+(f.stop&&f.st==='hit'?rand(-4,4):0),f.y);
    if(f.ground){X.globalAlpha=.25;P.e(0,2,30*f.size,6,INK,0);X.globalAlpha=1}
    if(f.ult>=100&&B.t%6<3){X.globalAlpha=.5;P.star(0,-45*f.size,64*f.size,EL[f.c.el][2],10,.75,0,B.t*.05);X.globalAlpha=1}
    X.save();const cg=f.st==='chg'&&f.t>9?Math.min(1,(f.t-8)/45):0;X.translate(cg?rand(-2,2)*cg:0,0);if(f.st==='hit'&&f.kb>11||f.st==='roll'||f.st==='atk'&&f.A.spin){X.translate(0,-42*f.size);X.scale(f.face*f.size,f.size);const q=pose(f);X.rotate(q.lean);q.lean=0;X.translate(0,42);if(f.inv>0&&B.t%8<4)X.globalAlpha=.55;fighter(X,f.c,q)}else{X.scale(f.face*f.size,f.size);if(f.inv>0&&f.st!=='ledge'&&B.t%8<4)X.globalAlpha=.55;fighter(X,f.c,pose(f))}X.restore();
    if(f.slow>0){X.globalAlpha=.4;P.e(0,-45,36*f.size,48*f.size,'#8fe8ff',0);X.globalAlpha=1}
    if(f.st==='wchg'){const k=Math.min(1,f.t/56),r=9+k*17;P.star(f.face*40*f.size,-40*f.size,r*1.4,EL[f.c.el][2],8,.6,0,B.t*.2);P.e(f.face*40*f.size,-40*f.size,r,r,EL[f.c.el][1])}
    if(f.st==='shield'){X.globalAlpha=.5;const r=(28+34*f.sh/100)*f.size;P.e(0,-44*f.size,r,r,f.sh>35?'#5fe3b0':'#ff7a5c',4);X.globalAlpha=1}
    if(f.st==='dizzy')for(let i=0;i<3;i++)P.star(Math.cos(B.t*.1+i*2.1)*30,-104*f.size+Math.sin(B.t*.1+i*2.1)*8,8,'#ffe23d',5,.5,2);
    if(!demo&&f===me){const y=-118*f.size+Math.sin(B.t*.1)*3;P.s(new Path2D(`M-11 ${y-12}L11 ${y-12}L0 ${y+3}Z`),'#ff3b5c')}X.restore()}
  for(const p of B.P)if(p.T!=='tornado'&&p.T!=='gravity')drawP(p,P);for(const e of B.fx)drawFx(e,P);X.restore();
  // 画面の外にいるとき
  if(!demo)for(const f of A){const x=(f.x-c.x)*c.z+W/2,y=(f.y-45-c.y)*c.z+AH/2;if(x<0||x>W||y<50||y>AH){const Q=pen(X),u=clamp(x,34,W-34),v=clamp(y,96,AH-34);Q.e(u,v,27,27,f===me?'#ffd400':'#fff');X.save();X.translate(u-2,v+22);X.scale(.46,.46);fighter(X,f.c,{t:0});X.restore()}}
  if(B.cut&&!demo){const k=B.cut.t/48,f=B.cut.f,Q=pen(X),u=Math.min(1,k*6),z=Math.min(AH*.2,110);X.save();X.beginPath();X.rect(0,0,W,AH);X.clip();X.fillStyle='#1d1a2b99';X.fillRect(0,0,W,AH);X.translate(W/2,AH*.52);X.rotate(-.1);X.fillStyle=EL[f.c.el][1];X.fillRect(-W,-z*u,W*2,z*2*u);X.fillStyle=EL[f.c.el][2];for(let i=0;i<9;i++)X.fillRect(-W+((i*173+B.cut.t*40)%(W*2)),-z*u+((i*61)%(z*1.9*u+1)),120,5);X.save();X.beginPath();X.rect(-W,-z*u-40,W*2,z*2*u+40);X.clip();X.translate(-W*.24+(1-u)*-200,z*1.05);const s=z/46;X.scale(s,s);fighter(X,f.c,{t:B.cut.t,mood:'yell',arm:.4});X.restore();const nm=EL[f.c.el][4],fz=Math.min(38,W*.52/nm.length*1.05);txt('超ワザ',W*.2,-fz*1.1,fz*.8,'#ffd400');txt(nm,W*.2,fz*.5,fz);X.restore()}
  if(!demo){if(B.ready>0)txt(B.ready>24?'レディ…':'ブットベ！！',W/2,AH*.42,Math.min(64,W*.14),B.ready>24?'#fff':'#ffd400');if(B.over)txt('そこまで！！',W/2,AH*.42,Math.min(64,W*.13),'#ffd400')}
  if(AH<H&&scr==='battle'){X.fillStyle='#ffd400';X.fillRect(0,AH-3,W,H-AH+3)}}
const HC=h=>h<40?'#1d1a2b':h<80?'#b85a00':h<130?'#d62a2a':'#a3007a';
function mkHud(){$('hud').innerHTML=B.F.map(f=>`<div class="card ${f===me?'me':''}"><span></span><div class="ln"><b class="num"></b><div class="pip"></div></div><div class="ub"><i></i></div></div>`).join('')}
function hud(){[...$('hud').children].forEach((el,n)=>{const f=B.F[n],set=(e,k,v)=>{if(e[k]!==v)e[k]=v};set(el.children[0],'textContent',f.c.name);const u=el.children[1].children;set(u[0],'textContent',Math.round(f.heat)+'°');u[0].style.color=HC(f.heat);const left=f.queue.length-(f.dead?1:0),key=left+','+f.out.length;if(u[1].dataset.k!==key&&!f.training){u[1].dataset.k=key;u[1].innerHTML='<i></i>'.repeat(Math.max(0,left))+'<i class="x"></i>'.repeat(f.out.length)}el.children[2].firstChild.style.width=f.ult+'%';el.classList.toggle('out',!!f.gone)});
  const u=document.querySelector('.ku'),m=document.querySelector('.km');u.classList.toggle('on',me.ult>=100);u.style.setProperty('--c',me.ult>=100?'0%':100-me.ult+'%');m.style.setProperty('--c',me.cdm>0?me.cdm/me.cdmMax*100+'%':'0%')}

/* ---------- 画面 ---------- */
const P=(id,lock=0,z=1)=>`<canvas data-p="${id}" data-l="${lock?1:0}" data-z="${z}" width="160" height="160" aria-hidden="true"></canvas>`;
const tag=c=>`<span class="tag" style="background:${EL[c.el][2]}">${EL[c.el][0]}</span>`;
const team3=()=>`<button class="btn tm" data-a="team" aria-label="チーム編成">${S.team.map(i=>P(i)).join('')}</button>`;
const top=(t,b='title',x='')=>`<div class="top"><button class="btn" data-a="go" data-v="${b}">もどる</button><h2>${t}</h2>${x}</div>`;
const DIFF=['やさしい','ふつう','むずかしい'];
const V={
title(){return`<div class="title"><h1>ブットビ！！<br>アリーナ</h1><nav><button class="btn go" data-a="go" data-v="map">アドベンチャー</button><button class="btn" data-a="go" data-v="free">フリーバトル</button><button class="btn" data-a="team">なかま・編成</button><button class="btn" data-a="go" data-v="how">あそびかた</button><button class="btn" data-a="mute">音：${S.mute?'オフ':'オン'}</button></nav><small>なかま ${owned().length} / 50</small><claude-share></claude-share></div>`},
map(){const w=arg.w??=Math.min(7,NODES.find(n=>!S.clear[n.i])?.w??7),L=NODES.filter(n=>n.w===w),cur=arg.n=L.find(n=>n.i===arg.n)?.i??(L.find(n=>open(n.i)&&!S.clear[n.i])||L[0]).i,N=NODES[cur],c=CH[N.id],m=L.length,pos=L.map((n,i)=>[10+i*77/(m-1),i%2?26:70]),op=open(cur);
  return`<div class="map">${top('アドベンチャー','title',`<button class="btn" data-a="diff">${DIFF[S.diff]}</button>`)}<div class="wn"><button class="btn" data-a="w" data-v="${w-1}" ${w?'':'disabled'} aria-label="前のワールド">◀</button><div><b class="big">${w+1}. ${WORLDS[w].n}</b><p>${WORLDS[w].s}</p></div><button class="btn" data-a="w" data-v="${w+1}" ${w<7&&open(L[m-1].i+1)?'':'disabled'} aria-label="次のワールド">▶</button></div>
  <div class="scene"><svg viewBox="0 0 100 100" preserveAspectRatio="none"><polyline points="${pos.join(' ')}" fill="none" stroke="#1d1a2b" stroke-width="12" stroke-linejoin="round" vector-effect="non-scaling-stroke"/><polyline points="${pos.join(' ')}" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="10 9" vector-effect="non-scaling-stroke"/></svg>${L.map((n,i)=>`<button class="node ${n.boss?'boss':''} ${n.i===cur?'sel':''} ${open(n.i)?'':'lock'} ${S.clear[n.i]?'done':''}" style="left:${pos[i][0]}%;top:${pos[i][1]}%" data-a="n" data-v="${n.i}" aria-label="ステージ ${n.n+1}">${P(n.id,!open(n.i))}<em>${S.clear[n.i]?'クリア':n.boss?'ボス':n.n+1}</em></button>`).join('')}</div>
  <div class="info"><div>${P(N.id,!op)}<b class="big">${op?c.name:'？？？'} ${op?tag(c):''}</b><p>${op?c.desc:'前のステージを クリアしよう'}<br>${KIND[N.kind]}・つよさ ${elv(N)}</p><div class="act">${team3()}<button class="btn go" data-a="fight" ${op?'':'disabled'}>${S.clear[cur]?'もう一度 バトル':'バトル！'}</button></div></div></div></div>`},
team(){const s=arg.s??=0;return`<div class="page">${top('なかま・編成',arg.back||'title',`<b class="num">${owned().length}/50</b>`)}<div class="wrap"><div class="slots">${S.team.map((id,i)=>`<button class="slot ${i===s?'sel':''}" data-a="slot" data-v="${i}">${P(id)}${i+1}番手<br>${CH[id].name}</button>`).join('')}</div><p class="hint">キャラを タッチすると 育成できるよ</p><div class="grid">${CH.map(c=>own(c.id)?`<button class="cell ${S.team.includes(c.id)?'in':''}" data-a="det" data-v="${c.id}">${P(c.id)}${c.name}<br>Lv${own(c.id).lv}</button>`:`<div class="cell lock">${P(c.id,1)}？？？<br>&nbsp;</div>`).join('')}</div></div></div>`},
det(){const id=arg.id,c=CH[id],o=own(id),s=stats(id),r=room(id),e=EL[c.el],W1=Object.keys(WAVE).filter(k=>owned().some(q=>q.wave===k)),M1=Object.keys(MAGIC).filter(k=>owned().some(q=>q.magic===k)),w=o.w||c.wave,m=o.m||c.magic,at=S.team.indexOf(id);
  return`<div class="page">${top(c.name,'team')}<div class="wrap det"><section><div class="hero" style="background:${e[2]}">${P(id)}<b class="big">${c.name}</b><p>${c.desc}</p><p>Lv${o.lv}　${o.lv<LVMAX?`つぎまで ${need(o.lv)-o.xp}`:'さいだい！'}</p></div><p class="hint">${e[0]}属性　${e[3]}</p><p>超ワザ：${e[4]}</p><div class="row"><button class="btn go" data-a="join">${at>=0?`${at+1}番手で 参加中`:`${(arg.s??0)+1}番手（${CH[S.team[arg.s??0]].name}）と 交代`}</button></div></section>
  <section><div class="pts"><span>種族値の のこりポイント<br>「−」で へらすと ほかに 使える</span><b class="num">${r}</b></div>${STAT.map((n,i)=>`<div class="st"><b>${n}<small>${STATD[i]}</small></b><button class="btn" data-a="st" data-i="${i}" data-v="-1" ${s[i]>1?'':'disabled'} aria-label="${n}を へらす">−</button><div class="bar"><i style="width:${s[i]/15*100}%"></i><u style="left:${c.base[i]/15*100}%"></u></div><b class="num">${s[i]}</b><button class="btn" data-a="st" data-i="${i}" data-v="1" ${r>0&&s[i]<15?'':'disabled'} aria-label="${n}を ふやす">＋</button></div>`).join('')}<div class="row"><button class="btn" data-a="auto" ${r>0?'':'disabled'}>おまかせで ふる</button><button class="btn" data-a="reset">さいしょに もどす</button></div>
  <label>波動技<select id="sw">${W1.map(k=>`<option value="${k}" ${k===w?'selected':''}>${WAVE[k][0]}</option>`).join('')}</select></label><p>${WAVE[w][1]}</p><label>魔法技<select id="sm">${M1.map(k=>`<option value="${k}" ${k===m?'selected':''}>${MAGIC[k][0]}</option>`).join('')}</select></label><p>${MAGIC[m][1]}</p><p class="hint">なかまが ふえると、えらべる ワザも ふえるよ</p></section></div></div>`},
free(){const f=S.free,seg=(k,a)=>`<div class="seg">${a.map(([v,t])=>`<button class="btn ${f[k]===v?'on':''}" data-a="f" data-k="${k}" data-v="${v}">${t}</button>`).join('')}</div>`;
  return`<div class="page">${top('フリーバトル')}<div class="wrap"><p class="hint">あいての 人数</p>${seg('n',[[1,'1人'],[2,'2人'],[3,'3人']])}<p class="hint">あいて（タッチで えらぶ）</p><div class="slots">${Array.from({length:f.n},(_,i)=>`<button class="slot" data-a="opp" data-v="${i}">${f.opp[i]<0?P(49,1):P(f.opp[i])}${f.opp[i]<0?'おまかせ':CH[f.opp[i]].name}</button>`).join('')}</div>
  <p class="hint">あいての つよさ</p>${seg('lv',[[0,'れんしゅう'],[1,'1'],[2,'2'],[3,'3'],[4,'4'],[5,'5'],[6,'6'],[7,'7'],[8,'8'],[9,'9']])}<p class="hint">のこり人数（チームの 何体で 戦うか）</p>${seg('st',[[1,'1体'],[2,'2体'],[3,'3体']])}<p class="hint">ステージ</p>${seg('w',WORLDS.map((w,i)=>[i,w.n]))}<div class="act" style="margin-top:22px">${team3()}<button class="btn go" data-a="freego">バトル！</button></div></div></div>`},
opp(){return`<div class="page">${top('あいてを えらぶ','free')}<div class="wrap"><div class="grid"><button class="cell" data-a="setopp" data-v="-1">${P(49,1)}おまかせ</button>${owned().map(c=>`<button class="cell" data-a="setopp" data-v="${c.id}">${P(c.id)}${c.name}</button>`).join('')}</div></div></div>`},
how(){return`<div class="page">${top('あそびかた')}<div class="wrap how">${[['ルール','こうげきを 当てると、相手の ヒート（°）が 上がる。ヒートが 高いほど 遠くへ とぶ！ ステージの外へ ふっとばせば 1体たおせる。'],['パンチ','ポンと おすと 連続パンチ。スティックを 横・上・下に たおしながら おすと 技が かわる。'],['ためパンチ','パンチを 長おしして はなすと 大ダメージ。ヒートが 上がった相手への トドメに！'],['波動','はなれた相手に 飛ばす。長おしで ためると 大きくなる。'],['魔法','キャラごとの 強いワザ。使ったあとは 少し 待つ。'],['バリア','長おしで 身をまもる。使いすぎると こわれるので 注意！ バリア中に 横で「よけ」、パンチで「なげ」。'],['ふっかつジャンプ','落ちそうなとき、スティック上＋魔法で 大ジャンプ。2回ジャンプの あとに 使おう。ステージの はしに つかまることも できる。'],['超ワザ','戦うと ゲージが たまる。オレンジに 光ったら「超」を おす！'],['すりぬけ','空中の 足場で スティックを 下に たおし続けると、下に おりる。'],['なかま','アドベンチャーで 倒した相手は なかまになる。3体の チームで 戦い、1体 たおれたら 次が 出てくる。'],['種族値','レベルが 上がると ポイントが もらえる。へらした分を ほかに 回すことも できる。'],['キーボード','移動：矢印　パンチ：Z　波動：X　魔法：C　バリア：V　ジャンプ：スペース　超：B']].map(([a,b])=>`<div><b>${a}</b>${b}</div>`).join('')}</div></div>`},
result(){const a=arg;return`<div class="over ${a.win?'':'lose'}">${a.win?`<h2>${a.end?'全ステージ クリア！！':a.join!=null?'なかまに なった！':'しょうり！'}</h2>${P(a.join??S.team[0])}${a.join!=null?`<p>${CH[a.join].name}「いっしょに たたかうぜ！」</p>`:''}${a.end?'<p>ブットビ大王を たおして、世界は 平和に なった！ フリーバトルで 最強を めざそう。</p>':''}`:'<h2>まけた…</h2><p>編成で 種族値を 上げたり、別の なかまを 試してみよう！</p>'}${a.ups?.length?`<p>${a.ups.join('・')} レベルアップ！ ポイントを ふり分けよう</p>`:''}<button class="btn go" data-a="next">${a.adv?(a.win?'つぎへ':'マップへ'):'もう一度'}</button>${a.adv&&!a.win?'<button class="btn" data-a="retry">もう一度 ちょうせん</button>':''}<button class="btn" data-a="team">編成する</button>${a.adv?'':'<button class="btn" data-a="go" data-v="free">せっていへ</button>'}</div>`},
pause(){return`<div class="over"><h2>ひと休み</h2><button class="btn go" data-a="resume">つづける</button><button class="btn" data-a="mute">音：${S.mute?'オフ':'オン'}</button><button class="btn" data-a="quit">バトルを やめる</button></div>`}};
const elv=N=>clamp(N.lv+(S.diff-1)*2,1,9);
function paint(){for(const c of ui.querySelectorAll('canvas[data-p]'))portrait(c,CH[c.dataset.p],c.dataset.l==='1',+c.dataset.z)}
function show(s,a={}){const same=s===scr,y=ui.scrollTop;scr=s;arg=a;const bt=s==='battle';$('hud').hidden=$('ctl').hidden=$('pz').hidden=!bt;ui.innerHTML=bt?'':V[s]();paint();ui.scrollTop=same?y:0;size();if(s==='title')startDemo();else if(!bt&&s!=='result'){demo=false;me=null}}
function pause(v){if(scr!=='battle'||B.over)return;paused=v;ui.innerHTML=v?V.pause():'';for(const k in hold)hold[k]=0}
function startDemo(){demo=true;me=null;const s=[...CH].sort(()=>Math.random()-.5).slice(0,4);start({w:Math.random()*8|0,sides:s.map((c,i)=>({team:i,lv:7,queue:[{id:c.id,stats:c.base},{id:c.id,stats:c.base},{id:c.id,stats:c.base}]}))});B.ready=0}
let cfg0=null;
function battle(cfg,n){cfg0={cfg,n};node=n;demo=false;paused=false;start(structuredClone(cfg));me=B.F[0];show('battle');mkHud();mt=0}
const mine=n=>({team:0,human:1,queue:S.team.slice(0,n).map(mem)});
function fight(n){const N=NODES[n];battle({w:N.w,sides:[mine(3),...N.teams.map(q=>({team:1,lv:elv(N),boss:N.boss,plus:Math.floor(N.w/3),queue:q.map(i=>({id:i,stats:CH[i].base}))}))]},n)}
function freego(){const f=S.free;battle({w:f.w,sides:[mine(f.st),...Array.from({length:f.n},(_,i)=>{const q=Array.from({length:f.st},(_,k)=>f.opp[i]>=0?f.opp[i]:pick(CH).id);return{team:i+1,lv:f.lv,training:!f.lv,queue:q.map(k=>({id:k,stats:CH[k].base}))}})]},null)}
function finish(){const win=B.win===0,adv=node!==null,ups=[];let join=null,end=false;const lv=adv?elv(NODES[node]):S.free.lv,first=adv&&win&&!S.clear[node];
  for(const i of new Set(S.team)){const n=gain(i,win?(8+lv*3)*(first?2:1):5);if(n)ups.push(CH[i].name)}
  if(first){S.clear[node]=1;const N=NODES[node];if(!own(N.id)){S.own[N.id]={lv:Math.min(LVMAX,1+N.w*2),xp:0};join=N.id}end=node===46}save();demo=false;(win?SND.win:SND.lose)();show('result',{win,adv,join,end,ups,n:node})}
const ACT={go:(v)=>{if(v==='map'&&arg.mp)show('map',arg.mp);else if(v==='team')show('team',{s:arg.s,back:arg.back,mp:arg.mp});else show(v)},
  team:()=>show('team',{back:scr==='map'||(scr==='result'&&arg.adv)?'map':scr==='free'||scr==='result'?'free':'title',mp:scr==='map'?{...arg}:null}),
  mute:()=>{S.mute=!S.mute;save();if(scr==='battle')ui.innerHTML=V.pause();else ui.querySelector('[data-a=mute]').textContent='音：'+(S.mute?'オフ':'オン')},
  diff:()=>{S.diff=(S.diff+1)%3;save();show('map',arg)},w:v=>show('map',{w:+v}),n:v=>show('map',{w:arg.w,n:+v}),fight:()=>fight(arg.n),
  slot:v=>show('team',{...arg,s:+v}),det:v=>show('det',{...arg,id:+v}),
  join:()=>{const s=arg.s??0,at=S.team.indexOf(arg.id);if(at<0){S.team[s]=arg.id;save()}show('team',{s:at<0?(s+1)%3:s,back:arg.back,mp:arg.mp})},
  st:(v,b)=>{const s=[...stats(arg.id)],i=+b.dataset.i;s[i]=clamp(s[i]+ +v,1,15);own(arg.id).s=s;save();const y=ui.scrollTop;show('det',arg);ui.scrollTop=y},
  auto:()=>{const b=CH[arg.id].base,s=[...stats(arg.id)];let r=room(arg.id),g=0;while(r>0&&g++<99){const i=s.map((v,k)=>[v>=15?99:v-b[k]-b[k]*.12,k]).sort((p,q)=>p[0]-q[0])[0][1];if(s[i]>=15)break;s[i]++;r--}own(arg.id).s=s;save();show('det',arg)},
  reset:()=>{const o=own(arg.id);delete o.s;delete o.w;delete o.m;save();show('det',arg)},
  f:(v,b)=>{S.free[b.dataset.k]=+v;save();show('free',arg)},opp:v=>show('opp',{i:+v}),setopp:v=>{S.free.opp[arg.i]=+v;save();show('free')},freego,
  next:()=>{if(!arg.adv)freego();else{const N=NODES[arg.n],nx=NODES[arg.win?Math.min(46,arg.n+1):arg.n];show(arg.end?'title':'map',arg.end?{}:{w:nx.w,n:nx.i})}},retry:()=>fight(arg.n),
  resume:()=>pause(false),quit:()=>{paused=false;const n=node;show(n===null?'free':'map',n===null?{}:{w:NODES[n].w,n})}};
ui.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;SND.tap();ACT[b.dataset.a](b.dataset.v,b)});
ui.addEventListener('change',e=>{const k={sw:'w',sm:'m'}[e.target.id];if(!k)return;own(arg.id)[k]=e.target.value;save();show('det',arg)});
$('pz').onclick=()=>pause(true);

/* ---------- くりかえし ---------- */
let last=0,acc=0,mapT=0;
function loop(n){const dt=Math.min(70,n-last||0);last=n;music();
  if(scr==='battle'||demo||scr==='result'){if(!paused){acc+=dt;while(acc>=16.6){acc-=16.6;if(scr!=='result'&&!(demo&&calm&&B.t>90)){feed();step()}}}
    render();if(scr==='battle'){hud();if(B.over>110)finish()}else if(demo&&B.over>60)startDemo()}
  else if(scr==='map'){mapT+=calm?0:dt/16.6;X.setTransform(D,0,0,D,0,0);backdrop(X,W,H,WORLDS[arg.w],0,mapT)}
  requestAnimationFrame(loop)}
/* ページが 新しくなっても、同じ バトルを やり直せる */
const hot=window.claude?.hot;let begun=false;const boot=d=>{if(begun)return;begun=true;if(d?.b?.cfg)battle(d.b.cfg,d.b.n);else show('title');requestAnimationFrame(loop)};
hot?.snapshot?.(()=>({b:scr==='battle'?cfg0:null}));if(hot?.ready)hot.ready(boot);else boot(hot?.data);
document.fonts?.ready.then(()=>size());
}
