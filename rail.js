/* railway, train and the new house / factory / mosque / road looks */
const isRail=i=>!!s.c[i]&&s.c[i].t==='rail';
let train={p:[],t:0,last:0,wait:0,done:null};
const atStation=i=>near(i).some(j=>s.c[j]&&s.c[j].t==='station');
function trainStep(){
  const all=s.c.map((x,i)=>x&&x.t==='rail'?i:-1).filter(i=>i>=0),now=Date.now(),dt=Math.min(100,now-train.last);
  if(all.length<2){train.p=[];return null}
  if(!train.p.length||!train.p.every(isRail)){const a=all.find(i=>near(i).some(isRail));if(a===undefined)return null;train.p=[a,near(a).find(isRail)];train.t=0}
  train.last=now;if(now>=train.wait)train.t+=dt*.0015*speed;
  while(train.t>=1&&now>=train.wait){const e=train.p[train.p.length-1];
    if(speed&&atStation(e)&&train.done!==e){train.done=e;train.t=1;train.wait=now+3000;s.m+=50;say(localStorage.getItem('byc-lang')==='bn'?'🚉 যাত্রী ট্রেনে উঠছে। +৳৫০':'🚉 Passengers are boarding. +৳50');break}
    train.done=null;const p=train.p,h=p[p.length-1],n=near(h).filter(isRail),f=n.filter(j=>j!==p[p.length-2]),c=f.length?f:n;p.push(c[Math.random()*c.length|0]);if(p.length>4)p.shift();train.t-=1}
  return [0,1,2].map(k=>{const p=train.p,d=Math.max(0,p.length-2+train.t-k*.55),a=Math.min(p.length-2,d|0),f=d-a,i=p[a],j=p[a+1],du=j%N-i%N,dv=(j/N|0)-(i/N|0);return {x:i%N+.5+du*f,z:(i/N|0)+.5+dv*f,a:Math.atan2(du,dv),k}});
}
function rails2d(i){
  const u=i%N+.5,v=(i/N|0)+.5,ends=near(i).filter(isRail).map(j=>[(j%N+.5-u)/2,((j/N|0)+.5-v)/2]);
  if(!ends.length)ends.push([.5,0],[-.5,0]);
  const line=(a,b,c,w)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(...P(...a));g.lineTo(...P(...b));g.stroke()};
  for(const [x,y] of ends){const n=[-y*.45,x*.45];
    for(const q of [.15,.5,.85]){const c=[u+x*q,v+y*q];line([c[0]-n[0],c[1]-n[1]],[c[0]+n[0],c[1]+n[1]],'#5b5650',4)}
    for(const r of [-.6,.6])line([u+n[0]*r,v+n[1]*r],[u+x+n[0]*r,v+y+n[1]*r],'#8a4b24',2)}
}
function train2d(){
  const cars=trainStep();if(!cars)return;
  cars.map(c=>[P(c.x,c.z),c.k]).sort((a,b)=>a[0][1]-b[0][1]).forEach(([[x,y],k])=>{
    g.fillStyle=k?'#1f7a55':'#c8302b';g.fillRect(x-11,y-18,22,15);g.fillStyle='#ffe9a0';for(const d of [-8,2])g.fillRect(x+d,y-15,6,5);
    oval(x-7,y-2,3,3,'#222');oval(x+7,y-2,3,3,'#222');if(!k)oval(x,y-25-Date.now()/120%8,5,4,'#ffffffaa')});
}
function sprite2d(t,l,x,y){
  const R=(a,b,w,h,c)=>{g.fillStyle=c;g.fillRect(x+a,y+b,w,h)},H=(l-1)*8;
  if(t==='bazaar'&&l>1){
    const two=l===3,h=two?66:42,top=y+10-h;
    R(-40,8,80,7,'#cfd3d8');R(-35,10-h,70,h,'#f3e6c8');R(-37,top-5,74,8,'#c8302b');R(-34,top-10,68,6,'#d9dde1');R(8,top-18,14,8,'#9aa4ad');R(-26,top-15,16,6,'#2b4c7e');
    if(two)for(let a=-31;a<22;a+=17){R(a,top+7,14,17,'#8fd0ee');for(const d of [3,10])R(a+1,top+7+d,12,3,'#e59a3a')}
    for(const a of [-31,17])R(a,-9,14,17,'#8fd0ee');R(-10,-9,20,19,'#5fb6dd');R(-.5,-9,1,19,'#fff');
    for(let k=0;k<8;k++){R(-36+k*9,-19,9,7,['#2e9e57','#fff','#e8453f','#fff'][k%4]);oval(x-31.5+k*9,y-12,4.5,3,['#2e9e57','#fff','#e8453f','#fff'][k%4])}
    R(-33,top-5,66,11,'#c8302b');g.font='bold 9px sans-serif';g.textAlign='center';g.fillStyle='#ffd23f';g.fillText('SUPERMARKET',x,top+4);
    oval(x-38,y+6,4,6,'#3f9a4c');oval(x+38,y+6,4,6,'#3f9a4c');return true}
  if(t==='bazaar'){R(-30,-18,60,28,'#d9b382');for(let k=0;k<6;k++)poly([[x-33+k*11,y-34],[x-22+k*11,y-34],[x-22+k*11,y-18],[x-33+k*11,y-18]],k%2?'#fff':'#e8453f');for(const [a,c] of [[-22,'#f39c12'],[-8,'#2ecc71'],[6,'#e74c3c'],[20,'#8e44ad']]){R(a-6,-4,12,9,'#8a5a34');oval(x+a,y-5,6,4,c)}return true}
  if(t==='police'){R(-30,-30,60,40,'#eef1f4');R(-33,-36,66,8,'#1d4fc4');R(-6,-8,12,18,'#1d4fc4');for(const a of [-23,13])R(a,-22,10,10,'#2f7fd6');g.font='bold 10px sans-serif';g.textAlign='center';g.fillStyle='#10333a';g.fillText('POLICE',x,y-40);return true}
  if(t==='bank'){R(-32,6,64,6,'#b9b4aa');R(-28,-24,56,30,'#f1ead6');for(let a=-24;a<24;a+=12)R(a,-20,5,26,'#cbbd93');poly([[x-34,y-24],[x,y-46],[x+34,y-24]],'#d9c488');g.font='bold 10px sans-serif';g.textAlign='center';g.fillStyle='#10333a';g.fillText('BANK ৳',x,y-28);return true}
  if(t==='station'){R(-34,2,68,9,'#b9b4aa');for(const a of [-28,26])R(a,-26,3,30,'#4a4f57');R(-20,-22,40,26,'#f3d9a4');R(-5,-10,10,14,'#8a4b24');for(const a of [-16,9])R(a,-16,7,8,'#2f7fd6');poly([[x-36,y-25],[x-24,y-39],[x+24,y-39],[x+36,y-25]],'#c8302b');oval(x,y-32,6,6,'#fff');R(-1,-36,2,5,'#222');
    if(Date.now()<train.wait)for(const a of [-26,-14,14,24]){oval(x+a,y+3,3,5,'#2457c5');oval(x+a,y-4,3,3,'#c98d63')}return true}
  if(t==='house'){
    const box=(a,b,w,h,c)=>{R(a,b,w,h,'#1a1a22');R(a+1.5,b+1.5,w-3,h-3,c)};
    if(l===1){box(10,-45,9,20,'#e8453f');box(-22,-24,44,34,'#f7f7f7');poly([[x-22,y-23],[x,y-41],[x+22,y-23]],'#f7f7f7');poly([[x-31,y-21],[x,y-48],[x+31,y-21],[x+25,y-17],[x,y-39],[x-25,y-17]],'#ff4b3e');box(-7,-10,14,20,'#e8453f');box(-19,-14,10,12,'#1e9be8');box(9,-14,10,12,'#1e9be8');oval(x+19,y+9,7,5,'#5cb531');oval(x+25,y+11,6,4,'#4aa024');return true}
    if(l===2){box(-18,-112,36,108,'#22252b');for(let b=-108;b<-10;b+=8)for(let a=-15;a<13;a+=7)R(a,b,6,6,(a+b)%3?'#aeb8c4':'#d5dde6');box(-24,-10,54,20,'#22252b');for(let a=-20;a<26;a+=8)R(a,-6,6,13,'#7d8996');R(-29,-4,2,12,'#5b4330');oval(x-28,y-7,6,7,'#38463a');return true}
    for(const [a,h] of [[-30,34],[29,28],[-23,22]]){R(a-1,8-h/3,2,8,'#7a5330');oval(x+a,y-h/2,6,h/2,'#1f9d63')}
    box(-20,-112,14,120,'#2bb3cc');box(-7,-124,16,134,'#f4f7fa');box(8,-116,14,124,'#38c4dc');for(const a of [-16,-1,12])for(let b=-104;b<-6;b+=7)R(a,b,5,5,'#1d4f8c');
    box(-14,-130,30,8,'#2bb3cc');box(-6,-136,9,7,'#e6ebef');box(-27,-56,22,8,'#f4f7fa');oval(x-16,y-48,11,4,'#2bb3cc');oval(x+22,y+8,7,7,'#5cb531');oval(x-24,y+10,6,6,'#4aa024');return true}
  if(t==='factory'){for(const d of [-2,9,20]){R(d,-62-H,6,32,'#2b2b30');oval(x+d+3,y-68-H-Date.now()/90%10,5,4,'#cccccc99')}R(-28,-30-H,56,40+H,'#d9dee3');poly([[x-32,y-28-H],[x-20,y-40-H],[x+32,y-40-H],[x+32,y-28-H]],'#1d6fc4');for(const a of [-22,-8,6,18])R(a,-20,7,9,'#2f7fd6');R(-5,-4,11,14,'#1d6fc4');return true}
  if(t==='mosque'){const dome=(a,b,r)=>{oval(x+a,y+b,r,r*.9,'#ffc22e');poly([[x+a-r*.6,y+b-r*.6],[x+a,y+b-r*1.5],[x+a+r*.6,y+b-r*.6]],'#ffc22e');R(a-1,b-r*1.5-7,2,7,'#d98c00')};
    dome(0,-38-H,17);dome(-24,-28-H,9);dome(24,-28-H,9);R(-33,-26-H,18,36+H,'#a85f14');R(15,-26-H,18,36+H,'#a85f14');R(-18,-32-H,36,42+H,'#a85f14');for(const a of [-13,-4,5])R(a,-24-H,7,12,'#fff');R(-8,-6,16,16,'#fff');for(const a of [-27,21]){R(a,-18,6,8,'#fff');R(a,-4,6,8,'#fff')}return true}
  return false;
}
function sprite3d(o,c){
  const H=(c.l-1)*.15;
  if(c.t==='rail')return false;
  if(c.t==='bazaar'&&c.l>1){
    const h=c.l===3?.86:.46;o.box(0,0,0,.96,.04,.96,'#cfd3d8');o.box(0,.04,-.08,.8,h,.6,'#f3e6c8');o.box(0,h+.04,-.08,.84,.08,.64,'#c8302b');o.box(0,h+.12,-.08,.78,.02,.58,'#d9dde1');
    o.box(.2,h+.14,-.18,.18,.09,.14,'#9aa4ad');for(const q of [-.22,-.06])o.box(q,h+.14,-.18,.13,.02,.2,'#2b4c7e');
    o.box(0,h+.12,.2,.56,.13,.03,'#c8302b');for(let k=0;k<6;k++)o.box(-.2+k*.08,h+.155,.218,.05,.055,.01,'#ffd23f',1);
    for(const q of [-.28,.28])o.box(q,.09,.222,.18,.24,.02,'#8fd0ee',1);o.box(0,.04,.222,.22,.29,.02,'#5fb6dd',1);
    for(let k=0;k<8;k++)o.box(-.35+k*.1,.36,.29,.1,.05,.16,['#2e9e57','#ffffff','#e8453f','#ffffff'][k%4]);
    const sides=(y)=>{for(const k of [-1,1])for(const q of [-.22,.04])o.box(k*.406,y,q,.012,.22,.18,'#8fd0ee',1)};sides(.1);
    if(c.l===3){for(const q of [-.27,0,.27])o.box(q,.52,.222,.21,.24,.02,'#8fd0ee',1);sides(.54)}
    for(const q of [-.42,.42]){o.box(q,.04,.36,.08,.08,.08,'#a85f3a');o.ball(q,.18,.36,.07,'#3f9a4c')}return true}
  if(c.t==='bazaar'){o.box(0,0,0,.94,.03,.94,'#cbb08a');for(const x of [-.23,.23])for(const z of [-.23,.23]){o.box(x,.03,z,.3,.18,.24,'#8a5a34');o.box(x,.21,z,.24,.07,.18,x*z>0?'#f39c12':'#2ecc71');for(const q of [-.14,.14])o.box(x+q,.03,z,.025,.46,.025,'#555');o.roof(.49,.38,.34,.13,x>0?'#e8453f':'#2f7fd6','#ffffff')}return true}
  if(c.t==='police'){o.box(0,0,0,.74,.5,.56,'#eef1f4');o.box(0,.5,0,.8,.09,.62,'#1d4fc4');o.box(0,0,.286,.16,.26,.02,'#1d4fc4');for(const q of [-.23,.23])o.box(q,.2,.286,.14,.14,.02,'#2f7fd6',1);o.box(0,.59,0,.14,.08,.08,'#ff2020',1);return true}
  if(c.t==='bank'){o.box(0,0,0,.9,.08,.8,'#b9b4aa');o.box(0,.08,-.1,.7,.48,.44,'#f1ead6');for(const q of [-.3,-.1,.1,.3])o.box(q,.08,.24,.07,.48,.07,'#e0d3a8');o.roof(.56,.84,.76,.28,'#c9a84a','#f1ead6');o.box(0,.08,.126,.14,.24,.02,'#6b4a2b');return true}
  if(c.t==='station'){o.box(0,0,0,.94,.07,.94,'#b9b4aa');o.box(0,.07,-.14,.62,.34,.34,'#f3d9a4');o.roof(.41,.72,.46,.2,'#c8302b','#f3d9a4');o.box(0,.07,.035,.12,.22,.02,'#8a4b24');for(const q of [-.2,.2])o.box(q,.17,.035,.12,.12,.02,'#2f7fd6');o.box(0,.36,.27,.9,.04,.3,'#c8302b');for(const q of [-.4,.4])o.box(q,.07,.38,.04,.3,.04,'#4a4f57');
    if(Date.now()<train.wait)for(const q of [-.24,-.06,.14,.28]){o.box(q,.07,.3,.08,.16,.06,'#2457c5');o.box(q,.23,.3,.07,.07,.07,'#c98d63')}return true}
  if(c.t==='house'){
    const face=(w,d,y,h,col,n)=>{for(const k of [-1,1])for(let i=0;i<n;i++){const q=(i-(n-1)/2)*(w/n);o.box(q,y,k*(d/2+.006),w/n*.6,h,.012,col);o.box(k*(w/2+.006),y,q*d/w,.012,h,d/n*.6,col)}};
    if(c.l===1){o.box(0,0,0,.66,.38,.5,'#ffffff');o.roof(.38,.76,.62,.32,'#ff3b30','#ffffff');o.box(.19,.45,-.1,.09,.34,.09,'#c4281f');o.box(0,0,.256,.15,.26,.02,'#e8453f');for(const q of [-.21,.21]){o.box(q,.13,.256,.13,.14,.02,'#1e9be8');o.box(q,.13,-.256,.13,.14,.02,'#1e9be8')}o.ball(.36,.07,.3,.11,'#4aa024');return true}
    if(c.l===2){o.box(0,0,0,.76,.26,.6,'#2a2d34');face(.76,.6,.04,.17,'#8d9aa8',4);o.box(-.06,.26,0,.44,1.95,.42,'#2a2d34');for(let y=.33;y<2.15;y+=.15)face(.44,.42,y,.1,'#b9c8d8',3);o.box(-.06,2.21,0,.47,.05,.45,'#15171b');o.box(.38,0,.36,.04,.14,.04,'#7a5330');o.ball(.38,.2,.36,.09,'#3f6b45');return true}
    o.box(0,0,0,.92,.03,.92,'#8cc665');o.box(0,.03,0,.46,2.3,.44,'#f4f7fa');for(const q of [-.25,.25])o.box(q,.03,0,.13,2.1,.36,'#2bb3cc');for(let y=.2;y<2.2;y+=.17)face(.46,.44,y,.11,'#1d4f8c',3);
    o.box(0,2.33,0,.4,.08,.38,'#2bb3cc');o.box(.06,2.41,0,.16,.09,.12,'#dfe5ea');o.cone(0,1.02,.22,.19,.08,'#f4f7fa',10);o.box(0,.98,.27,.3,.04,.14,'#2bb3cc');
    for(const [a,b] of [[-.37,-.33],[.37,-.3],[-.36,.34],[.36,.34]]){o.box(a,0,b,.04,.14,.04,'#7a5330');o.cone(a,.12,b,.09,.38,'#1f9d63')}return true}
  if(c.t==='factory'){o.box(0,0,0,.78,.4+H,.6,'#d9dee3');o.box(0,.4+H,0,.82,.07,.64,'#1d6fc4');for(const q of [-.2,0,.2])o.box(q,.47+H,-.15,.08,.45,.08,'#2b2b30');for(const q of [-.25,0,.25])o.box(q,.14,.305,.12,.14,.02,'#2f7fd6');return true}
  if(c.t==='mosque'){o.box(0,0,0,.6,.45+H,.5,'#a85f14');o.ball(0,.55+H,0,.23,'#ffc22e');o.cone(0,.7+H,0,.08,.22,'#ffc22e',8);for(const q of [-.36,.36]){o.box(q,0,.1,.18,.55+H,.18,'#a85f14');o.ball(q,.62+H,.1,.11,'#ffc22e')}for(const q of [-.16,0,.16])o.box(q,.1,.255,.1,.24,.02,'#ffffff');return true}
  return false;
}
function rails3d(o,i){
  const ends=[[-1,0,i%N>0],[1,0,i%N<N-1],[0,-1,i>=N],[0,1,i<N*(N-1)]].filter(([a,b,ok])=>ok&&isRail(i+a+b*N));
  if(!ends.length)ends.push([1,0],[-1,0]);
  for(const [a,b] of ends){for(const t of [.08,.25,.42])o.box(a*t,.001,b*t,a?.07:.4,.025,a?.4:.07,'#5b5650');for(const q of [-.11,.11])o.box(a*.25+(a?0:q),.026,b*.25+(a?q:0),a?.5:.03,.025,a?.03:.5,'#8a4b24')}
}
function train3d(at){
  for(const c of trainStep()||[]){const o=at(c.x,0,c.z,c.a);o.box(0,.09,0,.26,.24,.46,c.k?'#1f7a55':'#c8302b');o.box(0,.22,0,.27,.08,.36,'#ffe9a0',1);for(const q of [-.12,.12])for(const r of [-.15,.15])o.box(q,.04,r,.05,.09,.1,'#222');if(!c.k)o.box(0,.33,.12,.08,.14,.08,'#222')}
}

