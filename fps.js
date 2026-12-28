/* FPS / 3D মোড: script.js-এর খেলার অবস্থাই এখানে ত্রিমাত্রিকভাবে দেখানো হয় */
(()=>{
const root=document.createElement('div');root.id='fps';
root.innerHTML=`<canvas id="gl"></canvas><canvas id="ov"></canvas>
<div id="zone"></div>
<div id="hud"><div id="hstats"></div><div id="hmission"></div><div id="hmsg"></div></div>
<div id="side"><button data-a="menu" aria-label="Menu">☰</button><button data-a="view" aria-label="View">👁️</button><button data-a="speed" aria-label="Speed"><i id="hspeed">▶️</i></button><button data-a="snd" aria-label="Sound"><i id="hsnd">🔊</i></button><button data-a="help" aria-label="Rules">❓</button></div>
<div id="joy" aria-label="Joystick"><div id="knob"></div></div>
<button id="jump" aria-label="Jump"><svg viewBox="0 0 48 48" width="44" height="44" fill="#fff"><path d="M24 4 8 21h9v11h14V21h9z"/><rect x="12" y="37" width="24" height="6" rx="3"/></svg></button>
<div id="pick" hidden><span id="ptext"></span><button id="buy">Buy</button><button id="rot">🔄 Rotate</button><button id="off">✖ Close</button></div>
<div id="bar"><div id="cats"></div><div id="hot"></div></div>
<span id="ver">v4</span>`;
document.body.append(root);
const gl=$('gl').getContext('webgl',{antialias:true,preserveDrawingBuffer:false}),ov=$('ov').getContext('2d');
if(!gl){root.remove();say('3D does not work on this phone, so the map is shown.');return}
document.querySelector('#rules ol').innerHTML=['Hold your phone sideways.','Drag on the left to walk, tap the big button on the right to jump.','Drag empty space to look around, pinch to zoom.','Pick an item below, tap a tile to select it, tap again to build.','First ⚡ power and 💧 water, then 🛣️ roads, then 🏠 houses beside the road.','To avoid mistakes, tap the chosen button again or tap ✖ Close.','🛠️ Tools has upgrade, info, demolish and unlimited land.','🚌 Place a bus depot or 🚸 school bus beside a road. If roads link it to a shop or school, the bus runs once you have 10 residents.','☰ The ☰ menu has name, photo, music and new city.'].map(t=>`<li>${t}</li>`).join('');
const menu=document.createElement('dialog');menu.id='menu';
menu.innerHTML='<form method="dialog" style="text-align:right"><button aria-label="Close">✕</button></form>';
menu.append($('name').parentNode,$('pname').parentNode,$('online-list'),$('reset').parentNode);
document.body.append(menu);
/* ---------- WebGL ---------- */
const HI='#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\n';
const program=(vs,fs)=>{const p=gl.createProgram();for(const [t,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){const o=gl.createShader(t);gl.shaderSource(o,src);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw gl.getShaderInfoLog(o);gl.attachShader(p,o)}
  gl.bindAttribLocation(p,0,'p');gl.bindAttribLocation(p,1,'nm');gl.bindAttribLocation(p,2,'c');gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw gl.getProgramInfoLog(p);
  const u={};return {p,u:n=>n in u?u[n]:(u[n]=gl.getUniformLocation(p,n))}};
/* flag: 0 সাধারণ, 1 রাতে জ্বলে, 2 পানি, 3 সবসময় উজ্জ্বল */
const main=program(`attribute vec3 p;attribute vec3 nm;attribute vec4 c;uniform mat4 m,lm;uniform float time;varying vec3 col,n,w;varying vec4 sp;varying float d,flag;
void main(){vec3 q=p;n=nm;if(c.a>1.5&&c.a<2.5){float a=q.x*7.+time*1.7,b=q.z*6.+time*1.3;q.y+=(sin(a)+sin(b))*.012;n=normalize(vec3(-cos(a)*.14,1.,-cos(b)*.12));}
w=q;col=c.rgb;flag=c.a;sp=lm*vec4(q+nm*.025,1.);gl_Position=m*vec4(q,1.);d=gl_Position.w;}`,
HI+`uniform sampler2D map;uniform vec3 sun,sunc,amb,fog,eye,lamp;uniform float night,shade,texel;varying vec3 col,n,w;varying vec4 sp;varying float d,flag;
float depth(vec2 uv){return dot(texture2D(map,uv),vec4(1.,1./255.,1./65025.,1./16581375.));}
void main(){vec3 N=normalize(n);float lit=1.;
 if(shade>.5){vec3 s=sp.xyz*.5+.5;if(s.x>0.&&s.x<1.&&s.y>0.&&s.y<1.){lit=0.;for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)lit+=step(s.z-.0022,depth(s.xy+vec2(float(i),float(j))*texel));lit/=9.;}}
 float k=max(dot(N,sun),0.);vec3 light=amb*(.82+.18*N.y)+sunc*k*lit;
 light+=night*lamp*.55*max(0.,1.-length(w-vec3(eye.x,.6,eye.z))/5.);
 vec3 o=col*light;
 if(flag>1.5&&flag<2.5){vec3 v=normalize(eye-w);o+=sunc*pow(max(dot(reflect(-sun,N),v),0.),40.)*lit*.9+fog*pow(1.-max(v.y,0.),3.)*.35;}
 if(flag>.5&&flag<1.5)o=mix(o,vec3(1.,.86,.45),night);
 if(flag>2.5)o=col;
 gl_FragColor=vec4(mix(o,fog,clamp((d-9.)/17.,0.,.9)),1.);}`);
const caster=program(`attribute vec3 p;uniform mat4 lm;void main(){gl_Position=lm*vec4(p,1.);}`,
HI+`void main(){vec4 e=fract(vec4(1.,255.,65025.,16581375.)*min(gl_FragCoord.z,.9999));e-=e.yzww*vec4(1./255.,1./255.,1./255.,0.);gl_FragColor=e;}`);
const heaven=program(`attribute vec3 p;varying vec2 v;void main(){v=p.xy;gl_Position=vec4(p.xy,0.,1.);}`,
HI+`uniform vec3 f,r,u,top,fog,sun;uniform vec2 tan2;uniform float night,time,rain;varying vec2 v;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float nz(vec2 p){vec2 i=floor(p),k=fract(p);k=k*k*(3.-2.*k);return mix(mix(h(i),h(i+vec2(1,0)),k.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),k.x),k.y);}
void main(){vec3 d=normalize(f+r*v.x*tan2.x+u*v.y*tan2.y);float y=max(d.y,0.);vec3 c=mix(fog,top,pow(y,.55));
 float s=max(dot(d,sun),0.);c+=mix(vec3(1.,.9,.6),vec3(.75,.82,1.),night)*(smoothstep(.9985,.9992,s)+pow(s,60.)*.25)*(1.-rain);
 vec2 q=d.xz/(y+.18)*1.6+vec2(time*.015,0.);float cl=smoothstep(.55-.25*rain,.85,nz(q)*.65+nz(q*2.7)*.35)*smoothstep(0.,.12,y);
 c=mix(c,mix(vec3(1.),vec3(.62,.66,.72),rain)*(1.-night*.75),cl*.85);
 c+=night*step(.996,h(floor(d.xz/(y+.3)*140.)))*y*(1.-cl);
 gl_FragColor=vec4(c,1.);}`);
const still=gl.createBuffer(),moving=gl.createBuffer(),full=gl.createBuffer();
gl.bindBuffer(gl.ARRAY_BUFFER,full);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),gl.STATIC_DRAW);
/* ছায়ার মানচিত্র */
const SM=Math.min(2048,gl.getParameter(gl.MAX_TEXTURE_SIZE)),tex=gl.createTexture(),fb=gl.createFramebuffer(),rb=gl.createRenderbuffer();
gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,SM,SM,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
for(const [k,v] of [[gl.TEXTURE_MIN_FILTER,gl.NEAREST],[gl.TEXTURE_MAG_FILTER,gl.NEAREST],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
gl.bindRenderbuffer(gl.RENDERBUFFER,rb);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,SM,SM);
gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tex,0);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,rb);
let shadows=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE,slow=0;
gl.bindFramebuffer(gl.FRAMEBUFFER,null);
const SUN=[.46,.76,.46].map(x=>x/Math.hypot(.46,.76,.46));
const LM=new Float32Array(16);
function sunView(x,z){const f=SUN.map(q=>-q),l=Math.hypot(f[2],f[0]),r=[-f[2]/l,0,f[0]/l],u=[r[1]*f[2]-r[2]*f[1],r[2]*f[0]-r[0]*f[2],r[0]*f[1]-r[1]*f[0]],C=[Math.round(x),0,Math.round(z)],d=v=>v[0]*C[0]+v[2]*C[2],H=10,Z=14;
  LM.set([r[0]/H,u[0]/H,f[0]/Z,0, r[1]/H,u[1]/H,f[1]/Z,0, r[2]/H,u[2]/H,f[2]/Z,0, -d(r)/H,-d(u)/H,-d(f)/Z,1])}
