/* バトル：1秒に60回 step() する。画面に関係なく 計算だけで動く */
const clamp=(v,a,b)=>v<a?a:v>b?b:v,rand=(a,b)=>a+Math.random()*(b-a);
/* s:出るまで a:当たる時間 e:あとのスキ d:ダメージ b:ふっとび基本 g:ふっとび成長 ang:角度 box:[前,上,幅,高さ] */
const ATK={
 j1:{s:3,a:3,e:7,d:3,b:2,g:1,ang:20,box:[8,-66,58,46]},
 j2:{s:3,a:3,e:8,d:3,b:2,g:1,ang:25,box:[8,-66,60,46]},
 j3:{s:4,a:4,e:14,d:5,b:5,g:5,ang:38,box:[8,-70,66,54]},
 sd:{s:6,a:4,e:12,d:9,b:5,g:8,ang:35,box:[8,-66,74,50]},
 up:{s:5,a:7,e:12,d:8,b:5.5,g:7,ang:85,pa:90,box:[-34,-142,74,84]},
 dn:{s:5,a:6,e:12,d:7,b:4.5,g:6.5,ang:65,pa:-25,both:1,box:[-66,-30,132,34]},
 an:{s:4,a:12,e:6,d:7,b:4,g:6,ang:45,both:1,box:[-42,-86,92,86],spin:1},
 af:{s:6,a:6,e:10,d:10,b:5,g:8.5,ang:38,box:[4,-74,74,60]},
 ad:{s:9,a:9,e:12,d:11,b:5,g:9,ang:-80,pa:-90,both:1,box:[-28,-30,56,56]},
 ss:{s:8,a:5,e:20,d:16,b:6,g:14.5,ang:35,big:1,box:[4,-74,92,62]},
 su:{s:8,a:7,e:20,d:15,b:6,g:14,ang:86,pa:90,big:1,box:[-42,-158,90,104]},
 sl:{s:8,a:6,e:20,d:14,b:6,g:13,ang:28,pa:-20,both:1,big:1,box:[-92,-34,184,38]}};
const REACH={fist:0,none:0,claw:4,fan:6,wrench:8,sword:14,hammer:12,staff:8,spear:18,drill:8,anchor:12,scythe:16};
const MCD={pillar:150,meteor:210,nova:190,dash:120,trap:170,tornado:180,cool:420,blink:170,gravity:220};
let B=null;const NOP=()=>0;let snd=NOP;

function mkF(o){const f={team:o.team,human:!!o.human,lv:o.lv||0,queue:o.queue,out:[],x:o.x,y:-20,vx:0,vy:0,face:o.x>0?-1:1,ult:0,ko:0,num:o.num,
  in:{x:0,y:0,p:0,w:0,g:0},buf:{j:0,p:0,w:0,m:0,u:0},ai:{t:0,x:0,g:0,hp:0,hw:0},boss:o.boss||0,plus:o.plus||0,training:o.training};load(f);f.inv=60;return f}
function load(f){const m=f.queue[0],c=CH[m.id],s=m.stats.map(v=>v+f.plus),b=f.boss;Object.assign(f,{c,wave:m.wave||c.wave,magic:m.magic||c.magic,
  pw:.72+.045*s[0],run:3.4+.27*s[1],jv:11.2+.36*s[2],mass:(.76+.045*s[3])*(b?1.35:1),tec:.75+.045*s[4],T:s[4],size:b?1.4:1,
  heat:0,sh:100,st:'free',t:0,ground:false,jumps:1,rec:1,ledge:0,inv:120,cdw:0,cdm:0,slow:0,burn:0,stun:0,combo:0,ct:0,stop:0,drop:0,dead:0,A:null,hitSet:null,lean:0,trail:0,downT:0,anim:0})}
function start(cfg){const w=WORLDS[cfg.w];B={cfg,w,t:0,pl:w.pl.map((p,i)=>({x:p[0],ox:p[0],h:p[1],w:p[2],m:p[3]||0,i})),F:[],P:[],Z:[],fx:[],shake:0,cut:null,over:0,win:null,ready:80,hw:w.hw,bx:w.hw+500,top:-780,bot:430,cam:{x:0,y:-130,z:.7}};
  const n=cfg.sides.length;cfg.sides.forEach((s,i)=>B.F.push(mkF({...s,num:i,x:n===1?0:-250+500*i/(n-1)})));return B}
const alive=f=>!f.dead&&!f.gone;
function foe(f){let r=null,d=1e9;for(const e of B.F)if(e.team!==f.team&&alive(e)){const k=Math.abs(e.x-f.x)+Math.abs(e.y-f.y)*.8+(e.inv>0?120:0);if(k<d){d=k;r=e}}return r}
const fx=(k,x,y,o={})=>{if(B.fx.length<240)B.fx.push({k,x,y,t:0,l:20,...o})};
const puff=(x,y,n=4,c='#ffffff')=>{for(let i=0;i<n;i++)fx('dust',x,y,{vx:rand(-2.5,2.5),vy:rand(-1.8,0),l:rand(14,26),r:rand(5,11),c})};
function set(f,st,t=0){f.st=st;f.t=t}

