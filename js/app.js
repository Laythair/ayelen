/* Ayelen lernt Deutsch. Todo funciona sin cuenta y sin servidor: el progreso queda en este teléfono (localStorage, KEY).
   No cambiar KEY, ni el orden de LESSONS y BANK: las claves L<lección>-<ejercicio> y B<n> están en el progreso guardado. */
{
const L=window.LESSONS||[],B=window.BANK||[],SND=window.SOUNDS||[],MOT=window.MOTIV||[],GL=window.GLOSS||{},PATH=window.PATH||[],TR=window.TRICKS||[],SOS=window.SOS||[];
const $=id=>document.getElementById(id),V=t=>$('v-'+t);
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0'),ymd=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const parse=s=>{const[a,b,c]=s.split('-').map(Number);return new Date(a,b-1,c)};
const today=()=>ymd(new Date()),addDays=(s,n)=>{const d=parse(s);d.setDate(d.getDate()+n);return ymd(d)};
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a},rnd=a=>a[Math.floor(Math.random()*a.length)];
const strip=w=>w.replace(/[¿?¡!.,;:()"«»„“”…—–]/g,'');
const GOAL=150,BOX=[1,3,7,14,30],ROUND=10;
const LVL=[[0,'Recién llegada'],[400,'Sobreviviente de la Bäckerei'],[1200,'Domadora de la Deutsche Bahn'],[2500,'Le ganó al Bürgeramt'],[4500,'Reina del Dativ'],[7000,'Más alemana que el Pumpernickel']];
const TAGS={pf:'Perfekt: haben/sein',pt:'Pasado: war/hatte',ar:'der / die / das',ka:'Casos: den/dem',wo:'Orden de palabras',mv:'Verbos modales',pr:'mich / mir',ti:'Horas, fechas y números',vo:'Vocabulario',so:'Sonidos',oi:'Entender de oído'};
const INS={m:['Elegí la opción correcta','Wähle die richtige Antwort'],w:['Escribí la palabra que falta','Schreib das fehlende Wort'],o:['Tocá las palabras en el orden correcto','Tippe die Wörter in die richtige Reihenfolge'],e:['Hay un error: tocá la palabra equivocada','Ein Fehler: Tippe auf das falsche Wort'],l:['Escuchá y elegí lo que oíste','Hör zu und wähle, was du hörst'],h:['Escuchá. ¿Qué quiere decir?','Hör zu. Was bedeutet das?']};
const YES=[['Super!','¡Genial!'],['Sehr gut!','¡Muy bien!'],['Genau!','¡Exacto!'],['Perfekt!','¡Perfecto!'],['Toll!','¡Bárbaro!'],['Klasse!','¡Excelente!']];
const STEPS=['Escena','Truco','Palabras','Ejercicios','En voz alta'],STEPN=[0,1,2,3,5];   // 4 = terminada (así estaba guardado)

/* ---------- lo guardado ---------- */
const KEY='ayelen-deutsch-v1';
const DEF=()=>({start:today(),intro:false,xp:{},total:0,les:{},rev:{},tag:{},words:[],tr:{},slow:false,savedQ:[],say:{},lvl:1,snd:true,oneby:true});
let S=DEF(),canSave=true;try{const raw=localStorage.getItem(KEY);if(raw)S=Object.assign(DEF(),JSON.parse(raw))}catch(e){}
let RAW='',SY=null;   // RAW: lo último que guardó esta pestaña; SY: sincronización (js/sync.js)
function put(){try{localStorage.setItem(KEY,RAW=JSON.stringify(S))}catch(e){canSave=false}}
function save(){put();if(SY)SY.touch()}
save();

/* ---------- ejercicios ---------- */
const ITEMS={},FLAT=PATH.flatMap(p=>p.l);
L.forEach((l,i)=>l.ex.forEach((it,j)=>{ITEMS['L'+i+'-'+j]=Object.assign({},it,{key:'L'+i+'-'+j,li:i})}));
B.forEach((it,j)=>{ITEMS['B'+j]=Object.assign({},it,{key:'B'+j,li:-1})});
/* De oído: cada frase de las escenas, con tres significados para elegir. Clave H<lección>-<línea> */
const noPar=t=>t.replace(/\s*\(.*?\)$/,'');
L.forEach((l,i)=>{const c=l.d.map((x,j)=>j).filter(j=>l.d[j][1].length>14&&l.d[j][1].length<90&&!/\(/.test(l.d[j][2]));c.forEach((j,n)=>{if(c.length<4)return;const[,de,es]=l.d[j];ITEMS['H'+i+'-'+j]={k:'h',t:'oi',key:'H'+i+'-'+j,li:i,s:de,o:[es,l.d[c[(n+2)%c.length]][2],l.d[c[(n+3)%c.length]][2]],w:'Si no la agarraste, escuchala despacio y leela a la vez.',tr:es}})});
if(ITEMS['L0-7'])ITEMS['L0-7'].alt=['Können Sie um elf Uhr heute kommen?'];
const doneN=()=>FLAT.filter(i=>(S.les[i]||{}).done).length;
const gm=it=>it.li>=0?!!L[it.li].tip.de:doneN()>=17;
/* ¿Te entienden igual con ese error? Casi siempre sí: artículos, casos, haben/sein y orden. No, si cambia el significado. */
const NOU=['L7-3','L8-5','L9-5','L12-2','B23'];
const clear=it=>it.u!=null?!!it.u:!NOU.includes(it.key)&&(/^(pf|ar|ka|pr|pt)$/.test(it.t)||it.t==='wo');
/* Frases para decir en voz alta: las de Ayelen en cada escena. Clave D<lección>-<línea> */
const sayOf=i=>{const l=L[i];return (l.say||l.d.map((x,j)=>j).filter(j=>/^(Ayelen|Sofía)$/.test(l.d[j][0])&&l.d[j][1].length<95)).slice(0,4)};

/* Si la línea es larga, se dice solo la última parte (o las dos últimas si son cortas) */
const cut=t=>{const o=[];let q='';t.split(' ').forEach((w,i,a)=>{q+=(q?' ':'')+w;const x=a[i+1];if(x&&/[.?!…]$/.test(w)&&!/(^Dr|\d)\.$/.test(w)&&/^[¿¡„«]*[A-ZÁÉÍÓÚÄÖÜ]/.test(x)){o.push(q);q=''}});if(q)o.push(q);return o};
function sayText(i,j){const[,de,e]=L[i].d[j],es=noPar(e),a=cut(de),b=cut(es);if(de.length<=62||a.length<2||a.length!==b.length)return [de,es];const two=a.slice(-2).join(' ');return a.length>2&&two.length<=62?[two,b.slice(-2).join(' ')]:[a.at(-1),b.at(-1)]}

/* ---------- diccionario: todo adentro, nada en línea ---------- */
const LEX={};for(const k in GL)LEX[k]=typeof GL[k]==='string'?{es:GL[k]}:GL[k];
L.forEach(l=>l.v.forEach(([w,pl,es])=>{const m=/^(der|die|das) (.+)$/.exec(w);
  if(m){const e={es,note:w+(pl?' · plural: '+pl:'')};LEX[m[2].toLowerCase()]=e;LEX[w.toLowerCase()]=e;const p=/^die (.+)$/.exec(pl);if(p&&!LEX[p[1].toLowerCase()])LEX[p[1].toLowerCase()]={es:es+' (plural)',note:w+' · plural: '+pl}}
  else{const k=strip(w).toLowerCase(),v=/^(hat|ist) /.test(pl);LEX[k]={es,note:pl?(v?'Pasado (Perfekt): '+pl:pl):''};
    if(v){const p=pl.split(' ').pop().toLowerCase();if(!LEX[p])LEX[p]={es:es+' (participio de «'+w+'»)',note:'Perfekt: '+pl}}}}));
const look=ph=>{const k=ph.toLowerCase();if(LEX[k])return LEX[k];const ws=ph.split(' ');if(ws.length<2)return null;
  const parts=ws.map(w=>{const h=LEX[w.toLowerCase()];return h?w+' = '+h.es:w});return {es:'',note:parts.join(' · ')}};

/* ---------- voz: grabaciones propias en audio/, un mp3 por lección; data/clips.js dice dónde empieza cada frase ---------- */
const AU=window.CLIPS||{},clip=t=>String(t).replace(/[„“”]/g,'').trim(),has=t=>{const k=clip(t);return k in AU?AU[k]:AU[k.toLowerCase()]};
const PK={},P=new Audio();let PN=0,PU='',PC=null,UNL=false,TICKER=0;P.preservesPitch=true;
const load=n=>PK[n]||(PK[n]=fetch('audio/'+n+'.mp3').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).catch(()=>{delete PK[n];return null}));
const SIL='data:audio/wav;base64,UklGRigAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQQAAAAAAAAA';
const snd=()=>S.snd&&Object.keys(AU).length>0;
/* iPhone solo deja sonar lo que nace de un toque: el primer toque destraba el reproductor */
function unlock(){if(!UNL){UNL=true;PC=null;P.src=SIL;P.play().catch(()=>{UNL=false})}}
function hush(){PN++;clearInterval(TICKER);P.pause();unfollow();if(SCN)SCN.on=false;marks(null);plDraw()}
/* La burbuja: sigue la palabra que se está diciendo. c[4] = segundo en que empieza cada palabra */
let FOL=null;
function follow(sp,c){unfollow();const t=c[4],ws=sp?[...sp.querySelectorAll('.tw')]:[];if(!t||!ws.length||ws.length!==t.length)return;const p=document.createElement('i');p.className='pill';p.setAttribute('aria-hidden','true');sp.classList.add('fol');sp.prepend(p);const o=p.getBoundingClientRect(),z=ws[0].getBoundingClientRect();FOL={sp,p,ws,t,k:-1,y:null,dx:z.left-o.left,dy:z.top-o.top}}
function unfollow(){if(FOL){FOL.p.remove();FOL.sp.classList.remove('fol');FOL=null}}
function bubble(now,a){const f=FOL;if(!f)return;let k=-1;for(let i=0;i<f.t.length&&f.t[i]<=now+.05;i++)if(f.t[i]>=a-.06)k=i;if(k===f.k)return;f.k=k;if(k<0){f.p.style.opacity=0;f.y=null;return}
  const q=f.ws[k].getClientRects()[0],z=f.ws[0].getBoundingClientRect(),x=q.left-z.left+f.dx-4,y=q.top-z.top+f.dy;f.p.classList.toggle('jump',f.y===null||Math.abs(f.y-y)>6);f.y=y;f.p.style.cssText=`opacity:1;width:${q.width+8}px;height:${q.height}px;transform:translate(${x}px,${y}px)`}
const spanOf=(b,t)=>{for(let e=b;e&&e!==document.body;e=e.parentElement){const s=[...e.querySelectorAll('span[lang=de]')].find(x=>x.textContent===t&&x.querySelector('.tw'));if(s)return s}return null};
/* Toca el pedazo [a,b] (en segundos) de una grabación; end() se llama al llegar al final */
async function playClip(c,a,b,slow,end){const n=++PN;clearInterval(TICKER);const buf=await load(c[0]);if(n!==PN)return;if(!buf){hush();toast('No se pudo cargar el audio. Fijate si hay internet.');return}
  if(PC!==c){PC=c;if(PU)URL.revokeObjectURL(PU);PU=URL.createObjectURL(new Blob([buf.slice(c[1],c[1]+c[2])],{type:'audio/mpeg'}));P.src=PU}
  if(a>0&&P.readyState<1)await new Promise(r=>{P.addEventListener('loadedmetadata',r,{once:true});P.addEventListener('error',r,{once:true});P.load()});if(n!==PN)return;
  if(a>0||P.currentTime>0)P.currentTime=a;P.defaultPlaybackRate=P.playbackRate=slow?.72:1;
  const fin=()=>{if(n!==PN)return;clearInterval(TICKER);end()};P.onended=fin;P.play().catch(()=>{if(n===PN)hush()});
  if(b!=null||FOL)TICKER=setInterval(()=>{if(n!==PN)return clearInterval(TICKER);bubble(P.currentTime,a);if(b!=null&&P.currentTime>=b){P.pause();fin()}},30)}
/* Un botón suelto: tocarlo otra vez lo frena */
let CUR='';
function say(t,slow,btn){const id=t+(slow?'|1':'');if(CUR===id){hush();return}hush();const c=has(t);if(!c)return;unlock();marks(id);follow(spanOf(btn,t),c);playClip(c,0,null,slow,()=>hush())}
function marks(id){CUR=id||'';document.querySelectorAll('[data-a=say]').forEach(b=>{const on=!!id&&b.dataset.t+(b.dataset.slow?'|1':'')===id;if(b.classList.contains('on')!==on){b.classList.toggle('on',on);const w=b.querySelector('i');if(w){w.textContent=on?'Parar':w.dataset.w}else b.setAttribute('aria-label',on?'Parar':'Escuchar')}})}

/* ---------- la escena, frase por frase ---------- */
let SCN=null;
function scOpen(j){hush();unlock();const seg=[];L[selL].d.forEach((x,j)=>{const c=has(x[1]);if(!c)return;const m=c[3]||[];for(let k=0;k<=m.length;k++)seg.push({j,k,n:m.length+1,c,a:k?m[k-1]:0,b:m[k]})});if(!seg.length)return;SCN={seg,i:Math.max(0,seg.findIndex(g=>g.j===j)),on:false,end:false};scPlay()}
function scPlay(){const g=SCN.seg[SCN.i];SCN.on=true;SCN.end=false;plDraw(true);const nx=SCN.seg[SCN.i+1];
  const end=()=>{if(!SCN)return;if(S.oneby||!nx){SCN.on=false;SCN.end=!nx;SCN.wait=!!nx;PN++;plDraw();return}SCN.i++;if(nx.c===g.c)scPlay();else{const n=++PN;plDraw(true);setTimeout(()=>{if(n===PN&&SCN&&SCN.on)scPlay()},380)}};
  playClip(g.c,g.a,g.b,S.slow,end)}
function scMain(){if(SCN.on){hush();SCN.wait=false;plDraw();return}if(SCN.end)SCN.i=0;else if(SCN.wait)SCN.i++;SCN.wait=false;scPlay()}
function scClose(){hush();SCN=null;plDraw()}
function plDraw(see){const el=$('pl');if(!el)return;document.querySelectorAll('.line.cur').forEach(x=>x.classList.remove('cur'));document.querySelectorAll('.tw.now').forEach(x=>x.classList.remove('now'));el.hidden=!SCN;if(!SCN)return;const g=SCN.seg[SCN.i],d=L[selL].d[g.j],line=document.querySelectorAll('.talk .line')[g.j];
  if(line){line.classList.add('cur');const sp=line.querySelector('.de>span');if(!SCN.on)unfollow();else if(!FOL||FOL.sp!==sp)follow(sp,g.c);const ss=cut(d[1]),cnt=t=>t.split(' ').filter(w=>strip(w)).length;if(!g.c[4]&&ss.length===g.n&&g.n>1){const from=ss.slice(0,g.k).reduce((q,t)=>q+cnt(t),0),to=from+cnt(ss[g.k]);line.querySelectorAll('.de .tw').forEach((w,i)=>w.classList.toggle('now',i>=from&&i<to))}}
  const st=SCN.on?'on':SCN.end?'end':SCN.wait?'next':'go';
  if(el.dataset.k!==[st,S.oneby,S.slow].join()||!el.firstChild){el.dataset.k=[st,S.oneby,S.slow].join();el.innerHTML=`<p class="note" id="pln"></p><div class="row opc"><div class="seg" role="group" aria-label="Cómo escuchar"><button type="button" data-a="ploneby" data-v="1" class="${S.oneby?'on':''}" aria-pressed="${!!S.oneby}">Frase por frase</button><button type="button" data-a="ploneby" data-v="" class="${S.oneby?'':'on'}" aria-pressed="${!S.oneby}">De corrido</button></div><button class="say tog ${S.slow?'on':''}" type="button" data-a="plslow" aria-pressed="${!!S.slow}">Despacio</button></div>
  <div class="row"><button class="star" type="button" data-a="plclose" aria-label="Cerrar">${XX}</button><button class="star" type="button" data-a="plagain" aria-label="Repetir la frase">${AGAIN}</button><button class="go" type="button" data-a="plmain">${{on:STOP+'Parar',next:'Siguiente frase',go:'Seguir',end:'Otra vez desde el principio'}[st]}</button></div>`}
  $('pln').textContent=`Frase ${SCN.i+1} de ${SCN.seg.length} · ${d[0]}`;
  if(see&&line){const q=line.getBoundingClientRect(),top=64,bot=innerHeight-el.offsetHeight-12;if(q.top<top||q.bottom>bot)scrollBy({top:q.bottom>bot?Math.min(q.bottom-bot,q.top-top):q.top-top,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}}
function toast(t){const e=$('toast');e.textContent=t;e.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>e.hidden=true,4000)}
const SPK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8.500a5 5 0 0 1 0 7M18.500 6a8.500 8.500 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
const STOP='<svg class="stop" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6h12v12H6z" fill="currentColor"/></svg>',XX='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke-width="2.600" stroke-linecap="round"/></svg>',AGAIN='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5v5h5M5.500 10a7.500 7.500 0 1 1-1 4" stroke-width="2.400" stroke-linecap="round"/></svg>';
const sayB=(t,c='',w='Escuchar',slow)=>snd()&&has(t)?`<button class="say ${c}" type="button" data-a="say" ${slow?'data-slow="1"':''} data-t="${esc(t)}" ${w?'':'aria-label="Escuchar"'}>${SPK}${STOP}${w?`<i data-w="${esc(w)}">${w}</i>`:''}</button>`:'';

/* ---------- dibujos ---------- */
const mate=(m)=>`<path d="M64 34L86 4" stroke="#8d99a3" stroke-width="6" stroke-linecap="round"/><path d="M83 8l9-6" stroke="#5f6b75" stroke-width="7" stroke-linecap="round"/><path d="M24 34C6 58 6 112 50 112s44-54 26-78z" fill="#8a4b2d"/><path d="M62 34c16 26 12 62-14 77 44 1 46-53 28-77z" fill="#6f3820"/><ellipse cx="50" cy="34" rx="29" ry="9" fill="#dfe5ea"/><ellipse cx="50" cy="33" rx="23" ry="6" fill="#7c8a3e"/>${m==='ok'?'<path d="M32 67c3-6 9-6 12 0M56 67c3-6 9-6 12 0" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M38 77c4 13 20 13 24 0z" fill="#fff"/>':'<circle cx="38" cy="66" r="4.500" fill="#fff"/><circle cx="62" cy="66" r="4.500" fill="#fff"/>'+(m==='oops'?'<path d="M42 81c5 4 11 4 16 0" fill="none" stroke="#fff" stroke-width="3.600" stroke-linecap="round"/>':'<path d="M40 78c6 9 14 9 20 0" fill="none" stroke="#fff" stroke-width="3.600" stroke-linecap="round"/>')}<path d="M34 110h32v6H34z" fill="#4b2413"/>`;
const mateIcon=m=>`<svg viewBox="0 0 100 120" aria-hidden="true">${mate(m)}</svg>`;
const TERMO='<path d="M20 4h20v18H20z" fill="#33211a"/><path d="M14 22h32l6 18v95c0 4-3 7-7 7H15c-4 0-7-3-7-7V40z" fill="#eef3f6"/><path d="M38 22h8l6 18v95c0 4-3 7-7 7h-8z" fill="#c4d0d9"/><path d="M8 66h44v34H8z" fill="#5fa9dc"/><path d="M8 77.500h44v11H8z" fill="#fff"/><circle cx="30" cy="83" r="4" fill="#ffc23d"/>';
/* Pantalla grande (computadora, iPad acostado): dos columnas. En el teléfono no cambia nada. */
const MQ=matchMedia('(min-width:900px) and (min-height:560px)');
function scene(m='ask',lines=[],big,side=''){const t=lines.length?`<p class="globo ${m}">${lines.map(esc).join('<br>')}</p>`:'';
  return `<div class="scene ${big?'big':''}">${side}<svg viewBox="0 0 440 250" role="img" aria-label="Un mate y un termo sobre la mesa"><g class="lampara"><path d="M208-3000h4v3004h-4z" fill="#8d99a3"/><path d="M180 0h60l130 250H50z" style="fill:light-dark(#a9d4f2,#33434c)"/><path d="M190 0h40l16 20h-72z" fill="#ffc23d"/></g><path d="M-3000 176h6000v4000h-6000z" style="fill:var(--cloth)"/><path d="M-3000 176h6000v10h-6000z" style="fill:var(--edge)"/><g transform="translate(50 52) scale(1.200)">${TERMO}</g>${m==='oops'?`<ellipse cx="282" cy="226" rx="30" ry="7" fill="#7c8a3e"/><g transform="translate(136 96) rotate(58 64 110) scale(1.150)">${mate(m)}</g>`:`<g transform="translate(150 76)"><g class="${m==='ok'?'bob':''}"><g transform="scale(1.280)">${mate(m)}</g></g></g>`}</svg>${t}</div>`}
const TICK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.500l4.500 4.500L19 7" fill="none" stroke="currentColor" stroke-width="3.200" stroke-linecap="round" stroke-linejoin="round"/></svg>',CROSS='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="3.200" stroke-linecap="round"/></svg>',STAR='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.500l2.600 5.400 5.900.8-4.300 4.100 1 5.900-5.200-2.800-5.200 2.800 1-5.900L3.500 9.700l5.900-.8z"/></svg>';

/* ---------- alemán que se puede tocar ---------- */
const CTX={};let CN=0;
function deW(txt,es,full,fill){const ctx='c'+(CN++);CTX[ctx]={de:full||String(txt).replace(/___/g,'…'),es:es||''};
  return '<span lang="de">'+String(txt).split(' ').map(w=>{if(w.includes('___')){const[a,b]=w.split('___');return esc(a)+(fill?`<span class="fill">${esc(fill)}</span>`:'<span class="bl">&nbsp;</span>')+esc(b||'')}return strip(w)?`<span class="tw" data-ctx="${ctx}">${esc(w)}</span>`:esc(w)}).join(' ')+'</span>'}

/* ---------- puntos ---------- */
const level=x=>LVL.filter(v=>x>=v[0]).pop();
function addXP(n){const d=today();S.xp[d]=(S.xp[d]||0)+n;S.total=(S.total||0)+n;save()}
const daysN=()=>Object.values(S.xp).filter(v=>v>0).length;
const doneToday=()=>FLAT.some(i=>(S.les[i]||{}).done===today());
const numOf=i=>FLAT.indexOf(i)+1,chapOf=i=>PATH.find(p=>p.l.includes(i));
function nextL(){const o=S.cur;if(o!=null&&L[o]&&S.les[o]&&!S.les[o].done)return o;return FLAT.find(i=>!(S.les[i]||{}).done)}

/* ---------- inicio ---------- */
const ICO='ayelen-icono',askIcon=()=>{try{return /iPhone|iPad/.test(navigator.userAgent)&&!navigator.standalone&&!localStorage.getItem(ICO)}catch{return false}};
const iconTip=()=>askIcon()?'<div class="tip-ic"><img src="icons/logo.svg" alt=""><p><b>Ponela en tu pantalla de inicio.</b> En Safari, tocá Compartir y después «Agregar a inicio». Hacelo antes de empezar: el ícono guarda su propio progreso.</p><button class="lnk" type="button" data-a="noico">Ahora no</button></div>':'';
function inicio(){const x=S.xp[today()]||0,n=nextL(),l=L[n],d=doneToday(),dn=daysN(),begun=l&&S.les[n]&&(S.les[n].step||S.les[n].j),lv=level(S.total||0),nd=doneN();
  const seg=(k,v,t)=>`<button type="button" data-a="set" data-k="${k}" data-v="${v}" class="${String(S[k])===String(v)?'on':''}" aria-pressed="${String(S[k])===String(v)}">${t}</button>`;
  V('inicio').innerHTML=scene(d?'ok':'ask',['Hola,','Ayelen'],true)+`<div class="page home"><div class="g ga">
  <div class="today">${d||!l?`<h1>${l?'La lección de hoy ya está':'Terminaste las '+FLAT.length+' lecciones'}</h1><p>${l?'Lo que hagas ahora es yapa.':'Con un ratito de práctica no te oxidás.'}</p><a class="go wide" href="#practica">Practicar un ratito</a>${l?`<button class="go alt wide" type="button" data-a="lsel" data-i="${n}">Otra lección: <span lang="de">${esc(l.t)}</span></button>`:''}`
   :`<p class="note">${esc(chapOf(n).t)} · lección ${numOf(n)} de ${FLAT.length}</p><h1 lang="de">${esc(l.t)}</h1><p>${esc(l.es)}. Unos 12 minutos, y podés cortar cuando quieras.</p><button class="go wide" type="button" data-a="lsel" data-i="${n}">${begun?'Seguir donde estabas':'Empezar'}</button>`}${SY&&SY.on()&&!SY.linked()&&!(S.total>0)?'<button class="lnk" type="button" data-a="sygo">¿Ya empezaste en otro aparato?</button>':''}</div>
  ${iconTip()}</div><div class="g gs"><div class="stats"><div><b>${x} / ${GOAL}</b><div class="pb"><i style="width:${Math.min(100,x/GOAL*100)}%"></i></div><span>puntos hoy</span></div><div><b>${dn} ${dn===1?'día':'días'}</b><span>practicados en total</span></div><div><b>${nd} de ${FLAT.length}</b><span>lecciones hechas</span></div></div>
  <p class="note">Tu nivel: <b>${esc(lv[1])}</b>, con ${S.total||0} puntos.</p></div>
  <div class="g gb"><h2>Tu camino</h2><div class="stack path">${PATH.map(p=>{const c=p.l.filter(i=>(S.les[i]||{}).done).length;return `<details class="box" ${MQ.matches||p.l.includes(n)?'open':''}><summary><span><b>${esc(p.t)}</b><small>${esc(p.s)}</small></span><em>${c} de ${p.l.length}</em></summary>${p.l.map(i=>{const s=S.les[i]||{},cur=i===n;return `<button type="button" class="les ${s.done?'done':'open'} ${cur?'cur':''}" data-a="lsel" data-i="${i}">${mateIcon(s.done?'ok':'ask')}<span><b lang="de">${esc(L[i].t)}</b><small>${esc(L[i].es)}</small></span><em>${s.done?'Hecha':cur?'Sigue':''}</em></button>`}).join('')}</details>`}).join('')}</div>
  <p class="note">Todas están abiertas. El orden es una sugerencia: si hoy necesitás otra, entrá.</p></div>
  <div class="g gc"><h2>Para vos</h2><div class="stack">
  <details class="box" id="como"><summary><span><b>Cómo funciona</b><small>Lecciones, puntos y Traducir</small></span></summary><div class="in how">
   <p>Esta es tu página para entrenar alemán un ratito por día, con escenas reales de tu vida acá. Layth la armó para vos, pensando en cómo aprendés vos.</p>
   <h3>Cada lección tiene 5 partes</h3><ul><li><b>Escena:</b> la leés en voz alta, como si fueras actriz.</li><li><b>Truco:</b> una sola idea, cortita.</li><li><b>Palabras:</b> las siete que más vas a usar.</li><li><b>Ejercicios:</b> ocho, tipo juego.</li><li><b>En voz alta:</b> decís la frase, la comparás y seguís.</li></ul>
   <h3>Equivocarte acá es gratis</h3><p>Tenés una segunda oportunidad y siempre sumás puntos. Si con ese error te entienden igual, te lo decimos, porque casi siempre te entienden. Y si no la sabés, tocá «No la sé»: no cuenta como error. Lo que te costó vuelve otro día, hasta que te sale solo.</p>
   <h3>Cómo usar Traducir</h3><ul><li>Tocá <b>Traducir</b> (la lupa, arriba a la derecha). El alemán queda subrayado.</li><li>Tocá <b>cualquier palabra</b>: ves qué significa, su artículo y su plural, o cómo se arma el pasado.</li><li>Con <b>+ palabra</b> sumás la de al lado.</li><li>Con <b>Guardar</b> se va a «Palabras» y te la pregunto en la práctica.</li><li>Tocá la lupa otra vez para salir. Mientras está prendida, tocar una respuesta la traduce, no la elige.</li></ul>
   <h3>Los puntos</h3><p>La meta es ${GOAL} por día: una lección, o dos rondas de práctica. Los días practicados solo suman. Si un día no podés, no se pierde nada.</p></div></details>
  ${syncBox()}
  <details class="box" id="temas"><summary><span><b>Cómo vas por tema</b><small>Lo que más cuesta aparece más seguido</small></span></summary><div class="in">${mastery()}</div></details>
  <details class="box" id="ajustes"><summary><span><b>Ajustes</b><small>Dificultad, voz y colores</small></span></summary><div class="in">
   <div class="set"><b>Dificultad</b><div class="seg" role="group" aria-label="Dificultad">${seg('lvl',0,'Suave')}${seg('lvl',1,'Normal')}${seg('lvl',2,'Desafío')}</div><p class="note">${['Menos opciones por pregunta.','Como viene.','Escribís vos la palabra que falta, con la primera letra de ayuda.'][S.lvl]}</p></div>
   <div class="set"><b>Voz en alemán</b><div class="seg" role="group" aria-label="Voz">${seg('snd',true,'Prendida')}${seg('snd',false,'Apagada')}</div><p class="note">Las voces están hechas por computadora y vienen con la página. No hace falta bajar nada.</p></div>
   <div class="set"><b>Colores</b><mode-switch label="Colores" auto="Automático" light="Claro" dark="Oscuro"></mode-switch></div>
   <div class="set"><b>Copia de tu progreso</b><p class="note">Tu progreso vive en este navegador. Con este código lo recuperás si algo se borra${SY&&SY.on()?'':', o lo pasás del teléfono a la computadora'}. Copialo cada tanto y guardalo en tus notas o en un mensaje.</p><button class="go alt" type="button" data-a="bkcopy">Copiar mi código</button><textarea class="tin code" id="bk" rows="2" spellcheck="false" autocapitalize="off" autocorrect="off" aria-label="Código de progreso" placeholder="¿Tenés un código? Pegalo acá"></textarea><button class="go alt" type="button" data-a="bkload">Recuperar mi progreso</button><p class="note" id="bkt" role="status"></p></div></div></details></div></div>
  <footer>${SY&&SY.linked()?'Tu progreso se guarda acá y en tus otros aparatos.':canSave?'Tu progreso se guarda en este aparato, en este navegador.':'Este navegador no deja guardar el progreso: se pierde al cerrar la página.'}</footer></div>`}
/* Copia: el progreso entero como texto. Al recuperar se revisa cada campo, porque el texto viene de afuera. */
const packS=()=>{const o=Object.assign({},S);delete o.tr;const u=new TextEncoder().encode(JSON.stringify(o));let t='';u.forEach(x=>t+=String.fromCharCode(x));return 'AYE1.'+btoa(t).replace(/=+$/,'')};
function unpack(t){t=t.replace(/\s+/g,'');if(!t.startsWith('AYE1.'))return null;try{return clean(JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(t.slice(5)),c=>c.charCodeAt(0)))))}catch(e){return null}}
function clean(o){const n=DEF(),N=v=>Math.max(0,Math.floor(+v)||0),D=v=>/^\d{4}-\d\d-\d\d$/.test(v)?v:today(),T=v=>String(v??'').slice(0,400),ob=v=>v&&typeof v==='object'?Object.entries(v):[];
  n.start=D(o.start);n.intro=!!o.intro;n.total=N(o.total);n.lvl=Math.min(2,N(o.lvl??1));n.snd=o.snd!==false;n.oneby=o.oneby!==false;n.slow=!!o.slow;if(L[o.cur])n.cur=+o.cur;
  ob(o.xp).forEach(([k,v])=>{if(D(k)===k)n.xp[k]=N(v)});ob(o.les).forEach(([k,v])=>{if(!L[k]||!v)return;const r={};ob(v.res).forEach(([q,x])=>{if(ITEMS[q])r[q]=Math.min(1,Math.max(0,+x||0))});n.les[k]={step:Math.min(5,N(v.step)),maxs:Math.min(5,N(v.maxs)),j:Math.min(L[k].ex.length,N(v.j)),res:r,bon:v.bon&&typeof v.bon==='object'?Object.fromEntries([0,1,2].filter(x=>v.bon[x]).map(x=>[x,1])):{0:1,1:1,2:1},...(v.done?{done:D(v.done)}:{})}});
  ['rev','say'].forEach(f=>ob(o[f]).forEach(([k,v])=>{if(v&&(f==='say'?/^D\d+-\d+$/.test(k):ITEMS[k]))n[f][k]={b:Math.min(BOX.length-1,N(v.b)),due:D(v.due)}}));ob(o.tag).forEach(([k,v])=>{if(TAGS[k]&&v)n.tag[k]={r:Math.max(0,+v.r||0),w:Math.max(0,+v.w||0)}});
  (Array.isArray(o.words)?o.words:[]).slice(0,2000).forEach(w=>{if(w&&w.k)n.words.push({k:T(w.k),w:T(w.w),es:T(w.es),note:T(w.note),ctx:T(w.ctx),b:Math.min(BOX.length-1,N(w.b)),due:D(w.due)})});n.savedQ=[...new Set(Array.isArray(o.savedQ)?o.savedQ:[])].filter(k=>ITEMS[k]);return n}

