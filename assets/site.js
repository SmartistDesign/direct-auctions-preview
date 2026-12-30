'use strict';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const lang=document.documentElement.lang.split('-')[0], t=(en,zh,fr,es)=>lang==='zh'?zh:lang==='fr'?fr:lang==='es'?es:en, isLocal=location.protocol==='file:';
const txt=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/['’]/g,'').replace(/œ/g,'oe').replace(/[-‑–—]/g,' ');
const match=(text,q)=>{const words=txt(q).trim();if(!words)return true;const hay=txt(text);return words.split(/\s+/).every(word=>hay.includes(word))};
const ui={};
const view=$('body').dataset.page, params=new URLSearchParams(location.search);
const menu=$('.mobilebtn'),nav=$('nav');
function collapse(except){for(const group of $$('.navgroup')) if(group!==except){$('button',group).setAttribute('aria-expanded','false');$('.drop',group).hidden=true}}
function closeNav(){collapse();menu.setAttribute('aria-label',menu.dataset.open);menu.setAttribute('aria-expanded','false');nav.classList.remove('open')}
for(const g of $$('.navgroup')){
 const b=$('button',g),d=$('.drop',g);
 b.onclick=()=>{collapse(g);d.hidden=!d.hidden;b.setAttribute('aria-expanded',String(!d.hidden))};
 b.onkeydown=e=>{if(e.key==='ArrowDown'){e.preventDefault();if(d.hidden)b.click();$('a',d).focus()}};
}
menu.onclick=event=>{collapse();const open=nav.classList.toggle('open');if(open&&event.detail===0)nav.querySelector('button,a')?.focus({preventScroll:true});menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?menu.dataset.shut:menu.dataset.open)};
document.addEventListener('click',e=>{if(!e.target.closest('header'))closeNav();else if(!e.target.closest('.navgroup'))collapse()});
document.addEventListener('focusin',e=>{if(!e.target.closest('header'))closeNav();else collapse(e.target.closest('.navgroup'))});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(!languageList.hidden){displayLanguages(false);languageButton.focus({preventScroll:true})}const g=e.target.closest('.navgroup');if(nav.classList.contains('open'))menu.focus({preventScroll:true});else if(g)$('button',g).focus();closeNav()}});
const switcher=$('.languages'),languageButton=$('.language'),languageList=$('#language-list');
function displayLanguages(open){
 languageList.hidden=!open; languageButton.setAttribute('aria-expanded',String(open));
 if(open)closeNav();
}
languageButton.onclick=()=>displayLanguages(languageList.hidden);
switcher.addEventListener('keydown',event=>{
 if(event.key==='Escape'){displayLanguages(false);languageButton.focus();return;}
 if(!['ArrowDown','ArrowUp','Home','End'].includes(event.key))return;
 event.preventDefault();displayLanguages(true);
 const links=$$('a',languageList),i=links.indexOf(document.activeElement);
 const next=event.key==='Home'?0:event.key==='End'?links.length-1:event.key==='ArrowDown'?i+1:(i<0?links.length:i)-1;
 links[(next+links.length)%links.length].focus();
});
for(const evt of ['click','focusin'])document.addEventListener(evt,e=>{if(!switcher.contains(e.target))displayLanguages(false)});



