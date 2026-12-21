// A little 3D pixel tile renderer. Each non-empty cell is a coloured cuboid.
// Neighbor checks hide internal faces. Icon images are shared by the shell and apps.
const iconArt = (() => {
  const cache = {};
  const palette = {
    k: '#273044',
    d: '#565767',
    s: '#abadaf',
    a: '#dbd8c3',
    w: '#fffdea',
    b: '#1d58ba',
    l: '#52b7fc',
    r: '#f03324',
    o: '#ef8c15',
    y: '#ffda31',
    g: '#43bf5a',
    p: '#b976f5',
    n: '#905028',
    t: '#2ad7c4',
  };
  function tile(id) {
    if (cache[id]) return cache[id];
    const canvas = document.createElement('canvas'),
      c = canvas.getContext('2d');
    canvas.width = 208;
    canvas.height = 208;
    const cells = new Map();
    function box(x, y, w, h, key, z = 2) {
      for (let i = x; i < x + w; i++)
        for (let j = y; j < y + h; j++) cells.set(i + j * 32, { i, j, key, z });
    }
    function stamp(x, y, design, z) {
      design.split('/').forEach((line, j) =>
        [...line].forEach((char, i) => {
          if (char !== '.') box(x + i, y + j, 1, 1, char, z);
        }),
      );
    }
    if (id === 'about' || id === 'welcome' || id === 'start') {
      box(2, 2, 15, 12, 'd', 4);
      box(3, 2, 13, 12, 'a', 4);
      box(3, 2, 13, 1, 'w', 4);
      box(4, 3, 11, 9, 'k', 4);
      box(5, 4, 9, 7, 'b', 4);
      stamp(6, 4, '..kkk../.kkkkk./.nwwwn./.wkwkw./..www../.wwwww./wwwwwww', 4);
      box(5, 12, 4, 1, 's', 4);
      box(14, 12, 1, 1, 'g', 4);
      box(6, 14, 7, 1, 's', 3);
      box(2, 15, 15, 3, 'a', 5);
      box(3, 16, 6, 1, 'k', 5);
      box(14, 16, 2, 1, 'g', 5);
    } else if (id === 'projects') {
      box(1, 4, 17, 13, 'o', 4);
      box(2, 3, 7, 2, 'y', 4);
      box(2, 5, 15, 10, 'y', 4);
      box(2, 6, 15, 6, 'a', 4);
      box(3, 5, 13, 6, 'w', 4);
      box(4, 6, 7, 1, 's', 4);
      box(1, 8, 17, 9, 'o', 5);
      box(2, 8, 15, 8, 'y', 5);
      box(2, 8, 15, 1, 'w', 5);
      box(3, 10, 6, 2, 'w', 5);
    } else if (id === 'resume') {
      box(3, 1, 13, 17, 'd');
      box(4, 2, 11, 15, 'w');
      box(12, 1, 4, 4, 's');
      box(13, 1, 3, 2, 'a');
      box(5, 4, 4, 4, 'b');
      box(10, 5, 4, 1, 'd');
      box(10, 7, 3, 1, 'd');
      [9, 11, 13].forEach((j) => box(5, j, 9, 1, 's'));
      box(5, 15, 5, 1, 'b');
      stamp(11, 13, '.rr./ryyr/ryyr/.rr./.rr.', 3);
    } else if (id === 'contact') {
      box(1, 4, 17, 12, 'n');
      box(2, 5, 15, 10, 'w');
      for (let i = 0; i < 7; i++) {
        box(i + 2, i + 5, 1, 1, 's');
        box(16 - i, i + 5, 1, 1, 's');
      }
      stamp(6, 7, '.rr.rr./rrrrrrr/rrrrrrr/.rrrrr./..rrr../...r...', 3);
    } else if (id === 'hackathons') {
      box(1, 4, 17, 6, 'o');
      box(2, 5, 15, 4, 'y');
      box(3, 6, 13, 2, 'k');
      box(4, 2, 11, 7, 'o', 4);
      box(5, 3, 9, 7, 'y', 4);
      box(4, 2, 11, 1, 'w', 4);
      box(6, 5, 1, 4, 'w', 4);
      box(7, 10, 5, 2, 'o', 3);
      box(8, 11, 3, 5, 'y', 3);
      box(5, 15, 9, 3, 'n', 5);
      box(6, 15, 7, 2, 'k', 5);
      box(8, 16, 3, 1, 'y', 5);
    } else if (id === 'music') {
      for (let i = 0; i < 19; i++)
        for (let j = 0; j < 19; j++) {
          const r = Math.hypot(i - 9, j - 10);
          if (r > 1.35 && r < 7.9)
            box(
              i,
              j,
              1,
              1,
              r < 2.6
                ? 'd'
                : r > 7
                  ? 's'
                  : Math.abs(i - j) < 3
                    ? 'l'
                    : Math.abs(i + j - 21) < 3
                      ? 'p'
                      : 'w',
            );
        }
      stamp(
        1,
        1,
        '....kkkkkkk/....kkkkkkk/....kk...kk/....kk...kk/....kk...kk/..kkkk.kkkk/.kkkkkkkkkk/.kkkk..kkk.',
        4,
      );
    } else if (id === 'game') {
      box(1, 13, 17, 4, 'k', 5);
      box(1, 14, 17, 1, 'o', 5);
      box(2, 12, 15, 2, 'd', 4);
      box(14, 11, 2, 2, 'r', 4);
      box(7, 6, 3, 7, 'k', 3);
      box(7, 6, 1, 6, 's', 3);
      stamp(5, 1, '..rrrr./.rrrrrr/rwwrrrr/rwrrrrr/rrrrrrr/.rrrrrr/..rrrr.', 4);
    } else if (id === 'terminal') {
      box(1, 3, 17, 13, 'd', 3);
      box(2, 4, 15, 11, 'k', 3);
      box(2, 4, 15, 2, 'b', 3);
      box(15, 4, 2, 2, 'r', 3);
      stamp(4, 7, 'g..../.g.../..g../.g.../g..gggg', 3);
    } else if (id === 'power') {
      box(2, 2, 15, 15, 'r', 3);
      box(9, 4, 1, 5, 'w', 3);
      stamp(5, 6, '.w.....w./w.......w/w.......w/w.......w/w.......w/.w.....w./..wwwww..', 3);
    }
    const left = ['contact', 'game', 'music', 'hackathons'].includes(id);
    c.translate(104, 105);
    c.rotate(left ? -0.085 : 0.06);
    c.scale(left ? -1 : 1, 1);
    function shade(color, level) {
      const val = parseInt(color.slice(1), 16);
      return 'rgb(' + [16, 8, 0].map((n) => ((val >> n) & 255) * level).join(',') + ')';
    }
    function quad(x, y, dx, dy, ex, ey, fill) {
      c.fillStyle = fill;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + dx, y + dy);
      c.lineTo(x + dx + ex, y + dy + ey);
      c.lineTo(x + ex, y + ey);
      c.closePath();
      c.fill();
    }
    const sorted = [...cells.values()].sort((a, b) => a.z - b.z || a.j - b.j || b.i - a.i);
    for (const { i, j, key, z } of sorted) {
      const col = palette[key],
        x = (i - 9.5) * 9 - 4,
        y = (j - 9.5) * 9 + 2;
      quad(x, y, 9.4, 0, 3.2 * z, -2.8 * z, shade(col, 1.22));
      quad(x + 9, y, 0, 9.6, 3.2 * z, -2.8 * z, shade(col, 0.56));
    }
    for (const { i, j, key } of sorted) {
      const x = (i - 9.5) * 9 - 4,
        y = (j - 9.5) * 9 + 2;
      c.fillStyle = shade(palette[key], 0.945 + 0.015 * ((i * 13 + j * 47) % 6));
      c.fillRect(x, y, 9.6, 9.6);
      c.fillStyle = '#fff2';
      c.fillRect(x, y, 9, 0.8);
    }
    return (cache[id] = canvas.toDataURL());
  }
  return (id) => '<img draggable="false" alt="" class="pixel" src="' + tile(id) + '">';
})();
