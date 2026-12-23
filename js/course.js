/* MO 網站｜課程頁：依課程類型的「模板」產生頁面
   private＝家教課、program＝成人繪畫班、workshop＝工作坊（戶外與室內共用）
   網址：course.html?c=課程代號（成人班可加 &k=時段名稱）｜?t=類型代號（列出該類型課程）｜?n=活動名稱（沒有課程代號的場次） */
(async()=>{
const {el,dateTxt,status,OPEN,signupBtn,priceEl,statusEl,rich,lines,safeUrl,safePath,num,money,TODAY}=MO;
const D=await MO.load();const B=D.brand;MO.applyBrand(B);
const P=new URLSearchParams(location.search);const page=document.getElementById('page');page.textContent='';
const TBD='詳細內容整理中，歡迎透過 Instagram 詢問老師。';

/* ---------- 共用小元件 ---------- */
const band=(cls,id)=>{const s=el('section','band '+(cls||''));if(id)s.id=id;const i=el('div','in');s.append(i);page.append(s);return i};
const head=(box,eb,h,lead)=>{const d=el('div','head');d.append(el('div','eyebrow',eb),el('h2','',h));if(lead)d.append(el('p','lead',lead));box.append(d)};
const block=(title,content)=>{const b=el('div','blk');b.append(el('h3','',title));b.append(content);return b};
const tbd=()=>el('p','tbd',TBD);
function info(rows){const box=el('div','bring');const dl=el('dl');rows.filter(r=>r&&r[1]).forEach(([k,v])=>{const d=el('div');d.append(el('dt','',k));const dd=el('dd');
  if(v instanceof Node)dd.append(v);else String(v).split('\n').forEach((l,i)=>{if(i)dd.append(el('br'));dd.append(l)});d.append(dd);dl.append(d)});
 if(!dl.children.length)return null;box.append(el('h3','','課程資訊'),dl);return box}
function heroOf(c,t,ctaHref,ctaText){const h=el('header','band hero phero');const i=el('div','in');h.append(i);page.append(h);
 const L=el('div');const cr=el('p','crumb');const a0=el('a','','課程類型');a0.href='index.html#types';cr.append(a0);
 if(t){cr.append(' / ');const a1=el('a','',t.名稱);a1.href=`course.html?t=${encodeURIComponent(t.代號)}`;cr.append(a1)}L.append(cr);
 if(t&&t.英文)L.append(el('p','en tag',t.英文));L.append(titleEl(c.名稱));
 if((c.簡介||'').trim())L.append(el('p','sub',c.簡介));else if(t&&t.簡介)L.append(el('p','sub',t.簡介));
 const f=el('div','facts');[c.上課方式,c.時長,c.人數].filter(Boolean).forEach(x=>f.append(el('span','',x)));if(f.children.length)L.append(f);
 if(ctaHref){const cta=el('div','cta');const b=el('a','btn gold',ctaText);b.href=ctaHref;cta.append(b);L.append(cta)}
 i.append(L);const img=safePath(c.封面圖)||(t&&safePath(t.圖片));if(img){const s=el('div','shot cover');const im=el('img');im.src=img;im.alt='';s.append(im);i.append(s)}
 document.title=`${c.名稱}｜${B.品牌名稱||'MO'}`}
/* 「類型｜細節」：手機放不下時從「｜」後面換行 */
function titleEl(n){const h=el('h1');const i=n.indexOf('｜');if(i<0)h.textContent=n;else h.append(el('span','nb',n.slice(0,i+1)),el('span','nb',n.slice(i+1)));return h}
/* 報名步驟 */
function stepsBox(xs){const o=el('ol','steps');o.setAttribute('aria-label','報名步驟');xs.forEach((x,n)=>{const li=el('li');li.append(el('span','no',String(n+1)),el('span','',x));o.append(li)});return o}
/* 報名方案的日期（成人班選好時段後才顯示）：單期列出還沒開始的各期，三期同報列出全部三期；停課日寫在該期後面 */
function planDates(k,p){const all=/^三期/.test(p.方案);if(!k||(!all&&p.方案!='單期'))return null;
 const ts=all?k.terms:k.terms.filter(t=>t.from>=TODAY);if(!ts.length)return null;const ul=el('ul','pdates');
 const row=(n,d,off,st)=>{const li=el('li');li.append(el('span','n',n),el('span','',d));if(st)li.append(statusEl(st));if(off)li.append(el('span','off',off));ul.append(li)};
 ts.forEach(t=>row(t.name,`${t.fromTxt}–${t.to}`,t.off&&`（${t.off}）`,!all&&t.st));
 return ul}
/* 把選好的時段帶進成人班表單的「上課班級」；選項文字若對不上，表單只是不預選，不影響報名 */
const CLASS_ENTRY='entry.2054362357';
const withClass=(url,k)=>{const u=safeUrl(url);if(!u||!k||!/docs\.google\.com\/forms/.test(u))return url;const x=new URL(u);x.searchParams.set('usp','pp_url');x.searchParams.set(CLASS_ENTRY,`${k.name}｜${k.time}`);return x.href};
function plansBox(c,plans,k,pick){const g=el('div','plans'+(plans.length==3?' three':plans.length==2?' two':''));plans.forEach(p=>{const d=el('div','plan');const off=(String(p.單位||'').match(/（[^（）]*優惠[^（）]*）/)||[''])[0];const h=el('h3','',p.方案);if(off)h.append(el('span','nb off',off));d.append(h);if(p.說明)d.append(rich(p.說明));const pd=planDates(k,p);if(pd)d.append(pd);
  const pr=num(p.價格);const pe=el('div','price');if(pr){pe.append(el('b','',money(pr)));const u=String(p.單位||'').replace(off,'').trim();if(u)pe.append(el('span','',u))}else pe.append(el('span','ask','費用請洽詢'));d.append(pe);
  if(pick){const b=el('a','btn ink','先選擇時段');b.href='#plans';d.append(b)}else d.append(signupBtn({...p,報名連結:withClass(p.報名連結||c.報名連結,k)},B));g.append(d)});return g}
/* 時段切換：每個時段一個連結 */
function slotNav(c,ks,cur){const n=el('nav','slots');n.setAttribute('aria-label','上課時段');ks.forEach(k=>{const a=el('a');a.href=D.classLink(c,k)+'#plans';if(k===cur)a.setAttribute('aria-current','true');
  a.append(el('b','',k.name.replace(/班$/,'')),el('span','',k.time),el('span','',k.place));n.append(a)});return n}
function sessionsBox(ss,all){const box=el('div','sbox');if(!ss.length){box.append(el('p','empty','目前沒有開放報名的場次，新場次確定後會公布在這裡。'));return box}
 const ul=el('ul','slist');ss.forEach(x=>{const li=el('li');li.id=x.iso;const w=el('div','w');w.append(el('span','dd',dateTxt(x.d)));
  const th=(x.活動名稱||'').trim();if(th&&x.course&&th!=x.course.名稱)w.append(el('span','th',th));
  if(x.時間)w.append(el('span','tt',x.時間));
  if(x.備註)w.append(el('span','tt',x.備註));const pr=priceEl(x);if(pr)w.append(pr);if(OPEN(status(x)))w.append(statusEl(status(x)));/* 其他狀態由按鈕文字表示 */
  li.append(w,signupBtn(x,B,{small:true,label:'填寫報名表單'}));ul.append(li)});box.append(ul);return box}
function pastBox(ps){if(!ps.length)return null;const d=el('details','past');d.append(el('summary','',`過往場次（${ps.length}）`));const ul=el('ul');
 ps.forEach(s=>{const th=(s.活動名稱||'').trim();ul.append(el('li','',`${s.iso.replace(/-/g,'/')}${th&&s.course&&th!=s.course.名稱?'　'+th:''}${s.地點?'｜'+s.地點:''}`))});d.append(ul);return d}
function rulesAndFaq(c){const pol=D.policiesOf(c),fq=D.faqsOf(c);if(!pol.length&&!fq.length)return;
 const i=band('','rules');if(pol.length){head(i,'Notes','上課規範');const f=el('div','faq');pol.forEach(r=>{const d=el('details');d.append(el('summary','',r.標題),rich(r.內容));f.append(d)});i.append(f)}
 if(fq.length){const w=el('div');w.style.marginTop=pol.length?'48px':'0';head(w,'FAQ','常見問題');const f=el('div','faq');fq.forEach(q=>{const d=el('details');d.append(el('summary','',q.問題),rich(q.回答));f.append(d)});w.append(f);i.append(w)}}
const focusOf=(c,ss)=>{const src=c.學習重點||(ss[0]&&ss[0].學習重點)||'';const xs=lines(src);if(!xs.length)return null;const ul=el('ul','dots');xs.forEach(x=>ul.append(el('li','',x)));return ul};
const same=(ss,k)=>ss.length&&ss.every(x=>(x[k]||'')==(ss[0][k]||''))?ss[0][k]:'';

/* ---------- 模板：工作坊 ---------- */
/* 新地點沒有自己的課程介紹時，用同一套基本說明；時長由場次時間算出 */
const hours=ss=>{const m=String(same(ss,'時間')).match(/(\d{1,2}):(\d{2})\D+(\d{1,2}):(\d{2})/);if(!m)return'';const h=(m[3]*60+ +m[4]-m[1]*60-m[2])/60;return h>0?`${+h.toFixed(1)} 小時`:''};
const basics=(c,ss)=>c._auto&&c.類型!='indoor'?{適合對象:'無須繪畫基礎，歡迎不同程度的學員參加',上課方式:'戶外寫生・小班教學',時長:hours(ss),材料:'繪畫用紙由老師提供',注意事項:'尚未準備用具，可提前用 LINE 詢問老師租借或購買方式。'}:{};
function workshop(c,t){const all=D.sessionsOf(c),ss=all.filter(s=>s.d>=TODAY),ps=all.filter(s=>s.d<TODAY).reverse();c={...c,...basics(c,ss.length?ss:all)};
 heroOf({...c,名稱:c.類型=='indoor'&&!ss.length?'室內工作坊':D.headOf(c,ss)},t,ss.length?'#sessions':null,'前往報名');
 const i=band('info','sessions');const g=el('div','detail');i.append(g);const L=el('div','main'),R=el('aside');g.append(L,R);
 const fx=focusOf(c,ss);if(fx)L.append(block(ss.length>1||!ss.length?'學習重點':'本次學習重點',fx));
 const sb=el('div');if(ss.length)sb.append(stepsBox(['選場次','填表並匯款','老師確認']));sb.append(sessionsBox(ss));L.append(block('場次與報名',sb));const pb=pastBox(ps);if(pb)L.append(pb);
 const s0=ss[0]||all[0]||{};const where=el('span');const loc=c.地點||same(ss,'地點'),meet=same(ss,'集合點');
 if(loc||meet){where.append([loc,meet&&`集合：${meet}`].filter(Boolean).join('｜'));const mu=safeUrl(same(ss,'地圖連結'));if(mu){const a=el('a','','地圖');a.href=mu;a.target='_blank';a.rel='noopener';where.append(' ',a)}}
 const box=info([['適合對象',c.適合對象],['上課方式',c.上課方式],['時長',c.時長],['名額',c.人數||(same(ss,'名額')&&`每場滿 4 人開班，上限 ${same(ss,'名額')} 人`)],['地點',where.childNodes.length?where:''],['費用',c.費用說明],['課程材料',c.材料],['自備用具',c.自備用具||same(ss,'自備物品')],['注意事項',c.注意事項]]);
 if(box)R.append(box);rulesAndFaq(c)}

/* ---------- 模板：家教課 ---------- */
function privateLesson(c,t){const plans=D.plansOf(c);heroOf({...c,名稱:`${t.名稱}｜客製化時間與內容`},t,'#plans','前往報名');
 const i=band('info');const g=el('div','detail');i.append(g);const L=el('div','main'),R=el('aside');g.append(L,R);
 const how=document.createDocumentFragment();if(c.簡介)how.append(rich(c.簡介,{list:false}));if(c.課程規劃)how.append(rich(c.課程規劃));
 L.append(block('教學方式',how.childNodes.length?how:tbd()));
 const fx=focusOf(c,[]);if(fx)L.append(block('可以學到',fx));
 L.append(block('適合對象',c.適合對象?rich(c.適合對象):tbd()));
 const box=info([['上課方式',c.上課方式],['時長',c.時長],['人數',c.人數],['地點',c.地點],['費用',c.費用說明],['課程材料',c.材料],['自備用具',c.自備用具],['注意事項',c.注意事項]]);
 if(box){box.querySelector('h3').textContent='上課規格';R.append(box)}
 const j=band('','plans');head(j,'Plans','報名方案','上課時間由你和老師一起約定。');j.append(stepsBox(['填寫報名表單','LINE 確認時間','匯款並保留時段']));
 if(plans.length)j.append(plansBox(c,plans));else{j.append(tbd());const cta=el('div','cta');cta.append(signupBtn({...c,狀態:c.狀態||'洽詢'},B));j.append(cta)}
 rulesAndFaq(c)}

/* ---------- 模板：成人繪畫班 ---------- */
function program(c,t){const plans=D.plansOf(c),themes=D.themesOf(c),ss=D.sessionsOf(c).filter(s=>s.d>=TODAY);
 const ks=D.classesOf(c),k=ks.find(x=>x.name==P.get('k'))||(ks.length==1?ks[0]:null),pick=ks.length>1&&!k;
 /* 選好時段：標題、時間、地點只顯示這一班；還沒選：先請學員選時段 */
 if(k)heroOf({...c,名稱:`${c.名稱}｜${k.name.replace(/班$/,'')}`,簡介:' ',上課方式:k.time,時長:k.place},t,'#plans','前往報名');
 else heroOf(c,t,'#plans','前往報名');
 const j=band('','plans');
 if(ks.length>1){head(j,'Schedule',pick?'選擇上課時段':'上課時段');j.append(slotNav(c,ks,k));const h=el('h3','subhead','報名方案');j.append(h)}
 else head(j,'Registration','報名方案','可以報名單堂、單期或三期。');
 if(plans.length)j.append(stepsBox(['選時段','填表並匯款','老師確認']));
 j.append(plans.length?plansBox(c,plans,k,pick):tbd());
 if(k&&k.terms.some(t=>t.from>=TODAY&&t.st=='登記候補'))j.append(el('p','waitnote','標示「登記候補」的期別，請用官方 LINE 登記（@442kurjs）。'));
 const i=band('info');
 if(!ks.length&&c.課程規劃)i.append(block('開課日期與時段',rich(c.課程規劃)));
 if(themes.length){const ol=el('ol','themes');themes.forEach((x,n)=>{const li=el('li');li.append(el('span','no',x.序||String(n+1).padStart(2,'0')));
   const w=el('div');w.append(el('h4','',x.主題));const sub=[x.日期,x.時間].filter(Boolean).join('｜');if(sub)w.append(el('p','tt',sub));if(x.內容)w.append(rich(x.內容));
   const st=status(x);if(safeUrl(x.單一主題報名連結)&&OPEN(st))w.append(signupBtn({狀態:st,報名連結:x.單一主題報名連結},B,{small:true,label:'報名這個主題'}));
   li.append(w);ol.append(li)});i.append(block('課程主題',ol))}
 if(ss.length)i.append(block('上課日期',sessionsBox(ss)));
 const box=info([['適合對象',c.適合對象],['上課方式',c.上課方式],['上課時間',k&&`${k.time}（${c.時長}）`],['時長',!k&&c.時長],['人數',c.人數],['地點',k&&k.addr||c.地點],['課程材料',c.材料],['自備用具',c.自備用具],['注意事項',c.注意事項]]);if(box)i.append(box);
 rulesAndFaq(c)}

/* ---------- 類型頁：列出該類型的課程 ---------- */
function typePage(t,cs){const fake={名稱:t.名稱,簡介:t.簡介,封面圖:t.圖片};heroOf(fake,null);
 const i=band('info');head(i,t.英文||'Courses',t.代號=='workshop'?'近期工作坊':`${t.名稱}課程`);
 if(!cs.length){i.append(el('p','empty','目前沒有開放中的課程，新課程確定後會公布在這裡，也會在 IG 通知大家。'))}
 else{const l=el('div','ulist');cs.forEach(c=>{const ss=D.sessionsOf(c).filter(s=>s.d>=TODAY);const a=el('a','ucard');a.href=D.link(c);
  const st=ss.length?(ss.map(status).find(OPEN)||status(ss[0])):status(c);const top=el('div','utop');top.append(el('span','kind',t.名稱),el('span','tag2'+(OPEN(st)?'':' off'),st));a.append(top,el('h3','',t.代號=='workshop'?D.headOf(c,ss):D.titleOf(c,ss)));
  if(ss.length)a.append(el('p','udates',ss.slice(0,4).map(s=>dateTxt(s.d)).join('・')));else if(c.簡介)a.append(el('p','m',c.簡介));
  a.append(el('span','more','查看課程與報名 →'));l.append(a)});i.append(l)}
 rulesAndFaq({代號:'',類型:t.代號})}

/* ---------- 路由 ---------- */
const render=c=>{const t=D.type(c.類型);const tpl=(t&&t.模板)||'workshop';({private:privateLesson,program}[tpl]||workshop)(c,t)};
let c=null;
if(P.get('c'))c=D.courses.find(x=>x.代號==P.get('c'));
else if(P.get('n'))c=D.courses.find(x=>x.名稱==P.get('n'));
if(c)render(c);
else if(P.get('t')&&D.type(P.get('t'))){const t=D.type(P.get('t'));let cs=D.courses.filter(x=>D.kind(x.類型)==t.代號);
 /* 工作坊只列有開課日期的；都沒有時顯示「新課程確定後會公布」 */
 if(t.代號=='workshop')cs=cs.filter(x=>D.sessionsOf(x).some(s=>s.d>=TODAY));
 if(cs.length==1)render(cs[0]);else typePage(t,cs)}
else{const i=band();i.append(el('p','empty','找不到這個課程，可能已經結束或改名了。'));const a=el('a','btn ink','回到首頁看所有課程');a.href='index.html#upcoming';const d=el('div','cta');d.append(a);i.append(d)}
MO.phrase();
if(location.hash.length>1){const tg=document.getElementById(decodeURIComponent(location.hash.slice(1)));if(tg)tg.scrollIntoView({behavior:'instant'})}
})();
