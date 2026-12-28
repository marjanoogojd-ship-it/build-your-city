/* friends in the same room: positions and a live voice call (WebRTC, signalled through Firestore) */
import {getFirestore,doc,collection,setDoc,deleteDoc,onSnapshot} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";
const el=id=>document.getElementById(id),BN=localStorage.getItem('byc-lang')==='bn';
window.startMulti=(room,me)=>{
  const db=getFirestore(),ref=(c,id)=>doc(db,'rooms',room,c,id),conns={},seen={};
  let mic=null,call=null,offers={},answers={},last='',sentAt=0,wasOn=false;
  const send=()=>{const m=window.fps3d?.man;if(!m)return;
    const d={x:+m.x.toFixed(2),y:+m.y.toFixed(2),z:+m.z.toFixed(2),a:+m.a.toFixed(1),shirt:look.shirt,hat:look.hat,name:el('pname').value.trim()||'Friend',call},k=JSON.stringify(d);
    if(k!==last||Date.now()-sentAt>10000){last=k;sentAt=Date.now();setDoc(ref('pos',me),{...d,n:sentAt}).catch(()=>{})}};
  const drop=id=>{conns[id]?.pc.close();conns[id]?.audio.pause();delete conns[id]};
  const make=(id,peerCall)=>{const pc=new RTCPeerConnection({iceServers:[{urls:'stun:stun.l.google.com:19302'}]}),audio=new Audio();audio.autoplay=true;
    mic.getTracks().forEach(t=>pc.addTrack(t,mic));pc.ontrack=e=>{audio.srcObject=e.streams[0];audio.play().catch(()=>{})};
    pc.onconnectionstatechange=()=>{if(pc.connectionState==='failed')say(BN?'কল যুক্ত হলো না। অন্য নেটওয়ার্কে চেষ্টা করো।':'Call could not connect. Try another network.')};
    return conns[id]={pc,audio,call:peerCall}};
  const gathered=pc=>new Promise(r=>{setTimeout(r,3000);pc.onicegatheringstatechange=()=>{if(pc.iceGatheringState==='complete')r()}});
  async function sync(){
    for(const id in conns)if(!mic||window.peers[id]?.call!==conns[id].call)drop(id);
    if(!mic)return;
    for(const [id,p] of Object.entries(window.peers)){
      if(!p.call)continue;
      try{
        if(me<id){
          let c=conns[id];
          if(!c){c=make(id,p.call);await c.pc.setLocalDescription(await c.pc.createOffer());await gathered(c.pc);await setDoc(ref('sig',me+'_'+id),{from:call,to:p.call,sdp:c.pc.localDescription.sdp})}
          const a=answers[me+'_'+id];
          if(a&&a.to===call&&a.from===p.call&&c.pc.signalingState==='have-local-offer')await c.pc.setRemoteDescription({type:'answer',sdp:a.sdp});
        }else{
          const o=offers[id+'_'+me];
          if(!conns[id]&&o&&o.to===call&&o.from===p.call){const c=make(id,p.call);await c.pc.setRemoteDescription({type:'offer',sdp:o.sdp});await c.pc.setLocalDescription(await c.pc.createAnswer());await gathered(c.pc);await setDoc(ref('ans',id+'_'+me),{from:call,to:o.from,sdp:c.pc.localDescription.sdp})}
        }
      }catch(e){console.warn(e)}
    }
  }
  const list=()=>{el('who').textContent=Object.values(window.peers).map(p=>(p.call?'🎙️ ':'🟢 ')+p.name).join('  ')};
  const watch=(c,f)=>onSnapshot(collection(db,'rooms',room,c),s=>{f(s);sync()},()=>{});
  const stops=[
    watch('pos',s=>{s.docChanges().forEach(ch=>{const id=ch.doc.id;if(id===me)return;if(ch.type==='removed'){delete window.peers[id];return}seen[id]=Date.now();window.peers[id]={...window.peers[id],...ch.doc.data()}});list()}),
    watch('sig',s=>s.forEach(d=>offers[d.id]=d.data())),
    watch('ans',s=>s.forEach(d=>answers[d.id]=d.data()))];
  const hang=()=>{mic?.getTracks().forEach(t=>t.stop());mic=null;call=null;el('mic').textContent=BN?'🎤 কল':'🎤 Call';sync()};
  el('mic').hidden=false;
  el('mic').onclick=async()=>{
    if(mic){hang();send();return}
    try{mic=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}})}catch(e){say(BN?'মাইকের অনুমতি দাও।':'Please allow the microphone.');return}
    call=Math.random().toString(36).slice(2);el('mic').textContent=BN?'🔴 কল কাটো':'🔴 Hang up';send();sync();
  };
  const timer=setInterval(()=>{
    if(net)wasOn=true;else if(wasOn){clearInterval(timer);stops.forEach(f=>f());hang();deleteDoc(ref('pos',me)).catch(()=>{});window.peers={};list();el('mic').hidden=true;el('roomcode').hidden=true;return}
    send();for(const id in window.peers)if(Date.now()-seen[id]>25000){delete window.peers[id];list();sync()}
  },1500);
};