/* ---------- el mismo progreso en todos los aparatos ---------- */
/* Llegó algo del otro aparato. Si está en medio de una respuesta, su lección queda como la tiene en pantalla. */
function fromSync(N){const h=location.hash.slice(1),old=S,st=RUN.les&&RUN.les.st,live=h==='hoy'&&selL!=null&&(SCN||sshow||MOTQ.les||(st&&(st.tries||st.done||(st.built||[]).length))||($('tin')&&$('tin').value));
  const a=JSON.stringify(S.les[selL]);if(live&&S.les[selL])N.les[selL]=S.les[selL];S=Object.assign(DEF(),N,{snd:old.snd,oneby:old.oneby,slow:old.slow,tr:old.tr||{}});put();
  if(h==='hoy'){if(!live&&selL!=null&&JSON.stringify(S.les[selL])!==a){RUN.les=null;sj=0;lesson()}}
  else if(h==='palabras'){if(!TW)palabras()}else if(V('inicio').classList.contains('on')&&!/^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName))again()}
/* dibujar el inicio de nuevo sin cerrar lo que estaba abierto */
function again(){const o=['ajustes','sinc','como','temas'].filter(i=>$(i)&&$(i).open),y=scrollY;inicio();o.forEach(i=>$(i).open=true);scrollTo(0,y)}
if(window.Sync)SY=Sync({get:()=>S,set:fromSync,clean,status:()=>syncT(),wipe(){S=Object.assign(DEF(),{snd:S.snd,oneby:S.oneby,slow:S.slow});RUN.les=null;selL=null;PQ=[];put()},fresh(){try{const r=localStorage.getItem(KEY);if(r&&r!==RAW){RAW=r;S=Object.assign(DEF(),JSON.parse(r))}}catch(e){}}});
const syncS=()=>!SY.linked()?'Teléfono, computadora, iPad: el mismo progreso':{ok:'Sincronizado',off:'Sin internet. Se sincroniza solo cuando vuelva.',err:'No se pudo sincronizar. Prueba solo en un rato.'}[SY.state()]||'Sincronizando…';
function syncT(){if($('sys'))$('sys').textContent=syncS()}
let SYW='';
const syncBox=()=>!SY||!SY.on()?'':`<details class="box" id="sinc"><summary><span><b>Seguir en otro aparato</b><small id="sys" role="status">${syncS()}</small></span></summary><div class="in"><div class="set">${SY.linked()?`<p>Tu palabra es:</p><p class="cod" id="cod">${esc(SY.code())}</p><p>En cualquier otro aparato, abrí la app, entrá en «Seguir en otro aparato» y escribila. Una vez en cada uno, y seguís donde quedaste.</p><p class="note" id="syt" role="status">No la compartas: quien la sabe puede ver y cambiar tu progreso.</p><button class="lnk" style="justify-self:start" type="button" data-a="syoff">Salir en este aparato</button>`
  :`<p>Escribí tu palabra y seguís donde quedaste.</p><form id="syf" class="opts"><input class="tin" id="syc" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" maxlength="60" aria-label="Tu palabra" placeholder="Tu palabra" value="${esc(SYW)}"><button class="go alt">Seguir acá</button></form><p class="note" id="syt" role="status">Tu progreso viaja cifrado: solo se lee con tu palabra.</p><div class="opts" id="syb"></div>`}</div></div></details>`;
