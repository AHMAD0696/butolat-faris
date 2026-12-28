/* مكتبة تمارين فارس — مشغّل التمارين (FDP) v1 — يُحمَّل عند الحاجة فقط */
(function(root){
'use strict';
var FDP={v:1,lib:null,byCode:{},phases:[],types:[],_still:{}};
FDP.EQ={ball:'كرة',cone:'قمع',disc:'قرص',ring:'حلقة',ladder:'سلم رشاقة',hurdle:'حاجز',pole:'قائم',minigoal:'مرمى صغير',goal:'مرمى',bib:'صدرية',mannequin:'دمية',flag:'راية'};
FDP.EQC={red:'أحمر',blue:'أزرق',yellow:'أصفر',green:'أخضر',orange:'برتقالي',white:'أبيض',black:'أسود'};
FDP.PH=[{n:1,name:'البراعم',age:'4–6 سنوات',years:[2020,2021,2022,2023],color:'#F5B301'},{n:2,name:'الاكتشاف',age:'7–8 سنوات',years:[2018,2019],color:'#FF7A00'},{n:3,name:'التأسيس المهاري',age:'9–10 سنوات',years:[2016,2017],color:'#22C55E'},{n:4,name:'الصقل',age:'11–12 سنة',years:[2014,2015],color:'#0EA5A0'},{n:5,name:'فهم اللعبة',age:'13–14 سنة',years:[2012,2013],color:'#1E3A8A'},{n:6,name:'الأداء',age:'15–16 سنة',years:[2010,2011,2009,2008],color:'#E11D48'}];
FDP.TYPES=['الإحساس بالكرة','الجري بالكرة والمراوغة','التمرير والاستلام','التسديد والإنهاء','1 ضد 1 والمواجهات','الاستحواذ (روندو)','ألعاب مصغّرة مشروطة','الدفاع والضغط','التحولات','بناء اللعب والتكتيك','التوافق والرشاقة والسرعة','الإحماء والألعاب الترفيهية'];
FDP.phaseOfYear=function(y){y=+y;if(!y)return 0;var now=new Date().getFullYear();var age=now-y;if(age<=6)return 1;if(age<=8)return 2;if(age<=10)return 3;if(age<=12)return 4;if(age<=14)return 5;return 6;};
FDP.setLib=function(lib){FDP.lib=lib;FDP.byCode={};(lib.drills||[]).forEach(function(d){FDP.byCode[d.code]=d;});FDP._still={};};
FDP.get=function(code){return FDP.byCode[code]||null;};
FDP.equipText=function(d){return (d.equip||[]).map(function(e){return (e.n>1?e.n+' ':'')+(FDP.EQ[e.t]||e.t)+(e.c?' '+(FDP.EQC[e.c]||e.c):'');}).join('، ');};
FDP.descText=function(d){return (d.setup?d.setup+'\n':'')+(d.steps||[]).map(function(s,i){return (i+1)+'. '+s;}).join('\n');};
FDP.goalsText=function(d){return (d.goals||[]).map(function(g){return '• '+g;}).join('\n');};
/* ---------- المحرّك ---------- */
function makeRenderer(cv){
var ctx=cv.getContext('2d');var SPEC=null,TL=null,time=0;
const COL={a:'#E11D48',b:'#1E3A8A',j:'#F5B301',c:'#121214',gk:'#0EA5A0'};
function timeline(spec){let t=0;const steps=[];(spec.seq||[]).forEach((s,i)=>{const d=s.dur||1.2,h=s.hold!=null?s.hold:.5;steps.push({i,start:t,end:t+d,holdEnd:t+d+h,s});t+=d+h;});return {steps,total:t,lead:1.0,tail:1.6};}
const ease=x=>x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2;
function bez(p0,p1,p2,t){return [(1-t)*(1-t)*p0[0]+2*(1-t)*t*p1[0]+t*t*p2[0],(1-t)*(1-t)*p0[1]+2*(1-t)*t*p1[1]+t*t*p2[1]];}
function ctrl(from,to,c){const mx=(from[0]+to[0])/2,my=(from[1]+to[1])/2;const dx=to[0]-from[0],dy=to[1]-from[1];return [mx-dy*(c||0),my+dx*(c||0)];}
/* حالة المشهد عند زمن معيّن */
function state(t0){
  const st=JSON.parse(JSON.stringify(SPEC));const by={};st.players.forEach(p=>by[p.id]=p);st.balls.forEach(b=>by[b.id]=b);
  Object.values(by).forEach(o=>{o.face=0;o.moving=0;o.active=false;});
  const t=t0-TL.lead;let caption={n:'•',t:'التنظيم'};const paths=[];
  TL.steps.forEach(stp=>{const s=stp.s;const raw=t<=stp.start?0:(t>=stp.end?1:(t-stp.start)/(stp.end-stp.start));const e=ease(raw);
    if(t>stp.start-1e-9&&s.t)caption={n:stp.i+1,t:s.t};
    (s.moves||[]).forEach(m=>{const o=by[m.id];if(!o)return;const from=[o.x,o.y];const cp=ctrl(from,m.to,m.c);
      const show=t>stp.start-0.5&&t<stp.holdEnd;
      if(show)paths.push({from,cp,to:m.to,k:m.k||'run',prog:raw<=0?0:e,isBall:o.id.startsWith('ball')});
      if(raw>0){const p=bez(from,cp,m.to,e);const p2=bez(from,cp,m.to,Math.min(1,e+.02));o.face=Math.atan2(p2[1]-p[1],p2[0]-p[0]);o.x=p[0];o.y=p[1];o.moving=raw<1?1:0;o.active=raw<1;
        if(o.id.startsWith('ball')){o.h=(m.k==='pass'||m.k==='shot')?Math.sin(Math.PI*e)*(m.k==='shot'?.9:.45):0;o.roll=(o.roll||0)+.3;}}
    });
  });
  st.caption=caption;st.paths=paths;return st;
}
/* إسقاط علوي (كما في TacticalPad) */
let PR={};
function setupProj(){const W=cv.width,H=cv.height,mw=SPEC.w,mh=SPEC.h;const padX=Math.round(W*.07),padTop=Math.round(W*.05),padBot=Math.round(W*(SPEC.seq&&SPEC.seq.length&&W>900?.095:.07));const sc=Math.min((W-padX*2)/mw,(H-padTop-padBot)/mh);const ES=Math.max(.55,Math.min(1.35,sc/42));PR={W,H,mw,mh,sc,ES,ox:(W-mw*sc)/2,oy:padTop+((H-padTop-padBot)-mh*sc)/2};}
function P(x,y,h){return [PR.ox+x*PR.sc,PR.oy+y*PR.sc-(h||0)*0,1];}
function ground(path,fill,stroke,lw){ctx.beginPath();path.forEach((p,i)=>{const q=P(p[0],p[1]);i?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1]);});if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw||2;ctx.stroke();}}
function drawPitch(){const {W,H,mw,mh}=PR;
  ctx.fillStyle='#6FA33F';ctx.fillRect(0,0,W,H);
  /* ظل الملعب */ ctx.save();ctx.shadowColor='rgba(0,0,0,.6)';ctx.shadowBlur=40;ctx.shadowOffsetY=18;ctx.restore();ctx.fillStyle='#7CB24A';ctx.fillRect(0,0,W,H);
  const n=10;const sw=W/n;for(let i=0;i<n;i++){ctx.fillStyle=i%2?'#86BB52':'#7CB24A';ctx.fillRect(i*sw,0,sw+1,H);}
  /* إضاءة */ const lg=ctx.createRadialGradient(W/2,H*.45,80,W/2,H*.45,W*.8);lg.addColorStop(0,'rgba(255,255,255,.06)');lg.addColorStop(1,'rgba(0,0,0,.10)');ctx.fillStyle=lg;ctx.fillRect(0,0,W,H);
  /* الخطوط */ const L='#FFFFFF';ctx.save();ctx.shadowColor='rgba(0,0,0,.25)';ctx.shadowBlur=4;ctx.shadowOffsetY=2;ground([[0,0],[mw,0],[mw,mh],[0,mh],[0,0]],null,L,4*PR.ES);ground([[mw/2,0],[mw/2,mh]],null,L,3.5*PR.ES);
  const cr=Math.min(mw,mh)*.12;const circ=[];for(let a=0;a<=64;a++){circ.push([mw/2+Math.cos(a/64*6.283)*cr,mh/2+Math.sin(a/64*6.283)*cr]);}ground(circ,null,L,3.5*PR.ES);
  const k=Math.min(mw/68,mh/105,1);const pw=Math.min(mh*.6,40*k*1.4),pd=Math.min(mw*.18,16.5*k*1.4),gw=pw*.46,gd=pd*.35;
  const bigGoal=(SPEC.goals||[]).some(g=>!g.mini);
  if(mw>=24&&bigGoal){[0,1].forEach(s=>{const x0=s?mw:0,dir=s?-1:1;ground([[x0,(mh-pw)/2],[x0+dir*pd,(mh-pw)/2],[x0+dir*pd,(mh+pw)/2],[x0,(mh+pw)/2]],null,L,3.5);ground([[x0,(mh-gw)/2],[x0+dir*gd,(mh-gw)/2],[x0+dir*gd,(mh+gw)/2],[x0,(mh+gw)/2]],null,L,3.5);const arc=[];for(let a=-1;a<=1.001;a+=.1){arc.push([x0+dir*(pd+Math.cos(a*.95)*pd*.42-pd*.1),mh/2+Math.sin(a*.95)*pd*.6]);}ground(arc.filter(p=>dir>0?p[0]>x0+pd:p[0]<x0-pd),null,L,3.5);const q=P(x0+dir*pd*.66,mh/2);ctx.fillStyle=L;ctx.beginPath();ctx.arc(q[0],q[1],4,0,7);ctx.fill();});}
  const qc=P(mw/2,mh/2);ctx.fillStyle=L;ctx.beginPath();ctx.arc(qc[0],qc[1],4.5,0,7);ctx.fill();ctx.restore();
  /* مناطق وخطوط التمرين */
  (SPEC.zones||[]).forEach(z=>{ctx.save();ctx.setLineDash(z.dash===false?[]:[10,8]);ground([[z.x,z.y],[z.x+z.w,z.y],[z.x+z.w,z.y+z.h],[z.x,z.y+z.h],[z.x,z.y]],z.c||'rgba(255,255,255,.13)','rgba(255,255,255,.9)',2.5*PR.ES);ctx.restore();if(z.label){const q=P(z.x+z.w/2,z.y+Math.min(1.4,z.h/2));ctx.fillStyle='rgba(255,255,255,.85)';ctx.font='700 '+Math.round(15*PR.ES)+'px Tajawal, Arial';ctx.textAlign='center';ctx.fillText(z.label,q[0],q[1]+5);}});
  (SPEC.lines||[]).forEach(l=>{ctx.save();if(l.dash)ctx.setLineDash([12,8]);ground([[l.x1,l.y1],[l.x2,l.y2]],null,'#fff',3*PR.ES);ctx.restore();});
}
function goalRect(g){const gw=g.w||(g.mini?1.5:4),d=g.dir,dp=g.mini?.6:1.3;let x,y,w,h;if(d==='w'){x=g.x-dp;y=g.y-gw/2;w=dp;h=gw;}else if(d==='e'){x=g.x;y=g.y-gw/2;w=dp;h=gw;}else if(d==='n'){x=g.x-gw/2;y=g.y-dp;w=gw;h=dp;}else{x=g.x-gw/2;y=g.y;w=gw;h=dp;}return {x,y,w,h,d};}
function drawGoal(g){const r=goalRect(g);const A=P(r.x,r.y),B=P(r.x+r.w,r.y+r.h);const x=A[0],y=A[1],w=B[0]-A[0],h=B[1]-A[1];
  ctx.save();
  if(g.mini&&g.hurdle){ /* حاجز أحمر صغير */ ctx.strokeStyle='#D7262F';ctx.lineWidth=7;ctx.lineCap='round';ctx.shadowColor='rgba(0,0,0,.35)';ctx.shadowBlur=3;ctx.shadowOffsetY=2;ctx.beginPath();
    if(r.d==='w'||r.d==='e'){const px=r.d==='w'?x+w:x;ctx.moveTo(px-(r.d==='w'?0:0)+ (r.d==='w'?-w*.2:w*.2),y);ctx.lineTo(px,y);ctx.lineTo(px,y+h);ctx.lineTo(px+(r.d==='w'?-w*.2:w*.2),y+h);}else{const py=r.d==='n'?y+h:y;ctx.moveTo(x,py+(r.d==='n'?-h*.2:h*.2));ctx.lineTo(x,py);ctx.lineTo(x+w,py);ctx.lineTo(x+w,py+(r.d==='n'?-h*.2:h*.2));}
    ctx.stroke();ctx.restore();return;}
  /* شبكة */ ctx.shadowColor='rgba(0,0,0,.35)';ctx.shadowBlur=6;ctx.shadowOffsetY=3;ctx.fillStyle='rgba(255,255,255,.28)';ctx.fillRect(x,y,w,h);ctx.shadowColor='transparent';
  ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();ctx.strokeStyle='rgba(255,255,255,.85)';ctx.lineWidth=1.2;const st=Math.max(5,Math.min(w,h)/4);for(let k=-h;k<w+h;k+=st){ctx.beginPath();ctx.moveTo(x+k,y);ctx.lineTo(x+k+h,y+h);ctx.stroke();ctx.beginPath();ctx.moveTo(x+k,y+h);ctx.lineTo(x+k+h,y);ctx.stroke();}ctx.restore();
  /* الإطار والقوائم */ const col=g.mini?'#F2F2F2':'#F4F4F4';ctx.strokeStyle=col;ctx.lineWidth=g.mini?4:5;ctx.lineJoin='round';ctx.strokeRect(x,y,w,h);
  ctx.fillStyle='#E8E8E8';ctx.strokeStyle='rgba(0,0,0,.35)';ctx.lineWidth=1;const posts=(r.d==='w')?[[x+w,y],[x+w,y+h]]:(r.d==='e')?[[x,y],[x,y+h]]:(r.d==='n')?[[x,y+h],[x+w,y+h]]:[[x,y],[x+w,y]];
  posts.forEach(p=>{ctx.beginPath();ctx.arc(p[0],p[1],g.mini?3.5:4.5,0,7);ctx.fill();ctx.stroke();});ctx.restore();}
