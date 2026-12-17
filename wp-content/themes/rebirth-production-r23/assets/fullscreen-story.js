(() => {
  const story = document.querySelector('[data-scroll-story]');
  if (!story) return;

  const stage = story.querySelector('[data-story-stage]');
  const video = story.querySelector('[data-story-video]');
  const closed = story.querySelector('[data-frame="closed"]');
  const open = story.querySelector('[data-frame="open"]');
  const progressBar = story.querySelector('[data-story-progress]');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let framePending = false;

  const clamp = value => Math.max(0, Math.min(1, value));

  function update() {
    framePending = false;
    const enhanced = !reduceMotion.matches;
    document.documentElement.classList.toggle('story-enhanced', enhanced);
    if (reduceMotion.matches) stage.removeAttribute('data-video-ready');

    const span = Math.max(1, story.offsetHeight - stage.offsetHeight);
    const progress = reduceMotion.matches
      ? 0
      : clamp(-story.getBoundingClientRect().top / span);
    const reveal = clamp((progress - 0.15) / 0.5);

    if (closed) closed.style.opacity = String(1 - reveal);
    if (open) open.style.opacity = String(reveal);
    stage.dataset.phase = progress > 0.65 ? 'open' : 'closed';
    if (progressBar) progressBar.style.width = (progress * 100) + '%';

    if (!video || reduceMotion.matches) return;
    if (video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
      stage.dataset.videoReady = 'true';
      const duration = Number.isFinite(video.duration) ? video.duration : 0;
      if (duration > 0) {
        const target = progress * Math.max(0, duration - 0.06);
        if (Math.abs(target - video.currentTime) > 0.08) {
          try { video.currentTime = target; } catch (_) { /* Keep the still-image fallback. */ }
        }
      }
    }
  }

  function requestUpdate() {
    if (framePending) return;
    framePending = true;
    window.requestAnimationFrame(update);
  }

  if (video) {
    video.pause();
    video.addEventListener('loadedmetadata', requestUpdate);
    video.addEventListener('loadeddata', requestUpdate);
    video.addEventListener('seeked', requestUpdate);
    video.addEventListener('error', () => {
      stage.removeAttribute('data-video-ready');
    });
    if ('playsInline' in video) video.playsInline = true;
  }

  window.addEventListener('scroll', requestUpdate, { passive: true });
  window.addEventListener('resize', requestUpdate, { passive: true });
  if (typeof reduceMotion.addEventListener === 'function') {
    reduceMotion.addEventListener('change', requestUpdate);
  } else if (typeof reduceMotion.addListener === 'function') {
    reduceMotion.addListener(requestUpdate);
  }
  requestUpdate();
})();