/* clothes, bazaar and friends' characters */
const BN=localStorage.getItem('byc-lang')==='bn';
const byId=id=>document.getElementById(id);
let look={shirt:'#d97757',hat:'none'};try{look={...look,...JSON.parse(localStorage.getItem('byc-look'))}}catch(e){}
window.peers={};
function hat3d(o,l){
  if(l.hat==='cap'){o.box(0,.79,-.01,.29,.09,.29,'#1d6fc4');o.box(0,.79,.19,.22,.03,.14,'#1d6fc4')}
  if(l.hat==='tupi')o.cone(0,.8,0,.18,.14,'#ffffff',10);
  if(l.hat==='crown'){o.box(0,.82,0,.28,.07,.28,'#ffc22e');for(const x of [-.1,0,.1])o.cone(x,.89,.1,.045,.11,'#ffc22e',6)}
}
function players3d(at){
  events3d(at);
  for(const p of Object.values(window.peers)){
    p.sx=(p.sx??p.x)+(p.x-(p.sx??p.x))*.08;p.sz=(p.sz??p.z)+(p.z-(p.sz??p.z))*.08;
    const o=at(p.sx,p.y||0,p.sz,p.a||0),sw=Math.hypot(p.x-p.sx,p.z-p.sz)>.05?Math.sin(Date.now()/100)*.1:0;
    for(const [x,z] of [[-.075,sw],[.075,-sw]])o.box(x,0,z,.13,.25,.14,'#2f3e66');
    o.box(0,.25,0,.3,.29,.17,p.shirt||'#3457d5');for(const x of [-.215,.215])o.box(x,.27,0,.11,.27,.12,'#f2c79b');
    o.box(0,.555,0,.25,.23,.23,'#f2c79b');o.box(0,.75,-.015,.27,.07,.27,'#222');for(const x of [-.055,.055])o.box(x,.66,.117,.035,.05,.01,'#1c1c1c');hat3d(o,p);
  }
}
function players2d(){
  events2d();
  for(const p of Object.values(window.peers)){const [x,y]=P(p.x,p.z);oval(x,y-10,6,9,p.shirt||'#3457d5');oval(x,y-23,5,5,'#c98d63');g.font='bold 12px sans-serif';g.textAlign='center';g.fillStyle='#10333a';g.fillText(p.name||'',x,y-32)}
}
document.body.insertAdjacentHTML('beforeend',`<div id="extra" style="position:fixed;top:calc(env(safe-area-inset-top,0px) + 62px);right:8px;z-index:50;display:flex;gap:6px;align-items:center;white-space:nowrap"><button id="wear">👕</button><button id="mic" hidden>🎤 ${BN?'কল':'Call'}</button><span id="who"></span></div>
<dialog id="ward" style="border:0;border-radius:16px"><p>👕 ${BN?'জামার রং':'Shirt colour'} <input id="shirt" type="color"></p><p>🧢 ${BN?'টুপি':'Hat'} <select id="hat"><option value="none">${BN?'নেই':'None'}</option><option value="cap">${BN?'ক্যাপ':'Cap'}</option><option value="tupi">${BN?'টুপি':'Tupi'}</option><option value="crown">${BN?'মুকুট':'Crown'}</option></select></p><button id="wok">OK</button></dialog>`);
byId('wear').onclick=()=>{byId('shirt').value=look.shirt;byId('hat').value=look.hat;byId('ward').showModal()};
byId('wok').onclick=()=>{look={shirt:byId('shirt').value,hat:byId('hat').value};localStorage.setItem('byc-look',JSON.stringify(look));byId('ward').close()};

