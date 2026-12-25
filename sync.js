'use strict';
// Dane leżą w prywatnym repozytorium (plan.json, ustawienia.json) i w pamięci urządzenia.
window.MZ=window.MZ||{};
(()=>{
const MZ=window.MZ,K={conf:'mz-polaczenie',st:'mz-plan',base:'mz-baza',cfg:'mz-ustawienia',dirty:'mz-niewyslane',kal:'mz-kalendarz',str:'mz-strony',strB:'mz-strony-baza',strD:'mz-strony-niewyslane',fit:'mz-fitatu'};
const get=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}},put=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),cp=x=>x===undefined?undefined:JSON.parse(JSON.stringify(x));
const isO=x=>!!x&&typeof x==='object'&&!Array.isArray(x);

// Trójstronne scalanie: b = ostatni wspólny stan, l = to urządzenie, r = serwer.
const pick=(b,l,r)=>eq(l,b)?r:eq(r,b)?l:l;
function obj(b,l,r,f){b=isO(b)?b:{};l=isO(l)?l:{};r=isO(r)?r:{};const o={};new Set([...Object.keys(r),...Object.keys(l)]).forEach(k=>{const v=(f||pick)(b[k],l[k],r[k],k);if(v!==undefined)o[k]=v});return o}
function set(b,l,r){b=b||[];l=l||[];r=r||[];return[...new Set([...r,...l])].filter(x=>b.includes(x)?l.includes(x)&&r.includes(x):true)}
function ids(b,l,r){const m=a=>Object.fromEntries((a||[]).map(x=>[x.id,x]));const B=m(b),L=m(l),R=m(r);return Object.values(obj(B,L,R,(x,y,z)=>{if(x&&(!y||!z)){const left=y||z;return left&&!eq(left,x)?left:undefined}return x&&y&&z?obj(x,y,z):pick(x,y,z)}))}
function water(b,l,r){if(!isO(l)||!isO(r)||eq(l,b))return r;if(eq(r,b))return l;b=isO(b)?b:{};
  const o=obj(b,l,r);o.h=obj(b.h,l.h,r.h);
  if(l.d!==r.d){const n=l.d>r.d?l:r;Object.assign(o,{d:n.d,n:n.n,t:n.t});return o}
  const bn=b.d===l.d?b.n|0:0,bt=b.d===l.d?b.t||[]:[];o.n=Math.max(0,(l.n|0)+(r.n|0)-bn);
  o.t=[...(r.t||[]),...(l.t||[]).slice(bt.length)].sort().slice(0,o.n);while(o.t.length<o.n)o.t.push(o.t[o.t.length-1]||'12:00');
  o.h[o.d]=o.n*o.ml;return o}
function gym(b,l,r){if(!isO(l)||!isO(r)||eq(l,b))return r;if(eq(r,b))return l;b=isO(b)?b:{};const o=obj(b,l,r);o.w=obj(b.w,l.w,r.w);
  if(l.d!==r.d){const n=l.d>r.d?l:r;o.d=n.d;o.c=n.c}else o.c=set(b.d===l.d?b.c:[],l.c,r.c);return o}
MZ.merge=(b,l,r)=>{const o=obj(b,l,r);b=b||{};o.wat=water(b.wat,l.wat,r.wat);o.gym=gym(b.gym,l.gym,r.gym);
  if(l.week!==r.week){const n=l.week>r.week?l:r;Object.assign(o,cp({week:n.week,blocks:n.blocks,done:n.done,at:n.at||{}}))}
  else{o.blocks=ids(b.blocks,l.blocks,r.blocks);o.done=obj(b.done,l.done,r.done,set);o.at=obj(b.at,l.at,r.at,set)}
  return o};

