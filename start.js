'use strict';
(()=>{
const MZ=window.MZ;
MZ.setup=()=>{if(document.querySelector('.setup'))return;
  const c=MZ.conf(),host=location.hostname.match(/^([\w-]+)\.github\.io$/),d=document.createElement('div');d.className='setup';
  d.innerHTML='<form><h1>Moje Życie</h1><p>Wklej klucz, żeby to urządzenie widziało Twój plan. Robisz to raz na każdym urządzeniu.</p><label>Klucz<input id="kK" type="password" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="github_pat_…"></label><label>Miejsce danych<input id="kR" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="login/moje-zycie-dane"></label><p class="msg" id="kM" role="status"></p><div class="btns"><button class="pri" type="submit">Połącz</button><button class="sec" type="button" id="kX">Wróć</button></div></form>';
  document.body.append(d);const q=i=>d.querySelector(i);q('#kR').value=c?c.repo:host?host[1]+'/moje-zycie-dane':'';q('#kX').hidden=!MZ.state;
  q('#kX').onclick=()=>d.remove();
  q('form').onsubmit=async e=>{e.preventDefault();const key=q('#kK').value.trim(),repo=q('#kR').value.trim();
    if(!key||!/^[\w.-]+\/[\w.-]+$/.test(repo)){q('#kM').textContent='Wpisz klucz i miejsce danych.';return}
    q('.pri').disabled=true;q('#kM').textContent='Łączę…';
    try{await MZ.connect(repo,key);location.reload()}catch(x){q('.pri').disabled=false;q('#kM').textContent=x.code===0?'Brak internetu.':x.code===401?'Ten klucz nie działa. Skopiuj go jeszcze raz.':x.code===404||x.code===403?'Klucz nie ma dostępu do tych danych.':'Dane są uszkodzone albo niepełne.'}}};
if(MZ.load()){MZ.start();MZ.sync();
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)MZ.sync()});
  addEventListener('focus',()=>MZ.sync());addEventListener('online',()=>MZ.sync());
  setInterval(()=>{if(!document.hidden)MZ.sync()},60000)}
else MZ.setup();
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
})();
