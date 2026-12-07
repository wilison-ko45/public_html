(() => {
  const VIEWS = ['home', 'ebook', 'motion', 'ai-log'];

  const panels = {
    home: document.getElementById('view-home'),
    ebook: document.getElementById('view-ebook'),
    motion: document.getElementById('view-motion'),
    'ai-log': document.getElementById('view-ai-log'),
  };

  const navButtons = Array.from(document.querySelectorAll('.nav-btn[data-nav]'));
  const navTriggers = Array.from(document.querySelectorAll('[data-nav]'));
  const ebookFrame = document.getElementById('ebookFrame');
  const motionFrame = document.getElementById('motionFrame');

  const bgmAudio = document.getElementById('bgmAudio');
  const musicToggle = document.getElementById('musicToggle');
  const volumeMute = document.getElementById('volumeMute');
  const volumeSlider = document.getElementById('volumeSlider');

  let currentView = 'home';
  let lastNonZeroVolume = 0.65;

  // Motion Effect synchronization state: 'idle' | 'playing' | 'paused' | 'ended'
  let motionState = 'idle';
  let resumeMainMusicAfterMotion = false;

  function getTargetOrigin() {
    return window.location.origin && window.location.origin !== 'null'
      ? window.location.origin
      : '*';
  }

  function postToMotionFrame(message) {
    if (!motionFrame || !motionFrame.contentWindow) return;
    motionFrame.contentWindow.postMessage(message, getTargetOrigin());
  }

  function syncAudioUI() {
    const isPlaying = !bgmAudio.paused && !bgmAudio.ended;
    musicToggle.classList.toggle('is-playing', isPlaying);
    musicToggle.setAttribute('aria-pressed', String(isPlaying));
    musicToggle.setAttribute('aria-label', isPlaying ? '배경음악 일시정지' : '배경음악 재생');

    const effectiveVol = bgmAudio.muted ? 0 : bgmAudio.volume;
    const isMuted = bgmAudio.muted || effectiveVol === 0;
    volumeMute.classList.toggle('is-muted', isMuted);
    volumeMute.setAttribute('aria-pressed', String(isMuted));
    volumeMute.setAttribute('aria-label', isMuted ? '음소거 해제' : '음소거');

    const sliderValue = bgmAudio.muted ? 0 : Math.round(bgmAudio.volume * 100);
    if (Number(volumeSlider.value) !== sliderValue) {
      volumeSlider.value = String(sliderValue);
    }
  }

  function handleLeaveMotionView() {
    postToMotionFrame({ type: 'motion:reset' });

    if (motionState === 'playing' && resumeMainMusicAfterMotion) {
      bgmAudio.play().catch(() => {});
    }
    // If motionState === 'paused', preserve user's paused state and do NOT auto-resume main music.
    resumeMainMusicAfterMotion = false;
    motionState = 'idle';
  }

  function setView(nextView, { updateHash = true } = {}) {
    if (!VIEWS.includes(nextView)) nextView = 'home';

    if (currentView === 'motion' && nextView !== 'motion') {
      handleLeaveMotionView();
    }

    currentView = nextView;

    VIEWS.forEach((view) => {
      const panel = panels[view];
      const active = view === nextView;

      if (view === 'ebook') {
        panel.classList.toggle('view-ebook-hidden', !active);
        panel.classList.toggle('is-active', active);
        panel.setAttribute('aria-hidden', String(!active));
      } else {
        panel.hidden = !active;
        panel.classList.toggle('is-active', active);
      }
    });

    navButtons.forEach((btn) => {
      const active = btn.dataset.nav === nextView;
      btn.classList.toggle('is-active', active);
      if (active) {
        btn.setAttribute('aria-current', 'page');
      } else {
        btn.removeAttribute('aria-current');
      }
    });

    if (nextView === 'ebook' && ebookFrame && ebookFrame.contentWindow) {
      requestAnimationFrame(() => {
        try {
          ebookFrame.contentWindow.dispatchEvent(new Event('resize'));
        } catch (_) {
          // Cross-origin fallback on file://; off-screen sizing already preserves layout.
        }
      });
    }

    if (updateHash) {
      const nextHash = `#${nextView}`;
      if (window.location.hash !== nextHash) {
        history.pushState(null, '', nextHash);
      }
    }

    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  navTriggers.forEach((el) => {
    el.addEventListener('click', () => {
      const target = el.dataset.nav;
      if (target) setView(target);
    });
  });

  window.addEventListener('hashchange', () => {
    const hashView = window.location.hash.replace(/^#/, '');
    if (VIEWS.includes(hashView) && hashView !== currentView) {
      setView(hashView, { updateHash: false });
    }
  });

  // Global Music Player Controls (never autoplays on initial load)
  bgmAudio.volume = lastNonZeroVolume;
  bgmAudio.loop = true;
  syncAudioUI();

  musicToggle.addEventListener('click', () => {
    if (bgmAudio.paused) {
      bgmAudio.play().catch(() => {});
    } else {
      bgmAudio.pause();
    }
  });

  volumeSlider.addEventListener('input', (event) => {
    const val = Number(event.target.value) / 100;
    bgmAudio.volume = val;
    if (val > 0) {
      lastNonZeroVolume = val;
      bgmAudio.muted = false;
    } else {
      bgmAudio.muted = true;
    }
    syncAudioUI();
  });

  volumeMute.addEventListener('click', () => {
    if (bgmAudio.muted || bgmAudio.volume === 0) {
      bgmAudio.muted = false;
      if (bgmAudio.volume === 0) {
        bgmAudio.volume = lastNonZeroVolume > 0 ? lastNonZeroVolume : 0.65;
      }
    } else {
      if (bgmAudio.volume > 0) {
        lastNonZeroVolume = bgmAudio.volume;
      }
      bgmAudio.muted = true;
    }
    syncAudioUI();
  });

  bgmAudio.addEventListener('play', syncAudioUI);
  bgmAudio.addEventListener('pause', syncAudioUI);
  bgmAudio.addEventListener('volumechange', syncAudioUI);

  // Motion Effect iframe postMessage Bridge
  window.addEventListener('message', (event) => {
    if (!motionFrame || event.source !== motionFrame.contentWindow) return;
    if (event.origin !== window.location.origin) return;
    if (!event.data || typeof event.data.type !== 'string') return;

    const { type } = event.data;

    if (type === 'motion:start') {
      const mainMusicPlayingNow = !bgmAudio.paused && !bgmAudio.ended;
      if (motionState === 'idle' || motionState === 'ended') {
        resumeMainMusicAfterMotion = mainMusicPlayingNow;
      } else if (motionState === 'paused' && mainMusicPlayingNow) {
        resumeMainMusicAfterMotion = true;
      }

      motionState = 'playing';
      if (mainMusicPlayingNow) {
        bgmAudio.pause();
      }
    } else if (type === 'motion:pause') {
      motionState = 'paused';
      if (!bgmAudio.paused) {
        bgmAudio.pause();
      }
    } else if (type === 'motion:end' || type === 'motion:stop') {
      motionState = 'ended';
      if (resumeMainMusicAfterMotion) {
        bgmAudio.play().catch(() => {});
      }
      resumeMainMusicAfterMotion = false;
    }
  });

  // Initial route from URL hash
  const initialHash = window.location.hash.replace(/^#/, '');
  if (VIEWS.includes(initialHash)) {
    setView(initialHash, { updateHash: false });
  } else {
    setView('home', { updateHash: false });
  }
})();