function drawPath(p){ /* مسار الحركة على الأرض */ const pts=[];for(let i=0;i<=24;i++)pts.push(bez(p.from,p.cp,p.to,i/24));
  const col=p.k==='run'?'rgba(255,226,122,.95)':(p.k==='shot'?'rgba(255,80,110,.95)':'rgba(255,255,255,.92)');
  ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
  /* ظل */ ctx.beginPath();pts.forEach((q,i)=>{const s=P(q[0],q[1]);i?ctx.lineTo(s[0],s[1]+2):ctx.moveTo(s[0],s[1]+2);});ctx.strokeStyle='rgba(0,0,0,.35)';ctx.lineWidth=(p.k==='shot'?7:5)*PR.ES;ctx.stroke();
  ctx.beginPath();pts.forEach((q,i)=>{const s=P(q[0],q[1]);i?ctx.lineTo(s[0],s[1]):ctx.moveTo(s[0],s[1]);});ctx.strokeStyle=col;ctx.lineWidth=(p.k==='shot'?4:2.8)*PR.ES;
  if(p.k==='run')ctx.setLineDash([10,8]);if(p.k==='dribble')ctx.setLineDash([3,6]);ctx.lineDashOffset=-time*60;ctx.stroke();ctx.setLineDash([]);
  /* رأس السهم */ const e1=P(pts[23][0],pts[23][1]),e2=P(pts[24][0],pts[24][1]);const ang=Math.atan2(e2[1]-e1[1],e2[0]-e1[0]);ctx.translate(e2[0],e2[1]);ctx.rotate(ang);ctx.scale(PR.ES,PR.ES);ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(-13,-6);ctx.lineTo(-9,0);ctx.lineTo(-13,6);ctx.closePath();ctx.fill();ctx.restore();
}
function drawCone(c){const q=P(c.x,c.y),s=1.15*PR.ES;ctx.save();ctx.shadowColor='rgba(0,0,0,.35)';ctx.shadowBlur=4;ctx.shadowOffsetX=2;ctx.shadowOffsetY=3;
  if(c.c){ /* قرص مسطّح ملوّن */ ctx.fillStyle=c.c;ctx.beginPath();ctx.ellipse(q[0],q[1],11*s,6*s,0,0,7);ctx.fill();ctx.shadowColor='transparent';ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.ellipse(q[0],q[1]-1,4.5*s,2.2*s,0,0,7);ctx.fill();ctx.fillStyle='rgba(255,255,255,.25)';ctx.beginPath();ctx.ellipse(q[0]-3,q[1]-2.5,4*s,1.6*s,-.3,0,7);ctx.fill();ctx.restore();return;}
  /* قمع مجسّم */ ctx.fillStyle='#D9581A';ctx.beginPath();ctx.moveTo(q[0]-12*s,q[1]+9*s);ctx.lineTo(q[0]+12*s,q[1]+9*s);ctx.lineTo(q[0]+10*s,q[1]+4*s);ctx.lineTo(q[0]-10*s,q[1]+4*s);ctx.closePath();ctx.fill();ctx.shadowColor='transparent';
  const g=ctx.createLinearGradient(q[0]-7*s,0,q[0]+7*s,0);g.addColorStop(0,'#FFA14A');g.addColorStop(.5,'#FF7A1A');g.addColorStop(1,'#C9560A');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(q[0]-7*s,q[1]+6*s);ctx.lineTo(q[0]-2.2*s,q[1]-14*s);ctx.lineTo(q[0]+2.2*s,q[1]-14*s);ctx.lineTo(q[0]+7*s,q[1]+6*s);ctx.closePath();ctx.fill();
  ctx.fillStyle='#fff';ctx.fillRect(q[0]-5.2*s,q[1]-2*s,10.4*s,2.6*s);ctx.fillRect(q[0]-3.8*s,q[1]-8*s,7.6*s,2.2*s);ctx.restore();}
