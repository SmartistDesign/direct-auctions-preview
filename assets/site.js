'use strict';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const lang=document.documentElement.lang.split('-')[0], t=(en,zh,fr)=>lang==='zh'?zh:lang==='fr'?fr:en, isLocal=location.protocol==='file:';
const txt=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/['’]/g,'').replace(/œ/g,'oe').replace(/[-‑–—]/g,' ');
const match=(text,q)=>txt(q).trim().split(/\s+/).every(word=>txt(text).includes(word));
const view=$('body').dataset.page, params=new URLSearchParams(location.search);
const menu=$('.mobilebtn'),nav=$('nav');
function collapse(except){for(const group of $$('.navgroup')) if(group!==except){$('button',group).setAttribute('aria-expanded','false');$('.drop',group).hidden=true}}
function closeNav(){collapse();menu.setAttribute('aria-expanded','false');nav.classList.remove('open')}
for(const g of $$('.navgroup')){
 const b=$('button',g),d=$('.drop',g);
 b.onclick=()=>{collapse(g);d.hidden=!d.hidden;b.setAttribute('aria-expanded',String(!d.hidden))};
 b.onkeydown=e=>{if(e.key==='ArrowDown'){e.preventDefault();if(d.hidden)b.click();$('a',d).focus()}};
}
menu.onclick=()=>{collapse();menu.setAttribute('aria-expanded',String(nav.classList.toggle('open')))};
document.addEventListener('click',e=>{if(!e.target.closest('header'))closeNav();else if(!e.target.closest('.navgroup'))collapse()});
document.addEventListener('focusin',e=>{if(!e.target.closest('header'))closeNav();else collapse(e.target.closest('.navgroup'))});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){const g=e.target.closest('.navgroup');if(g) $('button',g).focus();closeNav()}});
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