function hit(v,s,h){ // v:くらう人 s:こうげきした人
  if(!alive(v)||v.inv>0||v.st==='roll')return 0;const el=h.el,dir=h.dir||1;
  if(v.st==='shield'){v.sh-=h.d*(el==='rock'?2.6:1.7);v.vx=dir*Math.min(7,2+h.d*.3);v.stop=4;fx('block',v.x,v.y-45,{l:12});snd('block');if(v.sh<=0){v.sh=30;set(v,'dizzy',130);v.vy=-9;fx('txt',v.x,v.y-110,{s:'バリアブレイク！',l:60,c:'#ffe23d'});snd('break')}return 2}
  let d=h.d*(el==='steel'&&h.sp?1.15:1);v.heat=Math.min(999,v.heat+d);
  let sp=(h.b+h.g*v.heat/100)/v.mass;if(h.sp&&el==='wind')sp*=1.05;
  let a=(h.ang||0)*Math.PI/180;if(h.sp&&el==='wind')a=Math.max(a,70*Math.PI/180);if(h.sp&&el==='water'&&h.ang<80)a=Math.min(a,28*Math.PI/180),sp*=1.1;
  if(v.ground&&a<0){a=-a*.9}
  const arm=v.boss&&d<8;if(!arm){v.vx=Math.cos(a)*sp*dir;v.vy=-Math.sin(a)*sp;if(v.vy<-1)v.ground=false;set(v,'hit',Math.round(7+sp*1.35));v.A=null;v.kb=sp;v.trail=sp>11?40:0}
  const stop=h.multi?2:Math.min(11,3+d*.4);v.stop=stop;if(s&&!h.sp)s.stop=stop;if(sp>15)B.shake=Math.max(B.shake,Math.min(14,sp*.5));
  if(s){s.ult=Math.min(100,s.ult+d*(h.sp&&el==='light'?1.2:.85)*(h.ult?0:1));s.last=v;v.by=s;v.byT=300}v.ult=Math.min(100,v.ult+d*.45);
  if(h.sp){if(el==='fire')v.burn=150;if(el==='ice')v.slow=110;if(el==='bolt'&&!arm)v.t+=9;if(el==='leaf'&&s)s.heat=Math.max(0,s.heat-d*.35);if(el==='dark'){v.ult=Math.max(0,v.ult-d);if(s)s.ult=Math.min(100,s.ult+d*.4)}}
  fx('hit',v.x-dir*10,v.y-45*v.size,{l:14+Math.min(10,sp*.4),r:16+Math.min(46,sp*1.7),c:h.sp?EL[el][1]:'#ffffff',c2:h.sp?EL[el][2]:'#ffd12e',a:rand(0,6)});fx('num',v.x+rand(-14,14),v.y-100*v.size,{s:Math.round(d)||1,l:32,c:'#fff'});
  snd(sp>15?'big':d>7?'mid':'small');return 1}
const boxHit=(v,x,y,w,h)=>{const s=v.size;return v.x+20*s>x&&v.x-20*s<x+w&&v.y>y&&v.y-82*s<y+h};
const circHit=(v,x,y,r)=>{const s=v.size,X=clamp(x,v.x-20*s,v.x+20*s),Y=clamp(y,v.y-82*s,v.y);return(X-x)**2+(Y-y)**2<r*r};

/* ---- 波動 ---- */
function wave(f,k){const T=f.wave,q=f.tec,e=f.c.el,x=f.x+f.face*30*f.size,y=f.y-38*f.size,P=(o)=>B.P.push({x,y,vx:f.face*9,vy:0,r:13+15*k,l:80,own:f,team:f.team,el:e,d:(6+9*k)*q,b:4,g:4+6*k,ang:35,T,hit:new Map(),t:0,...o});
  f.cdw=34-f.T;snd('wave');fx('ring',x,y,{l:14,r:20+30*k,c:EL[e][1]});
  if(T==='ball')P({vx:f.face*(9+k*3)});
  if(T==='wide')P({vx:f.face*8,r:24+18*k,l:42,pierce:1,d:(5+7*k)*q});
  if(T==='boom')P({vx:f.face*13,l:96,pierce:1,re:26,d:(5+6*k)*q});
  if(T==='spread')for(const a of[-.32,0,.32])P({vx:f.face*9*Math.cos(a),vy:9*Math.sin(a),r:10+8*k,l:46,d:(3.4+4*k)*q});
  if(T==='bounce')P({vx:f.face*7,vy:-5,l:130,grav:.42,d:(6+7*k)*q});
  if(T==='home')P({vx:f.face*5,l:130,home:1,r:12+12*k,d:(5+7*k)*q});
  if(T==='roll')P({vx:f.face*8.5,y:f.y-16,r:17+12*k,l:85,grav:.8,roll:1,ang:62,d:(6+8*k)*q});
  if(T==='beam')B.Z.push({box:1,x:f.face>0?x:x-(300+140*k),y:y-(13+12*k),w:300+140*k,h:26+24*k,dl:3,l:15,own:f,team:f.team,el:e,d:(6+8*k)*q,b:4,g:4+5*k,ang:28,hit:new Map(),t:0,look:'beam',dir:f.face})}
