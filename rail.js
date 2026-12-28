/* railway, train and the new house / factory / mosque / road looks */
const isRail=i=>!!s.c[i]&&s.c[i].t==='rail';
let train={p:[],t:0,last:0};
function trainStep(){
  const all=s.c.map((x,i)=>x&&x.t==='rail'?i:-1).filter(i=>i>=0),now=Date.now(),dt=Math.min(100,now-train.last);
  if(all.length<2){train.p=[];return null}
  if(!train.p.length||!train.p.every(isRail)){const a=all.find(i=>near(i).some(isRail));if(a===undefined)return null;train.p=[a,near(a).find(isRail)];train.t=0}
  train.last=now;train.t+=dt*.0015*speed;
  while(train.t>=1){const p=train.p,h=p[p.length-1],n=near(h).filter(isRail),f=n.filter(j=>j!==p[p.length-2]),c=f.length?f:n;p.push(c[Math.random()*c.length|0]);if(p.length>4)p.shift();train.t-=1}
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