const SYE={corta:'Tiene que tener al menos 8 letras.',off:'No hay internet. Probá de nuevo en un rato.',err:'No se pudo. Probá de nuevo en un rato.'};
let SYB=false;
async function syncGo(how){if(SYB)return;SYB=true;SYW=$('syc').value;$('syt').textContent='Un segundo…';$('syb').innerHTML='';if(document.activeElement)document.activeElement.blur();const r=await SY.join(SYW,how);SYB=false;
  if(r==='ok'){SYW='';toast(how==='crear'?'Listo. Escribí la misma palabra en tus otros aparatos.':'Listo, seguís donde quedaste.');if($('sinc')){again();$('sinc').open=true}return}
  if(!$('syt'))return;const bt=(h,t)=>`<button class="go alt" type="button" data-a="syhow" data-v="${h}">${t}</button>`;
  $('syt').textContent=SYE[r]||(r==='nueva'?'Esa palabra todavía no tiene nada guardado. ¿Es la primera vez que la usás? Si no, fijate cómo la escribiste.':`En este aparato ya hay progreso: ${S.total||0} puntos. ¿Es tuyo?`);
  $('syb').innerHTML=r==='nueva'?bt('crear','Es la primera vez, empezar acá'):r==='hay'?bt('sumar','Sí, sumarlo a lo mío')+bt('traer','No, borrarlo y traer lo mío'):'';$('syb').scrollIntoView({block:'center'})}

