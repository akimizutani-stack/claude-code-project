/* 絵を かく しくみ。キャラは 部品の 組み合わせで 描く */
const TAU=Math.PI*2,INK='#1d1a2b';
const shade=(h,k)=>{const n=parseInt(h.slice(1),16),f=v=>Math.max(0,Math.min(255,Math.round(k<0?v*(1+k):v+(255-v)*k)));return`rgb(${f(n>>16)},${f(n>>8&255)},${f(n&255)})`};
const PC={};const path=d=>PC[d]??=new Path2D(d);
function pen(x){ // 線つきの 図形を かく 道具
  const o={
    s(d,f,w=3){const p=typeof d==='string'?path(d):d;x.fillStyle=f;x.fill(p);if(w){x.strokeStyle=INK;x.lineWidth=w;x.lineJoin=x.lineCap='round';x.stroke(p)}},
    e(X,Y,a,b,f,w=3,r=0){x.beginPath();x.ellipse(X,Y,a,b,r,0,TAU);x.fillStyle=f;x.fill();if(w){x.strokeStyle=INK;x.lineWidth=w;x.stroke()}},
    b(X,Y,W,H,r,f,w=3){x.beginPath();x.roundRect(X,Y,W,H,r);x.fillStyle=f;x.fill();if(w){x.strokeStyle=INK;x.lineWidth=w;x.stroke()}},
    ring(a,b,c,w){x.beginPath();x.ellipse(0,0,a,b,0,0,TAU);x.strokeStyle=c;x.lineWidth=w;x.stroke()},
    l(p,c,w){x.beginPath();for(let i=0;i<p.length;i+=2)x[i?'lineTo':'moveTo'](p[i],p[i+1]);x.strokeStyle=c;x.lineWidth=w;x.lineCap=x.lineJoin='round';x.stroke()},
    star(X,Y,r,f,n=5,q=.5,w=3,a=0){x.beginPath();for(let i=0;i<n*2;i++){const g=i*Math.PI/n-Math.PI/2+a,k=i%2?r*q:r;x.lineTo(X+Math.cos(g)*k,Y+Math.sin(g)*k)}x.closePath();x.fillStyle=f;x.fill();if(w){x.strokeStyle=INK;x.lineWidth=w;x.lineJoin='round';x.stroke()}},
    at(X,Y,r,f,sx=1,sy=sx){x.save();x.translate(X,Y);x.rotate(r);x.scale(sx,sy);f();x.restore()}};
  return o}
const FLAME='M0-26C5-14 17-9 17 7C17 19 9 25 0 25C-9 25-17 19-17 7C-17-2-10-6-9-16C-4-13-3-18 0-26Z';

function weapon(p,c){const a=c.c1,b=c.c2,m='#dfe6f2';switch(c.wpn){
  case'sword':p.s('M-4-6L-4-46L2-56L7-46L7-6Z',m);p.b(-10,-8,24,6,3,b);break;
  case'hammer':p.b(-3,-40,8,46,3,'#8a5a34');p.b(-19,-58,40,24,6,b);p.b(-19,-58,9,24,4,shade(b,-.25));break;
  case'staff':p.b(-2,-42,6,54,3,'#8a5a34');p.star(1,-50,13,b);break;
  case'spear':p.b(-2,-48,6,66,3,'#8a5a34');p.s('M1-70L11-48L1-42L-9-48Z',m);break;
  case'claw':for(const k of[-8,0,8])p.s(`M${k-3}-6L${k+4}-26L${k+5}-5Z`,m,2.5);break;
  case'drill':p.s('M-14-6L0-46L14-6Z',m);p.l([-10,-14,10,-18],INK,2.5);p.l([-6,-26,6,-29],INK,2.5);break;
  case'anchor':p.b(-3,-48,7,50,3,'#8794aa');p.s('M-22-22C-20-60 22-60 24-22L14-30C10-46-8-46-12-30Z','#8794aa');p.e(1,4,6,6,b);break;
  case'fan':p.s('M0-4L-22-36C-8-50 14-50 26-34Z',b);p.l([0,-6,-6,-42],INK,2);p.l([0,-6,10,-42],INK,2);break;
  case'wrench':p.b(-4,-38,9,42,4,'#a9b6c9');p.s('M-13-54L-5-46L6-46L14-54C18-42 10-34 1-34C-8-34-17-42-13-54Z','#a9b6c9');break;
  case'scythe':p.b(-2,-52,6,70,3,'#6b4a3a');p.s('M-2-54C18-66 40-52 42-32C30-44 14-46-2-42Z',m);break}}