if(isLocal){
 const media=$('a[data-local-open]');
 if(media){
  media.removeAttribute('download');
  media.target='_blank'; media.rel='noopener noreferrer';
  media.lastChild.textContent=media.dataset.localOpen;
 }
}
const sessions=new Map(catalogue.map(a=>[a.slug,a]));
function closePast(now){
  const changed=catalogue.filter(a=>!a.old&&a.until&&now>=a.until);
  for (const item of changed) {
    item.old=true;
    if (item.history) for (const l of Object.keys(item.labels)) item.labels[l][0]=item.history[l];
  }
  catalogue.sort((a,b)=>Number(a.old)-Number(b.old)||(a.old ? b.date.localeCompare(a.date)||(b.start||0)-(a.start||0) : a.date.localeCompare(b.date)||a.start-b.start));
  return changed.length;
}
closePast(Date.now());
const isPast=slug=>!!sessions.get(slug)?.old;
const activeSales=catalogue.filter(a=>!a.old);
function transitions(){
  for(const item of $$('template.pending-archive')){
    if(isPast(item.dataset.pending))item.replaceWith(item.content.cloneNode(true));
    else item.remove();
  }
  for(const card of $$('.auctioncard')){
    if(isPast(card.dataset.slug)!==(view==='archive')) card.remove();
  }
  if(view==='archive'||view==='auctions'){
    const rows=$$('.cards article');
    for(const r of rows) if(r.classList.contains('expired'))r.hidden=true;
    for(const select of $$('.filters select')){
      const values=new Set(rows.map(el=>select.id==='year'?el.dataset.date.slice(0,4):select.id==='city'?el.dataset.location:el.dataset.cat));
      for(const option of $$('option',select)) if(option.value&&!values.has(option.value))option.remove();
      if(select.id==='year')for(const opt of $$('option',select).slice(1).sort((a,b)=>b.value-a.value))select.append(opt)
    }
  }
  if(view==='index'){
    const dots=$$('[data-show]');
    $$('template.showcase').forEach((tpl,i)=>{
      if(isPast($('.billboard',tpl.content).dataset.sale)){tpl.remove();dots[i].remove();}
    });
    const first=$('template.showcase')||$('#evergreen');
    if(isPast($('.screen .billboard').dataset.sale))$('.screen').replaceChildren(first.content.cloneNode(true));
    $$('[data-show]').forEach((b,i)=>{b.dataset.show=i;b.setAttribute('aria-pressed',String(i===0))});
    $('.controlstrip').hidden=$$('[data-show]').length<=1;
    if(activeSales.length===0)$('.upcoming').hidden=true;
    if(activeSales.length<2)for (const b of $$('[data-move]'))b.hidden=true;
  }
  const d=$('[data-detail]');
  if(d&&isPast(d.dataset.detail)){
    for(const el of $$('.path-active,.save'))el.hidden=true;
    for(const el of $$('.path-past'))el.hidden=false;
    const h=$('[data-after]'); h.textContent=h.dataset.after;
    document.title=h.textContent+' | Direct Auctions';
    document.body.dataset.section='archive';
    $('.section-name').textContent=h.textContent;
  }
  if(view==='auctions'&&!activeSales.length){
    $('.filters').hidden=true;
    $('.empty h3').textContent=t('New dates coming soon','新场次即将公布','Nouvelles dates à venir','Próximas fechas por anunciar');
    $('.empty p').textContent=t('Check the bidding calendar for newly added sales.','请到竞拍平台查看新增场次。','Consultez le calendrier pour connaître les prochaines ventes.','Consulta el calendario para ver las nuevas subastas.');
    $('.empty button').hidden=true;
    const action=document.createElement('a');
    action.href='https://bid.directauctions.com/auctionlist.aspx'; action.className='btn blue';action.target='_blank';action.rel='noopener noreferrer';
    action.textContent=t('View calendar','查看最新排期','Voir le calendrier','Ver calendario');
    $('.empty').append(action);
  }
}
transitions();
function checkSchedule(){
 if(closePast(Date.now())){
   if(['auctions','archive','index'].includes(view)||$('[data-detail]')){location.reload();return}
   if($('#searchbox').open) lookup();
 }
 const dates=catalogue.filter(a=>!a.old&&a.until).map(a=>a.until);
 if(dates.length) return window.setTimeout(timedCheck,Math.min(2147000000,Math.max(100,Math.min(...dates)-Date.now()+25)));
}
let rolloverClock;
function timedCheck(){clearTimeout(rolloverClock);rolloverClock=checkSchedule();}
timedCheck();
document.addEventListener('visibilitychange',()=>{if(!document.hidden)timedCheck()});
window.addEventListener('pageshow',timedCheck);

