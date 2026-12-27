/* FPS / 3D মোড: script.js-এর খেলার অবস্থাই এখানে ত্রিমাত্রিকভাবে দেখানো হয় */
(()=>{
const root=document.createElement('div');root.id='fps';root.hidden=true;
root.innerHTML=`<canvas id="gl"></canvas><canvas id="ov"></canvas>
<div id="hud"><div id="hstats"></div><div id="hmission"></div><div id="hmsg"></div></div>
<div id="side"><button data-a="map">🗺️<small>ম্যাপ</small></button><button data-a="view">👁️<small>দৃষ্টি</small></button><button data-a="speed"><i id="hspeed">▶️</i><small>গতি</small></button><button data-a="snd"><i id="hsnd">🔊</i><small>শব্দ</small></button><button data-a="help">❓<small>নিয়ম</small></button></div>
<div id="joy" aria-label="জয়স্টিক"><div id="knob"></div></div>
<button id="jump" aria-label="লাফ">⤴️<small>লাফ</small></button>
<div id="pick" hidden><span id="ptext"></span><button id="rot">🔄 ঘোরাও</button></div>
<div id="bar"><div id="cats"></div><div id="hot"></div></div>`;
document.body.append(root);
const gl=$('gl').getContext('webgl',{antialias:true}),ov=$('ov').getContext('2d');
const enter=document.createElement('button');enter.id='enter';enter.textContent='🚶 FPS মোডে খেলো';
document.querySelector('main header').after(enter);
if(!gl){enter.textContent='এই ফোনে 3D চলছে না';enter.disabled=true;return}
const li=document.createElement('li');li.textContent='🚶 FPS মোড: জয়স্টিকে হাঁটো, ⤴️ চেপে লাফাও, স্ক্রিন টেনে চারপাশ দেখো। কোনো ঘরে একবার চাপলে বাছাই হবে, আবার চাপলে বসবে।';
document.querySelector('#rules ol').prepend(li);

/* ---------- WebGL ---------- */
const sh=(t,src)=>{const o=gl.createShader(t);gl.shaderSource(o,src);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw gl.getShaderInfoLog(o);return o};
const pr=gl.createProgram();
gl.attachShader(pr,sh(gl.VERTEX_SHADER,`attribute vec3 p;attribute vec4 c;uniform mat4 m;uniform vec3 light;uniform float night;varying vec3 col;varying float d;
void main(){gl_Position=m*vec4(p,1.);d=gl_Position.w;col=c.a>.5?mix(c.rgb,vec3(1.,.88,.45),night):c.rgb*light;}`));
gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,`precision mediump float;uniform vec3 sky;varying vec3 col;varying float d;
void main(){gl_FragColor=vec4(mix(col,sky,clamp((d-8.)/14.,0.,.85)),1.);}`));
gl.linkProgram(pr);gl.useProgram(pr);
const aP=gl.getAttribLocation(pr,'p'),aC=gl.getAttribLocation(pr,'c'),U=n=>gl.getUniformLocation(pr,n),uM=U('m'),uL=U('light'),uS=U('sky'),uN=U('night');
gl.enableVertexAttribArray(aP);gl.enableVertexAttribArray(aC);gl.enable(gl.DEPTH_TEST);
const still=gl.createBuffer(),moving=gl.createBuffer();
let V=[];
const rgb=h=>{h=h.slice(1);if(h.length===3)h=[...h].map(x=>x+x).join('');return [0,2,4].map(i=>parseInt(h.substr(i,2),16)/255)};
function tri(a,b,c,col,glow){
  const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]];
  let n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const l=Math.hypot(...n)||1;
  const k=.7+.3*Math.abs((n[0]*.4+n[1]*.85+n[2]*.3)/l),q=rgb(col).map(x=>x*k);
  for(const p of [a,b,c])V.push(p[0],p[1],p[2],q[0],q[1],q[2],glow?1:0);
}
const quad=(a,b,c,d,col,glow)=>{tri(a,b,c,col,glow);tri(a,c,d,col,glow)};
/* গ্রুপের কেন্দ্র (ox,oz) ও ঘূর্ণন a; সব অংশ এর সাপেক্ষে */
function at(ox,oy,oz,a){const C=Math.cos(a),S=Math.sin(a),P=(x,y,z)=>[ox+x*C+z*S,oy+y,oz-x*S+z*C];
  const box=(x,y,z,w,h,d,col,glow)=>{const X=[x-w/2,x+w/2],Z=[z-d/2,z+d/2],p=(i,j,k)=>P(X[i],y+h*j,Z[k]);
    quad(p(0,0,1),p(1,0,1),p(1,1,1),p(0,1,1),col,glow);quad(p(1,0,0),p(0,0,0),p(0,1,0),p(1,1,0),col,glow);
    quad(p(1,0,1),p(1,0,0),p(1,1,0),p(1,1,1),col,glow);quad(p(0,0,0),p(0,0,1),p(0,1,1),p(0,1,0),col,glow);
    quad(p(0,1,1),p(1,1,1),p(1,1,0),p(0,1,0),col,glow)};
  const roof=(y,w,d,h,col,wall)=>{const x=w/2,z=d/2,A=P(-x,y,z),B=P(x,y,z),C2=P(x,y,-z),D=P(-x,y,-z),E=P(-x,y+h,0),F=P(x,y+h,0);
    quad(A,B,F,E,col);quad(C2,D,E,F,col);tri(B,C2,F,wall);tri(D,A,E,wall)};
  const cone=(x,y,z,r,h,col,n=8)=>{for(let i=0;i<n;i++){const q=i/n*6.283,w=(i+1)/n*6.283;tri(P(x+Math.cos(q)*r,y,z+Math.sin(q)*r),P(x+Math.cos(w)*r,y,z+Math.sin(w)*r),P(x,y+h,z),col)}};
  return {box,roof,cone,P}}