function mastery(){return Object.entries(TAGS).filter(([t])=>!/^(so|oi)$/.test(t)||snd()).map(([t,n])=>{const s=S.tag[t]||{r:0,w:0},tot=s.r+s.w,pc=tot?Math.round(s.r/tot*100):0;return `<div class="mrow"><span>${esc(n)}</span><div class="pb"><i style="width:${pc}%"></i></div><em>${tot?pc+'%':'–'}</em></div>`}).join('')}

/* ---------- motor de ejercicios ---------- */
const RUN={les:null,prac:null};let MC=0,MW=0;const MOTQ={les:null,prac:null};
const MGOOD=[4,9,3,7,13,11,6],MHARD=[0,1,5,8,12,10,2];
function newSt(it){const st={tries:0,done:false,score:0,bad:[]};
  if(/^[mlh]$/.test(it.k)){st.ord=shuffle(it.o.map((_,i)=>i));if(it.k!=='l'&&!S.lvl&&it.o.length>2){const cut=rnd([1,2]);st.ord=st.ord.filter(i=>i!==cut)}}
  if(it.k==='m'&&S.lvl===2&&/^[a-zäöüß]{2,}$/i.test(it.o[0]))st.typed=true;
  if(it.k==='l')st.tgt=Math.floor(Math.random()*it.o.length);
  if(it.k==='o'){st.toks=it.s.split(' ');let p,g=0;do{p=shuffle(st.toks.map((_,i)=>i))}while(g++<8&&p.every((v,i)=>v===i));st.pool=p;st.built=[]}
  if(it.k==='e')st.toks=it.s.split(' ');return st}
const ansIx=(it,st)=>it.k==='l'?st.tgt:0;
const swap=it=>it.s.split(' ').map(w=>strip(w)===it.x?w.replace(it.x,it.f):w).join(' ');
const correctS=(it,st)=>it.k==='m'?it.s.replace('___',it.o[0]):it.k==='o'?(st.got||it.s):it.k==='e'?swap(it):it.o[st.tgt];
function finish(c,score,skip){const R=RUN[c],it=ITEMS[R.key],d=today();R.st.done=true;R.st.score=score;R.st.skip=skip;
  addXP(score===1?10:score>0?6:3);if(score>0)MC++;else if(!skip)MW++;
  const r=S.rev[it.key];if(score===1){const b=r?Math.min(BOX.length-1,r.b+1):1;S.rev[it.key]={b,due:addDays(d,BOX[b])}}else S.rev[it.key]={b:0,due:addDays(d,1)};
  if(!skip){const t=S.tag[it.t]||{r:0,w:0};t.r+=score;t.w+=1-score;S.tag[it.t]=t}
  if(c==='les')LS(it.li).res[it.key]=score;else if(score<1)PMISS.push(it.key);else PRIGHT++;save()}