/* ---- 魔法 ---- */
function magic(f){const M=f.magic,q=f.tec,e=f.c.el,t=foe(f),base={own:f,team:f.team,el:e,hit:null,t:0},Z=o=>B.Z.push({...base,hit:new Map(),...o});
  f.cdm=f.cdmMax=Math.round(MCD[M]*(1.12-.02*f.T));snd('magic');fx('ring',f.x,f.y-45,{l:18,r:60,c:EL[e][1]});
  const aim=(r)=>t&&Math.abs(t.x-f.x)<r?t.x:f.x+f.face*170;set(f,'cast',22);
  if(M==='pillar'){const X=aim(420),Y=floorAt(X,t?t.y:f.y);Z({box:1,x:X-38,y:Y-230,w:76,h:230,dl:22,l:16,d:12*q,b:6,g:9,ang:86,look:'pillar'})}
  if(M==='meteor')for(let i=0;i<3;i++){const X=aim(520)+(i-1)*85+rand(-15,15);B.P.push({...base,hit:new Map(),x:X-f.face*160,y:-640-i*110,vx:f.face*3,vy:12,r:24,l:120,d:8*q,b:5,g:7,ang:55,T:'meteor'})}
  if(M==='nova'){set(f,'cast',34);Z({r:125*f.size,fol:f,x:f.x,y:f.y-42,dl:14,l:9,d:13*q,b:6,g:10,ang:45,rad:1,look:'nova'})}
  if(M==='dash'){set(f,'rush',20);f.hitSet=new Set();f.vy=Math.min(f.vy,-1.5)}
  if(M==='trap')B.P.push({...base,hit:new Map(),x:f.x,y:f.y-20,vx:f.face*4,vy:-4,r:20,l:560,grav:.6,d:14*q,b:6,g:10,ang:80,T:'trap',arm:28});
  if(M==='tornado')B.P.push({...base,hit:new Map(),x:f.x+f.face*40,y:f.y-50,vx:f.face*3.4,vy:0,r:46,l:95,d:2.6*q,b:3.4,g:2.4,ang:80,T:'tornado',pierce:1,re:11,multi:1});
  if(M==='cool'){set(f,'cast',36);f.heat=Math.max(0,f.heat-(12+f.T*.7));f.burn=0;for(let i=0;i<9;i++)fx('spark',f.x+rand(-30,30),f.y-rand(0,80),{vy:-1.5,l:40,c:'#8dffe0',r:8})}
  if(M==='blink'){fx('ring',f.x,f.y-45,{l:16,r:50,c:'#fff'});if(t&&Math.hypot(t.x-f.x,t.y-f.y)<480){f.face=Math.sign(t.x-f.x)||1;f.x=clamp(t.x+f.face*54,-B.hw+12,B.hw-12);f.y=Math.min(t.y,-1);f.face*=-1}else f.x+=f.face*200;f.vx=0;f.vy=0;f.ground=false;fx('ring',f.x,f.y-45,{l:16,r:50,c:EL[e][1]});attack(f,'bk')}
  if(M==='gravity')B.P.push({...base,hit:new Map(),x:f.x+f.face*50,y:f.y-60,vx:f.face*4,vy:0,r:26,l:85,d:12*q,b:6,g:9,ang:65,T:'gravity',pull:1})}
ATK.bk={s:7,a:5,e:12,d:11,b:5,g:9,ang:40,sp:1,box:[4,-74,78,62]};
function recover(f){f.rec=0;f.vy=-17.5;f.vx=f.in.x*7;if(f.in.x)f.face=Math.sign(f.in.x);set(f,'rise',22);f.hitSet=new Set();f.ground=false;snd('jump');puff(f.x,f.y,6,EL[f.c.el][2]);fx('ring',f.x,f.y,{l:16,r:46,c:EL[f.c.el][1]})}
function ultra(f){f.ult=0;B.cut={f,t:0};f.inv=Math.max(f.inv,100);set(f,'cast',64);f.vx=0;f.vy=0;snd('ult');const k=f.c.id%3,q=f.tec*.5+f.pw*.5,t=foe(f),base={own:f,team:f.team,el:f.c.el,t:0,ult:1};if(t)f.face=Math.sign(t.x-f.x)||f.face;
  if(k===0)B.Z.push({...base,hit:new Map(),box:1,x:f.face>0?f.x+20:f.x-1420,y:f.y-135,w:1400,h:150,dl:22,l:44,re:7,last:38,d:4*q,b:2,g:1,fd:14*q,fb:10,fg:14,ang:24,dir:f.face,look:'beam'});
  if(k===1)for(let i=0;i<13;i++)B.P.push({...base,hit:new Map(),x:(t?t.x:0)*.6+rand(-330,330),y:-700-i*105,vx:rand(-1,1),vy:15,r:40,l:200,d:11*q,b:7,g:10,ang:60,T:'meteor'});
  if(k===2)B.Z.push({...base,hit:new Map(),r:290,fol:f,x:f.x,y:f.y-45,dl:30,l:16,d:27*q,b:10,g:15,ang:42,rad:1,look:'nova'})}