/* ---------- শহর ---------- */
const bh=c=>{const l=c.l-1;return ({road:0,park:0,house:.42+l*.22,shop:.5+l*.25,factory:.55+l*.22,power:.45+l*.2,water:1+l*.2,school:.55+l*.25,hospital:.7+l*.28,fire:.55+l*.12,dam:.28+l*.06,bus:.45+l*.1,minar:1.7+l*.3,stadium:.5+l*.1,airport:.4+l*.1})[c.t]};
const half=c=>c.t==='minar'?.2:c.t==='water'?.24:.36;
function windows(o,w,d,h,from=.12){for(let y=from;y<h-.14;y+=.24)for(const x of [-w/4,w/4]){o.box(x,y,d/2,.12,.13,.02,'#7fb4d6',1);o.box(x,y,-d/2,.12,.13,.02,'#7fb4d6',1);o.box(w/2,y,x*d/w,.02,.13,.12,'#7fb4d6',1);o.box(-w/2,y,x*d/w,.02,.13,.12,'#7fb4d6',1)}}
function model(c,i,x,z){
  const o=at(x,0,z,(c.r||0)*Math.PI/2),h=bh(c),t=c.t;
  if(t==='park'){o.box(0,0,0,.92,.02,.92,'#63b34a');o.box(0,.02,0,.16,.005,.92,'#d9d2c3');
    [[-.3,-.3],[.3,.28],[-.28,.25],[.28,-.3]].slice(0,1+c.l).forEach(([a,b])=>{o.box(a,0,b,.06,.22,.06,'#7a5330');o.cone(a,.18,b,.2,.3,'#2f9e55');o.cone(a,.34,b,.15,.26,'#3db565')});
    o.box(0,.08,0,.28,.04,.1,'#a9743f');return}
  if(t==='house'){const W=['#f6e8c6','#fbe3dc','#e4f0e2'][i%3],R=['#d9603a','#3f79ad','#4a9062'][i%3];
    o.box(0,0,0,.66,h,.54,W);o.roof(h,.76,.66,.3,R,W);o.box(0,0,.275,.14,.25,.02,'#8a5a34');windows(o,.66,.54,h);o.box(.18,h+.05,-.1,.09,.28,.09,'#b97250');return}
  if(t==='shop'){o.box(0,0,0,.72,h,.6,'#3f8fd2');windows(o,.72,.6,h,.32);for(let k=0;k<6;k++)o.box(-.3+k*.12,.28,.36,.12,.05,.14,k%2?'#fff':'#e8453f');o.box(0,0,.305,.34,.25,.02,'#dff6ff',1);o.box(0,h,0,.78,.06,.66,'#e8453f');return}
  if(t==='factory'){o.box(0,0,0,.76,h,.62,'#9a9ca8');windows(o,.76,.62,h);for(const a of [-.2,.16]){o.box(a,h,-.12,.14,.42,.14,'#a94a3a');o.box(a,h+.42,-.12,.17,.05,.17,'#333')}return}
  if(t==='power'){o.box(0,0,0,.7,h,.6,'#f0c030');o.box(-.17,h,0,.26,.04,.48,'#2b4c7e');o.box(.17,h,0,.26,.04,.48,'#2b4c7e');o.box(0,h,0,.04,.34,.04,'#555');o.box(0,h+.26,0,.3,.03,.04,'#555');windows(o,.7,.6,h);return}
  if(t==='water'){for(const a of [-.18,.18])for(const b of [-.18,.18])o.box(a,0,b,.05,h-.35,.05,'#667');o.box(0,h-.35,0,.5,.35,.5,'#38a6dd');o.cone(0,h,0,.36,.18,'#2a87b8',4);return}
  if(t==='school'){o.box(0,0,0,.78,h,.54,'#d877a8');o.roof(h,.86,.64,.24,'#8e3b35','#d877a8');windows(o,.78,.54,h);o.box(0,0,.275,.16,.26,.02,'#6b4428');o.box(-.3,h,0,.025,.55,.025,'#555');o.box(-.2,h+.4,0,.18,.12,.015,'#0a7d4b');return}
  if(t==='hospital'){o.box(0,0,0,.72,h,.62,'#f4f4f4');windows(o,.72,.62,h);o.box(0,h,0,.1,.04,.36,'#e0333c');o.box(0,h,0,.36,.04,.1,'#e0333c');o.box(0,h-.2,.32,.06,.18,.01,'#e0333c');o.box(0,h-.14,.32,.18,.06,.01,'#e0333c');o.box(0,0,.315,.2,.24,.02,'#6c8ea5');return}
  if(t==='fire'){o.box(0,0,0,.72,h,.6,'#d9382f');for(const a of [-.17,.17])o.box(a,0,.305,.26,.32,.02,'#eee');o.box(.26,h,-.18,.18,.35,.18,'#b52a22');return}
  if(t==='dam'){o.box(0,0,0,.9,h*.6,.4,'#a58a68');o.box(0,h*.6,0,.9,h*.4,.24,'#c2a883');return}
  if(t==='bus'){o.box(0,0,0,.8,.04,.7,'#777');for(const a of [-.34,.34])o.box(a,0,-.22,.04,h,.04,'#444');o.box(0,h,-.12,.8,.06,.36,'#3aa17e');o.box(.06,.08,.14,.5,.22,.22,'#f4a300');o.box(.06,.2,.14,.51,.07,.23,'#dff6ff',1);for(const a of [-.1,.22])o.box(a,.03,.14,.08,.08,.25,'#222');return}
  if(t==='minar'){o.box(0,0,0,.5,.12,.3,'#ddd');for(const a of [-.14,0,.14]){const q=h*(a?.75:1);o.box(a,.12,0,.06,q,.06,'#f4f4f4')}o.box(0,h*.55,-.05,.24,.24,.02,'#e0333c');return}
  if(t==='stadium'){o.box(0,0,0,.6,.03,.5,'#4faf4a');for(const b of [-.34,.34]){o.box(0,0,b,.92,h,.14,'#b9bec9')}for(const a of [-.4,.4]){o.box(a,0,0,.12,h*.7,.56,'#9aa0ad')}for(const a of [-.43,.43])for(const b of [-.4,.4]){o.box(a,0,b,.04,h+.45,.04,'#555');o.box(a,h+.45,b,.14,.08,.08,'#fff',1)}return}
  if(t==='airport'){o.box(-.2,0,0,.4,h,.7,'#d8dee6');windows(o,.4,.7,h);o.box(-.25,h,-.2,.12,.45,.12,'#aab');o.box(-.25,h+.45,-.2,.24,.14,.24,'#7fb4d6',1);o.box(.2,.12,0,.1,.1,.55,'#fff');o.box(.2,.15,.03,.46,.03,.12,'#3f8fd2');o.box(.2,.18,-.24,.03,.16,.1,'#e8453f')}
}
let warn={},sig='',count3=0;
function city(){
  const night=hour()>=18||hour()<6,key=JSON.stringify([s.c,s.sz,season(),!!fest()]);
  if(key===sig)return;sig=key;warn=calc().why;V=[];
  const se=season();
  for(let i=0;i<N*N;i++){const u=i%N,v=i/N|0,c=s.c[i],o=at(u+.5,0,v+.5,0);
    if(river(i))o.box(0,-.3,0,1,.2,1,'#3a9fd0');
    else{const col=!owned(i)?'#5f7d55':se===3?((u+v)%2?'#b9c9a0':'#c5d3ac'):se===2?((u+v)%2?'#b5c255':'#c0cc60'):(u+v)%2?'#86c160':'#95cf6e';o.box(0,-.4,0,1,.4,1,col)}
    if(c&&c.t==='road'){o.box(0,river(i)?-.06:0,0,1,river(i)?.07:.012,1,'#555d66');
      o.box(0,.012,0,.06,.004,.22,'#f5e9a8');
      for(const j of near(i))if(is(j,'road'))o.box((j%N-u)*.3,.012,((j/N|0)-v)*.3,j%N!==u?.3:.06,.004,j%N!==u?.06:.3,'#f5e9a8');
      if(river(i))for(const b of [-.46,.46])o.box(0,0,b,1,.16,.05,'#c2a883')}
    else if(c)model(c,i,u+.5,v+.5);
    else if(!river(i)&&owned(i)&&i*7%11<2){if(i%3){o.box(.3,0,.3,.07,.25,.07,'#7a5330');o.cone(.3,.2,.3,.22,.42,se===2?'#c9a23a':'#3f9a4c')}else for(let k=0;k<5;k++)o.box(Math.cos(k*2)*.25,0,Math.sin(k*2)*.25,.05,.07,.05,['#ff5d8f','#ffd23f','#fff'][k%3])}
  }
  if(fest())for(let k=0;k<24;k++)at(k*.5+.25,1.6,-.1,0).box(0,0,0,.3,.22,.02,['#006a4e','#f42a41','#ffd23f'][k%3]);
  gl.bindBuffer(gl.ARRAY_BUFFER,still);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(V),gl.STATIC_DRAW);count3=V.length/7;
}

