/* El mismo progreso en todos los aparatos.
   - Una palabra elegida por ella los une. De la palabra salen, acá adentro, el nombre del documento y la clave.
     La palabra no está escrita en ningún archivo: el que la sabe, entra.
   - Lo que viaja va cifrado (AES-GCM): el servidor guarda un texto que no se puede leer sin la palabra.
   - Cada aparato recuerda la última versión que ya juntó («base»). Al sincronizar compara las tres
     (base, la de acá, la de allá) y suma lo que se hizo en cada lado: no gana la última, se juntan las dos.
   - Reglas del servidor: firestore.rules. Sin PROJECT no hay sincronización y el botón no aparece. */
window.SyncCfg=window.SyncCfg||{project:'ayelen-deutsch',host:'https://firestore.googleapis.com'};
window.Sync=(app)=>{
const C=window.SyncCfg,KEY='ayelen-sync-v1',enc=new TextEncoder(),dec=new TextDecoder();
const on=()=>!!C.project&&!!(window.crypto&&crypto.subtle);
const url=id=>`${C.host}/v1/projects/${C.project}/databases/(default)/documents/p/${id}`;
const eq=(a,b)=>str(a)===str(b),copy=o=>JSON.parse(JSON.stringify(o));
/* texto siempre igual para lo mismo, aunque cambie el orden de las claves */
const str=v=>v&&typeof v==='object'?Array.isArray(v)?'['+v.map(str).join()+']':'{'+Object.keys(v).sort().filter(k=>v[k]!==undefined).map(k=>JSON.stringify(k)+':'+str(v[k])).join()+'}':JSON.stringify(v)??'null';
const b64=u=>{let t='';for(let i=0;i<u.length;i+=8192)t+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(t)},un64=t=>Uint8Array.from(atob(t),c=>c.charCodeAt(0));

/* ---------- lo que se comparte: el progreso. La voz y la velocidad son de cada aparato ---------- */
const OWN=['snd','oneby','slow','tr'];
const pick=S=>{const o=copy(S);OWN.forEach(k=>delete o[k]);return o};

/* ---------- juntar ---------- */
const keys=(...o)=>[...new Set(o.flatMap(x=>Object.keys(x||{})))];
const add=(b,a,r)=>b===undefined?Math.max(a||0,r||0):Math.max(0,(r||0)+(a||0)-(b||0));
/* Primera vez que se juntan: si algún día tiene los mismos puntos en los dos lados es una copia (no se suma); si no, son dos progresos distintos y se suman */
const twin=(A,R)=>Object.keys(A.xp||{}).some(d=>A.xp[d]>0&&A.xp[d]===(R.xp||{})[d]);
const RANK=s=>s.done?1e6:[0,1,2,3,9,8][s.step||0]*100+(s.step===3?s.j||0:0);
function mergeLes(a,r){const p=RANK(a)>=RANK(r)?a:r,q=p===a?r:a,o=copy(p);o.maxs=Math.max(a.maxs||0,r.maxs||0,a.step||0,r.step||0);o.res=Object.assign({},q.res);
  for(const k in p.res||{})o.res[k]=Math.max(p.res[k],(q.res||{})[k]??0);o.bon=Object.assign({},q.bon,p.bon);if(a.done||r.done)o.done=[a.done,r.done].filter(Boolean).sort()[0];return o}
/* uno por uno: si cambió de un solo lado, vale ese; si cambió en los dos, decide both() */
function each(B,A,R,both){const o={};for(const k of keys(A,R)){const a=(A||{})[k],r=(R||{})[k],b=B?(B[k]):undefined;
  if(a===undefined){if(b===undefined||!eq(r,b))o[k]=r}else if(r===undefined){if(b===undefined||!eq(a,b))o[k]=a}else o[k]=B&&eq(a,b)?r:B&&eq(r,b)?a:eq(a,r)?a:both(a,r)}return o}
const later=(a,r)=>a.due===r.due?(a.b>=r.b?a:r):a.due>r.due?a:r;
/* orden: lo nuevo de acá primero y después el orden de allá, así los dos terminan iguales */
function list(B,A,R,id,both){const m=x=>x&&Object.fromEntries(x.map(w=>[id(w),w])),o=each(m(B),m(A),m(R),both),seen=new Set();return [...(A||[]).filter(w=>!(R||[]).some(x=>id(x)===id(w))),...(R||[])].map(id).filter(k=>k in o&&!seen.has(k)&&seen.add(k)).map(k=>o[k])}
function merge(B,A,R){const o=copy(A),no=twin(A,R)?undefined:0,one=k=>B?(eq(A[k],B[k])?R[k]:A[k]):R[k]??A[k];
  o.start=[A.start,R.start].filter(Boolean).sort()[0];o.intro=!!(A.intro||R.intro);o.total=add(B?B.total:no,A.total,R.total);o.lvl=one('lvl');o.cur=one('cur');if(o.cur===undefined)delete o.cur;
  o.xp={};for(const d of keys(A.xp,R.xp))o.xp[d]=add(B?(B.xp||{})[d]||0:no,(A.xp||{})[d],(R.xp||{})[d]);
  o.tag={};for(const t of keys(A.tag,R.tag)){const g=(X,f)=>((X&&X.tag||{})[t]||{})[f]||0;o.tag[t]={r:add(B?g(B,'r'):no,g(A,'r'),g(R,'r')),w:add(B?g(B,'w'):no,g(A,'w'),g(R,'w'))}}
  o.les=each(B&&B.les,A.les,R.les,mergeLes);o.rev=each(B&&B.rev,A.rev,R.rev,later);o.say=each(B&&B.say,A.say,R.say,later);
  o.words=list(B&&B.words,A.words,R.words,w=>w.k,later);o.savedQ=list(B&&B.savedQ,A.savedQ,R.savedQ,k=>k,a=>a);return o}

/* ---------- lo que recuerda este aparato: código, base, última versión vista, envíos sin confirmar ---------- */
const read=()=>{try{const m=JSON.parse(localStorage.getItem(KEY));return m&&m.code?m:null}catch{return null}};
let M=read();if(M&&M.left)M=null;   // left: dejó de sincronizar acá; lo que ya se juntó queda anotado por si vuelve
const keep=()=>{try{M?localStorage.setItem(KEY,JSON.stringify(M)):localStorage.removeItem(KEY)}catch{}};
let K=null,Kc='';
async function secret(code){if(Kc===code)return K;const raw=await crypto.subtle.importKey('raw',enc.encode(code),'PBKDF2',false,['deriveBits']);
  const u=new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:enc.encode('ayelen-lernt-deutsch/1'),iterations:600000},raw,416));
  K={id:[...u.subarray(0,20)].map(x=>x.toString(16).padStart(2,'0')).join(''),key:await crypto.subtle.importKey('raw',u.subarray(20,52),'AES-GCM',false,['encrypt','decrypt'])};Kc=code;return K}