function floorAt(x,y){if(Math.abs(x)>B.hw)return 0;let r=0;for(const p of B.pl)if(Math.abs(x-p.x)<p.w/2&&-p.h>=y-12&&-p.h<r)r=-p.h;return r}
function attack(f,k){f.A={k,...ATK[k]};if(f.chg){const c=f.chg;f.A.d*=1+c*.45;f.A.g*=1+c*.18;f.chg=0}set(f,'atk');f.hitSet=new Set();if(f.A.big)snd('swing');else snd('swish')}
const quick=f=>{const i=f.in;if(!f.ground)return i.y<-.5?'up':i.y>.5?'ad':Math.abs(i.x)>.35?'af':'an';if(i.y<-.5)return'up';if(i.y>.5)return'dn';if(Math.abs(i.x)>.45)return'sd';f.combo=f.ct>0?f.combo%3+1:1;return'j'+f.combo};

function stepF(f){const i=f.in,b=f.buf;f.anim++;
  if(f.gone)return;
  if(f.dead){if(--f.dead<=0){f.queue.shift();if(!f.queue.length){f.gone=1;f.dead=0;return}const u=f.ult;load(f);f.ult=u;f.x=f.human||B.F.length<3?0:rand(-150,150);f.y=-330;f.vx=f.vy=0;fx('ring',f.x,f.y-40,{l:26,r:90,c:'#fff'});snd('join')}return}
  for(const k in b)if(b[k]>0)b[k]--;
  if(f.stop>0){f.stop--;return}
  for(const k of['inv','cdw','cdm','slow','ct','drop','trail'])if(f[k]>0)f[k]--;if(f.byT>0&&--f.byT<=0)f.by=null;
  if(f.burn>0&&--f.burn%30===0){f.heat+=1;fx('spark',f.x,f.y-50,{vy:-2,l:20,c:'#ff7a2e',r:9})}
  if(f.st!=='shield'&&f.sh<100)f.sh=Math.min(100,f.sh+.22);
  if(f.trail>0&&f.anim%2===0)fx('dust',f.x,f.y-40,{l:26,r:13,c:'#fff',vx:0,vy:0});
  const S=f.st,sl=f.slow>0?.6:1,free=S==='free'||S==='wchg';let grav=.62,ctrl=free?1:S==='atk'&&!f.ground?.7:0;
  if(S==='ledge'){f.vx=f.vy=0;if(++f.t>26||b.j){b.j=0;f.vy=-12.5;f.vx=-Math.sign(f.x)*4.6;f.inv=Math.max(f.inv,22);set(f,'free');f.jumps=1;f.rec=1;snd('jump')}else if(i.y>.6){set(f,'free');f.y+=30}return}
  if(free&&S==='free'){
    if(b.u&&f.ult>=100){b.u=0;ultra(f);return}
    if(i.g&&f.ground&&f.sh>8){set(f,'shield')}
    else if(b.p){b.p=0;if(f.ground){set(f,'chg');f.dir=null}else{if(Math.abs(i.x)>.35)f.face=Math.sign(i.x);attack(f,quick(f))}}
    else if(b.w){if(f.cdw<=0){b.w=0;set(f,'wchg')}}
    else if(b.m){if((i.y<-.5||(!f.ground&&Math.abs(f.x)>B.hw))&&f.rec&&!f.ground||i.y<-.5&&f.rec){b.m=0;recover(f);return}else if(f.cdm<=0){b.m=0;if(Math.abs(i.x)>.35)f.face=Math.sign(i.x);magic(f)}}
  }
  if(f.st==='free'&&b.j){if(f.ground){b.j=0;f.vy=-f.jv;f.ground=false;puff(f.x,f.y,3);snd('jump')}else if(f.jumps>0){b.j=0;f.jumps--;f.vy=-f.jv*.93;fx('ring',f.x,f.y,{l:12,r:30,c:'#fff'});snd('jump')}}
  switch(f.st){
  case'chg':f.t++;ctrl=0;if(Math.abs(i.x)>.35)f.face=Math.sign(i.x);if(!i.p||f.t>75){if(f.t<9)attack(f,quick(f));else{f.chg=Math.min(1,(f.t-8)/45);attack(f,i.y<-.5?'su':i.y>.5?'sl':'ss')}}else if(f.t>10&&f.t%6===0)fx('spark',f.x+rand(-25,25),f.y-rand(5,70),{vy:-1,l:16,c:'#ffe23d',r:8});break;
  case'wchg':f.t++;if(Math.abs(i.x)>.35)f.face=Math.sign(i.x);ctrl=.35;if((!i.w&&f.t>5)||f.t>75){const k=Math.min(1,Math.max(0,f.t-8)/48);wave(f,k);set(f,'cast',13)}break;
  case'atk':{const A=f.A,z=f.size,R=REACH[f.c.wpn]*(A.both?.5:1);f.t++;if(f.t>A.s&&f.t<=A.s+A.a){const[ox,oy,w,h]=A.box,W=(w+R*(A.both?2:1))*z,X=A.both?f.x-W/2:f.face>0?f.x+ox*z:f.x-ox*z-W;for(const v of B.F)if(v.team!==f.team&&!f.hitSet.has(v)&&boxHit(v,X,f.y+(oy-(A.pa===90?R:0))*z,W,h*z)){const r=hit(v,f,{d:A.d*f.pw,b:A.b,g:A.g,ang:A.ang,dir:A.both&&A.k!=='up'&&A.k!=='su'?Math.sign(v.x-f.x)||f.face:f.face,el:f.c.el,sp:A.sp});if(r)f.hitSet.add(v)}}
    if(f.t===A.s+1&&A.big&&f.ground)f.vx+=f.face*4;
    if(A.k[0]==='j'&&A.k!=='j3'&&f.t>A.s+A.a&&b.p){b.p=0;f.ct=10;attack(f,quick(f));break}
    if(f.t>=A.s+A.a+A.e){f.ct=14;f.A=null;set(f,'free')}break}
  case'shield':f.sh-=.32;f.vx*=.8;if(f.sh<=0){f.sh=30;set(f,'dizzy',120);snd('break');break}
    if(Math.abs(i.x)>.6&&f.t>5){f.face=-Math.sign(i.x);set(f,'roll',20);f.vx=Math.sign(i.x)*10.5;snd('swish');break}
    if(b.p){b.p=0;const v=foe(f);if(v&&Math.abs(v.x-f.x)<78*f.size&&Math.abs(v.y-f.y)<50&&v.inv<=0){const st=v.st;v.st='free';hit(v,f,{d:7*f.pw,b:7,g:6,ang:50,dir:Math.abs(i.x)>.3?Math.sign(i.x):f.face,el:f.c.el});fx('txt',f.x,f.y-110,{s:'なげ！',l:34,c:'#fff'})}set(f,'cast',18);break}
    f.t++;if(!i.g&&f.t>8)set(f,'free');break;
  case'roll':if(--f.t<=0){f.vx*=.3;set(f,'free')}break;
  case'cast':f.vx*=.88;if(!f.ground)grav=.3;if(--f.t<=0)set(f,'free');break;
  case'rush':f.vx=f.face*15.5;f.vy=0;grav=0;if(f.t%3===0)fx('dust',f.x,f.y-35,{l:18,r:16,c:EL[f.c.el][2],vx:0,vy:0});for(const v of B.F)if(v.team!==f.team&&!f.hitSet.has(v)&&boxHit(v,f.x-28*f.size,f.y-72*f.size,56*f.size,70*f.size)){if(hit(v,f,{d:11*f.tec,b:5,g:9,ang:38,dir:f.face,el:f.c.el,sp:1})){f.hitSet.add(v);f.t=Math.min(f.t,4)}}if(--f.t<=0){f.vx*=.35;set(f,'free')}break;
  case'rise':ctrl=.6;for(const v of B.F)if(v.team!==f.team&&!f.hitSet.has(v)&&circHit(v,f.x,f.y-45,46*f.size)){f.hitSet.add(v);hit(v,f,{d:6*f.tec,b:5,g:5,ang:80,dir:f.face,el:f.c.el,sp:1})}if(--f.t<=0)set(f,'free');break;
  case'dizzy':f.vx*=.9;if(--f.t<=0||(f.human&&f.t%9===0&&(b.p||b.j)&&(f.t-=12)<0))set(f,'free');break;
  case'hit':f.vx+=i.x*.09;f.vx*=.982;grav=f.vy<0?.34:.5;if(--f.t<=0)set(f,'free');break}
  // うごき
  if(ctrl){const mx=f.run*sl*ctrl,ax=f.ground?1.1:.55;if(Math.abs(i.x)>.2){const g=i.x*mx;if(!(Math.abs(f.vx)>mx&&Math.sign(f.vx)===Math.sign(g)))f.vx+=clamp(g-f.vx,-ax,ax);if(f.st==='free')f.face=Math.sign(i.x)}else if(f.ground)f.vx*=.72;else f.vx*=.97}
  else if(f.ground&&!['rush','roll','hit'].includes(f.st))f.vx*=.84;
  if(f.ground&&i.y>.7&&f.st==='free'){if(++f.downT>9&&f.y<-5){f.drop=9;f.ground=false;f.y+=4;f.downT=0}}else f.downT=0;
  const py=f.y;if(!f.ground){f.vy=Math.min(f.vy+grav,f.st==='hit'?18:i.y>.6&&f.vy>0&&free?17:12.5)}
  f.x+=f.vx;f.y+=f.vy;
  if(f.ground){const p=f.on;if(p){f.x+=p.dx||0;if(Math.abs(f.x-p.x)>p.w/2+6)f.ground=false}else if(Math.abs(f.x)>B.hw+6)f.ground=false}
  if(!f.ground&&f.vy>=0){let L=null,on=null;if(Math.abs(f.x)<B.hw+6&&py<=6&&f.y>=0)L=0;if(!f.drop)for(const p of B.pl)if(Math.abs(f.x-p.x)<p.w/2+6&&py<=-p.h+6&&f.y>=-p.h&&(L===null||-p.h<L)){L=-p.h;on=p}
    if(L!==null){f.y=L;f.on=on;if(f.st==='hit'&&f.vy>9&&f.t>4){f.vy*=-.55;puff(f.x,L,5)}else{if(f.vy>7)puff(f.x,L,3);f.vy=0;f.ground=true;f.jumps=1;f.rec=1;f.ledge=0;if(f.st==='atk'&&['an','af','ad'].includes(f.A.k)){f.A=null;set(f,'cast',5)}if(f.st==='rise')set(f,'free')}}}
  if(!f.ground&&f.y>8&&f.y<150&&Math.abs(f.x)<B.hw){const s=Math.sign(f.x)||1;f.x=s*(B.hw+3);if(f.vx*s<0)f.vx=0}
  if(!f.ground&&f.vy>0&&f.ledge<4&&['free','rise'].includes(f.st)&&f.y>8&&f.y<92&&Math.abs(Math.abs(f.x)-B.hw)<38&&!(i.y>.6)){f.ledge++;f.x=Math.sign(f.x)*(B.hw+8);f.y=62;f.face=-Math.sign(f.x);f.inv=Math.max(f.inv,14);set(f,'ledge')}
  if(Math.abs(f.x)>B.bx||f.y>B.bot||(f.y<B.top&&(f.st==='hit'||f.y<B.top-250)))ko(f)}
