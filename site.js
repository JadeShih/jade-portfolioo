/* Jade Shih 作品集：全站共用程式；每段都會先檢查頁面上有沒有對應元素 */
/* 轉換追蹤：送事件到 GTM（dataLayer），GTM 再轉給 GA4；Clarity 也記一份方便篩錄影
   - copy_email：聯絡頁「複製 Email」按鈕（在複製那段呼叫）
   - click_email / click_line / click_threads：全站任何 Email、LINE、Threads 連結被點，link_location = 在頁面哪一區（nav／footer／main）
   - generate_lead：聯絡表單真的寄出成功才送（在下面表單那段呼叫），services = 勾選的服務；不送姓名、Email 等個資 */
window.jadeTrack=function(name,params){
  var d={event:name};for(var k in params)d[k]=params[k];
  (window.dataLayer=window.dataLayer||[]).push(d);
  if(typeof window.clarity==='function')window.clarity('event',name);
};
document.addEventListener('click',function(e){
  var a=e.target.closest&&e.target.closest('a[href]');if(!a)return;
  var h=a.getAttribute('href'),ev=/^mailto:/i.test(h)?'click_email':/\/\/(line\.me|lin\.ee)\//i.test(h)?'click_line':/\/\/(www\.)?threads\.(net|com)\//i.test(h)?'click_threads':'';
  if(!ev)return;
  var zone=a.closest('footer')?'footer':a.closest('nav,header')?'nav':'main';
  window.jadeTrack(ev,{link_location:zone});
},true);
(function(){
  var f=document.getElementById('heroFrame'),l=document.getElementById('frameSize');
  if(!f||!l||!('ResizeObserver' in window))return;
  new ResizeObserver(function(){l.textContent='Size '+Math.round(f.offsetWidth)+' × '+Math.round(f.offsetHeight)}).observe(f);
})();
/* 整頁 YOU 游標：只在有滑鼠、且沒開「減少動態效果」時啟用 */
(function(){
  var c=document.getElementById('ycur');
  if(!c||!window.matchMedia)return;
  var fine=matchMedia('(hover:hover) and (pointer:fine)'),calm=matchMedia('(prefers-reduced-motion: reduce)');
  if(!fine.matches||calm.matches)return;
  document.documentElement.classList.add('has-ycur');
  var x=-100,y=-100,queued=false;
  function draw(){queued=false;c.style.transform='translate3d('+(x-5)+'px,'+(y-3)+'px,0)'}
  // 用 pointer 事件：刮刮樂等元件按下時會擋掉 mousemove，游標才不會卡住
  document.addEventListener('pointermove',function(e){
    if(e.pointerType&&e.pointerType!=='mouse')return;
    x=e.clientX;y=e.clientY;c.classList.add('is-on');
    c.classList.toggle('is-link',!!(e.target.closest&&e.target.closest('a,button,[role="button"],label,summary')));
    if(!queued){queued=true;requestAnimationFrame(draw)}
  },{passive:true});
  document.addEventListener('mouseleave',function(){c.classList.remove('is-on')});
  document.addEventListener('pointerdown',function(){c.classList.add('is-down')});
  document.addEventListener('pointerup',function(){c.classList.remove('is-down')});
})();

/* 抵達提示：點貼紙或導覽捲到區塊後，標題做一次「關卡開始」動畫 */
(function(){
  function arrive(id){
    var t=document.getElementById(id);if(!t)return;
    var h=t.querySelector('.sec__title');if(!h)return;
    h.classList.remove('is-arriving');void h.offsetWidth;h.classList.add('is-arriving');
  }
  document.addEventListener('click',function(e){
    var a=e.target.closest&&e.target.closest('a[href^="#"]');if(!a)return;
    var id=a.getAttribute('href').slice(1);if(!id||id==='top'||id==='main')return;
    var done=false;function go(){if(done)return;done=true;arrive(id)}
    if('onscrollend' in window){window.addEventListener('scrollend',go,{once:true});setTimeout(go,1600)}else setTimeout(go,800);
  });
  document.querySelectorAll('.sec__title').forEach(function(h){h.addEventListener('animationend',function(){h.classList.remove('is-arriving')})});
})();

/* 首頁貼紙：手機、平板直式（≤900px）移進虛線框（小色盤＋T 也一起移進框的左下角）；變寬時放回原位（框外、相對整個首屏定位） */
(function(){
  var nav=document.querySelector('.page-home .stickers'),frame=document.getElementById('heroFrame');
  if(!nav||!frame||!window.matchMedia)return;
  var home=nav.parentNode,next=nav.nextSibling,mq=matchMedia('(max-width:900px)'),tools=document.querySelector('.page-home .hero__tools'),tHome=tools&&tools.parentNode,tNext=tools&&tools.nextSibling;
  function place(){if(mq.matches){if(nav.parentNode!==frame)frame.appendChild(nav);if(tools&&tools.parentNode!==frame)frame.appendChild(tools)}else{if(nav.parentNode!==home)home.insertBefore(nav,next);if(tools&&tools.parentNode!==tHome)tHome.insertBefore(tools,tNext)}}
  place();if(mq.addEventListener)mq.addEventListener('change',place);
})();
/* 首頁手機、平板直式：貼紙疊在虛線框右下角，一次只出現一張、每 3 秒換下一張；點了照常前往該頁
   （捲出畫面或切到別的分頁就暫停；減少動態偏好時固定顯示第一張；看不到的那幾張不能點、鍵盤也跳過） */
(function(){
  var nav=document.getElementById('stickerNav');if(!nav||!document.body.classList.contains('page-home'))return;
  var list=[].slice.call(nav.querySelectorAll('.sticker'));if(list.length<2)return;
  var mq=matchMedia('(max-width:900px)'),calm=matchMedia('(prefers-reduced-motion:reduce)'),cur=0,timer=null,seen=true;
  function show(n){cur=n;list.forEach(function(s,k){var on=k===n;s.classList.toggle('is-on',on);s.tabIndex=on?0:-1;s.setAttribute('aria-hidden',on?'false':'true')})}
  function sync(){var run=mq.matches&&!calm.matches&&seen&&!document.hidden;
    if(run&&!timer)timer=setInterval(function(){show((cur+1)%list.length)},3000);else if(!run&&timer){clearInterval(timer);timer=null}}
  function setup(){if(mq.matches)show(cur);else list.forEach(function(s){s.classList.remove('is-on');s.removeAttribute('tabindex');s.removeAttribute('aria-hidden')});sync()}
  document.addEventListener('visibilitychange',sync);
  if('IntersectionObserver' in window)new IntersectionObserver(function(es){seen=es[0].isIntersecting;sync()}).observe(nav);
  [mq,calm].forEach(function(q){q.addEventListener?q.addEventListener('change',setup):q.addListener(setup)});
  setup();
})();
/* 首頁手機：橫向滑動列下方加位置圓點，滑動時標出目前那張（只在 ≤760px 顯示，圓點只是提示、不能點） */
(function(){
  var list=[['.page-home .timeline','li'],['.page-home .deck__track','.deck__item'],['.page-home .gw__grid','.gw__cell'],['.page-home .ind-grid','.ind']];
  list.forEach(function(p){
    var sc=document.querySelector(p[0]);if(!sc)return;
    var items=[].slice.call(sc.querySelectorAll(':scope>'+p[1]));if(items.length<2)return;
    var pg=document.createElement('div');pg.className='pager';pg.setAttribute('aria-hidden','true');
    items.forEach(function(){pg.appendChild(document.createElement('span'))});
    sc.parentNode.insertBefore(pg,sc.nextSibling);
    var dots=[].slice.call(pg.children),cur=-1,raf=0;
    function upd(){raf=0;
      var r=sc.getBoundingClientRect(),pad=parseFloat(getComputedStyle(sc).paddingLeft)||0,best=0,bd=1e9;
      if(sc.scrollLeft>=sc.scrollWidth-sc.clientWidth-2)best=items.length-1;
      else items.forEach(function(it,i){var d=Math.abs(it.getBoundingClientRect().left-r.left-pad);if(d<bd){bd=d;best=i}});
      if(best!==cur){if(cur>=0)dots[cur].classList.remove('is-on');dots[best].classList.add('is-on');cur=best}
    }
    sc.addEventListener('scroll',function(){if(!raf)raf=requestAnimationFrame(upd)},{passive:true});
    window.addEventListener('resize',upd);upd();
  });
})();
/* 首頁合作品牌跑馬燈：觸控時點一下品牌列就暫停、再點一下繼續播放
   （手指有移動、或開始左右滑卡片，就不算點擊；桌機滑鼠維持移上去暫停） */
(function(){
  [].forEach.call(document.querySelectorAll('.ind .marquee'),function(m){
    var box=m.closest('.ind'),sx=0,sy=0,t0=0,down=false;
    m.addEventListener('pointerdown',function(e){if(e.pointerType==='mouse')return;down=true;sx=e.clientX;sy=e.clientY;t0=Date.now()});
    m.addEventListener('pointerup',function(e){
      if(!down)return;down=false;
      if(Math.abs(e.clientX-sx)<10&&Math.abs(e.clientY-sy)<10&&Date.now()-t0<600)box.classList.toggle('is-paused');
    });
    m.addEventListener('pointercancel',function(){down=false});
  });
})();
/* 「點貼紙探索」提示：滑鼠碰到或鍵盤移到任一張貼紙，就把提示收起來 */
(function(){
  var n=document.getElementById('stickerNav');if(!n)return;
  function done(e){if(e.target.closest&&e.target.closest('.sticker'))n.classList.add('is-hinted')}
  n.addEventListener('pointerover',done);n.addEventListener('focusin',done);
})();
/* 桌機第一屏一定看得到完整的 Hero 框：字型載入後量實際位置，太低就把大標題縮小（手機版可以捲動，不縮） */
(function(){
  var t=document.querySelector('.hero__title'),a=document.getElementById('heroFrame');
  if(!t||!a||!window.matchMedia)return;
  var wide=matchMedia('(min-width:901px)');
  function absBottom(el){var y=el.offsetHeight;while(el){y+=el.offsetTop;el=el.offsetParent}return y}
  function fit(){
    t.style.fontSize='';
    if(!wide.matches)return;
    var fs=parseFloat(getComputedStyle(t).fontSize),over=absBottom(a)+32-window.innerHeight;
    if(over>0){
      var perPx=t.offsetHeight/fs;
      t.style.fontSize=Math.max(52,Math.floor(fs-over/perPx))+'px';
    }
  }
  var raf;function q(){cancelAnimationFrame(raf);raf=requestAnimationFrame(fit)}
  fit();
  if(document.fonts){if(document.fonts.ready)document.fonts.ready.then(q);if(document.fonts.addEventListener)document.fonts.addEventListener('loadingdone',q)}
  window.addEventListener('load',q);window.addEventListener('resize',q);
})();

/* 首頁 hero 分鏡（動態都在 CSS，這裡只負責換幕）
   桌機：貼紙先在中間由小變大疊好（約 0.77 秒），停約 0.25 秒散到四周，標題與副標同時出現
   手機、平板直式：貼紙排在標題下方一排、進場依序彈出，不需要換幕，直接進入散開後的狀態 */
(function(){
  var hero=document.querySelector('.page-home .hero');
  if(!hero||!window.matchMedia)return;
  var desk=matchMedia('(min-width:901px)'),calm=matchMedia('(prefers-reduced-motion: reduce)');
  function scatter(){hero.classList.add('is-scattered')}
  if(desk.matches&&!calm.matches)setTimeout(scatter,1000);else scatter();
  if(desk.addEventListener)desk.addEventListener('change',scatter);
})();

/* 經歷、合作品牌、技能卡與 Playground 插圖：每次捲到畫面中段都跳出、離開時縮小消失；不支援或要求減少動態時直接顯示 */
(function(){
  var arts=document.querySelectorAll('.exp-art,.brands-art,.pg-art,.skill-cards');
  if(!arts.length||!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  /* 每次捲進畫面中段就跳出來；離開中段（往上捲過或往回捲）時縮小消失，下次捲回來再跳一次 */
  var io=new IntersectionObserver(function(es){es.forEach(function(e){var t=e.target;
    if(e.isIntersecting){if(!t.classList.contains('is-in')){t.classList.remove('is-armed');t.classList.remove('is-out');t.classList.add('is-in')}}
    else if(t.classList.contains('is-in')){t.classList.remove('is-in');t.classList.add('is-out')}})},{threshold:.15,rootMargin:'-8% 0px -20% 0px'});
  [].forEach.call(arts,function(a){a.classList.add('is-armed');io.observe(a)});
})();

/* 複製 Email：剪貼簿被擋時改成選取文字，讓使用者自己按 Ctrl+C */
(function(){
  document.querySelectorAll('.contact__copy').forEach(function(b){
    var label=b.textContent;
    function done(t){b.textContent=t;b.classList.add('is-done');setTimeout(function(){b.textContent=label;b.classList.remove('is-done')},1800)}
    b.addEventListener('click',function(){
      var v=b.getAttribute('data-copy'),mail=b.parentNode.querySelector('.contact__mail');
      window.jadeTrack('copy_email',{link_location:'main'});
      function fallback(){var r=document.createRange();r.selectNodeContents(mail);var sel=getSelection();sel.removeAllRanges();sel.addRange(r);done('已選取，按 Ctrl+C')}
      if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(v).then(function(){done('已複製')},fallback)}else fallback();
    });
  });
})();

/* About 頁：網址帶 #exp-2024 這類錨點時，自動展開對應的經歷並捲過去 */
(function(){
  function openFromHash(){
    var id=location.hash.slice(1);if(!id)return;
    var el=document.getElementById(id);
    if(el&&el.tagName==='DETAILS'){el.open=true;setTimeout(function(){el.scrollIntoView({block:'start'})},60)}
  }
  openFromHash();window.addEventListener('hashchange',openFromHash);
})();

/* Let's talk 專案需求詢價表單：檢查必填欄位後，透過 Web3Forms 直接寄到 Jade 的 Gmail
   （網站是靜態網頁，沒有自己的伺服器，所以用 Web3Forms 代寄。金鑰只能用來寄信到 Jade 的信箱，放在網頁上是正常的）
   - 設計需求類型可複選；依選到的服務顯示對應的補充欄位（.ct-cond[data-for]），最新點的排最上面；沒顯示的欄位不會寄出
     （2026-12-18 表單拿掉了設計需求類型與補充欄位；這段程式在沒有這些欄位時會自動略過）
   - 寄出時依畫面順序把所有看得到、有填的欄位整理成「區塊編號 欄位名稱：內容」，複選用「、」串起來 */