/* শীর্ষবিন্দু একটাই বাফারে লেখা হয়, প্রতি ফ্রেমে নতুন অ্যারে লাগে না */
let V=new Float32Array(1<<20),vn=0;
const room=k=>{if(vn+k<=V.length)return;let size=V.length*2;while(size<vn+k)size*=2;const big=new Float32Array(size);big.set(V.subarray(0,vn));V=big};
const colours=new Map();
const rgb=h=>{let q=colours.get(h);if(!q){let x=h.slice(1);if(x.length===3)x=[...x].map(y=>y+y).join('');q=[0,2,4].map(i=>parseInt(x.substr(i,2),16)/255);colours.set(h,q)}return q};
function tri(a,b,c,col,glow){
  const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];
  let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const l=Math.sqrt(nx*nx+ny*ny+nz*nz)||1;nx/=l;ny/=l;nz/=l;
  const q=rgb(col),f=+glow||0;room(30);
  for(let k=0;k<3;k++){const p=k===0?a:k===1?b:c;V[vn++]=p[0];V[vn++]=p[1];V[vn++]=p[2];V[vn++]=nx;V[vn++]=ny;V[vn++]=nz;V[vn++]=q[0];V[vn++]=q[1];V[vn++]=q[2];V[vn++]=f}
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
  const cone=(x,y,z,r,h,col,n=8)=>{for(let i=0;i<n;i++){const q=i/n*6.283,w=(i+1)/n*6.283;const a=P(x+Math.cos(q)*r,y,z+Math.sin(q)*r),b=P(x+Math.cos(w)*r,y,z+Math.sin(w)*r),t=P(x,y+h,z);h>0?tri(b,a,t,col):tri(a,b,t,col,3)}};
  /* গোলাকার ঝোপ/পাতা */
  const ball=(x,y,z,r,col,n=7)=>{const pt=(i,j)=>{const a=i/n*6.283,b=j/4*3.1416;return P(x+Math.cos(a)*Math.sin(b)*r,y-Math.cos(b)*r,z+Math.sin(a)*Math.sin(b)*r)};
    for(let j=0;j<4;j++)for(let i=0;i<n;i++){if(j)tri(pt(i,j),pt(i+1,j+1),pt(i+1,j),col);if(j<3)tri(pt(i,j),pt(i,j+1),pt(i+1,j+1),col)}};
  return {box,roof,cone,ball,P}}

/* ---------- শহর ---------- */
const bh=c=>{const l=c.l-1;return ({rail:0,station:.7,police:.75,bank:.9,bazaar:[.7,.8,1.2][l],road:0,park:0,house:[.72,2.3,2.45][l],shop:.5+l*.25,factory:.55+l*.22,power:.45+l*.2,water:1+l*.2,school:.55+l*.25,hospital:.7+l*.28,fire:.55+l*.12,dam:.28+l*.06,bus:.45+l*.1,sbus:.45+l*.1,mosque:.95+l*.2,minar:1.7+l*.3,stadium:.5+l*.1,airport:.4+l*.1})[c.t]};
const half=c=>c.t==='minar'?.2:c.t==='water'?.24:.36;
function windows(o,w,d,h,from=.12){o.box(0,0,0,w+.03,.06,d+.03,'#8f887b');o.box(0,h-.035,0,w+.035,.035,d+.035,'#eee9dc');
  for(let y=from;y<h-.17;y+=.24)for(const k of [-w/4,w/4]){for(const q of [1,-1]){o.box(k,y-.012,q*(d/2+.004),.145,.155,.008,'#f4f1e8');o.box(k,y,q*(d/2+.011),.115,.13,.008,'#5f93b8',1);o.box(k,y,q*(d/2+.017),.012,.13,.006,'#f4f1e8');
    o.box(q*(w/2+.004),y-.012,k*d/w,.008,.155,.145,'#f4f1e8');o.box(q*(w/2+.011),y,k*d/w,.008,.13,.115,'#5f93b8',1)}}}
