const room = $('#room'),
  display = $('#display'),
  tip = $('#tip'),
  objects = $('#objects'),
  outside = $('#outside');
let phase = 'idle',
  lastButton,
  timer,
  shown = false;
document.body.classList.add(phase);
function toast(message) {
  const el = $('#toast');
  el.textContent = message;
  el.classList.add('on');
  clearTimeout(timer);
  timer = setTimeout(() => el.classList.remove('on'), 2800);
}
function state(next) {
  document.body.classList.replace(phase, next);
  phase = next;
}
function enter(target, instant = false) {
  if (phase !== 'idle') return;
  lastButton = document.activeElement;
  tip.classList.remove('on');
  $('#toast').classList.remove('on');
  room.inert = true;
  state('starting');
  if (!instant) sound.fx('boot');
  stage.travel(1, instant, () => {
    outside.hidden = false;
    state('working');
    stage.layout();
    display.inert = false;
    xp.start(target);
  });
}
function leave() {
  if (phase !== 'working') return;
  if (location.hash) history.replaceState(null, '', location.pathname + location.search);
  display.inert = true;
  outside.hidden = true;
  state('leaving');
  xp.leave();
  stage.setWide(false);
  $('#expand').textContent = 'Fill screen';
  sound.fx('off');
  stage.travel(0, false, () => {
    state('idle');
    room.inert = false;
    if (lastButton && room.contains(lastButton)) lastButton.focus({ preventScroll: true });
  });
}
$('#power').onclick = () => enter();
$('#skip').onclick = () => enter(null, true);
$('#back').onclick = $('#shutdown').onclick = leave;
$('#expand').onclick = () => {
  stage.setWide(!stage.wide);
  $('#expand').textContent = stage.wide ? 'Monitor view' : 'Fill screen';
};
$('#hints').onclick = () => {
  shown = !shown;
  room.classList.toggle('show-hints', shown);
  $('#hints').setAttribute('aria-pressed', String(shown));
  $('#hints').title = shown ? 'Hide interactive objects' : 'Show interactive objects';
  $('#hints').setAttribute('aria-label', $('#hints').title);
  if (shown)
    toast(
      matchMedia('(pointer:coarse)').matches
        ? 'Tap a dot to explore. Swipe to look around.'
        : 'Explore the objects marked with a dot.',
    );
};
const secrets = new Set();
function secret(id, msg, fx = 'click') {
  secrets.add(id);
  sound.fx(fx);
  toast(msg);
  $('#secrets').textContent =
    secrets.size === 6 ? 'All 6 secrets found!' : 'Secrets found · ' + secrets.size + ' / 6';
}
function radio() {
  sound.play();
  toast(sound.playing ? '♫  ' + sound.tracks[sound.current][0] : 'Radio off');
}
let cat = 0;
const spots = [
  ['Power on the computer', 580, 294, 371, 315, () => enter()],
  ['Explore my projects', 950, 327, 175, 308, () => enter('projects')],
  ['Start typing', 537, 637, 462, 92, () => enter('terminal')],
  ['Open the desktop', 1042, 655, 83, 68, () => enter()],
  ['MIRR · ISRO Hackathon', 302, 24, 203, 275, () => enter('mirr')],
  ['BeyondNet · Offline payments', 548, 70, 217, 141, () => enter('beyondnet')],
  ['Match Studio · Live scores', 817, 22, 325, 245, () => enter('match')],
  ['My hackathons', 1153, 468, 82, 99, () => enter('hackathons')],
  ['About me', 527, 213, 168, 82, () => enter('about')],
  ['Get in touch', 710, 218, 65, 71, () => enter('contact')],
  ['My résumé', 123, 639, 364, 98, () => enter('resume')],
  ['Play a memory game', 487, 582, 77, 75, () => enter('game')],
  ['Music player', 1203, 648, 186, 82, () => enter('music')],
  [() => (sound.playing ? 'Pause the radio' : 'Play the radio'), 39, 220, 211, 137, radio],
  [
    'Switch the lamp',
    362,
    305,
    148,
    146,
    () => {
      stage.light();
      sound.fx('click');
    },
  ],
  [
    'A sleepy visitor',
    1232,
    535,
    260,
    113,
    () => secret('cat', ['Still compiling dreams…', 'Purr.', 'Five more minutes.'][cat++ % 3], 'cat'),
  ],
  [
    'Coffee break',
    1126,
    566,
    89,
    85,
    () => secret('coffee', 'One more cup, then I’ll fix that bug.', 'mug'),
  ],
  [
    'The reading list',
    342,
    512,
    206,
    71,
    () => secret('books', 'The shortest path to my desk starts with Dijkstra.'),
  ],
  ['Factorial', 1150, 120, 111, 120, () => secret('math', 'A little recursion. 5! = 120.')],
  [
    'Sunset in Kanpur',
    1420,
    30,
    160,
    312,
    () => secret('view', 'It’s ' + $('#time').textContent + ' in Kanpur right now.'),
  ],
  ['Desk plant', 1356, 379, 193, 154, () => secret('plant', 'Last watered on the last successful build.')],
];
for (const [label, x, y, width, height, action] of spots) {
  const button = document.createElement('button');
  const name = () => (typeof label === 'function' ? label() : label);
  button.className = 'hot';
  button.setAttribute('aria-label', name());
  button.innerHTML = '<i aria-hidden="true"></i>';
  Object.assign(button.style, {
    left: x + 'px',
    top: y + 'px',
    width: width + 'px',
    height: height + 'px',
  });
  objects.append(button);
  function tooltip(cx, cy) {
    tip.textContent = name();
    tip.style.left = Math.max(6, Math.min(innerWidth - tip.offsetWidth - 8, cx + 14)) + 'px';
    tip.style.top = Math.max(6, Math.min(innerHeight - tip.offsetHeight - 8, cy + 16)) + 'px';
    tip.classList.add('on');
  }
  button.onpointermove = (e) => {
    if (e.pointerType === 'mouse') tooltip(e.clientX, e.clientY);
  };
  button.onpointerleave = button.onblur = () => tip.classList.remove('on');
  button.onfocus = () => {
    if (button.matches(':focus-visible') && phase === 'idle') {
      const box = button.getBoundingClientRect();
      if (box.right > innerWidth || box.left < 0) stage.panTo(x + width / 2);
      const r = button.getBoundingClientRect();
      tooltip(r.left + r.width / 2, r.top + r.height / 2);
    }
  };
  button.onclick = () => {
    tip.classList.remove('on');
    action();
    button.setAttribute('aria-label', name());
  };
}
for (let j = 0; j < 40; j++) {
  const fleck = document.createElement('i'),
    size = 0.8 + Math.random() * 2.3;
  fleck.style.cssText = `left:${Math.random() * 105}%;top:${Math.random() * 75}%;width:${size}px;height:${size}px;animation-duration:${9 + Math.random() * 13}s;animation-delay:-${Math.random() * 22}s`;
  $('#dust').append(fleck);
}
addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (phase === 'working' && !xp.escape()) leave();
    else if (phase === 'idle' && shown) $('#hints').click();
  }
  if (phase === 'idle' && e.target === document.body && e.key === 'Enter') enter();
});
function followLink() {
  const dest = location.hash.slice(1);
  if (!xp.valid(dest)) return;
  if (phase === 'idle') enter(dest, true);
  else if (phase === 'working') xp.open(dest);
}
addEventListener('hashchange', followLink);
followLink();

if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  let lastActivity = Date.now();
  const wake = () => {
    lastActivity = Date.now();
    document.body.classList.remove('saver');
  };
  for (const event of ['pointermove', 'pointerdown', 'keydown', 'visibilitychange'])
    document.addEventListener(event, wake, { passive: true });
  setInterval(() => {
    if (phase === 'idle' && !document.hidden && Date.now() - lastActivity > 45000)
      document.body.classList.add('saver');
  }, 3000);
}
