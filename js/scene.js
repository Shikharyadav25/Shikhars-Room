// Perspective stage. Coordinates are measured on the 1586 × 992 survey image.
// Lift the projected corners back into camera space, then track the live screen
// with the same lens and camera transform as the WebGL geometry.
const stage = (() => {
  const poster = document.querySelector('#poster'),
    canvas = document.querySelector('#world');
  const screen = document.querySelector('#display'),
    objects = document.querySelector('#objects');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const W = 1586,
    H = 992,
    sx = 765.5,
    sy = 442,
    sw = 291,
    sh = 214;
  const clamp = (x, min, max) => Math.min(max, Math.max(min, x));
  const mix = (a, b, t) => a + (b - a) * t;
  const points = [];
  function surface(depth, ...poly) {
    const verts = poly.map(([x, y, z = depth]) => [(x - sx) * z, (y - sy) * z, z, x, y]);
    for (let i = 2; i < verts.length; i++) points.push(...verts[0], ...verts[i - 1], ...verts[i]);
  }
  function rect(z, x, y, w, h) {
    surface(z, [x, y], [x + w, y], [x + w, y + h], [x, y + h]);
  }
  rect(1.55, 0, 0, W, H);
  rect(1.32, 0, 0, 1250, 627);
  rect(1.22, 1250, 0, 140, H);
  rect(1.19, 0, 0, 279, 626);
  rect(1.129, 41, 251, 209, 103);
  // Desk plane, drawers and objects sitting at different depths.
  surface(1.2, [0, 622], [W, 622], [W, 754, 0.815], [0, 754, 0.815]);
  rect(0.815, 0, 754, W, 26);
  rect(0.84, 0, 780, 342, H - 780);
  rect(0.84, 1290, 780, W - 1290, H - 780);
  rect(0.886, 346, 790, 940, 210);
  surface(1.04, [257, 636], [259, 609], [322, 594], [376, 608], [385, 638]);
  surface(1.06, [248, 424], [385, 325], [401, 350], [259, 442]);
  surface(1.06, [249, 423], [270, 417], [338, 616], [314, 616]);
  surface(
    1.04,
    [376, 323],
    [409, 295],
    [433, 307],
    [464, 349],
    [507, 402],
    [483, 427],
    [386, 449],
    [380, 395],
  );
  surface(1.07, [347, 519], [545, 515], [558, 608], [347, 615]);
  surface(1.1, [954, 335], [1001, 328, 1.018], [1001, 632, 1.018], [952, 605]);
  rect(1.018, 999, 329, 125, 305);
  rect(1.08, 1150, 468, 83, 103);
  surface(1.04, [1233, 611], [1278, 550], [1370, 536], [1474, 561], [1499, 611], [1462, 650], [1250, 649]);
  surface(0.991, [1127, 569], [1180, 567], [1217, 579], [1217, 611], [1196, 627], [1186, 652], [1137, 652]);
  rect(1.065, 650, 594, 223, 41);
  surface(
    1,
    [582, 304],
    [600, 296],
    [923, 294],
    [950, 300],
    [950, 584],
    [945, 592],
    [765, 600],
    [584, 591],
  );
  surface(0.974, [491, 594], [537, 587], [561, 593], [558, 646], [536, 654], [490, 648]);
  surface(
    0.975,
    [567, 638],
    [965, 638],
    [995, 711, 0.855],
    [993, 721, 0.855],
    [542, 721, 0.855],
    [543, 710, 0.855],
  );
  surface(0.967, [181, 644], [463, 638], [490, 737, 0.835], [120, 737, 0.835]);
  surface(
    0.91,
    [1053, 681],
    [1083, 661],
    [1116, 669],
    [1126, 699, 0.864],
    [1114, 717, 0.864],
    [1061, 712, 0.864],
  );
  surface(
    0.92,
    [1206, 648],
    [1272, 631],
    [1386, 646],
    [1388, 704, 0.85],
    [1279, 729, 0.85],
    [1200, 701, 0.85],
  );

  // Stitch the photographed surfaces into a continuous indexed mesh. Shared
  // edges stop an object from appearing again on the wall behind it as the
  // camera moves. Depth is interpolated reciprocally in the capture plane.
  function stitch() {
    const cols = 316,
      rows = 198,
      stride = cols + 1;
    const dx = W / cols,
      dy = H / rows;
    const depth = new Float32Array(stride * (rows + 1)).fill(1.55);
    for (let n = 0; n < points.length; n += 15) {
      const [, , za, ax, ay, , , zb, bx, by, , , zc, cx, cy] = points.slice(n, n + 15);
      const area = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy);
      if (Math.abs(area) < 0.01) continue;
      const minX = Math.ceil(Math.min(ax, bx, cx) / dx),
        maxX = Math.floor(Math.max(ax, bx, cx) / dx);
      const minY = Math.ceil(Math.min(ay, by, cy) / dy),
        maxY = Math.min(rows, Math.floor(Math.max(ay, by, cy) / dy));
      for (let row = minY; row <= maxY; row++)
        for (let col = minX; col <= maxX; col++) {
          const x = col * dx - cx,
            y = row * dy - cy;
          const a = ((by - cy) * x + (cx - bx) * y) / area,
            b = ((cy - ay) * x + (ax - cx) * y) / area,
            c = 1 - a - b;
          if (Math.min(a, b, c) < -0.0001) continue;
          const i = row * stride + col;
          depth[i] = Math.min(depth[i], 1 / (a / za + b / zb + c / zc));
        }
    }
    const mesh = new Float32Array(depth.length * 5),
      indices = new Uint16Array(cols * rows * 6);
    let k = 0;
    for (let j = 0; j <= rows; j++)
      for (let i = 0; i <= cols; i++) {
        const n = j * stride + i,
          x = dx * i,
          y = dy * j,
          z = depth[n];
        mesh.set([(x - sx) * z, (y - sy) * z, z, x, y], 5 * n);
        if (j < rows && i < cols) {
          indices.set([n, n + 1, n + stride, n + 1, n + stride + 1, n + stride], k);
          k += 6;
        }
      }
    return { mesh, indices };
  }
  const vert = `#version 300 es
    in vec3 pos;
    in vec2 uv;
    uniform vec2 size, anchor, eye;
    uniform float advance, lens;
    out vec3 stz;
    void main(){
      float z=pos.z-advance;
      vec2 p=(anchor/size*2.-1.)*z + (pos.xy-eye)*lens*2./size;
      gl_Position=vec4(p.x,-p.y,z-.5,z);
      stz=vec3(uv*pos.z,pos.z);
    }`;
  const frag = `#version 300 es
    precision highp float;
    in vec3 stz;
    vec2 px;
    uniform sampler2D tex;
    uniform float lamp;
    out vec4 color;
    float pool(vec2 center,vec2 span){
      vec2 d=(px-center)/span;
      return exp(-dot(d,d));
    }
    void main(){
      px=stz.xy/stz.z;
      vec3 c=texture(tex,px/vec2(1586.,992.)).rgb;
      float light=pool(vec2(417,564),vec2(245,143))*.78
                 +pool(vec2(277,697),vec2(366,78))*.65
                 +pool(vec2(682,674),vec2(262,81))*.38;
      vec2 bulb=mat2(.941,.339,-.339,.941)*(px-vec2(444,425));
      light+=1.4*(1.-smoothstep(.72,1.1,length(bulb/vec2(69,23))));
      c*=vec3(1.)-clamp(light,.0,.93)*vec3(.93,.92,.78)*(1.-lamp);
      c+=vec3(.06,.115,.17)*pool(vec2(765,442),vec2(185,134));
      color=vec4(c,1.);
    }`;
  let gl,
    loc = {},
    ready = false,
    indexCount = 0;
  function init() {
    if (location.protocol === 'file:') return;
    gl = canvas.getContext('webgl2', {
      alpha: false,
      antialias: true,
      depth: true,
      powerPreference: 'low-power',
    });
    if (!gl) return;
    const prog = gl.createProgram();
    for (const [type, src] of [
      [gl.VERTEX_SHADER, vert],
      [gl.FRAGMENT_SHADER, frag],
    ]) {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      gl.attachShader(prog, s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s));
    }
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(prog));
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    const { mesh, indices } = stitch();
    gl.bufferData(gl.ARRAY_BUFFER, mesh, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);
    indexCount = indices.length;
    for (const [key, len, offset] of [
      ['pos', 3, 0],
      ['uv', 2, 12],
    ]) {
      const a = gl.getAttribLocation(prog, key);
      gl.enableVertexAttribArray(a);
      gl.vertexAttribPointer(a, len, gl.FLOAT, false, 20, offset);
    }
    for (const key of ['size', 'anchor', 'eye', 'advance', 'lens', 'lamp'])
      loc[key] = gl.getUniformLocation(prog, key);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, poster);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    ready = true;
    render();
    canvas.style.opacity = 1;
    poster.style.visibility = 'hidden';
  }
  let w,
    h,
    fit,
    pan = 0,
    limit = 0,
    compact = false,
    wide = false,
    zoom = 0,
    lamp = 1,
    lightsOn = true;
  let x = 0,
    y = 0,
    aimX = 0,
    aimY = 0,
    moving = false,
    queued = false;
  function layout() {
    w = innerWidth;
    h = innerHeight;
    const pixelRatio = Math.min(1.75, devicePixelRatio, 2460 / w);
    if (canvas.width !== Math.round(w * pixelRatio)) canvas.width = Math.round(w * pixelRatio);
    if (canvas.height !== Math.round(h * pixelRatio)) canvas.height = Math.round(h * pixelRatio);
    fit = Math.max(w / W, h / H) * 1.025;
    limit = Math.max(0, (fit * W - w) / 2 - ((w / h < 1.1 ? 30 : 6) * fit + 3));
    pan = clamp(pan, -limit, limit);
    room.classList.toggle('can-pan', limit > 90);
    compact = w < 740 || h < 535;
    document.body.classList.toggle('compact', compact);
    document.querySelector('#expand').hidden = compact;
    document.documentElement.style.setProperty('--bar', 'calc(36px + env(safe-area-inset-top))');
    render();
  }
  function render() {
    const pad =
      (compact || wide) && zoom === 1
        ? document.querySelector('#outside').getBoundingClientRect().height
        : 0;
    const mag = Math.min((h * 0.86) / sh, (w * 0.915) / sw);
    const normalX = w / 2 + (w / h < 1.1 ? 0 : (sx - W / 2) * fit) + pan;
    const crop = Math.max(0, H * fit - h);
    const normalY = h / 2 + (sy - H / 2) * fit + Math.min(45 * fit, Math.max(0, crop / 2 - 13 * fit));
    const ax = mix(normalX, w / 2, zoom),
      ay = mix(normalY, h / 2, zoom);
    const ex = x * (1 - zoom),
      ey = y * (1 - zoom);
    const k = fit * Math.pow(mag / fit, zoom);
    const advance = zoom * (0.39 - 0.29 * zoom);
    const cx = ax - ex * k,
      cy = ay - ey * k;
    if (ready) {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform2f(loc.size, w, h);
      gl.uniform2f(loc.anchor, ax, ay);
      gl.uniform2f(loc.eye, ex, ey);
      gl.uniform1f(loc.lens, k * (1 - advance));
      gl.uniform1f(loc.advance, advance);
      gl.uniform1f(loc.lamp, lamp);
      gl.drawElements(gl.TRIANGLES, indexCount, gl.UNSIGNED_SHORT, 0);
    } else {
      poster.style.width = W + 'px';
      poster.style.height = H + 'px';
      poster.style.filter = 'brightness(' + (0.65 + lamp * 0.35) + ')';
      poster.style.transform =
        'translate(' + (cx - k * sx) + 'px,' + (cy - k * sy) + 'px) scale(' + k + ')';
    }
    objects.style.transform = 'translate(' + (cx - sx * k) + 'px,' + (cy - sy * k) + 'px) scale(' + k + ')';
    const fill = (wide || compact) && zoom === 1;
    const logical = fill ? w : Math.max(760, Math.round(mag * sw));
    screen.style.width = logical + 'px';
    screen.style.height = (fill ? h - pad : Math.round((logical * sh) / sw)) + 'px';
    screen.style.transform = fill
      ? 'translateY(' + pad + 'px)'
      : 'translate(' +
        (cx - sw * k * 0.5) +
        'px,' +
        (cy - sh * k * 0.5) +
        'px) scale(' +
        (k * sw) / logical +
        ')';
  }
  function tick() {
    queued = false;
    x = mix(x, aimX, 0.105);
    y = mix(y, aimY, 0.105);
    lamp = mix(lamp, Number(lightsOn), 0.22);
    if (!moving) render();
    if (Math.abs(aimX - x) + Math.abs(aimY - y) + Math.abs(lamp - Number(lightsOn)) > 0.015) request();
  }
  function request() {
    if (!queued) {
      queued = true;
      requestAnimationFrame(tick);
    }
  }
  function travel(to, instant, done) {
    const start = performance.now(),
      from = zoom;
    const duration = instant || reduce ? 0 : to ? 1360 : 940;
    moving = true;
    function step(now) {
      let u = duration ? clamp((now - start) / duration, 0, 1) : 1;
      zoom = mix(from, to, u * u * u * (10 + u * (-15 + u * 6)));
      render();
      if (u < 1) requestAnimationFrame(step);
      else {
        moving = false;
        done();
      }
    }
    step(start);
  }
  addEventListener('resize', layout);
  addEventListener('pointermove', (e) => {
    if (moving || zoom || reduce || drag || e.pointerType !== 'mouse') return;
    aimX = (e.clientX / w - 0.5) * 14;
    aimY = (e.clientY / h - 0.5) * 12;
    request();
  });
  let drag = null;
  const room = document.querySelector('#room');
  room.addEventListener('pointerdown', (e) => {
    if (!limit || e.target.closest('.control, #power')) return;
    drag = { start: e.clientX, at: pan };
  });
  room.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.start;
    if (Math.abs(dx) > 8 && !room.hasPointerCapture(e.pointerId)) room.setPointerCapture(e.pointerId);
    pan = clamp(drag.at + dx, -limit, limit);
    request();
  });
  for (const name of ['pointerup', 'pointercancel']) room.addEventListener(name, () => (drag = null));
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    ready = false;
    poster.style.visibility = '';
    canvas.style.opacity = 0;
    render();
  });
  canvas.addEventListener('webglcontextrestored', init);
  layout();
  poster
    .decode()
    .then(init)
    .catch(() => {
      ready = false;
      render();
    });
  return {
    travel,
    layout,
    setWide(v) {
      wide = v;
      document.body.classList.toggle('wide', v);
      render();
    },
    get wide() {
      return wide;
    },
    light() {
      lightsOn = !lightsOn;
      request();
      return lightsOn;
    },
    panTo(midpoint) {
      pan = clamp((sx - midpoint) * fit, -limit, limit);
      render();
    },
  };
})();