/* ---------- ম্যান, গাড়ি, মানুষ ---------- */
const man={x:3.5,z:8.5,y:0,vy:0,a:Math.PI,walk:0,hit:0};
let yaw=Math.PI,pitch=-.45,first=false,jx=0,jy=0,sel=null,keys={},rides=[],folk=[];
const solid=i=>{const c=s.c[i];return c&&c.t!=='road'&&c.t!=='park'?c:null};
function floorAt(x,z){let f=river(Math.floor(z)*N+Math.floor(x))&&!is(Math.floor(z)*N+Math.floor(x),'road')?-.1:0;
  for(let v=Math.floor(z)-1;v<=Math.floor(z)+1;v++)for(let u=Math.floor(x)-1;u<=Math.floor(x)+1;u++){if(u<0||v<0||u>=N||v>=N)continue;const c=solid(v*N+u);if(!c)continue;const r=half(c)+.14;if(Math.abs(x-u-.5)<r&&Math.abs(z-v-.5)<r)f=Math.max(f,c.t==='dam'?bh(c):9)}return f}
function move(dt){
  let mx=jx+((keys.KeyD||keys.ArrowRight)?1:0)-((keys.KeyA||keys.ArrowLeft)?1:0),my=jy+((keys.KeyW||keys.ArrowUp)?1:0)-((keys.KeyS||keys.ArrowDown)?1:0);
  const m=Math.hypot(mx,my);if(m>1){mx/=m;my/=m}
  if(m>.08){const dx=(Math.sin(yaw)*my-Math.cos(yaw)*mx)*2.2*dt,dz=(Math.cos(yaw)*my+Math.sin(yaw)*mx)*2.2*dt;
    for(const [ax,az] of [[dx,0],[0,dz]]){const x=Math.min(N-.1,Math.max(.1,man.x+ax)),z=Math.min(N-.1,Math.max(.1,man.z+az)),f=floorAt(x,z);
      if(f<=man.y+.12||f<=floorAt(man.x,man.z)){man.x=x;man.z=z}}
    man.a=Math.atan2(dx,dz);man.walk+=dt*11}else man.walk=0;
  const f=floorAt(man.x,man.z);man.vy-=9*dt;man.y+=man.vy*dt;const g0=f>5?0:f;if(man.y<=g0){man.y=g0;man.vy=0}
  man.hit=Math.max(0,man.hit-dt);
}
const jump=()=>{if(man.vy===0){man.vy=3.2;beep(330,.05,.12)}};
function drawMan(){
  const o=at(man.x,man.y,man.z,man.a),sw=Math.sin(man.walk)*.09;
  o.box(-.06,0,sw,.08,.22,.09,'#27364a');o.box(.06,0,-sw,.08,.22,.09,'#27364a');
  o.box(0,.21,0,.23,.24,.14,'#e8453f');o.box(-.15,.23,-sw*.7,.06,.2,.07,'#c98d63');
  const k=man.hit?Math.abs(Math.sin(man.hit*14)):0;
  o.box(.15,.23+k*.14,sw*.7+k*.08,.06,.2,.07,'#c98d63');
  if(man.hit){o.box(.15,.3+k*.2,.16,.03,.03,.18,'#8a5a34');o.box(.15,.29+k*.2,.25,.12,.07,.06,'#777')}
  o.box(0,.46,0,.17,.16,.16,'#d9a074');o.box(0,.6,0,.19,.06,.18,'#ffb627');o.box(0,.6,.11,.13,.015,.08,'#ffb627');
  o.box(-.04,.53,.082,.022,.022,.01,'#222');o.box(.04,.53,.082,.022,.022,.01,'#222');
}
function traffic(dt){
  const roads=s.c.map((x,i)=>x&&x.t==='road'?i:-1).filter(i=>i>=0),jam=s.p>count('road')*6;
  const fit=(list,n)=>{while(list.length<n){const a=roads[Math.random()*roads.length|0];list.push({a,b:a,t:1,k:list.length})}list.length=n};
  fit(rides,roads.length?Math.min(8,Math.ceil(s.p/(jam?6:15))):0);fit(folk,roads.length?Math.min(10,2+Math.ceil(s.p/20)):0);
  for(const [list,v,person] of [[rides,jam?.35:1.3,false],[folk,.45,true]])for(const w of list){
    if(speed)w.t+=dt*v*speed;
    if(w.t>=1||!is(w.a,'road')||!is(w.b,'road')){const from=is(w.b,'road')?w.b:roads[0],all=near(from).filter(j=>is(j,'road')),fwd=all.filter(j=>j!==w.a),n=fwd.length?fwd:all;w.a=from;w.b=n.length?n[Math.random()*n.length|0]:from;w.t=0}
    const du=w.b%N-w.a%N,dv=(w.b/N|0)-(w.a/N|0),side=person?.38:.16,a=Math.atan2(du,dv||(du?0:1));
    w.x=w.a%N+du*w.t+.5-Math.cos(a)*side;w.z=(w.a/N|0)+dv*w.t+.5+Math.sin(a)*side;
    const o=at(w.x,0,w.z,a),col=['#e8453f','#ffb627','#f4f4f4','#3457d5','#8e44ad'][w.k%5];
    if(person){const sw=Math.sin(Date.now()/100+w.k)*.04;o.box(-.03,0,sw,.04,.12,.05,'#333');o.box(.03,0,-sw,.04,.12,.05,'#333');o.box(0,.12,0,.12,.16,.08,col);o.box(0,.29,0,.1,.1,.1,'#c98d63')}
    else{o.box(0,.05,0,.2,.11,.34,col);o.box(0,.16,-.02,.18,.09,.18,'#bfe6ff',1);for(const q of [-.11,.11])for(const r of [-.1,.1])o.box(q,.015,r,.04,.08,.08,'#222')}
  }
  const b=at(RIV+.5,-.1,(Date.now()/9000)%1*s.sz,0);b.box(0,0,0,.24,.08,.55,'#8a5a34');b.box(0,.08,0,.03,.5,.03,'#555');b.cone(0,.2,0,.17,.4,'#fff',4);
}

