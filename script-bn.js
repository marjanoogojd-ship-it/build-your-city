const T={road:['🛣️','রাস্তা',60],rail:['🛤️','রেল লাইন',150],police:['👮','পুলিশ স্টেশন',1800],bank:['🏦','ব্যাংক',2700],bazaar:['🛒','বাজার',2100],station:['🚉','রেলওয়ে স্টেশন',1500],house:['🏠','বাড়ি',300],shop:['🏪','দোকান',600],factory:['🏭','কারখানা',1200],power:['⚡','বিদ্যুৎ',1200],water:['💧','পানি',900],park:['🌳','পার্ক',450],school:['🏫','স্কুল',1050],hospital:['🏥','হাসপাতাল',1500],fire:['🚒','ফায়ার',1200],dam:['🧱','বাঁধ',450],bus:['🚌','বাস ডিপো',900],sbus:['🚸','স্কুল বাস',1050],mosque:['🕌','মসজিদ',1800],minar:['🗼','মিনার',2400],stadium:['🏟️','স্টেডিয়াম',2500],airport:['✈️','বিমানবন্দর',5000],land:['🗺️','জমি কেনো'],up:['⬆️','আপগ্রেড'],info:['🔍','তথ্য'],del:['🧹','ভাঙো']};
let N=12;const RIV=5,LOCK={stadium:100,airport:250},SE=['☀️ গ্রীষ্ম','🌧️ বর্ষা','🌾 শরৎ','❄️ শীত'],KEY='nijer-shohor-3',$=id=>document.getElementById(id);
/* fixed prices: double the base amount, same at every level */
const fee=n=>n*2;
const PIC={};for(const k of ['stadium','airport']){PIC[k]=new Image();PIC[k].src=k+'.png'}
const ico=k=>PIC[k]?`<img src="${k}.png" alt="" style="width:100%;height:100%;object-fit:contain;display:block">`:T[k][0];
const bn=n=>Math.round(n).toLocaleString('bn-BD');
const fresh=()=>({m:7500,p:0,d:1,c:Array(N*N).fill(null),q:0,t:0,name:'',sz:8,mood:0});
let s=fresh(),tool='road',speed=1,sound=true,armed=false,cars=[],walkers=[],hover=-1,audio;
/* জমি কিনলে মানচিত্র বড় হয়; পুরোনো ঘরগুলো নিজের জায়গায় থাকে */
function fit(){const n=Math.max(12,s.sz||8),old=Math.round(Math.sqrt(s.c.length));if(old!==n){const c=Array(n*n).fill(null);s.c.forEach((x,i)=>{if(x)c[(i/old|0)*n+i%old]=x});s.c=c}N=n}
try{const v=JSON.parse(localStorage.getItem(KEY));if(v&&v.c&&Number.isInteger(Math.sqrt(v.c.length))&&v.c.length>=144){s=v;fit()}}catch(e){}
let net=null,joining=false;
const save=()=>{if(net){push();if(net.mine)try{localStorage.setItem(KEY,JSON.stringify(s))}catch(e){};return}if(!joining)try{localStorage.setItem(KEY,JSON.stringify(s))}catch(e){}};
const say=t=>$('msg').textContent=t;
const beep=(f,vol=.08,len=.18)=>{if(!sound)return;try{audio=audio||new AudioContext();const o=audio.createOscillator(),g=audio.createGain();o.frequency.value=f;g.gain.setValueAtTime(vol,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+len);o.connect(g).connect(audio.destination);o.start();o.stop(audio.currentTime+len+.02)}catch(e){}};
const near=i=>[i-N,i+N,i%N?i-1:-1,i%N<N-1?i+1:-1].filter(j=>j>=0&&j<N*N);
const is=(j,t)=>s.c[j]&&s.c[j].t===t;
const river=i=>i%N===RIV,owned=i=>i%N<s.sz&&(i/N|0)<s.sz,MON=['জানুয়ারি','ফেব্রুয়ারি','মার্চ','এপ্রিল','মে','জুন','জুলাই','আগস্ট','সেপ্টেম্বর','অক্টোবর','নভেম্বর','ডিসেম্বর'],DAYS=[1,8,14,16,21,26],
date=()=>{const n=Math.floor(((s.t||0)+160)/480),m=(3+Math.floor(n/6))%12;return {d:DAYS[n%6],m,y:2027+Math.floor((3+n/6)/12)}},
hour=()=>(8+(s.t||0)%480/20)%24,
fest=()=>{const x=date();return x.m===3&&x.d===14?'শুভ নববর্ষ! 🎊':x.m===11&&x.d===16?'মহান বিজয় দিবস 🇧🇩':''},
season=()=>[3,3,3,0,0,1,1,1,1,2,2,3][date().m];
const count=t=>s.c.filter(x=>x&&x.t===t).length;
function calc(){
  const sum=t=>s.c.reduce((a,x)=>a+(x&&x.t===t?x.l:0),0);
  let pw=Math.floor(sum('power')*10*(season()===0?.8:1)),wt=sum('water')*12,on={house:0,shop:0,factory:0,school:0,hospital:0,bank:0,bazaar:0,stadium:0,airport:0},why={},dirty=0;
  s.c.forEach((x,i)=>{
    if(!x||!(x.t in on))return;
    const miss=[];
    if(!near(i).some(j=>is(j,'road')))miss.push('রাস্তা');
    if(pw<1)miss.push('বিদ্যুৎ');
    if(wt<1)miss.push('পানি');
    if(miss.length){why[i]=miss.join(', ');return}
    pw--;wt--;on[x.t]+=x.l;
    if(x.t==='house')dirty+=near(i).filter(j=>is(j,'factory')).length;
  });
  let happy=Math.max(10,Math.min(100,55+sum('park')*4+on.school*7+on.hospital*8-dirty*6));
  const jam=s.p>count('road')*6+sum('bus')*100;
  happy=Math.max(10,Math.min(100,happy+s.mood+sum('minar')*6+on.stadium*15+sum('bus')*3+sum('sbus')*3+sum('mosque')*6+on.bazaar*4+s.c.filter((x,i)=>x&&x.t==='station'&&near(i).some(isRail)).length*5-(jam?12:0)));
  const max=Math.round(on.house*12*(.5+happy/200));
  const income=Math.round(20+s.p*happy/60+Math.min(on.shop,Math.floor(s.p/12))*30+Math.min(on.factory,Math.floor(s.p/20))*80-sum('park')*4-on.school*15-on.hospital*20+Math.min(on.stadium,Math.floor(s.p/100))*150+Math.min(on.airport,Math.floor(s.p/250))*(season()===3?600:400)-count('fire')*15);
  return {happy,max,income:income+Math.min(on.bazaar,Math.floor(s.p/40))*150+Math.min(on.bank,Math.floor(s.p/50))*200,why,jam};
}
const Q=[
 ['একটি বিদ্যুৎকেন্দ্র ও পানির ট্যাংক বসাও',()=>count('power')&&count('water'),200],
 ['৪টি বাড়ি বানাও',()=>count('house')>=4,300],
 ['৪০ জন বাসিন্দা আনো',()=>s.p>=40,400],
 ['২টি দোকান খোলো',()=>count('shop')>=2,400],
 ['একটি ভবন আপগ্রেড করো',()=>s.c.some(x=>x&&x.l>1),300],
 ['সুখ ৮০% করো',()=>calc().happy>=80&&s.p>=40,500],
 ['১৫০ জনের শহর গড়ো',()=>s.p>=150,800],
 ['দৈনিক আয় ৳৫০০ করো',()=>calc().income>=500,1000],
 ['নদীতে একটি সেতু বানাও',()=>s.c.some((x,i)=>x&&river(i)),500],
 ['নতুন জমি কেনো',()=>s.sz>8,500],
 ['স্টেডিয়াম বানাও',()=>count('stadium'),1500],
 ['৫০০ জনের মহানগর গড়ো',()=>s.p>=500,3000]];