function model(c,i,x,z){
  const o=at(x,0,z,(c.r||0)*Math.PI/2),h=bh(c),t=c.t;
  if(sprite3d(o,c))return;
  if(t==='park'){o.box(0,0,0,.92,.02,.92,'#63b34a');o.box(0,.02,0,.16,.005,.92,'#d9d2c3');
    [[-.3,-.3],[.3,.28],[-.28,.25],[.28,-.3]].slice(0,1+c.l).forEach(([a,b])=>{o.box(a,0,b,.06,.26,.06,'#7a5330');o.ball(a,.38,b,.17,'#2f9e55');o.ball(a+.07,.5,b,.11,'#4cbf68')});
    o.box(0,.08,0,.28,.04,.1,'#a9743f');return}
  if(t==='house'){const W=['#f6e8c6','#fbe3dc','#e4f0e2'][i%3],R=['#d9603a','#3f79ad','#4a9062'][i%3];
    o.box(0,0,0,.66,h,.54,W);o.roof(h,.76,.66,.3,R,W);o.box(0,0,.275,.14,.25,.02,'#8a5a34');windows(o,.66,.54,h);o.box(.18,h+.05,-.1,.09,.28,.09,'#b97250');o.box(.18,h+.33,-.1,.12,.03,.12,'#5a3825');o.box(0,.25,.31,.22,.03,.1,R);o.box(0,0,.33,.2,.03,.14,'#cfc8ba');o.box(.05,.11,.29,.02,.02,.012,'#ffd23f');for(const a of [-.27,.27]){o.ball(a,.07,.34,.075,'#3f9a4c');o.box(a,.12,.39,.03,.03,.03,a<0?'#ff5d8f':'#ffd23f')}return}
  if(t==='shop'){o.box(0,0,0,.72,h,.6,'#3f8fd2');windows(o,.72,.6,h,.32);for(let k=0;k<6;k++)o.box(-.3+k*.12,.28,.36,.12,.05,.14,k%2?'#fff':'#e8453f');o.box(0,0,.305,.34,.25,.02,'#dff6ff',1);o.box(0,h,0,.78,.06,.66,'#e8453f');return}
  if(t==='factory'){o.box(0,0,0,.76,h,.62,'#9a9ca8');windows(o,.76,.62,h);for(const a of [-.2,.16]){o.box(a,h,-.12,.14,.42,.14,'#a94a3a');o.box(a,h+.42,-.12,.17,.05,.17,'#333')}return}
  if(t==='power'){o.box(0,0,0,.7,h,.6,'#f0c030');o.box(-.17,h,0,.26,.04,.48,'#2b4c7e');o.box(.17,h,0,.26,.04,.48,'#2b4c7e');o.box(0,h,0,.04,.34,.04,'#555');o.box(0,h+.26,0,.3,.03,.04,'#555');windows(o,.7,.6,h);return}
  if(t==='water'){for(const a of [-.18,.18])for(const b of [-.18,.18])o.box(a,0,b,.05,h-.35,.05,'#667');o.box(0,h-.35,0,.5,.35,.5,'#38a6dd');o.cone(0,h,0,.36,.18,'#2a87b8',4);return}
  if(t==='school'){o.box(0,0,0,.78,h,.54,'#d877a8');o.roof(h,.86,.64,.24,'#8e3b35','#d877a8');windows(o,.78,.54,h);o.box(0,0,.275,.16,.26,.02,'#6b4428');o.box(-.3,h,0,.025,.55,.025,'#555');o.box(-.2,h+.4,0,.18,.12,.015,'#0a7d4b');return}
  if(t==='hospital'){o.box(0,0,0,.72,h,.62,'#f4f4f4');windows(o,.72,.62,h);o.box(0,h,0,.1,.04,.36,'#e0333c');o.box(0,h,0,.36,.04,.1,'#e0333c');o.box(0,h-.2,.32,.06,.18,.01,'#e0333c');o.box(0,h-.14,.32,.18,.06,.01,'#e0333c');o.box(0,0,.315,.2,.24,.02,'#6c8ea5');return}
  if(t==='fire'){o.box(0,0,0,.72,h,.6,'#d9382f');for(const a of [-.17,.17])o.box(a,0,.305,.26,.32,.02,'#eee');o.box(.26,h,-.18,.18,.35,.18,'#b52a22');return}
  if(t==='dam'){o.box(0,0,0,.9,h*.6,.4,'#a58a68');o.box(0,h*.6,0,.9,h*.4,.24,'#c2a883');return}
  if(t==='bus'||t==='sbus'){const k=t==='sbus'?'#f4b400':'#3aa17e';o.box(0,0,0,.84,.035,.76,'#a7a39a');for(const a of [-.34,.34])for(const b of [-.26,0])o.box(a,0,b,.035,h,.035,'#444');o.box(0,h,-.12,.84,.06,.42,k);o.box(0,h+.06,-.12,.4,.14,.05,k);o.box(0,h+.09,-.09,.3,.07,.01,'#fff',1);o.box(0,.1,-.22,.6,.04,.12,'#8a5a34');for(const a of [-.25,.25])o.box(a,.035,-.22,.04,.07,.1,'#555');o.box(.36,0,.3,.025,.5,.025,'#555');o.box(.36,.42,.3,.15,.15,.025,k);return}
  if(t==='mosque'){const w=h*.55;o.box(0,0,0,.66,w,.56,'#f6f1e3');o.box(0,w,0,.7,.04,.6,'#d9cfb4');o.box(0,w+.04,0,.34,.08,.34,'#f6f1e3');o.ball(0,w+.14,0,.2,'#2f9e78',10);o.cone(0,w+.31,0,.035,.16,'#ffcc33');
    for(const a of [-.2,0,.2]){o.box(a,0,.285,.13,a?.2:.27,.012,a?'#5f93b8':'#2f6f58',a?1:0);o.cone(a,a?.2:.27,.29,.07,.08,'#2f9e78',4)}
    for(const a of [-.33,.33])for(const b of [-.28,.28]){o.box(a,0,b,.075,h,.075,'#efe8d4');o.box(a,h*.72,b,.11,.03,.11,'#2f9e78');o.ball(a,h+.04,b,.06,'#2f9e78');o.cone(a,h+.08,b,.015,.11,'#ffcc33')}return}
  if(t==='minar'){o.box(0,0,0,.5,.12,.3,'#ddd');for(const a of [-.14,0,.14]){const q=h*(a?.75:1);o.box(a,.12,0,.06,q,.06,'#f4f4f4')}o.box(0,h*.55,-.05,.24,.24,.02,'#e0333c');return}
  if(t==='stadium'){const ring=(n,rx,rz,f)=>{for(let k=0;k<n;k++){const a=k*Math.PI*2/n;f(Math.cos(a)*rx,Math.sin(a)*rz,k)}};
    o.box(0,0,0,.96,.03,.96,'#b9bec9');o.box(0,.03,0,.56,.012,.38,'#3f9a3f');
    for(const x of [-.25,0,.25])o.box(x,.043,0,.012,.003,.34,'#fff');for(const z of [-.17,.17])o.box(0,.043,z,.51,.003,.012,'#fff');
    ring(28,.36,.28,(x,z)=>o.box(x,.03,z,.08,.04,.08,'#59616e'));
    ring(28,.42,.35,(x,z)=>{o.box(x,.03,z,.09,.08,.09,'#8d95a3');o.box(x,.11,z,.11,.02,.11,'#eef1f4')});
    ring(20,.47,.40,(x,z)=>o.box(x,.03,z,.025,.09,.025,'#f4f6f8'));
    for(const a of [-.43,.43])for(const b of [-.43,.43]){o.box(a,.03,b,.025,.48,.025,'#555');o.box(a,.51,b,.11,.06,.06,'#fff',1)}return}
  if(t==='airport'){o.box(0,0,0,.98,.025,.98,'#5aa348');o.box(0,.025,.2,.98,.008,.34,'#3d424c');
    for(let k=0;k<6;k++)o.box(-.3+k*.12,.034,.2,.06,.002,.015,'#fff');for(const x of [-.43,.43])for(let k=0;k<5;k++)o.box(x,.034,.08+k*.06,.07,.002,.025,'#fff');
    o.box(0,.025,-.08,.82,.006,.2,'#6b7280');o.box(0,.033,-.04,.8,.002,.01,'#ffd23f');
    o.box(.02,.08,.2,.4,.07,.075,'#fff');o.box(.24,.09,.2,.06,.05,.055,'#dfe6ee');o.box(0,.09,.2,.1,.018,.4,'#e8edf3');
    o.box(-.17,.14,.2,.07,.13,.018,'#2f7fd6');o.box(-.17,.11,.2,.05,.015,.16,'#e8edf3');for(const z of [.11,.29])o.box(.03,.055,z,.09,.04,.04,'#2f7fd6');
    for(const x of [-.08,.12])o.box(x,.034,.2,.025,.046,.025,'#222');
    o.box(-.14,.025,-.3,.48,.2,.22,'#d8dee6');o.box(-.14,.225,-.3,.5,.03,.24,'#2f5f96');o.box(-.14,.09,-.185,.44,.05,.01,'#8fd0ee',1);
    o.box(-.2,.255,-.33,.26,.14,.16,'#c3ccd8');o.box(-.2,.31,-.245,.22,.04,.01,'#8fd0ee',1);
    o.box(.27,.025,-.31,.09,.48,.09,'#c3ccd8');o.box(.27,.5,-.31,.2,.09,.2,'#8fd0ee',1);o.box(.27,.59,-.31,.22,.03,.22,'#2f5f96');o.box(.27,.62,-.31,.015,.12,.015,'#e8453f');
    for(const x of [-.42,-.3,-.18,.42]){o.box(x,.025,.44,.02,.05,.02,'#6b4a2b');o.ball(x,.1,.44,.04,'#2f8f46')}return}
}
let warn={},sig='',count3=0,shadowTurn=0;
const tiles3d=new Map();
const rnd=(a,b)=>{const x=Math.sin(a*91.7+b*47.3)*43758.5;return x-Math.floor(x)};
function tree(o,x,z,k,se){o.box(x,0,z,.07,.26,.07,'#7a5330');const c=se===2?['#c9a23a','#d9b64a']:['#3a8f45','#4fab55'];
  if(k%2){o.ball(x,.42,z,.2,c[0]);o.ball(x+.08,.55,z+.03,.13,c[1])}else{o.cone(x,.18,z,.22,.34,c[0]);o.cone(x,.36,z,.17,.3,c[1])}}
