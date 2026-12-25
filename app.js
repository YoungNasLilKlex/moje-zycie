'use strict';
window.MZ.start=()=>{
const U=window.MZ.cfg;let S=window.MZ.state;
S.blocks.forEach(b=>{if(/basen/i.test(b.t)&&b.c==='sport')b.c='basen'});
document.getElementById('root').append(document.getElementById('shell').content.cloneNode(true));
const $=id=>document.getElementById(id);
const DN=['Poniedziałek','Wtorek','Środa','Czwartek','Piątek','Sobota','Niedziela'],DS=['Pn','Wt','Śr','Cz','Pt','So','Nd'];
const MN=['stycznia','lutego','marca','kwietnia','maja','czerwca','lipca','sierpnia','września','października','listopada','grudnia'];
const CAT={szkola:['Szkoła','--szk'],korki:['Korepetycje','--kor'],sport:['Siłownia','--spo'],basen:['Basen','--bas'],regen:['Sauna','--reg'],nauka:['Nauka','--nau'],inne:['Inne','--inn'],rut:['Rutyna','--rut']};
const ORD=Object.keys(CAT);CAT.kal=['Z kalendarza','--kal'];
const h=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const okT=t=>/^\d{2}:\d{2}$/.test(t);
const m=t=>{const p=String(t).split(':').map(Number);return (p[0]||0)*60+(p[1]||0)};
const A=0,Z=1440,pct=x=>Math.max(0,Math.min(100,(x-A)/(Z-A)*100));
const kv=c=>'var('+(CAT[c]||CAT.nauka)[1]+')';
function isoWeek(d){const t=new Date(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()));const n=t.getUTCDay()||7;t.setUTCDate(t.getUTCDate()+4-n);const y=t.getUTCFullYear();return y+'-W'+String(Math.ceil(((t-Date.UTC(y,0,1))/864e5+1)/7)).padStart(2,'0')}
function W(){const n=new Date();let b=n,ti=(n.getDay()+6)%7;if(n.getDay()===0&&n.getHours()>=20){b=new Date(n.getFullYear(),n.getMonth(),n.getDate()+1);ti=-1}return{n,ti,mon:new Date(b.getFullYear(),b.getMonth(),b.getDate()-(b.getDay()+6)%7),key:isoWeek(b),nowM:n.getHours()*60+n.getMinutes()}}
const BASE=U.stale;
const BID=new Set(BASE.map(b=>b.id));
function base(){let ch=false;BASE.forEach(b=>{if(!S.blocks.some(x=>x.id===b.id)){S.blocks.push(Object.assign({},b));ch=true}});return ch}
function roll(){const k=W().key;if(S.week===k)return false;S.blocks=S.blocks.filter(b=>BID.has(b.id));base();Object.keys(S.done).forEach(x=>{if(x!==k)delete S.done[x]});S.week=k;if(S.at)S.at={[k]:(S.at[k]||[])};return true}
S.v=3;if((S.bv||0)<2){S.blocks=S.blocks.filter(b=>b.id!=='b20'&&b.id!=='b21');S.bv=2}base();roll();
const dOf=(mon,i)=>new Date(mon.getFullYear(),mon.getMonth(),mon.getDate()+i);
// x: tydzień albo kilka tygodni po przecinku, w których blok jest wyłączony
const offIn=(b,k)=>String(b.x||'').split(',').includes(k)||wolne(b),on=b=>!offIn(b,W().key);
// Przerwy z ustawień, np. {"szkola":["2026-12-21","2027-01-03"]}: ten rodzaj zajęć znika w tych dniach
function wolne(b){const r=(U.wolne||{})[b.c];if(!r)return false;const t=ymd(dOf(W().mon,b.d));return t>=r[0]&&t<=r[1]}
const TRM=['bus','car','bike','walk'],TRN={bus:'Autobus',car:'Samochód',bike:'Rower',walk:'Pieszo',none:'Bez dojazdu'};
const SV='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">';
const ICO={bus:SV+'<rect x="4" y="3" width="16" height="15" rx="3"/><path d="M4 11h16M7.5 18v3M16.5 18v3M8 14.5h.01M16 14.5h.01"/></svg>',car:SV+'<path d="M5 17h14v-5l-2-5H7l-2 5z"/><path d="M5 12h14M7.5 17v2.5M16.5 17v2.5M8 14.5h.01M16 14.5h.01"/></svg>',bike:SV+'<circle cx="5.5" cy="16.5" r="3.5"/><circle cx="18.5" cy="16.5" r="3.5"/><path d="M5.5 16.5 9.5 8h5.5l3.5 8.5M9.5 8 12 16.5h-6.5M8 5h3"/></svg>',walk:SV+'<circle cx="13" cy="4" r="2"/><path d="m10 21 2.5-6-2.5-2.5 1-5.5 4 4h3.5M9 10.5 7 14"/></svg>'};
function TTd(p,o){p=(p||'').toLowerCase();const L=U.starty[o]||U.starty[0];for(const[r,v]of L.miejsca)if(new RegExp(r).test(p))return v;return L.domyslnie}
const dayLoc=d=>((S.at&&S.at[W().key])||[]).includes(d)?1:0;
const isSch=b=>new RegExp(U.szkola,'i').test(b.p||'');
function trv(b){if(!b.p||b.tr==='none'||!okT(b.s)||!okT(b.e))return null;const o0=dayLoc(b.d),mm_=o0===0,s0=m(b.s),e0=m(b.e),md=TRM.includes(b.tr)?b.tr:'bus',fp=o0===1&&of(b.d).some(x=>x.id!==b.id&&x.p&&x.tr!=='none'&&m(x.e)<=s0&&s0-m(x.e)<=120),o=fp?0:o0,t=Math.max(0,+((b.tm&&b.tm[md])??TTd(b.p,o)[md])||0),rt=Math.max(0,+((b.tm&&b.tm[md])??TTd(b.p,o0)[md])||0);let dep,ret;
if(mm_&&md==='bus'&&b.db&&okT(b.db))dep=m(b.db);else if(mm_&&md==='bus'&&isSch(b))dep=Math.floor((s0-t)/30)*30;else dep=s0-t;
ret=mm_&&md==='bus'&&isSch(b)?Math.ceil(e0/30)*30+rt:e0+rt;return{md,t,dep,ret,o}}
const stM=b=>{const r=trv(b);return r?r.dep:m(b.s)};
function clash(bl){const k=W().key,A=bl.filter(b=>!offIn(b,k)&&okT(b.s)&&okT(b.e));for(let d=0;d<7;d++){const L=A.filter(b=>b.d===d).sort((a,b)=>stM(a)-stM(b));for(let i=1;i<L.length;i++)if(stM(L[i])<m(L[i-1].e))return[L[i-1],L[i]]}return null}
const clashTxt=c=>c[0].t+' ('+DS[c[0].d]+' '+c[0].s+'–'+c[0].e+') i '+c[1].t+' ('+(trv(c[1])?'wyjście '+hm2(stM(c[1]))+', ':'')+c[1].s+'–'+c[1].e+')';const hm2=x=>String(Math.floor(x/60)).padStart(2,'0')+':'+String(x%60).padStart(2,'0');
const of=d=>S.blocks.filter(b=>on(b)&&b.d===d&&okT(b.s)&&okT(b.e)).sort((a,b)=>m(a.s)-m(b.s));
// Wydarzenia z Kalendarza Apple: tylko do odczytu, osobno od planu, więc niedzielny reset ich nie rusza.
// Święta z kalendarzy świąt: tylko najważniejsze, jedno na dzień i tylko przy swoim dniu. Reszta (np. Dzień Babci) znika.
const kSw=/wigilia|bożego narodzenia|boże narodzenie|sylwester|nowy rok|trzech króli|wielkanoc|zielone świątki|święto pracy|konstytucji|boże ciało|wniebowzięci|wszystkich świętych|niepodległości/i,kPl=v=>v.a&&v.p==='Polska';
const kEv=()=>{const E=(window.MZ.kal&&window.MZ.kal.ev)||[],obc=new Set(E.filter(kPl).map(v=>v.t.toLowerCase()+v.s)),q=new Set();
return E.map(v=>v.a&&(obc.has(v.t.toLowerCase()+v.s)||kSw.test(v.t))?Object.assign({},v,{sw:1}):v).filter(v=>{if(v.sw&&!kSw.test(v.t))return false;const k=v.sw?'sw'+v.s:[v.t.toLowerCase(),v.s,v.e].join('|');return !q.has(k)&&q.add(k)})},kDay=t=>{const p=t.slice(0,10).split('-').map(Number);return new Date(p[0],p[1]-1,p[2])};
const kAdd=(d,n)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n);
function kOn(dt){const D=ymd(dt),T=[],C=[];kEv().forEach((v,i)=>{const a=v.s.slice(0,10),z=v.e.slice(0,10);if(v.a){if(a<=D&&D<=z)C.push(v);return}
if(D<a||D>z||(D===z&&D>a&&v.e.slice(11)==='00:00'))return;const s=D===a?v.s.slice(11):'00:00',e=D===z?v.e.slice(11):'23:59';T.push({id:'kal'+i,s,e:m(e)>m(s)?e:hm2(Math.min(1439,m(s)+15)),t:v.t,c:'kal',p:v.p||'',n:'',tr:'none'})});return{T,C}}
const kDate=d=>kAdd(W().mon,d);
const chips=d=>kOn(kDate(d)).C.map(v=>'<span class="kc">'+h(v.t)+'</span>').join('');
function ofK(d){const P=of(d),K=kOn(kDate(d)).T.filter(k=>!P.some(b=>b.s===k.s&&b.t.trim().toLowerCase()===k.t.trim().toLowerCase()));
K.forEach(k=>{const o=P.filter(b=>m(b.s)<m(k.e)&&m(k.s)<m(b.e));k.ov=o.length>0;k.n=o.length?'nachodzi na: '+o.map(b=>b.t).join(', '):''});return P.concat(K).sort((a,b)=>m(a.s)-m(b.s))}
function kalHtml(){const E=window.MZ.kalErr,K=window.MZ.kal;if(!K)return E?`<h2 class='h2s'>Z kalendarza Apple</h2><p class='empty'>${h(E)}</p>`:'';
const t0=new Date(),nm=t0.getHours()*60+t0.getMinutes(),R=[],seen=new Set();for(let i=0;i<=31&&R.length<12;i++){const d=kAdd(t0,i),x=kOn(d);x.C.forEach(v=>{if(!v.sw&&!seen.has(v)){seen.add(v);R.push([d,v.t,'cały dzień',v.p])}});x.T.sort((a,b)=>m(a.s)-m(b.s)).forEach(b=>{if(!i&&m(b.e)<=nm)return;R.push([d,b.t,b.s+'–'+b.e,b.p])})}
if(!R.length&&!E)return'';const p=kDay(K.pob||'');return `<h2 class='h2s'>Z kalendarza Apple</h2>`+(R.length?`<div class='nxl kl'>`+R.map(([d,t,g,p])=>`<div><b>${DS[(d.getDay()+6)%7]} ${d.getDate()}.${String(d.getMonth()+1).padStart(2,'0')}</b><span>${h(t)}<small>${h([g,p].filter(Boolean).join(' · '))}</small></span></div>`).join('')+`</div>`:`<p class='empty'>Nic w najbliższym miesiącu.</p>`)+`<p class='kp'>${E?h(E):'Pobrano '+p.getDate()+' '+MN[p.getMonth()]}</p>`}
const doneSet=()=>new Set(S.done[W().key]||[]);
let rOpen=false;try{rOpen=localStorage.getItem('moj-tydzien-stale')==='1'}catch(e){}
let view='day',sel=Math.max(0,W().ti),edit=null,delArm=false;
function setView(v){view=v;goNow=true;try{localStorage.setItem('moj-tydzien-widok',v)}catch(e){}render();if(v==='week'){const c=document.querySelector('.cn');$('view').scrollTop=c?Math.max(0,c.offsetTop+c.closest('.cc').offsetTop-$('view').clientHeight*.55):0}}
function scale(bl,now){return '<div class="scale">'+bl.map(b=>{const l=pct(m(b.s));return '<i style="left:'+l+'%;width:'+Math.max(.8,pct(m(b.e))-l)+'%;--k:'+kv(b.c)+'"></i>'}).join('')+(now!=null&&now>=A&&now<=Z?'<i class="now" style="left:'+pct(now)+'%"></i>':'')+'</div>'}
const ticks='<div class="ticks">'+[0,4,8,12,16,20,24].map(x=>'<span style="left:'+pct(x*60)+'%">'+x+'</span>').join('')+'</div>';
function header(){const w=W(),e=dOf(w.mon,6),dn=doneSet();const pl=S.blocks.filter(b=>on(b)&&b.c!=='szkola'&&b.c!=='rut');
$('wk').textContent=w.mon.getDate()+(w.mon.getMonth()!==e.getMonth()?' '+MN[w.mon.getMonth()]:'')+'–'+e.getDate()+' '+MN[e.getMonth()];
$('sum').innerHTML='Zrobione <b>'+pl.filter(b=>dn.has(b.id)).length+'/'+pl.length+'</b>';
$('bD').className=view==='day'?'on':'';$('bW').className=view==='week'?'on':'';}
function dayView(){const w=W(),bl=ofK(sel),kc=chips(sel),dn=doneSet(),isT=sel===w.ti;
return ['<div class="days">'+DS.map((d,i)=>'<button type="button" data-d="'+i+'" class="'+(i===sel?'on ':'')+(i===w.ti?'td':'')+'"><small>'+d+'</small><b>'+dOf(w.mon,i).getDate()+'</b></button>').join('')+'</div>'
+'<div class="dh"><h2 style="margin:0;font-size:17px">'+DN[sel]+(isT?' · dziś':'')+'</h2><button type="button" class="loc'+(dayLoc(sel)?' on':'')+'" data-loc="'+sel+'">'+h(U.starty[dayLoc(sel)].nazwa)+'</button></div>'+(kc?'<div class="kcs">'+kc+'</div>':'')+scale(bl,isT?w.nowM:null)+ticks,
(()=>{const now=b=>isT&&w.nowM>=m(b.s)&&w.nowM<m(b.e);let nx=false,pe=null;const fmt=x=>(x>=60?Math.floor(x/60)+' h ':'')+(x%60?x%60+' min':'');
const card=(b,mark)=>{const y=dn.has(b.id),nw=now(b),du=m(b.e)-m(b.s),H=Math.min(240,Math.max(40,Math.round(du*1.05),b.c==='kal'&&b.n?108:0)),cp=H<70,rt=b.c==='rut'||b.c==='szkola';
const sub=[b.p,b.n].filter(Boolean).map(h).join(' · ');const pr=nw?Math.round((w.nowM-m(b.s))/du*100):0;
return '<div'+mark+' class="it'+(cp?' cp':'')+(rt?' rt':'')+(y?' dn':'')+(nw?' nw':'')+'" style="--k:'+kv(b.c)+';height:'+H+'px">'+(nw?'<i class="pg" style="height:'+pr+'%"></i>':'')+'<button type="button" class="ed" data-e="'+h(b.id)+'"><span class="tm">'+b.s+'<small>'+b.e+'</small></span><span class="tx">'+(cp?'':'<span class="chip">'+h((CAT[b.c]||CAT.nauka)[0])+(nw?' · teraz':'')+'</span>')+'<h3>'+h(b.t)+(cp&&nw?' <small>· teraz</small>':'')+'</h3>'+(!cp&&sub?'<p>'+sub+'</p>':'')+'</span></button>'+(b.c==='szkola'||b.c==='kal'?'<span></span>':'<button type="button" class="ck'+(y?' y':'')+'" data-c="'+h(b.id)+'" aria-label="'+(y?'Odznacz':'Oznacz jako zrobione')+': '+h(b.t)+'">✓</button>')+'</div>'};
const trow=(b,r,back,a0,a1)=>{const nw=isT&&w.nowM>=a0&&w.nowM<a1;return '<div class="it cp tv'+(nw?' nw':'')+'" style="--k:var(--mut);height:40px"><button type="button" class="ed" data-e="'+h(b.id)+'"><span class="tm">'+hm2(a0)+'</span><span class="tx"><h3>'+(back?'Powrót':'Dojazd')+' <small>· '+TRN[r.md]+' · '+(a1-a0)+' min'+(back?'':' · '+h(b.p))+(r.o?' · '+h(U.starty[r.o].od):'')+'</small></h3></span></button><button type="button" class="trb" data-tr="'+h(b.id)+'" aria-label="Zmień dojazd: '+TRN[r.md]+'">'+ICO[r.md]+'</button></div>'};
const po={};const items=bl.map((b,ix)=>{let mark='';if(isT&&!nx&&w.nowM<m(b.e)){nx=true;mark=' id="nx"'}const r=trv(b);const st=r?r.dep:m(b.s);
const gap=pe==null?0:st-pe;const g=gap>=20?'<div class="gap"><span>wolne · '+fmt(gap)+'</span></div>':'';
let out=g+(r?trow(b,r,false,r.dep,m(b.s)):'')+card(b,mark);let end=m(b.e);
if(r){const nb=bl.slice(ix+1).find(x=>x.c!=='kal');const nst=nb?stM(nb):1e9;if(nst>=r.ret){let j=ix;while(bl[j+1]&&bl[j+1].c==='kal'&&m(bl[j+1].s)<m(b.e))j++;const rw=trow(b,r,true,m(b.e),r.ret);if(j>ix)po[j]=(po[j]||'')+rw;else out+=rw;end=r.ret}}if(po[ix])out+=po[ix];
pe=Math.max(pe||0,end);return out}).join('');
return bl.length?'<div class="list">'+items+'</div>':'<p class="empty">Wolny dzień.</p>'})()]}
const DESK=matchMedia('(min-width:700px) and (pointer:fine)');
function goalsHtml(){const dn=doneSet(),g={};S.blocks.filter(b=>on(b)&&b.c!=='szkola'&&b.c!=='rut').forEach(b=>{const k=(CAT[b.c]||CAT.nauka)[0];(g[k]=g[k]||{c:b.c,p:0,d:0}).p++;if(dn.has(b.id))g[k].d++});
const gl=Object.entries(g).sort((a,b)=>ORD.indexOf(a[1].c)-ORD.indexOf(b[1].c)||b[1].p-a[1].p);
return gl.length?'<div class="goals">'+gl.map(([t,x])=>'<div class="g" style="--k:'+kv(x.c)+'"><div><span class="chip">'+h(t.replace(/^Korepetycje/,'Korki'))+'</span><b>'+x.d+'/'+x.p+'</b></div><div class="bar"><i style="width:'+(x.d/x.p*100)+'%"></i></div></div>').join('')+'</div>':'<p class="empty">Brak celów — dodaj zajęcia.</p>'}
// Kalendarz całego tygodnia na duży ekran
function calView(){const w=W(),dn=doneSet();
const KA=DS.map((_,i)=>ofK(i)),H0=0,H1=24,a=H0*60,len=H1*60-a,y=x=>Math.max(0,Math.min(100,(x-a)/len*100)),hrs=Array.from({length:H1-H0},(_,i)=>H0+i);
const heads=DS.map((d,i)=>'<div class="ch'+(i===w.ti?' td':'')+'"><button type="button" data-w="'+i+'"><small>'+d+'</small><b>'+dOf(w.mon,i).getDate()+'</b></button><button type="button" class="loc'+(dayLoc(i)?' on':'')+'" data-loc="'+i+'">'+h(U.starty[dayLoc(i)].nazwa)+'</button>'+chips(i)+'</div>').join('');
const cols=DS.map((_,i)=>{const L=KA[i];return '<div class="cc'+(i===w.ti?' td':'')+'" data-col="'+i+'">'+L.map((b,ix)=>{const s0=m(b.s),ov=b.ov||L.some(x=>x.ov&&b.c!=='kal'&&m(x.s)<m(b.e)&&s0<m(x.e)),nx=L.slice(ix+1).find(x=>m(x.s)>=m(b.e)||(!ov&&m(x.s)>s0)),vis=Math.min(Math.max(m(b.e)-s0,27),nx?m(nx.s)-s0:H1*60-s0),y0=dn.has(b.id),r=trv(b),nw=i===w.ti&&w.nowM>=s0&&w.nowM<m(b.e);
return (r&&r.dep<s0?'<i class="ct" style="top:'+y(r.dep)+'%;height:'+(y(s0)-y(r.dep))+'%" title="Dojazd: '+TRN[r.md]+', wyjście '+hm2(r.dep)+'"></i>':'')+'<div class="cb'+(vis<50?' sm':vis<85?' md':'')+(vis<20?' xs':'')+(b.c==='rut'?' ru':'')+(ov?b.c==='kal'?' kr':' kl2':'')+(y0?' dn':'')+(nw?' nw':'')+'" style="--k:'+kv(b.c)+';top:'+y(s0)+'%;height:'+(y(s0+vis)-y(s0))+'%"><button type="button" class="cbe" data-e="'+h(b.id)+'" title="'+h(b.s+'–'+b.e+' '+b.t+(b.p?' · '+b.p:'')+(b.n?' · '+b.n:''))+'"><b>'+h(b.t.replace(/^Korepetycje/,'Korki'))+'</b><span>'+b.s+'–'+b.e+'</span>'+(vis>=85&&b.p?'<span>'+h(b.p)+'</span>':'')+'</button>'+(b.c==='szkola'||b.c==='rut'||b.c==='kal'?'':'<button type="button" class="cck'+(y0?' y':'')+'" data-c="'+h(b.id)+'" aria-label="'+(y0?'Odznacz':'Oznacz jako zrobione')+': '+h(b.t)+'">✓</button>')+'</div>'}).join('')+(i===w.ti&&w.nowM>=a&&w.nowM<=H1*60?'<i class="cn" style="top:'+y(w.nowM)+'%"></i>':'')+'</div>'}).join('');
return '<div class="cal" style="--h:'+hrs.length+'"><div class="chs"><span></span>'+heads+'</div><div class="cg"><div class="chr">'+hrs.map(x=>'<span>'+x+':00</span>').join('')+'</div>'+cols+'</div></div>'}
function weekView(){if(DESK.matches)return ['',calView()+'<h2 class="h2s">Cele tygodnia</h2>'+goalsHtml()];const w=W(),dn=doneSet();
const rows='<div class="wk">'+DS.map((d,i)=>'<button type="button" class="wr'+(i===w.ti?' td':'')+'" data-w="'+i+'"><span><b>'+d+'</b>'+dOf(w.mon,i).getDate()+'.'+String(dOf(w.mon,i).getMonth()+1).padStart(2,'0')+'</span>'+scale(ofK(i),i===w.ti?w.nowM:null)+'</button>').join('')+'</div>';
return ['<div style="margin-top:14px">'+rows+'</div><div style="margin-left:64px">'+ticks+'</div>','<h2 style="margin:0 0 8px;font-size:18px">Cele tygodnia</h2>'+goalsHtml()]}
let goNow=true;
function render(){header();const v=view==='day'?dayView():weekView();$('top').innerHTML=v[0];$('view').innerHTML=view==='day'&&DESK.matches?'<div class="cols"><div>'+v[1]+'</div><aside><h2 class="h2s">Cele tygodnia</h2>'+goalsHtml()+'</aside></div>':v[1];document.body.dataset.view=view;if(view==='day'&&goNow){goNow=false;const n=document.getElementById('nx');$('view').scrollTop=n?Math.max(0,n.offsetTop-6):0}}
function setSt(t,c){const e=$('st');e.textContent=t||'';e.className='st'+(c?' '+c:'')}
function save(){remScr();const k=W().key;Object.keys(S.done).sort().slice(0,-2).forEach(x=>{if(x!==k)delete S.done[x]});window.MZ.changed(S)}
function toggle(id){const k=W().key,a=S.done[k]||[],i=a.indexOf(id);if(i<0)a.push(id);else a.splice(i,1);S.done[k]=a;render();save()}
$('fTr').innerHTML=['bus','car','bike','walk','none'].map(k=>'<option value="'+k+'">'+TRN[k]+'</option>').join('');$('fTr').addEventListener('change',()=>{const md=$('fTr').value,b=S.blocks.find(x=>x.id===edit)||{p:$('fP').value};$('fTt').disabled=md==='none';$('fTt').value=md==='none'?'':ttOf(Object.assign({},b,{p:$('fP').value,d:+$('fD').value}),md)});
function ttOf(b,md){const r=b.id&&b.p&&okT(b.s)&&okT(b.e)?trv(Object.assign({},b,{tr:md})):null;return r?r.t:((b.tm&&b.tm[md])??TTd(b.p,dayLoc(b.d))[md])}
$('fC').innerHTML=ORD.map(k=>'<option value="'+k+'">'+CAT[k][0]+'</option>').join('');
$('fD').innerHTML=DN.map((d,i)=>'<option value="'+i+'">'+d+'</option>').join('');
function open(id){edit=id;delArm=false;const b=S.blocks.find(x=>x.id===id)||{t:'',c:'nauka',d:sel,s:'17:00',e:'18:00',p:'',n:''};
$('fH').textContent=id?'Edytuj':'Nowe zajęcia';$('fT').value=b.t;$('fC').value=CAT[b.c]?b.c:'nauka';$('fD').value=b.d;$('fS').value=b.s;$('fE').value=b.e;$('fP').value=b.p||'';$('fN').value=b.n||'';$('fTr').value=b.p?(b.tr||'bus'):'none';{const md=$('fTr').value;$('fTt').value=md==='none'?'':ttOf(b,md);$('fTt').disabled=md==='none'};$('fM').textContent='';$('fQ').value='';$('fQw').hidden=!!id;
$('fR').style.display=id&&!BID.has(id)?'':'none';$('fR').textContent='Usuń';$('sh').classList.add('op');if(!id)setTimeout(()=>$('fQ').focus(),50)}
$('fQ').addEventListener('input',()=>{const r=window.MZ.parse($('fQ').value,sel,W().ti);if(!r)return;if(r.t)$('fT').value=r.t;$('fC').value=r.c;$('fD').value=r.d;if(r.s){$('fS').value=r.s;$('fE').value=r.e}});
function close(){$('sh').classList.remove('op');edit=null}
$('f').addEventListener('submit',e=>{e.preventDefault();const t=$('fT').value.trim(),s=$('fS').value,en=$('fE').value;
if(!t){$('fM').textContent='Wpisz nazwę.';return}if(!okT(s)||!okT(en)||m(en)<=m(s)){$('fM').textContent='Godzina końca musi być po godzinie startu.';return}
const v={t,c:$('fC').value,d:+$('fD').value,s,e:en,p:$('fP').value.trim(),n:$('fN').value.trim()};{const md=$('fTr').value,ob=S.blocks.find(x=>x.id===edit)||{};v.tr=md;v.tm=Object.assign({},ob.tm||{});if(md!=='none'){const tt=parseInt($('fTt').value,10),df=ttOf(Object.assign({},ob,v,{tm:{}}),md);if(tt>=0&&(tt!==df||v.tm[md]!=null))v.tm[md]=tt}}
{const cl=clash(S.blocks.filter(x=>x.id!==edit).concat([Object.assign({id:edit||'nowy',x:(S.blocks.find(x=>x.id===edit)||{}).x},v)]));if(cl){$('fM').textContent='Nakłada się: '+clashTxt(cl)+'. Zmień godziny.';return}}
if(edit){Object.assign(S.blocks.find(x=>x.id===edit),v)}else{S.blocks.push(Object.assign({id:'b'+Date.now().toString(36)},v))}
sel=v.d;close();render();save()});
$('fX').addEventListener('click',close);
$('sh').addEventListener('click',e=>{if(e.target.id==='sh')close()});
$('fR').addEventListener('click',()=>{if(!delArm){delArm=true;$('fR').textContent='Na pewno usunąć?';return}
S.blocks=S.blocks.filter(x=>x.id!==edit);Object.values(S.done).forEach(a=>{const i=a.indexOf(edit);if(i>=0)a.splice(i,1)});close();render();save()});
$('bD').addEventListener('click',()=>setView('day'));
$('bW').addEventListener('click',()=>setView('week'));
$('bA').addEventListener('click',()=>open(null));
const onTap=e=>{const t=e.target.closest('button');if(!t)return;
if(t.dataset.loc!=null){const k=W().key,d=+t.dataset.loc;S.at=S.at||{};const a=S.at[k]||[];const i=a.indexOf(d);if(i<0)a.push(d);else a.splice(i,1);S.at={[k]:a};render();const cl=clash(S.blocks);setSt(cl?'Uwaga, dojazd nachodzi: '+clashTxt(cl):'Start dnia: '+U.starty[dayLoc(d)].opis,cl?'err':'');save();return}
if(t.dataset.tr){const b=S.blocks.find(x=>x.id===t.dataset.tr);if(b){const i=TRM.indexOf(b.tr||'bus');b.tr=TRM[(i+1)%TRM.length];render();const cl=clash(S.blocks);setSt(cl?'Uwaga, dojazd nachodzi: '+clashTxt(cl):'Dojazd: '+TRN[b.tr],cl?'err':'');save()}return}
if(t.dataset.d!=null){sel=+t.dataset.d;goNow=true;render()}else if(t.dataset.w!=null){sel=+t.dataset.w;setView('day')}
else if(t.dataset.c){toggle(t.dataset.c)}else if(t.dataset.e&&t.dataset.e.startsWith('kal')){setSt('To wydarzenie jest z Kalendarza Apple. Zmień je tam.')}else if(t.dataset.e){open(t.dataset.e)}};$('view').addEventListener('click',onTap);
// Kliknięcie w puste miejsce kalendarza: nowe zajęcia o tej godzinie
$('view').addEventListener('click',e=>{const c=e.target;if(!c.dataset||c.dataset.col==null)return;const q=c.getBoundingClientRect(),n=+c.closest('.cal').style.getPropertyValue('--h'),a=(24-n)*60,x=Math.min(1380,Math.floor((a+(e.clientY-q.top)/q.height*n*60)/30)*30);sel=+c.dataset.col;open(null);$('fD').value=sel;$('fS').value=hm2(x);$('fE').value=hm2(Math.min(1439,x+60))});$('top').addEventListener('click',onTap);
let tY=0;document.addEventListener('touchstart',e=>{tY=e.touches[0].clientY},{passive:true});
document.addEventListener('touchmove',e=>{if(e.touches.length>1)return;const sc=e.target.closest?e.target.closest('.scr,.sheet form'):null;if(!sc){e.preventDefault();return}
const dy=e.touches[0].clientY-tY,top=sc.scrollTop<=0,bot=sc.scrollTop+sc.clientHeight>=sc.scrollHeight-1;if(sc.scrollHeight<=sc.clientHeight+1||(top&&dy>0)||(bot&&dy<0))e.preventDefault()},{passive:false});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){close();}});
const GYM=U.trening.zakladki,GN=U.trening.zasady,PROG_D=U.trening.progresData,PROG=U.trening.progres,HOW=U.trening.opisy;
let scr='hub',gt=null;
const ymd=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const GT=id=>GYM.find(g=>g.id===id)||GYM[0];
function gS_(){if(!S.gym||typeof S.gym!=='object')S.gym={};const G=S.gym;if(!G.w||typeof G.w!=='object')G.w={};if(!Array.isArray(G.c))G.c=[];const t=ymd(new Date());if(G.d!==t){G.d=t;G.c=[]}return G}
function todayW(){const n=new Date(),d=(n.getDay()+6)%7;const sp=S.blocks.filter(b=>on(b)&&b.c==='sport'&&okT(b.s)).sort((a,b)=>a.d-b.d||m(a.s)-m(b.s));const days=[...new Set(sp.map(b=>b.d))],i=days.indexOf(d);if(i>=0)return{id:i%2?'B':'A',at:sp.find(b=>b.d===d).s};const H={1:'D1',5:'D1',3:'D2',6:'D2'};return H[d]?{id:H[d]}:null}
const SV2=SV.replace(/18/g,'26');
const ICAL=SV2+`<rect x='3' y='5' width='18' height='16' rx='3'/><path d='M3 10h18M8 3v4M16 3v4'/></svg>`;
const IDB=SV2+`<path d='M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11'/></svg>`;
const IWWW=SV2+`<rect x='3' y='4' width='18' height='16' rx='3'/><path d='M3 9h18M7 14h6'/></svg>`;
const STR=window.MZ.stronyUI({$,h,DN,MN});
function remScr(){try{localStorage.setItem('moje-zycie-ekran',JSON.stringify({s:scr,gt,t:Date.now()}))}catch(e){}}
function show(s){scr=s;document.body.dataset.scr=s;remScr();$('hub').hidden=s!=='hub';$('gym').hidden=s!=='silownia';$('wat').hidden=s!=='woda';$('str').hidden=s!=='strony';if(s==='hub')hubR();else if(s==='strony'){STR.wejdz()}else if(s==='woda'){watR();$('wV').scrollTop=0}else if(s==='silownia'){if(!gt){const t=todayW();gt=t?t.id:'A'}gymR();$('gV').scrollTop=0}else{goNow=true;render()}}
function hubR(){const n=new Date(),d=(n.getDay()+6)%7,nm=n.getHours()*60+n.getMinutes();$('hS').textContent=DN[d]+', '+n.getDate()+' '+MN[n.getMonth()];
const nx=ofK(d).find(b=>b.c!=='rut'&&m(b.e)>nm),t=todayW(),dn=doneSet(),pl=S.blocks.filter(b=>on(b)&&b.c!=='szkola'&&b.c!=='rut');
const T=[{s:'tydzien',k:'--szk',t:'Tydzień',p:nx?(m(nx.s)<=nm?'Teraz: ':'Następne: ')+nx.t+' · '+nx.s:'Na dziś koniec planu',q:'Zrobione '+pl.filter(b=>dn.has(b.id)).length+'/'+pl.length+' w tym tygodniu',i:ICAL},{s:'silownia',k:'--spo',t:'Siłownia',p:t?'Dziś: '+GT(t.id).t+(t.at?' · '+t.at:''):(of(d).some(b=>b.c==='basen')?'Dziś basen, bez treningu':'Dziś bez treningu'),q:'Siłownia A i B, Dom 1 i 2, kolano',i:IDB},(()=>{const A_=wa();return{s:'woda',k:'--wod',t:'Woda',p:'Dziś: '+A_.n+'/'+A_.g+' '+szk(A_.g)+' · '+lit(A_.n*A_.ml),q:A_.n>=A_.g?'Cel na dziś zrobiony':'Do celu: '+lit((A_.g-A_.n)*A_.ml),i:IDROP}})(),Object.assign({s:'strony',k:'--str',t:'Strony',i:IWWW},STR.kafel())];
const rest=ofK(d).filter(b=>m(b.e)>nm&&b.c!=='rut').slice(0,DESK.matches?8:4);
const dalej=`<h2 class='h2s'>Dalej dziś</h2>`+(rest.length?`<div class='nxl'>`+rest.map(b=>`<button type='button' data-go='tydzien' style='--k:${kv(b.c)}'><b>${b.s}</b><span>${h(b.t)}${b.p?`<small>${h(b.p)}</small>`:''}</span></button>`).join('')+`</div>`:`<p class='empty'>Na dziś to wszystko.</p>`);
$('hV').innerHTML=`<div class='tiles'>`+T.map(x=>`<button type='button' class='tile' data-go='${x.s}' style='--k:var(${x.k})'><span class='ic'>${x.i}</span><span><span class='tt'>${h(x.t)}</span><span class='tp'>${h(x.p)}</span><span class='tp'>${h(x.q)}</span></span><span class='ar'>›</span></button>`).join('')+`</div>`+(DESK.matches?`<div class='cols'><div>${dalej}</div><aside><h2 class='h2s'>Cele tygodnia</h2>${goalsHtml()}</aside></div>`:dalej)+kalHtml()}
function gymR(){const G=gS_(),g=GT(gt),t=todayW(),c=new Set(G.c),k=`--k:var(${g.k})`,nd=g.x.filter(e=>c.has(e[0])).length;
$('gS').textContent=t?'Dziś: '+GT(t.id).t+(t.at?' · '+t.at:''):'Dziś bez treningu';
$('gT').innerHTML=GYM.map(x=>`<button type='button' data-gt='${x.id}' class='${x.id===gt?'on ':''}${t&&t.id===x.id?'td':''}'>${x.tab}</button>`).join('');
$('gV').innerHTML=`<div class='gh'><h2>${h(g.t)}</h2><span>${nd}/${g.x.length}</span></div><p class='gi'>${h(g.w)} · progres z ${PROG_D}</p><div class='gp' style='${k}'><i style='width:${nd/g.x.length*100}%'></i></div><div class='exs'>`+g.x.map(e=>{const y=c.has(e[0]);return `<div class='ex${y?' dn':''}' style='${k}'><div><h3>${h(e[1])}</h3><p class='sr'>${h(e[2])}</p>${HOW[e[0]]?`<p class='hw'>${h(HOW[e[0]])}</p>`:''}${PROG[e[0]]?`<p class='pr'>Ostatnio: ${h(PROG[e[0]][0])}</p><p class='pr nx'>Następnym razem: ${h(PROG[e[0]][1])}</p>`:''}${e[3]?`<input id='gw-${e[0]}' data-gw='${e[0]}' value='${h(G.w[e[0]]||'')}' placeholder='${e[3]==='w'?'Dziś: ciężar × powtórzenia':'Dziś: wynik, np. 6 powt.'}' maxlength='30' autocomplete='off' enterkeyhint='done' aria-label='Zapis: ${h(e[1])}'>`:''}</div><button type='button' class='ck${y?' y':''}' data-gc='${e[0]}' aria-label='${y?'Odznacz':'Zrobione'}: ${h(e[1])}'>✓</button></div>`}).join('')+`</div><ul class='gn' style='${k}'>`+GN[g.n].map(x=>`<li>${h(x)}</li>`).join('')+`</ul>`}
const WML=[200,250,300,330,400,500];
const IDROP=SV2+`<path d='M12 3s-6.5 6.8-6.5 11.5a6.5 6.5 0 0 0 13 0C18.5 9.8 12 3 12 3z'/><path d='M9 15a3 3 0 0 0 3 3'/></svg>`;
const lit=x=>(Math.round(x/10)/100).toLocaleString('pl-PL',{maximumFractionDigits:2})+' l';
const szk=x=>x===1?'szklanka':(x%10>=2&&x%10<=4&&(x%100<10||x%100>=20))?'szklanki':'szklanek';
const GLS=f=>`<svg viewBox='0 0 24 32' width='30' height='40' aria-hidden='true'>${f?`<path d='M3.7 10h16.6l-1.7 18a1.8 1.8 0 0 1-1.8 1.6H7.2a1.8 1.8 0 0 1-1.8-1.6z' fill='currentColor' opacity='.85'/>`:''}<path d='M2.5 3h19l-2.3 25.3a2 2 0 0 1-2 1.7H6.8a2 2 0 0 1-2-1.7z' fill='none' stroke='currentColor' stroke-width='1.8' stroke-linejoin='round'/></svg>`;
function wa(){if(!S.wat||typeof S.wat!=='object')S.wat={};const A_=S.wat;if(!(A_.g>=1&&A_.g<=30))A_.g=8;A_.ml=Math.round(+A_.ml);if(!(A_.ml>=50&&A_.ml<=1000))A_.ml=300;if(A_.mv!==2){A_.ml=300;A_.mv=2;if(A_.d)A_.h[A_.d]=(A_.n|0)*300}if(!A_.h||typeof A_.h!=='object')A_.h={};if(!Array.isArray(A_.t))A_.t=[];const t=ymd(new Date());if(A_.d!==t){A_.d=t;A_.n=0;A_.t=[]}A_.n=Math.max(0,A_.n|0);return A_}
function wSet(n){const A_=wa(),dt=new Date();n=Math.max(0,Math.min(40,n));const hm=hm2(dt.getHours()*60+dt.getMinutes());while(A_.t.length<n)A_.t.push(hm);A_.t.length=n;A_.n=n;A_.h[A_.d]=n*A_.ml;Object.keys(A_.h).sort().slice(0,-14).forEach(k=>delete A_.h[k]);watR();save()}
function watR(){const A_=wa(),n=A_.n,g=A_.g,tot=n*A_.ml,gm=g*A_.ml,N=Math.max(g,n),now=new Date(),days=[];for(let i=6;i>=0;i--)days.push(new Date(now.getFullYear(),now.getMonth(),now.getDate()-i));
$('wS').innerHTML=n>=g?'<b>Cel na dziś zrobiony</b>':'Do celu: '+(g-n)+' '+szk(g-n)+' · '+lit(gm-tot);
$('wV').innerHTML=`<div class='wcols'><div><div class='wbig' style='--k:var(--wod)'><div class='wn'><b>${n}</b><span>/ ${g} ${szk(g)}</span></div><p>${lit(tot)} z ${lit(gm)}${A_.t.length?' · ostatnia o '+A_.t[A_.t.length-1]:''}</p><div class='gp'><i style='width:${Math.min(100,tot/gm*100)}%'></i></div></div>`
+`<div class='wg'>`+Array.from({length:N},(_,i)=>`<button type='button' class='gl${i<n?' y':''}' data-wn='${i}' aria-label='${i<n?'Wypita':'Pusta'} szklanka ${i+1}'>${GLS(i<n)}<small>${i<n&&A_.t[i]?A_.t[i]:i+1}</small></button>`).join('')+`</div>`
+`<div class='btns'><button type='button' class='sec' data-wa='-1'${n?'':' disabled'}>− Cofnij</button><button type='button' class='pri' data-wa='1'>+ Szklanka</button></div>`
+`</div><div><h2 style='font-size:18px;margin:22px 0 8px'>Ostatnie 7 dni</h2><div class='wh'>`+days.map(d=>{const key=ymd(d),v=key===A_.d?tot:(A_.h[key]||0),p=Math.min(100,v/gm*100);return `<div class='${key===A_.d?'td':''}'><span class='wb'><i style='height:${p}%;${v>=gm?'':'opacity:.55'}'></i></span><small>${DS[(d.getDay()+6)%7]}</small><small>${v?lit(v).replace(' l',''):'–'}</small></div>`}).join('')+`</div>`
+`<h2 style='font-size:18px;margin:22px 0 8px'>Ustawienia</h2><div class='wset'><div class='wrw'><span>Cel na dzień</span><div class='stp'><button type='button' data-wg='-1' aria-label='Mniej szklanek'>−</button><b>${g} ${szk(g)}</b><button type='button' data-wg='1' aria-label='Więcej szklanek'>+</button></div></div><div class='wrw'><span>Pojemność szklanki</span><span class='wml'><input id='wMl' type='number' inputmode='numeric' min='50' max='1000' step='5' value='${A_.ml}' enterkeyhint='done' aria-label='Pojemność szklanki w ml'> ml</span></div><p class='gi' style='margin:8px 0 0'>Razem ${lit(gm)} dziennie. Licznik zeruje się o północy.</p></div></div></div>`}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const D=b.dataset;if(D.hub){show('hub')}else if(D.go){show(D.go)}else if(D.wn!=null){const A_=wa(),i=+D.wn;wSet(i===A_.n-1?i:i+1)}else if(D.wa){wSet(wa().n+(+D.wa))}else if(D.wg){const A_=wa();A_.g=Math.max(1,Math.min(30,A_.g+(+D.wg)));watR();save()}else if(D.gt){gt=D.gt;remScr();gymR();$('gV').scrollTop=0}else if(D.gc){const G=gS_(),i=G.c.indexOf(D.gc);if(i<0)G.c.push(D.gc);else G.c.splice(i,1);gymR();save()}});
document.addEventListener('change',e=>{if(e.target.id==='wMl'){const A_=wa(),v=Math.round(+e.target.value);if(!(v>=50&&v<=1000)){e.target.value=A_.ml;return}A_.ml=v;A_.h[A_.d]=A_.n*A_.ml;watR();save();return}const k=e.target.dataset&&e.target.dataset.gw;if(!k)return;const G=gS_(),v=e.target.value.trim().slice(0,30);if(v)G.w[k]=v;else delete G.w[k];save()});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target&&(e.target.id==='wMl'||(e.target.dataset&&e.target.dataset.gw)))e.target.blur()});
render();{let st='hub';try{const x=JSON.parse(localStorage.getItem('moje-zycie-ekran')||'null');if(x&&Date.now()-x.t<36e5&&['hub','tydzien','silownia','woda','strony'].includes(x.s)){st=x.s;if(x.gt&&GYM.some(g=>g.id===x.gt))gt=x.gt}}catch(e){}show(st)}
const typing=()=>{const a=document.activeElement;return $('sh').classList.contains('op')||STR.otwarty()||!!(a&&/^(INPUT|SELECT|TEXTAREA)$/.test(a.tagName))};
const redraw=()=>{render();if(scr==='hub')hubR();else if(scr==='woda')watR();else if(scr==='silownia')gymR();else if(scr==='strony')STR.draw()};
DESK.addEventListener('change',redraw);
window.MZ.ui={typing,replace(n){S=n;base();roll();redraw()},kal(){if(!typing())redraw()},strony(){if(scr==='strony')STR.draw();else if(scr==='hub')hubR()},status(t,c){setSt(t,c);['hSt','sSt'].forEach(i=>{const e=$(i);e.textContent=t;e.className='st'+(c?' '+c:'')})}};
['hK','sK'].forEach(i=>$(i).addEventListener('click',()=>window.MZ.setup()));
// Nowy dzień: przeskakuje na dzisiaj, także po uśpieniu urządzenia lub powrocie do okna
let dayNow=ymd(new Date()),tiNow=W().ti,minNow='';
const tick=()=>{const n=new Date(),mk=ymd(n)+n.getHours()+':'+n.getMinutes();if(mk===minNow||$('sh').classList.contains('op'))return;minNow=mk;
const t=W().ti;if(ymd(n)!==dayNow||t!==tiNow){dayNow=ymd(n);tiNow=t;if(scr==='strony')STR.draw();sel=Math.max(0,t);goNow=true;gt=null;if(scr==='silownia'){const x=todayW();gt=x?x.id:'A'}}
const r=roll();if(r||!$('sh').classList.contains('op'))render();if(scr==='hub')hubR();else if(scr==='woda'&&!(document.activeElement&&document.activeElement.id==='wMl'))watR();else if(scr==='silownia'&&!(document.activeElement&&document.activeElement.dataset&&document.activeElement.dataset.gw))gymR()};
setInterval(tick,5000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)tick()});['focus','pageshow'].forEach(e=>addEventListener(e,tick));
};