/* ---------- ক্যামেরা ও বাছাই ---------- */
let eye=[0,0,0],F,R,Up,W=1,H=1;const TAN=Math.tan(.57);
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
function camera(){
  F=[Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)];
  R=[-Math.cos(yaw),0,Math.sin(yaw)];Up=[R[1]*F[2]-R[2]*F[1],R[2]*F[0]-R[0]*F[2],R[0]*F[1]-R[1]*F[0]];
  const head=[man.x,man.y+.6,man.z];
  eye=first?head:[head[0]-F[0]*2.9,Math.max(.35,head[1]+.35-F[1]*2.9),head[2]-F[2]*2.9];
  const n=.05,f=60,a=TAN*W/H,A=(f+n)/(f-n),B=-2*f*n/(f-n),E=eye;
  gl.uniformMatrix4fv(uM,false,[R[0]/a,Up[0]/TAN,F[0]*A,F[0], R[1]/a,Up[1]/TAN,F[1]*A,F[1], R[2]/a,Up[2]/TAN,F[2]*A,F[2], -dot(R,E)/a,-dot(Up,E)/TAN,-dot(F,E)*A+B,-dot(F,E)]);
}
function screen(x,y,z){const p=[x-eye[0],y-eye[1],z-eye[2]],d=dot(p,F);if(d<.3)return null;return [(1+dot(p,R)/d/(TAN*W/H))*W/2,(1-dot(p,Up)/d/TAN)*H/2,d]}
function rayTile(px,py){
  const nx=(px/W*2-1)*TAN*W/H,ny=(1-py/H*2)*TAN,dir=[0,1,2].map(k=>F[k]+R[k]*nx+Up[k]*ny);
  let best=Infinity,hit=-1;
  for(let i=0;i<N*N;i++){const c=solid(i);if(!c)continue;
    const u=i%N+.5,v=(i/N|0)+.5,r=half(c),lo=[u-r,0,v-r],hi=[u+r,bh(c)+.15,v+r];let a=0,b=Infinity;
    for(let k=0;k<3;k++){let p=(lo[k]-eye[k])/dir[k],q=(hi[k]-eye[k])/dir[k];if(p>q)[p,q]=[q,p];a=Math.max(a,p);b=Math.min(b,q)}
    if(a<=b&&a<best){best=a;hit=i}}
  if(dir[1]<0){const t=-eye[1]/dir[1];if(t<best){const x=eye[0]+dir[0]*t,z=eye[2]+dir[2]*t;if(x>=0&&z>=0&&x<N&&z<N)hit=Math.floor(z)*N+Math.floor(x)}}
  return hit;
}
function price(i){const c=s.c[i];
  if(tool==='land')return s.sz>=N?0:s.sz===8?2000:4000;
  if(tool==='up')return c&&c.t!=='road'&&c.l<3?T[c.t][2]*c.l:0;
  if(['info','del'].includes(tool)||c)return 0;
  return river(i)&&tool==='road'?100:T[tool][2];
}
function place(){
  const i=sel.i,before=JSON.stringify(s.c[i]),money=s.m;
  man.a=Math.atan2(i%N+.5-man.x,(i/N|0)+.5-man.z);
  act(i);
  if(JSON.stringify(s.c[i])!==before||s.m!==money)man.hit=.6;
  const c=solid(i);
  if(c){const u=i%N+.5,v=(i/N|0)+.5,r=half(c)+.12;
    if(Math.abs(man.x-u)<r&&Math.abs(man.z-v)<r){if(Math.abs(man.x-u)>Math.abs(man.z-v))man.x=Math.min(N-.1,Math.max(.1,u+(man.x<u?-r:r)));else man.z=Math.min(N-.1,Math.max(.1,v+(man.z<v?-r:r)))}}
  sel=null;
}
function tap(px,py){
  for(const w of folk){const q=screen(w.x,.2,w.z);if(q&&Math.hypot(q[0]-px,q[1]-py)<24){talk();return}}
  const i=rayTile(px,py);if(i<0){sel=null;return}
  if(sel&&sel.i===i&&sel.tool===tool)place();else{sel={i,tool};beep(660,.04,.08)}
}
$('rot').onclick=()=>{const c=sel&&s.c[sel.i];if(c){c.r=Math.round((c.r||0)+1)%4;save();beep(600)}};