/* safety: police station, bank, visible fires and robberies */
const ev={};
const tiles=t=>s.c.map((x,i)=>x&&x.t===t?i:-1).filter(i=>i>=0);
const safety=()=>Math.min(100,40+tiles('police').reduce((a,i)=>a+s.c[i].l*20,0)+tiles('fire').reduce((a,i)=>a+s.c[i].l*15,0));
const tell=(en,bn)=>{say(BN?bn:en);ui();save()};
const centre=i=>[i%N+.5,(i/N|0)+.5];
function startEvent(kind,i){const from=tiles(kind==='fire'?'fire':'police')[0];ev[kind]={i,from,t:Date.now()};
  if(kind==='fire')tell('🔥 Fire! '+(from===undefined?'Build a fire station!':'The fire brigade is coming.'),'🔥 আগুন! '+(from===undefined?'ফায়ার স্টেশন বানাও!':'দমকল আসছে।'));
  else tell('🚨 Bank robbery! '+(from===undefined?'There is no police station!':'Police are on the way.'),'🚨 ব্যাংকে চুরি! '+(from===undefined?'পুলিশ স্টেশন নেই!':'পুলিশ যাচ্ছে।'))}
let evNet=null;
setInterval(()=>{
  if(net!==evNet){evNet=net;delete ev.fire;delete ev.rob}
  if(net&&!net.host){delete ev.fire;return}
  if(!speed||document.hidden)return;
  const now=Date.now(),f=ev.fire,r=ev.rob;
  if(f){const age=now-f.t;
    if(!s.c[f.i])delete ev.fire;
    else if(f.from!==undefined&&age>9000){delete ev.fire;tell('💧 The fire is out!','💧 আগুন নিভে গেছে!')}
    else if(f.from===undefined&&age>12000){s.c[f.i]=null;delete ev.fire;tell('The building burned down.','বিল্ডিংটা পুড়ে গেল।')}}
  else if((!net||net.mine)&&Math.random()<1/120){const l=s.c.map((x,i)=>x&&!['road','rail','dam','fire'].includes(x.t)?i:-1).filter(i=>i>=0);if(l.length>3)startEvent('fire',l[Math.random()*l.length|0])}
  if(r){if(now-r.t>8000){delete ev.rob;
      if(r.from!==undefined)tell('👮 Police caught the thief!','👮 পুলিশ চোর ধরেছে!');
      else{const lost=Math.min(2000,Math.floor(s.m/10));s.m-=lost;tell('💸 The thief escaped with ৳'+lost,'💸 চোর ৳'+lost+' নিয়ে পালাল')}}}
  else if((!net||net.mine)&&Math.random()<1/90){const b=tiles('bank');if(b.length)startEvent('rob',b[Math.random()*b.length|0])}
},1000);
/* the engine drives along x first, then along z, and stops beside the target */
function drive(e){const [a,b]=centre(e.from),[c,d]=centre(e.i),k=Math.min(1,(Date.now()-e.t)/4500),x=Math.abs(c-a),z=Math.abs(d+.7-b),p=k*(x+z);
  return p<x?{x:a+Math.sign(c-a)*p,z:b,a:Math.PI/2*Math.sign(c-a),there:false}:{x:c,z:b+Math.sign(d+.7-b)*(p-x),a:d+.7>b?0:Math.PI,there:k>=1}}