const enc=t=>{let s='';new TextEncoder().encode(t).forEach(c=>s+=String.fromCharCode(c));return btoa(s)};
const dec=t=>new TextDecoder().decode(Uint8Array.from(atob(t.replace(/\s/g,'')),c=>c.charCodeAt(0)));
async function api(c,file,opt){let r;try{r=await fetch('https://api.github.com/repos/'+c.repo+'/contents/'+file,Object.assign({cache:'no-store',signal:AbortSignal.timeout(15000),headers:{Authorization:'Bearer '+c.key,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28'}},opt))}catch(e){throw Object.assign(Error('offline'),{code:0})}
  if(!r.ok)throw Object.assign(Error('HTTP '+r.status),{code:r.status});return r.json()}
const read=async(c,f)=>{const x=await api(c,f);if(x.content)return{sha:x.sha,data:JSON.parse(dec(x.content))};
  // Plik ponad 1 MB GitHub oddaje dopiero w postaci surowej
  return{sha:x.sha,data:await api(c,f,{headers:{Authorization:'Bearer '+c.key,Accept:'application/vnd.github.raw+json','X-GitHub-Api-Version':'2022-11-28'}})}};
const write=(c,f,data,sha)=>api(c,f,{method:'PUT',body:JSON.stringify({message:'Zmiana z aplikacji',content:enc(JSON.stringify(data,null,1)+'\n'),sha})});

const okS=s=>isO(s)&&Array.isArray(s.blocks)&&isO(s.done),okC=c=>isO(c)&&Array.isArray(c.stale)&&Array.isArray(c.starty)&&c.starty.length>1&&isO(c.trening);
const okK=k=>isO(k)&&Array.isArray(k.ev)&&k.ev.every(v=>isO(v)&&typeof v.t==='string'&&/^\d{4}-\d\d-\d\d/.test(v.s)&&/^\d{4}-\d\d-\d\d/.test(v.e));
let run=null,again=false,tm=null,seq=0;
const say=(t,c)=>MZ.ui&&MZ.ui.status(t,c);
const now=()=>{const d=new Date();return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')};
MZ.changed=s=>{seq++;MZ.state=s;put(K.st,s);put(K.dirty,1);say('Zapisywanie…');clearTimeout(tm);tm=setTimeout(MZ.sync,1500)};
MZ.sync=()=>{if(run){again=true;return run}run=once().then(onceS).then(onceF).finally(()=>{run=null;if(again){again=false;clearTimeout(tm);tm=setTimeout(MZ.sync,300)}});return run};
async function once(){const c=get(K.conf);if(!c)return;
  try{for(let i=0;i<4;i++){
    if(!get(K.dirty)&&MZ.ui&&MZ.ui.typing())return;
    const r=await read(c,'plan.json');if(!okS(r.data))throw Object.assign(Error('plan'),{code:'plan'});
    const q=seq,dirty=!!get(K.dirty),base=get(K.base);
    if(!dirty){if(MZ.ui.typing())return;if(!eq(r.data,base)||!eq(MZ.state,r.data)){put(K.base,r.data);put(K.st,r.data);MZ.state=cp(r.data);MZ.ui.replace(MZ.state)}break}
    const out=cp(MZ.merge(base,MZ.state,r.data));
    if(!eq(out,r.data)){try{await write(c,'plan.json',out,r.sha)}catch(e){if(e.code===409||e.code===422)continue;throw e.code===403||e.code===404?Object.assign(Error('zapis'),{code:'zapis'}):e}}
    put(K.base,out);
    // zmiany zrobione w trakcie wysyłania zostają i idą w następnej turze
    if(q!==seq){const m=MZ.merge(cp(r.data),MZ.state,out);MZ.state=cp(m);put(K.st,m);again=true;if(!MZ.ui.typing())MZ.ui.replace(MZ.state)}
    else{put(K.dirty,0);if(!eq(MZ.state,out)){MZ.state=cp(out);put(K.st,out);if(MZ.ui.typing()){put(K.dirty,1)}else MZ.ui.replace(MZ.state)}}
    break}
    try{const k=await read(c,'kalendarz.json');if(okK(k.data)&&!eq(k.data,MZ.kal)){MZ.kal=k.data;put(K.kal,k.data);MZ.ui.kal()}}catch(e){if(e.code!==404)throw e}
    const u=await read(c,'ustawienia.json');if(okC(u.data)&&!eq(u.data,MZ.cfg)&&!MZ.ui.typing()&&!get(K.dirty)){put(K.cfg,u.data);await Promise.all(['./','app.js','strony.js','fitatu.js','sync.js','start.js','polecenia.js','style.css'].map(f=>fetch(f,{cache:'reload'}).catch(()=>{})));location.reload();return}
    say('Zapisano '+now())
  }catch(e){say(e.code===0?'Offline, wyślę później':e.code==='zapis'?'Nie zapisano: klucz pozwala tylko czytać. Potrzebny nowy.':e.code===401?'Klucz wygasł. Stuknij Synchronizacja.':e.code===403||e.code===404?'Brak dostępu do danych. Stuknij Synchronizacja.':'Nie udało się zsynchronizować ('+(e.code||e.message)+')','err')}}
// Dział „Strony”: osobny plik, ta sama zasada scalania. Claude odhacza kroki w tym samym pliku.
const okP=p=>isO(p)&&Array.isArray(p.kroki)&&Array.isArray(p.dzien)&&isO(p.czas)&&Array.isArray(p.czas.tydzien)&&/^\d{4}-\d\d-\d\d$/.test(p.start);
MZ.mergeS=(b,l,r)=>obj(b,l,r,(x,y,z,k)=>['kroki','dzien','etapy','rzeczy','grupy','teksty','firmy','wzor'].includes(k)?ids(x,y,z):k==='log'?obj(x,y,z,(p,q,s)=>obj(p,q,s,set)):pick(x,y,z));
let seqS=0;
MZ.stronyChanged=s=>{seqS++;MZ.strony=s;put(K.str,s);put(K.strD,1);say('Zapisywanie…');clearTimeout(tm);tm=setTimeout(MZ.sync,1500)};
async function onceS(){const c=get(K.conf);if(!c)return;
  try{for(let i=0;i<4;i++){let r;try{r=await read(c,'strony.json')}catch(e){if(e.code===404)return;throw e}
    if(!okP(r.data))throw Object.assign(Error('strony'),{code:'strony'});
    const q=seqS,out=get(K.strD)&&MZ.strony?cp(MZ.mergeS(get(K.strB),MZ.strony,r.data)):r.data;
    if(!eq(out,r.data)){try{await write(c,'strony.json',out,r.sha)}catch(e){if(e.code===409||e.code===422)continue;throw e}}
    if(q!==seqS){MZ.strony=cp(MZ.mergeS(r.data,MZ.strony,out));again=true}
    else{put(K.strD,0);if(eq(MZ.strony,out)){put(K.strB,out);return}MZ.strony=cp(out)}
    put(K.strB,out);put(K.str,MZ.strony);MZ.ui.strony();return}
    again=true
  }catch(e){if(e.code===0){if(get(K.strD))say('Offline, wyślę później')}else say(e.code==='strony'?'Plik działu Strony jest uszkodzony.':'Strony: nie udało się zsynchronizować ('+(e.code||e.message)+')','err')}}
// Fitatu: tylko do odczytu, zapisuje je Mac.
const okF=f=>isO(f)&&isO(f.dni)&&typeof f.pob==='string'&&Object.values(f.dni).every(d=>isO(d)&&isO(d.cel)&&Array.isArray(d.pos)&&d.pos.every(p=>isO(p)&&Array.isArray(p.x)));
async function onceF(){const c=get(K.conf);if(!c)return;try{const r=await read(c,'fitatu.json');if(okF(r.data)&&!eq(r.data,MZ.fit)){MZ.fit=r.data;put(K.fit,r.data);MZ.ui.fitatu()}}catch(e){}}
MZ.connect=async(repo,key)=>{const c={repo,key},p=await read(c,'plan.json'),u=await read(c,'ustawienia.json');if(!okS(p.data)||!okC(u.data))throw Object.assign(Error('plan'),{code:'plan'});
  const old=get(K.conf),keep=old&&old.repo===repo&&get(K.dirty);put(K.conf,c);put(K.cfg,u.data);if(!keep){put(K.st,p.data);put(K.base,p.data);put(K.dirty,0)}};
// Aplikacja na Macu podaje tu wydarzenia z Kalendarza Apple. Trafiają do prywatnego kalendarz.json.
MZ.kalendarz=async x=>{const c=get(K.conf);if(!c)return'brak-klucza';if(!okK(x))return'zle-dane';
  const s=v=>String(v||'').replace(/\s+/g,' ').trim();
  const ev=x.ev.map(v=>Object.assign({t:s(v.t).slice(0,80)||'Bez nazwy',s:v.s,e:v.e},v.a?{a:1}:{},v.p?{p:s(v.p).slice(0,80)}:{})).sort((a,b)=>a.s<b.s?-1:a.s>b.s?1:a.t<b.t?-1:a.t>b.t?1:0).filter((v,i,A)=>!i||!eq(v,A[i-1]));
  const out={v:1,pob:x.pob,ev};MZ.kalErr='';
  for(let i=0;i<4;i++){let old={};try{old=await read(c,'kalendarz.json')}catch(e){if(e.code!==404)return'blad-'+e.code}
    const d=old.data,same=d&&eq(d.ev,ev)&&String(d.pob).slice(0,10)===x.pob.slice(0,10);
    if(!same)try{await write(c,'kalendarz.json',out,old.sha)}catch(e){if(e.code===409||e.code===422)continue;return'blad-'+e.code}
    MZ.kal=same?d:out;put(K.kal,MZ.kal);if(MZ.ui)MZ.ui.kal();return same?'bez-zmian':'zapisano'}
  return'konflikt'};
MZ.kalendarzBrak=t=>{MZ.kalErr=t;if(MZ.ui)MZ.ui.kal()};
MZ.conf=()=>get(K.conf);
MZ.load=()=>{const s=get(K.st),c=get(K.cfg);if(!get(K.conf)||!okS(s)||!okC(c))return false;MZ.state=s;MZ.cfg=c;const k=get(K.kal);if(okK(k))MZ.kal=k;const p=get(K.str);if(okP(p))MZ.strony=p;const f=get(K.fit);if(okF(f))MZ.fit=f;return true};
})();