/* ---------- নিয়ন্ত্রণ ---------- */
let look=null,stick=null;
const view=$('ov');
view.onpointerdown=e=>{if(look)return;look={id:e.pointerId,x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,moved:false};view.setPointerCapture(e.pointerId)};
view.onpointermove=e=>{if(!look||e.pointerId!==look.id)return;
  if(Math.hypot(e.clientX-look.sx,e.clientY-look.sy)>10)look.moved=true;
  if(look.moved){yaw-=(e.clientX-look.x)*.007;pitch=Math.max(-1.25,Math.min(.35,pitch-(e.clientY-look.y)*.005))}
  look.x=e.clientX;look.y=e.clientY};
view.onpointerup=e=>{if(!look||e.pointerId!==look.id)return;if(!look.moved){const b=view.getBoundingClientRect();tap(e.clientX-b.left,e.clientY-b.top)}look=null};
view.onpointercancel=()=>look=null;
const joy=$('joy'),knob=$('knob');
const steer=e=>{const b=joy.getBoundingClientRect(),r=b.width/2;let x=(e.clientX-b.left-r)/(r*.7),y=(e.clientY-b.top-r)/(r*.7);const m=Math.hypot(x,y);if(m>1){x/=m;y/=m}jx=x;jy=-y;knob.style.transform=`translate(${x*r*.55}px,${y*r*.55}px)`};
const release=()=>{stick=null;jx=jy=0;knob.style.transform=''};
joy.onpointerdown=e=>{stick=e.pointerId;joy.setPointerCapture(e.pointerId);steer(e)};
joy.onpointermove=e=>{if(e.pointerId===stick)steer(e)};
joy.onpointerup=joy.onpointercancel=release;
$('jump').onpointerdown=e=>{e.preventDefault();jump()};
addEventListener('keydown',e=>{if(root.hidden||e.target.tagName==='INPUT'||document.querySelector('dialog[open]'))return;keys[e.code]=true;if(e.code==='Space'){e.preventDefault();jump()}});
addEventListener('keyup',e=>keys[e.code]=false);
addEventListener('blur',()=>{keys={};release()});

