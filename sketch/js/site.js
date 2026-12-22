/* MO 繪畫寫生工作坊 — 場次資料與互動
   場次來自 Google 試算表「場次」分頁：新增一列 = 新增一場，不需要改這個檔案。
   試算表換了，只要改下面的 SHEET。 */
(()=>{
/* 場次資料：Google 試算表「場次」分頁。新增一列 = 新增一場 */
const SHEET='1-Tk4FvSnhMSJl_JKfNJLHHF1AN_P4InZO7qNlTrHf7U';
const SOURCES=[
 `https://docs.google.com/spreadsheets/d/${SHEET}/export?format=csv&gid=0`,
 `https://docs.google.com/spreadsheets/d/${SHEET}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent('場次')}`];
const IG='https://www.instagram.com/monmoreart/';
/* 讀不到試算表時顯示的備用資料 */
const FALLBACK=[
 {日期:'2027-01-09',時間:'10:00–13:00',活動名稱:'清大成功湖寫生',地點:'國立清華大學',集合點:'清大小吃部 7-11 外面座位區',原價:'1000',早鳥價:'900',名額:'10',自備物品:'鉛筆、代針筆、水彩用具',狀態:'報名中'},
 {日期:'2027-01-16',時間:'10:00–13:00',活動名稱:'清大成功湖寫生',地點:'國立清華大學',集合點:'清大小吃部 7-11 外面座位區',原價:'1000',早鳥價:'900',名額:'10',自備物品:'鉛筆、代針筆、水彩用具',狀態:'報名中'}];
const WD='日一二三四五六';
const el=(t,c,txt)=>{const e=document.createElement(t);if(c)e.className=c;if(txt!=null)e.textContent=txt;return e};
const day=v=>{const m=String(v||'').match(/(\d{4})\D+(\d{1,2})\D+(\d{1,2})/);return m?new Date(+m[1],m[2]-1,+m[3]):null};
const num=v=>{const n=String(v||'').replace(/[^\d]/g,'');return n?+n:null};
const money=n=>'$'+n.toLocaleString('en-US');
const md=d=>`${d.getMonth()+1}/${d.getDate()}`;
const safeUrl=u=>/^https?:\/\//i.test(String(u||'').trim())?String(u).trim():'';
function csv(t){const rows=[];let r=[],f='',q=false;
 for(let i=0;i<t.length;i++){const c=t[i];
  if(q){if(c=='"'){if(t[i+1]=='"'){f+='"';i++}else q=false}else f+=c}
  else if(c=='"')q=true;else if(c==','){r.push(f);f=''}
  else if(c=='\n'||c=='\r'){if(c=='\r'&&t[i+1]=='\n')i++;r.push(f);rows.push(r);r=[];f=''}
  else f+=c}
 if(f||r.length){r.push(f);rows.push(r)}
 const h=(rows.shift()||[]).map(x=>x.trim());
 return rows.map(x=>Object.fromEntries(h.map((k,i)=>[k,(x[i]||'').trim()])))}
async function load(){
 for(const u of SOURCES){try{const r=await fetch(u,{cache:'no-store'});if(!r.ok)continue;
  const rows=csv(await r.text());if(rows.length&&'日期' in rows[0])return rows}catch(e){}}
 return FALLBACK}
/* 一個課程一張卡：「活動名稱」相同的未來場次合成一張，卡片內列出可選日期 */
const ZH=['','一','兩','三','四','五','六','七','八','九','十'];
const status=s=>({招生中:'報名中',已開班:'報名中',登記候補:'已額滿'}[s.狀態]||s.狀態||'報名中');   /* 場次表改用新的三種狀態，換成這頁認得的文字 */
function signup(s,small){const st=status(s),b=el('a','btn '+(small?'sm ':'')+'gold');const link=safeUrl(s.報名連結);
 if(st=='報名中'){if(link){b.href=link;b.textContent=small?'報名':'填寫報名表單'}else{b.href=IG;b.textContent=small?'IG 報名':'IG 私訊報名'}b.target='_blank';b.rel='noopener'}
 else if(st=='已額滿'&&link){b.className='btn '+(small?'sm ':'')+'wait';b.href=link;b.textContent=small?'登記候補':'額滿・登記候補';b.target='_blank';b.rel='noopener'}
 else{b.setAttribute('aria-disabled','true');b.textContent=st=='已額滿'?'已額滿':(small?'即將開放':'報名即將開放')}
 return b}
/* 剩餘名額：報名人數達開班門檻後，報名系統才會在試算表「剩餘名額」填數字；空白 = 不顯示 */
function seat(s){const n=num(s.剩餘名額);return status(s)=='報名中'&&n?el('span','seat',`開班成功・剩 ${n} 位`):null}
/* 價格：早鳥截止留空時，自動設為課程日期前 3 週（21 天）；試算表有填就以填的為準 */
const EARLY_DAYS=21;
const ebEnd=s=>day(s.早鳥截止)||new Date(s.d.getFullYear(),s.d.getMonth(),s.d.getDate()-EARLY_DAYS);
function price(s,today){const full=num(s.原價),eb=num(s.早鳥價);if(!full&&!eb)return null;
 const p=el('div','price'),dl=ebEnd(s);
 if(eb&&full&&eb<full&&today<=dl)p.append(el('b','',money(eb)),el('span','',`早鳥價・${md(dl)} 前`),el('s','',`原價 ${money(full)}`));
 else p.append(el('b','',money(full||eb)));
 return p}
const dateTxt=d=>`${md(d)}（${WD[d.getDay()]}）`;
function course(g,today){
 const s=g[0],multi=g.length>1,open=g.some(x=>status(x)=='報名中');
 const card0=el('article','card'+(multi?' multi':''));if(!multi)card0.id=s.iso;
 const top=el('div','top');let d;
 if(multi){d=el('div','d',s.活動名稱);d.append(el('small','',`${g.length} sessions`))}
 else{d=el('div','d',dateTxt(s.d));d.append(el('small','',s.d.toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric',year:'numeric'})))}
 const st=multi?(open?'報名中':status(s)):status(s);
 top.append(d,el('span','tag2'+(st=='報名中'?'':' off'),st));card0.append(top);
 const c=el('div','body');card0.append(c);
 if(!multi&&s.活動名稱)c.append(el('div','t',s.活動名稱));
 const same=k=>g.every(x=>(x[k]||'')==(s[k]||''));
 const meta=[!multi&&s.時間,s.名額&&same('名額')&&`每場 ${s.名額} 人`].filter(Boolean).join('・');if(meta)c.append(el('div','m',meta));
 if(s.地點||s.集合點){const m=el('div','m');m.append((s.地點||'')+(s.集合點?`｜集合：${s.集合點}`:''));
  const mu=safeUrl(s.地圖連結);if(mu){const a=el('a','','地圖');a.href=mu;a.target='_blank';a.rel='noopener';m.append(' ',a)}c.append(m)}
 if(!multi){const p=price(s,today);if(p)c.append(p)}
 const fx=String(s.學習重點||'').split(/[、\n;；]+/).map(x=>x.trim()).filter(Boolean);
 if(fx.length){const fb=el('div','focus');fb.append(el('b','',multi?'學習重點':'本次學習重點'));const ul=el('ul');fx.forEach(x=>ul.append(el('li','',x)));fb.append(ul);c.append(fb)}
 if(s.自備物品)c.append(el('div','m',`請自備：${s.自備物品}`));
 if(s.備註&&(!multi||same('備註')))c.append(el('div','m',s.備註));
 if(!multi){const se=seat(s);if(se)c.append(se);c.append(signup(s));return card0}
 const box=el('div','pick');box.append(el('b','','開課場次'));
 const ul=el('ul');
 g.forEach(x=>{const li=el('li');li.id=x.iso;const w=el('div','w');
  w.append(el('span','dd',dateTxt(x.d)));
  const sub=[x.時間,!same('名額')&&x.名額&&`${x.名額} 人`,status(x)!='報名中'&&status(x)].filter(Boolean).join('・');if(sub)w.append(el('span','tt',sub));
  if(x.備註&&!same('備註'))w.append(el('span','tt',x.備註));
  const pr=price(x,today);if(pr)w.append(pr);
  const se=seat(x);if(se)w.append(se);
  li.append(w,signup(x,true));ul.append(li)});
 box.append(ul);c.append(box);return card0}
(async()=>{
 const t=new Date();const today=new Date(t.getFullYear(),t.getMonth(),t.getDate());
 const all=(await load()).map(s=>({...s,d:day(s.日期)})).filter(s=>s.d&&s.狀態!=='隱藏')
  .map(s=>({...s,iso:`${s.d.getFullYear()}-${String(s.d.getMonth()+1).padStart(2,'0')}-${String(s.d.getDate()).padStart(2,'0')}`}))
  .sort((a,b)=>a.d-b.d);
 const up=all.filter(s=>s.d>=today),past=all.filter(s=>s.d<today).reverse();
 const box=document.getElementById('sess');box.textContent='';
 if(up.length){const gs=new Map();up.forEach(s=>{const k=(s.活動名稱||'').trim()||s.iso;if(!gs.has(k))gs.set(k,[]);gs.get(k).push(s)});gs.forEach(g=>box.append(course(g,today)))}
 else{const p=el('p','empty','新課程規劃中，確定後會公布在這裡，也會在 IG 通知大家。');box.append(p)}
 if(past.length){const det=document.getElementById('past'),ul=det.querySelector('ul');det.hidden=false;
  det.querySelector('summary').textContent=`過往場次（${past.length}）`;
  past.forEach(s=>ul.append(el('li','',`${s.iso.replace(/-/g,'/')}　${s.活動名稱||''}${s.地點?'｜'+s.地點:''}`)))}
 /* hero：用最近一場的資訊 */
 if(up.length){const n=up[0];const nx=document.getElementById('next');nx.hidden=false;
  nx.append('下一堂課　');const a=el('a','',`${md(n.d)}（${WD[n.d.getDay()]}）${n.活動名稱||n.地點||''}`);a.href='#'+n.iso;nx.append(a);
  if(n.自備物品)document.getElementById('bringTxt').textContent=n.自備物品}
 if(location.hash.length>1){const tg=document.getElementById(decodeURIComponent(location.hash.slice(1)));if(tg)tg.scrollIntoView()}
})();
const g=document.getElementById('gal');
const step=d=>{const it=g.firstElementChild;const w=it?it.getBoundingClientRect().width+22:300;g.scrollBy({left:d*w,behavior:'smooth'})};
document.getElementById('galPrev').addEventListener('click',()=>step(-1));
document.getElementById('galNext').addEventListener('click',()=>step(1));
g.addEventListener('keydown',e=>{if(e.key==='ArrowRight'){e.preventDefault();step(1)}if(e.key==='ArrowLeft'){e.preventDefault();step(-1)}});
})();

/* 一幅畫的誕生：捲到畫面內才播放；系統設定「減少動態效果」時只顯示完成圖 */
(function(){
const v=document.getElementById('birthVid');if(!v)return;
if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)v.play().catch(()=>{});else v.pause()}),{threshold:.35}).observe(v);
})();