let timer;
function toast(text){clearTimeout(timer);$('#toast').textContent=text;$('#toast').classList.add('active');timer=setTimeout(()=>$('#toast').classList.remove('active'),2300)}
function recall(){try{return localStorage.getItem('da:saved')||''}catch{return ''}}
const saved=new Set((isLocal&&params.has('keep')?params.get('keep'):recall()).split(',').filter(k=>catalogue.some(x=>x.slug===k&&!x.old)));
function paintSaved(){
 for(const b of $$('[data-save]')){
   const on=saved.has(b.dataset.save), a=catalogue.find(i=>i.slug===b.dataset.save);
   b.setAttribute('aria-pressed',String(on));b.setAttribute('aria-label',(on?t('Remove saved auction','移除收藏','Retirer des favoris'):t('Save auction','收藏场次','Ajouter aux favoris'))+' · '+a.labels[lang][0]);
   b.title=on?t('Remove from saved','取消收藏','Retirer des favoris'):t('Save auction','收藏场次','Ajouter aux favoris');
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
     if(video && video.currentTime>=1 && !video.ended)u.hash='t='+Math.floor(video.currentTime);
     else u.hash=location.hash.startsWith('#t=')?'':location.hash;
   }else if(location.hash)u.hash=location.hash;
   if($('#query')){
     const filters={q:$('#query').value, saved:$('.savedonly')?.getAttribute('aria-pressed')==='true'?'1':'', p:page>1?page:''};
     for(const sel of $$('.filters select'))filters[sel.id]=sel.selectedOptions[0]?.dataset.value;
     for(const [key,value] of Object.entries(filters))value?u.searchParams.set(key,value):u.searchParams.delete(key);
   }
   if(view==='index'){
     const current=$('.screen .billboard').dataset.sale;
     if(current===catalogue[0].slug)u.searchParams.delete('feature');
     else u.searchParams.set('feature',current)
   }
 }
 a.href=u.href;
}
document.addEventListener('click',e=>{let a=e.target.closest('a');if(a)carry(a)},true);
window.addEventListener('pageshow',ev=>{if(ev.persisted){let val=recall();if(!isLocal||val){saved.clear();val.split(',').filter(Boolean).forEach(slug=>saved.add(slug));paintSaved();if($('#query'))update()}}});
for(const b of $$('[data-save]'))b.onclick=()=>{
 const k=b.dataset.save;
 if(saved.has(k)){saved.delete(k);toast(t('Removed from saved','已取消收藏','Vente retirée des favoris'))}else{saved.add(k);toast(t('Auction saved on this device','已在本机收藏场次','Vente ajoutée aux favoris sur cet appareil'))}
 paintSaved();if($('#query'))update()
};
const rail=$('.rail');
const feature=$('.spotlight');
if(feature){
 const screen=$('.screen',feature), slides=$$('template.showcase',feature), options=$$('[data-show]',feature);
 let sel=0,origin;
 function show(n){
   const idx=(n+slides.length)%slides.length;
   if(idx===sel)return;
   sel=idx;
   screen.replaceChildren(slides[sel].content.cloneNode(true));
   options.forEach((el,i)=>el.setAttribute('aria-pressed',String(i===sel)));
 }
 const wanted=slides.findIndex(slide=>$('.billboard',slide.content).dataset.sale===params.get('feature'));
 if(wanted>=0)show(wanted);
 for(const b of $$('[data-feature]',feature))b.onclick=()=>show(sel+Number(b.dataset.feature));
 options.forEach((el,n)=>el.onclick=()=>show(n));
 feature.onkeydown=e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();show(sel+(e.key==='ArrowRight'?1:-1));}};
 feature.addEventListener('touchstart',e=>{origin=e.touches.length===1?e.touches[0]:null},{passive:true});
 feature.addEventListener('touchend',e=>{if(!origin||!e.changedTouches.length)return;
   const dx=e.changedTouches[0].clientX-origin.clientX,dy=e.changedTouches[0].clientY-origin.clientY;
   origin=null;if(Math.abs(dx)>48&&Math.abs(dx)>Math.abs(dy)*1.35)show(sel+(dx<0?1:-1));
 },{passive:true});
}
if(rail){
 const prev=$('[data-move="-1"]'),next=$('[data-move="1"]');
 function flag(){prev.disabled=rail.scrollLeft<2;next.disabled=rail.scrollWidth-rail.clientWidth-rail.scrollLeft<3}
 function slide(mult){const step=rail.children[1].getBoundingClientRect().left-rail.children[0].getBoundingClientRect().left;
  const target=Math.round(rail.scrollLeft/step)+mult;
  rail.scrollTo({left:target*step,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})}
 prev.onclick=()=>slide(-1);next.onclick=()=>slide(1);rail.onscroll=flag;addEventListener('resize',flag);flag();
}
const modal=$('#searchbox'),query=$('#globalquery'),hits=$('#hits');
function node(tag,text){const n=document.createElement(tag);n.textContent=text;return n}
function lookup(){
 hits.replaceChildren();const q=query.value.trim();
 for(const old of [false,true]){
   let records=catalogue.filter(a=>a.old===old&&match(a.txt,q));
   if(!q)records=records.slice(0,3);
   if(!records.length)continue;
   hits.append(node('h3',old?t('Past auctions','往期拍卖','Ventes passées'):t('Upcoming auctions','近期拍卖','Ventes à venir')));
   for(const row of records){
     const [label,city,date]=row.labels[lang];
     const a=document.createElement('a'),image=new Image();image.src=(lang==='en'?'':'../')+'assets/'+row.cover;image.alt='';
     a.href=row.href;const copy=node('span',label);copy.append(node('small',city+' · '+date));a.append(image,copy);hits.append(a)
   }
 }
 if(!hits.children.length)hits.append(node('p',t('No matching auctions. Try another city or item.','没有匹配的拍卖，请换一个城市或物品名称。','Aucun résultat. Essayez une autre ville ou un autre article.')))
}
$('[data-search]').onclick=()=>{closeNav();query.value='';lookup();modal.showModal();query.focus()};
query.oninput=lookup;query.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)$('a',hits)?.click()};
for(const b of $$('[data-close]'))b.onclick=()=>b.closest('dialog').close();
for(const d of $$('dialog'))d.addEventListener('click',e=>{let r=d.getBoundingClientRect();if(e.target===d&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))d.close()});
for(const b of $$('[data-alert]'))b.onclick=()=>$('#alerts').showModal();
let page=1;
function update(){
 const rows=$$('.cards article'),q=$('#query').value,only=$('.savedonly')?.getAttribute('aria-pressed')==='true';
 const selected=rows.filter(el=>{
  const d=el.dataset;
  return (!only||saved.has(d.slug))&&(!$('#city').value||$('#city').value===d.location)&&(!$('#category').value||$('#category').value===d.cat)&&(!$('#year')?.value||d.date.startsWith($('#year').value))&&match(d.key+' '+catalogue.find(i=>i.slug===d.slug).txt,q)
 });
 const n=selected.length,size=8,pages=Math.ceil(n/size);
 page=Math.max(1,Math.min(page,pages));const visible=selected.slice((page-1)*size,page*size);
 for(const el of rows)el.hidden=!visible.includes(el);
 $('#count').textContent=t(n+(n===1?' auction':' auctions'),'共 '+n+' 场拍卖',n+(n>1?' ventes':' vente'));$('.empty').hidden=n!==0;
 const pager=$('.pager');pager.replaceChildren();
 if(pages>1)for(let j=1;j<=pages;j++){
   const b=node('button',j);if(j===page)b.setAttribute('aria-current','page');
   b.setAttribute('aria-label',t('Page '+j,'第 '+j+' 页','Page '+j));
   b.onclick=()=>{page=j;update();($('.tabs')||$('.filters')).scrollIntoView();$('.cards article:not([hidden]) a')?.focus({preventScroll:true})};
   pager.append(b)
 }
 if(view==='auctions'){
   const active=Boolean(q||only||$('#city').value||$('#category').value);
   $('.filtercount').hidden=!active;
   $('.schedule-top').dataset.active=active;
 }
}
if($('#query')){
 $('#query').value=params.get('q')||'';
 for(const sel of $$('.filters select')){
   const opt=$$('option',sel).find(item=>item.dataset.value===params.get(sel.id));
   if(opt)opt.selected=true;
 }
 if(params.get('saved')==='1')$('.savedonly')?.setAttribute('aria-pressed','true');
 page=Math.max(1,parseInt(params.get('p'),10)||1);
 const compact=matchMedia('(max-width:540px)');
 function fieldHint(){$('#query').placeholder=compact.matches?t('Search','搜索','Chercher'):t('Search auctions','搜索拍卖','Rechercher')}
 fieldHint();compact.addEventListener('change',fieldHint);
 const fields=$$('.filters input,.filters select');
 for(const item of fields)item.oninput=()=>{page=1;update()};
 const savedBtn=$('.savedonly');if(savedBtn)savedBtn.onclick=()=>{savedBtn.setAttribute('aria-pressed',String(savedBtn.getAttribute('aria-pressed')!=='true'));page=1;update()};
 for(const b of $$('[data-reset]'))b.onclick=()=>{for(const item of fields)item.value='';savedBtn?.setAttribute('aria-pressed','false');page=1;update()};
 update()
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
