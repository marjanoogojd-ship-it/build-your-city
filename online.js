import {initializeApp} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";
import {getAuth,GoogleAuthProvider,signInWithPopup,signInWithEmailAndPassword,createUserWithEmailAndPassword,sendPasswordResetEmail,signOut,onAuthStateChanged} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";
import {getFirestore,doc,collection,getDoc,setDoc,onSnapshot} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";
const app=initializeApp({apiKey:"AIzaSyDt_UCpV705YJp85BMMs1AniAGNAUa2Od4",authDomain:"build-your-city-bbaf9.firebaseapp.com",projectId:"build-your-city-bbaf9",storageBucket:"build-your-city-bbaf9.firebasestorage.app",messagingSenderId:"808362458242",appId:"1:808362458242:web:402ba6648c669d7112889b"});
const auth=getAuth(app),db=getFirestore(app),el=id=>document.getElementById(id);
const BN=localStorage.getItem('byc-lang')==='bn',L=(en,bn)=>BN?bn:en;
/* levels 1-100: every step asks for more than the one before. [residents, missions, happiness] */
const need=n=>[Math.round(5*Math.pow(n-1,1.5)),Math.min(12,Math.ceil((n-1)/2)),n<10?0:Math.min(95,60+Math.floor(n/3))];
const level=()=>{const h=calc().happy;let n=1;while(n<100){const [p,m,j]=need(n+1);if(s.p<p||s.q<m||h<j)break;n++}return n};
const badge=`<svg class="byc" width="90" height="102" viewBox="14 8 92 104" aria-label="BYC badge"><path d="M60 13 101 37v46L60 107 19 83V37z" fill="#ffc933"/><path d="M60 22 93 41v38L60 98 27 79V41z" fill="#142060"/><path d="M45 48 41 32l11 8 8-13 8 13 11-8-4 16z" fill="#ffd75e"/><g fill="#ffd75e" font-family="Arial Black,Arial" font-weight="900" text-anchor="middle"><text x="60" y="73" font-size="24">BYC</text><text x="60" y="86" font-size="9">BADGE</text></g></svg>`;
document.body.insertAdjacentHTML('beforeend',`<style>#me{position:fixed;top:env(safe-area-inset-top,4px);left:50%;transform:translateX(-50%);z-index:50}
#acc,#prof{border:0;border-radius:16px;padding:16px;width:min(320px,86vw);background:#0b1030;color:#fff}
#acc input,#prof input{display:block;width:100%;box-sizing:border-box;margin:6px 0;padding:8px;font:inherit}
.byc{animation:byc 1.6s ease-in-out infinite}@keyframes byc{0%,100%{filter:drop-shadow(0 0 4px #ffc933)}50%{filter:drop-shadow(0 0 20px #fff3a0) brightness(1.3)}}</style>
<button id="me">👤 Profile</button>
<dialog id="acc"><h3>${L('Sign in','সাইন ইন')}</h3><button id="g">${L('Continue with Google','গুগল দিয়ে ঢুকো')}</button>
<input id="em" type="email" placeholder="Email"><input id="pw" type="password" placeholder="Password (6+ characters)">
<button id="li">${L('Log in','লগইন')}</button> <button id="su">${L('Sign up','নতুন অ্যাকাউন্ট')}</button> <button id="fp">${L('Forgot password','পাসওয়ার্ড ভুলে গেছি')}</button><p id="err"></p></dialog>
<dialog id="prof"><input id="uid" placeholder="Search by UID"><button id="find">${L('Search','খোঁজো')}</button> <button id="copy">${L('Copy my UID','আমার UID কপি')}</button> <button id="out">${L('Log out','লগ আউট')}</button> <button id="shut">${L('Close','বন্ধ')}</button><label>⚙️ Language / ভাষা <select id="lang"><option value="en">English</option><option value="bn">বাংলা</option></select></label><div id="card"></div></dialog>`);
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
document.body.insertAdjacentHTML('beforeend',`<style>#splash{border:0;margin:0;width:100vw;height:100dvh;max-width:none;max-height:none;background:#0b1030;color:#ffd75e;text-align:center}#splash[open]{display:grid;place-content:center}#splash img{width:160px;margin:auto;animation:pop 1.2s cubic-bezier(.2,1.6,.4,1)}@keyframes pop{from{transform:scale(0) rotate(-180deg)}}</style><dialog id="splash" oncancel="return false"><img src="icon.svg" alt=""><h2>Build Your City</h2></dialog>`);
el('splash').showModal();
Promise.all([auth.authStateReady(),new Promise(r=>setTimeout(r,2500))]).then(()=>{el('splash').close();signIn()});
/* own city -> public profile (s, net, calc come from script.js) */
async function publish(){
  if(!auth.currentUser||net)return;
  const happy=calc().happy,rating=Math.round(s.q*5+Math.min(20,s.p/25)+happy/5);
  await setDoc(doc(db,'profiles',auth.currentUser.uid),{name:el('pname').value.trim()||'Player',city:s.name||'My City',pop:s.p,happy,rating,level:level()}).catch(()=>{});
}
setInterval(publish,30000);
async function show(id){
  const c=el('card');c.textContent='Loading…';
  try{
    const [p,b]=await Promise.all([getDoc(doc(db,'profiles',id)),getDoc(doc(db,'badges',id))]);
    if(!p.exists()){c.textContent='No player found.';return}
    const d=p.data(),stars=Math.max(0,Math.min(5,Math.round(d.happy/20)||0));
    c.innerHTML=b.exists()&&b.data().byc===true?badge:'';
    const me=id===auth.currentUser.uid,n=level();
    for(const t of [d.name,'🏅 '+L('Level ','লেভেল ')+(d.level||1),...(me&&!net?[n<100?L(`Next level: ${need(n+1)[0]} residents, ${need(n+1)[1]} missions`,`পরের লেভেল: ${need(n+1)[0]} জন বাসিন্দা, ${need(n+1)[1]} মিশন`)+(need(n+1)[2]?L(`, ${need(n+1)[2]}% happiness`,`, সুখ ${need(n+1)[2]}%`):''):L('Top level!','সর্বোচ্চ লেভেল!')]:[]),L('City: ','শহর: ')+d.city,L('Population: ','জনসংখ্যা: ')+d.pop,L("Citizens' rating: ",'নাগরিক রেটিং: ')+'★'.repeat(stars)+'☆'.repeat(5-stars),L('Player rating: ','খেলোয়াড় রেটিং: ')+d.rating+' / 100','UID: '+id]){const e=document.createElement('p');e.textContent=t;e.style.wordBreak='break-all';c.append(e)}
  }catch(e){c.textContent='Could not load. Check internet and rules.'}
}
el('me').onclick=async()=>{if(!await signIn())return;await publish();el('prof').showModal();show(auth.currentUser.uid)};
el('find').onclick=()=>{const v=el('uid').value.trim();if(v&&!v.includes('/'))show(v)};
el('copy').onclick=()=>navigator.clipboard.writeText(auth.currentUser.uid);
el('shut').onclick=()=>el('prof').close();
el('out').onclick=async()=>{await signOut(auth);location.reload()};
/* the game's online mode, stored per room in Firestore */
window.bycReady(async()=>{
  if(!await signIn())return null;
  const room=(prompt('Room code (share it with your friends, 6+ letters or numbers)')||'').trim().toLowerCase();
  if(!/^[a-z0-9]{6,20}$/.test(room))return null;
  const path=p=>`rooms/${room}/${p}`;
  return {
    doc:p=>({set:d=>setDoc(doc(db,path(p)),d),onSnapshot:(ok,fail)=>onSnapshot(doc(db,path(p)),x=>ok({exists:x.exists(),data:()=>x.data()}),fail)}),
    collection:p=>({onSnapshot:(ok,fail)=>onSnapshot(collection(db,path(p)),ok,fail)})
  };
});