(function(){
  var f=document.getElementById('inquiry');if(!f)return;
  var TO='hello@jadeshihdesign.com',KEY='5c86ddab-67ae-4f37-9f02-f7ffe59c913f';
  var btn=f.querySelector('button[type="submit"]'),label=btn.querySelector('span'),st=document.getElementById('f-status');
  var svcBox=document.getElementById('f-services'),svcs=[].slice.call(f.querySelectorAll('input[name="service"]'));
  var conds=[].slice.call(f.querySelectorAll('.ct-cond[data-for]'));
  var date=document.getElementById('f-date'),tbd=document.getElementById('f-date-tbd');
  function chosen(){return svcs.filter(function(i){return i.checked}).map(function(i){return i.value})}
  /* 看不到的欄位一律 disabled：不會被鍵盤 Tab 到，也不會被收進寄出的內容 */
  function setOn(box,on){box.hidden=!on;[].forEach.call(box.querySelectorAll('input,select,textarea'),function(el){el.disabled=!on})}
  /* 補充區塊依「點選順序」排：最新點的服務，它的區塊排在服務類型正下方（最上面），不用往下找 */
  var order=chosen(),anchor=svcBox;
  function arrange(){
    var prev=anchor;
    order.forEach(function(v){var box=conds.filter(function(b){return b.getAttribute('data-for')===v})[0];
      if(box){if(prev.nextElementSibling!==box)prev.parentNode.insertBefore(box,prev.nextElementSibling);prev=box}});
  }
  function sync(){
    var c=chosen();
    order=order.filter(function(v){return c.indexOf(v)>-1});
    c.forEach(function(v){if(order.indexOf(v)<0)order.push(v)});
    arrange();
    conds.forEach(function(box){setOn(box,c.indexOf(box.getAttribute('data-for'))>-1)});
    if(tbd)date.disabled=tbd.checked;
  }
  /* 每個補充區塊右上角的 ✕：等於取消這個服務（區塊收起來，焦點回到那顆服務按鈕） */
  conds.forEach(function(box){
    var v=box.getAttribute('data-for'),inp=svcs.filter(function(i){return i.value===v})[0];if(!inp)return;
    var x=document.createElement('button');x.type='button';x.className='ct-cond__x';x.setAttribute('aria-label','移除「'+v+'」');x.innerHTML='<span aria-hidden="true">✕</span>';
    x.addEventListener('click',function(){inp.checked=false;sync();if(svcBox.classList.contains('is-invalid'))checkSvc();inp.focus({preventScroll:true})});
    box.insertBefore(x,box.firstChild);
  });
  svcs.forEach(function(i){i.addEventListener('change',function(){if(i.checked){order=order.filter(function(v){return v!==i.value});order.unshift(i.value)}sync();if(svcBox.classList.contains('is-invalid'))checkSvc()})});
  /* 同一組裡選「尚未確定」就取消其他選項；選其他選項就取消「尚未確定」 */
  [].forEach.call(f.querySelectorAll('.ct-choice input[type="checkbox"]:not([name="service"])'),function(i){i.addEventListener('change',function(){
    if(!i.checked)return;var g=f.querySelectorAll('input[name="'+i.name+'"]');
    [].forEach.call(g,function(o){if(o!==i&&(i.value==='尚未確定'||o.value==='尚未確定'))o.checked=false});
  })});
  if(tbd)tbd.addEventListener('change',function(){date.disabled=tbd.checked;if(tbd.checked)date.value=''});

  var rules=[['f-name','e-name',function(v){return v?'':'請填寫您的姓名'}],
             ['f-email','e-email',function(v){return !v?'請填寫 Email':(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)?'':'Email 格式不正確，請再確認')}]]; // 需求說明改為選填
  function check(r){var el=document.getElementById(r[0]),er=document.getElementById(r[1]),m=r[2](el.value.trim());er.textContent=m;el.classList.toggle('is-invalid',!!m);el.setAttribute('aria-invalid',m?'true':'false');if(m)el.setAttribute('aria-describedby',r[1]);return !m}
  function checkSvc(){if(!svcBox)return true;var m=chosen().length?'':'請至少選擇一項服務類型';document.getElementById('e-services').textContent=m;svcBox.classList.toggle('is-invalid',!!m);return !m}
  rules.forEach(function(r){var el=document.getElementById(r[0]);el.addEventListener('input',function(){if(el.classList.contains('is-invalid'))check(r)})});

  /* 整理寄出的內容：欄位名稱取 data-label，前面加上所在區塊編號（01–04）
     「設計需求類型」每項加編號（① 平面設計、② 包裝設計…）；
     各服務的補充題合併成一個區塊（例：「02 ① 平面設計」底下一行一題），
     區塊編號、順序跟「設計需求類型」那一行一樣，緊接在它後面 */
  var NUM=['①','②','③','④','⑤','⑥','⑦','⑧','⑨','⑩'];
  function collect(){
    var rows=[],groups={},seen={},svcNo='';
    [].forEach.call(f.querySelectorAll('[data-label]'),function(box){
      var name=box.getAttribute('data-label'),val='';
      if(box.closest('[hidden]'))return;
      if(box.tagName==='FIELDSET'){val=[].filter.call(box.querySelectorAll('input:checked:not(:disabled)'),function(){return true}).map(function(i){return i.value}).join('、')}
      else if(box.id==='f-date'&&tbd&&tbd.checked){val='尚未確定'}
      else{if(box.disabled)return;val=box.value.trim()}
      var sec=box.closest('.ct-sec'),no=sec?sec.querySelector('.ct-sec__no').textContent+' ':'';
      var cond=box.closest('.ct-cond[data-for]');
      if(cond){var g=cond.getAttribute('data-for');(groups[g]=groups[g]||[]).push(name.split('｜').pop()+'：'+(val||'—'));return}
      var key=no+name;if(seen[key])return;seen[key]=1;
      if(box===svcBox){svcNo=no;rows.push([key,chosen().map(function(v,i){return NUM[i]+' '+v}).join('、')||'—']);rows.push(null);return}
      rows.push([key,val||'—']);
    });
    var out={};
    rows.forEach(function(r){
      if(r){out[r[0]]=r[1];return}
      chosen().forEach(function(v,i){if(groups[v])out[svcNo+NUM[i]+' '+v]=groups[v].join('\n')});
    });
    return out;
  }
  function busy(on){btn.disabled=on;btn.setAttribute('aria-busy',on?'true':'false');label.textContent=on?'送出中…':'送出需求'}
  function fail(){
    st.className='ct-status-msg is-error';
    st.innerHTML='';st.appendChild(document.createTextNode('送出失敗，可能是網路不穩。請稍後再試，或直接寄信到 '));
    var a=document.createElement('a');a.href='mailto:'+TO;a.textContent=TO;st.appendChild(a);st.appendChild(document.createTextNode('。'));
  }
  f.addEventListener('submit',function(e){
    e.preventDefault();
    if(document.getElementById('f-bot').checked)return;
    var okS=checkSvc(),ok=rules.map(check).every(Boolean)&&okS;
    if(!ok){var first=f.querySelector('.is-invalid');if(first){(first.matches('fieldset')?first.querySelector('input'):first).focus()}st.textContent='';return}
    busy(true);st.className='ct-status-msg';st.textContent='';
    var c=chosen(),name=document.getElementById('f-name').value.trim(),email=document.getElementById('f-email').value.trim();
    var data={access_key:KEY,subject:'作品集專案詢價｜'+(c.length?c.join('、')+'｜':'')+name,from_name:'Jade Shih 作品集',replyto:email};
    var fields=collect();for(var k in fields)data[k]=fields[k];
    fetch('https://api.web3forms.com/submit',{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify(data)})
    .then(function(r){return r.json().then(function(d){return r.ok&&d.success})})
    .then(function(sent){
      busy(false);
      if(!sent){fail();return}
      window.jadeTrack('generate_lead',{form_name:'inquiry',services:c.join('、')});
      f.reset();sync();st.className='ct-status-msg is-done';st.textContent='已送出，謝謝您！我會依需求評估後，盡快回覆到您留下的 Email。';
    })
    .catch(function(){busy(false);fail()});
  });
  f.__collect=collect; // 方便除錯：在主控台執行 document.getElementById('inquiry').__collect() 可預覽寄出的內容
  sync();
})();

/* Works 頁：依產業篩選作品，並顯示數量
   - 篩選器是產業（data-industry）：全部／金融財經／健康美妝／消費科技；作品類型（data-cat）是卡片上的小標籤
   - 網址 ?industry=finance 直接帶入產業（開發客戶時傳這個連結）；?cat=graphic 帶入作品類型（About 能力卡用），可在數量那行清除
   - 看得到的卡片依序重新編號 01、02…（不會因為篩選出現跳號）
   - 選到有 data-pitch 的產業時，作品上方出現一句定位文字 */
(function(){
  var bar=document.querySelector('.wk-filters');if(!bar)return;
  var cards=[].slice.call(document.querySelectorAll('.wk-card')),btns=[].slice.call(bar.querySelectorAll('.wk-filter')),out=document.getElementById('wkCount'),pitch=document.getElementById('wkPitch');
  var TYPES={graphic:'平面設計',integrated:'整合設計',uiux:'UI/UX'},alias={package:'integrated',event:'integrated',video:'integrated'}; // 舊分類網址
  /* 卡片配色：照順序排，每張都跟前 3 張不同色 → 一排 3 張（上下左右）、2 張、1 張都不會跟相鄰的撞色；
     六色平均使用；「全部」時前 4 件沿用首頁精選的顏色（HTML 已先寫好同樣結果，載入時不會閃色） */
  var TONES=['lime','coral','cyan','yellow','pink','lavender'],SEED=['coral','cyan','lime','lavender'];
  function paint(list,seed){
    var out=[];
    list.forEach(function(c,i){
      var t;
      if(seed&&i<SEED.length)t=SEED[i];
      else{
        var prev=out.slice(-3),cnt=function(x){return out.filter(function(y){return y===x}).length};
        var ok=TONES.filter(function(x){return prev.indexOf(x)<0}),m=Math.min.apply(null,ok.map(cnt));
        ok=ok.filter(function(x){return cnt(x)===m});
        t=ok[(Math.imul(i+1,2654435761)>>>16)%ok.length];
      }
      out.push(t);c.setAttribute('data-tone',t);
    });
  }
  var curK='all',curT='';
  /* data-industry 可以有多個產業（空白隔開），例如 29 廣告視覺合輯同時屬於消費科技與金融財經 */
  function match(c,k,t){return (k==='all'||(' '+c.getAttribute('data-industry')+' ').indexOf(' '+k+' ')>-1)&&(!t||c.getAttribute('data-cat')===t)}
  function counts(){btns.forEach(function(b){var k=b.getAttribute('data-filter'),n=cards.filter(function(c){return match(c,k,curT)}).length;b.querySelector('.wk-filter__n').textContent=n;b.disabled=!n}) /* 帶入類型後沒有作品的產業先停用，避免點了出現空白 */}
  /* 手機看「全部」時先顯示前 12 張，其餘按「看更多作品」再展開（選產業或類型時照常全部顯示）；
     聯絡卡放在最後一排剩下的空格（一排 3 張時補滿 2 格、2 張時補 1 格，剛好排滿就自己一整排） */
  var grid=document.getElementById('wkGrid'),more=document.getElementById('wkMore'),cta=document.getElementById('wkCta'),LIMIT=12,expanded=false;
  var mob=matchMedia('(max-width:760px)');
  /* 選了某個產業時，卡片有 data-rank-產業（例如 data-rank-finance）就照它排前面，其餘照 HTML 原本順序；選「全部」時回到原本順序 */
  var seq=cards;
  function rk(c,k){var r=c.getAttribute('data-rank-'+k);return r?+r:100+cards.indexOf(c)}
  function arrange(k){seq=k==='all'?cards:cards.slice().sort(function(a,b){return rk(a,k)-rk(b,k)});var anchor=more||cta;if(grid&&anchor)seq.forEach(function(c){grid.insertBefore(c,anchor)})}
  function layout(){
    var vis=seq.filter(function(c){return !c.hidden}),clip=curK==='all'&&!curT&&!expanded&&mob.matches&&vis.length>LIMIT;
    vis.forEach(function(c,i){c.classList.toggle('is-extra',clip&&i>=LIMIT)});
    if(more){more.hidden=!clip;if(clip)more.querySelector('span').textContent='看全部 '+vis.length+' 件作品'}
    /* 手機還沒按「看全部」時先不出現聯絡卡：避免兩顆按鈕疊在一起；展開後它會出現在全部作品的最後 */
    if(cta)cta.hidden=clip;
    if(cta&&grid){var cols=getComputedStyle(grid).gridTemplateColumns.split(' ').length;
      /* 桌機底層 24 欄、一般卡佔 8 欄；「全部」時精選 6 件剛好排滿前 4 排（96 格），其餘照一般卡算 */
      if(cols===24){var nn=clip?LIMIT:vis.length,units=grid.classList.contains('is-feat-layout')?96+(nn-6)*8:nn*8,r24=units%24;cta.style.gridColumn=r24?'span '+(24-r24):'1 / -1';return}
      var lead=grid.querySelector('.wk-card.is-lead:not([hidden])'),
      /* 平板 2 欄：大卡佔滿一排（多 1 格） */
      extra=lead&&cols===2?1:0,shown=(clip?LIMIT:vis.length)+extra,rem=shown%cols;cta.style.gridColumn=cols>1&&rem?'span '+(cols-rem):'1 / -1'}
  }
  if(more)more.addEventListener('click',function(){expanded=true;var first=seq.filter(function(c){return c.classList.contains('is-extra')})[0];layout();if(first)first.focus({preventScroll:true})});
  if(mob.addEventListener)mob.addEventListener('change',layout);window.addEventListener('resize',layout);
  /* 有些作品只在特定產業當精選（例如 data-feat-in="health"）：選到那個產業才貼上「精選」貼紙、套上精選底色；「全部」與其他產業維持一般卡 */
  var featTpl=document.querySelector('.wk-card .wk-feat-tag'),featIn=cards.filter(function(c){return c.hasAttribute('data-feat-in')});
  function feat(k){featIn.forEach(function(c){var on=(' '+c.getAttribute('data-feat-in')+' ').indexOf(' '+k+' ')>-1,tag=c.querySelector('.wk-feat-tag'),icon=c.querySelector('.jade-project-card__icon');
    if(on&&!tag&&featTpl&&icon)icon.parentNode.insertBefore(featTpl.cloneNode(true),icon);else if(!on&&tag)tag.parentNode.removeChild(tag)})}
  function apply(k,anim){
    var b0=btns.filter(function(b){return b.getAttribute('data-filter')===k})[0];if(!b0){k='all';b0=btns[0]}
    var all=k==='all'&&!curT,n=0;
    arrange(k);feat(k);
    paint(seq.filter(function(c){return match(c,k,curT)}),all);
    seq.forEach(function(c){
      var on=match(c,k,curT);
      c.hidden=!on;c.classList.remove('is-in');
      if(on){n++;var i=c.querySelector('.jade-project-card__index');if(i)i.textContent=(n<10?'0':'')+n;if(anim){void c.offsetWidth;c.classList.add('is-in')}}
    });
    btns.forEach(function(b){b.setAttribute('aria-pressed',b===b0?'true':'false')});
    var name=k==='all'?'全部作品':b0.firstChild.textContent;
    out.textContent=(curT?name+'・'+TYPES[curT]:name)+'・共 '+n+' 件';
    /* 從 About 帶進來的作品類型：在篩選列最前面顯示成「平面設計 ✕」的已套用標籤，按 ✕ 清除後就消失 */
    var chip=bar.querySelector('.wk-applied');
    if(curT&&!chip){chip=document.createElement('button');chip.type='button';chip.className='wk-filter wk-applied';
      chip.addEventListener('click',function(){curT='';counts();apply(curK,true);var f=btns.filter(function(b){return b.getAttribute('aria-pressed')==='true'})[0];if(f)f.focus()});bar.insertBefore(chip,bar.firstChild)}
    if(chip){if(curT){chip.innerHTML='';chip.appendChild(document.createTextNode(TYPES[curT]));var xx=document.createElement('span');xx.className='wk-applied__x';xx.setAttribute('aria-hidden','true');xx.textContent='✕';chip.appendChild(xx);chip.setAttribute('aria-label','清除作品類型：'+TYPES[curT])}else{bar.removeChild(chip)}}
    var p=b0.getAttribute('data-pitch');if(pitch){pitch.hidden=!p;pitch.textContent=p||''}
    /* 產業有定位文字時，數量那行不用再寫（按鈕上已有件數） */
    out.hidden=!!p;
    curK=k;if(grid)grid.classList.toggle('is-feat-layout',all);layout();
    try{var u=new URL(location.href);u.searchParams.delete('cat');if(curT)u.searchParams.set('cat',curT);
      if(k==='all')u.searchParams.delete('industry');else u.searchParams.set('industry',k);history.replaceState(history.state,'',u)}catch(e){}
  }
  btns.forEach(function(b){b.addEventListener('click',function(){apply(b.getAttribute('data-filter'),true)})});
  /* 手機分類列一排左右滑：還有內容在畫面外的那一側淡出提示；點了某個分類就把它捲進畫面 */
  function fade(){var max=bar.scrollWidth-bar.clientWidth;bar.classList.toggle('can-l',bar.scrollLeft>4);bar.classList.toggle('can-r',max-bar.scrollLeft>4)}
  bar.addEventListener('scroll',fade,{passive:true});window.addEventListener('resize',fade);
  btns.forEach(function(b){b.addEventListener('click',function(){if(bar.scrollWidth>bar.clientWidth&&b.scrollIntoView)b.scrollIntoView({inline:'nearest',block:'nearest',behavior:'smooth'})})});
  setTimeout(fade,0);
  var qi='',qc='';try{var sp=new URL(location.href).searchParams;qi=sp.get('industry')||'';qc=sp.get('cat')||''}catch(e){}
  qc=alias[qc]||qc;curT=TYPES[qc]?qc:'';
  counts();apply(qi||'all',true);
})();

