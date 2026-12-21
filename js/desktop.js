const $ = (s) => document.querySelector(s);
const xp = (() => {
  const panel = $('#windows'),
    menu = $('#start-menu'),
    start = $('#start'),
    tasks = $('#tasks');
  const titles = {
    about: 'About Me',
    resume: 'My Résumé',
    projects: 'My Projects',
    hackathons: 'Hackathons',
    terminal: 'Terminal',
    contact: 'Contact Me',
    music: 'Music',
    game: 'Games',
    welcome: 'Welcome to Shikhar XP',
  };
  const apps = Object.keys(titles).slice(0, -1);
  let top = 0,
    gameSeed = 0;
  const opened = new Map();
  const active = () => [...opened.values()].filter((v) => !v.win.hidden).sort((a, b) => b.z - a.z)[0];
  const link = (url, label, primary = false) =>
    `<a class="xp-btn ${primary ? 'primary' : ''}" href="${url}" target="_blank" rel="noopener">${label} ↗</a>`;
  const launch = (key, text = titles[key], primary = false) =>
    `<button class="xp-btn ${primary ? 'primary' : ''}" data-open="${key}">${text}</button>`;
  const pdf = `<a href="${profile.resume}" class="xp-btn primary" download>Download PDF ↓</a>`;
  const contactLinks = `${link(profile.github, 'GitHub')}${link(profile.linkedin, 'LinkedIn')}`;
  const profiles = Object.entries(profile.profiles)
    .map(([name, url]) => link(url, name))
    .join('');
  const pages = {
    welcome: () => `<div class="pad">
      <div class="welcome">${iconArt('about')}<div><h2>Hi, I’m Shikhar Yadav.</h2>
        <p>I study computer science in Kanpur. I build full-stack apps, train ML models and compete in hackathons.</p>
      </div></div>
      <div class="welcome-actions"><label><input type="checkbox" id="show-welcome" checked> Show at startup</label>
      <div class="buttons">${launch('resume', 'My résumé')}${launch('projects', 'View projects', true)}</div></div></div>`,
    about: () => `<div class="pad white info">
      <div class="bio"><img class="portrait" src="assets/shikhar-yadav.webp" alt="Shikhar Yadav">
      <div><h2>Shikhar Yadav</h2>
      <p>I’m a Computer Science Engineering student at Pranveer Singh Institute of Technology in Kanpur.</p>
      <p>I like the parts of software that connect people. That might mean getting a live score to a thousand fans or sending a payment request when a phone has no signal.</p>
      <p>Outside of coding, I enjoy football and learning about places around the world.</p></div></div>
      <h3>At PSIT</h3><p>I’m a technical member of Google Developer Groups on campus. I also helped organize Hacktober and maintained projects for open-source contributors.</p>
      <h3>Competitive programming</h3><div class="buttons">${profiles}</div>
      <div class="buttons">${launch('resume', 'Skills & résumé')}${launch('contact', 'Contact me')}${launch('projects', 'Projects', true)}</div>
      </div>`,
    resume:
      () => `<div class="toolbar"><h3>Shikhar Yadav</h3><div>${link(profile.resume, 'View PDF')} ${pdf}</div></div>
      <div class="pad white info"><h2>Computer Science Engineering</h2>
      <p>Pranveer Singh Institute of Technology, Kanpur · 2024 – present</p>
      <h3>Selected projects</h3><ul>
        <li><b>MIRR</b> &nbsp; Processed over 23 million weather observations for a climate forecasting platform.</li>
        <li><b>Agent Commerce Middleman</b> &nbsp; Built a checkout with six policy checks for AI agents.</li>
        <li><b>Match Studio</b> &nbsp; Designed a live sports server for 1,000+ concurrent connections.</li></ul>
      <h3>Community & competitions</h3>
      <p>GDG technical member and Hacktober organizer at PSIT. Odoo Hackathon finalist. I’ve solved over 200 LeetCode problems and reached a 1,000+ Codeforces rating.</p>
      <table><tbody>${profile.skills.map(([area, list]) => `<tr><th>${area}</th><td>${list}</td></tr>`).join('')}</tbody></table>
      <div class="buttons">${launch('projects')}${launch('hackathons')}${launch('contact')}</div></div>`,
    projects: () => folder(false),
    hackathons: () => folder(true),
    contact: () => `<div class="contact">${iconArt('contact')}<div>
      <h2>Say hello</h2><p>I’m open to internships and collaborations. Tell me what you’re working on.</p>
      <p><a href="mailto:${profile.email}">${profile.email}</a></p>
      <div class="buttons"><button class="xp-btn primary" data-copy>Copy email</button>${contactLinks}</div>
      </div></div>`,
    music:
      () => `<div class="player">${iconArt('music')}<div><h2 class="song-title"></h2><p>Desk radio · Instrumental loops</p>
      <div class="buttons"><button class="xp-btn" aria-label="Previous track" data-audio="-1">◀◀</button>
      <button class="xp-btn primary" data-audio="play">Play</button>
      <button class="xp-btn" aria-label="Next track" data-audio="1">▶▶</button></div></div></div>
      <div class="playlist">${sound.tracks.map(([name, bpm], i) => `<button data-song="${i}"><span>0${i + 1} &nbsp; ${name}</span><span>${bpm} BPM</span></button>`).join('')}</div>`,
    game: () =>
      `<div class="toolbar"><h3>Memory</h3><span data-moves aria-live="polite">Find six pairs</span><button class="xp-btn" data-new>New game</button></div><div class="board"></div>`,
    terminal: () => `<div class="console"><pre aria-live="polite">Shikhar XP [Version 1.0]
Type help to see the available commands.</pre><form autocomplete="off"><label for="cmd">C:&#92;Shikhar&gt;&nbsp;</label><input id="cmd" maxlength="80" spellcheck="false" autocapitalize="none" aria-label="Command"></form></div>`,
  };
  const art = {
    mirr: 'mirr',
    beyondnet: 'beyond',
    match: 'match',
    civic: 'civic',
    cureme: 'cure',
    orion: 'orion',
    braille: 'braille',
  };
  function cover(p) {
    return art[p.id]
      ? `<img src="assets/work/${art[p.id]}.webp" alt="">`
      : `<span class="cover ${p.id}" aria-hidden="true">${{ acm: '{ ₹ }', stock: '▂▄▃▅▇', shell: '>_' }[p.id]}</span>`;
  }
  function folder(hack) {
    const items = work.filter((p) => !hack || p.event);
    const subtitle = hack ? 'Hackathon builds' : 'Projects';
    return `<div class="toolbar"><h3>${subtitle}</h3>${hack ? launch('projects', 'All projects') : launch('hackathons', 'Hackathons')}</div>
      <div class="project-grid">${items.map((p) => `<button data-project="${p.id}">${cover(p)}<span><strong>${p.name}</strong>${hack ? p.event : p.title}</span></button>`).join('')}</div>
      <div class="status">${hack ? 'Odoo Hackathon finalist · Selected from over 20,000 applications' : items.length + ' projects · Select a project to open it'}</div>`;
  }
  function detail(p, parent) {
    return `<div class="toolbar"><button data-open="${parent}"><span class="prev">←</span> ${titles[parent]}</button>
      <span>${p.event || 'Shikhar Yadav'}</span></div>
      <div class="detail">${cover(p)}<h2>${p.name}</h2><h3>${p.title}</h3>
      <p>${p.intro}</p><p>${p.detail}</p><p class="tech">${p.stack}</p>
      <div class="buttons">${p.demo ? link(p.demo, p.action || 'Live demo', true) : ''}${p.repo ? link(profile.github + '/' + p.repo, 'View code', !p.demo) : ''}</div></div>`;
  }
  const controls = [
    ['min', 'Minimize', 'M2 12h11'],
    ['max', 'Maximize', 'M2 2h11v11H2zM2 4h11'],
    ['close', 'Close', 'M2 2l11 11M2 13 13 2'],
  ]
    .map(
      ([id, title, d]) =>
        `<button class="${id}" aria-label="${title}" title="${title}"><svg viewBox="0 0 15 15"><path d="${d}"/></svg></button>`,
    )
    .join('');
  function focus(win) {
    if (win) {
      win.win.hidden = false;
      win.win.style.zIndex = win.z = ++top;
    }
    const current = active();
    for (const item of opened.values()) {
      item.win.classList.toggle('active', current === item);
      item.task.classList.toggle('active', current === item);
    }
  }
  function close(item, minimize = false) {
    if (!item) return;
    if (minimize) item.win.hidden = true;
    else {
      item.win.remove();
      item.task.remove();
      opened.delete(item.id);
      if (item.id === 'game') gameSeed++;
    }
    focus();
    if (!active()) $('#icons [data-open="' + item.id + '"]')?.focus({ preventScroll: true });
  }
  function place(element, recenter = false) {
    const pw = panel.clientWidth,
      ph = panel.clientHeight;
    let left = element.offsetLeft,
      up = element.offsetTop;
    if (recenter) {
      left = (pw - element.offsetWidth) / 2;
      up = (ph - element.offsetHeight) / 2;
    }
    element.style.left = Math.max(0, Math.min(left, pw - element.offsetWidth)) + 'px';
    element.style.top = Math.max(0, Math.min(up, ph - element.offsetHeight)) + 'px';
  }
  function wire(item) {
    const { id, win, task } = item,
      bar = win.querySelector('.title');
    task.onclick = () => {
      if (active() === item) close(item, true);
      else {
        focus(item);
        place(win);
        win.focus({ preventScroll: true });
      }
    };
    win.onpointerdown = () => focus(item);
    win.addEventListener('focusin', () => {
      if (item !== active()) focus(item);
    });
    bar.querySelector('.close').onclick = () => close(item);
    bar.querySelector('.min').onclick = () => close(item, true);
    const max = bar.querySelector('.max');
    max.onclick = () => {
      const full = win.classList.toggle('full');
      max.title = full ? 'Restore' : 'Maximize';
      max.setAttribute('aria-label', max.title);
      if (!full) place(win, true);
    };
    bar.ondblclick = (e) => {
      if (!e.target.closest('button')) max.click();
    };
    bar.onpointerdown = (e) => {
      if (e.target.closest('button') || win.classList.contains('full')) return;
      const x = e.clientX,
        y = e.clientY,
        l = win.offsetLeft,
        t = win.offsetTop;
      const scale = panel.clientWidth / panel.getBoundingClientRect().width;
      bar.setPointerCapture(e.pointerId);
      bar.onpointermove = (e) => {
        win.classList.add('dragged');
        win.style.left = l + (e.clientX - x) * scale + 'px';
        win.style.top = t + (e.clientY - y) * scale + 'px';
        place(win);
      };
      bar.onlostpointercapture = () => (bar.onpointermove = null);
    };
  }
  function open(id, target) {
    showMenu(false);
    if (!pages[id]) return;
    let item = opened.get(id);
    if (!item) {
      const win = document.createElement('section'),
        task = document.createElement('button');
      win.className = 'win';
      win.dataset.id = id;
      win.setAttribute('role', 'dialog');
      win.setAttribute('aria-label', titles[id]);
      win.tabIndex = -1;
      win.innerHTML = `<div class="title">${iconArt(id)}<span>${titles[id]}</span>${controls}</div><div class="inside"></div>`;
      task.innerHTML = iconArt(id) + '<span>' + titles[id] + '</span>';
      task.title = titles[id];
      task.setAttribute('aria-label', titles[id]);
      task.dataset.task = id;
      panel.append(win);
      tasks.append(task);
      item = { win, task, id, body: win.querySelector('.inside') };
      opened.set(id, item);
      wire(item);
    } else if (!['projects', 'hackathons'].includes(id)) {
      focus(item);
      item.win.focus({ preventScroll: true });
      return;
    }
    focus(item);
    const project = work.find((p) => p.id === target);
    item.body.innerHTML = project ? detail(project, id) : pages[id]();
    item.body.scrollTop = 0;
    if (id === 'music') sound.sync();
    if (id === 'game') newGame(item.win);
    item.win.focus({ preventScroll: true });
    if (id === 'terminal') terminal(item.win);
    if (id === 'welcome') {
      try {
        $('#show-welcome').checked = localStorage.getItem('sy-welcome') !== 'off';
      } catch {}
      $('#show-welcome').onchange = (e) => {
        try {
          localStorage.setItem('sy-welcome', e.target.checked ? 'on' : 'off');
        } catch {}
      };
    }
    place(item.win, true);
  }
  function newGame(win) {
    const board = win.querySelector('.board'),
      status = win.querySelector('[data-moves]');
    let choices = [],
      moves = 0,
      done = 0;
    const seed = ++gameSeed,
      deck = [...apps.slice(0, 6), ...apps.slice(0, 6)];
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    board.innerHTML = '';
    status.textContent = 'Find six pairs';
    deck.forEach((id, i) => {
      const button = document.createElement('button');
      board.append(button);
      const reset = () => {
        button.textContent = '?';
        button.setAttribute('aria-label', 'Flip tile ' + (i + 1));
      };
      reset();
      button.onclick = () => {
        if (choices.length === 2 || button.textContent !== '?') return;
        button.innerHTML = iconArt(id);
        button.setAttribute('aria-label', titles[id]);
        choices.push({ id, button, reset });
        if (choices.length !== 2) return;
        status.textContent = ++moves + ' moves';
        if (choices[0].id === id) {
          sound.fx('success');
          done++;
          choices.forEach((v) => v.button.classList.add('paired'));
          choices = [];
          if (done === 6) status.textContent = 'Solved in ' + moves + ' moves!';
        } else
          setTimeout(() => {
            if (seed === gameSeed) {
              choices.forEach((v) => v.reset());
              choices = [];
            }
          }, 750);
      };
    });
    win.querySelector('[data-new]').onclick = () => newGame(win);
  }
  function terminal(win) {
    const form = win.querySelector('form'),
      out = win.querySelector('pre'),
      input = win.querySelector('input');
    const commands = {
      help: 'whoami, skills, ls, projects, hackathons, resume, about, contact, music, game, clear, exit',
      whoami: 'Shikhar Yadav / Computer Science Engineering / Kanpur, IN',
      skills: profile.skills.map(([group, list]) => group + '  ' + list).join('\n'),
      ls: work.map((p) => p.name).join('  ·  '),
      pwd: 'C:\\Shikhar',
    };
    input.focus({ preventScroll: true });
    form.onsubmit = (e) => {
      e.preventDefault();
      const raw = input.value.trim(),
        cmd = raw.toLowerCase();
      input.value = '';
      out.textContent += '\nC:\\Shikhar> ' + raw + '\n';
      if (cmd === 'clear') out.textContent = '';
      else if (cmd === 'exit') close(opened.get('terminal'));
      else if (apps.includes(cmd) && cmd !== 'terminal') open(cmd);
      else out.textContent += Object.hasOwn(commands, cmd) ? commands[cmd] : 'Unknown command. Try help.';
      win.querySelector('.inside').scrollTop = win.querySelector('.inside').scrollHeight;
    };
    win.querySelector('.console').onclick = () => input.focus();
  }
  function showMenu(value) {
    menu.hidden = !value;
    start.setAttribute('aria-expanded', String(value));
  }
  start.onclick = () => showMenu(menu.hidden);
  document.addEventListener('pointerdown', (e) => {
    if (!e.target.closest('#start,#start-menu')) showMenu(false);
  });
  $('#icons').innerHTML = apps
    .map(
      (id, i) =>
        `<button class="shortcut" data-open="${id}" style="grid-area:${1 + Math.floor(i / 2)} / ${i % 2 ? 3 : 1}">${iconArt(id)}<span>${titles[id]}</span></button>`,
    )
    .join('');
  $('#start-icon').innerHTML = iconArt('start');
  menu.innerHTML = `<header><img alt="" src="assets/shikhar-yadav.webp">Shikhar Yadav</header>
    <div class="menu-list">${apps.map((id) => `<button data-open="${id}">${iconArt(id)}${titles[id]}</button>`).join('')}</div>
    <footer><button data-open="welcome">Welcome</button><button id="shutdown">${iconArt('power')} Back to room</button></footer>`;
  $('#display').addEventListener('click', async (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const d = b.dataset;
    if (d.open) {
      if (b.closest('[data-id=welcome]')) close(opened.get('welcome'));
      open(d.open);
    }
    if (d.project) open(b.closest('.win').dataset.id, d.project);
    if (d.audio) sound.play(d.audio === 'play' ? undefined : sound.current + Number(d.audio));
    if (d.song !== undefined) sound.play(+d.song);
    if (d.copy !== undefined) {
      try {
        await navigator.clipboard.writeText(profile.email);
        b.textContent = 'Copied!';
        setTimeout(() => (b.textContent = 'Copy email'), 1600);
      } catch {
        const r = document.createRange();
        r.selectNodeContents(b.closest('.contact').querySelector('a'));
        getSelection().removeAllRanges();
        getSelection().addRange(r);
        b.textContent = 'Email selected';
      }
    }
  });
  const clock = new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    timeZone: 'Asia/Kolkata',
  });
  function time() {
    $('#time').textContent = clock.format(new Date());
  }
  time();
  setInterval(time, 15000);
  $('#time').onclick = () => toast('Kanpur, India · ' + $('#time').textContent + ' IST');
  function sky(i) {
    const names = ['day', 'sunset', 'night'];
    $('#display').dataset.sky = names[i];
    $('#theme').textContent = ['☀', '◒', '☾'][i];
    $('#theme').title = 'Switch to ' + names[(i + 1) % 3];
    $('#theme').onclick = () => sky((i + 1) % 3);
  }
  sky(0);
  new ResizeObserver(() => {
    for (const item of opened.values()) if (!item.win.hidden) place(item.win, true);
  }).observe(panel);
  return {
    open,
    start(target) {
      let welcome = true;
      try {
        welcome = localStorage.getItem('sy-welcome') !== 'off';
      } catch {}
      if (work.some((p) => p.id === target)) open('projects', target);
      else if (apps.includes(target)) open(target);
      else if (!opened.size && welcome) open('welcome');
      else start.focus({ preventScroll: true });
    },
    leave() {
      showMenu(false);
      for (const entry of [...opened.values()]) close(entry);
    },
    escape() {
      if (!menu.hidden) {
        showMenu(false);
        start.focus();
        return true;
      }
      if (active()) {
        close(active());
        return true;
      }
      return false;
    },
    valid: (t) => apps.includes(t) || work.some((p) => p.id === t),
  };
})();
