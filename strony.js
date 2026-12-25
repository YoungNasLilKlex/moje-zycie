'use strict';
// Dział „Strony”: plan krok po kroku i dokumenty: firmy, moja strona, Instagram, Facebook, maile.
// Wszystkie treści leżą w prywatnym strony.json. Tu jest tylko kod.
window.MZ=window.MZ||{};
(()=>{
const MZ=window.MZ;
const min=t=>{const p=String(t).split(':').map(Number);return p[0]*60+(p[1]||0)};
const key=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const day=k=>{const p=k.split('-').map(Number);return new Date(p[0],p[1]-1,p[2])};
const plus=(k,n)=>{const d=day(k);d.setDate(d.getDate()+n);return key(d)};
const wd=k=>(day(k).getDay()+6)%7;
const sum=a=>a.reduce((x,k)=>x+k.min,0);

// Ile czasu jest danego dnia: najpierw wyjątki z datą, potem zwykły tydzień.
const okna=(D,k)=>k<D.start?[]:(D.czas.dni&&D.czas.dni[k])||D.czas.tydzien[wd(k)]||[];
const czas=(D,k)=>okna(D,k).reduce((x,o)=>x+min(o[1])-min(o[0]),0);

// Rzeczy z dokumentów zamieniają się w zadania dnia.
const MIN={mail:10,zglos:10,insta:15,fb:10,strona:20},LIM={insta:1,fb:3};
const TY={mail:'Napisz maila: ',zglos:'Zgłoś się: ',insta:'Wstaw na Instagram: ',strona:'Wstaw na swoją stronę: '};
const zad=(D,x)=>{if(!x.k)return x;const gr=x.k==='fb'&&(D.grupy||[]).find(q=>q.id===x.g);
  return{id:x.id,k:x.k,d:x.d,kto:x.kt,po:x.po,min:x.min||MIN[x.k],x0:x,t:x.k==='fb'?'Wstaw post na grupę'+(gr?': '+gr.n:''):TY[x.k]+(x.k==='mail'?x.kto:x.t),g:x.k==='fb'||x.k==='mail'?x.t:x.k==='zglos'?x.sk||'':'',n:x.op||'',l:x.k==='fb'&&gr?gr.l:x.l||''}};
const wEt=(D,e)=>{const K=D.kroki.filter(x=>x.et===e.id),R=(D.rzeczy||[]).filter(x=>(e.r||[]).includes(x.k));return e.rp?R.concat(K):K.concat(R)};
MZ.stronyEtapy=D=>D.etapy.map(e=>({e,x:wEt(D,e).map(x=>zad(D,x))}));

// Plan dnia k. dzis to prawdziwa data: przed startem można już odhaczać na zapas.
// Kolejność: rzeczy pilne i z datą, potem droga etap po etapie, a po jej przejściu codzienne zadania.
// Kroki z „x” to dodatkowe przeróbki: nie wstrzymują zwykłego dnia, wchodzą w wolny czas.
MZ.stronyPlan=(D,k,dzis)=>{
  const L=(D.log||{})[k]||{},z=L.z||[],p=L.p||[],c=L.c||[],R=D.rzeczy||[],plan=[],stop=new Set();
  const zr=D.kroki.concat(R).filter(x=>x.d&&(x.d===k||x.d===dzis)).map(x=>zad(D,x));
  const czeka=D.kroki.some(x=>!x.d&&!x.x),stale=czeka?[]:D.dzien;
  const zrD=D.dzien.filter(x=>z.includes(x.id)).map(x=>Object.assign({},x,{d:k},c.includes(x.id)?{kto:'Claude'}:{}));
  let zost=czas(D,k)-sum(zr)-sum(zrD);
  const ile={insta:0,fb:0};zr.forEach(x=>{if(x.k in ile)ile[x.k]++});
  const daj=x=>{plan.push(x);zost-=x.min;if(x.k in ile)ile[x.k]++};
  // Rzecz z przeróbki czeka, aż ta przeróbka będzie gotowa.
  const gotowa=x=>!x.fi||D.kroki.every(q=>q.fi!==x.fi||q.d||plan.some(w=>w.id===q.id));
  const wolna=x=>!x.d&&x.po!==k&&(!x.dz||x.dz<=k)&&gotowa(x);
  for(const x of R)if(wolna(x)&&(x.k==='mail'||x.k==='zglos'||x.dz))daj(zad(D,x));
  // Długi krok wchodzi, gdy zmieści się przynajmniej jego większa część.
  const bierz=(A,e)=>{for(const x of A){const g=x.fi||e;if(x.d||plan.some(w=>w.id===x.id))continue;
      if(x.po===k){stop.add(g);if(x.stop)return 1;continue}
      if(stop.has(g)){continue}if(x.k&&(!wolna(x)||ile[x.k]>=LIM[x.k]))continue;
      const t=zad(D,x);if(zost<=0||zost<(e==='x'?20:t.min*.6))return 1;daj(t);if(x.stop)return 1}return 0};
  for(const e of D.etapy)if(bierz(wEt(D,e).filter(x=>!x.x),e.id))break;
  const wolne=stale.filter(x=>!z.includes(x.id)&&!p.includes(x.id)).map(x=>Object.assign({},x));
  for(const x of wolne)if(!x.f&&zost>=x.min)daj(x);
  for(const x of wolne)if(x.f&&zost>=20){const e=D.kroki.filter(q=>q.x&&!q.d);if(e.length)bierz(e,'x');else{x.min=zost;daj(x)}}
  return{k,plan,zrobione:zr.concat(zrD),czas:czas(D,k),okna:okna(D,k)}};

// Który dzień pokazać: dzisiaj, a gdy dziś wolne, najbliższy dzień z czasem.
MZ.stronyDzien=(D,dzis)=>{let k=dzis;for(let i=0;i<60;i++,k=plus(k,1))if(czas(D,k)>0)return k;return dzis};

// Wybór firmy dokłada jej kroki oraz rzeczy do wstawienia na stronę i Instagram.
MZ.stronyWybierz=(D,id,t)=>{const f=D.firmy.find(x=>x.id===id);if(!f||f.s==='wybrana')return;const n=D.firmy.filter(x=>x.s==='wybrana').length;f.s='wybrana';
  D.wzor.forEach(w=>{const i=f.id+'-'+w.k,L=w.rz?D.rzeczy:D.kroki;if(L.some(x=>x.id===i))return;
    L.push(w.rz?{id:i,k:w.rz,fi:f.id,t:w.t+': '+f.n,op:w.n,min:w.min}:Object.assign({id:i,et:'przerobki',fi:f.id,g:f.n,t:w.t,n:w.n,min:w.min},w.l?{l:f.l}:{},n>=3?{x:1}:{}))});
  const w=D.kroki.find(x=>x.id==='wybor');if(w&&!w.d&&n>=2)w.d=t};
MZ.stronyCofnijWybor=(D,id)=>{const f=D.firmy.find(x=>x.id===id);if(!f||D.kroki.concat(D.rzeczy).some(x=>x.fi===id&&x.d))return false;f.s='kandydat';
  D.kroki=D.kroki.filter(x=>x.fi!==id);D.rzeczy=D.rzeczy.filter(x=>x.fi!==id);
  const w=D.kroki.find(x=>x.id==='wybor');if(w&&D.firmy.filter(x=>x.s==='wybrana').length<3)delete w.d;return true};
MZ.stronyStan=(D,f)=>{const K=D.kroki.filter(x=>x.fi===f.id),r=k=>D.rzeczy.some(x=>x.fi===f.id&&x.k===k&&x.d);
  return r('insta')?'na Instagramie':r('strona')?'na stronie':K.length&&K.every(x=>x.d)?'gotowa':K.some(x=>x.d)?K.filter(x=>x.d).length+' z '+K.length:'do zrobienia'};

MZ.stronyUI=({$,h,DN,MN})=>{
  const T=[['dzis','Dziś'],['firmy','Firmy'],['strona','Strona'],['insta','Instagram'],['fb','Facebook'],['mail','Maile']];
  let tab='dzis';const open=new Set();
  const today=()=>key(new Date());
  const D=()=>{const s=MZ.strony&&JSON.parse(JSON.stringify(MZ.strony));if(!s||!Array.isArray(s.etapy))return null;['rzeczy','grupy','teksty','firmy','wzor'].forEach(k=>{if(!Array.isArray(s[k]))s[k]=[]});return s};
  const zapisz=S=>{MZ.stronyChanged(S);draw()};
  const nowe=p=>p+Date.now().toString(36)+Math.random().toString(36).slice(2,4);
  const ile=m=>m>=60?Math.floor(m/60)+' h'+(m%60?' '+m%60+' min':''):m+' min';
  const dm=k=>day(k).getDate()+' '+MN[day(k).getMonth()];
  const data=k=>DN[wd(k)]+', '+dm(k);
  const kiedy=k=>k===today()?'dziś':k===plus(today(),1)?'jutro':dm(k);
  const kd=d=>/^\d{4}-/.test(d)?kiedy(d):d;
  const temu=k=>{if(!k)return'jeszcze nie';const n=Math.round((day(today())-day(k))/864e5);return n<=0?'dziś':n===1?'wczoraj':n+' dni temu'};
  const url=u=>/^https?:\/\/[^\s]+$/i.test(u||'')?u:'';
  const krotki=u=>u.replace(/^https?:\/\/(www\.)?/i,'').replace(/[/?#]*$/,'');
  const a_=(u,t,x='')=>`<a href='${h(u)}' target='_blank' rel='noopener noreferrer'${x}>${h(t)}</a>`;
  const link=u=>url(u)?a_(url(u),krotki(u)):'';
  const IG='https://www.instagram.com/',SAJT='https://napieraladev.pl';
  const row=x=>`<div class='sr_${x.d?' dn':''}'><button type='button' class='ck${x.d?' y':''}' data-st='${x.d?'cofnij':'zrob'}' data-id='${h(x.id)}' aria-label='${x.d?'Odznacz':'Zrobione'}: ${h(x.t)}'>✓</button><span><b>${h(x.t)}</b><small>${h([x.g,x.d?(x.kto?'odhaczył '+x.kto:x.d===today()?'':'zrobione '+kd(x.d)):ile(x.min)].filter(Boolean).join(' · '))}</small></span></div>`;
  const det=(k,a,b,c,cl='')=>`<details data-g='${h(k)}'${open.has(k)?' open':''}><summary class='${cl}'><span>${a}</span><b>${h(b)}</b></summary>${c}</details>`;
  const dodaj=(co,t,c='dod')=>`<button type='button' class='${c}' data-new='${co}'>${t}</button>`;
  const pusto=t=>`<p class='empty'>${t}</p>`;
  const sek=(t,L,f,p)=>L.length||p?`<h2 class='h2s'>${t}</h2>`+(L.length?f(L):pusto(p)):'';
  const EKR={firmy:'Otwórz Firmy',strona:'Otwórz Stronę',insta:'Otwórz Instagram',fb:'Otwórz Facebook',mail:'Otwórz Maile'};
  // Tekst do skopiowania i miejsce, w które się go wkleja.
  const mailto=x=>/@/.test(x.do||'')?'mailto:'+encodeURIComponent(x.do).replace('%40','@')+'?subject='+encodeURIComponent(x.t||'')+'&body='+encodeURIComponent(x.n||''):'';
  function akcje(S,x){const g=S.grupy.find(q=>q.id===x.g),L=[];
    if(x.n)L.push(`<button type='button' data-kop='${h(x.id)}'>Kopiuj ${x.k==='insta'?'opis':x.k==='fb'?'post':'tekst'}</button>`);
    if(x.k==='mail'&&mailto(x))L.push(a_(mailto(x),'Otwórz pocztę'));
    if(x.k==='fb'&&g&&url(g.l))L.push(a_(url(g.l),'Otwórz grupę'));
    if(x.k==='insta')L.push(a_(IG,'Otwórz Instagram'));if(x.k==='strona')L.push(a_(SAJT,'Otwórz stronę'));
    if(url(x.l))L.push(link(x.l));return L.join('')}

  function set(id,co){const S=D(),t=today(),k=MZ.stronyDzien(S,t),x=S.kroki.concat(S.rzeczy).find(q=>q.id===id);
    if(x){if(co==='zrob'){x.d=t;delete x.po;delete x[x.k?'kt':'kto'];const g=x.k==='fb'&&S.grupy.find(q=>q.id===x.g);if(g)g.d=t}else if(co==='cofnij'){delete x.d;delete x[x.k?'kt':'kto']}else x.po=k}
    else{S.log=S.log||{};const L=S.log[k]=S.log[k]||{};const bez=a=>(a||[]).filter(q=>q!==id);L.z=bez(L.z);L.p=bez(L.p);L.c=bez(L.c);if(co==='zrob')L.z.push(id);else if(co==='pomin')L.p.push(id)}
    zapisz(S)}

  // Lista jednego dokumentu: co czeka i co już zrobione.
  const poz=(S,x)=>det('r'+x.id,h(x.k==='mail'?x.kto:x.t)+(x.k==='mail'&&x.t?`<small>${h(x.t)}</small>`:x.k==='fb'?`<small>${h((S.grupy.find(q=>q.id===x.g)||{n:'bez grupy'}).n)}</small>`:x.k==='zglos'&&x.sk?`<small>${h(x.sk)}</small>`:''),x.d?kd(x.d):x.dz?kiedy(x.dz):'',
    `<div class='kart'>${x.op?`<p class='kn'>${h(x.op)}</p>`:''}${x.n?`<p class='ktx'>${h(x.n)}</p>`:x.d?'':`<p class='kn'>Nie ma jeszcze tekstu. Napisz „przygotuj” do Claude albo stuknij Zmień.</p>`}<div class='tl'>${akcje(S,x)}</div><div class='btns'><button type='button' class='${x.d?'sec':'pri'}' data-st='${x.d?'cofnij':'zrob'}' data-id='${h(x.id)}'>${x.d?'Cofnij':'Zrobione'}</button><button type='button' class='sec' data-ed='${x.k}' data-id='${h(x.id)}'>Zmień</button></div></div>`);
  const plansza=L=>`<div class='plan'>${L.join('')}</div>`;
  const kol=(a,b)=>(a.dz||'9')<(b.dz||'9')?-1:(a.dz||'9')>(b.dz||'9')?1:0;
  const lista=(S,k,a,b,p)=>{const R=S.rzeczy.filter(x=>x.k===k),c=R.filter(x=>!x.d).sort(kol),z=R.filter(x=>x.d).sort((x,y)=>x.d<y.d?1:-1);
    return sek(a,c,L=>plansza(L.map(x=>poz(S,x))),p)+(b?sek(b,z,L=>plansza(L.map(x=>poz(S,x)))):'')};
  const licz=(S,k)=>{const R=S.rzeczy.filter(x=>x.k===k);return['do zrobienia: '+R.filter(x=>!x.d).length,'zrobione: '+R.filter(x=>x.d).length]};

  const V={
  dzis(S){const t=today(),k=MZ.stronyDzien(S,t),P=MZ.stronyPlan(S,k,t),n=P.plan[0],all=P.plan.length+P.zrobione.length,left=Math.min(sum(P.plan),Math.max(0,P.czas-sum(P.zrobione)));
    let a='';
    if(k!==t)a+=`<p class='gi'>${t<S.start?'Zaczynasz: '+h(data(k).toLowerCase())+'. Możesz odhaczać już teraz.':'Dziś wolne. Następny dzień: '+h(data(k).toLowerCase())+'.'}</p>`;
    a+=`<div class='gp' role='progressbar' aria-label='Postęp dnia' aria-valuemin='0' aria-valuemax='${all}' aria-valuenow='${P.zrobione.length}'><i style='width:${all?P.zrobione.length/all*100:0}%'></i></div>`;
    if(n)a+=`<section class='teraz'><p class='tz'>${k===t?'Zrób teraz to':'Pierwsze do zrobienia'}</p><h2>${h(n.t)}</h2><p class='tg'>${h([n.g,ile(n.min)].filter(Boolean).join(' · '))}</p>${n.n?`<p class='tn'>${h(n.n)}</p>`:''}${n.x0&&n.x0.n?`<p class='ktx'>${h(n.x0.n)}</p>`:''}<div class='tl'>${n.x0?akcje(S,n.x0):(EKR[n.e]?`<button type='button' data-tab='${n.e}'>${EKR[n.e]}</button>`:'')+link(n.l)}</div><div class='btns'><button type='button' class='pri' data-st='zrob' data-id='${h(n.id)}'>Zrobione</button><button type='button' class='sec' data-st='pomin' data-id='${h(n.id)}'>Pomiń</button></div></section>`;
    else a+=`<section class='teraz'><h2>${k===t?'Na dziś koniec':'Ten dzień masz już gotowy'}</h2><p class='tn'>Zrobione ${P.zrobione.length} z ${all}. Reszta przechodzi na następny dzień.</p></section>`;
    if(P.plan.length>1)a+=`<h2 class='h2s'>Potem</h2><div class='srs'>${P.plan.slice(1).map(row).join('')}</div>`;
    if(P.zrobione.length)a+=`<h2 class='h2s'>Zrobione</h2><div class='srs'>${P.zrobione.map(row).join('')}</div>`;
    const E=MZ.stronyEtapy(S),te=E.findIndex(q=>q.e.co||q.x.some(x=>!x.d)||q.e.id==='przerobki'&&!q.x.length);
    const b=`<h2 class='h2s'>Krok po kroku</h2><div class='plan'>${E.map((q,i)=>det('e'+q.e.id,(i+1)+'. '+h(q.e.t),i===te?'teraz':q.e.co?'':q.x.length?q.x.filter(x=>x.d).length+' z '+q.x.length:'',
      q.e.co?`<div class='kart'>${S.dzien.map(x=>`<p class='kn'>${h(x.t)}</p>`).join('')}<p class='kn'>Do tego maile, posty i zgłoszenia z Twoich list.</p></div>`:q.x.length?`<div class='srs'>${q.x.map(row).join('')}</div>`:`<p class='kn'>${h(q.e.p||'Pojawi się po poprzednim kroku.')}</p>`,i===te?'tu':i<te?'by':'')).join('')}</div>`;
    return[`<div class='cols'><div>${a}</div><aside>${b}</aside></div>`,[data(k),P.okna.map(o=>o.join('–')).join(' i '),P.zrobione.length+' z '+all+(left?', zostało '+ile(left):'')]]},

  firmy(S){const F=s=>S.firmy.filter(f=>(f.s||'kandydat')===s),W=F('wybrana'),got=f=>/^na |^gotowa/.test(MZ.stronyStan(S,f)),K=F('kandydat'),O=F('odrzucona');
    const karta=f=>`<section class='tx_'><h2>${h(f.n)}</h2>${f.co?`<p>${h(f.co)}</p>`:''}<div class='tl'>${link(f.l)}<button type='button' data-ed='firmy' data-id='${h(f.id)}'>Zmień</button></div><div class='btns'><button type='button' class='pri' data-wyb='${h(f.id)}'>Wybierz</button><button type='button' class='sec' data-odr='${h(f.id)}'>Odrzuć</button></div></section>`;
    const wyb=f=>{const ks=MZ.stronyEtapy(S).flatMap(q=>q.x).filter(x=>(x.x0||x).fi===f.id);return det('f'+f.id,h(f.n),MZ.stronyStan(S,f),`<div class='kart'><div class='tl'>${link(f.l)}</div><div class='srs'>${ks.map(x=>row(Object.assign({},x,{g:''}))).join('')}</div>${ks.some(x=>x.d)?'':`<button type='button' class='key' data-cof='${h(f.id)}'>Cofnij wybór</button>`}</div>`)};
    return[sek('W przeróbce',W.filter(f=>!got(f)),L=>plansza(L.map(wyb)))
      +sek('Warte przerobienia',K,L=>`<div class='txs'>${L.map(karta).join('')}</div>`,W.length?'':'Nie ma jeszcze firm. Poproś Claude o nowe albo dodaj własną.')+dodaj('firmy','Dodaj firmę','dod sza')
      +sek('Przerobione',W.filter(got),L=>plansza(L.map(wyb)))
      +lista(S,'zglos','Do kogo się zgłosić','Zgłoszone','Tu trafiają firmy, które same szukają kogoś od strony, np. na Useme albo w grupie.')+dodaj('zglos','Dodaj ogłoszenie','dod sza')
      +(O.length?plansza([det('odrzucone','Odrzucone',String(O.length),`<div class='kons'>${O.map(f=>`<div class='kon'><span><b>${h(f.n)}</b></span><button type='button' class='key' data-wro='${h(f.id)}'>Przywróć</button></div>`).join('')}</div>`)]):'')
      +`<p class='kp'>Firmy do przeróbki służą tylko do przeróbek. Oferta bez ich zgody grozi karą.</p>`,
      ['warte przerobienia: '+K.length,'wybrane: '+W.length,'gotowe: '+W.filter(got).length]]},

  strona(S){return[dodaj('strona','Dodaj do strony')+lista(S,'strona','Do wstawienia','Wstawione','Gdy wybierzesz firmy, pojawią się tu ich przeróbki.'),licz(S,'strona')]},
  insta(S){return[dodaj('insta','Dodaj post')+lista(S,'insta','Do wstawienia','Wstawione','Nie ma jeszcze postów.'),licz(S,'insta')]},
  fb(S){const G=S.grupy.slice().sort((a,b)=>(a.d||'')<(b.d||'')?-1:(a.d||'')>(b.d||'')?1:0);
    return[dodaj('fb','Dodaj post')+lista(S,'fb','Do wstawienia','','Nie ma jeszcze postów. Najpierw dodaj grupy, potem posty pod każdą z nich.')
      +sek('Grupy',G,L=>`<div class='kons'>${L.map(x=>`<div class='kon'><button type='button' data-ed='grupy' data-id='${h(x.id)}'><b>${h(x.n)}</b><small>${h([x.z,'ostatnio: '+temu(x.d)].filter(Boolean).join(' · '))}</small></button>${url(x.l)?a_(url(x.l),'Otwórz',` class='otw' data-byl='${h(x.id)}'`):''}</div>`).join('')}</div>`,'Nie ma jeszcze grup. Wklej link do pierwszej.')+dodaj('grupy','Dodaj grupę','dod sza')
      +sek('Wstawione',S.rzeczy.filter(x=>x.k==='fb'&&x.d).sort((x,y)=>x.d<y.d?1:-1),L=>plansza(L.map(x=>poz(S,x)))),licz(S,'fb').concat('grupy: '+G.length)]},
  mail(S){return[dodaj('mail','Dodaj maila')+lista(S,'mail','Do wysłania','Wysłane','Nie ma maili do wysłania.')
      +sek('Gotowe odpowiedzi',S.teksty,L=>plansza(L.map(x=>det('t'+x.id,h(x.t),'',`<div class='kart'><p class='ktx'>${h(x.n)}</p><div class='tl'><button type='button' data-kop='${h(x.id)}'>Kopiuj tekst</button><button type='button' data-ed='teksty' data-id='${h(x.id)}'>Zmień</button></div></div>`))))+dodaj('teksty','Dodaj odpowiedź','dod sza')
      +`<p class='kp'>Pisz tylko do osób, które same się odezwały albo szukają strony.</p>`,licz(S,'mail')]}};

  function draw(){const S=D();
    $('pT').innerHTML=S?T.map(([k,n])=>`<button type='button' data-tab='${k}'${k===tab?" class='on' aria-current='page'":''}>${n}</button>`).join(''):'';
    if(!S){$('pS').textContent='';$('pV').innerHTML=pusto('Nie ma tu jeszcze planu. Pojawi się, gdy Claude doda go do Twoich danych.');return}
    const[a,b]=V[tab](S);$('pV').innerHTML=a;$('pS').innerHTML=b.filter(Boolean).map(x=>`<span>${h(x)}</span>`).join('')}
  const idz=k=>{tab=k;draw();$('pV').scrollTop=0};

  // Formularz: jeden arkusz dla wszystkich list.
  const KI=['dz','Kiedy (puste = gdy będzie czas)','date'];
  const F={
    firmy:{n:['Nowa firma','Zmień firmę'],p:[['n','Nazwa i miasto','text',1],['l','Adres strony','url',1],['co','Co jest słabe','area']]},
    grupy:{n:['Nowa grupa','Zmień grupę'],p:[['n','Nazwa grupy','text',1],['l','Link','url',1],['z','Zasady, np. reklama tylko w piątki','text']]},
    teksty:{n:['Nowa odpowiedź','Zmień odpowiedź'],p:[['t','Kiedy jej używasz','text',1],['n','Tekst','area',1]]},
    strona:{n:['Nowa rzecz na stronę','Zmień'],p:[['t','Co wstawić','text',1],['n','Tekst na stronę','area'],['l','Link','url'],KI]},
    insta:{n:['Nowy post','Zmień post'],p:[['t','O czym','text',1],['n','Opis','area'],KI]},
    fb:{n:['Nowy post','Zmień post'],p:[['t','O czym','text',1],['g','Na którą grupę','grupa'],['n','Treść','area'],KI]},
    mail:{n:['Nowy mail','Zmień maila'],p:[['kto','Do kogo','text',1],['do','Adres e-mail','mail'],['t','Temat','text'],['n','Treść','area'],KI]},
    zglos:{n:['Nowe ogłoszenie','Zmień ogłoszenie'],p:[['t','Firma lub osoba','text',1],['sk','Gdzie szukają kogoś od strony','text',1],['l','Link do ogłoszenia','url'],['n','Co im napisać','area'],KI]}};
  const zb=co=>F[co]&&['firmy','grupy','teksty'].includes(co)?co:'rzeczy';
  let ed=null,pewny=false;
  const sh=document.createElement('div');sh.className='sheet';sh.id='shS';document.body.append(sh);
  function formularz(co,id){const S=D(),x=id?S[zb(co)].find(q=>q.id===id):{};if(!x)return;ed={co,id};pewny=false;
    const pole=([k,n,t])=>{const v=h(x[k]??''),i=`id='z_${k}'`;
      if(t==='area')return`<label>${n}<textarea ${i} rows='${k==='co'?3:7}' maxlength='4000'>${v}</textarea></label>`;
      if(t==='grupa')return`<label>${n}<select ${i}><option value=''>Wybiorę później</option>${S.grupy.map(g=>`<option value='${h(g.id)}'${g.id===x.g?' selected':''}>${h(g.n)}</option>`).join('')}</select></label>`;
      return`<label>${n}<input ${i} type='${t==='date'?'date':'text'}'${t==='url'?" inputmode='url' autocapitalize='off' spellcheck='false' placeholder='https://'":t==='mail'?" inputmode='email' autocapitalize='off' spellcheck='false'":''} maxlength='${t==='url'?600:120}' autocomplete='off' value='${v}'></label>`};
    sh.innerHTML=`<form novalidate><h2>${F[co].n[id?1:0]}</h2>${F[co].p.map(pole).join('')}<p class='msg' role='alert'></p><div class='btns'><button class='pri' type='submit'>Zapisz</button><button class='sec' type='button' data-x='zamknij'>Anuluj</button>${id?"<button class='del' type='button' data-x='usun'>Usuń</button>":''}</div></form>`;
    sh.classList.add('op');sh.querySelector('form').scrollTop=0;if(!id)setTimeout(()=>{const p=sh.querySelector('input');if(p)p.focus()},50)}
  const zamknij=()=>{sh.classList.remove('op');sh.innerHTML='';ed=null};
  sh.addEventListener('submit',e=>{e.preventDefault();const{co,id}=ed,S=D(),v={},zle=t=>{sh.querySelector('.msg').textContent=t};
    for(const[k,n,t,w]of F[co].p){let s=sh.querySelector('#z_'+k).value.trim();
      if(t==='url'&&s){if(!/^[a-z][a-z0-9+.-]*:/i.test(s))s='https://'+s;if(!url(s))return zle('Ten link nie wygląda na adres strony.')}
      if(t==='mail'&&s&&!/^[^\s@,;?&]+@[^\s@,;?&]+\.[^\s@,;?&]+$/.test(s))return zle('Ten adres e-mail jest niepełny.');
      if(w&&!s)return zle('Uzupełnij: '+n.toLowerCase()+'.');v[k]=s}
    const L=S[zb(co)];let x=id?L.find(q=>q.id===id):null;if(id&&!x){zamknij();return draw()}
    if(!x){L.push(x={id:nowe(co[0])});if(zb(co)==='rzeczy')x.k=co;if(co==='firmy')x.s='kandydat';open.add('r'+x.id)}
    for(const k in v)if(v[k])x[k]=v[k];else delete x[k];
    if(co==='firmy')S.kroki.forEach(q=>{if(q.fi===x.id){q.g=x.n;if(q.l)q.l=x.l}});
    zamknij();zapisz(S)});
  sh.addEventListener('click',e=>{const b=e.target.closest('[data-x]');if(e.target===sh||(b&&b.dataset.x==='zamknij'))return zamknij();if(!b)return;
    if(!pewny){pewny=true;b.textContent='Na pewno usunąć?';return}
    const S=D(),{co,id}=ed,z=zb(co);S[z]=S[z].filter(q=>q.id!==id);if(co==='firmy'){S.kroki=S.kroki.filter(q=>q.fi!==id);S.rzeczy=S.rzeczy.filter(q=>q.fi!==id)}zamknij();zapisz(S)});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&ed)zamknij()});

  async function kopiuj(t,b){let ok=false;try{await navigator.clipboard.writeText(t);ok=true}catch(e){const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';document.body.append(a);a.select();try{ok=document.execCommand('copy')}catch(x){}a.remove()}
    const s=b.textContent;b.textContent=ok?'Skopiowane':'Nie udało się';setTimeout(()=>{b.textContent=s},1600)}

  $('pT').addEventListener('click',e=>{const b=e.target.closest('[data-tab]');if(b)idz(b.dataset.tab)});
  $('pV').addEventListener('toggle',e=>{const i=e.target.dataset&&e.target.dataset.g;if(i!=null)e.target.open?open.add(i):open.delete(i)},true);
  $('pV').addEventListener('click',e=>{const l=e.target.closest('a[data-byl]');if(l){const id=l.dataset.byl;setTimeout(()=>{const S=D(),g=S.grupy.find(q=>q.id===id);if(g&&g.d!==today()){g.d=today();zapisz(S)}},300);return}
    const b=e.target.closest('button');if(!b)return;const q=b.dataset,f=(id,s)=>{const S=D(),x=S.firmy.find(z=>z.id===id);if(x){x.s=s;zapisz(S)}};
    if(q.st)set(q.id,q.st);else if(q.tab)idz(q.tab);else if(q.new)formularz(q.new);else if(q.ed)formularz(q.ed,q.id);
    else if(q.wyb){const S=D();MZ.stronyWybierz(S,q.wyb,today());zapisz(S)}else if(q.cof){const S=D();if(MZ.stronyCofnijWybor(S,q.cof))zapisz(S)}
    else if(q.odr)f(q.odr,'odrzucona');else if(q.wro)f(q.wro,'kandydat');
    else if(q.kop){const S=D(),x=S.teksty.concat(S.rzeczy).find(z=>z.id===q.kop);if(x)kopiuj(x.n,b)}});

  const kafel=()=>{const S=D();if(!S)return{p:'Czeka na plan',q:'Firmy, posty, maile'};
    const t=today(),k=MZ.stronyDzien(S,t),P=MZ.stronyPlan(S,k,t),n=P.plan[0];
    return{p:n?(k===t?'Teraz: ':(k===plus(t,1)?'Jutro':data(k))+': ')+n.t:'Na dziś koniec',q:'Zrobione '+P.zrobione.length+' z '+(P.plan.length+P.zrobione.length)}};
  return{draw,kafel,wejdz:()=>idz('dzis'),otwarty:()=>!!ed}};
})();