/* 作品詳細頁：點擊照片放大檢視（可用左右鍵切換、Esc 關閉）
   - .cs-stack__item 與 [data-lb="群組"]：同群組的圖片可左右切換
   - [data-lb-set="圖1|圖2|..."]：點擊後瀏覽這組圖片（例如提案的每一頁） */
(function(){
  var triggers=[].slice.call(document.querySelectorAll('.cs-stack__item,[data-lb],[data-lb-set]'));if(!triggers.length)return;
  var ic=function(d){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+d+'"/></svg>'};
  var lb=document.createElement('dialog');lb.className='lb';lb.setAttribute('aria-label','作品圖片檢視');
  lb.innerHTML='<img class="lb__img" alt=""><button type="button" class="lb__btn lb__close" aria-label="關閉">'+ic('M6 6l12 12M18 6 6 18')+'</button><button type="button" class="lb__btn lb__prev" aria-label="上一張">'+ic('M15 6l-6 6 6 6')+'</button><button type="button" class="lb__btn lb__next" aria-label="下一張">'+ic('M9 6l6 6-6 6')+'</button><p class="lb__count" aria-live="polite"></p>';
  document.body.appendChild(lb);
  var img=lb.querySelector('.lb__img'),count=lb.querySelector('.lb__count'),list=[],cur=0,opener=null;
  var yc=document.getElementById('ycur'),ycHome=yc&&yc.parentNode;
  function srcOf(el){var i=el.querySelector('img[alt]:not([alt=""])')||el.querySelector('img');return {src:el.getAttribute('data-full')||(i&&(i.currentSrc||i.src)),alt:i?i.alt:'',long:el.hasAttribute('data-long')}}
  function show(i){
    cur=(i+list.length)%list.length;img.src=list[cur].src;img.alt=list[cur].alt||'';count.textContent=(cur+1)+' / '+list.length;
    if(list.length<2)lb.setAttribute('data-single','');else lb.removeAttribute('data-single');
    if(list[cur].long)lb.setAttribute('data-long','');else lb.removeAttribute('data-long');lb.scrollTop=0;
    img.style.animation='none';void img.offsetWidth;img.style.animation='';
  }
  function open(l,i,el){list=l;opener=el;show(i);if(yc)lb.appendChild(yc);if(lb.showModal)lb.showModal();else lb.setAttribute('open','');document.documentElement.style.overflow='hidden'}
  function close(){if(lb.open){lb.close?lb.close():lb.removeAttribute('open')}}
  lb.addEventListener('close',function(){if(yc&&ycHome)ycHome.appendChild(yc);document.documentElement.style.overflow='';if(opener)opener.focus()});
  triggers.forEach(function(el){
    el.addEventListener('click',function(){
      var set=el.getAttribute('data-lb-set');
      if(set){var alt=el.getAttribute('data-lb-alt')||'';open(set.split('|').map(function(s,k){return {src:s,alt:alt+' '+(k+1)}}),0,el);return}
      var g=el.classList.contains('cs-stack__item')?'.cs-stack__item':'[data-lb="'+el.getAttribute('data-lb')+'"]';
      var group=[].slice.call(document.querySelectorAll(g));
      open(group.map(srcOf),group.indexOf(el),el);
    });
  });
  lb.querySelector('.lb__close').addEventListener('click',close);
  lb.querySelector('.lb__prev').addEventListener('click',function(){show(cur-1)});
  lb.querySelector('.lb__next').addEventListener('click',function(){show(cur+1)});
  lb.addEventListener('click',function(e){if(e.target===lb)close()});
  lb.addEventListener('keydown',function(e){if(list.length>1&&e.key==='ArrowLeft')show(cur-1);else if(list.length>1&&e.key==='ArrowRight')show(cur+1)});
})();

/* 作品詳細頁：橫向輪播（一次一組，按鈕切換） */
(function(){
  [].forEach.call(document.querySelectorAll('.kl-car'),function(car){
    var track=car.querySelector('.kl-onb'),btns=car.querySelectorAll('.kl-car__btn'),count=car.querySelector('.kl-car__count');
    if(!track)return;
    function pages(){return Math.max(1,Math.round(track.scrollWidth/track.clientWidth))}
    function page(){return Math.min(pages(),Math.round(track.scrollLeft/track.clientWidth)+1)}
    function sync(){var p=page(),n=pages();count.textContent=p+' / '+n;btns[0].disabled=p<=1;btns[1].disabled=p>=n;car.toggleAttribute('data-single',n<2)}
    [].forEach.call(btns,function(b){b.addEventListener('click',function(){var gap=parseFloat(getComputedStyle(track).columnGap)||0;track.scrollBy({left:(+b.getAttribute('data-dir'))*(track.clientWidth+gap),behavior:'smooth'})})});
    var t;track.addEventListener('scroll',function(){clearTimeout(t);t=setTimeout(sync,80)});
    window.addEventListener('resize',sync);sync();
  });
})();

/* 新手導覽：左字右圖輪播（露出下一張、可點 Dot、滑鼠拖曳、DRAG 游標、進場示範晃動） */
(function(){
  [].forEach.call(document.querySelectorAll('.kl-onb2'),function(box){
    var track=box.querySelector('.kl-onb2__track'),items=track.children,steps=box.querySelectorAll('.kl-steps li'),dotsEl=box.querySelector('.kl-dots');
    var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
    function iw(){return items[0].getBoundingClientRect().width}
    function step(){return iw()+(parseFloat(getComputedStyle(track).columnGap)||0)}
    function per(){return Math.max(1,Math.floor((track.clientWidth+1)/step()+0.05))}
    function pages(){return Math.ceil(items.length/per())}
    function first(){return Math.round(track.scrollLeft/step())}
    function cur(){var p=per(),n=pages();if(track.scrollLeft+track.clientWidth>=track.scrollWidth-4)return n-1;return Math.min(n-1,Math.round(first()/p))}
    function go(pg){var p=per();track.scrollTo({left:Math.min(items.length-p,pg*p)*step(),behavior:reduce?'auto':'smooth'})}
    function build(){
      var n=pages();dotsEl.innerHTML='';
      for(var j=0;j<n;j++){var d=document.createElement('button');d.type='button';d.className='kl-dot';d.setAttribute('role','tab');d.setAttribute('aria-label','第 '+(j+1)+' 組，共 '+n+' 組');(function(j){d.addEventListener('click',function(){go(j)})})(j);dotsEl.appendChild(d)}
      dotsEl.hidden=n<2;sync();
    }
    function sync(){
      var p=per(),c=cur(),f=c===pages()-1?items.length-p:c*p;
      [].forEach.call(dotsEl.children,function(d,j){d.classList.toggle('is-on',j===c);d.setAttribute('aria-selected',j===c)});
      [].forEach.call(steps,function(li,i){li.classList.toggle('is-on',i>=f&&i<f+p)});
    }
    [].forEach.call(steps,function(li,i){li.querySelector('button').addEventListener('click',function(){go(Math.floor(i/per()))})});
    var t;track.addEventListener('scroll',function(){clearTimeout(t);t=setTimeout(sync,80)});
    window.addEventListener('resize',build);build();

    /* 滑鼠拖曳 */
    var down=false,moved=false,sx=0,sl=0;
    track.addEventListener('pointerdown',function(e){if(e.pointerType!=='mouse'||e.button!==0)return;down=true;moved=false;sx=e.clientX;sl=track.scrollLeft});
    window.addEventListener('pointermove',function(e){if(!down)return;var dx=e.clientX-sx;if(!moved&&Math.abs(dx)>4){moved=true;track.classList.add('is-drag')}if(moved)track.scrollLeft=sl-dx});
    window.addEventListener('pointerup',function(e){if(!down)return;down=false;track.classList.remove('is-drag');if(moved){var dx=e.clientX-sx,c=Math.round(sl/step()/per());go(Math.abs(dx)>40?c+(dx<0?1:-1):c)}});
    track.addEventListener('click',function(e){if(moved){e.preventDefault();e.stopImmediatePropagation();moved=false}},true);
    track.addEventListener('dragstart',function(e){e.preventDefault()});

    /* YOU 游標變成 DRAG */
    var tag=document.querySelector('#ycur .ycur__tag');
    if(tag){track.addEventListener('mouseenter',function(){tag.textContent='DRAG ↔';document.getElementById('ycur').classList.add('is-drag')});
      track.addEventListener('mouseleave',function(){tag.textContent='YOU';document.getElementById('ycur').classList.remove('is-drag')})}

    /* 第一次進到畫面：輕輕示範往左滑再彈回 */
    if(!reduce&&'IntersectionObserver' in window){
      var io=new IntersectionObserver(function(en){if(en[0].isIntersecting&&en[0].intersectionRatio>.6){io.disconnect();
        setTimeout(function(){if(track.scrollLeft>2)return;track.scrollTo({left:step()*.45,behavior:'smooth'});setTimeout(function(){track.scrollTo({left:0,behavior:'smooth'})},650)},500)}},{threshold:[.6]});
      io.observe(track);
    }
  });
})();

/* 通用橫向展示牆：Dot＋滑鼠拖曳＋DRAG 游標 */
(function(){
  [].forEach.call(document.querySelectorAll('.hcar'),function(box){
    var track=box.querySelector('.hcar__track'),items=track.children,dotsEl=box.querySelector('.hcar__dots');
    var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
    function step(){return items[0].getBoundingClientRect().width+(parseFloat(getComputedStyle(track).columnGap)||0)}
    function per(){return Math.max(1,Math.floor(track.clientWidth/step()))}
    function pages(){return Math.ceil((items.length-per())/per())+1}
    function cur(){if(track.scrollLeft+track.clientWidth>=track.scrollWidth-4)return pages()-1;return Math.round(track.scrollLeft/step()/per())}
    function go(pg){pg=Math.max(0,Math.min(pages()-1,pg));track.scrollTo({left:pg*per()*step(),behavior:reduce?'auto':'smooth'})}
    function build(){var n=pages();dotsEl.innerHTML='';for(var j=0;j<n;j++){var d=document.createElement('button');d.type='button';d.className='kl-dot';d.setAttribute('aria-label','第 '+(j+1)+' 組，共 '+n+' 組');(function(j){d.addEventListener('click',function(){go(j)})})(j);dotsEl.appendChild(d)}dotsEl.hidden=n<2;sync()}
    function sync(){var c=cur();[].forEach.call(dotsEl.children,function(d,j){d.classList.toggle('is-on',j===c)})}
    var t;track.addEventListener('scroll',function(){clearTimeout(t);t=setTimeout(sync,80)});
    window.addEventListener('resize',build);build();
    var down=false,moved=false,sx=0,sl=0;
    track.addEventListener('pointerdown',function(e){if(e.pointerType!=='mouse'||e.button!==0)return;down=true;moved=false;sx=e.clientX;sl=track.scrollLeft});
    window.addEventListener('pointermove',function(e){if(!down)return;var dx=e.clientX-sx;if(!moved&&Math.abs(dx)>4){moved=true;track.classList.add('is-drag')}if(moved)track.scrollLeft=sl-dx});
    window.addEventListener('pointerup',function(e){if(!down)return;down=false;track.classList.remove('is-drag');if(moved){var dx=e.clientX-sx,c=Math.round(sl/step()/per());go(Math.abs(dx)>40?c+(dx<0?1:-1):c)}});
    track.addEventListener('click',function(e){if(moved){e.preventDefault();e.stopImmediatePropagation();moved=false}},true);
    track.addEventListener('dragstart',function(e){e.preventDefault()});
    var y=document.getElementById('ycur'),tag=y&&y.querySelector('.ycur__tag');
    if(tag){track.addEventListener('mouseenter',function(){tag.textContent='DRAG ↔';y.classList.add('is-drag')});track.addEventListener('mouseleave',function(){tag.textContent='YOU';y.classList.remove('is-drag')})}
  });
})();

/* 09 扭蛋互動：點「馬上前往」→ 扭蛋動畫 → 結果頁；「再玩一次」重來
   結果頁先在動畫底下換好，再讓動畫淡出，過場不會露出活動頁 */
(function(){
  [].forEach.call(document.querySelectorAll('.gc-demo'),function(demo){
    var phone=demo.querySelector('.gc-phone'),scr=demo.querySelector('.gc-screen'),anim=demo.querySelector('.gc-anim'),
        steps=demo.querySelectorAll('.gc-step'),timers=[],reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
    function step(s){[].forEach.call(steps,function(li){li.classList.toggle('is-on',li.getAttribute('data-step')===s)})}
    function page(p){phone.setAttribute('data-page',p);scr.scrollTop=0}
    function clear(){timers.forEach(clearTimeout);timers=[]}
    function at(ms,fn){timers.push(setTimeout(fn,ms))}
    function play(){
      clear();anim.className='gc-anim';
      if(reduce){page('result');step('result');return}
      phone.classList.add('is-anim');step('anim');void anim.offsetWidth;anim.classList.add('is-shake');
      at(700,function(){anim.classList.add('is-drop')});
      at(1650,function(){anim.classList.add('is-pop')});
      at(2800,function(){page('result');step('result')});
      at(2850,function(){phone.classList.remove('is-anim')});
      at(3400,function(){anim.className='gc-anim'});
    }
    function reset(){clear();phone.classList.remove('is-anim');anim.className='gc-anim';page('landing');step('landing')}
    demo.querySelector('.gc-hot').addEventListener('click',play);
    var rp=demo.querySelector('.gc-replay');if(rp)rp.addEventListener('click',function(){reset();
      /* 手機版手機在步驟卡片上方，按「再玩一次」後捲回手機區（扣掉導覽列高度），才看得到「馬上前往」 */
      if(matchMedia('(max-width:760px)').matches){var nb=document.querySelector('.jade-navigation-bar'),off=(nb?nb.getBoundingClientRect().bottom:64)+12;
        window.scrollTo({top:phone.getBoundingClientRect().top+scrollY-off,behavior:reduce?'auto':'smooth'})}});
    reset();
  });
})();