const g=$('c').getContext('2d');
let view=0;
const P0=(u,v)=>[480+(u-v)*40,120+(u+v)*20];
const spin=(x,y,q)=>{const c=Math.cos(q*Math.PI/2),s=Math.sin(q*Math.PI/2);return [x*c-y*s,x*s+y*c]};
const P=(u,v)=>{const [a,b]=spin(u-N/2,v-N/2,view);return P0(a+N/2,b+N/2)};
let ang=0;
function poly(pts,col){g.fillStyle=col;g.beginPath();pts.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.fill()}
function box(x,y,w,h,l,r,top,win,night){
  const a=w/80,c=[[-a,-a],[a,-a],[a,a],[-a,a]].map(p=>spin(...p,ang)).map(([u,v])=>[x+(u-v)*40,y+(u+v)*20,u+v,u-v]);
  c.forEach((p,i)=>{const q=c[(i+1)%4];if(p[2]+q[2]<=0)return;
    poly([p,q,[q[0],q[1]-h],[p[0],p[1]-h]],p[3]+q[3]>0?r:l);
    if(win){g.fillStyle=night?'#ffe27a':'#dff6ff';for(let z=12;z<h-4;z+=13)for(const k of [.3,.7])g.fillRect(p[0]+(q[0]-p[0])*k-3,p[1]+(q[1]-p[1])*k-z-4,6,7)}});
  poly(c.map(p=>[p[0],p[1]-h]),top);
}
function emoji(e,x,y,z){g.font=z+'px sans-serif';g.textAlign='center';g.fillStyle='#000';g.fillText(e,x,y)}
function cottage(g,cx,cy,r,l,night,S,v=0){
  const RF=[['#e27a4a','#c9623a'],['#4f86b8','#3d6d99'],['#5d9b72','#477c59']][v%3],W=['#f6e8c6','#fbe3dc','#eef0e2'][v%3];
  const R=(x,y)=>{return spin(x,y,r)};
  const Q=(x,y,z=0)=>{const [a,b]=R(x,y);return [cx+(a-b)*40*S,cy+((a+b)*20-z*40)*S]};
  const F=(c,...p)=>{g.fillStyle=c;g.beginPath();p.forEach((v,i)=>i?g.lineTo(...Q(...v)):g.moveTo(...Q(...v)));g.fill()};
  const L=(c,w,a,b)=>{g.strokeStyle=c;g.lineWidth=w*S;g.beginPath();g.moveTo(...Q(...a));g.lineTo(...Q(...b));g.stroke()};
  const D=(x,y)=>{const [a,b]=R(x,y);return a+b};
  const see=(x,y)=>D(x,y)>0;
  const box=(a,b,c,d,z0,z1,col,dark,top)=>{
    for(const [n,m,o,k] of [[0,1,[a,d],[c,d]],[0,-1,[a,b],[c,b]],[1,0,[c,b],[c,d]],[-1,0,[a,b],[a,d]]])if(see(n,m))F(R(n,m)[0]>0?dark:col,[...o,z0],[...k,z0],[...k,z1],[...o,z1]);
    F(top,[a,b,z1],[c,b,z1],[c,d,z1],[a,d,z1])};
  // wall window: on side n,m at position t, height z
  const win=(n,m,t,z)=>{if(!see(n,m))return;
    const at=(s,h)=>n?[n>0?.26:-.3,t+s,h]:[t+s,m>0?.18:-.3,h];
    F('#fff',at(-.07,z),at(.07,z),at(.07,z+.15),at(-.07,z+.15));
    F(night?'#ffe27a':'#54738a',at(-.055,z+.015),at(.055,z+.015),at(.055,z+.135),at(-.055,z+.135));
    L('#fff',1,at(0,z),at(0,z+.15));L('#8a5a34',4,at(-.08,z-.01),at(.08,z-.01));
    ['#e85d75','#ffd23f','#fff','#e85d75'].forEach((c,i)=>{g.fillStyle=c;g.beginPath();g.arc(...Q(...at(-.055+i*.037,z+.008)),1.6*S,0,7);g.fill()})};
  const roof=(e0,e1,r0,r1)=>{F(see(e0[0]-r0[0],e0[1]-r0[1])?RF[0]:RF[1],e0,e1,r1,r0);
    const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
    for(let k=0;k<5;k++){const a=mix(e0,r0,k/5),b=mix(e1,r1,k/5),c=mix(e0,r0,(k+1)/5),d=mix(e1,r1,(k+1)/5);L('#00000033',1,a,b);for(let j=1;j<8;j++){const t=(j-(k%2)/2)/8;L('#00000033',.7,mix(a,b,t),mix(c,d,t))}}
    L('#ffffff66',2,r0,r1)};
  const H=.3+(l-1)*.14,TOP=H+.3;
  F('#8cc457',[-.48,-.48],[.48,-.48],[.48,.48],[-.48,.48]);
  for(const [a,b] of [[[-.48,.48],[.48,.48]],[[.48,-.48],[.48,.48]],[[-.48,-.48],[-.48,.48]],[[-.48,-.48],[.48,-.48]]])if(see(a[0]+b[0],a[1]+b[1]))F('#8a5a34',[...a,0],[...b,0],[...b,-.07],[...a,-.07]);
  for(const y of [.3,.38,.45])F('#d9d2c3',[-.13,y],[-.04,y],[-.04,y+.05],[-.13,y+.05]);
  const house=()=>{
    const far=see(0,1)?-1:1,slope=s=>roof([-.34,-.06+s*.29,H-.02],[.3,-.06+s*.29,H-.02],[-.34,-.06,TOP],[.3,-.06,TOP]);
    slope(far);
    box(-.3,-.3,.26,.18,0,H,W,'#e3d0a8',W);
    box(-.3,-.3,.26,.18,0,.06,'#a9a294','#8f887b','#a9a294');
    for(const s of [-1,1])if(see(s,0)){const x=s>0?.26:-.3;F(R(s,0)[0]>0?'#e3d0a8':'#f6e8c6',[x,-.3,H],[x,.18,H],[x,-.06,TOP])}
    for(const n of [1,-1]){win(n,0,-.17,.1);win(n,0,.05,.1);win(n,0,-.06,H+.02)}
    win(0,1,-.23,.1);win(0,1,.14,.1);win(0,-1,-.14,.1);win(0,-1,.1,.1);
    slope(-far);
    box(.1,-.21,.19,-.12,H+.12,TOP+.13,'#d8906a','#b97250','#eee6d8');
    F('#4a3b33',[.125,-.19,TOP+.131],[.165,-.19,TOP+.131],[.165,-.14,TOP+.131],[.125,-.14,TOP+.131]);
  };
  const porch=()=>{
    box(-.19,.18,.03,.34,0,.06,'#cfc8ba','#b5ae9f','#d9a866');
    if(see(0,1))F('#a9652f',[-.12,.181,.06],[-.04,.181,.06],[-.04,.181,.25],[-.12,.181,.25]);
    [[-.18,.33],[.02,.33]].sort((a,b)=>D(...a)-D(...b)).forEach(([x,y])=>{L('#a9743f',3,[x,y,.06],[x,y,.3]);L('#a9743f',2,[x,y,.15],[x,.19,.15])});
    for(const s of see(1,0)?[-1,1]:[1,-1])roof([-.08+s*.15,.36,.28],[-.08+s*.15,.08,.28],[-.08,.36,.45],[-.08,.08,.45]);
    if(see(0,1))F('#f6e8c6',[-.19,.34,.29],[.03,.34,.29],[-.08,.34,.42]);
  };
  const tree=()=>{L('#7a5330',4,[-.39,.2],[-.39,.2,.2]);for(const [dx,z,q,c] of [[0,.32,9,'#6fae3c'],[-.04,.25,7,'#5d9a33'],[.04,.27,6,'#85c24a']]){g.fillStyle=c;g.beginPath();g.arc(...Q(-.39+dx,.2,z),q*S,0,7);g.fill()}};
  const fence=(a,b)=>()=>{L('#fff',1.5,[...a,.07],[...b,.07]);for(let i=0;i<=5;i++){const x=a[0]+(b[0]-a[0])*i/5,y=a[1]+(b[1]-a[1])*i/5;L('#fff',2.5,[x,y],[x,y,.11])}};
  const mail=()=>{L('#7a5330',2,[.08,.42],[.08,.42,.12]);box(.05,.39,.12,.45,.12,.18,'#eee','#ccc','#fff')};
  [[-.05,house],[D(-.08,.3),porch],[D(-.39,.2),tree],[D(.08,.42),mail],
   [D(-.31,.46),fence([-.47,.46],[-.16,.46])],[D(.23,.46),fence([0,.46],[.47,.46])],[D(.46,-.25),fence([.46,-.46],[.46,-.05])]]
  .sort((a,b)=>a[0]-b[0]).forEach(o=>o[1]());
}
function oval(x,y,a,b,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,0,0,7);g.fill()}
function details(t,x,y,w,h){const top=y-h;
  if(t==='shop')for(let k=0;k<6;k++){const a=x-w+k*w/3;poly([[a,y-14],[a+w/3,y-14],[a+w/3,y-7],[a,y-7]],k%2?'#fff':'#e8453f')}
  if(t!=='water'&&t!=='power'){g.fillStyle='#6b4428';g.fillRect(x-5,y+w/2-15,10,13);oval(x+3,y+w/2-8,1.2,1.2,'#ffd23f')}
  if(t==='school'){oval(x-12,top+2,8,8,'#fff');g.fillStyle='#333';g.fillRect(x-13,top-3,1.5,6);g.fillRect(x-13,top+2,5,1.5)}
  if(t==='power')for(const d of [-14,8])poly([[x+d,top],[x+d+12,top-5],[x+d+18,top+1],[x+d+6,top+6]],'#2b4c7e');
  if(t==='school'||t==='shop'||t==='hospital'){const n={school:'স্কুল',shop:'দোকান',hospital:'হাসপাতাল'}[t];g.font='bold 12px sans-serif';g.textAlign='center';const m=g.measureText(n).width+10;g.fillStyle='#10333a';g.fillRect(x-m/2,y+w/2-32,m,15);g.fillStyle='#fff';g.fillText(n,x,y+w/2-20)}
  if(t==='school'||t==='factory'){const e=top;poly([[x-w,e],[x,e+w/2],[x,e-16]],'#8e3b35');poly([[x+w,e],[x,e+w/2],[x,e-16]],'#b5504a')}
  if(t!=='water'){oval(x-w+4,y+4,6,7,'#4f9a45');oval(x+w-4,y+4,6,7,'#5aaa4c')}}
