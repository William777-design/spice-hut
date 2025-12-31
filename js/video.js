// Custom interactive video player for Spice Hut
(function(){
  const video = document.getElementById('hero-video');
  if(!video) return;

  const player = video.closest('.video-player');
  const bigPlay = player.querySelector('.big-play');
  const playBtn = player.querySelector('.playpause');
  const progress = player.querySelector('.progress');
  const timeLabel = player.querySelector('.time');
  const muteBtn = player.querySelector('.mute');
  const fsBtn = player.querySelector('.fullscreen');
  const controls = player.querySelector('.controls');

  let hideTimer = null;

  function formatTime(sec){
    if(!Number.isFinite(sec)) return '0:00';
    const s = Math.floor(sec % 60);
    const m = Math.floor(sec / 60);
    return m + ':' + (s<10 ? '0' + s : s);
  }

  function sync(){
    if(video.duration){
      const pct = (video.currentTime / video.duration) * 100 || 0;
      progress.value = Math.max(0, Math.min(100, pct));
      timeLabel.textContent = formatTime(video.currentTime) + ' / ' + formatTime(video.duration);
    } else {
      timeLabel.textContent = formatTime(video.currentTime) + ' / 0:00';
    }
    updatePlayButton();
  }

  function updatePlayButton(){
    const isPaused = video.paused || video.ended;
    playBtn.textContent = isPaused ? '►' : '❚❚';
    playBtn.setAttribute('aria-label', isPaused ? 'Play' : 'Pause');
    if(isPaused){
      bigPlay.classList.remove('hidden');
    } else {
      bigPlay.classList.add('hidden');
    }
  }

  function togglePlay(){
    if(video.paused || video.ended) {
      const p = video.play();
      if(p && typeof p.then === 'function') p.catch(()=>{});
    } else {
      video.pause();
    }
    updatePlayButton();
    showControls();
  }

  function showControls(){
    controls.setAttribute('data-state','visible');
    controls.style.opacity = '';
    if(hideTimer) clearTimeout(hideTimer);
    hideTimer = setTimeout(()=>{
      controls.setAttribute('data-state','hidden');
    }, 3000);
  }

  function toggleMute(){
    video.muted = !video.muted;
    muteBtn.textContent = video.muted ? '🔈' : '🔊';
    muteBtn.setAttribute('aria-label', video.muted ? 'Unmute' : 'Mute');
  }

  function toggleFull(){
    try{
      if(!document.fullscreenElement){
        player.requestFullscreen();
      } else {
        document.exitFullscreen();
      }
    }catch(e){console.warn('fullscreen not available',e)}
  }

  // Pause any other videos when this one plays
  video.addEventListener('play', ()=>{
    document.querySelectorAll('video').forEach(v => { if(v !== video && !v.paused) v.pause(); });
    updatePlayButton();
  });

  video.addEventListener('pause', updatePlayButton);
  video.addEventListener('timeupdate', sync);
  video.addEventListener('loadedmetadata', sync);
  video.addEventListener('ended', ()=>{
    updatePlayButton();
    controls.setAttribute('data-state','visible');
  });

  // Video source selector (switch between available asset videos)
  (function(){
    const thumbs = document.querySelectorAll('.video-thumb');
    const captionEl = document.querySelector('.video-caption');
    if(!thumbs || !thumbs.length) return;

    thumbs.forEach(btn => {
      btn.addEventListener('click', () => {
        const src = btn.dataset.src;
        const title = btn.dataset.title || btn.getAttribute('aria-label') || '';
        const wasPlaying = !video.paused && !video.ended;

        // update active state
        thumbs.forEach(t => t.classList.toggle('active', t === btn));

        // switch source
        const s = video.querySelector('source');
        if(s){
          s.src = src;
        } else {
          const ns = document.createElement('source'); ns.src = src; ns.type = 'video/mp4'; video.appendChild(ns);
        }
        video.load();
        if(wasPlaying){
          const p = video.play(); if(p && typeof p.then === 'function') p.catch(()=>{});
        }

        // update caption
        if(captionEl) captionEl.textContent = title || captionEl.textContent;

        // sync UI
        updatePlayButton(); sync();
        showControls();
      });
    });
  })();

  progress.addEventListener('input', (e)=>{
    if(!video.duration) return;
    const pct = Number(e.target.value) / 100;
    video.currentTime = pct * video.duration;
    sync();
  });

  playBtn.addEventListener('click', togglePlay);
  bigPlay.addEventListener('click', ()=>{ togglePlay(); showControls(); });
  muteBtn.addEventListener('click', ()=>{ toggleMute(); showControls(); });
  fsBtn.addEventListener('click', ()=>{ toggleFull(); showControls(); });

  // Keyboard shortcuts: Space = play/pause, M = mute, Left/Right = seek
  document.addEventListener('keydown', (e)=>{
    const active = document.activeElement;
    // ignore when typing in input
    if(active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA' || active.isContentEditable)) return;
    if(e.code === 'Space'){
      e.preventDefault();
      togglePlay();
      showControls();
    } else if(e.key.toLowerCase() === 'm'){
      toggleMute();
      showControls();
    } else if(e.code === 'ArrowLeft'){
      video.currentTime = Math.max(0, video.currentTime - 5);
      sync();
      showControls();
    } else if(e.code === 'ArrowRight'){
      video.currentTime = Math.min(video.duration || Infinity, video.currentTime + 5);
      sync();
      showControls();
    }
  });

  // Show controls on mouse move / touch
  let moveTimer = null;
  player.addEventListener('mousemove', ()=>{ showControls(); if(moveTimer) clearTimeout(moveTimer); moveTimer = setTimeout(()=>{ /* hide later handled by showControls hideTimer */ }, 200); });
  player.addEventListener('touchstart', ()=>{ showControls(); });

  // Initialize UI
  updatePlayButton();
  sync();

})();