function behind(p,c,t,run){const w=Math.sin(t*.12)*3+run*7,a=c.c1,b=c.c2;switch(c.back){
  case'cape':p.s(`M-8-44L8-44L4-6L${-30-w}-3L${-24-w}-14Z`,b);break;
  case'scarf':p.s(`M-6-46L${-34-w}${-52+w}L${-40-w}${-40+w}L-6-36Z`,b);break;
  case'wing':p.at(-10,-38,-.3-Math.sin(t*.18)*.25,()=>p.s('M0 0C-14-28-36-26-44-10C-36-8-36-4-34 0C-26 0-26 4-24 8C-14 10-4 8 0 0Z',a==='#fdfdff'?'#ffffff':shade(a,.25)));break;
  case'bat':p.at(-8,-38,-.3-Math.sin(t*.16)*.25,()=>p.s('M0 0C-12-30-34-32-48-22C-42-14-44-6-46 0C-36-6-32-2-28 8C-20 0-12 2-4 10Z',b));break;
  case'shell':p.e(-14,-26,20,23,b);p.l([-14,-48,-22,-8],INK,2.5);break;
  case'tail':p.s(`M-10-18C-34-14-34-34-40-46C-52-28-${46+Math.abs(w)}-2-10-6Z`,c.el==='fire'?b:a);break;
  case'jet':p.b(-32,-46,17,32,7,'#8794aa');p.at(-24,-4,Math.PI,()=>p.s(FLAME,'#ffb02e',2.5),.42,.42+Math.abs(Math.sin(t*.4))*.3);break}}
function headShape(p,c){const f=c.skin;switch(c.head){
  case'square':p.b(-27,-26,54,50,11,f);break;
  case'tall':p.b(-21,-33,42,58,20,f);break;
  case'wide':p.e(0,0,35,24,f);break;
  case'drop':p.s('M-3-42C8-26 27-16 27 3C27 18 14 25 0 25C-14 25-27 18-27 3C-27-14-9-22-3-42Z',f);break;
  case'cloud':p.s('M-22 18C-36 16-36-2-26-6C-30-22-12-32-3-24C6-34 26-28 24-11C36-6 34 14 22 18C14 27-14 27-22 18Z',f);break;
  case'star':p.star(0,1,36,f,5,.66);break;
  case'skull':p.s('M-26-4C-26-36 28-36 28-4C28 8 22 10 18 13L18 24L-12 24L-12 13C-20 10-26 8-26-4Z',f);p.l([-3,17,-3,23],INK,2.5);p.l([5,17,5,23],INK,2.5);p.l([12,17,12,23],INK,2.5);break;
  case'pump':p.e(0,0,32,25,f);p.e(0,0,16,25,f,2.5);break;
  default:p.e(0,0,27,25,f)}}
function eyes(p,c,mood){const k=INK;
  if(mood==='hurt'){for(const X of[-3,15]){p.l([X-5,-6,X+3,-1,X-5,4],k,3.5)}p.e(7,13,5,6,'#8e2136',2.5);return}
  const mouth=()=>mood==='yell'?p.e(8,13,7,7,'#8e2136',2.5):p.l([2,12,8,14.5,14,11],k,3);
  switch(c.eye){
  case'visor':p.b(-13,-11,42,15,7,c.c2);p.l([-6,-7,2,-7],'#fff',3);mouth();break;
  case'one':p.e(8,-3,13,13,'#fff');p.e(11,-3,5.5,6.5,c.c2,2.5);if(mood==='yell')mouth();break;
  case'glow':p.s('M-8-10L4-5L3 2L-8 0Z','#fff36b',2.5);p.s('M22-10L11-5L12 2L22 0Z','#fff36b',2.5);mouth();break;
  case'skull':p.e(-3,-3,7.5,9,k,0);p.e(16,-3,7.5,9,k,0);p.e(-2,-2,2.5,2.5,c.c2,0);p.e(17,-2,2.5,2.5,c.c2,0);break;
  default:{const dk=c.skin==='#2b2a44'||c.skin==='#4a3c69'||c.skin==='#3a4663'||c.skin==='#5b4636';for(const X of[-2,16]){p.e(X,-3,6.5,8,'#fff',dk?0:2);p.e(X+1.6,-2,3.4,5,k,0)}
    if(c.eye==='angry'){p.l([-10,-15,3,-10],dk?'#fff':k,4);p.l([24,-15,12,-10],dk?'#fff':k,4)}
    if(c.eye==='sleepy'){for(const X of[-2,16]){p.b(X-7.5,-12,15,8,3,c.skin,0);p.l([X-7,-4,X+7,-4],k,3)}}mouth()}}}