/* ---------- সাজানো টুলবার ---------- */
const CATS=[['🏘️','নির্মাণ',['road','house','shop','factory','park']],['💡','সেবা',['power','water','school','hospital','fire','dam','bus']],['🏆','বড়',['minar','stadium','airport']],['🛠️','কাজ',['up','info','del','land']]];
let cat=0;
function bar(){
  $('cats').innerHTML='';$('hot').innerHTML='';
  CATS.forEach(([e,n],k)=>{const b=document.createElement('button');b.textContent=e+' '+n;b.setAttribute('aria-pressed',k===cat);b.onclick=()=>{cat=k;bar()};$('cats').append(b)});
  for(const k of CATS[cat][2]){const b=document.createElement('button');b.dataset.g=cat;b.setAttribute('aria-pressed',k===tool);
    b.innerHTML=`<b>${T[k][0]}</b>${T[k][1]}<small>${T[k][2]?'৳'+bn(T[k][2]):'&nbsp;'}</small>`;
    b.onclick=()=>{[...$('tools').children][Object.keys(T).indexOf(k)].click();sel=null;bar()};$('hot').append(b)}
}
[...$('tools').children].forEach((b,i)=>b.dataset.g=CATS.findIndex(c=>c[2].includes(Object.keys(T)[i])));

