(() => {
  const lesson = document.querySelector('.lesson');
  const $ = name => lesson.querySelector(name);
  const video = $('video');
  const screen = $('.lesson-screen');
  const start = $('.lesson-start');
  const controls = $('.lesson-tools');
  const run = $('.lesson-run');
  const audio = $('.lesson-sound');
  const full = $('.lesson-full');
  const captions = $('.lesson-text');
  const lines = JSON.parse(captions.dataset.lines);
  const seek = $('.lesson-seek');
  const counter = $('.lesson-count');
  const buttons = Array.from(lesson.querySelectorAll('[data-time]'));
  const french = document.documentElement.lang.startsWith('fr');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let selected;
  function track() {
    const t = video.currentTime;
    const current = buttons.filter(btn => +btn.dataset.time <= t + .015).pop();
    if (current !== selected) {
      selected?.removeAttribute('aria-current');
      current?.setAttribute('aria-current', 'true');
      selected = current;
    }
    const line = lines.filter(([s]) => s <= t).pop()?.[1] || '';
    if (captions.textContent !== line) captions.textContent = line;
    const pos = Math.floor(t/60) + ':' + String(Math.floor(t%60)).padStart(2,'0');
    counter.textContent = pos + ' / 1:20';
    seek.value = t;
    seek.setAttribute('aria-valuetext',counter.textContent);

  }
  function reveal() {
    start.hidden = true;
    screen.classList.add('ready');
    controls.hidden = false;
    captions.hidden = false;
  }
  function begin(t) {
    reveal();
    if (t != null) video.currentTime = t;
    video.play().catch(state);
    track();
    const bounds = screen.getBoundingClientRect();
    if (bounds.top < document.querySelector('header').offsetHeight || bounds.bottom > window.innerHeight) {
      screen.scrollIntoView({block:'start',behavior:reduced.matches?'instant':'smooth'});
    }
  }
  function state() {
    run.classList.toggle('active',!video.paused);
    run.setAttribute('aria-label',video.paused ? run.dataset.play : run.dataset.pause);
    audio.classList.toggle('active',video.muted);
    audio.setAttribute('aria-label',video.muted ? audio.dataset.listen : audio.dataset.mute);
  }
  function toggle(){if(video.paused) video.play().catch(state); else video.pause();}
  function native(){
    video.controls = document.fullscreenElement===video || !!video.webkitDisplayingFullscreen;
    full.setAttribute('aria-label',document.fullscreenElement===screen?'Quitter le plein écran':full.dataset.title);
  }
  full.dataset.title = full.getAttribute('aria-label');
  function fail() {
    start.hidden = controls.hidden = captions.hidden = true;
    screen.classList.remove('ready');
    video.controls = true;
  }
  video.addEventListener('error',fail);
  video.addEventListener('play',reveal);
  ['play','pause','ended','volumechange'].forEach(name => video.addEventListener(name,state));
  ['timeupdate','loadedmetadata','seeked','ended'].forEach(name => video.addEventListener(name,track));
  start.addEventListener('click',() => {begin();run.focus({preventScroll:true});});
  for (const btn of buttons) btn.addEventListener('click',() => begin(+btn.dataset.time));
  run.addEventListener('click',toggle);
  video.addEventListener('click',() => {if (!video.controls) toggle();});
  audio.addEventListener('click',() => {video.muted = !video.muted;});
  seek.addEventListener('input',() => {video.currentTime = +seek.value;track();});
  if (!video.requestFullscreen && !video.webkitEnterFullscreen) full.hidden = true;
  if (french && !document.fullscreenEnabled) {
    full.hidden = false;
    const leave = () => {
      screen.classList.remove('expanded');
      document.documentElement.classList.remove('lesson-open');
      full.setAttribute('aria-label',full.dataset.title);
    };
    document.addEventListener('keydown',event=>{if(event.key==='Escape')leave();});
    full.addEventListener('click',()=>{
      if(screen.classList.contains('expanded')) return leave();
      document.documentElement.classList.add('lesson-open');
      screen.classList.add('expanded');
      full.setAttribute('aria-label','Quitter le plein écran');
    });
  }
  full.addEventListener('click',async () => {
    if (french) {
      if (!document.fullscreenEnabled) return;
      if (document.fullscreenElement) await document.exitFullscreen();
      else await screen.requestFullscreen();
      return;
    }
    video.controls = true;
    try {
      if(video.requestFullscreen && document.fullscreenEnabled) await video.requestFullscreen();
      else video.webkitEnterFullscreen();
    } catch {native();}
  });
  document.addEventListener('fullscreenchange',native);
  video.addEventListener('webkitendfullscreen',()=>{video.controls=false;});
  screen.addEventListener('keydown',e => {
    if(e.target===seek||e.altKey||e.metaKey||e.ctrlKey||video.controls) return;
    if(e.key==='ArrowRight' || e.key==='ArrowLeft'){
      e.preventDefault();
      if(!start.hidden)begin(0);
      video.currentTime=Math.max(0,Math.min(80,video.currentTime+(e.key==='ArrowRight'?5:-5)));
    }
  });
  const at = Number(location.hash.split('#t=')[1]);
  if(video.error) return fail();
  video.controls = false;
  if (at > 0 && at < 80) {
    reveal();
    video.preload='auto';
    video.currentTime = at;
    track();
  } else start.hidden = false;
})();
