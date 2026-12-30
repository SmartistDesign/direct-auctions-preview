// Keep a single, local return route per history entry. No incoming return URLs are trusted.
(() => {
 'use strict';
 const head=$('header'),bar=$('.wayfinding'),trail=$('.trail'),back=$('.return-link'),top=$('.to-top');
 const name=$('.section-name'),parents=$('.parents'),pageName=name.textContent;
 const docEl=document.documentElement, section=document.body.dataset.section;
 const origin=new URL(lang==='en'?'./':'../',location.href);
 const pendingKey='da:open:'+origin.pathname;
 const labels={
   index:t('Back to home','返回首页','Retour à l’accueil','Volver al inicio'),
   auctions:t('Back to auctions','返回拍卖列表','Retour aux ventes','Volver a las subastas'),
   archive:t('Back to past auctions','返回往期拍卖','Retour aux archives','Volver al archivo'),
   results:t('Back to results','返回筛选结果','Retour aux résultats','Volver a los resultados'),
   search:t('Back to search','返回搜索结果','Retour à la recherche','Volver a la búsqueda'),
   auction:t('Back to auction','返回拍卖详情','Retour à la vente','Volver a la subasta'),
   about:t('Back to About us','返回关于我们','Retour à notre équipe','Volver a Nosotros'),
   contact:t('Back to Contact','返回联系我们','Retour aux coordonnées','Volver a Contacto'),
   sell:t('Back to selling options','返回出售方式','Retour aux options','Volver a las opciones'),
   press:t('Back to the press page','返回媒体报道','Retour aux articles','Volver a prensa'),
   'how-to-bid':t('Back to bidding guide','返回竞拍指南','Retour au guide','Volver a la guía'),
   chapters:t('Back to chapters','返回视频章节','Retour aux chapitres','Volver a capítulos'),
   position:t('Back to previous spot','返回原位置','Retour au point de départ','Volver al punto anterior'),
   shipping:t('Back to shipping','返回配送说明','Retour à la livraison','Volver a los envíos'),
   originals:t('Back to highlights','返回精选拍品','Retour aux lots','Volver a destacados'),
   catalogue:t('Back to lots','返回拍品搜索','Retour aux lots','Volver a los lotes'),
   appraisals:t('Back to appraisals','返回估价服务','Retour aux évaluations','Volver a tasaciones'),
   consign:t('Back to consignment','返回委托拍卖','Retour à la consignation','Volver a consignación'),
   direct:t('Back to cash offers','返回现金收购','Retour aux offres','Volver a las ofertas')
 };
 const longLabel={
  'originals':t('Lot highlights','精选拍品','Lots en vedette','Lotes destacados'),
  'catalogue':t('Search lots','搜索拍品','Recherche de lots','Buscar lotes'),
  'bid-guide':t('Bidding video','竞拍教学视频','Vidéo explicative','Video de pujas'),
  'chapters':t('Video chapters','视频章节','Chapitres','Capítulos'),
  'usa':t('US enquiries','美国团队','Équipe américaine','Equipo de EE. UU.')
 };
 const sectionIds=new Set(['shipping','usa','appraisals','direct','consign','originals','catalogue','giving-back','general-enquiries','sellusadeal','sponsors','team','our-brands','chapters','bid-guide','upcoming','past-examples','locations','offer','auctions']);
 const idOf=url=>new URL(url,location.href).hash.slice(1);
 const validPage=url=>{
  if(!url)return null;
  try{
   const u=new URL(url,location.href);
   if(u.protocol!==origin.protocol||u.host!==origin.host||u.username||u.password||!u.pathname.startsWith(origin.pathname))return null;
   const relative=u.pathname.substring(origin.pathname.length);
   if(!/^(?:(?:fr|es|zh)\/)?(?:(?:index|auctions|archive|contact|sell|about|press|how-to-bid|(?:auction|past)-[a-z0-9-]+)\.html)?$/i.test(relative))return null;
   return u;
  }catch{return null}
 };
 const docName=u=>u.pathname.endsWith('/')?u.pathname+'index.html':u.pathname;
 const here=()=>new URL(location.href);
 const navKey=()=>window.navigation?.currentEntry?.key||'';
 // Use the same tab only. Deep links, reloads, other origins and new tabs have deterministic fallbacks.
 function takePending(){
   try{
    const value=sessionStorage.getItem(pendingKey);sessionStorage.removeItem(pendingKey);
    if(!value)return null;
    const action=JSON.parse(value);
    if(action.destination!==location.href||Date.now()-action.time>60000||!validPage(action.source))return null;
    if(action.from&&!validPage(action.from.url))return null;
    return action;
   }catch{return null}
 }
 function sendPending(u,from,position=null){
   try{sessionStorage.setItem(pendingKey,JSON.stringify({source:location.href,destination:u.href,time:Date.now(),from,position}))}catch{}
 }
 const incoming=takePending();
 const start=history.state?.direct;
 let entry=start||{from:incoming?.from||null,position:incoming?.position||null};
 const normalHead=back.getAttribute('href');
 let restoring=false,ignoreCallbacks=0,scrollTimeout,inputTimeout;
 const hero=$('.screen .billboard');
 const currentSlide=()=>$('.screen .billboard')?.dataset.sale;
 const firstSale=$('template.showcase')?.content.querySelector('.billboard')?.dataset.sale||hero?.dataset.sale;
 function write(action='replaceState',url=location.href){
   const state={...history.state,direct:entry};
   try{history[action](state,'',url);return true}
   catch{try{history[action](state,'');return true}catch{return false}}
 }
 if('scrollRestoration' in history)history.scrollRestoration='manual';
 const mark=p=>p?.classList?.contains('cardlink')?p.closest('[data-slug]')?.dataset.slug:null;
 function point(el){
   if(!el||!el.matches?.('a,button,select,input,summary,video,[tabindex]')||el===document.body)return null;
   const card=mark(el);
   if(card)return {card};
   if(el.id)return {id:el.id};
   if(el.closest('#hits'))return {hit:$$('a',hits).indexOf(el)};
   if(el.closest('.pager'))return {page:Number(el.innerText)};
   const list=el.closest('main,header,footer');
   if(!list)return null;
   const kind=el.localName;
   return {root:list.localName,kind,n:$$(kind,list).indexOf(el)};
 }
 function findPoint(key){
   if(!key)return null;
   if(key.card)return $$('[data-slug]').find(el=>el.dataset.slug===key.card)?.querySelector('a.cardlink');
   if(key.id)return document.getElementById(key.id);
   if(key.hit!=null)return $$('a',hits)[key.hit];
   if(key.page)return $$('.pager button').find(b=>Number(b.textContent)===key.page);
   if(['main','header','footer'].includes(key.root)&&['a','button','input','summary','video','select'].includes(key.kind))return $$(key.kind,$(key.root))[key.n];
 }
 function position(el){
   const open=$$('main details').map((d,i)=>d.open?i:-1).filter(i=>i>=0);
   const video=$('.lesson video');
   const picked=point(el||document.activeElement);
   const target=picked?.card&&findPoint(picked);
   return {
    y:Math.max(0,window.scrollY),x:rail?.scrollLeft,slide:currentSlide(),open,focus:picked,
    anchorY:targetNode()?.getBoundingClientRect().top,
    width:innerWidth,cardY:target?target.getBoundingClientRect().top:null,
    n:ui.lotLimit?.(),stories:ui.newsLimit?.(),
    video:video&&!video.ended?Number(video.dataset.chapterEntry||video.currentTime):0,
    search:modal.open?query.value:undefined,hitY:modal.open?hits.scrollTop:undefined
   };
 }
 function uiUrl(){
   const u=here(),p=u.searchParams;
   const put=(k,v)=>v?p.set(k,String(v)):p.delete(k);
   if($('#query')){
    put('q',$('#query').value);put('p',page>1?page:'');
    put('saved',$('.savedonly')?.getAttribute('aria-pressed')==='true'?'1':'');
    for(const sel of $$('.filters select'))put(sel.id,sel.selectedOptions[0]?.dataset.value);
   }
   if($('#lotquery'))put('lot',$('#lotquery').value);
   if(view==='press')for(const [key,s] of [['news','#news-query'],['year','#news-year'],['kind','#news-type']])put(key,$(s).value);
   if(hero&&currentSlide())put('feature',currentSlide()!==firstSale?currentSlide():'');
   if(isLocal&&p.has('keep'))put('keep',[...saved].join(','));
   return u;
 }
 function remember(el,withUrl=true){
   if(restoring)return;
   clearTimeout(scrollTimeout);if(withUrl)clearTimeout(inputTimeout);
   entry.position=position(el);
   write('replaceState',withUrl?uiUrl().href:location.href);
 }
 function sourceKind(el){
   if(el?.closest('#hits'))return 'search';
   if(el?.closest('.lesson-index'))return 'chapters';
   if(el?.closest('#originals'))return 'originals';
   if(el?.closest('#catalogue'))return 'catalogue';
   if(el?.closest('#appraisals'))return 'appraisals';
   if(el?.closest('#shipping'))return 'shipping';
   if(el?.closest('footer')&&view!=='index'&&el.href&&docName(new URL(el.href))===docName(here()))return 'position';
   if($('#query')&&(['q','p','city','category','year','saved'].some(key=>here().searchParams.get(key))))return 'results';
   if(view.startsWith('auction-')||view.startsWith('past-'))return 'auction';
   return view;
 }
 function previous(el){
   return {url:location.href,key:navKey(),label:sourceKind(el),length:history.length};
 }
 function previousSafe(from){
   if(!from||!validPage(from.url)||from.translation||from.indirect)return false;
   if(from.key&&window.navigation?.currentEntry){
     const n=window.navigation,prior=n.entries()[n.currentEntry.index-1];
     return !!prior&&prior.key===from.key&&(!prior.url||prior.url===from.url);
   }
   return history.length>1&&from.length<=history.length;
 }
 const primary=()=>view.startsWith('past-')||view.startsWith('auction-')?(section==='archive'?'archive':'auctions'):'index';
 function targetNode(){
   const id=idOf(location.href);
   return sectionIds.has(id)?document.getElementById(id):null;
 }
 function measure(){
   const sticky=getComputedStyle(head).position==='sticky';
   const benefits=$('.benefits',head).getBoundingClientRect().height;
   docEl.style.setProperty('--benefit-height',benefits+'px');
   const h=sticky?(!bar.hidden&&matchMedia('(max-height:560px)').matches?bar.offsetHeight+1:head.offsetHeight-(bar.hidden?0:benefits)):0;
   docEl.style.setProperty('--fixed-head',h+'px');
   docEl.style.setProperty('--top-row',($('.top',head).offsetHeight+(bar.hidden?benefits:0))+'px');
   updateScrolled();
 }
 function updateScrolled(){
   head.classList.toggle('scrolled',scrollY>70);
 }
 function renderBar(){
   const anchor=targetNode(),from=entry.from&&validPage(entry.from.url)?entry.from:null;
   const parent=primary();
   bar.hidden=view==='index'&&!anchor;
   head.classList.toggle('has-route',!bar.hidden);
   const isDetail=parent!=='index';
   
   let url=parent+'.html',label=labels[parent];
   if(from){url=from.url;label=labels[from.label]||labels.index}
   else if(anchor){url=location.pathname+location.search;label=labels[isDetail?'auction':view]||labels.index}
   else if(!isDetail)url=normalHead;
   back.href=url;
   $('span',back).textContent=label;
   back.title=label;
   name.textContent=anchor?(longLabel[anchor.id]||$('h2,h3,summary',anchor)?.textContent.trim()||pageName):pageName;
   parents.hidden=!isDetail||(!from&&!anchor)||!!from&&from.label===parent;
   for(const a of $$('a',parents)){
     const match=from&&validPage(from.url);
     if(match&&docName(match)===docName(new URL(a.href))){
       a.href=match.href;a.dataset.useReturn='';
     }else{delete a.dataset.useReturn}
   }
   // Reuse the actual filtered list instead of opening a second, unfiltered copy.
   const last=from&&validPage(from.url);
   for(const a of $$('main .event .buttons a.more, header nav a, footer .footcol a, .tabs a, header .perk-live, footer .perk-live')){
    if(!a.dataset.routeBase)a.dataset.routeBase=a.getAttribute('href');
    const u=new URL(a.dataset.routeBase,location.href);
    if(last&&/\/(?:archive|auctions)\.html$/.test(last.pathname)&&docName(u)===docName(last)&&!u.hash){
     a.href=last.href;a.dataset.useReturn='';
    }else if(a.hasAttribute('data-use-return')){
     a.href=a.dataset.routeBase;delete a.dataset.useReturn;
    }
   }
   for(const n of $$('.jump-target'))n.classList.remove('jump-target');
   if(anchor)anchor.classList.add('jump-target');
   measure();
 }
 function focus(el){
    if(!el||!el.getClientRects().length)return;
    if(!el.matches('a,button,input,summary,select,video,[tabindex]'))el.tabIndex=-1;
    el.focus({preventScroll:true});
 }
 function align(anchor,focusTarget=true){
    if(!anchor)return;
    if(anchor.matches('details'))anchor.open=true;
    const h=parseFloat(docEl.style.getPropertyValue('--fixed-head'))||0;
    const y=anchor.getBoundingClientRect().top+window.scrollY-h-14;
    window.scrollTo({top:Math.max(0,y),behavior:'instant'});
    if(focusTarget)focus(anchor.matches('details')?$('summary',anchor):anchor);
 }
 function jump(u,el){
   const id=idOf(u),a=document.getElementById(id);
   if(!a||!sectionIds.has(id))return false;
   const self=id===idOf(location.href)&&!el?.closest('#hits,.lesson-index');
   remember(el);
   if(!self){
     const from=previous(el);
     from.position={...entry.position};
     entry={from,parent:entry.from||null};
     const next=here();
     next.hash=id;
     if(u.searchParams.has('lot')){next.searchParams.set('lot',u.searchParams.get('lot'));ui.readLots?.(next.searchParams,10)}
     if(!write('pushState',next.href))return false;
   }
   if(modal.open)modal.close();
   renderBar();align(a);
   remember(null);
   return true;
 }
 ui.followChapter=button=>jump(new URL('#bid-guide',location.href),button);
 function toTop(){
   const u=here();
   if(targetNode()||u.hash==='#main')u.hash='';
   if(entry.from&&docName(new URL(entry.from.url))===docName(u)&&entry.from.label!=='search'){
     entry.from=entry.parent?{...entry.parent,indirect:true}:null;
   }
   entry.position=null;write('replaceState',u.href);
   renderBar();window.scrollTo({top:0,behavior:'instant'});focus($('main'));remember(null);
 }
 function followReturn(e){
   if(previousSafe(entry.from)){
     e.preventDefault();remember(back);history.back();return;
   }
   if(!entry.from&&targetNode()){e.preventDefault();toTop();return}
   if(entry.from?.translation||entry.from?.position){
     const u=validPage(entry.from.url);
     if(!u)return;
     e.preventDefault();remember(back);
     const p=entry.from.position;
     sendPending(u,null,p);
     location.replace(u.href);
   }
 }
 top.addEventListener('click',toTop);
 ui.turnPage=(j,trigger)=>{
    remember(trigger);const old=entry;
    page=j;update();
    const u=uiUrl();u.hash='';
    entry={from:old.from?{...old.from,indirect:true}:null};
    write('pushState',u.href);
    renderBar();align($('.tabs')||$('.filters'),false);
    focus($('.cards article:not([hidden]) a'));remember(null);
 };
 // Search, poster and email dialogs share the browser Back key and restore their opener.
 let viewer=null;
 function buildPoster(){
   const d=document.createElement('dialog');d.id='poster-view';
   const title=t('Auction poster','拍卖海报','Affiche de la vente','Cartel de la subasta');
   d.setAttribute('aria-label',title);
   const tools=node('div','');tools.className='poster-tools';
   const caption=node('span',title),zoom=node('button',''),full=node('a',t('Open original','打开原图','Voir l’original','Ver original')),close=node('button','');
   const frame=node('div',''),pic=new Image();frame.className='poster-frame';frame.tabIndex=0;
   frame.setAttribute('role','group');frame.setAttribute('aria-label',title);
   full.target='_blank';full.rel='noopener noreferrer';full.setAttribute('aria-describedby','external-note');
   full.append($('.perk-join .ic').cloneNode(true));
   close.setAttribute('aria-label',t('Close poster','关闭海报','Fermer l’affiche','Cerrar cartel'));
   close.append($('#searchbox [data-close] svg').cloneNode(true));
   close.autofocus=true;
   zoom.onclick=()=>{
     const fit=frame.classList.toggle('zoomed');
     zoom.setAttribute('aria-pressed',String(fit));
     zoom.textContent=fit?t('Fit','适应屏幕','Ajuster','Ajustar'):t('Zoom in','放大','Agrandir','Ampliar');
     frame.scrollLeft=fit?(frame.scrollWidth-frame.clientWidth)/2:0;
     frame.scrollTop=0;
   };
   pic.onclick=()=>zoom.click();
   close.onclick=()=>d.close();tools.append(caption,zoom,full,close);
   frame.append(pic);d.append(tools,frame);document.body.append(d);
   attach(d);
   return {d,show(asset,alt){
     full.href=asset;pic.alt=alt||title;pic.src=asset;frame.classList.remove('zoomed');
     zoom.setAttribute('aria-pressed','false');zoom.textContent=t('Zoom in','放大','Agrandir','Ampliar');
     if(!d.open)d.showModal();frame.scrollTop=frame.scrollLeft=0;
   }};
 }
 function displayPopup(o,p={}){
   if(!o)return;
   if(o.type==='poster'){
     const url=new URL(o.url,location.href);
     if(!url.href.startsWith(new URL('assets/',origin).href)||!/\.(webp|jpe?g|png)$/i.test(url.pathname))return;
     (viewer||=buildPoster()).show(url.href,o.alt);
   }else if(o.type==='search'){
     query.value=p.search||'';lookup();if(!modal.open)modal.showModal();
     query.focus({preventScroll:true});hits.scrollTop=p.hitY||0;prepareLotIndex();
   }else if(o.type==='alerts'&&!$('#alerts').open)$('#alerts').showModal();
 }
 function beginPopup(o,trigger){
   remember(trigger);
   entry={from:entry.from,popup:o,position:position(trigger)};
   write('pushState');displayPopup(o);remember(null,false);
 }
 function attach(d){
   d.addEventListener('click',e=>{
     const rect=d.getBoundingClientRect();
     if(e.target===d&&(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom))d.close();
   });
   d.addEventListener('close',()=>{
     if(d.open||restoring||!entry.popup||entry.popup.type!==({alerts:'alerts',searchbox:'search','poster-view':'poster'}[d.id]))return;
     history.back();
   });
 }
 for(const d of $$('dialog'))attach(d);
 for(const b of $$('[data-close]'))b.onclick=()=>b.closest('dialog').close();
 for(const b of $$('[data-alert]'))b.onclick=()=>beginPopup({type:'alerts'},b);
 $('[data-search]').onclick=e=>{closeNav();beginPopup({type:'search'},e.currentTarget)};
 function triggerLanguage(u,el){
   if(el.hasAttribute('aria-current')){displayLanguages(false);languageButton.focus({preventScroll:true});return}
   remember(languageButton);
   let translated=null;
   if(entry.from&&validPage(entry.from.url)){
     const old=new URL(entry.from.url);
     const route=old.pathname.split('/').pop()||'index.html';
     const target=new URL(route+old.search+old.hash,u);
     translated={label:entry.from.label,url:target.href,translation:true,position:entry.from.position||null};
   }
   const p=position(languageButton);
   if(targetNode())p.align=true;
   sendPending(u,translated,p);
 }
 function handleClick(e){
   if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
   const el=e.target.closest('a[href]');
   if(!el||el.target==='_blank'||el.hasAttribute('download'))return;
   if(el.matches('.poster a,.flyer-link a,.richmond-full,.supp-thumb')&&/\.(webp|jpe?g|png)$/i.test(el.pathname)){
     e.preventDefault();
     beginPopup({type:'poster',url:el.href,alt:$('img',el)?.alt||$('h1')?.textContent},el);return;
   }
   const u=validPage(el.href);
   if(!u)return;
   if(el.matches('.return-link,[data-use-return]')){followReturn(e);return}
   if(el.hasAttribute('hreflang')){
     if(el.hasAttribute('aria-current'))e.preventDefault();
     triggerLanguage(u,el);return;
   }
   if(el.matches('.skip')){e.preventDefault();focus($('main'));align($('main'),false);return}
   if(el.closest('nav')&&nav.classList.contains('open'))closeNav();
   if(docName(u)===docName(here())){
     if(u.hash&&jump(u,el)){e.preventDefault();return}
     if(!u.hash&&!el.closest('#hits')){
        e.preventDefault();closeNav();toTop();return;
     }
   }
   remember(el);
   const from=previous(el);
   // A translated return can also recover the exact card and filters.
   from.position={...entry.position,search:entry.position.search?.slice(0,250)};
   sendPending(u,from);
 }
 document.addEventListener('click',handleClick);
 function restore(data,mode){
   const token=++ignoreCallbacks;
   clearTimeout(scrollTimeout);clearTimeout(inputTimeout);
   restoring=true;
   if(mode==='pop'&&entry.from?.label==='chapters'&&!entry.popup&&!data?.popup)$('.lesson video')?.pause();
   entry=data||{};
   closeNav();displayLanguages(false);
   const p=entry.position,u=here(),shouldAlign=!p||!!p.align;
   const wanted={search:'searchbox',alerts:'alerts',poster:'poster-view'}[entry.popup?.type];
   for(const d of $$('dialog[open]'))if(d.id!==wanted)d.close();
   if(mode!=='initial'||p){
     if($('#query'))ui.readListing(u.searchParams);
     ui.readNews?.(u.searchParams,p?.stories);
     ui.readLots?.(u.searchParams,p?.n);
     ui.setFeature?.(p?.slide||u.searchParams.get('feature'));
     if(p?.open)$$('main details').forEach((d,i)=>d.open=p.open.includes(i));
   }
   renderBar();
   const anchor=targetNode();
   if(anchor?.matches('details')&&shouldAlign)anchor.open=true;
   if(entry.popup)displayPopup(entry.popup,p);
   if(p?.video&&mode!=='pop'){
     if(ui.restoreVideo)ui.restoreVideo(p.video);
     else document.addEventListener('DOMContentLoaded',()=>ui.restoreVideo?.(p.video),{once:true});
   }
   const apply=()=>{
      if(token!==ignoreCallbacks)return;
      const target=findPoint(p?.focus);
      if(rail&&p?.x!=null)rail.scrollTo({left:p.x,behavior:'instant'});
      if(anchor&&shouldAlign){align(anchor,!entry.popup)}
      else if(p){
        let y=p.y||0;
        if(target?.getClientRects().length&&p.cardY!=null&&p.focus?.card){
          y=window.scrollY+target.getBoundingClientRect().top-p.cardY;
        }
        if(anchor&&p.anchorY!=null&&Math.abs(p.anchorY-(parseFloat(docEl.style.getPropertyValue('--fixed-head'))||0))<65){
          y=window.scrollY+anchor.getBoundingClientRect().top-Math.max(p.anchorY,(parseFloat(docEl.style.getPropertyValue('--fixed-head'))||0)+14);
        }
        window.scrollTo({top:Math.max(0,y),behavior:'instant'});
        if(target&&(!entry.popup||target.closest('dialog[open]')))focus(target);
        if(modal.open)hits.scrollTop=p.hitY||0;
      }else if(mode==='pop'&&!entry.popup){window.scrollTo({top:0,behavior:'instant'})}
      if(p)p.align=false;
      updateScrolled();
   };
   apply();
   restoring=false;
   if(p||anchor){
     const finish=()=>{
      if(token!==ignoreCallbacks)return;
      apply();
     };
     document.fonts.ready.then(()=>requestAnimationFrame(finish));
     // Engines may apply a saved scroll offset after pageshow even with manual
     // restoration. Settle once more after the first paint, unless the user moved.
     if(mode==='initial')window.addEventListener('pageshow',()=>requestAnimationFrame(()=>requestAnimationFrame(finish)),{once:true});
     if(anchor||p?.focus?.root==='footer')setTimeout(finish,100);
     if(document.readyState!=='complete')window.addEventListener('load',()=>requestAnimationFrame(finish),{once:true});
   }
 }
 function noteInput(e){
   if(!e.target.matches('.filters input,.filters select,#lotquery,.press-filters input,.press-filters select'))return;
   ignoreCallbacks++;clearTimeout(inputTimeout);
   inputTimeout=setTimeout(()=>remember(null),90);
 }
 document.addEventListener('input',noteInput);
 document.addEventListener('click',e=>{
   if(e.target.closest('[data-reset],.savedonly,[data-save],[data-show],[data-feature],#news-reset,#news-more,#more-lots')){ignoreCallbacks++;remember(null)}
 });
 if(feature)feature.addEventListener('touchend',()=>remember(null),{passive:true});
 window.addEventListener('scroll',()=>{
   updateScrolled();clearTimeout(scrollTimeout);
   if(!restoring)scrollTimeout=setTimeout(()=>remember(null,false),220);
 },{passive:true});
 window.addEventListener('pagehide',()=>{ignoreCallbacks++;clearTimeout(inputTimeout);clearTimeout(scrollTimeout)});
 window.addEventListener('pageshow',e=>{if(e.persisted)restore(history.state?.direct,'return')});
 window.addEventListener('popstate',e=>restore(e.state?.direct,'pop'));
 window.addEventListener('resize',measure);
 if(window.ResizeObserver)new ResizeObserver(measure).observe(head);
 document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&nav.classList.contains('open')){closeNav();menu.focus({preventScroll:true})}
 });
 // Defer automatic alignment only until a visitor starts interacting.
 for(const evt of ['wheel','touchstart','pointerdown','keydown'])addEventListener(evt,()=>{ignoreCallbacks++},{passive:true,capture:true});
 if(view!=='index'){
   const item=$('header nav a[href="'+section+'.html"]');
   if(item)item.setAttribute('aria-current',section===view?'page':'location');
 }
 if(view==='index'){
   const links={'#contact':'contact.html','#press':'press.html','#about':'about.html','#pastauctions':'archive.html'};
   if(Object.hasOwn(links,location.hash)){location.replace(links[location.hash]);return}
 }
 write();
 restore(entry,'initial');
 // When a language switch creates a new document, recreate the search dialog
 // as a separate history entry so closing it keeps the translated source page.
 if(!start&&incoming?.position?.search!=null&&!entry.popup){
   const p=incoming.position, opener=$('[data-search]');
   entry.position={...p,search:undefined,hitY:undefined,focus:point(opener)};
   write();
   entry={from:entry.from,popup:{type:'search'},position:p};
   write('pushState');
   restore(entry,'initial');
 }
})();