function events3d(at){
  const now=Date.now();
  for(const [kind,e] of Object.entries(ev)){
    const [x,z]=centre(e.i),o=at(x,0,z,0);
    if(kind==='fire')for(let k=0;k<7;k++){const q=Math.sin(now/90+k*2),dx=Math.cos(k*2.4)*.32,dz=Math.sin(k*2.4)*.32,y=.35+(k%3)*.18;o.cone(dx,y,dz,.16,.4+q*.12,k%2?'#ff5a00':'#ffc400',6);o.ball(dx*.6,1.2+((now/600+k/7)%1),dz*.6,.09,'#666666')}
    else{const th=at(x+.5+Math.sin(now/200)*.15,0,z+.45,0);th.box(0,0,0,.14,.4,.1,'#1c1c1c');th.box(0,.4,0,.13,.13,.13,'#c98d63');th.box(.13,.2,0,.14,.14,.12,'#d9b400')}
    if(e.from===undefined)continue;
    const c=drive(e),v=at(c.x,0,c.z,c.a);
    v.box(0,.08,0,.3,.18,.55,kind==='fire'?'#d9261c':'#f4f4f4');v.box(0,.26,.14,.28,.12,.2,kind==='fire'?'#d9261c':'#1d4fc4');v.box(0,.38,.14,.16,.05,.06,now/200&1?'#ff2020':'#2060ff',1);
    for(const q of [-.15,.15])for(const w of [-.18,.18])v.box(q,.02,w,.05,.11,.11,'#222');
    if(kind==='fire'&&c.there)for(let k=0;k<9;k++){const u=(k/9+now/500)%1;at(c.x+(x-c.x)*u,.35+Math.sin(u*3.14)*.6,c.z+(z-c.z)*u,0).box(0,0,0,.06,.06,.06,'#4fc3ff',1)}
  }
}
function events2d(){
  const now=Date.now();
  for(const [kind,e] of Object.entries(ev)){
    const [x,y]=P(...centre(e.i));
    if(kind==='fire')for(let k=0;k<5;k++){const a=x-22+k*11,h=18+Math.sin(now/90+k)*8;poly([[a-7,y-14],[a,y-14-h*2],[a+7,y-14]],k%2?'#ff5a00':'#ffc400')}
    else emoji('🦹',x+22,y+8,22);
    if(e.from===undefined)continue;
    const c=drive(e),[a,b]=P(c.x,c.z);emoji(kind==='fire'?'🚒':'🚓',a,b,28);
    if(kind==='fire'&&c.there)for(let k=0;k<8;k++){const u=(k/8+now/500)%1;oval(a+(x-a)*u,b+(y-25-b)*u-Math.sin(u*3.14)*30,3,3,'#4fc3ff')}
  }
}
