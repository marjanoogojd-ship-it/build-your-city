import {initializeApp} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";
import {getAuth,GoogleAuthProvider,signInWithPopup,signInWithEmailAndPassword,createUserWithEmailAndPassword,sendPasswordResetEmail,signOut,onAuthStateChanged} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";
import {getFirestore,doc,collection,getDoc,getDocs,setDoc,deleteDoc,onSnapshot} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";
const app=initializeApp({apiKey:"AIzaSyDt_UCpV705YJp85BMMs1AniAGNAUa2Od4",authDomain:"build-your-city-bbaf9.firebaseapp.com",projectId:"build-your-city-bbaf9",storageBucket:"build-your-city-bbaf9.firebasestorage.app",messagingSenderId:"808362458242",appId:"1:808362458242:web:402ba6648c669d7112889b"});
const auth=getAuth(app),db=getFirestore(app),el=id=>document.getElementById(id);
const BN=localStorage.getItem('byc-lang')==='bn',L=(en,bn)=>BN?bn:en;
/* levels 1-100: every step asks for more than the one before. [residents, missions, happiness] */
const need=n=>[Math.round(5*Math.pow(n-1,1.5)),Math.min(12,Math.ceil((n-1)/2)),n<10?0:Math.min(95,60+Math.floor(n/3)),n<10?0:Math.min(100,55+Math.floor(n/2))];
const level=()=>{const h=calc().happy;let n=1;while(n<100){const [p,m,j,sf]=need(n+1);if(s.p<p||s.q<m||h<j||safety()<sf)break;n++}return n};
const badge=`<svg class="byc" width="90" height="102" viewBox="14 8 92 104" aria-label="BYC badge"><path d="M60 13 101 37v46L60 107 19 83V37z" fill="#ffc933"/><path d="M60 22 93 41v38L60 98 27 79V41z" fill="#142060"/><path d="M45 48 41 32l11 8 8-13 8 13 11-8-4 16z" fill="#ffd75e"/><g fill="#ffd75e" font-family="Arial Black,Arial" font-weight="900" text-anchor="middle"><text x="60" y="73" font-size="24">BYC</text><text x="60" y="86" font-size="9">BADGE</text></g></svg>`;
document.body.insertAdjacentHTML('beforeend',`<style>#me{position:fixed;top:env(safe-area-inset-top,4px);left:50%;transform:translateX(-50%);z-index:50}
#acc,#prof{border:0;border-radius:16px;padding:16px;width:min(320px,86vw);background:#0b1030;color:#fff}
#acc input,#prof input{display:block;width:100%;box-sizing:border-box;margin:6px 0;padding:8px;font:inherit}
.byc{animation:byc 1.6s ease-in-out infinite}@keyframes byc{0%,100%{filter:drop-shadow(0 0 4px #ffc933)}50%{filter:drop-shadow(0 0 20px #fff3a0) brightness(1.3)}}</style>
<button id="me">👤 Profile</button>
<dialog id="acc"><h3>${L('Sign in','সাইন ইন')}</h3><button id="g" style="display:flex;align-items:center;justify-content:center;gap:8px;width:100%;padding:8px;font:inherit"><img alt="" width="32" height="31" style="border-radius:6px" src="data:image/jpeg;base64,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">${L('Continue with Google','গুগল দিয়ে ঢুকো')}</button>
<input id="em" type="email" placeholder="Email"><input id="pw" type="password" placeholder="Password (6+ characters)">
<button id="li">${L('Log in','লগইন')}</button> <button id="su">${L('Sign up','নতুন অ্যাকাউন্ট')}</button> <button id="fp">${L('Forgot password','পাসওয়ার্ড ভুলে গেছি')}</button><p id="err"></p></dialog>
<dialog id="prof"><div class="bar"><button id="mag" aria-label="Search">🔍</button><b>${L('Profile','প্রোফাইল')}</b><button id="shut" aria-label="Close">✕</button></div>
<div id="sbar" hidden><input id="uid" placeholder="UID"><button id="find">${L('Search','খোঁজো')}</button></div>
<div id="card"></div><div id="social"></div>
<details><summary>🌍 ${L('How to play together','একসাথে কীভাবে খেলবে')}</summary><p>${L('1. Tap 🌐 and Create room. 2. Send the code in the top corner to your friend. 3. Your friend taps 🌐, types the code and taps Join.','১. 🌐 চেপে "রুম বানাও" চাপো। ২. উপরের কোণার কোডটা বন্ধুকে পাঠাও। ৩. বন্ধু 🌐 চেপে কোড লিখে "জয়েন" চাপবে।')}</p></details>
<label>⚙️ Language / ভাষা <select id="lang"><option value="en">English</option><option value="bn">বাংলা</option></select></label>
<button id="copy">📋 ${L('Copy my UID','আমার UID কপি')}</button><button id="out">🚪 ${L('Log out','লগ আউট')}</button></dialog>`);
let waiting=[];
const signIn=()=>new Promise(r=>{if(auth.currentUser)return r(true);waiting.push(r);if(!el('acc').open)el('acc').showModal()});
const done=ok=>{waiting.splice(0).forEach(r=>r(ok))};
el('acc').onclose=()=>done(!!auth.currentUser);
onAuthStateChanged(auth,u=>{if(u){el('acc').close();done(true);publish()}});
const run=f=>async()=>{el('err').textContent='';try{await f()}catch(e){el('err').textContent=e.code||e.message}};
const mail=()=>el('em').value.trim();
el('g').onclick=run(()=>signInWithPopup(auth,new GoogleAuthProvider()));
el('li').onclick=run(()=>signInWithEmailAndPassword(auth,mail(),el('pw').value));
el('su').onclick=run(()=>createUserWithEmailAndPassword(auth,mail(),el('pw').value));
el('fp').onclick=run(async()=>{await sendPasswordResetEmail(auth,mail());el('err').textContent='Reset email sent.'});
el('acc').oncancel=e=>e.preventDefault();
el('lang').value=BN?'bn':'en';
el('lang').onchange=e=>{localStorage.setItem('byc-lang',e.target.value);location.reload()};
/* splash, then sign-in only when no saved session */
document.body.insertAdjacentHTML('beforeend',`<style>#splash{border:0;margin:0;width:100vw;height:100dvh;max-width:none;max-height:none;background:#0b1030;color:#ffd75e;text-align:center}#splash[open]{display:grid;place-content:center}#splash img{width:160px;margin:auto;animation:pop 1.2s cubic-bezier(.2,1.6,.4,1)}@keyframes pop{from{transform:scale(0) rotate(-180deg)}}</style><dialog id="splash" oncancel="return false"><img src="icon.png" alt=""><h2>Build Your City</h2></dialog>`);
el('splash').showModal();
Promise.all([auth.authStateReady(),new Promise(r=>setTimeout(r,2500))]).then(()=>{el('splash').close();signIn()});
/* own city -> public profile (s, net, calc come from script.js) */
async function publish(){
  if(!auth.currentUser||net)return;
  const happy=calc().happy,rating=Math.round(s.q*5+Math.min(20,s.p/25)+happy/5);
  await setDoc(doc(db,'profiles',auth.currentUser.uid),{name:el('pname').value.trim()||'Player',city:s.name||'My City',pop:s.p,happy,rating,safety:safety(),level:level()}).catch(()=>{});
}
setInterval(publish,30000);
const css=document.createElement('style');css.textContent=`#prof{max-height:88dvh;overflow:auto;border:2px solid #ffc933}#prof button{border:0;border-radius:12px;padding:9px 14px;margin:4px 2px;background:linear-gradient(#ffe27a,#f0a010);color:#142060;font-weight:700}#prof .bar{display:flex;justify-content:space-between;align-items:center}#card,#social{text-align:center}#prof details{margin:10px 0}`;document.head.append(css);
let myName='Player';
/* create room / join room */
document.body.insertAdjacentHTML('beforeend',`<style>#room{border:2px solid #ffc933;border-radius:16px;background:#0b1030;color:#fff;width:min(300px,84vw);text-align:center}#room button,#room input{display:block;width:100%;box-sizing:border-box;margin:8px 0;padding:10px;font:inherit;border-radius:10px;border:0}#roomcode{position:fixed;top:calc(env(safe-area-inset-top,0px) + 62px);left:8px;z-index:50;border:0;border-radius:10px;padding:6px 10px;font-weight:800;background:#ffc933;color:#142060}</style>
<dialog id="room"><button id="mk">➕ ${L('Create room','রুম বানাও')}</button><input id="rc" maxlength="8" autocomplete="off" autocapitalize="none" placeholder="${L('Friend’s room code','বন্ধুর রুম কোড')}"><button id="jn">🔍 ${L('Join','জয়েন')}</button><button id="rx">✖ ${L('Close','বন্ধ')}</button><p id="rerr"></p></dialog>
<button id="roomcode" hidden></button>`);
const badgeBox=el('roomcode');
badgeBox.onclick=()=>navigator.clipboard.writeText(badgeBox.dataset.code).then(()=>{badgeBox.textContent='✅ '+L('Copied','কপি হয়েছে');setTimeout(()=>badgeBox.textContent='🔑 '+badgeBox.dataset.code,1500)});
const newCode=()=>[...crypto.getRandomValues(new Uint8Array(8))].map(v=>'abcdefghjkmnpqrstuvwxyz23456789'[v%31]).join('');
const askRoom=()=>new Promise(done=>{
  const box=el('room'),my=auth.currentUser.uid,buttons=[el('mk'),el('jn')];let result=null;
  el('rc').value='';el('rerr').textContent='';
  const enter=async create=>{
    const code=create?newCode():el('rc').value.trim().toLowerCase();
    if(!/^[a-z0-9]{8}$/.test(code)){el('rerr').textContent=L('Enter the 8-character code.','৮ অক্ষরের কোডটা লেখো।');return}
    buttons.forEach(b=>b.disabled=true);el('rerr').textContent='…';
    try{
      if(create)await setDoc(doc(db,'rooms',code),{owner:my});
      else if(!(await getDoc(doc(db,'rooms',code))).exists()){el('rerr').textContent=L('No room with this code.','এই কোডে কোনো রুম নেই।');return}
      await setDoc(doc(db,'rooms',code,'members',my),{t:Date.now()});
      if(box.open){result=code;box.close()}
    }catch(e){el('rerr').textContent=L('Failed. Check internet and rules.','হয়নি। ইন্টারনেট আর rules দেখো।')}
    finally{buttons.forEach(b=>b.disabled=false)}
  };
  el('mk').onclick=()=>enter(true);el('jn').onclick=()=>enter(false);el('rx').onclick=()=>box.close();
  box.onclose=()=>done(result);
  box.showModal();
});
const add=(box,tag,text,fn)=>{const e=document.createElement(tag);e.textContent=text;if(fn)e.onclick=()=>Promise.resolve(fn(e)).catch(()=>{e.textContent=L('Failed. Check rules.','হয়নি। rules দেখো।')});box.append(e);return e};
const ref=(...p)=>doc(db,'profiles',...p);
async function show(id){
  const c=el('card'),so=el('social'),my=auth.currentUser.uid,me=id===my;c.textContent=L('Loading…','লোড হচ্ছে…');so.textContent='';
  try{
    const [p,b]=await Promise.all([getDoc(ref(id)),getDoc(doc(db,'badges',id))]);
    if(!p.exists()){c.textContent=L('No player found.','কাউকে পাওয়া যায়নি।');return}
    const d=p.data(),stars=Math.max(0,Math.min(5,Math.round(d.happy/20)||0)),n=level();if(me)myName=d.name;
    c.innerHTML=b.exists()&&b.data().byc===true?badge:'';
    add(c,'h3',d.name);
    for(const t of ['🏅 '+L('Level ','লেভেল ')+(d.level||1),'🏙️ '+d.city,'👥 '+d.pop,'😊 '+'★'.repeat(stars)+'☆'.repeat(5-stars),'🛡️ '+L('Safety ','সেফটি ')+(d.safety??40)+'%','🎮 '+d.rating+' / 100'])add(c,'div',t);
    if(me&&n<100){const [rp,rm,rh,rs]=need(n+1);add(c,'small',L(`Next level: ${rp} residents, ${rm} missions`,`পরের লেভেল: ${rp} জন, ${rm} মিশন`)+(rh?` · 😊 ${rh}% · 🛡️ ${rs}%`:''))}
    const u=add(c,'small','UID: '+id);u.style.cssText='display:block;word-break:break-all;opacity:.7';
    if(!me){
      add(so,'button','⬅️ '+L('My profile','আমার প্রোফাইল'),()=>show(my));
      if((await getDoc(ref(my,'friends',id))).exists())add(so,'b','🤝 '+L('Friends','বন্ধু'));
      else add(so,'button','➕ '+L('Send friend request','ফ্রেন্ড রিকোয়েস্ট পাঠাও'),async e=>{await setDoc(ref(id,'requests',my),{name:myName});e.textContent='✅ '+L('Sent','পাঠানো হয়েছে');e.disabled=true});
      return;
    }
    const [rq,fr]=await Promise.all([getDocs(collection(db,'profiles',my,'requests')),getDocs(collection(db,'profiles',my,'friends'))]);
    rq.forEach(x=>{const row=add(so,'div','📩 '+x.data().name+' ');
      add(row,'button','✔ Accept',async()=>{await setDoc(ref(my,'friends',x.id),{name:x.data().name});await setDoc(ref(x.id,'friends',my),{name:myName});await deleteDoc(x.ref);show(my)});
      add(row,'button','✖',async()=>{await deleteDoc(x.ref);show(my)})});
    fr.forEach(x=>{const row=add(so,'div','🤝 '+x.data().name+' ');
      add(row,'button','👤',()=>show(x.id));});
  }catch(e){c.textContent=L('Could not load. Check internet and rules.','লোড হয়নি। ইন্টারনেট আর rules দেখো।')}
}
el('me').onclick=async()=>{if(!await signIn())return;await publish();el('sbar').hidden=true;el('uid').value='';el('prof').showModal();show(auth.currentUser.uid)};
el('mag').onclick=()=>{el('sbar').hidden=!el('sbar').hidden;if(!el('sbar').hidden)el('uid').focus()};
el('find').onclick=()=>{const v=el('uid').value.trim();if(v&&!v.includes('/'))show(v)};
el('copy').onclick=()=>navigator.clipboard.writeText(auth.currentUser.uid);
el('shut').onclick=()=>el('prof').close();
el('out').onclick=async()=>{await signOut(auth);location.reload()};
/* the game's online mode, stored per room in Firestore */
window.bycReady(async()=>{
  if(!await signIn())return null;
  const room=await askRoom();
  if(!room)return null;
  badgeBox.textContent='🔑 '+room;badgeBox.dataset.code=room;badgeBox.hidden=false;
  window.startMulti?.(room,auth.currentUser.uid);
  const path=p=>`rooms/${room}/${p}`;
  return {
    doc:p=>({set:d=>setDoc(doc(db,path(p)),d),onSnapshot:(ok,fail)=>onSnapshot(doc(db,path(p)),x=>ok({exists:x.exists(),data:()=>x.data()}),fail)}),
    collection:p=>({onSnapshot:(ok,fail)=>onSnapshot(collection(db,path(p)),ok,fail)})
  };
});