const VIEW=22;
const area=(x=man.x,z=man.z,r=VIEW)=>[Math.max(0,Math.floor(x-r)),Math.max(0,Math.floor(z-r)),Math.min(N-1,Math.floor(x+r)),Math.min(N-1,Math.floor(z+r))];
function inArea(box,fn){for(let v=box[1];v<=box[3];v++)for(let u=box[0];u<=box[2];u++)fn(v*N+u,u,v)}
/* মানচিত্রের বাইরের মাঠ, নদী ও গাছ */
function outside(se,cx,cz){const o=at(0,0,0,0),g=se===3?'#a9b98c':se===2?'#a8b558':'#6fae50',x0=cx-VIEW-6,x1=cx+VIEW+6,z0=cz-VIEW-6,z1=cz+VIEW+6;
  const land=(a,b,c,d)=>{if(b<=a||d<=c)return;const put=(p,q)=>{if(q>p)o.box((p+q)/2,-.62,(c+d)/2,q-p,.2,d-c,g)};put(a,Math.min(b,RIV));put(Math.max(a,RIV+1),b);if(a<RIV+1&&b>RIV)o.box(RIV+.5,-.45,(c+d)/2,1,.06,d-c,'#3a9fd0',2)};
  land(x0,x1,z0,0);land(x0,x1,N,z1);land(x0,0,Math.max(z0,0),Math.min(z1,N));land(N,x1,Math.max(z0,0),Math.min(z1,N));
  for(let x=Math.floor(x0);x<x1;x+=3)for(let z=Math.floor(z0);z<z1;z+=3){const px=x+rnd(x,z)*2,pz=z+rnd(z,x)*2;if((px>-.6&&px<N+.6&&pz>-.6&&pz<N+.6)||Math.abs(px-RIV-.5)<1||rnd(x+1,z+2)>.55)continue;tree(at(0,-.42,0,0),px,pz,Math.abs(x+z),se)}}
/* দূরের পাহাড় ম্যানের সাথে সাথে থাকে */
function hills(){for(let k=0;k<30;k++){const a=k/30*6.283,r=33+rnd(k,1)*4;at(0,0,0,0).cone(man.x+Math.cos(a)*r,-1,man.z+Math.sin(a)*r,4+rnd(k,2)*4,3+rnd(k,3)*4,k%2?'#5f8f6a':'#6c9c74',7)}}
function city(){
  const cx=Math.floor(man.x/4)*4+2,cz=Math.floor(man.z/4)*4+2,box=area(cx,cz),seen=[];
  inArea(box,i=>seen.push(s.c[i]));
  const key=JSON.stringify([seen,cx,cz,N,s.sz,season(),!!fest()]);
  if(key===sig)return;sig=key;warn=calc().why;vn=0;
  const se=season();outside(se,cx,cz);
  inArea(box,(i,u,v)=>{const c=s.c[i],o=at(u+.5,0,v+.5,0),close=Math.abs(u-cx)<10&&Math.abs(v-cz)<10;
    /* যে ঘর বদলায়নি, তার আগের আকারই আবার ব্যবহার হয় */
    const id=JSON.stringify([c,se,close,owned(i),N,[i-N,i+N,u?i-1:-1,u<N-1?i+1:-1].map(j=>s.c[j]&&s.c[j].t)]),old=tiles3d.get(i),start=vn;
    if(old&&old.id===id&&!(c&&c.t==='station')){room(old.data.length);V.set(old.data,vn);vn+=old.data.length;return}
    if(river(i)){o.box(0,-.5,0,1,.1,1,'#2b6f8f');o.box(0,-.16,0,1,.08,1,'#3a9fd0',2);for(const q of [-.53,.53]){o.box(q,-.4,0,.06,.42,1,'#9a8a6a')}}
    else{const k=(u+v)%2,col=!owned(i)?(k?'#5f7d55':'#668559'):se===3?(k?'#b9c9a0':'#c1d0a8'):se===2?(k?'#b5c255':'#bcc85c'):k?'#86c160':'#8cc766';o.box(0,-.4,0,1,.4,1,col);
      if(close&&(!c||c.t!=='road'))for(let j=0;j<3;j++){const x=rnd(i,j)*.9-.45,z=rnd(j,i+3)*.9-.45;o.cone(x,0,z,.025,.07,owned(i)?'#6aa844':'#527049',4)}}
    if(c&&c.t==='road'){const br=river(i),y=br?.001:.012;o.box(0,br?-.07:0,0,1,br?.07:.012,1,'#4a515a');
      const link=j=>is(j,'road'),ew=(u>0&&link(i-1))||(u<N-1&&link(i+1)),ns=(v>0&&link(i-N))||(v<N-1&&link(i+N));
      for(const [du,dv,ok] of [[-1,0,u>0],[1,0,u<N-1],[0,-1,v>0],[0,1,v<N-1]]){const j=i+du+dv*N;
        if(ok&&link(j)){for(const t of [.1,.34])o.box(du*t,y,dv*t,du?.14:.045,.004,du?.045:.14,'#f5e9a8')}
        else if(!br){o.box(du*.43,0,dv*.43,du?.14:1,.035,du?1:.14,'#ffb300')}}
      if(br){const along=ns&&!ew;for(const q of [-.47,.47]){o.box(along?q:0,0,along?0:q,along?.05:1,.18,along?1:.05,'#c2a883');o.box(along?q:0,.18,along?0:q,along?.08:1,.035,along?1:.08,'#8a5a34')}}
      else if(i%5===0){o.box(.42,0,.42,.03,.62,.03,'#3b4149');o.box(.34,.62,.42,.18,.03,.03,'#3b4149');o.box(.27,.57,.42,.08,.05,.07,'#ffefb0',1)}}
    else if(c&&c.t==='rail')rails3d(at(u+.5,0,v+.5,0),i);
    else if(c)model(c,i,u+.5,v+.5);
    else if(!river(i)&&owned(i)&&i*7%11<2){if(i%3)tree(o,.3,.3,i,se);else for(let k=0;k<5;k++){const x=Math.cos(k*2)*.25,z=Math.sin(k*2)*.25;o.box(x,0,z,.012,.08,.012,'#3f8a3a');o.ball(x,.1,z,.035,['#ff5d8f','#ffd23f','#fff'][k%3],5)}}
    tiles3d.set(i,{id,data:V.slice(start,vn)});
  });
  {const o=at(0,0,0,0),m=s.sz;for(let k=0;k<=m;k++){o.box(k,0,m,.05,.18,.05,'#fff');o.box(m,0,k,.05,.18,.05,'#fff')}o.box(m/2,.13,m,m,.025,.025,'#e8453f');o.box(m,.13,m/2,.025,.025,m,'#e8453f')}
  if(fest())for(let k=0;k<24;k++)at(k*.5+.25,1.6,-.1,0).box(0,0,0,.3,.22,.02,['#006a4e','#f42a41','#ffd23f'][k%3]);
  gl.bindBuffer(gl.ARRAY_BUFFER,still);gl.bufferData(gl.ARRAY_BUFFER,V.subarray(0,vn),gl.STATIC_DRAW);count3=vn/10;
}