function show(on){root.hidden=!on;document.body.classList.toggle('in-fps',on);sel=null;keys={};release();if(on){bar();sig=''}else{ui();draw()}}
enter.onclick=()=>show(true);
$('side').onclick=e=>{const a=e.target.closest('button')?.dataset.a;if(!a)return;
  if(a==='map')show(false);else if(a==='view'){first=!first;if(first)pitch=Math.max(pitch,-.3);else pitch=Math.min(pitch,-.45)}else $(a).click()};
/* 3D চলার সময় 2D মানচিত্র আঁকা বন্ধ */
const draw2d=draw;draw=()=>{if(root.hidden)draw2d()};

/* ---------- প্রতি ফ্রেম ---------- */
let last=0,hudAt=0;
function hud(){const r=calc();warn=r.why;
  $('hstats').innerHTML=[`💰 ৳${bn(s.m)}`,`👥 ${bn(s.p)}`,`😊 ${bn(r.happy)}%`,`📈 ৳${bn(r.income)}`].map(x=>`<span>${x}</span>`).join('')+`<span class="wide">${$('clock').textContent}</span>`;
  $('hmission').textContent=$('mission').textContent;$('hmsg').textContent=$('msg').textContent;
  $('hspeed').textContent=['⏸️','▶️','⏩'][speed];$('hsnd').textContent=sound?'🔊':'🔇'}
