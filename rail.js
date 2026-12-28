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
  if(t==='house'){R(12,-50-H,7,18,'#b83227');R(-22,-24-H,44,34+H,'#f4f4f4');poly([[x-30,y-22-H],[x,y-50-H],[x+30,y-22-H]],'#ff4b3e');R(-6,-9,12,19,'#e8453f');R(-18,-14,9,10,'#1e9be8');R(9,-14,9,10,'#1e9be8');oval(x+22,y+8,9,6,'#5cb531');return true}
  if(t==='factory'){for(const d of [-2,9,20]){R(d,-62-H,6,32,'#2b2b30');oval(x+d+3,y-68-H-Date.now()/90%10,5,4,'#cccccc99')}R(-28,-30-H,56,40+H,'#d9dee3');poly([[x-32,y-28-H],[x-20,y-40-H],[x+32,y-40-H],[x+32,y-28-H]],'#1d6fc4');for(const a of [-22,-8,6,18])R(a,-20,7,9,'#2f7fd6');R(-5,-4,11,14,'#1d6fc4');return true}
  if(t==='mosque'){const dome=(a,b,r)=>{oval(x+a,y+b,r,r*.9,'#ffc22e');poly([[x+a-r*.6,y+b-r*.6],[x+a,y+b-r*1.5],[x+a+r*.6,y+b-r*.6]],'#ffc22e');R(a-1,b-r*1.5-7,2,7,'#d98c00')};
    dome(0,-38-H,17);dome(-24,-28-H,9);dome(24,-28-H,9);R(-33,-26-H,18,36+H,'#a85f14');R(15,-26-H,18,36+H,'#a85f14');R(-18,-32-H,36,42+H,'#a85f14');for(const a of [-13,-4,5])R(a,-24-H,7,12,'#fff');R(-8,-6,16,16,'#fff');for(const a of [-27,21]){R(a,-18,6,8,'#fff');R(a,-4,6,8,'#fff')}return true}
  return false;
}
function sprite3d(o,c){
  const H=(c.l-1)*.15;
  if(c.t==='rail')return false;
  if(c.t==='house'){o.box(0,0,0,.6,.36+H,.5,'#f4f4f4');o.cone(0,.36+H,0,.5,.3,'#ff4b3e',4);o.box(.2,.4+H,0,.08,.3,.08,'#b83227');o.box(0,0,.255,.14,.24,.02,'#e8453f');for(const q of [-.19,.19])o.box(q,.12,.255,.11,.12,.02,'#1e9be8');return true}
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