function topper(p,c,t,front){const a=c.c1,b=c.c2,y=c.head==='tall'?-8:c.head==='wide'?3:c.head==='drop'?2:0;
  const Bk={cat:()=>{p.s('M-25-10L-26-38L-6-23Z',c.skin);p.s('M25-10L24-38L6-23Z',c.skin)},catwiz:()=>{p.s('M-26-6L-30-30L-10-20Z',c.skin);p.s('M26-6L30-30L10-20Z',c.skin)},longear:()=>{p.s('M-22-12C-42-34-34-56-26-54C-12-46-8-32-8-22Z',c.skin);p.s('M20-12C40-34 34-56 26-54C12-46 8-32 8-22Z',c.skin)},spikes:()=>p.star(0,0,37,b,12,.78),
    hair:()=>p.s('M-30 8C-44-20-24-44 0-40C26-42 38-20 28 0Z',b),pony:()=>p.s(`M-18-20C-46-24-52 6-44 ${26+Math.sin(t*.1)*3}C-34 10-28 4-20 2Z`,a),slick:()=>p.s('M-24 10C-34-24-20-46 2-42C22-42 28-26 22-10Z','#171020'),hood:()=>p.s('M-33 12C-40-24-18-44 2-40C30-38 36-8 30 14Z',a),pharaoh:()=>p.s('M-30-24L30-24L42 30L20 26L-20 26L-42 30Z',b),ant:()=>{p.l([-10,-20,-20,-44],INK,4);p.l([10,-20,20,-44],INK,4);p.e(-20,-45,6,6,b);p.e(20,-45,6,6,b)},horn:()=>{p.s('M-22-14C-36-24-34-42-28-46C-26-34-18-28-8-24Z',b);p.s('M22-14C36-24 34-42 28-46C26-34 18-28 8-24Z',b)},chimney:()=>{p.b(-20,-46,16,30,3,'#7a6f80');const k=(t%50)/50;p.e(-12-k*10,-52-k*22,5+k*7,5+k*7,'#e6dfe8',2)},gear:()=>{p.star(0,-22,24,b,9,.76);p.e(0,-22,8,8,INK,0)},halo:()=>0,wrap:()=>p.s(`M-18-10L-48 ${-4+Math.sin(t*.1)*5}L-46 8L-18 2Z`,c.skin)};
  const Fr={band:()=>{p.s('M-27-9C-14-18 14-19 27-10L26-19C14-28-14-28-25-18Z',b);p.s('M-24-14L-46-22L-44-10L-25-9Z',b);p.s('M-20-19C-14-42-2-32 0-40C8-30 18-38 21-19C8-26-8-26-20-19Z','#4a2a1c')},wiz:()=>{p.s('M-40-12C-20-22 20-22 40-12C28-4-28-4-40-12Z',a);p.s('M-24-15C-16-34-14-54-30-62C0-68 18-42 23-15C8-20-10-20-24-15Z',a);p.star(2,-31,8,b,5,.5,2)},catwiz:()=>{p.s('M-32-14C-14-23 16-23 34-14C20-7-18-7-32-14Z',a);p.s('M-18-17C-12-38 2-52 24-56C14-44 20-30 19-17Z',a);p.s('M-18-19C-6-24 10-24 19-19L18-25C8-29-6-29-16-25Z',b,2)},
    crystal:()=>{p.s('M-14-20L-20-40L-8-50L0-22Z',b);p.s('M-4-22L2-58L14-40L12-20Z',b);p.l([4,-46,6,-28],'#fff',3)},leaf:()=>{p.s('M0-20C-4-44-26-46-32-40C-26-24-12-20 0-20Z','#5cb83c');p.s('M0-20C2-46 24-50 32-42C28-26 14-20 0-20Z','#7fd34f')},hawk:()=>p.s('M-16-18C-28-36-16-42-10-34C-12-54 4-54 6-38C14-50 26-40 18-20C8-26-6-26-16-18Z',b),ninja:()=>{p.s(`M-28 ${y-4}C-30 ${y-34} 30 ${y-34} 28 ${y-4}C14 ${y-13}-12 ${y-13}-28 ${y-4}Z`,a);p.b(-16,y-24,32,10,4,b)},hood:()=>p.s('M-27-6C-28-34 28-34 29-6C16-17-14-17-27-6Z',a),beetle:()=>{p.s('M-6-20C-4-44 2-50 6-62L-12-72L4-74L14-64L26-72L30-60L14-52C10-40 12-32 10-20Z',a);p.s('M-32-6C-26-28 26-28 32-6C18-15-18-15-32-6Z',b)},
    bolt:()=>{p.b(-5,-42,10,18,2,'#a9b6c9');p.b(-13,-48,26,10,3,b)},helm:()=>{p.s('M-30-4C-32-40 32-40 30-4L20-10L-20-10Z',b);p.s('M-4-32L0-54L20-46L6-30Z',a)},pirate:()=>{p.s('M-38-12C-30-20-24-44 0-42C24-44 30-20 38-12C20-20-20-20-38-12Z',a);p.star(0,-28,8,'#fff',5,.5,2)},fin:()=>p.s('M-16-26C-12-52 8-58 22-54C14-46 16-34 14-26Z',b),crown:()=>{p.s(`M-22 ${y-17}L-26 ${y-46}L-11 ${y-32}L0 ${y-52}L11 ${y-32}L26 ${y-46}L22 ${y-17}Z`,'#ffd034');p.e(0,y-25,4.5,4.5,'#e8493c',2)},cap:()=>{p.s('M-26-10C-26-38 26-38 26-10C10-17-10-17-26-10Z',b);p.s('M10-14C26-18 40-14 42-6C32-8 22-8 12-8Z',b)},goggle:()=>{p.s('M-27-6C-34-34 28-46 28-10C14-20-10-22-27-6Z','#7a3b1e');p.b(-24,-24,50,9,4,b);p.e(0,-20,9,9,'#bff0ff');p.e(18,-20,8,8,'#bff0ff')},horn:()=>0,prop:()=>{p.b(-2,-40,5,20,2,'#8794aa');p.e(0,-41,Math.abs(Math.cos(t*.5))*34+5,4,b)},
    hair:()=>p.s('M-27-4C-30-34 10-46 32-28C24-26 22-22 24-14C10-22-14-20-27-4Z',b),flower:()=>{for(let i=0;i<5;i++)p.e(Math.cos(i*TAU/5)*9,-38+Math.sin(i*TAU/5)*9,7,7,b,2.5);p.e(0,-38,5,5,'#ffe066',2);for(const[X,Y]of[[-15,-10],[-13,8],[14,15],[-6,20]])p.l([X,Y,X-4,Y-4],INK,2.5)},pony:()=>p.s('M-24-4C-22-34 20-38 26-10C12-20-8-20-24-4Z',a),slick:()=>p.s('M-22-16C-18-40 18-40 21-16L1-24Z','#171020'),turban:()=>{p.e(0,-22,27,15,b);p.l([-20,-18,8,-34],INK,2.5);p.l([-4,-10,22,-26],INK,2.5);p.e(8,-25,5,6,'#e8493c',2.5)},wrap:()=>{p.l([-19,-20,18,-13],INK,2.5);p.l([-19,-12,-8,-14],INK,2.5);p.l([-18,16,18,20],INK,2.5)},pharaoh:()=>{p.s('M-28-10L-28-29L28-29L28-10Z',b);p.b(-28,-20,56,6,2,'#ffe28a',2);p.s('M-3-28C-8-44 10-46 6-28Z','#ffe28a')},halo:()=>{p.s('M-27-2C-30-36 28-36 27-6C16-22-8-20-27-2Z',b);p.at(0,-41+Math.sin(t*.08)*2,0,()=>{p.ring(20,6,INK,9);p.ring(20,6,'#ffd034',4)})},crystal2:()=>0};
  (front?Fr:Bk)[c.top]?.()}