function frame(now){
  requestAnimationFrame(frame);
  const dt=Math.min(.05,(now-last)/1000);last=now;
  if(root.hidden||document.hidden)return;
  const cv=$('gl'),dpr=Math.min(2,devicePixelRatio||1);W=root.clientWidth;H=root.clientHeight;
  for(const c of [cv,$('ov')])if(c.width!==Math.round(W*dpr)||c.height!==Math.round(H*dpr)){c.width=Math.round(W*dpr);c.height=Math.round(H*dpr)}
  if(!document.querySelector('dialog[open]'))move(dt);
  const h=hour(),night=h>=18||h<6,se=season(),sky=night?[.08,.12,.28]:se===1?[.55,.67,.76]:[.64,.86,.95];
  gl.viewport(0,0,cv.width,cv.height);gl.clearColor(...sky,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.uniform3fv(uS,sky);gl.uniform3fv(uL,night?[.42,.48,.72]:[1,1,1]);gl.uniform1f(uN,night?1:0);
  camera();city();
  const paint=(buf,n)=>{gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.vertexAttribPointer(aP,3,gl.FLOAT,false,28,0);gl.vertexAttribPointer(aC,4,gl.FLOAT,false,28,12);gl.drawArrays(gl.TRIANGLES,0,n)};
  paint(still,count3);
  V=[];traffic(dt);if(!first)drawMan();
  if(sel){const i=sel.i,u=i%N+.5,v=(i/N|0)+.5,o=at(u,0,v,0),y=.03,p=.04*Math.sin(now/150);
    for(const q of [-.48,.48]){o.box(q,y,0,.07,.05+p,1,'#ffdd00',1);o.box(0,y,q,1,.05+p,.07,'#ffdd00',1)}
    const c=s.c[i],top=(c?bh(c):0)+.75+p;o.cone(0,top,0,.14,-.25,'#ffb627',6)}
  gl.bindBuffer(gl.ARRAY_BUFFER,moving);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(V),gl.DYNAMIC_DRAW);paint(moving,V.length/7);
  ov.setTransform(dpr,0,0,dpr,0,0);ov.clearRect(0,0,W,H);ov.textAlign='center';
  s.c.forEach((c,i)=>{if(!c||c.t==='road')return;const q=screen(i%N+.5,bh(c)+.5,(i/N|0)+.5);if(!q||q[2]>9)return;
    ov.font=Math.min(30,60/q[2])+'px sans-serif';ov.fillStyle='#000';
    ov.fillText((warn[i]?'❗':T[c.t][0])+(c.l>1?'⭐'.repeat(c.l-1):''),q[0],q[1])});
  if(se===1){ov.strokeStyle='#d5ecffaa';ov.beginPath();for(let k=0;k<70;k++){const x=(k*137)%W,y=(k*71+now/2)%H;ov.moveTo(x,y);ov.lineTo(x-3,y+12)}ov.stroke()}
  if(fest()){ov.font='800 22px "Baloo Da 2",sans-serif';ov.fillStyle=night?'#fff':'#8a1022';ov.fillText(fest(),W/2,H*.3)}
  $('pick').hidden=!sel;
  if(sel){const c=s.c[sel.i],n=price(sel.i);$('ptext').textContent=`${T[tool][0]} ${T[tool][1]}${n?' ৳'+bn(n):''} · আবার চাপো`;$('rot').hidden=!c||c.t==='road'}
  if(now-hudAt>200){hudAt=now;hud()}
}
requestAnimationFrame(frame);
show(true);
})();