function itemHTML(c){const R=RUN[c],it=ITEMS[R.key],st=R.st,g=gm(it),full=correctS(it,st),kind=st.typed&&!st.done?'w':it.k;
  let h=`<div class="q">${scene(st.done?(st.score>0?'ok':st.skip?'ask':'oops'):'ask',st.done?(st.score>0||st.skip?[]:['Tranqui,','seguimos.']):[],false,c==='les'?sideHTML():'')}<div class="qb"><p class="ins">${R.sv?'Guardada · ':R.rev?'Repaso · ':''}${g?`<span lang="de">${INS[kind][1]}</span> · `:''}${INS[kind][0]}</p>`;
  const long=(it.s||'').length>46?'long':'';
  if(it.k==='m'){h+=`<p class="sent ${long}">${deW(it.s,it.tr,full,st.done?it.o[0]:'')}</p>${st.done?'':`<p class="hint">${esc(it.tr)}</p>`}`;
    if(st.typed&&!st.done)h+=`<form data-c="${c}" class="opts"><input class="tin" id="tin" lang="de" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" aria-label="La palabra que falta" placeholder="${esc(it.o[0][0])}… (${it.o[0].length} letras)"><button class="go wide">Comprobar</button></form>`;
    else h+=(st.typo?`<div class="opts"><button class="opt wrong" type="button" disabled>${CROSS}<span lang="de">${esc(st.typo)}</span><small>Tu respuesta</small></button></div>`:'')+optsHTML(it,st,c,full)}
  else if(it.k==='h')h+=`<div class="row">${sayB(it.s,'xl')}${sayB(it.s,'','Despacio',1)}</div>`+optsHTML(it,st,c,'');
  else if(it.k==='l')h+=`<div class="row">${sayB(it.o[st.tgt],'xl')}${sayB(it.o[st.tgt],'','Despacio',1)}</div>`+optsHTML(it,st,c,'');
  else if(it.k==='o'){const free=st.pool.filter(i=>!st.built.includes(i));if(!st.done)h+=`<p class="sent long" style="font-weight:600">${esc(it.tr)}</p>`;
    h+=`<div class="toks built" aria-label="Tu frase">${st.built.length?st.built.map((ti,bi)=>{const cl=st.done&&st.score?'right':st.hint||st.done?(st.toks[ti]===st.toks[bi]?'right':'wrong'):'';return `<button class="tok ${cl}" type="button" data-a="unb" data-c="${c}" data-b="${bi}" ${st.done?'disabled':''}>${deW(st.toks[ti],it.tr,full)}</button>`}).join(''):'<span class="note">Tocá las palabras de abajo…</span>'}</div>
    ${st.done?'':`<div class="toks">${free.map(ti=>`<button class="tok" type="button" data-a="tk" data-c="${c}" data-i="${ti}">${deW(st.toks[ti],it.tr,full)}</button>`).join('')}</div>${st.hint?'<p class="note">Casi. Las verdes ya están en su lugar. Tocá las rojas para sacarlas y probá otra vez.</p>':''}${st.built.length===st.toks.length?`<button class="go wide" type="button" data-a="chk" data-c="${c}">Comprobar</button>`:''}`}`}
  else if(it.k==='e')h+=`<div class="toks">${st.toks.map((w,ti)=>{const x=strip(w)===it.x,bad=st.bad.includes(ti);return `<button class="tok ${st.done&&x?'right':bad?'wrong':''}" type="button" data-a="et" data-c="${c}" data-i="${ti}" ${st.done||bad?'disabled':''}>${deW(st.done&&x?w.replace(it.x,it.f):w,it.tr,full)}</button>`}).join('')}</div>${st.done?'':`<p class="hint" style="margin:0">${esc(it.tr)}</p>`}`;
  if(!st.done&&st.tries===1&&it.k!=='o')h+=`<p class="note" role="status">${it.k==='e'?'Esa está bien. Probá con otra.':'Casi. Probá con otra.'}</p>`;
  h+='</div>';
  const sv=S.savedQ.includes(it.key),star=`<button class="star ${sv?'on':''}" type="button" data-a="qsave" data-c="${c}" aria-pressed="${sv}" aria-label="${sv?'Sacar de guardadas':'Guardar esta frase'}">${STAR}</button>`;
  if(!st.done)return h+`<div class="foot">${star}${c==='les'?`<button class="lnk" type="button" data-a="tip">Ver el truco</button>`:''}<button class="lnk" type="button" data-a="skip" data-c="${c}">No la sé, mostrame</button></div></div>`;
  const y=st.yes||(st.yes=rnd(YES)),cls=st.score>0?'ok':st.skip?'neu':'no';
  const ttl=st.score===1?`<span lang="de">${y[0]}</span> ${y[1]}`:st.score>0?'¡Bien, a la segunda!':st.skip?'Es así:':clear(it)?'Casi. Te entienden igual.':'Casi. No pasa nada.';
  const why=g&&it.wd?`<span lang="de">${it.wd}</span><small>${it.w}</small>`:it.w;
  return h+`<div class="res ${cls}" role="status"><div><h2>${ttl}</h2><p class="why">${why}</p></div>${it.k==='l'?`<p class="full">${deW(full,'')}</p>`:`<div><p>${it.k==='h'?'Era esta. Repetila en voz alta:':'Ahora decila en voz alta:'}</p><p class="full">${deW(full,it.tr)}</p><p class="es">${esc(it.tr)}</p></div>`}<div class="row">${star}${sayB(full)}<button class="go" type="button" data-a="nx" data-c="${c}">Siguiente</button></div></div></div>`}
function optsHTML(it,st,c,full){const a=ansIx(it,st),chosen=st.bad;return `<div class="opts">${st.ord.filter(oi=>!st.done||oi===a||chosen.includes(oi)).map((oi,n)=>{const r=st.done&&oi===a,w=chosen.includes(oi);return `<button class="opt ${r?'right':w?'wrong':''}" type="button" data-a="pick" data-c="${c}" data-o="${oi}" ${st.done||w?'disabled':''}>${r?TICK:w?CROSS:`<i class="kb">${n+1}</i>`}<span>${it.k==='h'?esc(it.o[oi]):deW(it.o[oi],it.tr,full)}</span>${r?'<small>Correcta</small>':w?'<small>Tu respuesta</small>':''}</button>`}).join('')}</div>`}
function pick(c,o){const R=RUN[c],it=ITEMS[R.key],st=R.st;if(st.done)return;
  if(o===ansIx(it,st))finish(c,st.tries?.5:1);else{st.bad.push(o);st.tries++;if(st.tries>=2||it.k==='l'||st.ord.length<=2)finish(c,0)}rerender(c)}
const norm=s=>strip(s).trim().toLowerCase().replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').replace(/ß/g,'ss');
document.addEventListener('submit',e=>{e.preventDefault();if(e.target.id==='syf')return syncGo();const c=e.target.dataset.c;if(!c)return;const v=$('tin').value.trim();if(!v)return;const st=RUN[c].st,it=ITEMS[RUN[c].key];
  if(norm(v)===norm(it.o[0]))finish(c,1);else{const k=it.o.findIndex(o=>norm(o)===norm(v));st.typed=false;st.tries=1;if(k>0&&st.ord.includes(k))st.bad.push(k);else st.typo=v;if(st.ord.filter(i=>!st.bad.includes(i)).length<2)finish(c,0)}rerender(c)});

function motCheck(c){if(MC>=10){MOTQ[c]={g:1,m:MOT[rnd(MGOOD)]};MC=0;MW=0}else if(MW>=3){MOTQ[c]={g:0,m:MOT[rnd(MHARD)]};MW=0}}
function motHTML(c){const q=MOTQ[c];return `<div class="q">${scene('ok',[],true)}<div class="qb"><p>${q.g?'¡Diez bien! Mirá lo que te dice el alemán:':'Respirá, tomate un mate. Equivocarse es parte de aprender. Esto es para vos:'}</p><h1>${deW(q.m[0],q.m[1])}</h1><p class="hint">${esc(q.m[1])}</p>${sayB(q.m[0])}</div><div class="foot"><button class="go wide" type="button" data-a="motok" data-c="${c}">Sigamos</button></div></div>`}

/* ---------- decila y compará ---------- */
function sayHTML(key,shown,c){const[i,j]=key.slice(1).split('-').map(Number),[de,es]=sayText(i,j);
  return `<div class="q">${scene('ask',['Sin','apuro.'],false,c==='les'?sideHTML():'')}<div class="qb"><p class="ins">Decilo en alemán, en voz alta. No hace falta que salga igual.</p><p class="sent long">${esc(es)}</p>${shown?`<div class="line me" style="max-width:100%;justify-self:stretch;padding-right:16px"><span class="who">Una forma de decirlo</span><p class="full">${deW(de,es)}</p></div><div class="row">${sayB(de)}${sayB(de,'','Despacio',1)}</div><p class="note">¿Dijiste otra cosa y se entiende? Entonces está bien.</p>`:`<p class="hint" style="margin:0">Empieza con «<span lang="de">${esc(de.split(' ').slice(0,2).join(' '))}</span> …»</p>`}</div>
  ${shown?`<div class="res neu"><h2>¿Cómo te salió?</h2><div class="opts"><button class="go" type="button" data-a="sg" data-c="${c}" data-v="2">Me salió</button><div class="row"><button class="go alt" style="flex:1" type="button" data-a="sg" data-c="${c}" data-v="1">Más o menos</button><button class="go alt" style="flex:1" type="button" data-a="sg" data-c="${c}" data-v="0">Todavía no</button></div></div></div>`:`<div class="foot" style="flex-direction:column;align-items:stretch"><button class="go wide" type="button" data-a="sshow" data-c="${c}">Ya la dije, mostrame</button>${c==='les'?'<button class="lnk" type="button" data-a="send">Hoy no puedo hablar, saltar</button>':''}</div>`}</div>`}
function sayGrade(key,v){const r=S.say[key]||{b:0},b=v===2?Math.min(BOX.length-1,r.b+1):v?r.b:0;S.say[key]={b,due:addDays(today(),BOX[b])};addXP([5,7,10][v])}

