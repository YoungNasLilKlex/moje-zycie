'use strict';
// Dział „Fitatu”: tylko pokazuje dane. Pobiera je Mac i zapisuje w prywatnym fitatu.json.
window.MZ=window.MZ||{};
window.MZ.fitatuUI=({$,h,MN,DS})=>{
  const ymd=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
  const l=n=>Math.round(n||0).toLocaleString('pl-PL');
  const M=[['b','Białko'],['t','Tłuszcze'],['w','Węglowodany']];
  const dane=()=>{const F=window.MZ.fit;return F?{F,d:F.dni[ymd(new Date())]}:{}};
  // Kiedy Mac ostatnio zapisał zmianę
  const kiedy=F=>{const p=new Date(F.pob),t=ymd(p)===ymd(new Date());return(t?'':p.getDate()+' '+MN[p.getMonth()]+', ')+String(p.getHours()).padStart(2,'0')+':'+String(p.getMinutes()).padStart(2,'0')};
  const zost=d=>{const z=Math.round(d.cel.kcal)-Math.round(d.kcal);return z>=0?'Zostało '+l(z)+' kcal':l(-z)+' kcal ponad cel'};
  const pas=(a,b)=>`<div class='gp'><i style='width:${b?Math.min(100,a/b*100):0}%'></i></div>`;
  const LINK=`<p class='kp'><a href='https://www.fitatu.com/app/' target='_blank' rel='noopener noreferrer'>Otwórz Fitatu</a></p>`;
  function draw(){const{F,d}=dane();
    $('fiS').textContent=F?(F.blad?'Fitatu wylogowało':'Ostatnia zmiana: '+kiedy(F)):'';
    if(!F){$('fiV').innerHTML=`<p class='empty'>Fitatu nie jest jeszcze połączone. Zaloguj się raz na Macu, a dane pojawią się tutaj.</p>`;return}
    const uw=F.blad?`<p class='empty'>Fitatu wylogowało Maca. Poproś Claude o ponowne połączenie.</p>`:'';
    const n=new Date(),dni=[];for(let i=6;i>=0;i--)dni.push(new Date(n.getFullYear(),n.getMonth(),n.getDate()-i));
    const max=Math.max(1,...dni.map(x=>{const q=F.dni[ymd(x)];return q?Math.max(q.kcal,q.cel.kcal||0):0}));
    const a=d?`<div class='wbig'><div class='wn'><b>${l(d.kcal)}</b><span>${d.cel.kcal?'/ '+l(d.cel.kcal)+' ':''}kcal</span></div>${d.cel.kcal?`<p>${zost(d)}</p>`+pas(d.kcal,d.cel.kcal):''}</div>
      <div class='fmk'>${M.map(([k,t])=>`<div><span>${t}</span><b>${l(d[k])}${d.cel[k]?' / '+l(d.cel[k]):''} g</b>${pas(d[k],d.cel[k])}</div>`).join('')}</div>
      <h2 class='h2s'>Posiłki</h2>${d.pos.length?`<div class='kons'>${d.pos.map(p=>`<div class='fpo'><h3>${h(p.n)}<b>${l(p.kcal)} kcal</b></h3>${p.x.map(x=>`<p><span>${h(x.n)}${x.g?`<small>${l(x.g)} g</small>`:''}</span><span>${l(x.kcal)}</span></p>`).join('')}</div>`).join('')}</div>`:`<p class='empty'>Nie ma dziś jeszcze posiłków.</p>`}`
      :`<p class='empty'>Nie ma jeszcze danych z dzisiaj. Pojawią się, gdy Mac będzie włączony.</p>`;
    $('fiV').innerHTML=uw+`<div class='wcols'><div>${a}</div><div><h2 class='h2s'>Ostatnie 7 dni</h2><div class='wh'>${dni.map(x=>{const k=ymd(x),q=F.dni[k],v=q?q.kcal:0;return`<div class='${k===ymd(n)?'td':''}'><span class='wb'><i style='height:${v/max*100}%'></i></span><small>${DS[(x.getDay()+6)%7]}</small><small>${v?l(v):'–'}</small></div>`}).join('')}</div>${LINK}</div></div>`}
  const kafel=()=>{const{F,d}=dane();if(!F)return{p:'Jeszcze niepołączone',q:'Kalorie i posiłki'};if(F.blad)return{p:'Fitatu wylogowało',q:'Połącz ponownie na Macu'};
    return d?{p:'Dziś: '+l(d.kcal)+(d.cel.kcal?' / '+l(d.cel.kcal):'')+' kcal',q:d.cel.kcal?zost(d):'Białko '+l(d.b)+' g'}:{p:'Nie ma jeszcze danych z dzisiaj',q:'Ostatnia zmiana: '+kiedy(F)}};
  return{draw,kafel}};