/* 手機示意（07／08／09）：除了滾輪，也可以用滑鼠拖拉上下看；游標顯示 DRAG ↕ */
(function(){
  [].forEach.call(document.querySelectorAll('.pdp-phone__screen'),function(scr){
    var down=false,moved=false,y0=0,top0=0,v=0,lastY=0,lastT=0,raf=0;
    scr.addEventListener('pointerdown',function(e){
      if(e.pointerType!=='mouse'||e.button!==0)return;
      cancelAnimationFrame(raf);down=true;moved=false;y0=lastY=e.clientY;top0=scr.scrollTop;v=0;lastT=performance.now();
    });
    window.addEventListener('pointermove',function(e){
      if(!down)return;var dy=e.clientY-y0;
      if(!moved&&Math.abs(dy)>4){moved=true;scr.classList.add('is-dragging');try{scr.setPointerCapture(e.pointerId)}catch(_){}}
      if(moved){e.preventDefault();scr.scrollTop=top0-dy;var t=performance.now();v=(lastY-e.clientY)/Math.max(1,t-lastT);lastY=e.clientY;lastT=t}
    });
    window.addEventListener('pointerup',function(){
      if(!down)return;down=false;scr.classList.remove('is-dragging');
      if(moved){ /* 放開後帶一點慣性 */
        (function glide(){v*=0.94;if(Math.abs(v)<0.02)return;scr.scrollTop+=v*16;raf=requestAnimationFrame(glide)})();
      }
    });
    /* 拖拉後放開不要觸發點擊（例如 09 的「馬上前往」） */
    scr.addEventListener('click',function(e){if(moved){e.preventDefault();e.stopPropagation();moved=false}},true);
    scr.addEventListener('dragstart',function(e){e.preventDefault()});
    var y=document.getElementById('ycur'),tag=y&&y.querySelector('.ycur__tag');
    if(tag){scr.addEventListener('mouseenter',function(){tag.textContent='DRAG ↕';y.classList.add('is-drag')});scr.addEventListener('mouseleave',function(){tag.textContent='YOU';y.classList.remove('is-drag')})}
  });
})();

/* 14 Prompt Skill 試玩：選 Persona → 顯示固定元素；按「重新抽選構圖」→ 換到另一張產出，Rolled 條件同步顯示該圖的構圖描述 */
(function(){
  [].forEach.call(document.querySelectorAll('.sk-demo'),function(demo){
    var P;try{P=JSON.parse(demo.getAttribute('data-personas'))}catch(e){return}
    var tabs=demo.querySelectorAll('.sk-tab'),sw=demo.querySelector('.sk-sw'),fx=demo.querySelector('.sk-fixed'),
        dl=demo.querySelector('.sk-var'),pics=demo.querySelectorAll('.sk-out__img'),cur=0,imgI=0;
    function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
    function show(){
      var p=P[cur],k=imgI%p.imgs.length,t=p.tpls[k],html='';
      Object.keys(t).forEach(function(d){html+='<dt>'+esc(d)+'</dt><dd class="is-new">'+esc(t[d])+'</dd>'});
      dl.innerHTML=html;
      [].forEach.call(pics,function(el){el.hidden=el.getAttribute('data-src')!==p.imgs[k]});
    }
    function select(i){
      cur=i;imgI=0;
      [].forEach.call(tabs,function(t,j){t.setAttribute('aria-pressed',j===i?'true':'false')});
      var p=P[i];sw.innerHTML=p.colors.map(function(c){return '<span style="--c:'+c+'">'+c+'</span>'}).join('');
      fx.innerHTML=p.fixed.map(function(f){return '<li>'+esc(f)+'</li>'}).join('');
      show();
    }
    [].forEach.call(tabs,function(t,j){t.addEventListener('click',function(){select(j)})});
    demo.querySelector('.sk-roll').addEventListener('click',function(){imgI++;show()});
    select(0);
  });
})();
/* 15 可操作原型：等比縮放、頁籤切換、首頁 → 事件頁、篩選與展開、滑鼠拖曳捲動 */
(function(){
  [].forEach.call(document.querySelectorAll('.clp'),function(root){
    var fit=root.querySelector('.clp-fit'),app=root.querySelector('.clp-app'),
        home=app.querySelector('[data-view="home"]'),ev=app.querySelector('[data-view="ev"]'),seg='eco';
    function size(){app.style.setProperty('--s',fit.clientWidth/390)}
    ev.inert=true;
    size();if('ResizeObserver' in window)new ResizeObserver(size).observe(fit);else window.addEventListener('resize',size);
    function pick(btns,attr,v,aria){[].forEach.call(btns,function(b){b.setAttribute(aria,b.getAttribute(attr)===v?'true':'false')})}
    function setSeg(v){seg=v;pick(home.querySelectorAll('[data-seg]'),'data-seg',v,'aria-selected');
      [].forEach.call(home.querySelectorAll('[data-pane]'),function(p){p.hidden=p.getAttribute('data-pane')!==v})}
    function setTab(v){pick(ev.querySelectorAll('[data-tab]'),'data-tab',v,'aria-selected');
      [].forEach.call(ev.querySelectorAll('[data-tpane]'),function(p){p.hidden=p.getAttribute('data-tpane')!==v;p.scrollTop=0})}
    function open(v){setTab(v);app.classList.add('is-ev');ev.removeAttribute('aria-hidden');ev.inert=false;home.setAttribute('aria-hidden','true');home.inert=true}
    function back(){app.classList.remove('is-ev');home.removeAttribute('aria-hidden');home.inert=false;ev.setAttribute('aria-hidden','true');ev.inert=true;ev.querySelector('.clp-sheet').hidden=true}
    var suppress=false;
    app.addEventListener('click',function(e){
      if(suppress){e.preventDefault();e.stopPropagation();suppress=false;return}
      var t=e.target.closest('button');if(!t||!app.contains(t))return;
      if(t.hasAttribute('data-seg'))return setSeg(t.getAttribute('data-seg'));
      if(t.hasAttribute('data-go')){var g=t.getAttribute('data-go');return open(g==='cur'?seg:g)}
      if(t.classList.contains('clp-back'))return back();
      if(t.classList.contains('clp-info')){ev.querySelector('.clp-sheet').hidden=false;return}
      if(t.classList.contains('clp-sheet__x'))return void(ev.querySelector('.clp-sheet').hidden=true);
      if(t.hasAttribute('data-tab'))return setTab(t.getAttribute('data-tab'));
      if(t.hasAttribute('data-f')){var f=t.getAttribute('data-f');pick(ev.querySelectorAll('[data-f]'),'data-f',f,'aria-pressed');
        [].forEach.call(ev.querySelectorAll('[data-g]'),function(g){g.hidden=g.getAttribute('data-g')!==f});return}
      if(t.classList.contains('clp-acc__h')||t.classList.contains('clp-tk__more')){var a=t.closest('.clp-acc'),o=!a.classList.contains('is-open');
        if(t.classList.contains('clp-tk__more'))o=true;a.classList.toggle('is-open',o);a.querySelector('.clp-acc__h').setAttribute('aria-expanded',o?'true':'false')}
    },true);
    ev.querySelector('.clp-sheet').addEventListener('click',function(e){if(e.target===this)this.hidden=true});
    /* 滑鼠拖曳：data-dx 橫向、data-dy 縱向；拖過就不觸發點擊 */
    var drag=null;
    app.addEventListener('pointerdown',function(e){
      if(e.pointerType!=='mouse'||e.button!==0)return;
      var x=e.target.closest('[data-dx]'),y=e.target.closest('[data-dy]');if(!x&&!y)return;
      drag={x:x,y:y,sx:e.clientX,sy:e.clientY,l:x?x.scrollLeft:0,t:y?y.scrollTop:0,axis:null,s:parseFloat(getComputedStyle(app).getPropertyValue('--s'))||1};
    });
    window.addEventListener('pointermove',function(e){
      if(!drag)return;var dx=(e.clientX-drag.sx)/drag.s,dy=(e.clientY-drag.sy)/drag.s;
      if(!drag.axis){if(Math.max(Math.abs(dx),Math.abs(dy))<5)return;drag.axis=(drag.x&&Math.abs(dx)>Math.abs(dy))||!drag.y?'x':'y';app.classList.add('is-drag')}
      if(drag.axis==='x'&&drag.x)drag.x.scrollLeft=drag.l-dx;if(drag.axis==='y'&&drag.y)drag.y.scrollTop=drag.t-dy;
      e.preventDefault();
    });
    window.addEventListener('pointerup',function(){if(drag&&drag.axis)suppress=true;setTimeout(function(){suppress=false},0);drag=null;app.classList.remove('is-drag')});
  });
})();
/* 21 ORBIS 互動結構圖：點擊（觸控）開關說明，點空白或 Esc 關閉 */
(function(){
  var hs=document.querySelectorAll('.ob-hs');if(!hs.length)return;
  function close(ex){[].forEach.call(hs,function(h){if(h!==ex){h.classList.remove('is-open');h.querySelector('.ob-hs__dot').setAttribute('aria-expanded','false')}})}
  [].forEach.call(hs,function(h){var b=h.querySelector('.ob-hs__dot');
    b.addEventListener('click',function(e){e.stopPropagation();var o=!h.classList.contains('is-open');close(h);h.classList.toggle('is-open',o);b.setAttribute('aria-expanded',o?'true':'false')});
    var tp=h.querySelector('.ob-hs__tip');if(tp)tp.addEventListener('click',function(e){e.stopPropagation()})});
  function lbOpen(){var d=document.querySelector('dialog.lb');return d&&d.open}
  document.addEventListener('click',function(e){if(lbOpen()||(e.target.closest&&e.target.closest('dialog.lb')))return;close()});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!lbOpen())close()});
})();
/* 首頁精選作品：捲動疊卡 */
(function(){
  var deck=document.querySelector('.deck');if(!deck)return;
  var items=[].slice.call(deck.querySelectorAll('.deck__item')),N=items.length,cur=deck.querySelector('.deck__cur');
  var mq=matchMedia('(max-width:760px),(prefers-reduced-motion:reduce)');
  var cw=0,top0=0,span=1,ticking=false,last=-1,mid=0;
  function measure(){
    if(mq.matches){items.forEach(function(it){it.style.transform='';it.style.zIndex='';it.style.opacity=''});return}
    var head=deck.closest('.sec')&&deck.closest('.sec').querySelector('.sec__title'),stage=deck.querySelector('.deck__stage'),left=0;
    if(head&&stage){left=Math.max(0,Math.round(head.getBoundingClientRect().left-stage.getBoundingClientRect().left));deck.style.setProperty('--deck-left',left+'px')} // 卡片左緣對齊標題
    cw=items[0].offsetWidth;mid=stage?(stage.clientWidth-cw)/2-left:0; // 最後一張「看全部作品」滑到底時要移到的置中位置deck.style.setProperty('--ch',items[0].querySelector('.deck__card').offsetHeight+'px');
    var r=deck.getBoundingClientRect();top0=r.top+scrollY;span=Math.max(1,deck.offsetHeight-innerHeight);paint();
  }
  function clamp(v,a,b){return Math.max(a,Math.min(b,v))}
  /* 捲動 → 卡片位置是等速對應（不停頓）；畫面上的位置每一格追上目標的 22%，滑鼠滾輪一格一格跳的時候也會變成連續滑動 */
  var shown=-1,target=0,loop=0;
  function paint(){
    ticking=false;if(mq.matches)return;
    target=clamp((scrollY-top0)/span,0,1)*(N-1);
    if(shown<0||Math.abs(target-shown)>2)shown=target; // 一次跳很遠（例如從導覽列跳過來）就直接到位
    if(!loop)loop=requestAnimationFrame(step);
  }
  function step(){
    loop=0;shown+=(target-shown)*.22;if(Math.abs(target-shown)<.002)shown=target;
    render(shown);if(shown!==target)loop=requestAnimationFrame(step);
  }
  function render(p){
    items.forEach(function(it,i){
      var d=i-p,x,s,r,o=1,z;
      if(d>=0){var a=Math.min(d,1);x=a*(cw*.96+32)+Math.max(0,d-1)*cw*.9;s=1-.08*a;r=2*a;if(d>2)o=0;if(i===N-1)x+=(1-a)*mid} // 最後一張滑進來時逐漸移到正中央
      else{var t=-d;x=-t*cw*.35;s=1-.12*Math.min(t,1.5);r=-2*Math.min(t,1);o=Math.max(0,1-t*1.1)} // 看過的卡片往左縮小、淡出（卡片靠左對齊，左邊沒有空間疊放）
      z=100-Math.round(Math.abs(d)*10);
      it.style.transform='translate3d('+x.toFixed(1)+'px,0,0) scale('+s.toFixed(3)+') rotate('+r.toFixed(2)+'deg)';
      it.style.zIndex=z;it.style.opacity=o;it.style.setProperty('--a',clamp(1-Math.max(0,Math.abs(d)-.22)*2.6,0,1).toFixed(2)); // 前面那張在前後約 1/5 張的範圍內文字都是完全清楚
    });
    var n=Math.min(Math.round(p),N-2);if(n!==last&&cur){last=n;cur.textContent=String(n+1).padStart(2,'0')} // 最後的「看全部作品」資料夾不算一件，停在 06
    pop(p>N-1.1);
  }
  /* 「看全部作品」資料夾：成為目前這張時彈跳一下（電腦版看捲動進度，手機版看資料夾有沒有滑進畫面） */
  var fold=deck.querySelector('.deck__folder'),popOn=false;
  function pop(v){if(!fold||v===popOn)return;popOn=v;fold.parentElement.classList.toggle('is-fx',v); // 周圍的小貼紙跟著彈出／縮小消失
    if(v){fold.classList.remove('is-pop');void fold.offsetWidth;fold.classList.add('is-pop')}}
  if(fold){fold.addEventListener('animationend',function(){fold.classList.remove('is-pop')});
    if('IntersectionObserver' in window)new IntersectionObserver(function(es){es.forEach(function(e){if(mq.matches)pop(e.intersectionRatio>=.75)})},{root:fold.closest('.deck__track'),threshold:[0,.75]}).observe(fold)} // 以橫向滑動列為準，只看左右露出多少
  function goTo(i,smooth){window.scrollTo({top:top0+span*i/(N-1),behavior:smooth?'smooth':'instant'})}
  items.forEach(function(it,i){
    var a=it.querySelector(".deck__card,.deck__folder");
    a.addEventListener('click',function(e){if(mq.matches)return;var p=clamp((scrollY-top0)/span,0,1)*(N-1);if(Math.abs(i-p)>.5){e.preventDefault();goTo(i,true)}});
    a.addEventListener('focus',function(){if(!mq.matches)goTo(i,false)});
  });
  addEventListener('scroll',function(){if(!ticking){ticking=true;requestAnimationFrame(paint)}},{passive:true});
  addEventListener('resize',measure);if(mq.addEventListener)mq.addEventListener('change',measure);
  addEventListener('load',measure);measure();
  if('ResizeObserver' in window)new ResizeObserver(function(){measure()}).observe(document.body); // 上方圖片載完會把這區往下推，位置要重量，否則卡片對不齊
  /* 左右拖曳、觸控板左右滑：改的是同一個頁面捲動位置，所以跟原本的捲動接得起來；放開後對齊到最近的一張 */
  function prog(){return clamp((scrollY-top0)/span,0,1)*(N-1)}
  function toY(p){return top0+span*clamp(p,0,N-1)/(N-1)}
  /* iPad 等觸控平板：手指左右滑也能換卡（CSS 在這裡設 touch-action:pan-y，上下滑仍交給瀏覽器捲動頁面） */
  var sx=null,sy=0,lx=0,sp=0,dragged=false,lastDrag=0;
  deck.addEventListener('dragstart',function(e){if(!mq.matches)e.preventDefault()});
  deck.addEventListener('pointerdown',function(e){if(mq.matches||e.button!==0)return;sx=lx=e.clientX;sy=e.clientY;sp=prog();dragged=false});
  deck.addEventListener('pointermove',function(e){if(sx===null)return;lx=e.clientX;var dx=lx-sx;
    if(!dragged&&e.pointerType!=='mouse'&&Math.abs(e.clientY-sy)>Math.abs(dx)&&Math.abs(e.clientY-sy)>6){sx=null;return}
    if(!dragged&&Math.abs(dx)>6){dragged=true;deck.classList.add('is-dragging');try{deck.setPointerCapture(e.pointerId)}catch(_){}}
    if(dragged)window.scrollTo({top:toY(sp-dx/(cw*.9)),behavior:'instant'})});
  function release(e){if(sx===null)return;var dx=lx-sx;sx=null;if(!dragged)return;deck.classList.remove('is-dragging');lastDrag=Date.now();
    var p=prog();goTo(clamp(dx<-40?Math.ceil(p-.15):dx>40?Math.floor(p+.15):Math.round(p),0,N-1),true)}
  deck.addEventListener('pointerup',release);deck.addEventListener('pointercancel',release);
  deck.addEventListener('click',function(e){if(Date.now()-lastDrag<350){e.preventDefault();e.stopPropagation()}},true); // 拖曳放開時不要誤點進作品頁
  var wt=0;
  deck.addEventListener('wheel',function(e){if(mq.matches||Math.abs(e.deltaX)<=Math.abs(e.deltaY))return;e.preventDefault();
    window.scrollTo({top:toY(prog()+e.deltaX/400),behavior:'instant'});clearTimeout(wt);wt=setTimeout(function(){goTo(Math.round(prog()),true)},160)},{passive:false});
})();

