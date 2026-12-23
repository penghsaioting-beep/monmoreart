/* MO 網站｜共用資料讀取與元件
   資料來源：Google 試算表（每個分頁一種資料）。讀不到的分頁改用 data/site-data.js。
   新增課程、場次、方案、規範、常見問題、照片：改試算表即可，不需要改程式。 */
(()=>{
const SHEET='1-Tk4FvSnhMSJl_JKfNJLHHF1AN_P4InZO7qNlTrHf7U';
/* 分頁 → 試算表 gid，以及用來確認讀到正確分頁的欄位 */
const TABS={
 場次:{gid:0,key:'日期'},
 品牌:{gid:101,key:'欄位'},
 課程類型:{gid:102,key:'模板'},
 課程:{gid:103,key:'代號'},
 課程主題:{gid:104,key:'主題'},
 報名方案:{gid:105,key:'方案'},
 課程規範:{gid:106,key:'標題'},
 常見問題:{gid:107,key:'問題'},
 素材:{gid:108,key:'路徑'},
 成人班狀態:{gid:109,key:'自動狀態'}};
const EARLY_DAYS=21;               /* 早鳥截止留空：課程日期前 3 週 */
const WD='日一二三四五六';

const el=(t,c,txt)=>{const e=document.createElement(t);if(c)e.className=c;if(txt!=null)e.textContent=txt;return e};
const day=v=>{const m=String(v||'').match(/(\d{4})\D+(\d{1,2})\D+(\d{1,2})/);return m?new Date(+m[1],m[2]-1,+m[3]):null};
const num=v=>{const n=String(v||'').replace(/[^\d]/g,'');return n?+n:null};
const money=n=>'$'+n.toLocaleString('en-US');
const md=d=>`${d.getMonth()+1}/${d.getDate()}`;
const dateTxt=d=>`${md(d)}（${WD[d.getDay()]}）`;
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const safeUrl=u=>/^https?:\/\//i.test(String(u||'').trim())?String(u).trim():'';
const safePath=u=>{u=String(u||'').trim();return /^(https?:\/\/|photos\/|video\/)/i.test(u)&&!/["'<>\s]/.test(u)?u:''};
const sortBy=k=>(a,b)=>(num(a[k])??999)-(num(b[k])??999);
const t0=new Date();const TODAY=new Date(t0.getFullYear(),t0.getMonth(),t0.getDate());

function csv(t){const rows=[];let r=[],f='',q=false;
 for(let i=0;i<t.length;i++){const c=t[i];
  if(q){if(c=='"'){if(t[i+1]=='"'){f+='"';i++}else q=false}else f+=c}
  else if(c=='"')q=true;else if(c==','){r.push(f);f=''}
  else if(c=='\n'||c=='\r'){if(c=='\r'&&t[i+1]=='\n')i++;r.push(f);rows.push(r);r=[];f=''}
  else f+=c}
 if(f||r.length){r.push(f);rows.push(r)}
 const h=(rows.shift()||[]).map(x=>x.trim());
 return rows.map(x=>Object.fromEntries(h.map((k,i)=>[k,(x[i]||'').trim()]))).filter(o=>Object.values(o).some(Boolean))}

async function tab(name){const {gid,key}=TABS[name];
 try{const ac=new AbortController();const tm=setTimeout(()=>ac.abort(),6000);  /* 6 秒讀不到就用內建資料 */
  const r=await fetch(`https://docs.google.com/spreadsheets/d/${SHEET}/export?format=csv&gid=${gid}`,{cache:'no-store',signal:ac.signal});clearTimeout(tm);
  if(r.ok){const t=await r.text();if(!/^\s*</.test(t)){const rows=csv(t);if(rows.length&&key in rows[0])return {rows,src:'sheet'}}}}catch(e){}
 return {rows:(window.MO_DATA&&window.MO_DATA[name])||[],src:'local'}}

/* 文字欄位 → 段落／清單：多行變清單，**粗體**，※ 開頭變備註 */
function rich(text,{list=true}={}){const f=document.createDocumentFragment();
 const lines=String(text||'').split(/\n+/).map(s=>s.replace(/^[•・\-]\s*/,'').trim()).filter(Boolean);
 const inline=(node,s)=>{s.split(/(\*\*[^*]+\*\*)/).forEach(p=>{if(/^\*\*[^*]+\*\*$/.test(p))node.append(el('b','',p.slice(2,-2)));else if(p)node.append(p)});return node};
 const notes=lines.filter(l=>l.startsWith('※')),body=lines.filter(l=>!l.startsWith('※'));
 if(body.length>1&&list){const ul=el('ul');body.forEach(l=>ul.append(inline(el('li'),l)));f.append(ul)}
 else body.forEach(l=>f.append(inline(el('p'),l)));
 notes.forEach(l=>f.append(inline(el('p','note'),l)));
 return f}
const lines=t=>String(t||'').split(/[\n、;；]+/).map(x=>x.trim()).filter(Boolean);

/* 對外顯示三種狀態：招生中／已開班／登記候補（由報名系統自動更新，老師也可手動指定）。
   其他：即將開放／已截止／已取消／延期／洽詢／隱藏。舊的「報名中」「已額滿」仍可辨識 */
const SAME={報名中:'招生中',已額滿:'登記候補'};
const canon=v=>{const t=String(v||'').trim();return SAME[t]||t};
const status=s=>{let st=canon(s.狀態)||'招生中';
 const dl=day(s.報名截止);if(OPEN(st)&&dl&&TODAY>dl)st='已截止';return st};
const OPEN=st=>st=='招生中'||st=='已開班';

function signupBtn(s,brand,{small=false,label}={}){const st=status(s),link=safeUrl(s.報名連結),ig=brand.Instagram;
 const b=el('a','btn '+(small?'sm ':'')+'gold');const ext=u=>{b.href=u;b.target='_blank';b.rel='noopener'};
 if(OPEN(st)){if(link){ext(link);b.textContent=label||'填寫報名表單'}else if(ig){ext(ig);b.textContent='IG 私訊報名'}else{b.setAttribute('aria-disabled','true');b.textContent='報名即將開放'}}
 else if(st=='洽詢'){const u=link||safeUrl(brand.諮詢連結)||ig;if(u){ext(u);b.className='btn '+(small?'sm ':'')+'wait';b.textContent=small?'諮詢':'預約諮詢'}}
 else if(st=='登記候補'&&(link||ig)){ext(link||ig);b.className='btn '+(small?'sm ':'')+'wait';b.textContent='登記候補'}
 else{b.removeAttribute('href');b.setAttribute('aria-disabled','true');b.textContent={即將開放:small?'即將開放':'報名即將開放'}[st]||st}
 return b}

const ebEnd=s=>day(s.早鳥截止)||new Date(s.d.getFullYear(),s.d.getMonth(),s.d.getDate()-EARLY_DAYS);
function curPrice(s){const full=num(s.原價),eb=num(s.早鳥價);if(!full&&!eb)return null;
 if(eb&&full&&eb<full&&TODAY<=ebEnd(s))return {now:eb,full,until:ebEnd(s)};return {now:full||eb}}
function priceEl(s){const p=curPrice(s);if(!p)return null;const e=el('div','price');/* 和首頁一致：主要價格是原價，早鳥價寫在後面 */
 e.append(el('b','',money(p.full||p.now)));if(p.full)e.append(el('span','',`早鳥 ${money(p.now)}（至 ${md(p.until)}）`));return e}
/* 狀態文字：不顯示報名人數 */
const statusEl=st=>el('span','st'+(OPEN(st)?'':' off'),st);

/* 對外名稱統一：試算表仍是舊名稱時，讀進來就換成新名稱 */
const rename=v=>typeof v=='string'?v.replace(/(常態|繪畫)?研習班/g,'成人繪畫班').replace(/(室內)?(主題)?工作坊/g,'工作坊').replace('家教、成人繪畫班或工作坊','成人繪畫班、家教或工作坊'):v;

/* 老師管理頁的發布前預覽：網址有 pv=1 而且放在管理頁裡時，用管理頁傳來的草稿顯示。一般訪客不受影響 */
const PV=/[?&]pv=1(&|$)/.test(location.search)&&window.parent!==window;
const okFrom=o=>/^https:\/\/[\w-]+\.googleusercontent\.com$/.test(o)||/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(o);
const draft=PV?new Promise(ok=>{addEventListener('message',e=>{if(e.source===parent&&okFrom(e.origin)&&e.data&&e.data.moDraft)ok(e.data.moDraft)});parent.postMessage('mo-preview-ready','*');setTimeout(()=>ok(null),8000)}):null;
function showDraft(d){document.addEventListener('click',e=>{if(e.target.closest('a'))e.preventDefault()},true);   /* 預覽時不離開這一頁 */
 let n=0;const t=setInterval(()=>{const x=d.open?[...document.querySelectorAll('details')].find(e=>e.firstElementChild&&e.firstElementChild.textContent===d.open):d.at?document.querySelector(d.at):null;
  if(x){if(d.open)x.open=true;x.scrollIntoView({block:d.open?'center':'start',behavior:'instant'})}if(++n>12||(!d.open&&!d.at))clearInterval(t)},250)}

async function load(){
 const names=Object.keys(TABS);const got=await Promise.all(names.map(tab));
 const dr=await draft;if(dr){names.forEach((n,i)=>{if(Array.isArray(dr.tabs[n]))got[i]={rows:dr.tabs[n],src:'draft'}});showDraft(dr)}
 const D={};names.forEach((n,i)=>D[n]=got[i].rows.map(r=>Object.fromEntries(Object.entries(r).map(([k,v])=>[k,rename(v)]))));D.來源=Object.fromEntries(names.map((n,i)=>[n,got[i].src]));
 D.brand=Object.fromEntries(D.品牌.map(r=>[r.欄位,r.內容]));
 D.types=D.課程類型.filter(t=>t.顯示!='否').sort(sortBy('排序'));   /* 順序由老師在管理頁調整 */
 /* 對外統一叫「工作坊」：模板 workshop 的類型（戶外、室內）合併成一張卡、一個篩選。
    課程原本的類型代號保留，因為兩者的規範與常見問題不同 */
 const ws=D.types.filter(t=>t.模板=='workshop');const isWs=c=>c=='workshop'||ws.some(t=>t.代號==c);
 if(ws.length){const one={...ws[0],代號:'workshop',名稱:'工作坊',英文:'Workshops',大類:'',簡介:D.brand.工作坊簡介||'一次一個主題，走到戶外寫生，或在室內專心完成一件作品。'};
  D.types=D.types.filter(t=>t===ws[0]||!ws.includes(t)).map(t=>t===ws[0]?one:t)}
 D.kind=c=>isWs(c)?'workshop':(c||'');
 D.type=c=>D.types.find(t=>t.代號==D.kind(c))||null;
 D.sessions=D.場次.map(s=>({...s,d:day(s.日期)})).filter(s=>s.d&&status(s)!='隱藏').map(s=>({...s,iso:iso(s.d)})).sort((a,b)=>a.d-b.d);
 /* 成人班、家教課的類型設為不顯示時，課程也一起隱藏 */
 const offType=D.課程類型.filter(t=>t.顯示=='否'&&t.模板!='workshop').map(t=>t.代號);
 D.courses=D.課程.filter(c=>(c.狀態||'').trim()!='隱藏'&&!offType.includes(c.類型)).sort(sortBy('排序'));
 /* 場次對應課程。「類型」空白視為 outdoor。
    1. 有填「課程代號」→ 該課程
    2. 類型 indoor → 全部歸到室內工作坊課程（課程分頁中類型為 indoor 的課程），各場的「活動名稱」當主題名稱顯示
    3. 其他 →「活動名稱」=課程「名稱」
    找不到課程的場次，自動建一個工作坊課程 */
 const typeOf=s=>((s.類型||'').trim().toLowerCase())||'outdoor';
 D.sessions.forEach(s=>{s.類型=typeOf(s);const nm0=(s.活動名稱||'').trim();
  let c=s.課程代號&&D.courses.find(c=>c.代號==s.課程代號);
  if(!c&&s.類型=='indoor')c=D.courses.find(c=>c.類型=='indoor');
  if(!c&&nm0)c=D.courses.find(c=>c.名稱==nm0&&c.類型!='indoor');
  if(!c){const nm=s.類型=='indoor'?'工作坊':(nm0||s.地點||s.iso);c=D.courses.find(c=>c._auto&&c.名稱==nm);
   if(!c){c={代號:'',名稱:nm,類型:s.類型,自備用具:s.自備物品||'',_auto:true};D.courses.push(c)}}
  s.course=c});
 D.sessionsOf=c=>D.sessions.filter(s=>s.course===c);
 /* 卡片標題：室內各場共用一個課程頁，所以用各場主題當標題 */
 D.titleOf=(c,ss)=>c.類型=='indoor'&&ss.length?([...new Set(ss.map(s=>(s.活動名稱||'').trim()).filter(Boolean))].join('、')||c.名稱):c.名稱;
 /* 開課標題統一為「類型｜細節」。只影響顯示，試算表的活動名稱不用改（工作坊表單靠它對應場次） */
 D.headOf=(c,ss)=>{const n=D.titleOf(c,ss);return c.類型=='indoor'?`室內工作坊｜${n}`:`寫生工作坊｜${n.replace(/寫生$/,'')||n}`};
 /* 從「課程規劃」讀出各班與各期日期（首頁開課卡片、報名方案的日期共用） */
 /* 「2/24」沒有寫年份：離今天超過 120 天以前的，視為明年 */
 const near=t=>{const m=t.match(/(\d{1,2})\/(\d{1,2})/);if(!m)return null;let d=new Date(TODAY.getFullYear(),m[1]-1,+m[2]);
  if(TODAY-d>120*864e5)d=new Date(TODAY.getFullYear()+1,m[1]-1,+m[2]);return d};
 /* 成人班各期狀態：「成人班狀態」分頁的手動狀態優先，空白時用自動狀態 */
 const termSt=(name,d)=>{const r=D.成人班狀態.find(x=>x.班級==name&&(day(x.開課日)||0)-d==0);return r&&(canon(r.手動狀態)||canon(r.自動狀態))||'招生中'};
 D.classesOf=c=>{const out=[];let group=[],open=false;
  String(c.課程規劃||'').split(/\n+/).map(x=>x.trim()).filter(Boolean).forEach(l=>{
   const h=l.match(/^\*\*(.+?)｜(.+?)\*\*$/);
   if(h){if(!open)group=[];open=true;const k={name:h[1].trim(),time:h[2].trim(),terms:[]};group.push(k);out.push(k);return}
   open=false;[...l.matchAll(/(第[一二三四五六七八九十]+期)\s*(\d{1,2}\/\d{1,2})[–\-～~](\d{1,2}\/\d{1,2})(?:（([^）]*停課)）)?/g)].forEach(m=>{
    const from=near(m[2]);if(from)group.forEach(k=>k.terms.push({name:m[1],from,fromTxt:m[2],to:m[3],off:m[4]||'',st:termSt(k.name,from)}))})});
  const places=String(c.地點||'').split(/\n+/);
  out.forEach(k=>{const l=places.find(x=>x.split('：')[0].includes(k.name));k.addr=l?l.split('：').slice(1).join('：').trim():'';k.place=k.addr.split('（')[0].trim();
   k.next=k.terms.filter(t=>t.from>=TODAY).sort((a,b)=>a.from-b.from)[0]});
  return out};
 D.plansOf=c=>D.報名方案.filter(p=>p.課程代號&&p.課程代號==c.代號&&status(p)!='隱藏').sort(sortBy('排序'));
 D.themesOf=c=>D.課程主題.filter(p=>p.課程代號&&p.課程代號==c.代號).sort(sortBy('排序'));
 /* 適用：all＝全部；也可填類型代號或課程代號，多個用逗號分開 */
 const scope=r=>(r.適用||'').split(/[,，、\s]+/).filter(Boolean);
 const forCourse=(r,c)=>scope(r).some(a=>a==c.代號||a==c.類型);
 D.policiesOf=c=>D.課程規範.filter(r=>r.狀態!='隱藏').filter(r=>scope(r).includes('all')||forCourse(r,c)).sort(sortBy('排序'));
 D.faqsOf=c=>D.常見問題.filter(r=>r.狀態!='隱藏').filter(r=>c?forCourse(r,c):scope(r).includes('all')).sort(sortBy('排序'));
 D.link=c=>c.代號?`course.html?c=${encodeURIComponent(c.代號)}`:`course.html?n=${encodeURIComponent(c.名稱)}`;
 /* 成人班各時段有自己的網址：&k=週三下午班 */
 D.classLink=(c,k)=>`${D.link(c)}&k=${encodeURIComponent(k.name)}`;
 return D}

/* 品牌文字：HTML 裡 data-brand="欄位" 的元素用試算表內容取代（空白就保留原文字） */
function applyBrand(b){
 document.querySelectorAll('[data-brand]').forEach(e=>{const v=b[e.dataset.brand];if(!v)return;e.textContent='';
  String(v).split('\n').forEach((l,i)=>{if(i)e.append(el('br'));e.append(l)})});
 /* 老師在管理頁換過的照片；新照片讀不到時保留原本的 */
 document.querySelectorAll('[data-photo]').forEach(e=>{const v=safePath(b[e.dataset.photo]);if(!v||v==e.getAttribute('src'))return;const n=new Image();n.onload=()=>{e.src=v;e.alt=b[e.dataset.photo+' 說明']||''};n.src=v});
 document.querySelectorAll('[data-brand-href]').forEach(e=>{const v=safeUrl(b[e.dataset.brandHref]);if(v)e.href=v});}
 
/* 手機選單：860px 以下用按鈕展開；點連結、點外面或按 Esc 會收起 */
(function(){const b=document.querySelector('.menu-btn'),n=document.getElementById('siteNav');if(!b||!n)return;const bar=b.closest('.nav');
 const set=o=>{bar.classList.toggle('open',o);b.setAttribute('aria-expanded',String(o));b.querySelector('.lb').textContent=o?'關閉':'選單'};
 b.addEventListener('click',()=>set(!bar.classList.contains('open')));
 n.addEventListener('click',e=>{if(e.target.closest('a'))set(false)});
 document.addEventListener('click',e=>{if(!bar.contains(e.target))set(false)});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&bar.classList.contains('open')){set(false);b.focus()}});
 matchMedia('(min-width:861px)').addEventListener('change',()=>set(false))})();

/* 引言段落依標點分段：放不下時整句換到下一行，不會把詞拆開。首頁最上方的說明一句一段 */
function phrase(){document.querySelectorAll('.lead,.hero .sub,.phero .sub,.sign p,.how h3').forEach(e=>{if(e.children.length)return;
 const cut=t=>(t.match(/[^，。！？；]+[，。！？；]*/g)||[]).flatMap(x=>x.length>20?x.match(/[^、]+、?/g):[x]),all=e.textContent.trim(),two=e.matches('.hero .sub');if(cut(all).length<2)return;e.textContent='';
 (two?all.match(/[^。！？]+[。！？]*/g):[all]).forEach(s=>{const box=two?el('span','sent'):e;cut(s.trim()).forEach(x=>box.append(el('span','nb',x)));if(two)e.append(box)})})}
window.MO={phrase,load,el,day,num,money,md,dateTxt,iso,safeUrl,safePath,rich,lines,status,OPEN,signupBtn,priceEl,curPrice,statusEl,applyBrand,TODAY,WD,sortBy};
})();