/* q: {t, run(-1..1), air, arm(0..1 のび), ang(うでの角度), mood, crouch, lean} */
function fighter(x,c,q={}){const p=pen(x),t=q.t||0,run=Math.abs(q.run||0),ph=t*.32,bob=q.air?0:run>.1?Math.abs(Math.sin(ph))*4:Math.sin(t*.07)*1.6,cr=q.crouch||0;
  const slim=c.back==='jet'&&c.head==='wide'&&c.top==='prop',ghost=c.name==='ユラリ'||c.name==='シズク';
  x.save();x.rotate(q.lean||0);x.translate(0,cr*7);
  behind(p,c,t,run);
  const fx=run>.1&&!q.air?Math.sin(ph)*13:0,fy=run>.1&&!q.air?Math.max(0,Math.cos(ph))*7:0,ay=q.air?-5:0,big=c.base[3]>10?1.25:1,shoe=shade(c.c1,-.38);
  if(ghost)p.s(`M-15-30L15-30C16-12 ${8+Math.sin(t*.1)*4}-2 ${-6+Math.sin(t*.1)*8} 2C-16-4-16-14-15-30Z`,c.c1);
  else if(!slim){p.e(-10-fx,-5-fy+ay-cr*7,10*big,7*big,shoe);p.e(11+fx,-5-(fx?7-fy:0)+ay-cr*7,10*big,7*big,shoe)}
  const by=-bob,hs=c.wpn!=='none';
  const hand=(X,Y,b)=>p.e(X,Y,b?10*big:8.5*big,b?10*big:8.5*big,c.wpn==='claw'||c.head==='skull'?c.skin:shade(c.skin,-.08));
  if(!slim)hand(-19-(q.arm?6:0)+fx*.4,-26+by-(q.air?10:0),0);
  if(!ghost&&!slim){const w=17*big;p.s(new Path2D(`M${-w*.8}-40C${-w*1.3}-20 ${-w}-9 0-9C${w}-9 ${w*1.3}-20 ${w*.8}-40Z`),c.c1);p.b(-w*.98,-22,w*1.96,6,3,c.c2,2.5)}
  x.save();x.translate(2,-58+by+cr*5-(big>1?3:0));x.rotate((q.lean||0)*-.4);const hz=big>1?1.08:1;x.scale(hz,hz);topper(p,c,t,0);headShape(p,c);eyes(p,c,q.mood);topper(p,c,t,1);x.restore();
  const A=q.ang??0,ex=(q.arm||0)*30,hx=slim?16:21,hy=slim?-36:-29+by-(q.air?8:0),X=hx+Math.cos(A)*ex,Y=hy-Math.sin(A)*ex;
  if(q.arm>.2&&c.wpn==='fist')p.l([hx-8,hy,X,Y],INK,11),p.l([hx-8,hy,X,Y],c.c1,6);
  x.save();x.translate(X,Y);if(hs&&c.wpn!=='fist'){x.rotate(q.arm?Math.PI/2-A+(1-q.arm)*-1.6:.28);weapon(p,c)}x.restore();if(c.wpn!=='none')hand(X,Y,1);
  x.restore()}