function building(t,l,x,y,i,night){
  if(PIC[t]&&PIC[t].naturalWidth){const w=t==='stadium'?90:88,h=w*PIC[t].naturalHeight/PIC[t].naturalWidth;g.drawImage(PIC[t],x-w/2,y+22-h,w,h);if(l>1)emoji('⭐'.repeat(l-1),x,y+18,10);return}
  if(t!=='park')oval(x+8,y+5,34,15,'#00000030');
  if(sprite2d(t,l,x,y)){if(l>1)emoji('⭐'.repeat(l-1),x,y+18,10);return}
  if(t==='house'){cottage(g,x,y,(s.c[i].r||0)+view,l,night,1,i);if(l>1)emoji('⭐'.repeat(l-1),x,y+18,10);return}
  if(t==='park'){for(let k=0;k<2+l;k++){const a=x+[-18,14,0,-2,16][k],b=y+[0,2,-10,10,-6][k];g.fillStyle='#6b4a2b';g.fillRect(a-2,b-10,4,10);g.fillStyle=k%2?'#1f8a4c':'#2fae60';g.beginPath();g.arc(a,b-16,9,0,7);g.fill()}return}
  ang=(s.c[i].r||0)+view;
  if(['stadium','minar','airport','fire','dam','bus','sbus','mosque'].includes(t)){
    const b={stadium:[34,16,'#b9bec9'],minar:[14,10,'#c9302c'],airport:[36,10,'#d8dee6'],fire:[26,22,'#d9382f'],dam:[34,10,'#a58a68'],bus:[30,14,'#3aa17e'],sbus:[30,14,'#f4b400'],mosque:[26,22,'#f6f1e3']}[t];
    box(x,y,b[0],b[1]+(l-1)*8,b[2],b[2],'#eef1f4');if(t!=='dam')emoji(T[t][0],x,y-b[1]-(l-1)*8+2,t==='minar'?40:30);return}
  ang=(s.c[i].r||0)+view;
  const st={house:[20,16,['#e8735a','#f6a58c'][i%2],'#c25a45'],shop:[26,18,'#3f8fd2','#2b6fa8'],factory:[30,20,'#8d8f9c','#6e7080'],power:[26,14,'#f0c030','#c99a14'],water:[10,30,'#9fb8c4','#7b98a6'],school:[30,18,'#c96a9b','#a44f7d'],hospital:[28,22,'#f4f4f4','#d5dade']}[t];
  const w=st[0],h=st[1]+(l-1)*15;
  box(x,y,w,h,st[2],st[3],st[2],!['power','water'].includes(t),night);
  
  const top=y-h;
  details(t,x,y,w,h);
  if(t==='house'){poly([[x-w,top],[x,top+w/2],[x,top-18]],'#8e2f2a');poly([[x+w,top],[x,top+w/2],[x,top-18]],'#b3413a')}
  if(t==='shop'){box(x,top,w,4,'#c9302c','#e8453f','#ffd9d6');emoji('🛒',x,top,16)}
  if(t==='factory'){for(const d of [-12,8]){box(x+d,top,5,22,'#8a3b2e','#a94a3a','#333');const f=(Date.now()/40+d*3)%30;g.fillStyle=`rgba(200,200,200,${.8-f/40})`;g.beginPath();g.arc(x+d+f/4,top-26-f,4+f/5,0,7);g.fill()}}
  if(t==='power')emoji('⚡',x,top+2,26);
  if(t==='water'){box(x,top,22,18,'#2a87b8','#38a6dd','#8ed4f5');emoji('💧',x,top-12,16)}
  if(t==='school'){g.fillStyle='#555';g.fillRect(x-1,top-22,2,22);g.fillStyle='#0a7d4b';g.fillRect(x+1,top-22,16,10);g.fillStyle='#e0333c';g.beginPath();g.arc(x+8,top-17,3,0,7);g.fill()}
  if(t==='hospital'){g.fillStyle='#e0333c';g.fillRect(x-3,top-10,6,18);g.fillRect(x-9,top-4,18,6)}
  if(l>1)emoji('⭐'.repeat(l-1),x,y+18,10);
}
function draw(){
  const H=hour(),night=H>=18||H<6,phase=((H+18)%24%12)/12,r=calc();
  g.fillStyle=night?'#152a55':'#9fdcf0';g.fillRect(0,0,960,640);
  emoji(night?'🌙':'☀️',60+phase*840,60,34);
  [[0,0],[N,0],[N,N],[0,N]].forEach((a,k,c)=>{const p=P(...a),q=P(...c[(k+1)%4]);if(p[1]+q[1]>2*P(N/2,N/2)[1])poly([p,q,[q[0],q[1]+20],[p[0],p[1]+20]],p[0]>q[0]?'#7a5a36':'#96704a')});
  s.c.forEach((c,i)=>{
    const u=i%N,v=i/N|0,d=[P(u,v),P(u+1,v),P(u+1,v+1),P(u,v+1)];
    poly(d,i===hover?'#ffe08a':c&&c.t==='road'?'#7d8287':river(i)?'#3a9fd0':!owned(i)?'#5f7d55':season()===3?((u+v)%2?'#b9c9a0':'#c5d3ac'):season()===2?((u+v)%2?'#b5c255':'#c0cc60'):(u+v)%2?'#8cc665':'#97d070');
    if(c&&c.t==='road'){if(!river(i))for(const [a,b,j] of [[[0,.07],[1,.07],i-N],[[0,.93],[1,.93],i+N],[[.07,0],[.07,1],i%N?i-1:-1],[[.93,0],[.93,1],i%N<N-1?i+1:-1]])if(!is(j,'road')){g.strokeStyle='#ffb300';g.lineWidth=3;g.beginPath();g.moveTo(...P(u+a[0],v+a[1]));g.lineTo(...P(u+b[0],v+b[1]));g.stroke()}g.strokeStyle='#fff';g.setLineDash([5,5]);g.lineWidth=2;for(const j of near(i))if(is(j,'road')){g.beginPath();g.moveTo(...P(u+.5,v+.5));g.lineTo(...P((u+j%N)/2+.5,(v+(j/N|0))/2+.5));g.stroke()}g.setLineDash([])}
    if(c&&c.t==='rail')rails2d(i);
  });
  for(let v=0;v<N;v++){const [x,y]=P(RIV+.5,v+.5),w=Math.sin(Date.now()/400+v)*7;g.strokeStyle='#ffffff90';g.lineWidth=2;g.beginPath();g.arc(x+w,y,9,.3,2.8);g.stroke()}
  const boat=(Date.now()/9000)%1*s.sz;const bp=P(RIV+.5,boat);emoji('⛵',bp[0],bp[1],24);
  const roads=s.c.map((x,i)=>x&&x.t==='road'?i:-1).filter(i=>i>=0);
  const want=Math.min(12,Math.ceil(s.p/(r.jam?6:15)),roads.length);
  while(cars.length<want){const a=roads[Math.random()*roads.length|0];cars.push({a,b:a,t:1,col:['#e8453f','#ffb627','#fff','#3457d5'][cars.length%4]})}
  cars.length=want;
  for(const k of cars){
    k.t+=(r.jam?.008:.03)*speed;
    if(k.t>=1||!is(k.a,'road')||!is(k.b,'road')){const from=is(k.b,'road')?k.b:roads[0],n=near(from).filter(j=>is(j,'road')&&j!==k.a);k.b=n.length?n[Math.random()*n.length|0]:near(from).find(j=>is(j,'road'))??from;k.a=from;k.t=0}
    const [x,y]=P(k.a%N+(k.b%N-k.a%N)*k.t+.5,(k.a/N|0)+((k.b/N|0)-(k.a/N|0))*k.t+.5);
    ang=view;box(x,y,8,6,'#222',k.col,k.col);
  }
  const wn=roads.length?Math.min(14,2+Math.ceil(s.p/20)):0;
  while(walkers.length<wn)walkers.push({i:roads[Math.random()*roads.length|0],n:null,t:Math.random(),c:['#e8453f','#2457c5','#f4a300','#8e44ad','#118a5a'][walkers.length%5]});
  walkers.length=wn;
  for(const w of walkers){if(!is(w.i,'road'))w.i=roads[0],w.n=null;
    w.t+=.015*speed;if(w.n===null||w.t>=1||!is(w.n,'road')){if(w.t>=1&&w.n!==null&&is(w.n,'road'))w.i=w.n;const n=near(w.i).filter(j=>is(j,'road'));w.n=n.length?n[Math.random()*n.length|0]:w.i;w.t=0}
    const [x,y]=P(w.i%N+(w.n%N-w.i%N)*w.t+.75,(w.i/N|0)+((w.n/N|0)-(w.i/N|0))*w.t+.75);w.x=x;w.y=y-8;
    const step=Math.sin(Date.now()/90+w.i)*2;oval(x,y,4,2,'#0004');g.fillStyle='#333';g.fillRect(x-3,y-5+step/2,2,5);g.fillRect(x+1,y-5-step/2,2,5);oval(x,y-10,4,6,w.c);oval(x,y-18,3.5,3.5,'#c98d63')}
  if(roads.length)for(let k=0;k<Math.min(3,roads.length/4|0);k++){const i=roads[(Math.floor(Date.now()/1500)+k*5)%roads.length],[x,y]=P(i%N+.3,(i/N|0)+.5);emoji('🛺',x,y,18)}
  const depth=i=>P(i%N+.5,(i/N|0)+.5)[1];
  [...s.c.keys()].sort((a,b)=>depth(a)-depth(b)).forEach(i=>{const c=s.c[i];
    const u=i%N,v=i/N|0;if(!c){if(!river(i)&&owned(i)&&i*7%11<2){const [x,y]=P(i%N+.5,(i/N|0)+.5);oval(x+3,y+2,9,4,'#0003');
      if(i%3){g.fillStyle='#7a5330';g.fillRect(x-2,y-10,4,11);oval(x,y-16,9,10,season()===2?'#c9a23a':'#3f9a4c');oval(x-3,y-19,5,5,'#ffffff30')}
      else for(let k=0;k<5;k++)oval(x+Math.cos(k*2)*11,y+Math.sin(k*2)*5,2.2,2.2,['#ff5d8f','#ffd23f','#fff'][k%3])}return}
    if(c.t==='road'||c.t==='rail')return;
    const [x,y]=P(u+.5,v+.5),q=Math.min(1,(Date.now()-(c.born||0))/500);
    building(c.t,c.l,x,y-(1-q)*(1-q)*90,i,night);
    if(q<1)for(let k=0;k<6;k++)oval(x+Math.cos(k)*40*q,y+Math.sin(k)*18*q,8*(1-q)+2,6*(1-q)+2,'#e8dcc0aa');
    if(r.why[i])emoji('❗',x,y-50,22);
  });
  train2d();players2d();
  if(night){g.fillStyle='#0a144066';g.fillRect(0,0,960,640);g.globalCompositeOperation='lighter';
    s.c.forEach((c,i)=>{if(!c)return;const [x,y]=P(i%N+.5,(i/N|0)+.5),road=c.t==='road';if(c.t==='rail'||road&&i%2)return;const gl=g.createRadialGradient(x,y-14,1,x,y-14,road?26:40);gl.addColorStop(0,road?'#ffd97a99':'#ffb34755');gl.addColorStop(1,'#0000');g.fillStyle=gl;g.fillRect(x-40,y-54,80,80)});
    g.globalCompositeOperation='source-over'}
  for(let k=0;k<4&&!night;k++){const x=(Date.now()/25+k*42)%1100-60,y=90+k*14+Math.sin(Date.now()/300+k)*8;g.strokeStyle='#333';g.lineWidth=2;g.beginPath();g.moveTo(x-7,y-4);g.quadraticCurveTo(x-3,y-6,x,y);g.quadraticCurveTo(x+3,y-6,x+7,y-4);g.stroke()}
  if(count('airport'))emoji('✈️',(Date.now()/12)%1400-200,50,30);
  if(fest()){for(let k=0;k<32;k++){const x=k*30,y=8+Math.sin(k/2)*7;poly([[x,y],[x+24,y],[x+12,y+22]],['#006a4e','#f42a41','#ffd23f'][k%3])}
    g.font='bold 34px sans-serif';g.textAlign='center';g.fillStyle=night?'#fff':'#8a1022';g.fillText(fest(),480,80);
    for(let k=0;k<3;k++){const q=(Date.now()/900+k/3)%1;for(let j=0;j<12;j++)oval(180+k*300+Math.cos(j/2)*q*60,130+Math.sin(j/2)*q*60,3*(1-q)+1,3*(1-q)+1,['#ff4d6d','#ffd23f','#4dd4ff'][k])}}
  if(season()===1){g.strokeStyle='#d5ecff99';g.lineWidth=1.5;for(let k=0;k<90;k++){const x=(k*137)%960,y=(k*71+Date.now()/2)%640;g.beginPath();g.moveTo(x,y);g.lineTo(x-4,y+14);g.stroke()}}
  if(season()===3){g.fillStyle='#ffffff40';g.fillRect(0,0,960,640)}
  if(season()===2)for(let k=0;k<4;k++)emoji('☁️',(k*270+Date.now()/90)%1000,90+k%2*40,40);
}
function clock(){const x=date(),H=hour(),hh=Math.floor(H),mm=Math.floor((H-hh)*6)*10;
  const part=hh<4?'রাত':hh<6?'ভোর':hh<12?'সকাল':hh<15?'দুপুর':hh<18?'বিকাল':hh<20?'সন্ধ্যা':'রাত';
  $('clock').textContent=`📅 ${bn(x.d)} ${MON[x.m]} ${x.y.toLocaleString('bn-BD',{useGrouping:false})}  🕒 ${part} ${bn(hh%12||12)}:${mm?bn(mm):'০০'}`}