/* ---------- lecciones ---------- */
/* Columna izquierda en pantalla grande; en el teléfono está escondida */
function sideHTML(){const i=selL,l=L[i],ls=LS(i),H=ls.step===0?'h1':'h2';return `<div class="side"><p class="note">${esc(chapOf(i).t)} · lección ${numOf(i)} de ${FLAT.length}</p><${H} class="st" lang="de">${esc(l.t)}</${H}>${ls.step===0?`<p>${esc(l.sit)}</p>`:''}<div class="stl" role="group" aria-label="Partes de la lección">${STEPN.map((s,n)=>`<button type="button" class="stp ${ls.step===s?'on':''}" data-a="step" data-s="${s}" ${ls.step===s?'aria-current="step"':''}>${STEPS[n]}</button>`).join('')}</div></div>`}
let selL=null,sj=0,sshow=false,blind=false;
function LS(i){if(!S.les[i])S.les[i]={step:0,j:0,res:{},bon:{}};return S.les[i]}
function progress(p,t){$('progi').style.width=Math.round(p*100)+'%';$('progt').textContent=t}
function endLesson(){const ls=LS(selL);ls.step=4;if(!ls.done){ls.done=today();addXP(30)}save()}
function lesson(){if(selL==null)selL=nextL()??FLAT[0];const i=selL,l=L[i],ls=LS(i),g=!!l.tip.de,box=V('hoy'),says=sayOf(i),tot=3+l.ex.length+says.length;
  if(!ls.done)S.cur=i;if(snd()&&AU[clip(l.d[0][1])])load(AU[clip(l.d[0][1])][0]);
  if(ls.step===3&&ls.j>=l.ex.length){ls.step=ls.done||!says.length?4:5;if(ls.step===4)endLesson();sj=0;save()}
  if(ls.step===5&&sj>=says.length){endLesson()}
  progress(ls.step===4?1:(ls.step===3?3+ls.j:ls.step===5?3+l.ex.length+sj:ls.step)/tot,ls.step===3?`${ls.j+1} / ${l.ex.length}`:ls.step===5?`${sj+1} / ${says.length}`:ls.step===4?'Lista':STEPS[ls.step]);
  if(ls.step===3){if(MOTQ.les){box.innerHTML=motHTML('les');return}
    const key='L'+i+'-'+ls.j;if(!RUN.les||RUN.les.key!==key)RUN.les={key,st:newSt(ITEMS[key])};box.innerHTML=itemHTML('les');return}
  if(ls.step===5){box.innerHTML=sayHTML('D'+i+'-'+says[sj],sshow,'les');return}
  const mx=Math.max(ls.step===5?4:ls.step,ls.maxs||0),tabs=`<div class="steps" role="group" aria-label="Partes de la lección">${STEPN.map((s,n)=>`<button type="button" class="stp ${ls.step===s?'on':''}" data-a="step" data-s="${s}" ${ls.step===s?'aria-current="step"':''}>${STEPS[n]}</button>`).join('')}</div>`;
  let h='';
  if(ls.step===0)h=`<div class="chico"><h1 lang="de">${esc(l.t)}</h1><p style="margin-top:8px">${esc(l.sit)}</p></div>${snd()?`<div class="row"><button class="say" type="button" data-a="sayall">${SPK}Escuchar la escena</button><button class="lnk" type="button" data-a="blind">${blind?'Mostrar el texto':'Escuchar sin leer'}</button></div>`:''}<div class="talk ${blind&&snd()?'blind':''}">${l.d.map(([w,de,es])=>`<div class="line ${/^(Ayelen|Sofía)$/.test(w)?'me':''}"><span class="who">${esc(w)}</span><div class="de">${deW(de,es)}${sayB(de,'ic','')}</div><details><summary>Ver en español</summary><p>${esc(es)}</p></details></div>`).join('')}</div><p class="note">Leela en voz alta, como si fueras actriz. ¿Una palabra no te suena? Tocá la lupa de arriba y después la palabra.</p>${nextB('Siguiente: el truco')}`;
  else if(ls.step===1)h=`<h1>${esc(l.tip.t)}</h1>${tipHTML(l)}${nextB('Siguiente: las palabras')}`;
  else if(ls.step===2)h=`<div><h1>Las palabras clave</h1><p class="note" style="margin-top:6px">Cada sustantivo con su artículo y su color. Decilas en voz alta.</p></div><div class="vocs">${l.v.map(([w,pl,es])=>{const m=/^(der|die|das) (.+)$/.exec(w);return `<div class="voc"><div><b lang="de">${m?`<span class="g-${m[1]}">${m[1]}</span> ${esc(m[2])}`:esc(w)}</b><i>${esc(es)}</i>${pl?`<small lang="de">${esc(pl)}</small>`:''}</div>${sayB(w,'ic','')}</div>`}).join('')}</div>${nextB('Siguiente: ¡a jugar!')}`;
  else{const res=l.ex.map((_,j)=>['L'+i+'-'+j,ls.res['L'+i+'-'+j]]),good=res.filter(r=>r[1]>0).length,miss=res.filter(r=>r[1]===0).map(r=>r[0]),n=FLAT.find(k=>!(S.les[k]||{}).done);
    h=`<div><h1>${g?'<span lang="de">Lektion geschafft!</span>':'¡Lección terminada!'}</h1><p style="margin-top:8px">${good>=6?'¡Te salió bárbaro!':good>=4?'¡Muy bien! Vas por buen camino.':'¡Bien por llegar hasta acá! Lo que te costó vuelve de a poquito.'}</p></div>
    <div class="big3"><div><b>${good} de ${l.ex.length}</b><span>ejercicios</span></div><div><b>${S.xp[today()]||0}</b><span>puntos hoy</span></div><div><b>${daysN()}</b><span>${daysN()===1?'día practicado':'días practicados'}</span></div></div>
    <button class="go wide" type="button" data-a="quit">Listo por hoy</button>
    <div class="set" style="border:0;padding:0"><b>¿Cómo te resultó?</b><div class="seg" role="group" aria-label="Dificultad"><button type="button" data-a="feel" data-v="2">Muy fácil</button><button type="button" data-a="feel" data-v="1">Justa</button><button type="button" data-a="feel" data-v="0">Difícil</button></div><p class="note" id="feelt" role="status">Así la próxima se ajusta a vos.</p></div>
    ${miss.length?`<div><h3>Para mirar otra vez</h3>${miss.map(k=>`<p class="tl">${deW(fullOf(ITEMS[k]),ITEMS[k].tr)}<small>${esc(ITEMS[k].tr)}</small></p>`).join('')}</div>`:''}
    <div class="stack"><a class="go alt" href="#practica">Practicar un poco más</a>${n!=null?`<button class="go alt" type="button" data-a="lsel" data-i="${n}">Otra lección: <span lang="de">${esc(L[n].t)}</span></button>`:''}</div>`}
  if(ls.step!==0)SCN=null;box.innerHTML=scene(ls.step===4?'ok':'ask',[],ls.step===4,sideHTML())+`<div class="page">${tabs}${h}</div>${ls.step===0?'<div id="pl" class="res neu pl" hidden></div>':''}`;plDraw()}
const nextB=t=>`<button class="go wide" type="button" data-a="snext">${t}</button>`;
const tipHTML=l=>`<div class="rd">${l.tip.de?`<div class="lensable" lang="de">${l.tip.de}</div><details><summary class="lnk" style="display:inline-flex;align-items:center;cursor:pointer">Ver en español</summary>${l.tip.b}</details>`:l.tip.b}</div>`;
function snext(){hush();SCN=null;const ls=LS(selL);if(!ls.bon[ls.step]){ls.bon[ls.step]=1;addXP(10)}ls.step++;ls.maxs=Math.max(ls.maxs||0,ls.step);save();lesson();scrollTo(0,0)}

/* ---------- práctica: rondas de diez ---------- */
let PQ=[],PP=0,PMISS=[],PRIGHT=0,PX=0;const recent=new Set();
const tErr=t=>{const s=S.tag[t]||{r:0,w:0};return (s.w+1)/(s.r+s.w+2)};
const opened=i=>{const s=S.les[i];return s&&(s.done||s.step>=3||s.j>0)};
function pqBuild(){const out=[],d=today(),ok=k=>ITEMS[k]&&(!/^[lh]$/.test(ITEMS[k].k)||(snd()&&has(ITEMS[k].s||ITEMS[k].o[0])));
  Object.entries(S.rev).filter(([k,v])=>v.due<=d&&ok(k)&&!recent.has(k)).sort((a,b)=>a[1].due<b[1].due?-1:1).slice(0,5).forEach(([k])=>{out.push({key:k,rev:1});recent.add(k)});
  shuffle(S.savedQ.filter(k=>ok(k)&&!recent.has(k))).slice(0,1).forEach(k=>{out.push({key:k,sv:1});recent.add(k)});
  const says=FLAT.filter(opened).flatMap(i=>sayOf(i).map(j=>'D'+i+'-'+j)).filter(k=>!S.say[k]||S.say[k].due<=d),sp=shuffle(says).slice(0,2),wd=S.words.filter(w=>w.due<=d).slice(0,2),n=ROUND-sp.length-wd.length;
  let pool=Object.keys(ITEMS).filter(k=>ok(k)&&(ITEMS[k].li<0||opened(ITEMS[k].li))&&!recent.has(k));
  while(out.length<n&&pool.length){const w=pool.map(k=>.3+2*tErr(ITEMS[k].t)+(S.rev[k]?0:.4)),sum=w.reduce((a,b)=>a+b,0);let r=Math.random()*sum,ix=0;for(;ix<w.length-1;ix++){r-=w[ix];if(r<=0)break}const k=pool.splice(ix,1)[0];out.push({key:k});recent.add(k)}
  if(recent.size>60)recent.clear();
  const res=shuffle(out.slice(0,n));wd.forEach((w,x)=>res.splice(Math.min(res.length,2+x*4),0,{key:'W:'+w.k}));sp.forEach((k,x)=>res.splice(Math.min(res.length,4+x*4),0,{key:k}));return res}
function start(q){PQ=q||pqBuild();PP=0;PMISS=[];PRIGHT=0;PX=S.xp[today()]||0;RUN.prac=null;MOTQ.prac=null}
function prac(){const el=V('practica');if(!PQ.length)start();progress(PP/PQ.length,PP<PQ.length?`${PP+1} / ${PQ.length}`:'Lista');
  if(MOTQ.prac){el.innerHTML=motHTML('prac');return}
  if(PP>=PQ.length){const got=(S.xp[today()]||0)-PX;el.innerHTML=scene('ok',[],true)+`<div class="page"><div><h1>¡Ronda terminada!</h1><p style="margin-top:8px">${(S.xp[today()]||0)>=GOAL?'Llegaste a la meta de hoy. Podés cerrar tranquila.':'Un ratito más de alemán adentro.'}</p></div><div class="big3"><div><b>${PQ.length}</b><span>ejercicios</span></div><div><b>+${got}</b><span>puntos</span></div><div><b>${S.xp[today()]||0}</b><span>puntos hoy</span></div></div><button class="go wide" type="button" data-a="quit">Listo por hoy</button><button class="go alt wide" type="button" data-a="again">Otra ronda</button>${PMISS.length?`<div><h3>Para mirar otra vez</h3>${PMISS.map(k=>`<p class="tl">${deW(fullOf(ITEMS[k]),ITEMS[k].tr)}<small>${esc(ITEMS[k].tr)}</small></p>`).join('')}</div>`:''}</div>`;return}
  const q=PQ[PP];if(q.key.startsWith('W:'))return wordCard(q);
  if(/^D\d/.test(q.key)){el.innerHTML=sayHTML(q.key,q.shown,'prac');return}
  if(!RUN.prac||RUN.prac.q!==q)RUN.prac={key:q.key,st:newSt(ITEMS[q.key]),rev:q.rev,sv:q.sv,q};el.innerHTML=itemHTML('prac');autoplay('prac')}