function drawEquip(e){const q=P(e.x,e.y);ctx.save();ctx.translate(q[0],q[1]);ctx.rotate((e.rot||0)*Math.PI/180);const _L=(e.len||4)*PR.sc/PR.ES;ctx.scale(PR.ES,PR.ES);ctx.shadowColor='rgba(0,0,0,.35)';ctx.shadowBlur=4;ctx.shadowOffsetX=2;ctx.shadowOffsetY=3;
  if(e.t==='ring'){ctx.strokeStyle=e.c||'#D7262F';ctx.lineWidth=5;ctx.beginPath();ctx.ellipse(0,0,15,10,0,0,7);ctx.stroke();ctx.shadowColor='transparent';ctx.strokeStyle='rgba(255,255,255,.35)';ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(0,-1.5,13,8,0,Math.PI*1.1,Math.PI*1.9);ctx.stroke();}
  else if(e.t==='ladder'){const L=_L,wd=16;ctx.fillStyle='#D7262F';ctx.fillRect(-wd/2-3,-L/2,4,L);ctx.fillRect(wd/2-1,-L/2,4,L);ctx.shadowColor='transparent';ctx.fillStyle='#F1EDE4';const n=Math.max(3,Math.round((e.len||4)/0.45));for(let i=0;i<=n;i++){const y=-L/2+L*i/n;ctx.fillRect(-wd/2-3,y-1.6,wd+8,3.2);}}
  else if(e.t==='hurdle'){ctx.strokeStyle='#D7262F';ctx.lineWidth=5;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(-12,8);ctx.lineTo(-12,-2);ctx.quadraticCurveTo(-12,-9,-5,-9);ctx.lineTo(5,-9);ctx.quadraticCurveTo(12,-9,12,-2);ctx.lineTo(12,8);ctx.stroke();}
  else if(e.t==='pole'){ctx.fillStyle='#D7262F';ctx.fillRect(-2,-22,4,26);ctx.fillStyle='#fff';ctx.fillRect(-2,-22,4,6);ctx.fillRect(-2,-10,4,6);ctx.shadowColor='transparent';ctx.fillStyle='rgba(0,0,0,.4)';ctx.beginPath();ctx.ellipse(0,5,6,2.5,0,0,7);ctx.fill();}
  else if(e.t==='mannequin'){ctx.fillStyle='#F2C230';ctx.beginPath();ctx.arc(0,-13,5,0,7);ctx.fill();ctx.fillRect(-9,-8,18,20);ctx.fillRect(-4,12,3,10);ctx.fillRect(1,12,3,10);}
  ctx.restore();}
