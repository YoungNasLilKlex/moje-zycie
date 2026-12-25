'use strict';
// Dział „Strony”: co zrobić teraz, co potem i co już zrobione.
// Treść kroków leży w prywatnym strony.json. Tu jest tylko kod.
window.MZ=window.MZ||{};
(()=>{
const MZ=window.MZ;
const min=t=>{const p=String(t).split(':').map(Number);return p[0]*60+(p[1]||0)};
const key=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const day=k=>{const p=k.split('-').map(Number);return new Date(p[0],p[1]-1,p[2])};
const next=k=>{const d=day(k);d.setDate(d.getDate()+1);return key(d)};
const wd=k=>(day(k).getDay()+6)%7;
const sum=a=>a.reduce((x,k)=>x+k.min,0);

// Ile czasu jest danego dnia: najpierw wyjątki z datą, potem zwykły tydzień.
const okna=(D,k)=>k<D.start?[]:(D.czas.dni&&D.czas.dni[k])||D.czas.tydzien[wd(k)]||[];
const czas=(D,k)=>okna(D,k).reduce((x,o)=>x+min(o[1])-min(o[0]),0);

// Plan dnia k. dzis to prawdziwa data: przed startem można już odhaczać na zapas.
MZ.stronyPlan=(D,k,dzis)=>{
  const L=(D.log||{})[k]||{},z=L.z||[],p=L.p||[],c=L.c||[];
  const zr=D.kroki.filter(x=>x.d===k||x.d===dzis),czeka=D.kroki.filter(x=>!x.d);
  const stale=D.dzien.filter(x=>(x.nd==null||x.nd===wd(k))&&(!x.od||k>=x.od)&&(x.nd!=null||!czeka.length));
  const zrD=stale.filter(x=>z.includes(x.id)).map(x=>Object.assign({},x,{d:k},c.includes(x.id)?{kto:'Claude'}:{}));
  const wolne=stale.filter(x=>!z.includes(x.id)&&!p.includes(x.id));
  // Kroki z „r” zawsze mają zarezerwowany czas (raport, zapisanie kontaktów).
  let zost=czas(D,k)-sum(zr)-sum(zrD)-sum(wolne.filter(x=>x.r));
  // Pominięty krok wstrzymuje do jutra dalsze kroki tej samej grupy, bo zależą od niego.
  const plan=[],stop=new Set();
  for(const x of czeka){if(x.po===k)stop.add(x.g);if(stop.has(x.g))continue;if(zost<Math.min(x.min,30)||zost<=0)break;plan.push(x);zost-=x.min}
  const zwykle=wolne.filter(x=>!x.r&&!x.f),flex=wolne.filter(x=>x.f);
  const ok=new Set(wolne.filter(x=>x.r).map(x=>x.id));
  for(const x of zwykle)if(zost>=x.min){ok.add(x.id);zost-=x.min}
  for(const x of flex)if(zost>=20){ok.add(x.id);x.min=zost;zost=0}
  plan.push(...wolne.filter(x=>ok.has(x.id)));
  return{k,plan,zrobione:zr.concat(zrD),czas:czas(D,k),okna:okna(D,k)}};

// Który dzień pokazać: dzisiaj, a gdy dziś wolne, najbliższy dzień z czasem.
MZ.stronyDzien=(D,dzis)=>{let k=dzis;for(let i=0;i<60;i++,k=next(k))if(czas(D,k)>0)return k;return dzis};

MZ.stronyUI=({$,h,DN,MN,remember})=>{
  const open=new Set();
  const today=()=>key(new Date());
  const D=()=>MZ.strony&&JSON.parse(JSON.stringify(MZ.strony));
  const ile=m=>m>=60?Math.floor(m/60)+' h'+(m%60?' '+m%60+' min':''):m+' min';
  const data=k=>DN[wd(k)]+', '+day(k).getDate()+' '+MN[day(k).getMonth()];
  const kiedy=k=>k===today()?'Dziś':k===next(today())?'Jutro':data(k);
  const url=u=>/^https:\/\//.test(u||'')?u:'';
  const row=x=>`<div class='sr_${x.d?' dn':''}'><button type='button' class='ck${x.d?' y':''}' data-st='${x.d?'cofnij':'zrob'}' data-id='${h(x.id)}' aria-label='${x.d?'Odznacz':'Zrobione'}: ${h(x.t)}'>✓</button><span><b>${h(x.t)}</b><small>${h([x.g,x.d?(x.kto?'odhaczył '+x.kto:''):ile(x.min)].filter(Boolean).join(' · '))}</small></span></div>`;
  function set(id,co){const S=D(),t=today(),k=MZ.stronyDzien(S,t),x=S.kroki.find(q=>q.id===id);
    if(x){if(co==='zrob'){x.d=t;delete x.po;delete x.kto}else if(co==='cofnij'){delete x.d;delete x.kto}else x.po=k}
    else{S.log=S.log||{};const L=S.log[k]=S.log[k]||{};const bez=a=>(a||[]).filter(q=>q!==id);L.z=bez(L.z);L.p=bez(L.p);L.c=bez(L.c);if(co==='zrob')L.z.push(id);else if(co==='pomin')L.p.push(id)}
    MZ.stronyChanged(S);draw()}
  function draw(){const S=D();
    if(!S){$('pS').textContent='';$('pV').innerHTML=`<p class='empty'>Nie ma tu jeszcze kroków. Pojawią się, gdy Claude doda plan do Twoich danych.</p>`;return}
    const t=today(),k=MZ.stronyDzien(S,t),P=MZ.stronyPlan(S,k,t),n=P.plan[0],all=P.plan.length+P.zrobione.length,left=Math.min(sum(P.plan),Math.max(0,P.czas-sum(P.zrobione)));
    $('pS').innerHTML=`<span>${h(data(k))}</span><span>${h(P.okna.map(o=>o.join('–')).join(' i '))}</span>`;
    let a='';
    if(k!==t)a+=`<p class='gi'>${t<S.start?'Zaczynasz: '+h(data(k).toLowerCase())+'. Możesz odhaczać już teraz.':'Dziś wolne. Następny dzień: '+h(data(k).toLowerCase())+'.'}</p>`;
    a+=`<div class='gp' role='progressbar' aria-label='Postęp dnia' aria-valuemin='0' aria-valuemax='${all}' aria-valuenow='${P.zrobione.length}'><i style='width:${all?P.zrobione.length/all*100:0}%'></i></div>`;
    if(n){const u=url(n.l);a+=`<section class='teraz'><p class='tz'>${k===t?'Zrób teraz to':'Pierwsze do zrobienia'}</p><h2>${h(n.t)}</h2><p class='tg'>${h([n.g,ile(n.min)].filter(Boolean).join(' · '))}</p>${n.n?`<p class='tn'>${h(n.n)}</p>`:''}${u?`<a href='${h(u)}' target='_blank' rel='noopener noreferrer'>${h(u.replace(/^https:\/\/(www\.)?/,'').replace(/\/$/,''))}</a>`:''}<div class='btns'><button type='button' class='pri' data-st='zrob' data-id='${h(n.id)}'>Zrobione</button><button type='button' class='sec' data-st='pomin' data-id='${h(n.id)}'>Pomiń</button></div></section>`}
    else a+=`<section class='teraz'><h2>${k===t?'Na dziś koniec':'Ten dzień masz już gotowy'}</h2><p class='tn'>Zrobione ${P.zrobione.length} z ${all}. Reszta przechodzi na następny dzień.</p></section>`;
    if(P.plan.length>1)a+=`<h2 class='h2s'>Potem</h2><div class='srs'>${P.plan.slice(1).map(row).join('')}</div>`;
    if(P.zrobione.length)a+=`<h2 class='h2s'>Zrobione</h2><div class='srs'>${P.zrobione.map(row).join('')}</div>`;
    const G=[];S.kroki.forEach(x=>{let g=G.find(q=>q.g===x.g);if(!g)G.push(g={g:x.g,x:[]});g.x.push(x)});
    const b=`<h2 class='h2s'>Cały plan</h2><div class='plan'>${G.map((g,i)=>{const d=g.x.filter(x=>x.d).length;return `<details data-g='${i}'${open.has(i)?' open':''}><summary><span>${h(g.g)}</span><b>${d}/${g.x.length}</b></summary><div class='srs'>${g.x.map(x=>row(Object.assign({},x,{g:''}))).join('')}</div></details>`}).join('')}</div>`;
    $('pV').innerHTML=`<div class='cols'><div>${a}</div><aside>${b}</aside></div>`;
    $('pS').insertAdjacentHTML('beforeend',`<span>${P.zrobione.length} z ${all}${left?', zostało '+ile(left):''}</span>`)}
  $('pV').addEventListener('toggle',e=>{const i=e.target.dataset&&e.target.dataset.g;if(i!=null)e.target.open?open.add(+i):open.delete(+i)},true);
  $('pV').addEventListener('click',e=>{const b=e.target.closest('button[data-st]');if(b)set(b.dataset.id,b.dataset.st)});
  const kafel=()=>{const S=D();if(!S)return{p:'Czeka na plan',q:'Przeróbki, klienci, posty'};
    const t=today(),k=MZ.stronyDzien(S,t),P=MZ.stronyPlan(S,k,t),n=P.plan[0];
    return{p:n?(k===t?'Teraz: ':kiedy(k)+': ')+n.t:'Na dziś koniec',q:'Zrobione '+P.zrobione.length+' z '+(P.plan.length+P.zrobione.length)}};
  return{draw,kafel}};
})();
