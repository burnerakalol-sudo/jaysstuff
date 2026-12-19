(function () {
  const tracks = [
    { title: 'FL20_CRACKED', artist: 'Gomi', src: 'music/fl20-cracked.mp3' },
    { title: 'Damage損傷✧˚ · .', artist: 'Gomi', src: 'music/damage.mp3' }
  ];
  const player = document.createElement('aside');
  player.className = 'music-player';
  player.setAttribute('aria-label', 'Music player');
  player.innerHTML = '<button class="music-toggle" type="button" aria-expanded="true" aria-controls="music-panel">♫ Music player <span aria-hidden="true">▾</span></button>' +
    '<div id="music-panel" class="music-panel">' +
    '<label class="music-label" for="music-track">Track</label><select id="music-track"></select>' +
    '<div class="music-controls"><button type="button" data-action="prev" aria-label="Previous track">⏮</button>' +
    '<button type="button" data-action="play" aria-label="Play">▶</button>' +
    '<button type="button" data-action="next" aria-label="Next track">⏭</button></div>' +
    '<input id="music-seek" type="range" min="0" max="100" value="0" step="0.1" aria-label="Playback position">' +
    '<div class="music-time"><span id="music-elapsed">0:00</span><span id="music-duration">0:00</span></div>' +
    '<label class="music-volume" for="music-volume">Volume <input id="music-volume" type="range" min="0" max="1" step="0.01" value="0.65"></label>' +
    '<div class="music-status" role="status"></div></div>';
  document.body.appendChild(player);
  const audio = document.createElement('audio');
  audio.preload = 'metadata';
  player.appendChild(audio);
  const select = player.querySelector('#music-track');
  const seek = player.querySelector('#music-seek');
  const volume = player.querySelector('#music-volume');
  const play = player.querySelector('[data-action="play"]');
  const status = player.querySelector('.music-status');
  const toggle = player.querySelector('.music-toggle');
  const panel = player.querySelector('.music-panel');
  let current = 0;
  tracks.forEach(function (track, index) {
    const option = document.createElement('option');
    option.value = String(index);
    option.textContent = track.title + ' — ' + track.artist;
    select.appendChild(option);
  });
  function formatTime(seconds) {
    if (!Number.isFinite(seconds)) return '0:00';
    return Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0');
  }
  function updateTime() {
    const duration = Number.isFinite(audio.duration) ? audio.duration : 0;
    seek.max = String(duration || 100);
    seek.value = String(audio.currentTime || 0);
    player.querySelector('#music-elapsed').textContent = formatTime(audio.currentTime);
    player.querySelector('#music-duration').textContent = formatTime(duration);
  }
  function updatePlay() {
    play.textContent = audio.paused ? '▶' : '❚❚';
    play.setAttribute('aria-label', audio.paused ? 'Play' : 'Pause');
  }
  function start() {
    status.textContent = '';
    const promise = audio.play();
    if (promise) promise.catch(function (error) {
      if (error.name !== 'AbortError') status.textContent = 'Playback could not start. Try Play again.';
      updatePlay();
    });
  }
  function load(index, autoplay) {
    current = (index + tracks.length) % tracks.length;
    select.value = String(current);
    status.textContent = '';
    audio.src = tracks[current].src;
    updateTime();
    if (autoplay) start();
  }
  audio.volume = Number(volume.value);
  toggle.addEventListener('click', function () {
    panel.hidden = !panel.hidden;
    toggle.setAttribute('aria-expanded', String(!panel.hidden));
  });
  select.addEventListener('change', function () { load(Number(select.value), !audio.paused); });
  player.querySelector('[data-action="prev"]').addEventListener('click', function () { load(current - 1, !audio.paused); });
  player.querySelector('[data-action="next"]').addEventListener('click', function () { load(current + 1, !audio.paused); });
  play.addEventListener('click', function () { if (audio.paused) start(); else audio.pause(); });
  seek.addEventListener('input', function () {
    if (Number.isFinite(audio.duration)) audio.currentTime = Number(seek.value);
  });
  volume.addEventListener('input', function () { audio.volume = Number(volume.value); });
  audio.addEventListener('timeupdate', updateTime);
  audio.addEventListener('loadedmetadata', updateTime);
  audio.addEventListener('play', updatePlay);
  audio.addEventListener('pause', updatePlay);
  audio.addEventListener('ended', function () { load(current + 1, true); });
  audio.addEventListener('error', function () { status.textContent = 'Unable to load this track.'; updatePlay(); });
  function updatePlayerHover(event) {
    if (event.pointerType !== 'mouse' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = player.getBoundingClientRect();
    const x = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
    const y = Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height));
    player.style.setProperty('--music-tilt-x', ((0.5 - y) * 10).toFixed(2) + 'deg');
    player.style.setProperty('--music-tilt-y', ((x - 0.5) * 10).toFixed(2) + 'deg');
    player.style.setProperty('--music-glow-x', Math.round(x * 100) + '%');
    player.style.setProperty('--music-glow-y', Math.round(y * 100) + '%');
    player.classList.add('music-hovering');
  }
  function resetPlayerHover() {
    player.classList.remove('music-hovering');
    ['--music-tilt-x', '--music-tilt-y', '--music-glow-x', '--music-glow-y'].forEach(function (name) {
      player.style.removeProperty(name);
    });
  }
  player.addEventListener('pointermove', updatePlayerHover);
  player.addEventListener('pointerleave', resetPlayerHover);
  player.addEventListener('pointercancel', resetPlayerHover);
  load(0, false);
})();