function drawPlayer(p){const q=P(p.x,p.y),s=1.25*PR.ES,col=COL[p.t||'a'];const bob=p.moving?Math.sin(time*18)*1.2:0;ctx.save();ctx.translate(q[0],q[1]-bob);
  /* ظل */ ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.ellipse(3,4,17*s,15*s,0,0,7);ctx.fill();
  if(p.active){ctx.strokeStyle='rgba(255,255,255,.9)';ctx.lineWidth=2.5;ctx.setLineDash([6,5]);ctx.lineDashOffset=-time*40;ctx.beginPath();ctx.arc(0,0,24*s,0,7);ctx.stroke();ctx.setLineDash([]);}
  /* قميص من الأعلى */ const g=ctx.createLinearGradient(-16*s,-16*s,16*s,16*s);g.addColorStop(0,shade(col,.22));g.addColorStop(.5,col);g.addColorStop(1,shade(col,-.3));ctx.fillStyle=g;ctx.strokeStyle='rgba(0,0,0,.5)';ctx.lineWidth=1.6;ctx.lineJoin='round';
  ctx.beginPath();ctx.moveTo(-7*s,-16*s);ctx.lineTo(-3*s,-18*s);ctx.quadraticCurveTo(0,-14*s,3*s,-18*s);ctx.lineTo(7*s,-16*s);ctx.lineTo(17*s,-10*s);ctx.lineTo(13*s,-3*s);ctx.lineTo(9*s,-6*s);ctx.lineTo(9*s,17*s);ctx.lineTo(-9*s,17*s);ctx.lineTo(-9*s,-6*s);ctx.lineTo(-13*s,-3*s);ctx.lineTo(-17*s,-10*s);ctx.closePath();ctx.fill();ctx.stroke();
  /* الرأس (دائرة صغيرة أعلى الياقة) */ ctx.fillStyle='#E7B48A';ctx.beginPath();ctx.arc(0,-19*s,5.5*s,0,7);ctx.fill();ctx.fillStyle='#2A1A12';ctx.beginPath();ctx.arc(0,-20*s,5.2*s,Math.PI,0);ctx.fill();
  const lab=p.n!=null?p.n:(p.t==='c'?'م':'');if(lab!==''){ctx.fillStyle=p.t==='j'?'#111':'#fff';ctx.font='800 '+Math.round(13*s)+'px Tajawal, Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(lab,0,5*s);}
  ctx.restore();}
function shade(hex,k){const n=parseInt(hex.slice(1),16);let r=n>>16,g=(n>>8)&255,b=n&255;const f=v=>Math.max(0,Math.min(255,Math.round(k<0?v*(1+k):v+(255-v)*k)));return 'rgb('+f(r)+','+f(g)+','+f(b)+')';}
function drawBall(b){const q=P(b.x,b.y),h=b.h||0,r=(9+h*5)*PR.ES;ctx.save();ctx.fillStyle='rgba(0,0,0,'+(.38-h*.2)+')';ctx.beginPath();ctx.ellipse(q[0]+3+h*10,q[1]+4+h*10,r*.95,r*.6,0,0,7);ctx.fill();
  const g=ctx.createRadialGradient(q[0]-r*.35,q[1]-r*.35,r*.15,q[0],q[1],r);g.addColorStop(0,'#fff');g.addColorStop(1,'#BDBDBD');ctx.fillStyle=g;ctx.beginPath();ctx.arc(q[0],q[1],r,0,7);ctx.fill();ctx.strokeStyle='#222';ctx.lineWidth=1;ctx.stroke();
  ctx.translate(q[0],q[1]);ctx.rotate(b.roll||0);ctx.fillStyle='#1b1b1f';ctx.beginPath();for(let i=0;i<5;i++){const a=i/5*6.283-1.57;ctx.lineTo(Math.cos(a)*r*.4,Math.sin(a)*r*.4);}ctx.closePath();ctx.fill();for(let i=0;i<5;i++){const a=i/5*6.283-1.57;ctx.beginPath();ctx.arc(Math.cos(a)*r*.92,Math.sin(a)*r*.92,r*.2,0,7);ctx.fill();}ctx.restore();}

function renderAt(t){time=t;var st=state(time);setupProj();drawPitch();(st.goals||[]).forEach(drawGoal);(st.equip||[]).forEach(drawEquip);st.paths.forEach(drawPath);(st.cones||[]).forEach(drawCone);
  var items=st.players.map(function(p){return {y:p.y,f:function(){drawPlayer(p);}};}).concat(st.balls.map(function(b){return {y:b.y,f:function(){drawBall(b);}};})).sort(function(a,b){return a.y-b.y;});items.forEach(function(i){i.f();});
  ctx.fillStyle='rgba(255,255,255,.85)';ctx.font='700 14px Tajawal, Arial';ctx.textAlign='center';var q=P(SPEC.w/2,SPEC.h);ctx.fillText(SPEC.w+' م × '+SPEC.h+' م',q[0],q[1]+26);
  if(R.wm){ctx.save();ctx.globalAlpha=.13;ctx.fillStyle='#000';ctx.font='700 22px Tajawal, Arial';ctx.textAlign='center';ctx.translate(cv.width/2,cv.height/2);ctx.rotate(-.35);for(var i=-2;i<=2;i++)ctx.fillText(R.wm,0,i*120);ctx.restore();}
  return st;}
var R={setSpec:function(s){SPEC=s;TL=timeline(s);time=0;},renderAt:renderAt,total:function(){return TL.lead+TL.total+TL.tail;},tl:function(){return TL;},wm:''};
return R;}
FDP.makeRenderer=makeRenderer;
/* ---------- صورة ثابتة (مصغّرة) للبطاقات والـPDF ---------- */
FDP.still=function(d,w){w=w||640;var k=d.code+'|'+w;if(FDP._still[k])return FDP._still[k];var cv=document.createElement('canvas');cv.width=w;cv.height=Math.round(w*0.66);var r=makeRenderer(cv);var sp=JSON.parse(JSON.stringify(d.svg));r.setSpec(sp);r.renderAt(0);var u=cv.toDataURL('image/jpeg',.86);FDP._still[k]=u;return u;};
/* ---------- المشغّل داخل عنصر ---------- */
FDP.mount=function(el,d,opts){opts=opts||{};el.innerHTML='';el.classList.add('fdp');
  var sp=JSON.parse(JSON.stringify(d.svg));var W=1280,H=Math.round(W*Math.min(.78,Math.max(.56,(sp.h+4)/(sp.w+2))));
  var h='<div class="fdp-stage"><canvas width="'+W+'" height="'+H+'"></canvas><div class="fdp-cap"><span class="fdp-capn">•</span><span class="fdp-capt">التنظيم</span></div></div>';
  h+='<div class="fdp-ctl"><button class="btn btn-r btn-sm fdp-play">▶ تشغيل</button><button class="btn btn-g btn-sm fdp-re">↺</button><input type="range" class="fdp-sc" min="0" max="1000" value="0"><span class="fdp-sp"><button class="btn btn-g btn-sm" data-sp="0.5">0.5×</button><button class="btn btn-g btn-sm on" data-sp="1">1×</button><button class="btn btn-g btn-sm" data-sp="1.5">1.5×</button></span>'+(opts.exportable?'<button class="btn btn-g btn-sm fdp-png">⬇ صورة</button><button class="btn btn-g btn-sm fdp-vid">⬇ فيديو</button>':'')+'</div>';
  if(sp.seq&&sp.seq.length)h+='<div class="fdp-steps">'+sp.seq.map(function(s,i){return s.t?'<div class="fdp-step" data-i="'+i+'"><span class="n">'+(i+1)+'</span><span>'+esc(s.t)+'</span></div>':'';}).join('')+'</div>';
  el.innerHTML=h;var cv=el.querySelector('canvas');if(!opts.exportable){cv.oncontextmenu=function(e){e.preventDefault();return false;};cv.style.webkitTouchCallout='none';cv.style.userSelect='none';}
  var r=makeRenderer(cv);r.wm=opts.wm||'';r.setSpec(sp);var time=0,playing=false,speed=1,last=0,raf=0;
  var capn=el.querySelector('.fdp-capn'),capt=el.querySelector('.fdp-capt'),sc=el.querySelector('.fdp-sc'),play=el.querySelector('.fdp-play');
  function render(){var st=r.renderAt(time);capn.textContent=st.caption.n;capt.textContent=st.caption.t;sc.value=Math.round(time/r.total()*1000);el.querySelectorAll('.fdp-step').forEach(function(x){x.classList.toggle('on',st.caption.n===+x.dataset.i+1);});}
  function loop(ts){if(!playing)return;var dt=Math.min(.05,(ts-last)/1000)*speed;last=ts;time+=dt;if(time>=r.total()){time=r.total();playing=false;play.textContent='▶ تشغيل';}render();if(playing)raf=requestAnimationFrame(loop);}
  play.onclick=function(){if(time>=r.total())time=0;playing=!playing;play.textContent=playing?'❚❚ إيقاف':'▶ تشغيل';if(playing){last=performance.now();raf=requestAnimationFrame(loop);}};
  el.querySelector('.fdp-re').onclick=function(){time=0;playing=false;play.textContent='▶ تشغيل';render();};
  sc.oninput=function(){time=sc.value/1000*r.total();playing=false;play.textContent='▶ تشغيل';render();};
  el.querySelectorAll('[data-sp]').forEach(function(b){b.onclick=function(){speed=+b.dataset.sp;el.querySelectorAll('[data-sp]').forEach(function(x){x.classList.toggle('on',x===b);});};});
  el.querySelectorAll('.fdp-step').forEach(function(x){x.onclick=function(){time=r.tl().lead+r.tl().steps[+x.dataset.i].start+.01;playing=false;play.textContent='▶ تشغيل';render();};});
  if(opts.exportable){el.querySelector('.fdp-png').onclick=function(){var a=document.createElement('a');a.download=d.code+'.png';a.href=cv.toDataURL('image/png');a.click();};
    el.querySelector('.fdp-vid').onclick=function(){var btn=this;if(!cv.captureStream){alert('المتصفح لا يدعم التسجيل');return;}btn.textContent='⏺ تسجيل…';var stream=cv.captureStream(30);var mt=(window.MediaRecorder&&MediaRecorder.isTypeSupported('video/mp4'))?'video/mp4':'video/webm;codecs=vp9';var rec=new MediaRecorder(stream,{mimeType:mt});var ch=[];rec.ondataavailable=function(e){ch.push(e.data);};rec.onstop=function(){var b=new Blob(ch,{type:mt});var a=document.createElement('a');a.download=d.code+(mt.indexOf('mp4')>=0?'.mp4':'.webm');a.href=URL.createObjectURL(b);a.click();btn.textContent='⬇ فيديو';};time=0;rec.start();playing=true;play.textContent='❚❚ إيقاف';last=performance.now();raf=requestAnimationFrame(loop);setTimeout(function(){rec.stop();},r.total()/speed*1000+300);};}
  render();if(opts.autoplay){setTimeout(function(){play.onclick();},400);}
  return {destroy:function(){playing=false;cancelAnimationFrame(raf);},play:function(){if(!playing)play.onclick();}};
};
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
FDP.esc=esc;
FDP.CSS='.fdp{direction:rtl}.fdp-stage{position:relative;border-radius:14px;overflow:hidden;background:#6FA33F;box-shadow:0 10px 30px rgba(0,0,0,.25)}.fdp-stage canvas{display:block;width:100%;height:auto}.fdp-cap{position:absolute;left:50%;bottom:10px;transform:translateX(-50%);background:rgba(18,18,20,.85);color:#fff;border-radius:12px;padding:7px 14px;font-size:13.5px;font-weight:700;white-space:nowrap;max-width:94%;overflow:hidden;text-overflow:ellipsis;display:flex;align-items:center;gap:8px}.fdp-capn{width:22px;height:22px;border-radius:50%;background:#E11D48;display:inline-flex;align-items:center;justify-content:center;font-size:11.5px;flex-shrink:0}.fdp-ctl{display:flex;align-items:center;gap:6px;margin-top:8px;flex-wrap:wrap}.fdp-sc{flex:1;min-width:120px;accent-color:#E11D48}.fdp-sp{display:inline-flex;gap:4px}.fdp-sp .on{border-color:#E11D48;color:#E11D48}.fdp-steps{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:6px;margin-top:8px}.fdp-step{background:var(--sur,#fff);border:1px solid var(--brd,#e5e5e5);border-radius:10px;padding:7px 9px;font-size:12px;line-height:1.5;cursor:pointer;display:flex;gap:8px;align-items:flex-start;opacity:.75}.fdp-step.on{opacity:1;border-color:#E11D48;box-shadow:0 0 0 2px rgba(225,29,72,.18)}.fdp-step .n{min-width:22px;height:22px;border-radius:7px;background:rgba(0,0,0,.08);display:inline-flex;align-items:center;justify-content:center;font-weight:800;font-size:11px}.fdp-step.on .n{background:#E11D48;color:#fff}';
if(!document.getElementById('fdp-css')){var st=document.createElement('style');st.id='fdp-css';st.textContent=FDP.CSS;document.head.appendChild(st);}
root.FDP=FDP;
})(typeof window!=='undefined'?window:this);