/* 可橫向捲動的區塊：讓鍵盤也能聚焦後用方向鍵捲動 */
(function(){var n=0;[].forEach.call(document.querySelectorAll('.hcar__track,.clp-x'),function(el){if(!el.hasAttribute('tabindex'))el.tabIndex=0;if(!el.hasAttribute('aria-label')&&!el.hasAttribute('aria-labelledby')){n++;el.setAttribute('role','region');el.setAttribute('aria-label','可左右捲動的內容 '+n)}})})();
/* 22 信用卡：拖曳 360° 旋轉 */
(function(){
  [].forEach.call(document.querySelectorAll('[data-cc]'),function(root){
    var st=root.querySelector('.cc__stage'),card=root.querySelector('.cc__card'),flip=root.querySelector('[data-cc-flip]');
    var reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
    var vis=true,ry=-18,rx=6,vy=0,drag=false,lx=0,ly=0,lt=0,raf=0,target=null,touched=false,t0=performance.now();
    function apply(){
      card.style.setProperty('--ry',ry.toFixed(2)+'deg');card.style.setProperty('--rx',rx.toFixed(2)+'deg');
      var a=ry*Math.PI/180,s=Math.sin(a);
      root.style.setProperty('--gx',(50+s*70+rx*1.2).toFixed(1)+'%');
      root.style.setProperty('--go',(.25+Math.abs(s)*.6).toFixed(2));
      var back=Math.cos(a)<0;if(flip)flip.textContent=back?'翻回正面':'翻面看背面';
    }
    function loop(now){
      raf=0;
      if(!touched&&!reduce){if(!vis)return;ry=-18+Math.sin((now-t0)/1400)*22;rx=6+Math.sin((now-t0)/1900)*3;apply();raf=requestAnimationFrame(loop);return}
      if(target!==null){var d=target-ry;ry+=d*.14;rx+=(4-rx)*.12;if(Math.abs(d)<.2){ry=target;target=null}apply();raf=requestAnimationFrame(loop);return}
      if(!drag&&Math.abs(vy)>.05){ry+=vy;vy*=.93;rx+=(4-rx)*.08;apply();raf=requestAnimationFrame(loop)}
    }
    function kick(){if(!raf)raf=requestAnimationFrame(loop)}
    function wake(){touched=true}
    st.addEventListener('pointerdown',function(e){if(e.button>0)return;wake();drag=true;target=null;vy=0;lx=e.clientX;ly=e.clientY;lt=performance.now();st.classList.add('is-drag');try{st.setPointerCapture(e.pointerId)}catch(_){} });
    st.addEventListener('pointermove',function(e){if(!drag)return;var dx=e.clientX-lx,dy=e.clientY-ly,now=performance.now();ry+=dx*.55;if(e.pointerType==='mouse'){rx=Math.max(-25,Math.min(25,rx-dy*.3))}vy=dx*.55*Math.min(1,16/Math.max(1,now-lt));lx=e.clientX;ly=e.clientY;lt=now;apply()});
    function end(){if(!drag)return;drag=false;st.classList.remove('is-drag');if(reduce)vy=0;kick()}
    st.addEventListener('pointerup',end);st.addEventListener('pointercancel',end);st.addEventListener('lostpointercapture',end);
    st.addEventListener('keydown',function(e){if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();wake();vy=0;target=(target===null?ry:target)+(e.key==='ArrowRight'?30:-30);if(reduce){ry=target;target=null;apply()}else kick()}});
    if(flip)flip.addEventListener('click',function(){wake();vy=0;var base=target===null?ry:target;target=(Math.floor((base+20)/180)+1)*180;if(reduce){ry=target;target=null;rx=4;apply()}else kick()});
    apply();
    if(!reduce&&'IntersectionObserver' in window){new IntersectionObserver(function(es){es.forEach(function(en){vis=en.isIntersecting;if(vis&&!touched)kick()})}).observe(root)}
  });
})();
/* 23 展會：情境篩選、正反翻面、小冊翻頁 */
(function(){
  var chips=document.querySelectorAll('[data-ex-scene]'),tiles=document.querySelectorAll('.ex-tile');
  [].forEach.call(chips,function(c){c.addEventListener('click',function(){var k=c.getAttribute('data-ex-scene');
    [].forEach.call(chips,function(x){x.setAttribute('aria-pressed',x===c?'true':'false')});
    [].forEach.call(tiles,function(t){t.classList.toggle('is-dim',k!=='all'&&t.getAttribute('data-scene')!==k)})})});
  [].forEach.call(document.querySelectorAll('[data-ex-flip]'),function(b){var f=b.previousElementSibling;b.addEventListener('click',function(){var on=!f.classList.contains('is-flipped');f.classList.toggle('is-flipped',on);b.setAttribute('aria-pressed',on?'true':'false');b.textContent=on?'看正面':'看背面'})});
  [].forEach.call(document.querySelectorAll('[data-ex-book]'),function(bk){
    var st=bk.querySelector('.ex-book__stage'),lv=[].slice.call(bk.querySelectorAll('.ex-leaf')),n=lv.length,i=0,
        pg=bk.querySelector('.ex-book__pg'),pv=bk.querySelector('[data-ex-prev]'),nx=bk.querySelector('[data-ex-next]');
    function lab(){if(i===0)return '封面';if(i===n)return '封底';return '第 '+(2*i)+'–'+(2*i+1)+' 頁'}
    function upd(){lv.forEach(function(l,k){var t=k<i;l.classList.toggle('is-turned',t);l.style.zIndex=t?(k+1):(n-k)});
      bk.setAttribute('data-at',i===0?'start':(i===n?'end':'mid'));pg.textContent=lab()+'　'+(i+1)+' / '+(n+1);pv.disabled=i===0||busy;nx.disabled=busy;nx.textContent=i===n?'↺':'→';nx.setAttribute('aria-label',i===n?'從封面重新翻閱':'下一頁')}
    var busy=false;
    function restart(){if(busy)return;busy=true;var rm=matchMedia('(prefers-reduced-motion:reduce)').matches;(function step(){if(i>0){i--;upd();if(rm){step();return}setTimeout(step,110)}else{busy=false;upd()}})()}
    function go(d){if(busy)return;if(d>0&&i===n){restart();return}var j=Math.max(0,Math.min(n,i+d));if(j!==i){i=j;upd()}}
    pv.addEventListener('click',function(){go(-1)});nx.addEventListener('click',function(){go(1)});
    st.addEventListener('click',function(e){var r=st.getBoundingClientRect();var x=e.clientX-r.left;
      if(i===0){go(1);return}if(i===n){restart();return}go(x>r.width/2?1:-1)});
    st.addEventListener('keydown',function(e){if(e.key==='ArrowRight'){e.preventDefault();go(1)}else if(e.key==='ArrowLeft'){e.preventDefault();go(-1)}});
    upd();
  });
})();
/* 23 展會：小卡「實際試翻」→ 收起小卡並捲到小冊 */
(function(){[].forEach.call(document.querySelectorAll('.ex-tip__go'),function(a){a.addEventListener('click',function(e){
  var t=document.querySelector(a.getAttribute('href'));if(!t)return;e.preventDefault();
  [].forEach.call(document.querySelectorAll('.ob-hs.is-open'),function(h){h.classList.remove('is-open');var b=h.querySelector('.ob-hs__dot');if(b)b.setAttribute('aria-expanded','false')});
  var rm=matchMedia('(prefers-reduced-motion:reduce)').matches;t.scrollIntoView({behavior:rm?'auto':'smooth',block:'start'});
  var st=t.querySelector('.ex-book__stage');if(st)setTimeout(function(){st.focus({preventScroll:true})},rm?0:600)})})})();
/* 27 明台產險新春賀卡：刮刮樂（塗層形狀取自未刮開的印刷檔，籤運隨機） */
(function(){[].forEach.call(document.querySelectorAll('[data-sc]'),function(R){
  var cv=R.querySelector('.sc__coat'),ctx=cv.getContext('2d'),msg=R.querySelector('.sc__msg'),btn=R.querySelector('[data-sc-btn]'),img=R.querySelector('.sc__fortune'),
      F=JSON.parse(R.getAttribute('data-fortunes')),coat=new Image(),cur=0,done=false,last=null,moves=0,lw=0,cw=0,mask=null;
  var WORDS={'大吉':'大吉！一甲子的承諾與守護，祝新年萬事順心。','中吉':'中吉！明台與您齊心，迎接新年新氣象。','吉':'吉！平安就是福，新的一年穩穩前進。','小吉':'小吉！小小的好運，一點一滴累積成整年的幸福。'};
  function paint(pick){var d=Math.min(devicePixelRatio||1,2),w=cv.clientWidth,h=cv.clientHeight;if(!w||!coat.complete)return;cw=w;
    if(pick){var n=cur;while(F.length>1&&n===cur)n=Math.floor(Math.random()*F.length);cur=n;img.src=F[cur][0]}
    cv.width=Math.round(w*d);cv.height=Math.round(h*d);var W=cv.width,H=cv.height;
    ctx.globalCompositeOperation='source-over';ctx.clearRect(0,0,W,H);ctx.drawImage(coat,0,0,W,H);
    ctx.globalCompositeOperation='source-atop';var g=ctx.createLinearGradient(0,0,W,H);g.addColorStop(0,'rgba(255,255,255,.35)');g.addColorStop(.45,'rgba(255,255,255,0)');g.addColorStop(.55,'rgba(255,255,255,.4)');g.addColorStop(.7,'rgba(80,82,96,.12)');g.addColorStop(1,'rgba(255,255,255,.25)');
    ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
    for(var i=0;i<W*H/120;i++){ctx.fillStyle='rgba('+(Math.random()<.5?'255,255,255':'70,72,84')+','+(Math.random()*.16)+')';ctx.fillRect(Math.random()*W,Math.random()*H,1.2*d,1.2*d)}
    ctx.fillStyle='rgba(70,72,84,.7)';ctx.font='700 '+Math.round(H*.16)+'px "Noto Sans TC",sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('刮 刮 看',W/2,H*.4);
    ctx.globalCompositeOperation='source-over';try{mask=ctx.getImageData(0,0,W,H).data}catch(_){mask=null}moves=0;
    lw=W*.1;done=false;cv.classList.remove('is-done');btn.textContent='直接揭曉';msg.textContent='✦ 用滑鼠或手指在銀色扇形上刮一刮'}
  function cleared(){if(!mask)return moves/70; // 本機開檔時畫布不能讀像素，改用刮的次數估算
    var W=cv.width,H=cv.height,data=ctx.getImageData(0,0,W,H).data,tot=0,clr=0,s=Math.max(4,Math.round(W/60));
    for(var y=0;y<H;y+=s)for(var x=0;x<W;x+=s){var k=(y*W+x)*4+3;if(mask[k]<128)continue;tot++;if(data[k]<40)clr++}return tot?clr/tot:0}
  function reveal(){done=true;cv.classList.add('is-done');btn.textContent='再刮一次';msg.textContent='✦ '+WORDS[F[cur][1]]}
  function pt(e){var r=cv.getBoundingClientRect();return{x:(e.clientX-r.left)/r.width*cv.width,y:(e.clientY-r.top)/r.height*cv.height}}
  function scratch(p){ctx.globalCompositeOperation='destination-out';ctx.lineCap=ctx.lineJoin='round';ctx.lineWidth=lw;ctx.beginPath();ctx.moveTo((last||p).x,(last||p).y);ctx.lineTo(p.x,p.y);ctx.stroke();last=p;
    if(++moves%8===0&&cleared()>.55)reveal()}
  cv.addEventListener('pointerdown',function(e){if(done)return;e.preventDefault();try{cv.setPointerCapture(e.pointerId)}catch(_){}last=null;scratch(pt(e))});
  cv.addEventListener('pointermove',function(e){if(done||!cv.hasPointerCapture||!cv.hasPointerCapture(e.pointerId))return;scratch(pt(e))});
  cv.addEventListener('pointerup',function(){last=null;if(!done&&cleared()>.55)reveal()});
  btn.addEventListener('click',function(){if(done){paint(true);var c=cv.closest('.sc__card'),r=c.getBoundingClientRect();if(r.top<70||r.bottom>innerHeight)c.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'center'})}else reveal()});
  F.forEach(function(f){var i=new Image();i.src=f[0]});
  coat.onload=function(){cur=-1;paint(true);if('ResizeObserver' in window)new ResizeObserver(function(){if(Math.abs(cv.clientWidth-cw)>1)paint(false)}).observe(cv);else addEventListener('resize',function(){paint(false)})};
  coat.src=R.getAttribute('data-coat')})})();