function ui(){clock();
  const r=calc();
  $('stats').innerHTML=[['💰 ৳',s.m],['👥 ',s.p],['🛡️ %',safety()],['😊 %',r.happy],['📈 ৳',r.income],[SE[season()]+' ',null],['🏗️ ভবন ',s.c.filter(x=>x&&x.t!=='road'&&x.t!=='rail').length]].map(a=>`<div>${a[0]}${a[1]===null?'':bn(a[1])}</div>`).join('');
  const q=Q[s.q];
  $('mission').textContent=q?`🎯 মিশন ${bn(s.q+1)}: ${q[0]} (পুরস্কার ৳${bn(q[2])})`:'🏆 সব মিশন শেষ! তুমি সেরা মেয়র।';
  if(q&&(!net||net.host)&&q[1]()){s.m+=q[2];if(net){net.pot+=q[2];net.last+=q[2]}s.q++;say('🎉 মিশন সফল! পুরস্কার যোগ হলো।');beep(880);save();ui()}
}
const landPrice=()=>fee(3000*(s.sz-6));
function act(i){
  const c=s.c[i];
  const pay=n=>{if(s.m<n){say('টাকা কম। লাগবে ৳'+bn(n));beep(150);return false}s.m-=n;return true};
  if(tool==='land'){if(net&&s.sz>=12&&(!net.mine||net.guests)){say('অনলাইনে আর জমি কেনা যায় না।');return}const n=landPrice();if(!pay(n))return;s.sz+=2;fit();cars=[];walkers=[];hover=-1;if(net){net.tiles=[];net.scan=0}say('🗺️ নতুন জমি কেনা হলো!');beep(900);ui();save();return}
  if(!owned(i)){say('এই জমি এখনো তোমার না। 🗺️ জমি কেনো চাপো, তারপর মানচিত্রে চাপো।');return}
  if(LOCK[tool]&&s.p<LOCK[tool]&&!c){say(`🔒 ${T[tool][1]} খুলবে ${bn(LOCK[tool])} জন বাসিন্দা হলে।`);return}
  if(river(i)&&!c&&!['road','rail','info','del','up'].includes(tool)){say('নদীতে শুধু 🛣️ রাস্তা দিয়ে সেতু বানানো যায়।');return}
  if(tool==='info')say(!c?'খালি জমি।':`${T[c.t][1]}, লেভেল ${bn(c.l)}। ${calc().why[i]?'নেই: '+calc().why[i]:'ঠিকঠাক চলছে।'}`);
  else if(tool==='del'){if(!c)return;s.m+=T[c.t][2]*2*c.l/4;s.c[i]=null;say('ভাঙা হলো।');beep(200)}
  else if(tool==='up'){
    if(!c||c.t==='road'||c.t==='rail'){say('আপগ্রেড করতে একটি ভবনে চাপো।');return}
    if(c.t==='fire'||c.t==='dam'){say('এটির আপগ্রেড লাগে না।');return}
    if(c.l>=3){say('এটি সর্বোচ্চ লেভেলে আছে।');return}
    const n=fee(T[c.t][2]*c.l);if(!pay(n))return;c.l++;say(`লেভেল ${bn(c.l)} হলো, খরচ ৳${bn(n)}`);beep(700);
  }else if(c)say('জমি খালি নেই।');
  else if(pay(fee(river(i)&&tool==='road'?300:T[tool][2]))){s.c[i]={t:tool,l:1,r:0,born:Date.now()};say(T[tool][1]+' তৈরি হলো।');beep(520)}
  ui();save();
}
let drag=null;
const tileAt=e=>{const r=$('c').getBoundingClientRect(),a=((e.clientX-r.left)*960/r.width-480)/40,d=((e.clientY-r.top)*640/r.height-120)/20;
  const [x,y]=spin((a+d)/2-N/2,(d-a)/2-N/2,-view),u=Math.floor(x+N/2),v=Math.floor(y+N/2);
  return u>=0&&v>=0&&u<N&&v<N?v*N+u:-1};