function portrait(cv,c,lock,z=1){const s=cv.width/100,x=cv.getContext('2d');x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,cv.width,cv.height);x.scale(s,s);
  x.save();x.translate(47,cv.height/s-5);x.scale(z*.8,z*.8);fighter(x,c,{t:0});x.restore();
  if(lock){x.globalCompositeOperation='source-in';x.fillStyle='#6d6680';x.fillRect(0,0,100,cv.height/s)}}

/* ---------- ステージの 背景 ---------- */
const rnd=n=>{const v=Math.sin(n*127.1+3.7)*43758.5;return v-Math.floor(v)};
function backdrop(x,W,H,w,cx,t){const p=pen(x),g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,w.sky[0]);g.addColorStop(1,w.sky[1]);x.fillStyle=g;x.fillRect(0,0,W,H);
  const u=H/600,sx=W*.72-cx*.02,night=w.kind==='house'||w.kind==='city';p.e(sx,H*.27,64*u,64*u,night?'#ffeec2':'#fff6c9',0);if(w.kind==='house'){p.e(sx-18*u,H*.25,12*u,12*u,'#eed9a4',0);p.e(sx+20*u,H*.3,8*u,8*u,'#eed9a4',0)}
  if(w.kind==='city'||w.kind==='house'||w.kind==='factory')for(let i=0;i<40;i++)p.e(rnd(i)*W,rnd(i+50)*H*.55,1.6*u,1.6*u,w.kind==='factory'?'#ffcf6b':'#fff',0);
  if(w.kind==='reef')for(let i=0;i<22;i++){const Y=((rnd(i+9)*H-t*(.5+rnd(i)))%H+H)%H;x.globalAlpha=.4;p.e(rnd(i)*W+Math.sin(t*.02+i)*9,Y,(3+rnd(i+4)*9)*u,(3+rnd(i+4)*9)*u,'#c9fbff',0);x.globalAlpha=1}
  if(w.kind==='hill'||w.kind==='sky'||w.kind==='peak'||w.kind==='pyramid')for(let i=0;i<5;i++){const X=((rnd(i+3)*W*1.4+t*(.12+i*.04)-cx*.05)%(W*1.4)+W*1.4)%(W*1.4)-W*.2,Y=H*(.12+rnd(i+20)*.3),s=(.7+rnd(i+8)*.8)*u;x.globalAlpha=.8;p.e(X,Y,60*s,17*s,'#fff',0);p.e(X-18*s,Y-13*s,28*s,22*s,'#fff',0);p.e(X+20*s,Y-8*s,24*s,17*s,'#fff',0);x.globalAlpha=1}
  for(const[L,col,par,base,sc]of[[0,w.far,.08,.8,.8],[1,w.mid,.18,.96,1.15]]){const n=Math.ceil(W/(150*u*sc))+4;for(let i=0;i<n;i++){const G=150*u*sc,o=cx*par*u,j=i-2+Math.floor(o/G),X=(i-2)*G-((o%G)+G)%G,h=(110+rnd(j*3.3+L*7)*150)*u*sc,Y=H*base,B=(a,b,c2,d)=>p.b(a,b,c2,d,3*u,col,0);
    switch(w.kind){
    case'hill':p.e(X+G/2,Y+h*.35,G*.95,h*.8,col,0);if(L)for(const k of[.2,.75]){const q=Y-h*.36+Math.abs(k-.5)*40*u;p.b(X+G*k-4*u,q-10*u,8*u,40*u,2,shade('#8a5a34',-.1),0);p.e(X+G*k,q-28*u,24*u,30*u,shade(w.mid,-.18),0)}break;
    case'factory':B(X,Y-h*.6,G*.8,H);B(X+G*.12,Y-h*1.15,G*.18,h);if(L){for(let k=0;k<3;k++)p.b(X+G*(.14+k*.22),Y-h*.4,G*.12,22*u,3,'#ffb02e',0)}else{x.globalAlpha=.3;p.e(X+G*.2,Y-h*1.3+Math.sin(t*.02+j)*6,30*u,20*u,'#ffd9b0',0);x.globalAlpha=1}break;
    case'reef':if(j%2)for(const k of[0,1,2]){B(X+k*G*.27,Y-h*.8-k%2*30*u,20*u*sc,H);p.e(X+k*G*.27+10*u*sc,Y-h*.8-k%2*30*u,17*u*sc,17*u*sc,col,0)}else{B(X+8*u,Y-h,26*u*sc,H);B(X+G*.62,Y-h,26*u*sc,H);x.beginPath();x.moveTo(X-8*u,Y-h);x.lineTo(X+G*.42,Y-h-44*u*sc);x.lineTo(X+G*.92,Y-h);x.fillStyle=col;x.fill()}break;
    case'peak':x.beginPath();x.moveTo(X-G*.35,H);x.lineTo(X+G/2,Y-h*1.25);x.lineTo(X+G*1.35,H);x.fillStyle=col;x.fill();x.beginPath();x.moveTo(X+G/2,Y-h*1.25);x.lineTo(X+G*.7,Y-h*.86);x.lineTo(X+G*.55,Y-h*.94);x.lineTo(X+G*.42,Y-h*.82);x.lineTo(X+G*.3,Y-h*.88);x.fillStyle='#fff';x.fill();break;
    case'city':B(X,Y-h*1.3,G*.62,H);B(X+G*.24,Y-h*1.3-34*u,6*u,40*u);for(let r=0;r<7;r++)for(let k=0;k<3;k++)if(rnd(j*31+r*7+k+L)>.45)p.b(X+G*(.1+k*.17),Y-h*1.2+r*26*u,G*.09,12*u,2,L?'#ffd95c':'#ff8fc0',0);break;
    case'house':if(j%3===0){B(X,Y-h*.9,G*.9,H);x.beginPath();x.moveTo(X-10*u,Y-h*.9);x.lineTo(X+G*.45,Y-h*1.45);x.lineTo(X+G*.9+10*u,Y-h*.9);x.fillStyle=col;x.fill();if(L)for(const k of[.2,.58])p.b(X+G*k,Y-h*.7,G*.16,34*u,8*u,'#ffcf5a',0)}else{B(X+G*.4,Y-h*.6,12*u,H);x.strokeStyle=col;x.lineWidth=8*u;x.lineCap='round';x.beginPath();x.moveTo(X+G*.44,Y-h*.4);x.lineTo(X+G*.1,Y-h*.85);x.moveTo(X+G*.44,Y-h*.55);x.lineTo(X+G*.8,Y-h*.95);x.moveTo(X+G*.62,Y-h*.75);x.lineTo(X+G*.6,Y-h*1.05);x.stroke()}break;
    case'pyramid':x.beginPath();x.moveTo(X-G*.4,H);x.lineTo(X+G/2,Y-h*.95);x.lineTo(X+G*1.4,H);x.fillStyle=col;x.fill();x.beginPath();x.moveTo(X+G/2,Y-h*.95);x.lineTo(X+G*1.4,H);x.lineTo(X+G*.7,H);x.fillStyle=shade(col[0]==='#'?col:'#c97f3a',-.13);x.fill();break;
    case'sky':if(L===0){for(const k of[0,.4,.8])p.e(X+G*k,Y+20*u,G*.34,h*.42,col,0)}else if(((j%4)+4)%4===1){B(X+G*.2,Y-h,G*.3,H);B(X+G*.6,Y-h*.7,G*.24,H);for(const[a,b,c2]of[[.35,h,.24],[.72,h*.7,.19]]){x.beginPath();x.moveTo(X+G*(a-c2),Y-b+4);x.lineTo(X+G*a,Y-b-60*u);x.lineTo(X+G*(a+c2),Y-b+4);x.fillStyle='#f28bb5';x.fill()}}else p.e(X+G/2,Y+h*.3,G*.7,h*.5,col,0);break}}}}