/* ---------- ম্যান, গাড়ি, মানুষ ---------- */
const man={x:3.5,z:8.5,y:0,vy:0,a:Math.PI,walk:0,hit:0};
let yaw=Math.PI,pitch=-.45,first=false,jx=0,jy=0,sel=null,keys={},rides=[],folk=[];
const solid=i=>{const c=s.c[i];return c&&c.t!=='road'&&c.t!=='rail'&&c.t!=='park'?c:null};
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
  const o=at(man.x,man.y,man.z,man.a),air=man.vy!==0,sw=air?.05:Math.sin(man.walk)*.11;
  for(const [x,z] of [[-.075,sw],[.075,-sw]]){o.box(x,0,z,.13,.25,.14,'#2f3e66');o.box(x,0,z+.02,.14,.07,.18,'#f4f4f4')}
  o.box(0,.25,0,.3,.29,.17,look.shirt);o.box(0,.36,.087,.12,.09,.01,'#fff3e6');
  const k=man.hit?Math.abs(Math.sin(man.hit*14)):0;
  for(const [x,z,up] of [[-.215,-sw,0],[.215,sw+k*.1,k*.14]]){const y=(air?.4:.25)+up;o.box(x,y+.17,z,.12,.12,.14,look.shirt);o.box(x,y,z,.11,.17,.12,'#f2c79b')}
  if(man.hit){o.box(.215,.34+k*.2,.18,.035,.035,.2,'#8a5a34');o.box(.215,.33+k*.2,.29,.14,.08,.07,'#778')}
  o.box(0,.555,0,.25,.23,.23,'#f2c79b');o.box(0,.75,-.015,.27,.07,.27,'#5a3825');o.box(0,.62,-.125,.27,.14,.03,'#5a3825');
  o.box(-.055,.66,.117,.035,.05,.01,'#1c1c1c');o.box(.055,.66,.117,.035,.05,.01,'#1c1c1c');o.box(0,.6,.117,.09,.018,.01,'#7a3b2e');
  hat3d(o,look);
}
function traffic(dt){
  const roads=[];inArea(area(man.x,man.z,12),i=>{if(is(i,'road'))roads.push(i)});const jam=s.p>count('road')*6;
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
  const b=at(RIV+.5,-.08,(Date.now()/9000)%1*s.sz,0);b.box(0,0,0,.24,.08,.55,'#8a5a34');b.box(0,.08,0,.03,.5,.03,'#555');b.cone(0,.2,0,.17,.4,'#fff',4);
}

/* ---------- বাস ও স্কুল বাস: মানুষ জমে → বাস ছাড়ে → গন্তব্যে নামায় → ফিরে আসে ---------- */
const depots=new Map();let depotN=N,signs=[];
const mid=i=>[i%N+.5,(i/N|0)+.5];
function route(from,kinds){
  const start=near(from).filter(j=>is(j,'road'));if(!start.length)return {why:'Put a road beside it'};
  if(!kinds.some(k=>count(k)))return {why:kinds[0]==='school'?'Build a school':'Build a shop or factory'};
  const back=new Map(start.map(j=>[j,-1])),queue=[...start];
  for(let h=0;h<queue.length;h++){const j=queue[h],goal=near(j).find(k=>s.c[k]&&kinds.includes(s.c[k].t));
    if(goal!==undefined){const path=[];for(let q=j;q>=0;q=back.get(q))path.unshift(q);return {path,goal}}
    for(const k of near(j))if(is(k,'road')&&!back.has(k)){back.set(k,j);queue.push(k)}}
  return {why:'Connect the road'};
}
function person(x,z,k,uniform,scale=1){const o=at(x,0,z,0),col=uniform?'#f4f4f4':['#e8453f','#2457c5','#f4a300','#8e44ad','#118a5a'][k%5],sw=Math.sin(Date.now()/90+k)*.035;
  o.box(-.03,0,sw,.045*scale,.12*scale,.055,uniform?'#1d3a6e':'#333');o.box(.03,0,-sw,.045*scale,.12*scale,.055,uniform?'#1d3a6e':'#333');
  o.box(0,.12*scale,0,.12*scale,.16*scale,.085,col);o.box(0,.285*scale,0,.1*scale,.1*scale,.1*scale,'#c98d63');if(uniform)o.box(0,.14*scale,-.07,.09,.11,.05,'#e8453f')}
function busBody(x,z,a,school,riders){const o=at(x,0,z,a),k=school?'#f4b400':'#2e9e78';
  o.box(0,.06,0,.27,.12,.66,k);o.box(0,.18,0,.255,.11,.64,'#cfeaff',1);for(const q of [-.31,-.105,.105,.31])o.box(0,.18,q,.27,.11,.035,k);o.box(0,.29,0,.28,.05,.68,k);o.box(0,.1,0,.28,.025,.67,school?'#222':'#fff');
  for(let n=0;n<Math.min(riders,6);n++){const q=-.2+Math.floor(n/2)*.2,p=n%2?.13:-.13;o.box(p,.2,q,.012,.065,.065,'#c98d63')}
  for(const p of [-.135,.135])for(const q of [-.21,.21])o.box(p,.015,q,.05,.105,.105,'#1b1b1b');for(const p of [-.08,.08])o.box(p,.09,.335,.05,.04,.01,'#fff6b0',1)}
/* রাস্তার বাঁ পাশ ধরে পথের t দূরত্বে অবস্থান */
function along(path,t,dir){const n=path.length-1,k=Math.max(0,Math.min(n-1,Math.floor(t))),f=Math.max(0,Math.min(1,t-k)),p=mid(path[k]),q=mid(path[n?k+1:k]);
  const a=n?Math.atan2((q[0]-p[0])*dir,(q[1]-p[1])*dir):0;return {x:p[0]+(q[0]-p[0])*f-Math.cos(a)*.17,z:p[1]+(q[1]-p[1])*f+Math.sin(a)*.17,a}}