async function seal(k,o){const iv=crypto.getRandomValues(new Uint8Array(12)),c=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},k.key,enc.encode(JSON.stringify(o)))),u=new Uint8Array(12+c.length);u.set(iv);u.set(c,12);return b64(u)}
async function open(k,t){const u=un64(t);return JSON.parse(dec.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:u.subarray(0,12)},k.key,u.subarray(12))))}
const newId=()=>[...crypto.getRandomValues(new Uint8Array(6))].map(x=>x.toString(16).padStart(2,'0')).join('');
/* mayúsculas, acentos y espacios dan igual */
const norm=t=>String(t).toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g,'');

/* ---------- servidor ---------- */
async function get(k){const r=await fetch(url(k.id),{cache:'no-store'});if(r.status===404)return null;if(!r.ok)throw Error('get '+r.status);const j=await r.json();return {ut:j.updateTime,o:await open(k,j.fields.d.stringValue)}}
/* escribe solo si allá sigue la versión que vimos; si no, devuelve null y hay que juntar de nuevo */
async function put(k,o,ut,quick){const body=JSON.stringify({writes:[{update:{name:`projects/${C.project}/databases/(default)/documents/p/${k.id}`,fields:{d:{stringValue:await seal(k,o)}}},currentDocument:ut?{updateTime:ut}:{exists:false}}]});
  const r=await fetch(`${C.host}/v1/projects/${C.project}/databases/(default)/documents:commit`,{method:'POST',headers:{'content-type':'application/json'},body,keepalive:!!quick&&body.length<60000}),j=await r.json().catch(()=>({}));
  if(r.ok)return j.writeResults[0].updateTime||j.commitTime;if(/^(FAILED_PRECONDITION|ALREADY_EXISTS|NOT_FOUND|ABORTED)$/.test((j.error||{}).status))return null;throw Error('put '+r.status)}