function ko(f){const X=clamp(f.x,-B.bx,B.bx),Y=clamp(f.y,B.top,B.bot);fx('ko',X,Y,{l:46,c:f.c.c1,a:Math.atan2(-130-Y,-X)});B.shake=16;snd('ko');f.koN=(f.koN||0)+1;if(f.by&&f.by.team!==f.team)f.by.ko++;f.by=null;f.out.push(f.queue[0].id);f.dead=f.training?40:75;f.st='free';f.vx=f.vy=0;if(f.training)f.queue.push(f.queue[0]);if(f.human)B.lost=(B.lost||0)+1}

function stepP(p){const e=B.F;p.t++;p.l--;if(p.arm>0)p.arm--;
  if(p.T==='boom')p.vx-=Math.sign(p.vx0??=p.vx)*.3;
  if(p.home){const t=foe(p.own);if(t){const a=Math.atan2(t.y-42-p.y,t.x-p.x),v=5.6;p.vx+=(Math.cos(a)*v-p.vx)*.06;p.vy+=(Math.sin(a)*v-p.vy)*.06}}
  if(p.pull){p.vx*=.95;for(const v of e)if(v.team!==p.team&&alive(v)&&v.inv<=0){const dx=p.x-v.x,dy=p.y-(v.y-40),d=Math.hypot(dx,dy);if(d<250&&d>12){v.vx+=dx/d*.85;if(!v.ground||dy<-40)v.vy+=dy/d*.6}}}
  if(p.grav)p.vy=Math.min(14,p.vy+p.grav);const oy=p.y;p.x+=p.vx;p.y+=p.vy;
  if(p.grav||p.T==='meteor'){let L=null;if(Math.abs(p.x)<B.hw&&oy+p.r<=8&&p.y+p.r>=0)L=0;if(p.grav)for(const q of B.pl)if(Math.abs(p.x-q.x)<q.w/2&&oy+p.r<=-q.h+8&&p.y+p.r>=-q.h&&p.vy>=0)L=-q.h;
    if(L!==null){if(p.T==='meteor'){p.l=0;fx('boom',p.x,L-10,{l:18,r:p.r*2,c:EL[p.el][1]});puff(p.x,L,4);snd('mid');for(const v of e)if(v.team!==p.team&&!p.hit.has(v)&&circHit(v,p.x,L-10,p.r*1.7))hit(v,p.own,{...p,sp:1,dir:Math.sign(v.x-p.x)||1});return}p.y=L-p.r;if(p.roll)p.vy=0;else if(p.T==='trap'){p.vy=0;p.vx=0}else p.vy=-Math.abs(p.vy)*.86}}
  if(p.l<=0){if(p.pull){fx('boom',p.x,p.y,{l:18,r:110,c:EL[p.el][1]});snd('mid');for(const v of e)if(v.team!==p.team&&circHit(v,p.x,p.y,100))hit(v,p.own,{...p,sp:1,dir:Math.sign(v.x-p.x)||p.own.face})}return}
  if(p.pull||p.arm>0)return;
  for(const v of e)if(v.team!==p.team&&alive(v)){const h=p.hit.get(v);if(h!==undefined&&(!p.re||p.t-h<p.re))continue;if(circHit(v,p.x,p.y,p.T==='trap'?p.r*1.5:p.r)){const dir=p.T==='tornado'||p.T==='trap'?Math.sign(v.x-p.x)||1:Math.sign(p.vx)||p.own.face,r=hit(v,p.own,{...p,sp:1,dir});if(r){p.hit.set(v,p.t);if(p.T==='trap')fx('boom',p.x,p.y,{l:18,r:80,c:EL[p.el][1]});if(p.T==='tornado'){v.vx=p.vx+(p.x-v.x)*.08;v.vy=-3.2}if(!p.pierce){p.l=0;return}}}}
  for(const o of B.P)if(o!==p&&o.team!==p.team&&!p.pierce&&!o.pierce&&p.l>0&&o.l>0&&!o.pull&&o.T!=='meteor'&&p.T!=='meteor'&&o.T!=='trap'&&p.T!=='trap'&&Math.hypot(o.x-p.x,o.y-p.y)<o.r+p.r){const w=p.d-o.d;fx('boom',(o.x+p.x)/2,(o.y+p.y)/2,{l:14,r:40,c:'#fff'});snd('small');if(w<2)p.l=0;if(w>-2)o.l=0}}