$('c').onpointerdown=e=>{const i=tileAt(e),c=s.c[i];$('c').setPointerCapture(e.pointerId);
  drag={i,c:c&&c.t!=='road'?c:null,x:e.clientX,last:e.clientX,y:e.clientY,r:c?c.r||0:0,view,moved:false}};
$('c').onpointermove=e=>{if(!drag)return;const dx=e.clientX-drag.x;
  if(Math.hypot(dx,e.clientY-drag.y)>8)drag.moved=true;
  if(!drag.moved)return;
  if(drag.c)drag.c.r=drag.r+dx/70;
  else if($('c').style.width==='200%')$('c').parentNode.scrollLeft-=e.clientX-drag.last;
  else view=drag.view+dx/120;
  drag.last=e.clientX;draw()};
$('c').onpointerup=e=>{if(!drag)return;
  if(!drag.moved){const b=$('c').getBoundingClientRect(),px=(e.clientX-b.left)*960/b.width,py=(e.clientY-b.top)*640/b.height,w=walkers.find(w=>Math.hypot(w.x-px,w.y-py)<22);
    if(w&&is(drag.i,'road')){talk();drag=null;return}}if(!drag.moved&&drag.i>=0){hover=drag.i;act(hover)}else save();drag=null};
$('c').onpointercancel=()=>drag=null;
for(const k in T){const b=document.createElement('button');b.dataset.k=k;b.innerHTML=`<b>${ico(k)}</b>${T[k][1]}${T[k][2]?' ৳'+bn(fee(T[k][2])):''}`;b.setAttribute('aria-pressed',k===tool);b.onclick=()=>{tool=k;[...$('tools').children].forEach(x=>x.setAttribute('aria-pressed',x===b))};$('tools').append(b)}
function disaster(){
  const list=s.c.map((x,i)=>x&&!['road','rail','dam','fire'].includes(x.t)?i:-1).filter(i=>i>=0);
  if(season()===1){const v=list.filter(i=>Math.abs(i%N-RIV)===1&&!near(i).some(j=>is(j,'dam')));if(v.length){const i=v[Math.random()*v.length|0];say(`🌊 বন্যায় ${T[s.c[i].t][1]} ভেসে গেল!`);s.c[i]=null}else say('🌊 বন্যা এলো, কিন্তু শহর নিরাপদ!')}
  else if(list.length&&!ev.fire)startEvent('fire',list[Math.random()*list.length|0]);
  beep(150);
}
const D=[['চাষিরা বীজের জন্য সাহায্য চায়।',300,12],['ব্যবসায়ীরা রাস্তায় বাতি চায়।',250,10],['তরুণরা খেলার উৎসব চায়।',400,15],['এলাকাবাসী খাল পরিষ্কার চায়।',200,8]];
function demand(){
  const d=D[Math.random()*D.length|0];
  $('dt').textContent=d[0]+' খরচ ৳'+bn(d[1]);
  $('yes').onclick=()=>{if(s.m>=d[1]){s.m-=d[1];s.mood=d[2];say('👏 মানুষ খুশি!')}else{s.mood=-8;say('টাকা ছিল না, মানুষ হতাশ।')}$('dem').close();ui();save()};
  $('no').onclick=()=>{s.mood=-10;say('😠 মানুষ অসন্তুষ্ট।');$('dem').close();ui();save()};
  $('dem').showModal();
}
function talk(){const r=calc(),L=[];
  if(r.jam)L.push('মেয়র সাহেব, রাস্তায় এত জ্যাম কেন?');if(r.happy<60)L.push('একটা পার্ক হলে ভালো হতো।');if(Object.keys(r.why).length)L.push('কিছু ভবনে সংযোগ নেই, একটু দেখবেন?');
  if(!L.length)L.push('শহরটা দারুণ হচ্ছে!','আজ চা খেতে আসবেন, মেয়র সাহেব।','বিকেলে নৌকায় ঘুরব।');
  say('🗣️ বাসিন্দা: “'+L[Math.random()*L.length|0]+'”');beep(440)}