function ground(x,w,pl,t){const p=pen(x),h=w.hw;
  p.s(new Path2D(`M${-h} 0L${h} 0L${h-14} 44C${h*.7} 70 ${h*.55} 120 ${h*.28} 128C${h*.1} 176 ${-h*.14} 170 ${-h*.3} 130C${-h*.6} 124 ${-h*.72} 74 ${-h+14} 44Z`),w.dirt,4);
  x.save();x.clip(new Path2D(`M${-h} 0L${h} 0L${h-14} 44C${h*.7} 70 ${h*.55} 120 ${h*.28} 128C${h*.1} 176 ${-h*.14} 170 ${-h*.3} 130C${-h*.6} 124 ${-h*.72} 74 ${-h+14} 44Z`));
  for(let i=0;i<16;i++)p.b(-h+i*h/8+rnd(i)*20,38+rnd(i+3)*80,34+rnd(i+6)*30,13,6,shade(w.dirt,i%2?.16:-.16),0);x.restore();
  let d=`M${-h-4}-2L${h+4}-2L${h+4} 16`;const n=Math.round(h/22);for(let i=n;i>=-n;i--)d+=`Q${(i+.5)*h/n} ${i%2?30:24} ${i*h/n} 15`;p.s(new Path2D(d+'Z'),w.top,4);p.l([-h+4,3,h-4,3],shade(w.top,.45),4);
  for(const q of pl){p.b(q.x-q.w/2,-q.h,q.w,18,8,w.top,4);p.l([q.x-q.w/2+9,-q.h+5,q.x+q.w/2-9,-q.h+5],shade(w.top,.5),3);if(q.m)for(const s of[-1,1])p.e(q.x+s*q.w*.3,-q.h+24,8,6,'#ffb02e',3)}}