let timer;
function toast(text){clearTimeout(timer);$('#toast').textContent=text;$('#toast').classList.add('active');timer=setTimeout(()=>$('#toast').classList.remove('active'),2300)}
function recall(){try{return localStorage.getItem('da:saved')||''}catch{return ''}}
const saved=new Set((isLocal&&params.has('keep')?params.get('keep'):recall()).split(',').filter(k=>catalogue.some(x=>x.slug===k&&!x.old)));
function paintSaved(){
 for(const b of $$('[data-save]')){
   const on=saved.has(b.dataset.save), a=catalogue.find(i=>i.slug===b.dataset.save);
   b.setAttribute('aria-pressed',String(on));b.setAttribute('aria-label',(on?t('Remove saved auction','移除收藏','Retirer des favoris','Quitar de guardadas'):t('Save auction','收藏场次','Ajouter aux favoris','Guardar subasta'))+' · '+a.labels[lang][0]);
   b.title=on?t('Remove from saved','取消收藏','Retirer des favoris','Quitar de guardadas'):t('Save auction','收藏场次','Ajouter aux favoris','Guardar subasta');
 }
 try{localStorage.setItem('da:saved',[...saved].join(','))}catch{}
}
paintSaved();
function carry(a){
 const path=a.getAttribute('href');if(!path||!path.includes('.html')||/^(https?:|mailto:|tel:)/i.test(path))return;
 const u=new URL(a.href);
 if(isLocal&&(saved.size||params.has('keep')||u.searchParams.has('keep')))u.searchParams.set('keep',[...saved].join(','));
 if(a.hasAttribute('hreflang')){
   if(view==='how-to-bid'){
     const video=$('video');
     if(video && video.currentTime>=1 && !video.ended)u.hash='t='+(video.dataset.chapterEntry||Math.round(video.currentTime*100)/100);
     else u.hash=location.hash.startsWith('#t=')?'':location.hash;
   }else u.hash=location.hash;
   if(view==='press'){
     for(const [key,el] of [['news',$('#news-query')],['year',$('#news-year')],['kind',$('#news-type')]]){
       el.value?u.searchParams.set(key,el.value):u.searchParams.delete(key);
     }
   }
   if($('#lotquery')){
     const v=$('#lotquery').value;
     v?u.searchParams.set('lot',v):u.searchParams.delete('lot');
   }
   if($('#query')){
     const filters={q:$('#query').value, saved:$('.savedonly')?.getAttribute('aria-pressed')==='true'?'1':'', p:page>1?page:''};
     for(const sel of $$('.filters select'))filters[sel.id]=sel.selectedOptions[0]?.dataset.value;
     for(const [key,value] of Object.entries(filters))value?u.searchParams.set(key,value):u.searchParams.delete(key);
   }
   if(view==='index'){
     const current=$('.screen .billboard').dataset.sale;
     if(current==='calendar'||current===catalogue[0].slug)u.searchParams.delete('feature');
     else u.searchParams.set('feature',current)
   }
 }
 a.href=u.href;
}
document.addEventListener('click',e=>{let a=e.target.closest('a');if(a)carry(a)},true);
window.addEventListener('pageshow',ev=>{if(ev.persisted){let val=recall();if(!isLocal||val||!params.has('keep')){saved.clear();val.split(',').filter(k=>sessions.has(k)&&!isPast(k)).forEach(slug=>saved.add(slug));paintSaved();if($('#query'))update()}}});
for(const b of $$('[data-save]'))b.onclick=()=>{
 const k=b.dataset.save;
 if(saved.has(k)){saved.delete(k);toast(t('Removed from saved','已取消收藏','Vente retirée des favoris','Subasta eliminada de guardadas'))}else{saved.add(k);toast(t('Auction saved on this device','已在本机收藏场次','Vente ajoutée aux favoris sur cet appareil','Subasta guardada en este dispositivo'))}
 paintSaved();if($('#query'))update()
};
const rail=$('.rail');
const feature=$('.spotlight');
if(feature&&activeSales.length){
 const screen=$('.screen',feature), slides=$$('template.showcase',feature), options=$$('[data-show]',feature);
 let sel=0,origin;
 function show(n){
   const idx=(n+slides.length)%slides.length;
   if(idx===sel)return;
   sel=idx;
   const active=document.activeElement, focusClass=screen.contains(active)?(active.matches('.btn')?'.btn':'.all-link'):'';
   screen.replaceChildren(slides[sel].content.cloneNode(true));
   if(focusClass)$(focusClass,screen)?.focus({preventScroll:true});
   options.forEach((el,i)=>el.setAttribute('aria-pressed',String(i===sel)));
 }
 ui.setFeature=slug=>{const i=slides.findIndex(el=>$('.billboard',el.content).dataset.sale===slug);show(i<0?0:i)};
 const wanted=slides.findIndex(slide=>$('.billboard',slide.content).dataset.sale===params.get('feature'));
 if(wanted>=0)show(wanted);
 for(const b of $$('[data-feature]',feature))b.onclick=()=>show(sel+Number(b.dataset.feature));
 options.forEach((el,n)=>el.onclick=()=>show(n));
 feature.onkeydown=e=>{if(e.altKey||e.metaKey||e.ctrlKey)return;if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();show(sel+(e.key==='ArrowRight'?1:-1));}};
 feature.addEventListener('touchstart',e=>{origin=e.touches.length===1?e.touches[0]:null},{passive:true});
 feature.addEventListener('touchend',e=>{if(!origin||!e.changedTouches.length)return;
   const dx=e.changedTouches[0].clientX-origin.clientX,dy=e.changedTouches[0].clientY-origin.clientY;
   origin=null;if(Math.abs(dx)>48&&Math.abs(dx)>Math.abs(dy)*1.35)show(sel+(dx<0?1:-1));
 },{passive:true});
}
if(rail&&rail.children.length>1){
 const prev=$('[data-move="-1"]'),next=$('[data-move="1"]');
 function flag(){prev.disabled=rail.scrollLeft<2;next.disabled=rail.scrollWidth-rail.clientWidth-rail.scrollLeft<3}
 function slide(mult){const step=rail.children[1].getBoundingClientRect().left-rail.children[0].getBoundingClientRect().left;
  const target=Math.round(rail.scrollLeft/step)+mult;
  rail.scrollTo({left:target*step,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})}
 prev.onclick=()=>slide(-1);next.onclick=()=>slide(1);rail.onscroll=flag;addEventListener('resize',flag);flag();
}
const modal=$('#searchbox'),query=$('#globalquery'),hits=$('#hits');
function node(tag,text){const n=document.createElement(tag);n.textContent=text;return n}
// Load the lot names on demand. A slow or unavailable file never disables sale search.
let waitingForLots=false, hasLotIndex=false, resultCount=0;
const findKey = value => value.replace(/^(?:(?:lot|拍品)\s*|n[°º]\s*)?#?\s*/i,'').trim();
function prepareLotIndex(){
 if(waitingForLots||hasLotIndex)return;
 waitingForLots=true;
 const script=document.createElement('script');
 script.src=(lang==='en'?'':'../')+'assets/search-lots.js?v=20261229';
 script.onload=()=>{
   waitingForLots=false;hasLotIndex=!!window.directLotIndex;
   if(modal.open&&query.value.trim()){
     const y=hits.scrollTop,prev=document.activeElement?.getAttribute('href');
     lookup();
     if(prev)$$('a',hits).find(el=>el.getAttribute('href')===prev)?.focus({preventScroll:true});
     hits.scrollTop=y;
   }
 };
 script.onerror=()=>{waitingForLots=false;if(modal.open)lookup()};
 document.head.append(script);
}
const searchIndex=new Map(catalogue.map(a=>[a.slug,txt(a.txt)]));
function lookup(){
 const q=query.value.trim(), term=findKey(q), fragment=document.createDocumentFragment();
 const pieces=txt(q).split(/\s+/);
 resultCount=0;
 function result(row,link,subtitle,kind){
   const [label]=row.labels[lang];
   const a=document.createElement('a'),image=new Image();
   image.src=(lang==='en'?'':'../')+'assets/'+row.cover;image.alt='';image.loading='lazy';
   a.href=link;
   const copy=node('span',label);copy.append(node('small',subtitle));
   a.append(image,copy);if(kind)a.className=kind;fragment.append(a);resultCount++;
 }
 if(term&&hasLotIndex&&(term.length>=2||/^\d$/.test(term))){
   const number=/^\d+[a-z]*$/i.test(term);
   let title=false;
   for(const row of activeSales){
     const lots=window.directLotIndex[row.slug];
     if(!lots)continue;
     const found=lots.filter(([id,name])=>number?txt(id)===txt(term):match(id+' '+name,term));
     if(!found.length)continue;
     if(!title){
       fragment.append(node('h3',t('Matching lots','相关拍品','Lots correspondants','Lotes coincidentes')));
       title=true;
     }
     const [id,name]=found[0];
     const prefix=found.length===1?'#'+id+' · ':found.length+t(' lots · ',' 件拍品 · ',' lots · ',' lotes · ');
     result(row,row.href+'?lot='+encodeURIComponent(term)+'#catalogue',prefix+name,'lot-match');
   }
 }
 for(const old of [false,true]){
   let records=catalogue.filter(a=>a.old===old&&pieces.every(word=>searchIndex.get(a.slug).includes(word)));
   if(!q)records=records.slice(0,3);
   if(!records.length)continue;
   fragment.append(node('h3',old?t('Past auctions','往期拍卖','Ventes passées','Subastas anteriores'):t('Upcoming auctions','近期拍卖','Ventes à venir','Próximas subastas')));
   for(const row of records.slice(0,18)){
     const [,city,date]=row.labels[lang];result(row,row.href,city+' · '+date);
   }
   if(records.length>18){
     const all=node('a',t('View all matches','查看所有匹配场次','Voir tous les résultats','Ver todos los resultados')+' ('+records.length+')');
     all.href=(old?'archive':'auctions')+'.html?q='+encodeURIComponent(q);
     all.className='all-matches';fragment.append(all);
   }
 }
 let status=t(resultCount+' results shown','已显示 '+resultCount+' 条结果',resultCount+' résultats affichés',resultCount+' resultados visibles');
 if(!resultCount){
   status=waitingForLots?t('Checking lots…','正在查找拍品…','Recherche de lots…','Buscando lotes…'):t('No matches. Try a city, lot number or English item name.','未找到匹配项，请换用城市、拍品编号或英文拍品名。','Aucun résultat. Essayez une ville, un numéro de lot ou le nom anglais d’un article.','Sin resultados. Prueba con una ciudad, un número de lote o un nombre en inglés.');
   fragment.append(node('p',status));
 }
 hits.replaceChildren(fragment);
 $('#match-status').textContent=status;
}
query.placeholder=t('Search auctions, cities or lots','搜索场次、城市或拍品','Ventes, villes ou lots','Subastas, ciudades o lotes');
query.oninput=()=>{hits.scrollTop=0;lookup()};
modal.addEventListener('keydown',e=>{
 if(e.isComposing||e.altKey||e.metaKey||e.ctrlKey)return;
 const links=$$('a',hits);
 if(!links.length)return;
 if(e.key==='Enter'&&e.target===query){
   e.preventDefault();
   if(query.value.trim()&&links.length===1&&!waitingForLots)links[0].click();
   else links[0].focus();
 }
 if(e.key!=='ArrowDown'&&e.key!=='ArrowUp')return;
 if(e.target!==query&&!hits.contains(e.target))return;
 e.preventDefault();
 const i=links.indexOf(document.activeElement),n=e.key==='ArrowDown'?i+1:(i<0?links.length:i)-1;
 (links[n]||query).focus();
});


let page=1;
function update(){
 const rows=$$('.cards article'),q=$('#query').value,only=$('.savedonly')?.getAttribute('aria-pressed')==='true';
 const selected=rows.filter(el=>{
  const d=el.dataset;
  return (!only||saved.has(d.slug))&&(!$('#city').value||$('#city').value===d.location)&&(!$('#category').value||$('#category').value===d.cat)&&(!$('#year')?.value||d.date.startsWith($('#year').value))&&match(d.key+' '+sessions.get(d.slug).txt,q)
 });
 const n=selected.length,size=view==='archive'?8:12,pages=Math.ceil(n/size);
 page=Math.max(1,Math.min(page,pages));const visible=selected.slice((page-1)*size,page*size);
 for(const el of rows)el.hidden=!visible.includes(el);
 $('#count').textContent=t(n+(n===1?' auction':' auctions'),'共 '+n+' 场拍卖',n+(n>1?' ventes':' vente'),n+(n===1?' subasta':' subastas'));$('.empty').hidden=n!==0;
 const pager=$('.pager');pager.replaceChildren();
 if(view==='archive')$('.poster-extra').hidden=Boolean(q||$('#city').value||$('#category').value||$('#year').value);
 if(pages>1)for(let j=1;j<=pages;j++){
   const edge=Math.max(2,Math.min(pages-3,page-1));
   if(pages>6&&j>1&&j<pages&&(j<edge||j>edge+2)){
     if(j===edge-1||j===edge+3)pager.append(node('span','…'));
     continue;
   }
   const b=node('button',j);if(j===page)b.setAttribute('aria-current','page');
   b.setAttribute('aria-label',t('Page '+j,'第 '+j+' 页','Page '+j,'Página '+j));
   b.onclick=()=>{if(j!==page)ui.turnPage(j,b)};
   pager.append(b)
 }
 if(view==='auctions'){
   const active=Boolean(q||only||$('#city').value||$('#category').value);
   $('.filtercount').hidden=!active;
   $('.schedule-top').dataset.active=active;
 }
}
if($('#query')){
 ui.readListing=p=>{
   $('#query').value=p.get('q')||'';
   for(const sel of $$('.filters select')){
     sel.selectedIndex=0;
     const opt=$$('option',sel).find(item=>item.dataset.value===p.get(sel.id));
     if(opt)opt.selected=true;
   }
   $('.savedonly')?.setAttribute('aria-pressed',String(p.get('saved')==='1'));
   page=Math.max(1,parseInt(p.get('p'),10)||1);
   update();
 };
 const compact=matchMedia('(max-width:540px)');
 function fieldHint(){$('#query').placeholder=compact.matches?t('Search','搜索','Chercher','Buscar'):t('Search auctions','搜索拍卖','Rechercher','Buscar subastas')}
 fieldHint();compact.addEventListener('change',fieldHint);
 const fields=$$('.filters input,.filters select');
 for(const item of fields)item.oninput=()=>{page=1;update()};
 const savedBtn=$('.savedonly');if(savedBtn)savedBtn.onclick=()=>{savedBtn.setAttribute('aria-pressed',String(savedBtn.getAttribute('aria-pressed')!=='true'));page=1;update()};
 for(const b of $$('[data-reset]'))b.onclick=()=>{for(const item of fields)item.value='';savedBtn?.setAttribute('aria-pressed','false');page=1;update();$('#query').focus({preventScroll:true});if(!b.offsetWidth)$('.filters').scrollIntoView({block:'nearest'})};
 ui.readListing(params)
}


// One accessible list plus a visual copy keeps the distance exact across resizes.
function startSponsorLoop(section){
 const port=$('.sponsor-window',section), track=$('.sponsor-track',port);
 const list=$('ul',track), button=$('.sponsor-toggle',section);
 if(!track.animate || !list.children.length)return;
 const repeat=list.cloneNode(true);
 repeat.setAttribute('aria-hidden','true');
 for(const image of $$('img',repeat)) image.alt='';
 track.append(repeat);
 port.classList.add('is-looping');
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const duration=list.children.length*3750;
 const loop=track.animate(
   [{transform:'translate3d(0,0,0)'},{transform:'translate3d(-50%,0,0)'}],
   {duration,iterations:Infinity,easing:'linear'}
 );
 let paused=motion.matches, visible=!('IntersectionObserver' in window), hovering=false, drag=null;
 function update(){
   if(paused || hovering || drag || !visible || document.hidden) loop.pause();
   else loop.play();
   const action=paused?button.dataset.play:button.dataset.pause;
   button.setAttribute('aria-label',action);
   button.title=action;
   button.classList.toggle('stopped',paused);
 }
 function toggle(){
   paused=!paused;
   update();
 }
 button.addEventListener('click',toggle);
 button.hidden=false;
 // Scrolling the page under a resting mouse should not interrupt playback.
 port.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'){hovering=false;update()}});
 // Scrub the same timeline. Going backwards over the beginning wraps to the last logo.
 function seek(ms){
   loop.currentTime=((ms%duration)+duration)%duration;
 }
 port.addEventListener('pointerdown',e=>{
   if(e.button!==0 || !e.isPrimary || drag) return;
   drag={id:e.pointerId,x:e.clientX,time:loop.currentTime||0,span:list.getBoundingClientRect().width};
   port.setPointerCapture(e.pointerId);
   update();
 });
 port.addEventListener('pointermove',e=>{
   if(!hovering && e.pointerType==='mouse' && (e.movementX || e.movementY)){hovering=true;update()}
   if(drag && drag.id===e.pointerId) seek(drag.time+(drag.x-e.clientX)*duration/drag.span);
 });
 function release(e){
   if(drag && e.pointerId===drag.id){drag=null;update()}
 }
 for(const event of ['pointerup','pointercancel','lostpointercapture']) port.addEventListener(event,release);
 port.addEventListener('keydown',e=>{
   if(e.key===' ' || e.key==='Enter'){e.preventDefault();toggle();return}
   if(e.key!=='ArrowRight' && e.key!=='ArrowLeft')return;
   e.preventDefault();
   paused=true;
   update();
   seek((loop.currentTime||0)+(e.key==='ArrowRight'?1:-1)*duration/list.children.length);
 });
 motion.addEventListener('change',e=>{paused=e.matches;update()});
 document.addEventListener('visibilitychange',update);
 if('IntersectionObserver' in window){
   const observer=new IntersectionObserver(entries=>{
     visible=entries[entries.length-1].isIntersecting;
     update();
   },{rootMargin:'240px 0px'});
   observer.observe(port);
 }
 update();
}
if($('#sponsors'))startSponsorLoop($('#sponsors'));

if($('#lotquery')){
 const input=$('#lotquery'), results=$('#lotmatches'), container=$('.catalogue-finder'),more=$('#more-lots');
 input.value=params.get('lot')||'';
 let stop=10;
 function findLots(){
   const v=input.value.trim().replace(/^(?:lot\s*|拍品\s*)?#?\s*/i,''),num=/^\d+[a-z]*$/i.test(v);
   const data=localLots.filter(([id,name])=>num?txt(id)===txt(v):match(id+' '+name,v));
   results.replaceChildren();
   for(const [id,name,url] of data.slice(0,stop)){
     const li=document.createElement('li');
     const a=document.createElement('a');
     a.href=url;a.rel='noopener noreferrer';a.target='_blank';a.setAttribute('aria-describedby','external-note');
     const tag=node('span','#'+id),text=node('b',name);
     text.lang='en'; a.append(tag,text,node('span','↗'));li.append(a);results.append(li);
   }
   const n=data.length;
   $('#lotcount').textContent=n>0?n+t(n===1?' entry':' entries',' 条记录',n===1?' entrée':' entrées',n===1?' registro':' registros'):t('No matching lots. Try another lot number or keyword.','没有匹配的拍品，请换个编号或英文关键词。','Aucun lot. Essayez un autre numéro ou un mot en anglais.','Sin resultados. Prueba otro número o una palabra en inglés.');
   more.hidden=n<=stop;
 }
 ui.lotLimit=()=>stop;
 ui.readLots=(p,n)=>{input.value=p.get('lot')||'';stop=Math.max(10,n||10);findLots()};
 input.addEventListener('input',()=>{stop=10;findLots()});
 more.addEventListener('click',()=>{stop+=15;findLots();results.children[stop-15]?.querySelector('a')?.focus()});
 if(input.value)container.open=true;
 findLots();
}
if(view==='press'){
 const field=$('#news-query'),year=$('#news-year'),kind=$('#news-type'),rows=$$('.press-item'),more=$('#news-more');
 let shown=10;
 for(const [key,el] of [['news',field],['year',year],['kind',kind]])if(params.has(key))el.value=params.get(key);
 function filterNews(){
   const records=rows.filter(el=>(!year.value||el.dataset.year===year.value)&&(!kind.value||el.dataset.kind===kind.value)&&match(el.dataset.text+' '+el.textContent,field.value));
   for(const el of rows)el.hidden=true;
   const unfiltered=!(field.value.trim()||year.value||kind.value);
   for(const [i,el] of records.slice(0,shown).entries()){
    el.hidden=false;
    el.classList.toggle('headline',unfiltered&&i===0);
    el.classList.toggle('brief',!unfiltered||i>=10);
   }
   const n=records.length;
   $('#news-count').textContent=n+t(n===1?' story':' stories',' 篇',n>1?' articles':' article',n===1?' artículo':' artículos');
   $('.press-empty').hidden=n>0;
   more.hidden=n<=shown;
 }
 ui.newsLimit=()=>shown;
 ui.readNews=(p,n)=>{shown=Math.max(10,n||10);for(const [key,el] of [['news',field],['year',year],['kind',kind]])el.value=p.get(key)||'';filterNews()};
 for(const el of [field,year,kind])el.addEventListener('input',()=>{shown=10;filterNews()});
 $('#news-reset').onclick=()=>{field.value=year.value=kind.value='';shown=10;filterNews()};
 more.onclick=()=>{shown+=10;filterNews();$$('.press-item:not([hidden])')[shown-10]?.querySelector('a')?.focus()};
 filterNews();
}