/* 手機版全螢幕選單 */
(function(){var nav=document.querySelector('.jade-navigation-bar');if(!nav)return;
  var links=[].slice.call(nav.querySelectorAll('.jade-navigation-bar__links a')),talk=nav.querySelector('.jade-secondary-button'),brand=nav.querySelector('.jade-navigation-bar__brand');
  var ZH={works:'作品',about:'關於我','side projects':'個人專案',contact:'聯絡'},ARROW='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7M8 7h9v9"/></svg>';
  var items=links.map(function(a){return{href:a.getAttribute('href'),en:a.textContent.trim(),cur:a.getAttribute('aria-current')==='page'}});
  if(talk)items.push({href:talk.getAttribute('href').split('#')[0],en:'Contact',cur:/contact\.html$/.test(location.pathname)});
  var btn=document.createElement('button');btn.type='button';btn.className='navmenu-btn';btn.setAttribute('aria-label','開啟選單');btn.setAttribute('aria-expanded','false');btn.setAttribute('aria-controls','navmenu');
  btn.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h10"/></svg>';nav.appendChild(btn);
  var m=document.createElement('div');m.className='navmenu';m.id='navmenu';m.setAttribute('role','dialog');m.setAttribute('aria-modal','true');m.setAttribute('aria-label','網站選單');
  m.innerHTML='<div class="navmenu__top">'+(brand?'<a class="navmenu__brand" href="'+brand.getAttribute('href')+'">'+brand.innerHTML+'</a>':'')+
    '<button type="button" class="navmenu__close" aria-label="關閉選單"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>'+
    '<ul class="navmenu__list">'+items.map(function(it,i){var k=it.en.toLowerCase();return '<li class="navmenu__item" style="--i:'+i+'"><a class="navmenu__link" href="'+it.href+'"'+(it.cur?' aria-current="page"':'')+'><span class="navmenu__n">0'+(i+1)+'</span><span class="navmenu__en">'+it.en.toUpperCase()+'</span><span class="navmenu__zh">'+(ZH[k]||'')+'</span></a></li>'}).join('')+'</ul>'+
    (talk?'<div class="navmenu__cta navmenu__item" style="--i:'+items.length+'"><a class="jade-primary-button" data-theme="brand" href="'+talk.getAttribute('href')+'" data-consult><span>Let&#39;s talk</span><span class="jade-primary-button__icon" aria-hidden="true">'+ARROW+'</span></a></div>':'');
  m.setAttribute('data-theme','brand');document.body.appendChild(m);
  var close=m.querySelector('.navmenu__close'),rm=matchMedia('(prefers-reduced-motion:reduce)');
  function open(){m.classList.add('is-open');document.documentElement.classList.add('navmenu-lock');btn.setAttribute('aria-expanded','true');requestAnimationFrame(function(){requestAnimationFrame(function(){m.classList.add('is-shown')})});close.focus()}
  function shut(){m.classList.remove('is-shown','is-open');document.documentElement.classList.remove('navmenu-lock');btn.setAttribute('aria-expanded','false');btn.focus()}
  btn.addEventListener('click',open);close.addEventListener('click',shut);
  m.addEventListener('click',function(e){var a=e.target.closest('a');if(a&&a.getAttribute('href').charAt(0)==='#'){shut()}});
  document.addEventListener('keydown',function(e){if(!m.classList.contains('is-open'))return;if(e.key==='Escape'){shut();return}
    if(e.key==='Tab'){var f=[].slice.call(m.querySelectorAll('a,button')),a=f[0],z=f[f.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}});
  matchMedia('(min-width:761px)').addEventListener('change',function(q){if(q.matches&&m.classList.contains('is-open'))shut()})})();

/* 案例卡片「客戶回饋」小按鈕（work-08）：點了截圖小卡從按鈕旁彈出（動態參考 ORBIS 小卡），點截圖再用 .lb 放大
   - 小卡用 position:fixed 定位，才不會被卡片的 overflow:hidden 切掉；上方空間不夠就改出現在按鈕下方
   - 點旁邊空白、按 Esc 或再按一次按鈕收起；捲動時小卡跟著按鈕移動 */
(function(){
  var ps=[].slice.call(document.querySelectorAll(".cs-proof"));if(!ps.length)return;
  function lbOpen(){var d=document.querySelector("dialog.lb");return d&&d.open}
  /* 小卡收在粉色卡片裡、四邊留 16px，不壓到卡片邊；卡片裡放不下才改用畫面邊界 */
  function place(p){var b=p.querySelector(".cs-proof-btn"),pop=p.querySelector(".cs-proof__pop"),card=p.closest(".cs-card")||document.documentElement,c=card.getBoundingClientRect(),r=b.getBoundingClientRect(),G=16,vw=document.documentElement.clientWidth,
    lo=Math.max(12,c.left+G),hi=Math.min(vw-12,c.right-G);pop.style.width="";pop.style.width=Math.min(parseFloat(getComputedStyle(pop).maxWidth)||340,hi-lo)+"px";
    var w=pop.offsetWidth,h=pop.offsetHeight,top=r.top-h-12,up=top>=Math.max(84,c.top+G);
    if(!up)top=r.bottom+12;var left=Math.min(Math.max(lo,r.left),hi-w);
    pop.style.left=left+"px";pop.style.top=top+"px";pop.style.setProperty("--ox",Math.round(r.left+r.width/2-left)+"px");pop.style.setProperty("--oy",up?"100%":"0%")}
  function set(p,o){if(o)place(p);p.classList.toggle("is-open",o);p.querySelector(".cs-proof-btn").setAttribute("aria-expanded",o?"true":"false")}
  function closeAll(){ps.forEach(function(p){if(p.classList.contains("is-open"))set(p,false)})}
  ps.forEach(function(p){p.querySelector(".cs-proof-btn").addEventListener("click",function(e){e.stopPropagation();var o=!p.classList.contains("is-open");closeAll();set(p,o)})});
  document.addEventListener("click",function(e){if(lbOpen()||!e.target.closest||e.target.closest(".cs-proof,dialog.lb"))return;closeAll()});
  document.addEventListener("keydown",function(e){if(e.key!=="Escape"||lbOpen())return;ps.forEach(function(p){if(p.classList.contains("is-open")){set(p,false);p.querySelector(".cs-proof-btn").focus()}})});
  function follow(){ps.forEach(function(p){if(p.classList.contains("is-open"))place(p)})}
  addEventListener("scroll",follow,{passive:true});addEventListener("resize",follow);
})();

/* 預約諮詢按鈕（全站有 data-consult 的連結：手機選單的 Let's talk、首頁／About／Works／Side Projects 的「預約諮詢」）
   - 手機、平板：直接打開 LINE 官方帳號的聊天視窗，並預先填好「您好，我想預約設計諮詢」，客戶按送出就好
   - 上方導覽列的 Let's talk（平板、電腦）：不換連結，一律先進 Contact 頁
   - 電腦：到 Contact 頁的預約諮詢卡片（#consult），用手機掃 QR code 加好友
   - 要放在手機選單那段之後，選單裡的按鈕才會一起換；換成 LINE 連結後，最上面的點擊追蹤會記成 click_line */
(function(){
  var LINE="https://line.me/R/oaMessage/%40887cjzcn/?%E6%82%A8%E5%A5%BD%EF%BC%8C%E6%88%91%E6%83%B3%E9%A0%90%E7%B4%84%E8%A8%AD%E8%A8%88%E8%AB%AE%E8%A9%A2";
  if(!matchMedia("(hover:none),(pointer:coarse)").matches)return;
  [].forEach.call(document.querySelectorAll("a[data-consult]"),function(a){if(a.closest(".jade-navigation-bar"))return;a.href=LINE;a.target="_blank";a.rel="noopener"});
})();
/* 手機版熱點：圖上小圓點，點了說明卡從底部彈出；小冊圓點直接捲到試翻區 */
(function(){
  var figs=document.querySelectorAll('.ob-hot');if(!figs.length)return;var mq=matchMedia('(max-width:760px)'),items=[];
  var sh=document.createElement('div');sh.className='ob-sheet cs-sec';sh.innerHTML='<button type="button" class="ob-sheet__x" aria-label="關閉說明"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg></button><div class="ob-sheet__card" role="dialog" aria-modal="false" aria-label="製作物說明"></div>';
  document.body.appendChild(sh);var card=sh.querySelector('.ob-sheet__card'),x=sh.querySelector('.ob-sheet__x');
  function closeAll(){items.forEach(function(it){it.h.classList.remove('is-open');var d=it.h.querySelector('.ob-hs__dot');d&&d.setAttribute('aria-expanded','false')});sync()}
  x.addEventListener('click',function(e){e.stopPropagation();closeAll();if(last)last.focus({preventScroll:true})});
  var last=null;
  [].forEach.call(figs,function(f){[].forEach.call(f.querySelectorAll('.ob-hs'),function(h){var tip=h.querySelector('.ob-hs__tip'),d=h.querySelector('.ob-hs__dot'),go=tip&&tip.querySelector('.ex-tip__go');
    items.push({h:h,tip:tip});
    d.addEventListener('click',function(e){if(!mq.matches)return;last=d;
      if(go){e.stopImmediatePropagation();e.preventDefault();var t=document.querySelector(go.getAttribute('href'));if(t)t.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'start'})}},true);
    if(go)go.addEventListener('click',function(){closeAll()})})});
  function sync(){var any=false;items.forEach(function(it){var o=it.h.classList.contains('is-open');if(it.tip)it.tip.classList.toggle('is-shown',o);if(o)any=true});sh.classList.toggle('is-on',mq.matches&&any)}
  function place(){items.forEach(function(it){if(!it.tip)return;if(mq.matches){if(it.tip.parentNode!==card)card.appendChild(it.tip)}else if(it.tip.parentNode!==it.h)it.h.appendChild(it.tip)})}
  place();
  function later(){setTimeout(sync,0)}
  document.addEventListener('click',later,true);document.addEventListener('keydown',later,true);
  mq.addEventListener('change',function(){place();sync()});
})();
/* 手機版回到最上方 */
(function(){var b=document.createElement('button');b.type='button';b.className='totop';b.setAttribute('aria-label','回到最上方');
  b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
  document.body.appendChild(b);var on=false;
  function chk(){var s=scrollY>innerHeight*1.2;if(s!==on){on=s;b.classList.toggle('is-on',s)}}
  addEventListener('scroll',chk,{passive:true});chk();
  b.addEventListener('click',function(){scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});var h=document.querySelector('.jade-navigation-bar a');if(h)h.focus({preventScroll:true})})})();

/* 手機版小卡插槽：說明卡上方散落成分小卡，點一下放大，點空白或下一張復原 */
(function(){var mq=matchMedia('(max-width:760px)'),h=document.querySelector('.ob-hs[data-cards]'),sh=document.querySelector('.ob-sheet');if(!h||!sh)return;
  var src=h.querySelectorAll('.ob-mc__card');if(!src.length)return;
  var POS=[[0,24,-22],[48,16,17],[22,6,-6],[48,48,-14],[2,54,11],[26,30,24],[24,62,-4]];
  var sc=document.createElement('div');sc.className='ob-scatter';sc.setAttribute('aria-hidden','true');
  [].forEach.call(src,function(p,i){var c=p.cloneNode(true),q=POS[i%POS.length];c.className='ob-scatter__card';c.style.cssText='--x:'+q[0]+'%;--y:'+q[1]+'%;--r:'+q[2]+'deg;--d:'+(i*45)+'ms';
    var im=c.querySelector('img');if(im)im.loading='eager';
    c.addEventListener('click',function(e){e.stopPropagation();var on=!c.classList.contains('is-big');[].forEach.call(sc.children,function(k){k.classList.remove('is-big')});c.classList.toggle('is-big',on)});sc.appendChild(c)});
  sc.addEventListener('click',function(e){e.stopPropagation();[].forEach.call(sc.children,function(k){k.classList.remove('is-big')})});
  sh.insertBefore(sc,sh.firstChild);
  function sync(){var on=mq.matches&&h.classList.contains('is-open');sc.classList.toggle('is-on',on);if(!on)[].forEach.call(sc.children,function(k){k.classList.remove('is-big')})}
  document.addEventListener('click',function(){setTimeout(sync,10)},true);document.addEventListener('keydown',function(){setTimeout(sync,10)},true);
})();
/* 29 Banner 合輯：等高橫向展示（同 AI 廣告圖案例：下方圓點、滑鼠拖曳、DRAG 游標） */
(function(){[].forEach.call(document.querySelectorAll('.bn-car'),function(box){
  var tr=box.querySelector('.bn-row'),it=[].slice.call(tr.children),dots=box.querySelector('.bn-car__dots');
  var rm=matchMedia('(prefers-reduced-motion:reduce)').matches;
  function pad(){return parseFloat(getComputedStyle(tr).paddingLeft)||0}
  function cur(){var x=tr.scrollLeft+pad()+4,c=0;it.forEach(function(e,i){if(e.offsetLeft<=x)c=i});if(tr.scrollLeft+tr.clientWidth>=tr.scrollWidth-4)c=it.length-1;return c}
  function go(i){i=Math.max(0,Math.min(it.length-1,i));tr.scrollTo({left:it[i].offsetLeft-pad(),behavior:rm?'auto':'smooth'})}
  it.forEach(function(e,j){var d=document.createElement('button');d.type='button';d.className='kl-dot';d.setAttribute('aria-label','第 '+(j+1)+' 張，共 '+it.length+' 張');d.addEventListener('click',function(){go(j)});dots.appendChild(d)});
  function sync(){var c=cur();[].forEach.call(dots.children,function(d,j){d.classList.toggle('is-on',j===c)})}
  var t;tr.addEventListener('scroll',function(){clearTimeout(t);t=setTimeout(sync,60)},{passive:true});addEventListener('resize',sync);
  tr.addEventListener('keydown',function(e){if(e.key==='ArrowRight'){e.preventDefault();go(cur()+1)}if(e.key==='ArrowLeft'){e.preventDefault();go(cur()-1)}});
  var down=false,moved=false,sx=0,sl=0;
  tr.addEventListener('pointerdown',function(e){if(e.pointerType!=='mouse'||e.button!==0)return;down=true;moved=false;sx=e.clientX;sl=tr.scrollLeft});
  addEventListener('pointermove',function(e){if(!down)return;var dx=e.clientX-sx;if(!moved&&Math.abs(dx)>4){moved=true;tr.classList.add('is-drag')}if(moved)tr.scrollLeft=sl-dx});
  addEventListener('pointerup',function(e){if(!down)return;down=false;tr.classList.remove('is-drag');if(moved){var dx=e.clientX-sx,c=cur();go(Math.abs(dx)>40&&c===cur()?c+(dx<0?1:0):c)}});
  tr.addEventListener('click',function(e){if(moved){e.preventDefault();e.stopImmediatePropagation();moved=false}},true);
  tr.addEventListener('dragstart',function(e){e.preventDefault()});
  var y=document.getElementById('ycur'),tag=y&&y.querySelector('.ycur__tag');
  if(tag){tr.addEventListener('mouseenter',function(){tag.textContent='DRAG ↔';y.classList.add('is-drag')});tr.addEventListener('mouseleave',function(){tag.textContent='YOU';y.classList.remove('is-drag')})}
  sync();
})})();