function buses(dt){
  if(depotN!==N){depots.clear();depotN=N;rides.length=folk.length=0}
  signs=[];const live=new Set();
  s.c.forEach((c,i)=>{if(!c||(c.t!=='bus'&&c.t!=='sbus'))return;live.add(i);
    const school=c.t==='sbus',cap=4+c.l*2,kinds=school?['school']:['shop','factory','mosque','hospital'];
    let d=depots.get(i);if(!d)depots.set(i,d={state:'wait',line:[],t:0,clock:0,out:[],check:0,info:null});
    const step=dt*speed,here=mid(i);
    d.check-=dt;if(!d.info||d.check<=0){d.check=1;d.info=route(i,kinds)}
    if(d.path&&!d.path.every(j=>is(j,'road'))){d.state='wait';d.path=null;d.line=[];d.out=[]}
    const road=near(i).find(j=>is(j,'road')),r=road===undefined?i:road,front=mid(r),dir=[front[0]-here[0],front[1]-here[1]];
    const spot=n=>[here[0]+dir[0]*.34+(dir[1]?(n%5-2)*.15:-dir[0]*Math.floor(n/5)*.14),here[1]+dir[1]*.34+(dir[0]?(n%5-2)*.15:-dir[1]*Math.floor(n/5)*.14)];
    const park={x:front[0]-dir[0]*.17,z:front[1]-dir[1]*.17,a:Math.atan2(dir[1],-dir[0])};
    let bus=road===undefined?null:park,why=d.info.why;
    if(d.state==='wait'){
      if(s.p<10)why='Needs 10 residents';
      else if(!why){d.clock+=step;if(d.line.length<cap&&d.clock>.8){d.clock=0;d.line.push({w:0})}}
      for(const m of d.line)m.w=Math.min(1,m.w+step*.55);
      if(!why&&d.line.length===cap&&d.line.every(m=>m.w===1)){d.state='board';d.t=0}
    }else if(d.state==='board'){d.t+=step;if(d.t>=1.6){const go=route(i,kinds);if(go.path){d.path=go.path;d.goal=go.goal;d.riders=d.line.length;d.line=[];d.t=0;d.state='go';say(school?'🚸 The school bus has left!':'🚌 The bus has left!')}else{d.state='wait';d.info=go}}}
    else if(d.state==='go'){d.t+=step*1.5;bus=along(d.path,d.t,1);if(d.t>=d.path.length-1){d.t=d.path.length-1;d.state='drop';d.clock=0;say(school?'🏫 Students are getting off at school.':'🚏 Passengers are getting off.')}}
    else if(d.state==='drop'){bus=along(d.path,d.t,1);d.clock+=step;if(d.riders&&d.clock>.45){d.clock=0;d.riders--;d.out.push({w:0,x:bus.x,z:bus.z,k:d.riders})}if(!d.riders&&!d.out.length&&d.clock>.8){d.state='back';d.clock=0}}
    else{d.t-=step*1.5;bus=along(d.path,d.t,-1);if(d.t<=0){d.state='wait';d.path=null;d.clock=0}}
    /* আঁকা */
    d.line.forEach((m,n)=>{const q=spot(n),from=[q[0]-dir[0]*1.1+(n%3-1)*.5,q[1]-dir[1]*1.1+(n%3-1)*.5];
      if(d.state==='board'){const w=Math.max(0,Math.min(1,d.t*1.3-n*.07));if(w<1&&bus)person(q[0]+(bus.x-q[0])*w,q[1]+(bus.z-q[1])*w,n,school)}
      else person(from[0]+(q[0]-from[0])*m.w,from[1]+(q[1]-from[1])*m.w,n,school)});
    if(d.out.length){const g=mid(d.goal);for(const m of d.out){m.w+=step*.6;person(m.x+(g[0]-m.x)*m.w*.72,m.z+(g[1]-m.z)*m.w*.72,m.k,school)}d.out=d.out.filter(m=>m.w<1)}
    if(bus){busBody(bus.x,bus.z,bus.a,school,d.state==='wait'?0:d.state==='board'?Math.floor(d.t*4):d.riders||0);d.pos=bus}
    signs.push({x:here[0],y:bh(c)+.55,z:here[1],text:d.state==='wait'?(why?'⚠️ '+why:`🧍 ${bn(d.line.length)}/${bn(cap)}`):d.state==='drop'?'🚏 Getting off':d.state==='back'?'↩️ Returning':'🚌 Running'});
  });
  for(const i of depots.keys())if(!live.has(i))depots.delete(i);
}

/* ---------- ক্যামেরা ও বাছাই ---------- */
let eye=[0,0,0],F,R,Up,W=1,H=1;const TAN=Math.tan(.57);
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
function camera(){
  F=[Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)];
  R=[-Math.cos(yaw),0,Math.sin(yaw)];Up=[R[1]*F[2]-R[2]*F[1],R[2]*F[0]-R[0]*F[2],R[0]*F[1]-R[1]*F[0]];
  const head=[man.x,man.y+.62,man.z];
  if(first)eye=head;else{const back=F.map(x=>-x);let d=Math.min(dist,blocked(head,back)-.12);d=Math.max(.45,d);
    eye=[head[0]+back[0]*d,Math.max(.3,head[1]+.25*d/dist+back[1]*d),head[2]+back[2]*d]}
}
function matrix(){
  const n=.05,f=80,a=TAN*W/H,A=(f+n)/(f-n),B=-2*f*n/(f-n),E=eye;
  return [R[0]/a,Up[0]/TAN,F[0]*A,F[0], R[1]/a,Up[1]/TAN,F[1]*A,F[1], R[2]/a,Up[2]/TAN,F[2]*A,F[2], -dot(R,E)/a,-dot(Up,E)/TAN,-dot(F,E)*A+B,-dot(F,E)];
}
/* একটি রশ্মি প্রথম কোন ভবনে লাগে */
function cast(from,dir){let best=Infinity,hit=-1;
  const [u0,v0,u1,v1]=area(from[0],from[2],VIEW);
  for(let b0=v0;b0<=v1;b0++)for(let a0=u0;a0<=u1;a0++){const i=b0*N+a0,c=solid(i);if(!c)continue;
    const u=i%N+.5,v=(i/N|0)+.5,r=half(c),lo=[u-r,0,v-r],hi=[u+r,bh(c)+.15,v+r];let a=0,b=Infinity;
    for(let k=0;k<3;k++){let p=(lo[k]-from[k])/dir[k],q=(hi[k]-from[k])/dir[k];if(p>q)[p,q]=[q,p];a=Math.max(a,p);b=Math.min(b,q)}
    if(a<=b&&a<best){best=a;hit=i}}
  return [best,hit]}
const blocked=(from,dir)=>cast(from,dir)[0];
function screen(x,y,z){const p=[x-eye[0],y-eye[1],z-eye[2]],d=dot(p,F);if(d<.3)return null;return [(1+dot(p,R)/d/(TAN*W/H))*W/2,(1-dot(p,Up)/d/TAN)*H/2,d]}
function rayTile(px,py){
  const nx=(px/W*2-1)*TAN*W/H,ny=(1-py/H*2)*TAN,dir=[0,1,2].map(k=>F[k]+R[k]*nx+Up[k]*ny);
  let [best,hit]=cast(eye,dir);
  if(dir[1]<0){const t=-eye[1]/dir[1];if(t<best){const x=eye[0]+dir[0]*t,z=eye[2]+dir[2]*t;if(x>=0&&z>=0&&x<N&&z<N)hit=Math.floor(z)*N+Math.floor(x)}}
  return hit;
}
function price(i){const c=s.c[i];
  if(tool==='land')return landPrice();
  if(tool==='up')return c&&c.t!=='road'&&c.l<3?fee(T[c.t][2]*c.l):0;
  if(['info','del'].includes(tool)||c)return 0;
  return fee(river(i)&&tool==='road'?300:T[tool][2]);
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
  if(!tool||tool==='land'){sel=null;return}
  const i=rayTile(px,py);if(i<0){sel=null;return}
  if(sel&&sel.i===i&&sel.tool===tool)place();else{sel={i,tool};beep(660,.04,.08)}
}
$('off').onclick=()=>{tool=null;sel=null;bar()};
$('buy').onclick=()=>{act(0);sel=null;sig=''};
$('rot').onclick=()=>{const c=sel&&s.c[sel.i];if(c){c.r=Math.round((c.r||0)+1)%4;save();beep(600)}};

