// Small original synth loops. Audio is created only after an explicit gesture.
const sound = (() => {
  const soundIcon = '<svg viewBox="0 0 24 24"><path d="M3 9h4l5-4v14l-5-4H3z"/>';
  let ctx,
    out,
    bus,
    muted = false,
    timer,
    playing = false,
    nextBeat,
    count,
    track = 0;
  const tracks = [
    ['Window Seat', 82, [48, 55, 59, 64, 45, 52, 55, 60, 41, 48, 52, 57, 43, 50, 53, 59]],
    ['Late Compile', 94, [45, 52, 55, 60, 50, 57, 60, 65, 43, 50, 55, 59, 48, 55, 59, 62]],
    ['After the Rain', 72, [41, 48, 52, 57, 40, 47, 52, 55, 38, 45, 48, 53, 43, 50, 53, 57]],
  ];
  function init() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      out = ctx.createGain();
      out.connect(ctx.destination);
      out.gain.value = muted ? 0 : 0.6;
    }
    if (ctx.state === 'suspended') ctx.resume();
    return true;
  }
  function note(freq, at, len, vol = 0.1, type = 'sine', to = out) {
    const osc = ctx.createOscillator(),
      gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(vol, at + Math.min(0.035, len / 6));
    gain.gain.exponentialRampToValueAtTime(0.0001, at + len);
    osc.connect(gain).connect(to);
    osc.start(at);
    osc.stop(at + len + 0.05);
  }
  function fx(type) {
    if (muted || !init()) return;
    const notes = {
      boot: [330, 493.88, 659.25, 740, 987.77],
      click: [561],
      off: [660, 440, 330],
      success: [523, 659, 784],
      cat: [467, 559, 493],
      mug: [985, 1480],
    }[type] || [420];
    notes.forEach((f, i) => note(f, ctx.currentTime + i * 0.105, type === 'click' ? 0.1 : 0.74, 0.095));
  }
  function sequence() {
    if (!playing) return;
    const [, bpm, notes] = tracks[track],
      step = 30 / bpm;
    if (nextBeat < ctx.currentTime - 0.1) nextBeat = ctx.currentTime;
    while (nextBeat < ctx.currentTime + 0.25) {
      const beat = count % 8,
        chord = 4 * (Math.floor(count / 8) % 4);
      const hz = (m) => 440 * 2 ** ((m - 69) / 12);
      if (!beat) {
        for (let i = 0; i < 4; i++)
          note(hz(notes[chord + i]), nextBeat + i * 0.022, step * 10, 0.085, 'triangle', bus);
        note(hz(notes[chord] - 12), nextBeat, step * 7, 0.19, 'sine', bus);
      }
      if ([0, 4, 7].includes(beat)) note(70, nextBeat, step * 0.65, 0.123, 'sine', bus);
      if ([1, 3, 4, 6].includes(beat)) {
        const n = notes[chord + [0, 1, 3, 2, 1, 3, 2, 0][(beat + Math.floor(count / 8)) % 8]];
        note(hz(n + 12), nextBeat, step * 3, 0.078, 'sine', bus);
        note(hz(n + 12), nextBeat + step * 0.75, step * 2, 0.02, 'sine', bus);
      }
      nextBeat += step;
      count++;
    }
  }
  function sync() {
    for (const id of ['volume', 'sound']) {
      const el = document.getElementById(id);
      el.title = muted ? 'Enable sound' : 'Mute sound';
      el.setAttribute('aria-label', el.title);
      el.setAttribute('aria-pressed', String(muted));
      el.innerHTML =
        soundIcon +
        (muted
          ? '<path d="m16 9 6 6m0-6-6 6"/>'
          : '<path d="M16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>') +
        '</svg>';
    }
    document
      .querySelectorAll('[data-song]')
      .forEach((b) => b.classList.toggle('selected', +b.dataset.song === track));
    document
      .querySelectorAll('[data-audio=play]')
      .forEach((b) => (b.textContent = playing ? 'Ⅱ  Pause' : '▶  Play'));
    document.querySelectorAll('.song-title').forEach((b) => (b.textContent = tracks[track][0]));
    document.body.classList.toggle('music-on', playing && !muted);
  }
  function mute(v) {
    muted = v;
    if (init()) out.gain.setTargetAtTime(v ? 0 : 0.6, ctx.currentTime, 0.03);
    sync();
  }
  function play(index) {
    const start = index !== undefined || !playing;
    if (!init()) return;
    clearInterval(timer);
    if (bus) {
      const old = bus;
      old.gain.setTargetAtTime(0, ctx.currentTime, 0.025);
      setTimeout(() => old.disconnect(), 350);
    }
    if (index !== undefined) track = (index + tracks.length) % tracks.length;
    playing = start;
    if (start) {
      mute(false);
      bus = ctx.createGain();
      bus.connect(out);
      count = 0;
      nextBeat = ctx.currentTime + 0.01;
      sequence();
      timer = setInterval(sequence, 120);
    }
    sync();
  }
  for (const id of ['sound', 'volume']) document.getElementById(id).onclick = () => mute(!muted);
  sync();
  return {
    fx,
    play,
    sync,
    tracks,
    get current() {
      return track;
    },
    get playing() {
      return playing;
    },
  };
})();
