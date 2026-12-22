'use strict';
// Zamienia zdanie typu „siłownia w środę od 17 do 18:30” na pola formularza.
window.MZ=window.MZ||{};
window.MZ.parse=(txt,sel,today)=>{
  let s=' '+String(txt||'').toLowerCase().replace(/[,;!?]/g,' ').replace(/\.(?=\s|$)/g,' ').replace(/\s+/g,' ').trim()+' ';
  if(!s.trim())return null;
  const take=re=>{const x=s.match(re);if(x)s=s.replace(x[0],' ');return x};
  const p2=n=>String(n).padStart(2,'0'),hm=x=>p2(Math.floor(x/60))+':'+p2(x%60);
  let d=sel;
  const days=[/ (?:w |we |na )?(?:poniedziałek|poniedzialek|pon) /,/ (?:w |we |na )?(?:wtorek|wt) /,/ (?:w |we |na )?(?:środę|środa|srode|sroda|śr) /,/ (?:w |we |na )?(?:czwartek|czw) /,/ (?:w |we |na )?(?:piątek|piatek|pt) /,/ (?:w |we |na )?(?:sobotę|sobota|sobote|sob) /,/ (?:w |we |na )?(?:niedzielę|niedziela|niedziele|nd|niedz) /];
  let named=false;
  days.forEach((re,i)=>{if(!named&&take(re)){d=i;named=true}});
  const t0=Math.max(0,today);
  if(!named){if(take(/ pojutrze /))d=(t0+2)%7;else if(take(/ jutro /))d=(today+1)%7;else if(take(/ (?:dziś|dzis|dzisiaj) /))d=t0}
  const T='(\\d{1,2})(?:[:.](\\d{2}))?',val=(a,b)=>{const x=+a*60+(+b||0);return +a<24&&(+b||0)<60?x:null};
  let a=null,b=null,x;
  if((x=take(new RegExp(' (?:od |o )?'+T+' ?(?:-|–|do) ?'+T+' ')))){a=val(x[1],x[2]);b=val(x[3],x[4])}
  let len=null;
  if((x=take(/ (?:na |przez )?(\d+(?:[.,]\d+)?) ?(?:h|godz|godziny|godzin|godzinę) /)))len=Math.round(parseFloat(x[1].replace(',','.'))*60);
  else if((x=take(/ (?:na |przez )?(\d+) ?(?:min|minut|minuty) /)))len=+x[1];
  else if(take(/ (?:na |przez )?(?:półtorej|poltorej) godziny /))len=90;
  else if(take(/ (?:na |przez )(?:pół|pol) godziny /))len=30;
  else if(take(/ (?:na |przez )godzinę /))len=60;
  if(a==null&&((x=take(new RegExp(' (?:o|od) (?:godzinie |godz )?'+T+' ')))||(x=take(/ (\d{1,2}):(\d{2}) /))))a=val(x[1],x[2]);
  if(a!=null&&b==null)b=Math.min(1439,a+(len||60));
  let t=s.replace(/^ *(?:dodaj|dopisz|wpisz|zapisz|mam) /,' ').replace(/\s+/g,' ').trim();
  t=t.replace(/ (?:w|o|od|na)$/,'');
  const c=/siłowni|silowni|trening/.test(t)?'sport':/basen/.test(t)?'basen':/saun/.test(t)?'regen':/korki|korepetyc/.test(t)?'korki':'nauka';
  t=t?t[0].toUpperCase()+t.slice(1,60):'';
  return a!=null&&b!=null&&b>a?{t,c,d,s:hm(a),e:hm(b)}:{t,c,d};
};