function stepZ(z){z.t++;if(z.fol){z.x=z.fol.x;z.y=z.fol.y-42}if(z.t===z.dl){snd(z.ult?'big':'mid');if(z.ult)B.shake=14}if(z.t<=z.dl)return;const n=z.t-z.dl;if(n>z.l){z.dead=1;return}
  for(const v of B.F)if(v.team!==z.team&&alive(v)){const h=z.hit.get(v),fin=z.last&&n>=z.last;if(h!==undefined&&!(z.re&&(z.t-h>=z.re))&&!(fin&&!z.fin?.has(v)))continue;if(z.box?boxHit(v,z.x,z.y,z.w,z.h):circHit(v,z.x,z.y,z.r)){if(fin){(z.fin??=new Set()).add(v)}const r=hit(v,z.own,{...z,sp:1,...(fin?{d:z.fd,b:z.fb,g:z.fg}:{multi:!!z.re}),dir:z.dir||Math.sign(v.x-z.x-(z.box?z.w/2:0))||z.own.face});if(r)z.hit.set(v,fin?1e9:z.t)}}}

/* ---- コンピューターの 考えかた lv 0(うごかない)〜9 ---- */
function think(f){const i=f.in,a=f.ai,L=f.lv,t=foe(f);if(f.dead||f.gone)return;if(!L){i.x=i.y=i.p=i.w=i.g=0;if(Math.abs(f.x)>B.hw-10||f.y>10){i.x=-Math.sign(f.x);if(f.vy>2){if(f.jumps)f.buf.j=2;else if(f.rec&&f.y>0){i.y=-1;f.buf.m=2}}}return}
  i.p=a.hp>0?(a.hp--,1):0;i.w=a.hw>0?(a.hw--,1):0;i.g=a.g>0?(a.g--,1):0;
  const off=Math.abs(f.x)>B.hw-4||f.y>12;
  if(off&&!f.ground){i.x=-Math.sign(f.x);i.y=0;a.hp=a.hw=0;if(f.vy>1.5&&f.st==='free'){if(f.jumps>0&&(f.y>-60||f.y>40)){f.buf.j=2}else if(!f.jumps&&f.rec&&f.y>(L<3?90:40)&&(L>2||Math.random()<.08)){i.y=-1;f.buf.m=2}}return}
  if(!t){i.x=0;return}const dx=t.x-f.x,dy=t.y-f.y,ad=Math.abs(dx),s=Math.sign(dx)||1;
  if(f.ground&&f.st==='free'&&!a.g&&Math.random()<L*.011){let d=t.st==='atk'&&ad<130&&Math.abs(dy)<90;for(const p of B.P)if(p.team!==f.team&&Math.abs(p.x-f.x)<150&&Math.abs(p.y-f.y+40)<70&&!p.pull)d=true;if(d){a.g=16+rand(0,14)|0;a.t=a.g}}
  if(--a.t>0){i.x=a.x;if(a.away&&Math.abs(f.x+a.x*50)>B.hw)i.x=0;if(!a.away&&Math.abs(f.x)>B.hw-46&&Math.sign(f.x)===Math.sign(i.x)&&f.ground)i.x=0;return}
  a.t=Math.max(3,Math.round(rand(.7,1.3)*(30-L*2.9)));a.away=0;a.x=0;i.y=0;if(f.st!=='free')return;
  const go=Math.random()<.34+L*.075,rch=(66+REACH[f.c.wpn])*f.size,hot=t.heat>70-L*3,tOff=Math.abs(t.x)>B.hw-10;
  if(!go){a.x=Math.random()<.5?s*.7:Math.random()<.5?-s*.6:0;a.away=1;if(Math.random()<.12)f.buf.j=3;return}
  if(f.ult>=100&&(f.c.id%3===1||ad<(f.c.id%3===2?230:700))&&Math.abs(dy)<150&&t.inv<=0&&Math.random()<.3+L*.08){f.face=s;f.buf.u=4;return}
  if(f.cdm<=0&&Math.random()<.2+L*.035){const M=f.magic,ok=M==='cool'?f.heat>45&&ad>220:M==='nova'?ad<120&&Math.abs(dy)<90:M==='dash'?ad<270&&ad>60&&Math.abs(dy)<45&&!tOff:M==='trap'?ad<260:M==='meteor'||M==='pillar'?ad<430&&!tOff:M==='blink'?ad>120&&ad<450&&!tOff:ad<280&&Math.abs(dy)<110;if(ok){f.face=s;f.buf.m=3;return}}
  if(ad<rch+14&&Math.abs(dy)<62){f.face=s;i.x=0;const r=Math.random();if(hot&&r<.55){a.hp=12+rand(0,L*4)|0;a.t=a.hp+4;f.buf.p=4;i.p=1;a.x=0;if(r<.12)i.y=-1}else if(r<.45){f.buf.p=4;a.t=6}else if(r<.75){i.x=a.x=s;f.buf.p=4;a.t=9}else if(r<.88){i.y=1;f.buf.p=4;a.t=7}else{a.g=20;a.t=20}return}
  if(ad<85&&dy<-55&&dy>-190){if(f.ground&&Math.random()<.5){i.y=-1;f.buf.p=4;a.t=8;if(hot)a.hp=11}else{f.buf.j=4;a.x=s*.3;a.t=9;a.air=1}return}
  if(!f.ground&&ad<100&&Math.abs(dy)<90){i.y=dy>45?1:0;i.x=a.x=s;f.buf.p=4;return}
  if(ad>170&&ad<520&&Math.abs(dy)<85&&f.cdw<=0&&Math.random()<.4){f.face=s;i.x=0;a.hw=Math.random()<.5?2:8+rand(0,40)|0;f.buf.w=4;i.w=1;a.t=a.hw+6;return}
  a.x=s;a.t=Math.min(a.t+4,Math.max(4,ad/9|0));if(dy<-75&&Math.random()<.65)f.buf.j=4;else if(dy>60&&f.ground&&f.y<-5){i.y=1;a.x=0;a.t=12}else if(ad>200&&Math.random()<.13)f.buf.j=4}