function wordCard(q){const w=S.words.find(x=>x.k===q.key.slice(2)),el=V('practica');if(!w){PP++;return prac()}
  el.innerHTML=`<div class="q">${scene('ask')}<div class="qb"><p class="ins">Una de tus palabras. ¿Te acordás qué significa?</p><h1>${deW(w.w,w.es,w.ctx)}</h1>${w.ctx&&w.ctx!==w.w?`<p class="hint" lang="de">${esc(w.ctx)}</p>`:''}<div>${sayB(w.w)}</div></div>${q.shown?`<div class="res neu"><div><h2>${esc(w.es)}</h2>${w.note?`<p class="why">${esc(w.note)}</p>`:''}</div><div class="row"><button class="go" type="button" data-a="wok">La sabía</button><button class="go alt" style="flex:1" type="button" data-a="wno">Todavía no</button></div></div>`:`<div class="foot"><button class="go wide" type="button" data-a="wshow">Mostrar el significado</button></div>`}</div>`}
function wordGrade(ok){const w=S.words.find(x=>x.k===PQ[PP].key.slice(2));if(w){w.b=ok?Math.min(BOX.length-1,(w.b||0)+1):0;w.due=addDays(today(),ok?BOX[w.b]:1)}addXP(ok?10:3);PP++;prac()}

/* ---------- SOS, trucos, palabras ---------- */
const fullOf=it=>it.k==='m'?it.s.replace('___',it.o[0]):it.k==='e'?swap(it):it.k==='l'?it.o.join(' / '):it.s;
function sos(){V('sos').innerHTML=`<div class="page"><div><h1>Frases SOS</h1><p style="margin-top:8px">Para usar ahora mismo, en la vida real. Tocá una y se ve en grande: la leés o la mostrás.</p></div><div class="g cols">${SOS.map((g,i)=>`<section><h2 style="margin-bottom:6px">${esc(g.t)}</h2>${g.f.map((f,j)=>`<div class="sos"><button class="big" type="button" data-a="show" data-i="${i}" data-j="${j}"><b lang="de">${esc(f[0])}</b><small>${esc(f[1])}</small></button>${sayB(f[0],'ic','')}</div>`).join('')}</section>`).join('')}</div></div>`}
let TRI=0;
function trucos(){const sndB=s=>`<p>${esc(s.b)}</p><div class="exs">${s.ex.map(w=>snd()&&has(w)?sayB(w,'',esc(w)):`<span class="say">${deW(w,'')}</span>`).join('')}</div>`;
  const G=[['Trucos sueltos',TR.map(t=>({t:t.t,s:'',b:t.b,rd:1}))],['Los de cada lección',FLAT.map(i=>({t:L[i].tip.t,s:L[i].t,b:L[i].tip.b,rd:1}))],['Cómo suena',SND.map(s=>({t:s.t,s:s.ex.slice(0,3).join(', '),b:sndB(s)}))]],all=G.flatMap(g=>g[1]);
  const hd=t=>`<span><b>${esc(t.t)}</b>${t.s?`<small lang="de">${esc(t.s)}</small>`:''}</span>`,intro='<div><h1>Trucos</h1><p style="margin-top:8px">Todos juntos, para cuando necesites uno.</p></div>';
  if(!MQ.matches){V('trucos').innerHTML=`<div class="page">${intro}${G.map(([h,x])=>`<h2>${h}</h2><div class="stack">${x.map(t=>`<details class="box"><summary>${hd(t)}</summary><div class="in${t.rd?' rd':''}">${t.b}</div></details>`).join('')}</div>`).join('')}</div>`;return}
  let n=0;const o=all[TRI]||all[0];V('trucos').innerHTML=`<div class="page split"><div class="lst">${intro}${G.map(([h,x])=>`<h2>${h}</h2><div>${x.map(t=>{const i=n++;return `<button class="tri" type="button" data-a="tri" data-i="${i}" ${t===o?'aria-current="true"':''}>${hd(t)}</button>`}).join('')}</div>`).join('')}</div>
  <article class="pane" id="trp" tabindex="-1"><h2>${esc(o.t)}</h2>${o.s&&o.rd?`<p class="note">De la lección <span lang="de">«${esc(o.s)}»</span></p>`:''}<div class="${o.rd?'rd':''}">${o.b}</div></article></div>`}
function palabras(){const sq=S.savedQ.filter(k=>ITEMS[k]);V('palabras').innerHTML=`<div class="page mias"><div class="g"><div><h1>Mis palabras</h1><p style="margin-top:8px">Las que guardás con la lupa. Vuelven en la práctica hasta que te las sepas.</p></div>${S.words.length?`<div>${S.words.map((w,i)=>`<div class="mw"><div><b>${deW(w.w,w.es,w.ctx)}</b> = ${esc(w.es)}${w.note?`<small>${esc(w.note)}</small>`:''}${w.ctx?`<small lang="de"><i>${esc(w.ctx)}</i></small>`:''}</div>${sayB(w.w,'ic','')}<button class="x" type="button" data-a="wdel" data-i="${i}" aria-label="Borrar ${esc(w.w)}">×</button></div>`).join('')}</div>`:'<p class="rule" style="margin:0">Todavía no guardaste ninguna. Tocá <b>Traducir</b>, después una palabra en alemán, y después <b>Guardar</b>.</p>'}</div>
  <div class="g"><h2>Frases guardadas</h2>${sq.length?`<button class="go wide" type="button" data-a="sqprac">Practicar las guardadas</button><div>${sq.map(k=>{const it=ITEMS[k];return `<div class="mw"><div><b>${deW(fullOf(it),it.tr)}</b><small>${esc(it.tr)}</small></div><button class="x" type="button" data-a="qdel" data-i="${S.savedQ.indexOf(k)}" aria-label="Quitar">×</button></div>`}).join('')}</div>`:'<p class="rule" style="margin:0">Tocá la estrella en cualquier ejercicio y la frase te aparece más seguido.</p>'}</div></div>`}
function show(h){hush();$('dlgb').innerHTML=h;$('dlg').showModal();$('dlg').scrollTop=0}

/* ---------- Traducir ---------- */
let LENS=false,TW=null,gctx=0;
function lensSet(on){LENS=on;document.body.classList.toggle('lens',on);const b=$('lensBtn');b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);$('lensT').textContent=on?'Salir':'Traducir';if(!on)twClose()}
const twWords=ctx=>[...document.querySelectorAll(`.tab.on .tw[data-ctx="${ctx}"]`)];
function lensWrap(block){if(block.dataset.twg)return;const ctx='g'+(gctx++);block.dataset.twg=ctx;CTX[ctx]={de:'',es:''};
  const wk=document.createTreeWalker(block,NodeFilter.SHOW_TEXT),nodes=[];while(wk.nextNode())if(wk.currentNode.nodeValue.trim())nodes.push(wk.currentNode);
  nodes.forEach(n=>{const f=document.createDocumentFragment();n.nodeValue.split(/(\s+)/).forEach(t=>{if(!t)return;if(!/[\p{L}\d]/u.test(t)){f.append(t);return}const sp=document.createElement('span');sp.className='tw';sp.dataset.ctx=ctx;sp.textContent=t;f.append(sp)});n.replaceWith(f)})}
const twPhrase=()=>twWords(TW.ctx).slice(TW.a,TW.b+1).map(x=>strip(x.textContent)).join(' ');
function twShow(){document.querySelectorAll('.tw.sel').forEach(x=>x.classList.remove('sel'));const ws=twWords(TW.ctx);ws.forEach((x,i)=>x.classList.toggle('sel',i>=TW.a&&i<=TW.b));
  const ph=twPhrase(),cx=CTX[TW.ctx]||{},hit=look(ph)||S.tr[ph.toLowerCase()],sv=S.words.some(w=>w.k===ph.toLowerCase()),p=$('pop');p.hidden=false;
  p.innerHTML=`<p class="ph" lang="de">${esc(ph)}</p>${hit?(hit.es?`<p class="tr">${esc(hit.es)}</p>`:'')+(hit.note?`<p class="nt">${esc(hit.note)}</p>`:''):`<p class="nt">${cx.es?'Mirá la frase entera:':'Esta no está en el diccionario.'}</p>`}${cx.es&&cx.es!==(hit||{}).es?`<p class="cx">En esta frase: «${esc(cx.es)}»</p>`:''}
  <div class="row">${TW.a>0?'<button type="button" data-a="twl">+ palabra antes</button>':''}${TW.b<ws.length-1?'<button type="button" data-a="twr">+ palabra después</button>':''}${snd()&&has(ph)?`<button type="button" data-a="say" data-t="${esc(ph)}">Escuchar</button>`:''}<button type="button" data-a="twsave" class="${sv?'on':''}">${sv?'Guardada':'Guardar'}</button><button type="button" data-a="twx">Cerrar</button></div>`}
function twSee(){const w=document.querySelector('.tw.sel'),p=$('pop').getBoundingClientRect();if(!w)return;const o=w.getBoundingClientRect().bottom+14-p.top;if(o>0)scrollBy(0,o)}
function twClose(){document.querySelectorAll('.tw.sel').forEach(x=>x.classList.remove('sel'));TW=null;$('pop').hidden=true}
function twSave(){const ph=twPhrase(),k=ph.toLowerCase(),cx=CTX[TW.ctx]||{},h=look(ph)||S.tr[k]||{},ix=S.words.findIndex(w=>w.k===k);
  if(ix>=0)S.words.splice(ix,1);else S.words.unshift({k,w:ph,es:h.es||(cx.es?'en la frase: «'+cx.es+'»':h.note||'(sin traducción)'),note:h.es?h.note||'':'',ctx:cx.de||'',b:0,due:addDays(today(),1)});save();if(location.hash==='#palabras'){twClose();palabras()}else twShow()}
document.addEventListener('click',e=>{const t=e.target;if(t.closest('#lensBtn')){lensSet(!LENS);e.stopPropagation();return}
  if(!LENS||t.closest('#pop,#nav,#dlg'))return;
  let w=t.closest('.tw');if(!w){const blk=t.closest('.lensable');if(blk){lensWrap(blk);const hit=document.elementFromPoint(e.clientX,e.clientY);w=hit&&hit.closest('.tw')}}
  if(w){e.preventDefault();e.stopPropagation();const ws=twWords(w.dataset.ctx),ix=ws.indexOf(w);TW={ctx:w.dataset.ctx,a:ix,b:ix};twShow();twSee();return}
  if(t.closest('[data-a="pick"],[data-a="tk"],[data-a="unb"],[data-a="et"]')){e.preventDefault();e.stopPropagation()}},true);

/* ---------- acciones ---------- */
function rerender(c){c==='les'?lesson():prac();
  if(document.querySelector('.tab.on .res'))scrollTo(0,document.documentElement.scrollHeight)}   // pantalla baja: que se vean la respuesta y el porqué