let music=false,step=0;
function ambient(){step++;const H=hour();
  if(music&&step%12===0)beep([262,294,330,392,440,523][Math.random()*6|0],.03,.6);
  if(sound&&audio&&H>5&&H<10&&step%55===0){beep(2300,.02,.08);setTimeout(()=>beep(2800,.02,.08),120)}
  if(sound&&audio&&season()===1&&step%3===0)beep(3000+Math.random()*3000,.006,.03)}
$('mus').onclick=e=>{music=!music;e.target.style.background=music?'var(--sel)':'';if(music){sound=true;$('snd').textContent='🔊';beep(392)}};
try{$('pname').value=localStorage.getItem(KEY+'-player')||''}catch(e){}
$('pname').oninput=e=>{try{localStorage.setItem(KEY+'-player',e.target.value)}catch(x){}};
$('name').value=s.name||'';$('name').oninput=e=>{s.name=e.target.value;save()};
$('shot').onclick=()=>{draw();$('photo').src=$('c').toDataURL();$('pt').textContent=s.name||'আমার শহর';$('pic').showModal()};
const me=Math.random().toString(36).slice(2,10),chain={};
function write(path,data){chain[path]=(chain[path]||Promise.resolve()).then(()=>net&&net.db.doc(path).set(data)).catch(()=>say('⚠️ সেভ হয়নি। তোমার হয়তো শুধু দেখার অনুমতি আছে, অথবা ইন্টারনেট নেই।'))}
const total=()=>Object.values(net.players).reduce((a,p)=>a+(p.spent||0),0);
const meDoc=()=>write('players/'+me,{name:$('pname').value.trim()||'বন্ধু',spent:net.spent,sz:s.sz,seen:Date.now()});
function push(){
  if(!net.ready)return;
  const d=s.m-net.last;
  if(d){if(net.eco)net.pot+=d;else{net.spent-=d;net.players[me]={...net.players[me],spent:net.spent};meDoc()}net.last=s.m}
  if(!net.host||Date.now()-(net.scan||0)>250){net.scan=Date.now();s.c.forEach((c,i)=>{const j=JSON.stringify(c);if(j!==net.tiles[i]){net.tiles[i]=j;write('tiles/'+i,{v:j,n:N})}})}
  if(s.sz!==net.sz){net.sz=s.sz;meDoc()}
  if(net.host&&Date.now()-net.sent>(net.guests?3000:60000)){net.sent=Date.now();write('game/state',{pot:net.pot,p:s.p,d:s.d,t:s.t,q:s.q,sz:s.sz,mood:s.mood,name:s.name||''})}
}
/* অন্য কেউ জমি বাড়ালে নিজের মানচিত্রও একই মাপে বড় হয় */
function grow(){if(Math.max(12,s.sz||8)===N)return;const old=N,keep=net.tiles;fit();const t=Array(N*N).fill('null');keep.forEach((j,i)=>{t[(i/old|0)*N+i%old]=j});net.tiles=t;cars=[];walkers=[];hover=-1}
function refresh(){
  const live=Object.entries(net.players).filter(([k,p])=>k===me||Date.now()-p.seen<30000);
  net.host=!!net.mine;net.guests=live.length-1;
  $('online-list').textContent='🟢 অনলাইনে: '+live.map(([k,p])=>k===me?'তুমি':p.name).join(', ');
  s.sz=Math.max(s.sz,...Object.values(net.players).map(p=>p.sz||8));net.sz=s.sz;grow();
  s.m=net.pot-total();net.last=s.m;ui();draw();if(net.mine)try{localStorage.setItem(KEY,JSON.stringify(s))}catch(e){}
}
async function join(){
  $('online').disabled=true;say('সংযোগ হচ্ছে…');
  const db=window.claude?await window.claude.use('db'):null;
  if(!db){say('কোনো রুমে ঢোকা হয়নি।');$('online').disabled=false;return}
  const solo=s,mine=!!window.bycMine;if(!mine){joining=true;s=fresh();fit()}cars=[];walkers=[];
  if(!mine){const first=await new Promise(r=>{let done=false;const off=db.doc('game/state').onSnapshot(sn=>{if(done)return;done=true;r(sn.exists?sn.data():null);setTimeout(()=>off&&off())},()=>r(null))});
    if(first&&first.sz>s.sz){s.sz=first.sz;fit()}}
  net={db,solo,players:{},tiles:Array(N*N).fill('null'),mine,pot:mine?solo.m:7500,spent:0,last:mine?solo.m:7500,sz:s.sz,sent:0,host:false,ready:false,off:[]};joining=false;
  const got=new Set(),ok=k=>{got.add(k);if(got.size===3&&!net.ready){net.ready=true;meDoc();if(net.mine){refresh();net.host=true;net.sent=0;push()}say('🌐 তুমি সবার শহরে ঢুকেছ!')}if(net.ready)refresh()};
  const fail=()=>say('⚠️ সংযোগে সমস্যা হচ্ছে।');
  net.off.push(db.doc('game/state').onSnapshot(sn=>{if(sn.exists){const d=sn.data();if(!net.host){Object.assign(s,{p:d.p,d:d.d,t:d.t,q:d.q,mood:d.mood,name:d.name});s.sz=Math.max(s.sz,d.sz);grow();net.pot=d.pot;$('name').value=d.name}}ok('s')},fail));
  net.off.push(db.collection('tiles').onSnapshot(sn=>{sn.docChanges().forEach(h=>{const x=h.doc,d=x.data(),j=d.v,n=d.n||N;if(n>s.sz){s.sz=n;grow()}const i=(+x.id/n|0)*N+(+x.id%n);if(i>=0&&i<N*N&&j!==net.tiles[i]){net.tiles[i]=j;s.c[i]=JSON.parse(j)}});ok('t')},fail));
  net.off.push(db.collection('players').onSnapshot(sn=>{sn.docs.forEach(x=>{if(x.id!==me)net.players[x.id]=x.data();else net.players[me]={...x.data(),spent:net.spent}});ok('p')},fail));
  net.beat=setInterval(()=>{if(net.ready&&!document.hidden){meDoc();refresh()}},10000);
  $('online').disabled=false;$('online').textContent=net.mine?'🌐 রুম':'↩️ একার শহরে ফেরো';
}
function leave(){net.off.forEach(f=>f());clearInterval(net.beat);if(!net.mine)s=net.solo;net=null;fit();cars=[];walkers=[];$('name').value=s.name||'';$('online-list').textContent='';$('online').textContent='🌐 রুম';ui();draw()}
$('online').onclick=()=>{if(net&&!net.mine)return leave();if(net)leave();join()};
if(!window.claude){$('online').parentNode.style.display='none';document.querySelectorAll('#rules li').forEach(l=>{if(l.textContent.includes('🌐'))l.remove()})}
let tick=0;
const loop=()=>{
  if(document.hidden||$('rules').open||$('dem').open||!speed)return;
  const before=date(),was=season();s.t=(s.t||0)+speed;clock();draw();
  if(date().d!==before.d){if(season()!==was)say(SE[season()]+' শুরু হলো!'+['  গরমে বিদ্যুৎ ২০% কম।',' নদীর পাশের ভবনের গায়ে বাঁধ দাও।',' মনোরম আবহাওয়া।',' আগুন থেকে সাবধান।'][season()]);if(fest()){s.m+=500;say(fest()+' উৎসবের আয় ৳৫০০')}}
  ambient();tick+=speed;if(tick<60)return;tick=0;
  const r=calc();s.d++;s.m=Math.max(0,s.m+r.income);
  s.p+=Math.sign(r.max-s.p)*Math.min(6,Math.abs(r.max-s.p));
  s.mood-=Math.sign(s.mood);
  if(s.d%13===0&&s.p>30)disaster();
  if(s.d%17===0&&s.p>20)demand();
  ui();save();
};
setInterval(()=>{if(!net)return loop();
  if(!net.host){clock();draw();return}
  net.eco=true;loop();push();net.eco=false},50);
