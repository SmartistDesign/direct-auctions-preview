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
  let pendingSeek = null;
  let pausedChapter = null;
  const settle = .48, entry = .115;
  // The wipe covers the exact chapter boundary. Hold a readable frame for
  // paused links. Start before the first spoken word when playback resumes.
  function position(t) {
    pausedChapter = video.paused && buttons.some(b => +b.dataset.time === t) ? t : null;
    if(pausedChapter !== null) video.dataset.chapterEntry = String(t);
    else delete video.dataset.chapterEntry;
    jump(t+(pausedChapter===null ? 0 : settle));
  }
  function resumeEntry() {
    if(pausedChapter===null) return;
    const cue=pausedChapter;
    pausedChapter=null;
    delete video.dataset.chapterEntry;
    if(Math.abs(video.currentTime-cue-settle)<.125 || pendingSeek===cue+settle) jump(cue+entry);
  }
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
    const line = lines.find(([s,words,end]) => s <= t && t < end)?.[1] || '';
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
  function jump(t) {
    pendingSeek = Math.min(80, Math.max(t, 0));
    if(video.readyState < 1){ video.preload = 'auto'; return; }
    video.currentTime = pendingSeek;
    pendingSeek = null;
    track();
  }
  video.addEventListener('loadedmetadata',()=>{if(pendingSeek!=null)jump(pendingSeek);});
  function begin(t) {
    reveal();
    if (t != null) {pausedChapter=null;delete video.dataset.chapterEntry;jump(t);}
    video.play().catch(state);
    track();
    const bounds = screen.getBoundingClientRect();
    if (bounds.top < document.querySelector('header').getBoundingClientRect().bottom || bounds.bottom > window.innerHeight) {
      screen.scrollIntoView({block:'start',behavior:reduced.matches?'instant':'smooth'});
    }
  }
  function state() {
    run.classList.toggle('active',!video.paused);
    run.setAttribute('aria-label',video.paused ? run.dataset.play : run.dataset.pause);
    audio.classList.toggle('active',video.muted);
    audio.setAttribute('aria-label',video.muted ? audio.dataset.listen : audio.dataset.mute);
  }
  function toggle(){if(video.paused){resumeEntry();video.play().catch(state)}else video.pause()}
  function native(){
    video.controls = document.fullscreenElement===video || !!video.webkitDisplayingFullscreen;
  }
  function fail() {
    start.hidden = controls.hidden = captions.hidden = true;
    screen.classList.remove('ready');
    video.controls = true;
  }
  video.addEventListener('error',fail);
  video.addEventListener('play',()=>{resumeEntry();reveal()});
  ['play','pause','ended','volumechange'].forEach(name => video.addEventListener(name,state));
  ['timeupdate','loadedmetadata','seeked','ended'].forEach(name => video.addEventListener(name,track));
  start.addEventListener('click',() => {begin();run.focus({preventScroll:true});});
  for (const btn of buttons) btn.addEventListener('click',() => {
    const box = screen.getBoundingClientRect();
    if (box.top < document.querySelector('header').getBoundingClientRect().bottom || box.bottom > innerHeight) {
      ui.followChapter?.(btn);
    }
    begin(+btn.dataset.time + entry);
  });
  run.addEventListener('click',toggle);
  video.addEventListener('click',() => {if (!video.controls) toggle();});
  audio.addEventListener('click',() => {video.muted = !video.muted;});
  seek.addEventListener('input',() => {position(+seek.value);});
  if (!video.requestFullscreen && !video.webkitEnterFullscreen) full.hidden = true;
  full.addEventListener('click',async () => {
    video.controls = true;
    try {
      if(video.requestFullscreen && document.fullscreenEnabled) await video.requestFullscreen();
      else if(video.webkitEnterFullscreen) video.webkitEnterFullscreen();
      else native();
    } catch {native();}
  });
  document.addEventListener('fullscreenchange',native);
  video.addEventListener('webkitendfullscreen',()=>{video.controls=false;});
  screen.addEventListener('keydown',e => {
    if(e.target===seek||e.altKey||e.metaKey||e.ctrlKey||video.controls) return;
    if(e.key==='ArrowRight' || e.key==='ArrowLeft'){
      e.preventDefault();
      if(!start.hidden)begin(0);
      position(video.currentTime+(e.key==='ArrowRight'?5:-5));
    }
  });
  ui.restoreVideo=t=>{if(t>0&&t<80&&!video.error){reveal();video.preload='auto';position(t);track()}};
  const at = Number(location.hash.split('#t=')[1]);
  if(video.error) return fail();
  video.controls = false;
  if (at > 0 && at < 80) {
    reveal();
    video.preload='auto';
    position(at);
    track();
  } else start.hidden = false;
})();
