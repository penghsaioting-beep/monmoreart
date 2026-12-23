/* MO 網站｜首頁：課程類型、近期課程（可篩選）、作品、常見問題，全部由資料產生 */
(async()=>{
const {el,dateTxt,md,status,OPEN,curPrice,money,rich,safePath,TODAY,WD}=MO;
const D=await MO.load();const B=D.brand;
MO.applyBrand(B);if(B.網站標題)document.title=B.網站標題;

/* hero 標籤：課程類型名稱 */
const ht=document.getElementById('heroTypes');D.types.forEach(t=>ht.append(el('span','',t.名稱)));

/* 2. 課程類型卡片：連到類型頁（只有一個課程時直接顯示該課程） */
const tl=document.getElementById('typeList');tl.textContent='';
D.types.forEach(t=>{const a=el('a','tcard');a.href=`course.html?t=${encodeURIComponent(t.代號)}`;
 const img=safePath(t.圖片);if(img){const ph=el('div','ph');const i=el('img');i.src=img;i.alt='';i.loading='lazy';ph.append(i);a.append(ph)}
 const b=el('div','tb');b.append(el('span','en',t.英文||''),el('h3','',t.名稱));
 if(t.大類&&t.大類!=t.名稱)b.append(el('span','kind',t.大類));
 if(t.簡介)b.append(el('p','',t.簡介));b.append(el('span','more','了解課程 →'));a.append(b);tl.append(a)});

/* 3. 近期課程：
   工作坊：有未來場次的課程，或課程本身標「招生中／即將開放」
   成人繪畫班：從「課程」分頁的課程規劃讀出各班與各期日期，每班一張卡，顯示下一個開課的期別
   家教課：沒有固定日期，排在最後 */
const up=[];
const classesOf=c=>D.classesOf(c).filter(k=>k.next);
D.courses.forEach(c=>{const ss=D.sessionsOf(c).filter(s=>s.d>=TODAY);
 const own=c.狀態?status(c):'';const tpl=(D.type(c.類型)||{}).模板;const shown=!['已截止','已取消','延期'].includes(own);
 if(!ss.length&&shown&&tpl=='program'){const ks=classesOf(c);if(ks.length){const ps=D.plansOf(c);const main=ps.find(p=>p.方案=='單期')||ps[0];
  ks.sort((a,b)=>a.next.from-b.next.from);up.push({c,ss:[],slots:ks.map(k=>({k,link:D.classLink(c,k),st:!own||OPEN(own)?k.next.st:own})),link:D.classLink(c,ks[0]),next:ks[0].next.from,nextTitle:`${c.名稱}｜${ks[0].name.replace(/班$/,'')}`,title:c.名稱,plans:[main].filter(Boolean)});return}}
 if(!ss.length&&shown&&tpl=='private'){up.push({c,ss:[],next:null,title:`${(D.type(c.類型)||{}).名稱||c.名稱}｜客製化時間與內容`,tag:own||'招生中',when:'上課時間與老師約定',
   where:[c.上課方式,c.時長].filter(Boolean).join('｜'),plans:D.plansOf(c)});return}
 if(ss.length)up.push({c,ss,next:ss[0].d});
 else if(OPEN(own)||own=='即將開放')up.push({c,ss:[],next:null})});
up.sort((a,b)=>(a.next||9e15)-(b.next||9e15));
const list=document.getElementById('upList'),flt=document.getElementById('upFilter');
/* 成人班：一張卡列出所有時段，點時段直接進入該班的報名方案 */
function slotCard(x){const a=el('div','ucard');const sts=[...new Set(x.slots.map(s=>s.st))],one=sts.length==1;
 if(one){const top=el('div','utop');top.append(el('span','tag2'+(OPEN(sts[0])?'':' off'),sts[0]));a.append(top)}
 a.append(el('h3','',x.title));if(x.plans.length){const pe=el('div','price');pe.append(el('b','',money(MO.num(x.plans[0].價格))),el('span','',x.plans[0].單位||''));a.append(pe)}
 const ul=el('ul','uslots');x.slots.forEach(({k,link,st})=>{const li=el('li'),b=el('a');b.href=link;const w=el('span');w.append(el('b','',`${k.name.replace(/班$/,'')} ${k.time}`),el('span','m',[`${k.next.name} ${dateTxt(k.next.from)}起`,k.place].filter(Boolean).join('｜')));b.append(w);
  if(!one)b.append(el('span','tag2'+(OPEN(st)?'':' off'),st));const go=el('span','go','→');go.setAttribute('aria-hidden','true');b.append(go);li.append(b);ul.append(li)});a.append(ul);return a}
function card(x){if(x.slots)return slotCard(x);const {c,ss}=x;const a=el('a','ucard');a.href=x.link||D.link(c);a.dataset.type=D.kind(c.類型);
 const sts=ss.map(status);const st=ss.length?(sts.find(OPEN)||sts[0]):status(c);
 const top=el('div','utop');top.append(el('span','tag2'+(OPEN(st)?'':' off'),st));a.append(top);
 a.append(el('h3','',x.title||D.headOf(c,ss)));
 if(x.when){top.lastChild.textContent=x.tag;top.lastChild.className='tag2'+(OPEN(x.tag)?'':' off');a.append(el('p','udates',x.when));if(x.where)a.append(el('p','m',x.where));
  if(x.plans.length){const pe=el('div','price');pe.append(el('b','',money(MO.num(x.plans[0].價格))));pe.append(el('span','',x.plans[0].單位||''));a.append(pe)}}
 else if(ss.length){a.append(el('p','udates',ss.slice(0,4).map(s=>dateTxt(s.d)).join('・')+(ss.length>4?` 等 ${ss.length} 場`:'')));
  const s0=ss[0];const where=[s0.時間,s0.地點].filter(Boolean).join('｜');if(where)a.append(el('p','m',where));
  const ps=ss.map(curPrice).filter(Boolean);if(ps.length){/* 主要價格固定用原價；還有早鳥的場次才加註早鳥價和截止日；只有部分場次有早鳥時，寫明是哪一場 */
   const pe=el('div','price');pe.append(el('b','',money(Math.min(...ps.map(p=>p.full||p.now)))));
   const eb=ss.map(s=>({s,p:curPrice(s)})).filter(x=>x.p&&x.p.full);if(eb.length){const e0=eb[0],end=x=>MO.md(x.p.until),one=eb.every(x=>x.p.now==e0.p.now&&end(x)==end(e0)),all=eb.length==ps.length;
    pe.append(el('span','',`${all?'':eb.map(x=>MO.md(x.s.d)).join('、')+' 場'}早鳥 ${money(Math.min(...eb.map(x=>x.p.now)))}${one?`（至 ${end(e0)}）`:''}`))}a.append(pe)}}
 else if(c.簡介)a.append(el('p','m',c.簡介));
 a.append(el('span','more','查看課程與報名 →'));return a}
function renderUp(f){list.textContent='';const xs=up.filter(x=>!f||D.kind(x.c.類型)==f);
 if(!xs.length){const p=el('p','empty');if(f){p.append('上課時間與報名方式，請見');const a=el('a','','課程介紹');a.href=`course.html?t=${encodeURIComponent(f)}`;p.append(a,'。')}
  else p.append('新課程規劃中，確定後會公布在這裡，也會在 IG 通知大家。');list.append(p);return}
 xs.forEach(x=>list.append(card(x)))}
/* 篩選：列出所有課程類型；沒有開課的類型點了會提示並連到類型頁 */
if(D.types.length>1){flt.hidden=false;const mk=(v,l)=>{const b=el('button','chip',l);b.type='button';b.setAttribute('aria-pressed',String(!v));
  b.onclick=()=>{flt.querySelectorAll('.chip').forEach(x=>x.setAttribute('aria-pressed','false'));b.setAttribute('aria-pressed','true');renderUp(v)};flt.append(b)};
 mk('','全部');D.types.forEach(t=>mk(t.代號,t.名稱))}
renderUp('');
/* hero 下一堂課 */
const nx=up.find(x=>x.next);if(nx){const n=document.getElementById('next');n.hidden=false;n.append('下一堂課　');
 const a=el('a','',`${dateTxt(nx.next)}${nx.nextTitle||nx.title||D.headOf(nx.c,nx.ss.slice(0,1))}`);a.href=nx.link||D.link(nx.c);n.append(a)}

/* 6. 作品與課程紀錄：依「素材」分頁的分類篩選 */
const gal=document.getElementById('gal'),gf=document.getElementById('galFilter');
const gk=r=>MO.num(r.排序)??(r.日期?-1:999);
const assets=D.素材.filter(r=>r.狀態!='隱藏'&&safePath(r.路徑)&&(/\.(jpe?g|png|webp|gif)$/i.test(r.路徑)||/^https:\/\/lh3\.googleusercontent\.com\/d\//.test(r.路徑)))
 .sort((a,b)=>gk(a)-gk(b)||(b.日期||'').localeCompare(a.日期||''));   /* 新發布的還沒有排序，排最前面，日期新的在先；其他照老師排的順序 */
const CATS=['老師作品','學員作品','課程紀錄'];
function renderGal(cat){gal.textContent='';assets.filter(r=>!cat||r.分類==cat).forEach(r=>{
 const img=el('img');img.src=safePath(r.路徑);img.alt=r.說明||'';img.loading='lazy';
 let box;if(r.框=='郵票'){box=el('div','st');const i=el('div');i.append(img);box.append(i)}else{box=el('div','ph');box.append(img)}
 const fig=el('figure','gi');fig.append(box);const cap=[r.分類,(r.日期||'').replace(/-/g,'/')].filter(Boolean).join('・');if(cap||r.文字){const fc=el('figcaption','',cap);if(r.文字)fc.append(el('p','gt',r.文字));fig.append(fc)}
 img.onerror=()=>fig.remove();gal.append(fig)});gal.scrollLeft=0}
const cats=CATS.filter(c=>assets.some(r=>r.分類==c));
if(cats.length>1){gf.hidden=false;const mk=(v,l)=>{const b=el('button','chip',l);b.type='button';b.setAttribute('aria-pressed',String(!v));
  b.onclick=()=>{gf.querySelectorAll('.chip').forEach(x=>x.setAttribute('aria-pressed','false'));b.setAttribute('aria-pressed','true');renderGal(v)};gf.append(b)};
 mk('','全部');cats.forEach(c=>mk(c,c))}
renderGal('');
const step=d=>{const it=gal.firstElementChild;const w=it?it.getBoundingClientRect().width+18:300;gal.scrollBy({left:d*w,behavior:'smooth'})};
document.getElementById('galPrev').onclick=()=>step(-1);document.getElementById('galNext').onclick=()=>step(1);
gal.addEventListener('keydown',e=>{if(e.key==='ArrowRight'){e.preventDefault();step(1)}if(e.key==='ArrowLeft'){e.preventDefault();step(-1)}});

/* 過往課程 → 課程紀錄 */
const past=D.sessions.filter(s=>s.d<TODAY).reverse();
if(past.length){const det=document.getElementById('past'),ul=det.querySelector('ul');det.hidden=false;
 det.querySelector('summary').textContent=`過往課程（${past.length}）`;
 past.forEach(s=>ul.append(el('li','',`${s.iso.replace(/-/g,'/')}　${(s.活動名稱||'').trim()||s.course.名稱}${s.地點?'｜'+s.地點:''}`)))}

/* 7. 常見問題：適用 all 的題目 */
const fl=document.getElementById('faqList');D.faqsOf(null).forEach(q=>{const d=el('details');d.append(el('summary','',q.問題),rich(q.回答));fl.append(d)});
if(!fl.children.length)document.getElementById('faq').hidden=true;

if(location.hash.length>1){const tg=document.getElementById(location.hash.slice(1));if(tg)tg.scrollIntoView()}
MO.phrase();
})();

/* 一幅畫的誕生：捲到畫面內才播放；系統設定「減少動態效果」時只顯示完成圖 */
(function(){const v=document.getElementById('birthVid');if(!v||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)v.play().catch(()=>{});else v.pause()}),{threshold:.35}).observe(v)})();