/* ---------- sincronizar ---------- */
let busy=null,again=false,timer=0,state='';
const say=s=>{state=s;app.status()};
const mine=()=>pick(app.clean(app.get()));
async function pull(k){const d=await get(k);if(!d){M.ut='';M.sent=[];return false}
  if(d.ut===M.ut)return true;const R=pick(app.clean(d.o.s)),w=(M.sent||[]).filter(x=>(d.o.ids||[]).includes(x.id)).pop();if(w)M.base=w.s;   // aquel envío sí había llegado
  const A=mine(),N=merge(M.base||null,A,R);M.base=R;M.ut=d.ut;M.ids=d.o.ids||[];M.sent=[];if(!eq(N,A))app.set(N);keep();return true}
async function push(k,quick){const s=mine();if(M.ut&&M.base&&eq(s,M.base))return true;const id=newId(),ids=[...(M.ids||[]),id].slice(-30);M.sent=[...(M.sent||[]),{id,s}].slice(-3);keep();
  const ut=await put(k,{v:1,s,ids},M.ut,quick);if(!ut)return false;M.base=s;M.ut=ut;M.ids=ids;M.sent=[];keep();return true}
const lock=f=>navigator.locks?navigator.locks.request('ayelen-sync',f):f();   // dos pestañas: una por vez
async function run(fresh,quick){if(!M)return;try{const v=localStorage.getItem(KEY);if(v){M=JSON.parse(v);if(M.left)M=null}}catch{}if(!M)return;app.fresh();const code=M.code,k=await secret(code);let need=fresh||!M.ut||(M.sent||[]).length>0;
  for(let i=0;i<5;i++){if(!M||M.code!==code)return;if(need)await pull(k);if(await push(k,quick))return;need=true}throw Error('choque')}
function sync(fresh,quick){clearTimeout(timer);if(!on()||!M)return Promise.resolve(false);if(busy){again=true;return busy}
  busy=lock(()=>run(fresh,quick)).then(()=>{if(M){M.at=Date.now();keep()}say('ok');return true},e=>{say(navigator.onLine===false||e instanceof TypeError?'off':'err');return false}).finally(()=>{busy=null;if(again){again=false;touch(300)}});return busy}
const touch=(ms=2500)=>{if(M&&on()){clearTimeout(timer);timer=setTimeout(()=>sync(false),ms)}};
document.addEventListener('visibilitychange',()=>{if(document.hidden)sync(false,true);else sync(true)});
addEventListener('pageshow',e=>{if(e.persisted)sync(true)});addEventListener('online',()=>sync(true));
setInterval(()=>{if(!document.hidden)sync(true)},60000);
/* la misma app abierta en dos pestañas: que no pisen el código */
addEventListener('storage',e=>{if(e.key===KEY){M=read();if(M&&M.left)M=null;app.status()}});

return {on,touch,sync,merge,linked:()=>!!M,code:()=>M?M.code:'',state:()=>state,at:()=>M&&M.at||0,
  /* 'ok' | 'corta' | 'nueva' (esa palabra no tiene nada guardado) | 'hay' (acá ya hay progreso) | 'off' | 'err'
     how: 'crear' la estrena; 'sumar' junta lo de acá; 'traer' descarta lo de acá */
  async join(t,how){const c=norm(t);if(c.length<8)return 'corta';let d;try{d=await get(await secret(c))}catch(e){return e instanceof TypeError?'off':'err'}
    if(!d&&how!=='crear')return 'nueva';const was=read(),back=was&&was.code===c&&was.base,A=mine();if(d&&!how&&!back&&(A.total>0||A.words.length))return 'hay';
    if(d&&how==='traer')app.wipe();M=back&&how!=='traer'?{...was,left:undefined,ut:''}:{code:c,base:null,ut:'',ids:[],sent:[]};keep();
    if(await sync(true))return 'ok';const e=state;if(!d){M=null;keep()}return d?'ok':e},
  leave(){clearTimeout(timer);if(M){M.left=1;keep()}M=null;state=''}}};