/* ---------- নিয়ন্ত্রণ ---------- */
/* পোর্ট্রেট ফোনে পুরো খেলা ৯০° ঘোরানো থাকে, তাই ছোঁয়ার স্থানাঙ্কও ঘোরাতে হয় */
const turned=()=>innerHeight>innerWidth;
const loc=e=>turned()?[e.clientY,innerWidth-e.clientX]:[e.clientX,e.clientY];
const fingers=new Map();let stick=null,gap=0,dist=2.8;
const view=$('ov'),zone=$('zone'),joy=$('joy'),knob=$('knob');
const spread=()=>{const [a,b]=[...fingers.values()];return Math.hypot(a.x-b.x,a.y-b.y)};
view.onpointerdown=e=>{if(fingers.size>1)return;const [x,y]=loc(e);fingers.set(e.pointerId,{x,y,sx:x,sy:y,moved:false});view.setPointerCapture(e.pointerId);
  if(fingers.size===2){gap=spread();fingers.forEach(f=>f.moved=true)}};
view.onpointermove=e=>{const f=fingers.get(e.pointerId);if(!f)return;const [x,y]=loc(e);
  if(Math.hypot(x-f.sx,y-f.sy)>10)f.moved=true;
  if(fingers.size===2){f.x=x;f.y=y;const d=spread();dist=Math.max(1.6,Math.min(7,dist*gap/(d||1)));gap=d;return}
  if(f.moved){yaw-=(x-f.x)*.007;pitch=Math.max(-1.25,Math.min(.35,pitch-(y-f.y)*.005))}
  f.x=x;f.y=y};
view.onpointerup=e=>{const f=fingers.get(e.pointerId);if(!f)return;fingers.delete(e.pointerId);if(!f.moved)tap(f.x,f.y)};
view.onpointercancel=e=>fingers.delete(e.pointerId);
const release=()=>{stick=null;jx=jy=0;knob.style.transform='';joy.style.cssText=''};
zone.onpointerdown=e=>{if(stick)return;const [x,y]=loc(e);stick={id:e.pointerId,x,y,moved:false};zone.setPointerCapture(e.pointerId);
  joy.style.cssText=`left:${x-60}px;top:${y-60}px;bottom:auto;opacity:1`};
zone.onpointermove=e=>{if(!stick||e.pointerId!==stick.id)return;const [x,y]=loc(e);let dx=(x-stick.x)/45,dy=(y-stick.y)/45;const m=Math.hypot(dx,dy);if(m>.2)stick.moved=true;if(m>1){dx/=m;dy/=m}
  jx=dx;jy=-dy;knob.style.transform=`translate(${dx*42}px,${dy*42}px)`};
zone.onpointerup=e=>{if(!stick||e.pointerId!==stick.id)return;if(!stick.moved)tap(stick.x,stick.y);release()};
zone.onpointercancel=release;
$('jump').onpointerdown=e=>{e.preventDefault();jump()};
/* সম্ভব হলে ফোনটাকে সত্যিকারের ল্যান্ডস্কেপে লক করে */
let asked=false;
addEventListener('click',async()=>{if(asked||!matchMedia('(pointer:coarse)').matches)return;asked=true;
  try{await document.documentElement.requestFullscreen();await screen.orientation.lock('landscape')}catch(e){}},true);
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT'||document.querySelector('dialog[open]'))return;keys[e.code]=true;if(e.code==='Space'){e.preventDefault();jump()}});
addEventListener('keyup',e=>keys[e.code]=false);
addEventListener('blur',()=>{keys={};fingers.clear();release()});

/* ---------- সাজানো টুলবার ---------- */
const CATS=[['🏘️','Build',['road','rail','station','bazaar','police','bank','house','shop','factory','park','mosque']],['💡','Services',['power','water','school','hospital','fire','dam','bus','sbus']],['🏆','Big',['minar','stadium','airport']],['🛠️','Tools',['up','info','del','land']]];
let cat=0;
function bar(){
  $('cats').innerHTML='';$('hot').innerHTML='';
  CATS.forEach(([e,n],k)=>{const b=document.createElement('button');b.textContent=e+' '+n;b.setAttribute('aria-pressed',k===cat);b.onclick=()=>{cat=k;bar()};$('cats').append(b)});
  for(const k of CATS[cat][2]){const b=document.createElement('button');b.dataset.g=cat;b.setAttribute('aria-pressed',k===tool);
    b.innerHTML=`<b>${ico(k)}</b>${T[k][1]}<small>${T[k][2]?'৳'+bn(fee(T[k][2]))+(k==='road'?' · Bridge ৳'+bn(fee(300)):''):'&nbsp;'}</small>`;
    b.onclick=()=>{tool=tool===k?null:k;sel=null;bar()};$('hot').append(b)}
}
[...$('tools').children].forEach((b,i)=>b.dataset.g=CATS.findIndex(c=>c[2].includes(Object.keys(T)[i])));

$('side').onclick=e=>{const a=e.target.closest('button')?.dataset.a;if(!a)return;
  release();
  if(a==='menu')menu.showModal();else if(a==='view'){first=!first;pitch=first?Math.max(pitch,-.3):Math.min(pitch,-.45)}else $(a).click()};
$('shot').onclick=()=>{menu.close();render(performance.now(),0);$('photo').src=$('gl').toDataURL();$('pt').textContent=s.name||'My city';$('pic').showModal()};
/* পুরোনো 2D মানচিত্র আর আঁকা হয় না */
draw=()=>{};
document.querySelector('main').hidden=true;document.body.classList.add('in-fps');
$('reset').addEventListener('click',()=>{sel=null;sig='';man.x=Math.min(man.x,N-.5);man.z=Math.min(man.z,N-.5)});

/* ---------- প্রতি ফ্রেম ---------- */
let last=0,hudAt=0;
function hud(){const r=calc();warn=r.why;
  $('hstats').innerHTML=[`💰 ৳${bn(s.m)}`,`👥 ${bn(s.p)}`,`😊 ${bn(r.happy)}%`,`🛡️ ${bn(safety())}%`,`📈 ৳${bn(r.income)}`].map(x=>`<span>${x}</span>`).join('')+`<span class="wide">${$('clock').textContent}</span>`;
  $('hmission').textContent=$('mission').textContent;$('hmsg').textContent=$('msg').textContent;
  $('hspeed').textContent=['⏸️','▶️','⏩'][speed];$('hsnd').textContent=sound?'🔊':'🔇'}
