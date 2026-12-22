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

/* 3. 近期課程：有未來場次的課程，或課程本身標「報名中／即將開放」 */
const up=[];
D.courses.forEach(c=>{const ss=D.sessionsOf(c).filter(s=>s.d>=TODAY);
 const own=(c.狀態||'').trim();
 if(ss.length)up.push({c,ss,next:ss[0].d});
 else if(own=='報名中'||own=='即將開放')up.push({c,ss:[],next:null})});
up.sort((a,b)=>(a.next||9e15)-(b.next||9e15));
const list=document.getElementById('upList'),flt=document.getElementById('upFilter');
function card({c,ss}){const t=D.type(c.類型);const a=el('a','ucard');a.href=D.link(c);a.dataset.type=D.kind(c.類型);
 const sts=ss.map(status);const st=ss.length?(sts.find(OPEN)||sts[0]):status(c);
 const top=el('div','utop');top.append(el('span','kind',t?t.名稱:'課程'),el('span','tag2'+(OPEN(st)?'':' off'),st));a.append(top);
 a.append(el('h3','',D.titleOf(c,ss)));
 if(ss.length){a.append(el('p','udates',ss.slice(0,4).map(s=>dateTxt(s.d)).join('・')+(ss.length>4?` 等 ${ss.length} 場`:'')));
  const s0=ss[0];const where=[s0.時間,s0.地點].filter(Boolean).join('｜');if(where)a.append(el('p','m',where));
  const ps=ss.map(curPrice).filter(Boolean);if(ps.length){const lo=Math.min(...ps.map(p=>p.now));const pe=el('div','price');pe.append(el('b','',money(lo)));
   if(ps.some(p=>p.full))pe.append(el('span','','早鳥價'));if(ss.length>1&&new Set(ps.map(p=>p.now)).size>1)pe.append(el('span','','起'));a.append(pe)}}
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
 const a=el('a','',`${dateTxt(nx.next)}${D.titleOf(nx.c,nx.ss.slice(0,1))}`);a.href=D.link(nx.c);n.append(a)}

/* 6. 作品與課程紀錄：依「素材」分頁的分類篩選 */
const gal=document.getElementById('gal'),gf=document.getElementById('galFilter');
const assets=D.素材.filter(r=>safePath(r.路徑)&&/\.(jpe?g|png|webp|gif)$/i.test(r.路徑)).sort(MO.sortBy('排序'));
const CATS=['老師作品','學員作品','課程紀錄'];
function renderGal(cat){gal.textContent='';assets.filter(r=>!cat||r.分類==cat).forEach(r=>{
 const img=el('img');img.src=safePath(r.路徑);img.alt=r.說明||'';img.loading='lazy';
 let box;if(r.框=='郵票'){box=el('div','st');const i=el('div');i.append(img);box.append(i)}else{box=el('div','ph');box.append(img)}
 const fig=el('figure','gi');fig.append(box);if(r.分類)fig.append(el('figcaption','',r.分類));gal.append(fig)});gal.scrollLeft=0}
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
})();

/* 一幅畫的誕生：捲到畫面內才播放；系統設定「減少動態效果」時只顯示完成圖 */
(function(){const v=document.getElementById('birthVid');if(!v||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)v.play().catch(()=>{});else v.pause()}),{threshold:.35}).observe(v)})();