function step(){B.t++;if(B.shake>0)B.shake=Math.max(0,B.shake-.7);
  for(const e of B.fx){e.t++;if(e.vx)e.x+=e.vx;if(e.vy)e.y+=e.vy}B.fx=B.fx.filter(e=>e.t<e.l);
  if(B.cut){if(++B.cut.t>48)B.cut=null;return}
  if(B.ready>0){B.ready--;if(B.ready===20)snd('go');for(const f of B.F){f.anim++;f.vy=0;const y=floorAt(f.x,-20);f.y=0;f.ground=true;f.on=null}return}
  for(const p of B.pl)if(p.m){const n=p.ox+Math.sin(B.t*.012+(p.i%2?Math.PI:0))*p.m;p.dx=n-p.x;p.x=n}
  for(const f of B.F){if(!f.human||f.auto)think(f);stepF(f)}
  for(const p of B.P)if(p.l>0)stepP(p);B.P=B.P.filter(p=>p.l>0&&Math.abs(p.x)<B.bx+200&&p.y<B.bot+100);
  for(const z of B.Z)stepZ(z);B.Z=B.Z.filter(z=>!z.dead);
  if(!B.over){const T=new Set(B.F.filter(f=>!(f.gone||(f.dead&&f.queue.length<2))).map(f=>f.team));if(T.size<=1){B.over=1;B.win=T.size?[...T][0]:B.F.find(f=>!f.human).team}}else B.over++}