/* Los de escuchar suenan solos una vez al aparecer */
function autoplay(c){const R=RUN[c],it=R&&ITEMS[R.key];if(!it||R.st.played||R.st.done||!snd())return;const t=it.k==='h'?it.s:it.k==='l'?it.o[R.st.tgt]:'';if(t){R.st.played=1;say(t)}}
function go(h){if(location.hash==='#'+h)route();else location.hash=h}
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,c=b.dataset.c,i=+b.dataset.i;
  if(a==='say'){if(SCN&&b.closest('.talk'))scOpen([...document.querySelectorAll('.talk .line')].indexOf(b.closest('.line')));else say(b.dataset.t,!!b.dataset.slow,b)}
  else if(a==='sayall')scOpen(L[selL].d.findIndex(x=>has(x[1])));
  else if(a==='plmain')scMain();else if(a==='plagain'){hush();SCN.wait=false;scPlay()}else if(a==='plclose')scClose();
  else if(a==='ploneby'){S.oneby=!!b.dataset.v;save();plDraw()}
  else if(a==='plslow'){S.slow=!S.slow;save();P.playbackRate=S.slow?.72:1;plDraw()}
  else if(a==='quit'){hush();if(location.hash==='#practica'&&PP>=PQ.length)PQ=[];go('inicio')}
  else if(a==='noico'){try{localStorage.setItem(ICO,'1')}catch{}b.closest('.tip-ic').remove()}
  else if(a==='set'){const v=b.dataset.v;S[b.dataset.k]=b.dataset.k==='snd'?v==='true':+v;save();const y=scrollY;inicio();$('ajustes').open=true;scrollTo(0,y)}
  else if(a==='syhow')syncGo(b.dataset.v);else if(a==='sygo'){$('sinc').open=true;$('sinc').scrollIntoView({block:'center'});$('syc').focus({preventScroll:true})}
  else if(a==='syoff'){if(!b.dataset.sure){b.dataset.sure=1;b.textContent='Sí, salir acá';$('syt').textContent='Lo que ya hiciste queda guardado con tu palabra. Lo nuevo de este aparato ya no se suma.';return}SY.leave();again()}
  else if(a==='bkcopy'){const t=packS(),x=$('bk'),ok=()=>$('bkt').textContent='Copiado. Pegalo en tus notas o en un mensaje para vos.',old=()=>{x.value=t;x.focus();x.select();let y=false;try{y=document.execCommand('copy')}catch(e){}if(y)ok();else $('bkt').textContent='Acá está tu código: mantené apretado, seleccioná todo y copialo.'};navigator.clipboard&&navigator.clipboard.writeText?navigator.clipboard.writeText(t).then(ok,old):old()}
  else if(a==='bkload'){const n=unpack($('bk').value);if(!n){$('bkt').textContent='Ese código no está completo. Tiene que empezar con AYE1.';b.textContent='Recuperar mi progreso';return}
    if((S.total||0)>0&&!b.dataset.sure){b.dataset.sure=1;b.textContent='Sí, reemplazar lo de acá';$('bkt').textContent=`El código tiene ${n.total} puntos. Acá tenés ${S.total}. ¿Lo cambio?`;return}
    S=n;save();PQ=[];selL=null;inicio();scrollTo(0,0);toast('Listo, recuperaste tu progreso.')}
  else if(a==='feel'){const v=+b.dataset.v;S.lvl=v===2?Math.min(2,S.lvl+1):v===0?Math.max(0,S.lvl-1):S.lvl;save();b.parentNode.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));b.parentNode.querySelectorAll('button').forEach(x=>x.disabled=true);$('feelt').textContent=v===1?'Perfecto, seguimos igual.':['Listo: la próxima viene más suave, con menos opciones.','Listo: volvemos al modo normal.','Listo: la próxima vas a escribir vos la palabra que falta.'][S.lvl]}
  else if(a==='step'){hush();SCN=null;const ls=LS(selL),s=+b.dataset.s;if(s===3&&ls.j>=L[selL].ex.length){ls.j=0;ls.res={};RUN.les=null}if(s===5){sj=0;sshow=false}ls.step=s;save();lesson();scrollTo(0,0)}
  else if(a==='blind'){blind=!blind;const y=scrollY;lesson();scrollTo(0,y)}
  else if(a==='snext')snext();
  else if(a==='lsel'){hush();SCN=null;selL=i;blind=false;RUN.les=null;sj=0;sshow=false;go('hoy');scrollTo(0,0)}
  else if(a==='tri'){hush();TRI=i;const y=scrollY;trucos();scrollTo(0,y);const x=document.querySelector(`.tri[data-i="${i}"]`);if(x)x.focus({preventScroll:true})}
  else if(a==='tip')show(`<h2 style="margin-bottom:12px">${esc(L[selL].tip.t)}</h2><div class="rd">${L[selL].tip.b}</div>`);
  else if(a==='show'){const f=SOS[i].f[+b.dataset.j];show(`<p class="huge" lang="de">${esc(f[0])}</p><p>${esc(f[1])}</p><p class="note" style="margin:10px 0 14px">Suena más o menos así: ${esc(f[2])}</p><div class="row">${sayB(f[0])}${sayB(f[0],'','Despacio',1)}</div>`)}
  else if(a==='pick')pick(c,+b.dataset.o);
  else if(a==='tk'){RUN[c].st.built.push(i);rerender(c)}
  else if(a==='unb'){RUN[c].st.built.splice(+b.dataset.b,1);RUN[c].st.hint=false;rerender(c)}
  else if(a==='chk'){const R=RUN[c],st=R.st,it=ITEMS[R.key],got=st.built.map(x=>st.toks[x]).join(' ');if(got===it.s||(it.alt||[]).includes(got)){st.got=got;finish(c,st.tries?.5:1)}else{st.tries++;if(st.tries>=2)finish(c,0);else st.hint=true}rerender(c)}
  else if(a==='et'){const R=RUN[c],it=ITEMS[R.key],st=R.st;if(strip(st.toks[i])===it.x)finish(c,st.tries?.5:1);else{st.bad.push(i);st.tries++;if(st.tries>=2)finish(c,0)}rerender(c)}
  else if(a==='skip'){finish(c,0,true);rerender(c)}
  else if(a==='nx'){hush();motCheck(c);if(c==='les'){LS(selL).j++;RUN.les=null;save();lesson()}else{PP++;RUN.prac=null;prac()}scrollTo(0,0)}
  else if(a==='motok'){MOTQ[c]=null;rerender(c);scrollTo(0,0)}
  else if(a==='sshow'){hush();if(c==='les')sshow=true;else PQ[PP].shown=1;rerender(c)}
  else if(a==='sg'){if(c==='les'){sayGrade('D'+selL+'-'+sayOf(selL)[sj],+b.dataset.v);sj++;sshow=false}else{sayGrade(PQ[PP].key,+b.dataset.v);PP++}rerender(c);scrollTo(0,0)}
  else if(a==='send'){endLesson();lesson();scrollTo(0,0)}
  else if(a==='again'){start();prac();scrollTo(0,0)}
  else if(a==='qsave'){const k=RUN[c].key,x=S.savedQ.indexOf(k);x>=0?S.savedQ.splice(x,1):S.savedQ.unshift(k);save();rerender(c)}
  else if(a==='qdel'){S.savedQ.splice(i,1);save();palabras()}
  else if(a==='sqprac'){start(shuffle(S.savedQ.filter(k=>ITEMS[k])).map(k=>({key:k,sv:1})));go('practica')}
  else if(a==='wshow'){PQ[PP].shown=1;prac()}
  else if(a==='wok')wordGrade(true);else if(a==='wno')wordGrade(false);
  else if(a==='wdel'){S.words.splice(i,1);save();palabras()}
  else if(a==='twl'){TW.a--;twShow()}else if(a==='twr'){TW.b++;twShow()}else if(a==='twsave')twSave();else if(a==='twx')twClose()});
$('dlgx').onclick=()=>{hush();$('dlg').close()};$('dlg').onclick=e=>{if(e.target===$('dlg'))$('dlg').close()};
document.addEventListener('keydown',e=>{if(!document.body.classList.contains('focus')||$('dlg').open||e.metaKey||e.ctrlKey||e.altKey||/^(INPUT|TEXTAREA)$/.test(e.target.tagName))return;const t=document.querySelector('.tab.on');
  if(/^[1-4]$/.test(e.key)){const o=t.querySelectorAll('.opt:not([disabled])')[e.key-1];if(o)o.click()}else if(e.key==='Enter'&&e.target.tagName!=='BUTTON'){const n=t.querySelector('[data-a=nx],[data-a=chk],[data-a=sshow],[data-a=wshow],[data-a=snext],[data-a=motok]');if(n){e.preventDefault();n.click()}}});

/* ---------- rutas ---------- */
const TABS=['inicio','hoy','practica','sos','trucos','palabras'];
function route(){let h=location.hash.slice(1);if(!TABS.includes(h))h='inicio';twClose();if(CUR||SCN)hush();SCN=null;const f=h==='hoy'||h==='practica';document.body.classList.toggle('focus',f);
  TABS.forEach(t=>{V(t).classList.toggle('on',t===h);V(t).classList.toggle('fx',f&&t===h);if(t!==h)V(t).innerHTML=''});
  document.querySelectorAll('#nav a').forEach(a=>a.getAttribute('href')==='#'+h?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
  if(h==='practica'&&PQ.length&&PP>=PQ.length)PQ=[];
  ({inicio,hoy:lesson,practica:prac,sos,trucos,palabras})[h]()}
window.addEventListener('hashchange',()=>{route();scrollTo(0,0)});
window.addEventListener('storage',e=>{if(e.key===KEY&&e.newValue&&e.newValue!==RAW){RAW=e.newValue;S=Object.assign(DEF(),JSON.parse(RAW));if(V('inicio').classList.contains('on')&&!/^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName))again()}});   // otra pestaña guardó
MQ.addEventListener('change',()=>{if(V('inicio').classList.contains('on'))inicio();else if(V('trucos').classList.contains('on')){hush();trucos()}});   // girar el iPad o agrandar la ventana
$('brand').innerHTML='<img src="icons/logo.svg" alt=""><span lang="de">Ayelen lernt Deutsch</span>';
if(!L.length)V('inicio').innerHTML='<div class="page"><h1>No se pudieron cargar las lecciones</h1><p>Cerrá la página y abrila de nuevo.</p></div>',V('inicio').classList.add('on');else{route();if(SY&&SY.linked())SY.sync(true)}
}