$('speed').onclick=e=>{speed=speed===1?2:speed===2?0:1;e.target.textContent=['⏸ থামা','▶ ১x','⏩ ২x'][speed];draw()};
$('snd').onclick=e=>{sound=!sound;e.target.textContent=sound?'🔊':'🔇'};
$('zoom').onclick=()=>{$('c').style.width=$('c').style.width==='200%'?'100%':'200%'};
$('help').onclick=()=>$('rules').showModal();
$('reset').onclick=e=>{
  if(net&&net.mine&&!net.guests)leave();
  if(net){say('সবার শহর একা মোছা যাবে না।');return}
  if(!armed){armed=true;e.target.textContent='সব মুছে যাবে, আবার চাপো';setTimeout(()=>{armed=false;e.target.textContent='🔄 নতুন শহর'},3000);return}
  armed=false;e.target.textContent='🔄 নতুন শহর';s=fresh();fit();cars=[];walkers=[];$('name').value='';save();ui();draw();
};
say('স্বাগতম মেয়র! প্রথম মিশন দিয়ে শুরু করো।');
ui();draw();
if(!s.c.some(x=>x))$('rules').showModal();

$('savenow').onclick=()=>{if(net&&!net.mine){say("এটা বন্ধুর শহর, তোমার ফোনে সেভ হয় না।");return}save();let good=false;try{good=localStorage.getItem(KEY)===JSON.stringify(s)}catch(e){}say(good?'✅ সেভ হয়েছে!':'⚠️ সেভ হয়নি। ফোনের ব্রাউজারে জায়গা খালি করো।');beep(good?900:150)};
addEventListener('pagehide',()=>save());document.addEventListener('visibilitychange',()=>{if(document.hidden)save()});
