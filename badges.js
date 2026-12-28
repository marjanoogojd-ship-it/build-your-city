/* 1200 badges: 10 account-age + 17 kinds x 70 levels */
const bn=n=>n.toLocaleString('bn-BD');
const tier=[['ব্রোঞ্জ','#f0b27a','#8a4b20'],['রুপা','#f4f7fb','#7d8a9c'],['সোনা','#ffe985','#c98400'],['পান্না','#a8f08a','#127a45'],['রুবি','#ff9a9a','#a80f34'],['নীলা','#9fd0ff','#1647b8'],['হিরা','#e6fdff','#7b5cff']];
const pts=(n,R,r)=>Array.from({length:2*n},(_,i)=>{const a=i*Math.PI/n,q=i%2?r:R;return (q*Math.sin(a)).toFixed(1)+','+(-q*Math.cos(a)).toFixed(1)}).join(' ');
const spark=(x,y,r,d)=>`<g transform="translate(${x} ${y})"><polygon class="tw" style="animation-delay:${d}s" points="${pts(4,r,r*.2)}" fill="#fff"/></g>`;
function art(id,icon,t,text,royal){
  const [,a,b]=tier[t],g='g'+id;
  let s=`<svg viewBox="-60 -60 120 120"><defs><linearGradient id="${g}" x2="1" y2="1"><stop offset="0" stop-color="${royal?'#7df9ff':a}"/><stop offset=".5" stop-color="#fff"/><stop offset="1" stop-color="${royal?'#ff7ac8':b}"/></linearGradient></defs>`;
  s+=`<clipPath id="c${id}"><circle r="34"/></clipPath><g class="sp">${Array.from({length:12},(_,k)=>`<path d="M0 0L-7-59H7Z" fill="${a}" opacity=".28" transform="rotate(${k*30})"/>`).join('')}</g><path d="M-26 22L-38 56L-24 51L-15 60L-4 32ZM26 22L38 56L24 51L15 60L4 32Z" fill="${['#ff4d6d','#3a86ff','#ff9f1c','#2ec4b6','#9b5de5'][(+id||0)%5]}" stroke="#fff"/><g class="fl">`;
  if(royal)s+=`<g class="rb"><path d="M-30-10Q-68-45-58 0Q-55 30-25 25ZM30-10Q68-45 58 0Q55 30 25 25Z" fill="url(#${g})"/></g>`;
  s+=`<g${royal?' class="rb"':''}><polygon points="${pts(8+t*2,50,royal?42:45-t)}" fill="url(#${g})"/></g><circle r="35" fill="${royal?'#241668':b}" stroke="#fff" stroke-width="2"/><ellipse cy="-20" rx="22" ry="10" fill="#fff" opacity=".3"/><g clip-path="url(#c${id})"><g class="sh" style="animation-delay:${(+id||0)%7*.3}s"><path d="M-6-45H8L-8 45H-22Z" fill="#fff" opacity=".45"/></g></g><g text-anchor="middle" font-family="Arial Black,Arial,sans-serif" font-weight="900" fill="#fff" stroke="#0007" stroke-width="3" paint-order="stroke"><text y="2" font-size="${icon.length>4?19:icon.length>2?25:32}">${icon}</text>${text.split('|').map((w,i,l)=>`<text y="${(l.length>1?14:18)+i*11}" font-size="${w.length>8?8:10}">${w}</text>`).join('')}</g>`;
  for(let k=0;k<(royal?4:t>3?2:t>1?1:0);k++)s+=spark([36,-38,30,-32][k],[-36,22,34,-34][k],royal?11:8,k*.3);
  s+=spark(34,-38,8,(+id||0)%5*.25)+spark(-40,4,5,.6);
  return s+'</g></svg>';
}
const AGE=[2,5,10,15,30,60,90,180,365,730],AN=[2,5,10,15,1,2,3,6,1,2];
const AW=['DAYS|OLD','DAYS|OLD','DAYS|OLD','DAYS|OLD','MONTH|OLD','MONTHS|OLD','MONTHS|OLD','MONTHS|OLD','YEAR|OLD','YEARS|OLD'];
const STEP=[1,2,1,1,1,1,1,1,1,1,1,1,20,1000,1,2,10];
const W='HOUSES,ROADS,POWER,WATER,SHOPS,FACTORIES,PARKS,SCHOOLS,HOSPITALS,FIRE|STATIONS,POLICE,MOSQUES,PEOPLE,TAKA,BRIDGES,RAILS,CITY|DAYS'.split(',');
/* best values so far, so a badge is never lost */
export function myStats(uid){
  const k='byc-best-'+uid,n=t=>s.c.filter(x=>x&&x.t===t).length;
  let old=[];try{old=JSON.parse(localStorage.getItem(k))||[]}catch(e){}
  const now=[...'house,road,power,water,shop,factory,park,school,hospital,fire,police,mosque'.split(',').map(n),s.p,Math.floor(s.m),s.c.filter((x,i)=>x&&x.t==='road'&&river(i)).length,n('rail'),s.d];
  const best=now.map((v,i)=>Math.max(v,old[i]||0));
  try{localStorage.setItem(k,JSON.stringify(best))}catch(e){}
  return best;
}
export function owned(st=[],since){
  const out=[],days=since?(Date.now()-since)/864e5:0;
  AGE.forEach((d,i)=>{if(days>=d)out.push({n:i+1,t:i===9?6:Math.min(5,i>>1),num:String(AN[i]),word:AW[i],royal:i===9})});
  STEP.forEach((step,c)=>{for(let i=0;i<Math.min(70,Math.floor((st[c]||0)/step));i++)out.push({n:11+c*70+i,t:i/10|0,num:String((i+1)*step),word:W[c]})});
  return out.reverse();
}
export const draw=x=>art(x.n,x.num,x.t,x.word,x.royal);