function frame(now){
  requestAnimationFrame(frame);
  const dt=Math.min(.05,(now-last)/1000);last=now;
  if(!document.hidden)render(now,dt);
}
function render(now,dt){
  document.body.classList.toggle('rot',turned());
  const cv=$('gl'),dpr=Math.min(2,devicePixelRatio||1);W=root.clientWidth;H=root.clientHeight;
  for(const c of [cv,$('ov')])if(c.width!==Math.round(W*dpr)||c.height!==Math.round(H*dpr)){c.width=Math.round(W*dpr);c.height=Math.round(H*dpr)}
  if(!document.querySelector('dialog[open]'))move(dt);
  const h=hour(),night=h>=18||h<6,se=season(),dusk=!night&&(h<8||h>=16.5),rain=se===1;
  const top=night?[.03,.05,.16]:rain?[.42,.52,.64]:[.28,.58,.93],fog=night?[.11,.15,.3]:rain?[.66,.73,.8]:dusk?[.98,.8,.62]:[.76,.89,.97];
  const sunc=night?[.2,.25,.42]:rain?[.3,.3,.32]:dusk?[.72,.5,.3]:[.66,.61,.5],amb=night?[.3,.34,.55]:rain?[.62,.66,.72]:[.52,.56,.66];
  camera();city();
  vn=0;hills();buses(dt);traffic(dt);train3d(at);players3d(at);if(!first)drawMan();
  if(sel){const i=sel.i,u=i%N+.5,v=(i/N|0)+.5,o=at(u,0,v,0),y=.045,p=.04*Math.sin(now/150);
    for(const q of [-.48,.48]){o.box(q,y,0,.06,.04+p,1,'#ffdd00',3);o.box(0,y,q,1,.04+p,.06,'#ffdd00',3)}
    const c=s.c[i];o.cone(0,(c?bh(c):0)+.95+p,0,.13,-.25,'#ffb627',8)}
  gl.bindBuffer(gl.ARRAY_BUFFER,moving);gl.bufferData(gl.ARRAY_BUFFER,V.subarray(0,vn),gl.DYNAMIC_DRAW);
  const meshes=[[still,count3],[moving,vn/10]];
  const paint=all=>{for(const [buf,n] of meshes){gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,40,0);
    if(all){gl.enableVertexAttribArray(1);gl.enableVertexAttribArray(2);gl.vertexAttribPointer(1,3,gl.FLOAT,false,40,12);gl.vertexAttribPointer(2,4,gl.FLOAT,false,40,24)}
    else{gl.disableVertexAttribArray(1);gl.disableVertexAttribArray(2)}gl.drawArrays(gl.TRIANGLES,0,n)}};
  gl.enable(gl.DEPTH_TEST);
  if(shadows&&(dt===0||(shadowTurn^=1))){sunView(man.x,man.z);gl.bindTexture(gl.TEXTURE_2D,null);gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,SM,SM);gl.clearColor(1,1,1,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.useProgram(caster.p);gl.uniformMatrix4fv(caster.u('lm'),false,LM);paint(false);gl.bindFramebuffer(gl.FRAMEBUFFER,null)}
  gl.viewport(0,0,cv.width,cv.height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.disable(gl.DEPTH_TEST);gl.useProgram(heaven.p);gl.disableVertexAttribArray(1);gl.disableVertexAttribArray(2);
  gl.bindBuffer(gl.ARRAY_BUFFER,full);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);
  const HU=heaven.u;gl.uniform3fv(HU('f'),F);gl.uniform3fv(HU('r'),R);gl.uniform3fv(HU('u'),Up);gl.uniform2f(HU('tan2'),TAN*W/H,TAN);
  gl.uniform3fv(HU('top'),top);gl.uniform3fv(HU('fog'),fog);gl.uniform3fv(HU('sun'),SUN);gl.uniform1f(HU('night'),night?1:0);gl.uniform1f(HU('rain'),rain?1:0);gl.uniform1f(HU('time'),now/1000%600);
  gl.drawArrays(gl.TRIANGLES,0,3);gl.enable(gl.DEPTH_TEST);
  const U=main.u;gl.useProgram(main.p);gl.uniformMatrix4fv(U('m'),false,matrix());gl.uniformMatrix4fv(U('lm'),false,LM);
  gl.bindTexture(gl.TEXTURE_2D,shadows?tex:null);gl.uniform1i(U('map'),0);gl.uniform1f(U('shade'),shadows?1:0);gl.uniform1f(U('texel'),1/SM);
  gl.uniform3fv(U('sun'),SUN);gl.uniform3fv(U('sunc'),sunc);gl.uniform3fv(U('amb'),amb);gl.uniform3fv(U('fog'),fog);gl.uniform3fv(U('eye'),eye);gl.uniform3f(U('lamp'),1,.85,.55);
  gl.uniform1f(U('night'),night?1:0);gl.uniform1f(U('time'),now/1000%600);
  paint(true);
  /* দুর্বল ফোনে খেলা আটকালে ছায়া বন্ধ হয় */
  if(dt>0){slow=dt>.045?slow+1:Math.max(0,slow-1);if(slow>90)shadows=false}
  ov.setTransform(dpr,0,0,dpr,0,0);ov.clearRect(0,0,W,H);ov.textAlign='center';
  inArea(area(man.x,man.z,9),i=>{const c=s.c[i];if(!c||c.t==='road'||c.t==='rail')return;if(!warn[i]&&c.l<2)return;const at3=[i%N+.5,bh(c)+.6,(i/N|0)+.5],q=screen(...at3);if(!q||q[2]>9)return;
    const [near3,first3]=cast(eye,at3.map((x,k)=>x-eye[k]));if(first3!==i&&near3<1)return;
    ov.font=Math.min(20,44/q[2])+'px sans-serif';ov.fillStyle='#000';
    ov.fillText((warn[i]?'❗':'')+(c.l>1?'⭐'.repeat(c.l-1):''),q[0],q[1])});
  ov.font='700 13px "Baloo Da 2",sans-serif';for(const g of signs){const q=screen(g.x,g.y,g.z);if(!q||q[2]>9)continue;const w=ov.measureText(g.text).width+14;ov.fillStyle='#000b';ov.fillRect(q[0]-w/2,q[1]-14,w,20);ov.fillStyle='#fff';ov.fillText(g.text,q[0],q[1]+1)}
  if(se===1){ov.strokeStyle='#d5ecffaa';ov.beginPath();for(let k=0;k<70;k++){const x=(k*137)%W,y=(k*71+now/2)%H;ov.moveTo(x,y);ov.lineTo(x-3,y+12)}ov.stroke()}
  if(fest()){ov.font='800 22px "Baloo Da 2",sans-serif';ov.fillStyle=night?'#fff':'#8a1022';ov.fillText(fest(),W/2,H*.3)}
  $('pick').hidden=!tool;
  if(tool){const c=sel&&s.c[sel.i],n=tool==='land'?landPrice():sel?price(sel.i):0;
    const txt=`${T[tool][0]} ${T[tool][1]}${n?' ৳'+bn(n):''}${sel?' · Tap again':''}`;if($('ptext').textContent!==txt)$('ptext').textContent=txt;
    $('buy').hidden=tool!=='land';$('rot').hidden=!c||c.t==='road'}
  if(now-hudAt>200){hudAt=now;hud()}
}
requestAnimationFrame(frame);
window.fps3d={man,screen,rayTile,depots,get shadows(){return shadows}};
tool=null;bar();
})();