/* 26 年度贈禮互動：桌上的筆記本與桌曆（結構在 tools/frag/26-desk.html） */
(function(){
  var g=document.querySelector('.desk');if(!g)return;
  var stage=g.querySelector('.desk__stage'),nb=g.querySelector('.desk__nb'),cal=g.querySelector('.desk__cal'),hint=g.querySelector('.desk__hint'),
      lv=[].slice.call(nb.querySelectorAll('.desk__leaf')),L=lv.length,sh=[].slice.call(cal.querySelectorAll('.desk__sheet')),S=sh.length,
      rm=matchMedia('(prefers-reduced-motion:reduce)').matches,mode='idle',np=0,cp=0,tk=0,HINT=hint.textContent;
  function stagger(i,lo,hi,fwd,n){return n>1&&!rm&&i>=lo&&i<hi?(fwd?i-lo:hi-1-i)*Math.min(.05,.6/n):0}
  /* 筆記本：攤開時最上面兩頁微微抬起，下面的紙越深越平，書口露出厚度 */
  function lift(k){return np===0||np===L?-Math.min(k*.05,1):6-4*(1-Math.exp(-k/6))}
  /* 效能：只讓最上面幾張紙參與動畫，更深的隱藏且不跑動畫；只在數值有變時才寫入；預先解碼附近頁面的圖 */
  var tn=0,tc=0;
  function setv(d,k,v){if(d.style.getPropertyValue(k)!==v)d.style.setProperty(k,v)}
  function warm(list,a,b){for(var i=Math.max(0,a);i<=Math.min(list.length-1,b);i++)[].forEach.call(list[i].querySelectorAll('img'),function(im){if(im.decode&&!im.dataset.w){im.dataset.w=1;im.decode().catch(function(){})}})}
  function nbNear(i){return (i<np?np-1-i:i-np)<=6}
  /* 效能：翻頁時只有正在翻的紙和兩側最上面的紙跑動畫，其他紙的角度微調直接到位（差不到 1°，看不出來） */
  var all=false;
  function snap(d,mov,k){d.classList.toggle('is-snap',!all&&!(mov||k<=1))}
  function drawNb(prev){var lo=Math.min(np,prev),hi=Math.max(np,prev),n=hi-lo;
    lv.forEach(function(d,i){var up=i<np,k=up?np-1-i:i-np,mov=i>=lo&&i<hi;
      d.classList.toggle('is-far',!(nbNear(i)||mov));snap(d,mov,k);
      setv(d,'--a',(up?-180+lift(k):-lift(k))+'deg');
      /* 每張紙沿自己的法線往後錯開一點點：書背處好幾張紙幾乎重疊，iOS Safari 會把下面的紙排到前面（翻開時右頁閃出別頁） */
      setv(d,'--z','calc('+(up?k:-k)*.06+'*var(--u))');
      setv(d,'--dl',stagger(i,lo,hi,np>prev,n)+'s')});
    clearTimeout(tn);tn=setTimeout(function(){lv.forEach(function(d,i){d.classList.toggle('is-far',!nbNear(i))})},wait(n)+100);
    warm(lv,np-3,np+2);return n}
  /* 從闔上變攤開（或反過來）時整疊紙的角度都會變：這時全部跟著動畫走，不然下面的表格頁會瞬間跳到正在翻的扉頁前面，閃一下 */
  function goNb(n){n=Math.max(0,Math.min(L,n));if(n===np)return 0;var pr=np,a=all;np=n;if(pr===0||n===0||pr===L||n===L)all=true;var r=drawNb(pr);all=a;return r}
  /* 桌曆：立起來時整座後仰 20°，背板對稱後仰在 -40°（兩片都碰到桌面），翻過的紙繞頂端線圈轉到 320° 貼著背板外側。
     立起來時最上面那張紙下緣朝觀者抬起最多，下面的紙越深越平，下緣一層層露出來（跟速寫本同樣的厚度做法） */
  function calLift(k){return g.classList.contains('is-cal')?5-4.2*(1-Math.exp(-k/4)):-k*.12}
  function calNear(i){return i<cp?cp-1-i<=2:i-cp<=8}
  function drawCal(prev){var lo=Math.min(cp,prev),hi=Math.max(cp,prev),n=hi-lo;
    sh.forEach(function(d,i){var up=i<cp,mov=i>=lo&&i<hi;
      d.classList.toggle('is-far',!(calNear(i)||mov));snap(d,mov,up?cp-1-i:i-cp);
      setv(d,'--a',(up?320-(i+1)*.15:calLift(i-cp))+'deg');
      /* 每張紙沿自己的法線再錯開一點點：頂端線圈處幾張紙幾乎重疊，iOS Safari 會分不清前後而露出下面那張 */
      setv(d,'--z','calc('+(up?-(i+1):-(i-cp))*.06+'*var(--u))');
      setv(d,'--dl',stagger(i,lo,hi,cp>prev,n)+'s')});
    clearTimeout(tc);tc=setTimeout(function(){sh.forEach(function(d,i){d.classList.toggle('is-far',!calNear(i))})},wait(n)+100);
    warm(sh,cp-1,cp+2);return n}
  function goCal(n){n=Math.max(0,Math.min(S-1,n));if(n===cp)return 0;var pr=cp;cp=n;return drawCal(pr)}
  function wait(n){return 850+(n>1&&!rm?n*Math.min(50,600/n):0)}
  function open(which){++tk;mode=which;g.classList.add(which==='nb'?'is-nb':'is-cal');
    hint.textContent=which==='nb'?'點右頁往後翻、點左頁往前翻・點空白處放回桌上':'點桌曆翻下一頁・點空白處放回桌上';
    if(which==='nb'){var t=tk;setTimeout(function(){if(t===tk&&mode==='nb')goNb(1)},rm?0:320)}else{all=true;drawCal(cp);all=false}}
  /* 放回桌上：先一張張往回翻到封面（筆記本闔上、桌曆翻回封面），再回到桌上原位；收合途中多點幾下不會讓它重來或延後 */
  function close(){if(mode==='idle'||mode==='closing')return;var t=++tk,m=mode;hint.textContent=HINT;
    if(m==='nb'){mode='closing';var n=goNb(0);
      setTimeout(function(){if(t!==tk)return;g.classList.remove('is-nb');mode='idle'},n?wait(n)-150:0)}
    else{mode='closing';var c=goCal(0);
      setTimeout(function(){if(t!==tk)return;g.classList.remove('is-cal');mode='idle';all=true;drawCal(0);all=false},c?wait(c)-150:0)}}
  function spineX(){var r=stage.getBoundingClientRect();return r.left+r.width/2}
  nb.addEventListener('click',function(e){e.stopPropagation();if(mode==='idle'){open('nb');return}if(mode!=='nb')return;
    /* 沒點在紙上（例如翻到封底後右邊的空位）就當成點空白處 */
    if(!e.target.closest('.desk__leaf')||(np===L&&e.clientX>spineX())){close();return}
    if(e.clientX>spineX())goNb(np+1);else if(np<=1)close();else goNb(np-1)});
  cal.addEventListener('click',function(e){e.stopPropagation();if(mode==='idle'){open('cal');return}if(mode!=='cal')return;
    if(cp<S-1)goCal(cp+1);else goCal(0)});
  stage.addEventListener('click',close);
  function keys(el,which,next,prev){el.addEventListener('keydown',function(e){
    if(e.key==='Enter'||e.key===' '){e.preventDefault();el.click()}
    else if(e.key==='Escape')close();
    else if(mode===which&&e.key==='ArrowRight'){e.preventDefault();next()}
    else if(mode===which&&e.key==='ArrowLeft'){e.preventDefault();prev()}})}
  keys(nb,'nb',function(){goNb(np+1)},function(){if(np<=1)close();else goNb(np-1)});
  keys(cal,'cal',function(){goCal(cp+1)},function(){goCal(cp-1)});
  /* 晃動提示：桌面有六成進到畫面時晃一次，停留的話每 4 秒再晃，最多 3 次；捲走再回來重新算；拿起過任何一個就不再晃 */
  var used=false,wn=0,wt=0,seen=false;
  function wiggle(){if(used||!seen||wn>=3||mode!=='idle'||rm)return;wn++;
    g.classList.remove('is-wiggle');void g.offsetWidth;g.classList.add('is-wiggle');
    setTimeout(function(){g.classList.remove('is-wiggle')},1200);wt=setTimeout(wiggle,4000)}
  [nb,cal].forEach(function(el){el.addEventListener('click',function(){used=true;g.classList.remove('is-wiggle')},true)});
  if('IntersectionObserver' in window)new IntersectionObserver(function(es){es.forEach(function(e){seen=e.isIntersecting;clearTimeout(wt);if(seen){wn=0;wt=setTimeout(wiggle,350)}})},{threshold:.6}).observe(stage);
  drawNb(0);drawCal(0);
})();
/* 27 抽卡：選卡→翻正→翻面→刮開→吉祥話＋再抽一次（結構在 tools/frag/27-picker.html） */
(function(){
  var fp=document.getElementById('fp');if(!fp)return;
  var cards=[].slice.call(fp.querySelectorAll('.fp__card')),msg=fp.querySelector('.fp__msg'),btn=fp.querySelector('.fp__btn');
  var F=JSON.parse(fp.getAttribute('data-fortunes')),coat=new Image(),HINT=msg.textContent;
  var WORDS={'大吉':'大吉！一甲子的承諾與守護，祝新年萬事順心。','中吉':'中吉！明台與您齊心，迎接新年新氣象。','吉':'吉！平安就是福，新的一年穩穩前進。','小吉':'小吉！小小的好運，一點一滴累積成整年的幸福。'};
  var rm=matchMedia('(prefers-reduced-motion:reduce)').matches,T_STRAIGHT=rm?0:380,T_FLIP=rm?0:720;
  var sel=null,cv=null,ctx=null,cur=-1,done=false,busy=false,mask=null,moves=0,last=null,lw=0;
  F.forEach(function(f){var i=new Image();i.src=f[0]});
  coat.src=fp.getAttribute('data-coat');
  function ui(text,label){msg.textContent=text;if(label){btn.textContent=label;btn.hidden=false}else btn.hidden=true}
  function paint(){
    var d=Math.min(devicePixelRatio||1,2),w=cv.clientWidth,h=cv.clientHeight;
    cv.width=Math.round(w*d);cv.height=Math.round(h*d);var W=cv.width,H=cv.height;
    ctx.globalCompositeOperation='source-over';ctx.clearRect(0,0,W,H);ctx.drawImage(coat,0,0,W,H);
    ctx.globalCompositeOperation='source-atop';var g=ctx.createLinearGradient(0,0,W,H);
    g.addColorStop(0,'rgba(255,255,255,.35)');g.addColorStop(.45,'rgba(255,255,255,0)');g.addColorStop(.55,'rgba(255,255,255,.4)');g.addColorStop(.7,'rgba(80,82,96,.12)');g.addColorStop(1,'rgba(255,255,255,.25)');
    ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
    for(var i=0;i<W*H/120;i++){ctx.fillStyle='rgba('+(Math.random()<.5?'255,255,255':'70,72,84')+','+(Math.random()*.16)+')';ctx.fillRect(Math.random()*W,Math.random()*H,1.2*d,1.2*d)}
    ctx.fillStyle='rgba(70,72,84,.7)';ctx.font='700 '+Math.round(H*.16)+'px "Noto Sans TC",sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('刮 刮 看',W/2,H*.4);
    ctx.globalCompositeOperation='source-over';try{mask=ctx.getImageData(0,0,W,H).data}catch(_){mask=null}
    moves=0;last=null;lw=W*.1;cv.classList.remove('is-done');
  }
  function cleared(){if(!mask)return moves/70; // 本機開檔時畫布不能讀像素，改用刮的次數估算
    var W=cv.width,H=cv.height,data=ctx.getImageData(0,0,W,H).data,tot=0,clr=0,s=Math.max(4,Math.round(W/60));
    for(var y=0;y<H;y+=s)for(var x=0;x<W;x+=s){var k=(y*W+x)*4+3;if(mask[k]<128)continue;tot++;if(data[k]<40)clr++}return tot?clr/tot:0}
  function reveal(){if(done)return;done=true;cv.classList.add('is-done');ui('✦ '+WORDS[F[cur][1]],'再抽一次')}
  function pick(card){
    if(sel||busy)return;busy=true;sel=card;done=false;
    var n=cur;while(F.length>1&&n===cur)n=Math.floor(Math.random()*F.length);cur=n;
    card.querySelector('.fp__fortune').src=F[cur][0];
    cv=card.querySelector('.sc__coat');ctx=cv.getContext('2d');
    fp.classList.add('is-picked');card.classList.add('is-sel');ui('');document.documentElement.classList.add('fp-open');
    function flip(){paint();card.classList.add('is-flip');
      setTimeout(function(){busy=false;ui('✦ 用滑鼠或手指在銀色扇形上刮一刮')},T_FLIP)}
    setTimeout(function(){if(coat.complete)flip();else coat.onload=flip},T_STRAIGHT);
  }
  function reset(){
    if(!sel||busy)return;busy=true;var c=sel;c.classList.remove('is-flip');ui(HINT);
    setTimeout(function(){c.classList.remove('is-sel');fp.classList.remove('is-picked');document.documentElement.classList.remove('fp-open');sel=null;busy=false},T_FLIP);
  }
  /* 手機：選中的卡片放大到畫面中央（四周留暗色空白），右上角叉叉或點空白處都能離開 */
  var close=document.createElement('button');close.type='button';close.className='fp__close';close.setAttribute('aria-label','關閉，回到選卡');close.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
  close.addEventListener('click',function(e){e.stopPropagation();reset()});
  /* 叉叉直接放在 body 最外層、層級最高，不會被導覽列或其他區塊蓋住 */
  document.body.appendChild(close);
  cards.forEach(function(card){
    card.addEventListener('click',function(){if(!sel)pick(card)});
    card.addEventListener('keydown',function(e){if(!sel&&(e.key==='Enter'||e.key===' ')){e.preventDefault();pick(card)}});
    var c=card.querySelector('.sc__coat');
    function pt(e){var r=c.getBoundingClientRect();return{x:(e.clientX-r.left)/r.width*c.width,y:(e.clientY-r.top)/r.height*c.height}}
    function scratch(p){ctx.globalCompositeOperation='destination-out';ctx.lineCap=ctx.lineJoin='round';ctx.lineWidth=lw;ctx.beginPath();ctx.moveTo((last||p).x,(last||p).y);ctx.lineTo(p.x,p.y);ctx.stroke();last=p;
      if(++moves%8===0&&cleared()>.55)reveal()}
    function live(){return c===cv&&!done&&!busy}
    c.addEventListener('pointerdown',function(e){if(!live())return;e.preventDefault();try{c.setPointerCapture(e.pointerId)}catch(_){}last=null;scratch(pt(e))});
    c.addEventListener('pointermove',function(e){if(!live()||!c.hasPointerCapture(e.pointerId))return;scratch(pt(e))});
    c.addEventListener('pointerup',function(){last=null;if(live()&&cleared()>.55)reveal()});
  });
  btn.addEventListener('click',function(){if(done)reset()});
  /* 點區塊內空白處（選中的卡片與按鈕以外）或按 Esc，就把卡片收回，回到三張選一張 */
  (fp.closest('.cs-sec')||fp).addEventListener('click',function(e){if(sel&&!e.target.closest('.fp__card.is-sel,.fp__btn'))reset()});
  fp.addEventListener('keydown',function(e){if(e.key==='Escape'&&sel)reset()});
})();
/* 28 速寫本翻頁（結構在 tools/frag/28-sketchbook.html） */
(function(){
  var sb=document.querySelector('.sbk');if(!sb)return;
  var sc=sb.querySelector('.sbk__scene'),bk=sb.querySelector('.sbk__book'),lv=[].slice.call(sb.querySelectorAll('.sbk__leaf')),L=lv.length,
      p=0,rm=matchMedia('(prefers-reduced-motion:reduce)').matches;
  /* 攤開時最上面兩頁朝觀者抬起成 V 字，下面的紙越深越平，紙邊就會從外緣一層層露出來；角度不重複才不會閃爍 */
  function lift(k){return p===0||p===L?-Math.min(k*.1,3):30-24*(1-Math.exp(-k/7))}
  /* 效能：每側只讓最上面 K 張紙參與動畫，更深的隱藏且不跑動畫（帶標籤的紙保留）；只在數值有變時才寫入 */
  var K=6,ft=0,tab=lv.map(function(d){return !!d.querySelector('.sbk__tab')});
  function setv(d,k,v){if(d.style.getPropertyValue(k)!==v)d.style.setProperty(k,v)}
  function depth(i){return i<p?p-1-i:i-p}
  function near(){return p===0||p===L?2:K} // 闔上時紙頁幾乎平疊在封面後面，只留最上面兩張和帶標籤的紙
  function warm(c){for(var i=Math.max(0,c-3);i<=Math.min(L-1,c+2);i++)[].forEach.call(lv[i].querySelectorAll('img'),function(im){if(im.decode&&!im.dataset.w){im.dataset.w=1;im.decode().catch(function(){})}})}
  function draw(prev){
    var lo=Math.min(p,prev),hi=Math.max(p,prev),n=hi-lo;
    var edge=prev===0||prev===L||p===0||p===L; // 闔上／翻開那一下，所有紙的角度都大幅改變，要全部跑動畫
    lv.forEach(function(d,i){
      var up=i<p,k=depth(i),mov=i>=lo&&i<hi;
      d.classList.toggle('is-far',!(k<=near()||tab[i]||mov));
      d.classList.toggle('is-snap',!edge&&!(mov||k<=2)); // 翻開狀態下翻頁時，深處的紙角度微調直接到位
      setv(d,'--a',(up?-180+lift(k):-lift(k))+'deg');
      var dl=0;if(n>1&&!rm&&mov)dl=(p>prev?i-lo:hi-1-i)*Math.min(.06,.6/n); // 跳頁時一張接一張翻
      setv(d,'--dl',dl+'s');
    });
    clearTimeout(ft);ft=setTimeout(function(){lv.forEach(function(d,i){d.classList.toggle('is-far',!(depth(i)<=near()||tab[i]))})},950+(n>1&&!rm?n*Math.min(60,600/n):0));
    bk.style.setProperty('--sx',p===0?'calc(var(--pw) * -.5)':p===L?'calc(var(--pw) * .5)':'0px');
    sb.classList.toggle('is-front',p===0);sb.classList.toggle('is-back',p===L);
    warm(p);
  }
  function go(n){n=Math.max(0,Math.min(L,n));if(n===p)return;var pr=p;p=n;draw(pr)}
  [].forEach.call(sb.querySelectorAll('.sbk__tab'),function(t){t.addEventListener('click',function(e){e.stopPropagation();go(+t.getAttribute('data-go'))})});
  var sx=null;
  sb.addEventListener('pointerdown',function(e){sx=e.target.closest('.sbk__tab')?null:e.clientX});
  sb.addEventListener('pointerup',function(e){
    if(sx===null)return;var dx=e.clientX-sx;sx=null;
    if(Math.abs(dx)>40){go(p+(dx<0?1:-1));return}
    if(!e.target.closest('.sbk__leaf')){go(0);return} // 點空白處闔回封面
    if(p===0){go(1);return}if(p===L){go(L-1);return}
    var r=bk.getBoundingClientRect();go(e.clientX>r.left+r.width/2?p+1:p-1);
  });
  sb.addEventListener('pointercancel',function(){sx=null});
  sc.addEventListener('keydown',function(e){
    var m={ArrowRight:p+1,ArrowLeft:p-1,Home:0,End:L}[e.key];
    if(m!==undefined){e.preventDefault();go(m)}
  });
  draw(0);
})();
/* 作品頁卡片：圖框裡放了多張圖的卡片（目前是 01 國泰年報、06 正官庄兩張大卡）輪播同一件作品的多張圖（每 3 秒淡入下一張，卡片一露出畫面就開始；滑鼠移上去、鍵盤聚焦、捲出畫面或切到別的分頁就暫停；
   減少動態偏好或手機時不輪播，只顯示第一張） */
