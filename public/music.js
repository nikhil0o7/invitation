// The entrance dispatches this event synchronously from its opening tap.
export function initMusic(config) {
  if (!config?.enabled || !config.src) return;

  const audio = new Audio();
  audio.loop = true;
  audio.preload = 'none';
  audio.volume = Math.max(0, Math.min(1, config.volume ?? 0.3));
  audio.src = new URL(config.src, import.meta.url).href;

  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'music-toggle';
  button.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18V5l11-2v13M9 8l11-2"/><ellipse cx="6" cy="18" rx="3" ry="2.5"/><ellipse cx="17" cy="16" rx="3" ry="2.5"/><path class="music-off-mark" d="M3 3 21 21"/></svg><span>Play music</span>';
  document.body.append(button);
  const label = button.querySelector('span');
  let wantsMusic = false;
  let pending = false;
  let unavailable = false;

  function update() {
    if (unavailable) {
      button.disabled = true;
      button.setAttribute('aria-pressed', 'false');
      button.setAttribute('aria-label', 'Background music is unavailable');
      button.classList.remove('is-playing');
      label.textContent = 'Music unavailable';
      return;
    }
    const playing = !audio.paused;
    button.setAttribute('aria-pressed', String(playing));
    button.setAttribute('aria-label', playing ? 'Pause background music' : 'Play background music');
    button.classList.toggle('is-playing', playing);
    label.textContent = playing ? 'Pause music' : 'Play music';
  }

  function stopAutoStart() {
    document.removeEventListener('invitation:open', firstInteraction);
  }

  async function play() {
    if (pending) return;
    pending = true;
    wantsMusic = true;
    try {
      await audio.play();
      stopAutoStart();
    } catch {
      // A blocked attempt leaves a working manual play button.
      wantsMusic = false;
    } finally {
      pending = false;
      update();
    }
  }

  function firstInteraction() {
    void play();
  }

  button.addEventListener('click', () => {
    stopAutoStart();
    if (!audio.paused || pending) {
      wantsMusic = false;
      audio.pause();
    } else {
      void play();
    }
  });
  audio.addEventListener('play', update);
  audio.addEventListener('pause', update);
  audio.addEventListener('error', () => {
    stopAutoStart();
    wantsMusic = false;
    unavailable = true;
    audio.pause();
    update();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) audio.pause();
    else if (wantsMusic) void play();
  });
  document.addEventListener('invitation:open', firstInteraction);
  update();
}