[].forEach.call(document.querySelectorAll('.wk-card'),function(card){
  var media=card.querySelector('.jade-project-card__media'),imgs=media?[].slice.call(media.querySelectorAll(':scope>img')):[];if(imgs.length<2)return;
  var big=matchMedia('(min-width:761px)'),wide=matchMedia('(min-width:1024px)'),calm=matchMedia('(prefers-reduced-motion:reduce)'),grid=card.parentElement;
  /* 01 只要不是手機就輪播；其他精選卡（06）只在桌機「全部」、真的變成大卡時才輪播——它的輪播圖是正方形，小卡時只顯示封面 */
  var lead=card.classList.contains('is-lead');
  function allowed(){return !calm.matches&&(lead?big.matches:wide.matches&&grid.classList.contains('is-feat-layout'))}
  var cur=0,timer=null,hover=false,seen=false;
  function show(i){var old=imgs[cur];imgs.forEach(function(im){im.classList.remove('is-prev')});
    if(i!==cur){old.classList.remove('is-on');old.classList.add('is-prev')}
    cur=i;imgs[cur].classList.add('is-on')}
  function next(){var n=(cur+1)%imgs.length,im=imgs[n];
    /* 下一張還沒載好就先等它，避免淡入一張空白 */
    if(im.complete&&im.naturalWidth)show(n);else{im.loading='eager';im.addEventListener('load',function(){show(n)},{once:true})}}
  function sync(){var run=allowed()&&!hover&&seen&&!document.hidden&&!card.hidden;
    if(run&&!timer)timer=setInterval(next,3000);else if(!run&&timer){clearInterval(timer);timer=null}}
  function setup(){var on=allowed();card.classList.toggle('has-slides',on);
    if(on){imgs.slice(1).forEach(function(im){im.loading='eager'});show(cur)}else{cur=0;imgs.forEach(function(im){im.classList.remove('is-on','is-prev')})}sync()}
  card.addEventListener('mouseenter',function(){hover=true;sync()});card.addEventListener('mouseleave',function(){hover=false;sync()});
  card.addEventListener('focusin',function(){hover=true;sync()});card.addEventListener('focusout',function(){hover=false;sync()});
  document.addEventListener('visibilitychange',sync);
  if('IntersectionObserver' in window)new IntersectionObserver(function(es){seen=es[0].isIntersecting;sync()},{threshold:0}).observe(card);else seen=true;
  [big,wide,calm].forEach(function(q){q.addEventListener?q.addEventListener('change',setup):q.addListener(setup)});
  /* 切換分類時（「全部」才有大卡）重新判斷 */
  if(!lead&&grid&&'MutationObserver' in window)new MutationObserver(setup).observe(grid,{attributes:true,attributeFilter:['class']});
  setup();
});
/* 詢價表單的小提示（.has-tip > .ct-tip）：顯示時如果會超出畫面左右邊，往內推回來；
   i 說明按鈕用點的開關（手機沒有滑鼠移上去），點其他地方或按 Esc 收起 */
(function(){
  var tips=document.querySelectorAll('.has-tip');if(!tips.length)return;
  function fit(h){var t=h.querySelector('.ct-tip');if(!t)return;t.style.setProperty('--dx','0px');
    var r=t.getBoundingClientRect(),m=12,dx=0;if(r.left<m)dx=m-r.left;else if(r.right>innerWidth-m)dx=innerWidth-m-r.right;
    t.style.setProperty('--dx',Math.round(dx)+'px')}
  function closeAll(except){[].forEach.call(document.querySelectorAll('.has-tip.is-open'),function(h){if(h!==except){h.classList.remove('is-open');var b=h.querySelector('.ct-info__btn');if(b)b.setAttribute('aria-expanded','false')}})}
  [].forEach.call(tips,function(h){
    h.addEventListener('mouseenter',function(){fit(h)});h.addEventListener('focusin',function(){fit(h)});
    var b=h.querySelector('.ct-info__btn');if(!b)return;
    b.addEventListener('click',function(){closeAll(h);var o=h.classList.toggle('is-open');b.setAttribute('aria-expanded',o?'true':'false');if(o)fit(h)});
  });
  document.addEventListener('click',function(e){if(!(e.target.closest&&e.target.closest('.ct-hint')))closeAll()});
  document.addEventListener('keydown',function(e){if(e.key==='Escape')closeAll()});
})();

/* 首頁精選作品：3D 透視故障效果（參考 Codrops GlitchPerspective，MIT 授權；樣式在 site.css .gw）
   滑鼠移入或鍵盤聚焦時加 is-glitch；平板沒有滑鼠，卡片整張滑進畫面時自動播放約 1.3 秒；手機（760px 以下）不播 */
(function(){
  var items=[].slice.call(document.querySelectorAll('.gw__item'));if(!items.length)return;
  var calm=matchMedia('(prefers-reduced-motion:reduce)'),fine=matchMedia('(hover:hover) and (pointer:fine)'),phone=matchMedia('(max-width:760px)'); /* 手機不自動播放故障效果（使用者決定先拿掉），平板照舊 */
  function on(a){a.classList.add('is-glitch')}function off(a){a.classList.remove('is-glitch')}
  items.forEach(function(a){
    a.addEventListener('pointerenter',function(e){if(e.pointerType!=='touch')on(a)});
    a.addEventListener('pointerleave',function(e){if(e.pointerType!=='touch')off(a)});
    a.addEventListener('focus',function(){on(a)});a.addEventListener('blur',function(){off(a)});
  });
  if(!('IntersectionObserver' in window))return;
  var io=new IntersectionObserver(function(es){es.forEach(function(e){
    var a=e.target;if(fine.matches||calm.matches||phone.matches||!e.isIntersecting||a._gt)return;
    on(a);a._gt=setTimeout(function(){a._gt=0;if(document.activeElement!==a)off(a)},1300)})},{threshold:.9});
  items.forEach(function(a){io.observe(a)});
})();

/* 案例頁 What I made／Why it matters：手機版預設收合成兩行，按「展開閱讀」看全文（樣式在 site.css .cs-card--fold） */
(function(){
  var cards=[].slice.call(document.querySelectorAll(".cs-card"));
  cards.forEach(function(card,i){
    var t=card.querySelector(".cs-card__text");if(!t)return;
    t.id=t.id||("cs-card-text-"+(i+1));
    var b=document.createElement("button");b.type="button";b.className="cs-card__more";
    b.setAttribute("aria-controls",t.id);b.setAttribute("aria-expanded","false");
    b.innerHTML="<span>展開閱讀</span><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M6 9l6 6 6-6\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg>";
    t.insertAdjacentElement("afterend",b);card.classList.add("cs-card--fold");
    b.addEventListener("click",function(){var o=card.classList.toggle("is-open");
      b.setAttribute("aria-expanded",o?"true":"false");b.firstChild.textContent=o?"收合":"展開閱讀"});
  });
})();

/* About 數據：數字下方手繪底線。捲到畫面內依序畫出；桌機滑鼠移到該格時換一條隨機線重畫一次（樣式在 site.css .draw-line） */
(function(){
  var nums=[].slice.call(document.querySelectorAll(".stats .stat__num"));if(!nums.length)return;
  var P=["M8 26C62 14 112 34 162 22S252 12 292 22",
         "M10 30C92 22 192 14 290 10",
         "M10 22C80 31 150 31 210 21C242 15 232 7 216 13C200 20 240 31 292 23",
         "M8 16C100 12 200 14 290 17C220 21 120 25 44 30"];
  var calm=matchMedia("(prefers-reduced-motion:reduce)"),fine=matchMedia("(hover:hover) and (pointer:fine)"),last=-1;
  function pick(){var i;do{i=Math.floor(Math.random()*P.length)}while(i===last);last=i;return P[i]}
  function set(path){path.setAttribute("d",pick());path.style.setProperty("--len",Math.ceil(path.getTotalLength())+1)}
  nums.forEach(function(n,k){
    var s=document.createElement("span");s.className="draw-line";s.setAttribute("aria-hidden","true");
    s.innerHTML="<svg viewBox=\"0 0 300 40\" preserveAspectRatio=\"none\" focusable=\"false\"><path/></svg>";
    n.appendChild(s);var path=s.querySelector("path");set(path);n.style.setProperty("--dl-delay",(k*.15)+"s");
    var li=n.closest(".stat");
    li.addEventListener("pointerenter",function(e){
      if(e.pointerType==="touch"||!fine.matches||calm.matches||!n.classList.contains("is-drawn"))return;
      n.classList.remove("is-drawn");set(path);path.getBoundingClientRect();
      n.style.setProperty("--dl-delay","0s");n.classList.add("is-drawn");
    });
  });
  if(calm.matches||!("IntersectionObserver" in window)){nums.forEach(function(n){n.classList.add("is-drawn")});return}
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("is-drawn");io.unobserve(e.target)}})},{threshold:.6});
  nums.forEach(function(n){io.observe(n)});
})();
/* 25 TEAM C：Wear It 自動輪播（每 3.5 秒淡入下一張，一露出畫面才開始；滑鼠移上去、鍵盤聚焦、捲出畫面或切到別的分頁就暫停；
   減少動態偏好時不自動換，只能用左右按鈕、圓點切換；看不到的那幾張鍵盤會跳過） */
(function(){
  [].forEach.call(document.querySelectorAll('.un-fade'),function(box){
    var sl=[].slice.call(box.querySelectorAll('.un-fade__slide')),dots=box.querySelector('.un-fade__dots');
    if(sl.length<2){[].forEach.call(box.querySelectorAll('.kl-car__btn,.un-fade__dots'),function(e){e.hidden=true});return}
    var calm=matchMedia('(prefers-reduced-motion:reduce)'),cur=0,timer=null,hover=false,seen=false,ds=[];
    sl.forEach(function(s,j){var d=document.createElement('button');d.type='button';d.className='kl-dot';d.setAttribute('aria-label','第 '+(j+1)+' 張，共 '+sl.length+' 張');
      d.addEventListener('click',function(){show(j);restart()});dots.appendChild(d);ds.push(d)});
    function show(i){cur=i;sl.forEach(function(s,k){var on=k===i;s.classList.toggle('is-on',on);s.tabIndex=on?0:-1;s.setAttribute('aria-hidden',on?'false':'true')});
      ds.forEach(function(d,k){d.classList.toggle('is-on',k===i);d.setAttribute('aria-current',k===i?'true':'false')})}
    function next(){var n=(cur+1)%sl.length,im=sl[n].querySelector('img');
      /* 下一張還沒載好就先等它，避免淡入一張空白 */
      if(!im||(im.complete&&im.naturalWidth))show(n);else{im.loading='eager';im.addEventListener('load',function(){show(n)},{once:true})}}
    function sync(){var run=!calm.matches&&!hover&&seen&&!document.hidden;
      if(run&&!timer)timer=setInterval(next,3500);else if(!run&&timer){clearInterval(timer);timer=null}}
    function restart(){if(timer){clearInterval(timer);timer=null}sync()}
    [].forEach.call(box.querySelectorAll('.kl-car__btn'),function(bt){bt.addEventListener('click',function(){show((cur+(+bt.getAttribute('data-dir'))+sl.length)%sl.length);restart()})});
    box.addEventListener('mouseenter',function(){hover=true;sync()});box.addEventListener('mouseleave',function(){hover=false;sync()});
    box.addEventListener('focusin',function(){hover=true;sync()});box.addEventListener('focusout',function(){hover=false;sync()});
    document.addEventListener('visibilitychange',sync);
    if('IntersectionObserver' in window)new IntersectionObserver(function(es){seen=es[0].isIntersecting;
      if(seen)sl.forEach(function(s){var im=s.querySelector('img');if(im)im.loading='eager'});sync()},{threshold:.3}).observe(box);else seen=true;
    if(calm.addEventListener)calm.addEventListener('change',sync);
    show(0);sync();
  });
})();
