/* ============================================================
   git push origin natal — árbol de código + avioneta con mensaje
   ============================================================ */
(() => {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (arr) => arr[(Math.random() * arr.length) | 0];
  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const root = document.documentElement;
  const MONO = "'JetBrains Mono', ui-monospace, Menlo, Consolas, monospace";

  /* ----------------------------------------------------------
     CONFIGURACIÓN
  ---------------------------------------------------------- */
  const MESSAGE = '¡Que tengamos una Navidad muy bonita y amorosa!';
  const COMMAND = 'git push origin natal';

  const ROWS = 34;            // líneas de código del árbol
  const TRUNK = 4;            // líneas del tronco
  const BODY = ROWS - TRUNK;  // líneas de la copa
  const TIERS = 4;            // pisos del árbol
  const MAXCH = 60;           // ancho máximo en caracteres
  const LH = 1.2;             // alto de línea

  const WAIT_OFFSCREEN = 2000; // ms que espera fuera de pantalla antes de volver

  let fs = 14;   // tamaño base árbol
  let pfs = 14;  // tamaño base avioneta
  let boost = 0; // destello al "enviar" el git push

  /* ----------------------------------------------------------
     FRAGMENTOS DE CÓDIGO PARA EL ÁRBOL
  ---------------------------------------------------------- */
  const SNIPPETS = [
    '<html>', '</html>', '<body>', '</body>', '<div class="navidad">', '</div>',
    '<luces>', '</luces>', '<regalo/>', '<estrella/>', '<tool>', '</tool>',
    'stoke()', 'commit()', 'commits[]', 'push()', 'merge()', 'branch()',
    'config.origin()', 'git.push("origin","natal");', 'git commit -m "amor";',
    'git add .', 'const navidad = true;', 'let paz = Infinity;', 'var alegria = 1;',
    'amor++;', 'paz = "total";', 'if (navidad) {', '} else {', 'return felicidad;',
    'return abrazo();', 'for (i = 0; i < 25; i++) {', 'while (amor) { dar(); }',
    'function brillar() {', 'abrazos.forEach(dar);', 'try { sonreir(); }',
    'catch (tristeza) { }', 'color = "orange";', 'rel="stylesheet"', 'const luces = [];',
    'luces.push(i);', 'regalos.map(abrir);', '// feliz navidad', '/* con amor */',
    '=== 0', '() => {}', '{ ... }', '[ ]', ';', '}', '});',
    'import amor from "familia";', 'export default navidad;', 'await esperanza();',
    'console.log("♥");', 'origin_natal', 'navidad.init();', 'nieve.fall();',
    'campana.ring();', 'ps:push()', 'onClick()'
  ];

  // Un 62 % del código usa el color base de la línea; el resto son acentos
  function wrap(s) {
    const r = Math.random();
    if (r < 0.62) return esc(s);
    if (r < 0.85) return `<span class="d">${esc(s)}</span>`;
    if (r < 0.93) return `<span class="a">${esc(s)}</span>`;
    return `<span class="c">${esc(s)}</span>`;
  }

  // Construye una línea de código con EXACTAMENTE `len` caracteres
  function rowHTML(len) {
    let out = '';
    let n = 0;
    while (n < len) {
      const remaining = len - n;
      const fit = SNIPPETS.filter((s) => s.length <= remaining);
      const s = fit.length ? pick(fit) : ' '.repeat(remaining);
      out += wrap(s);
      n += s.length;
      if (n < len) { out += ' '; n += 1; }
    }
    return out;
  }

  /* ----------------------------------------------------------
     ÁRBOL: 4 pisos bien marcados + tronco
  ---------------------------------------------------------- */
  root.style.setProperty('--maxch', MAXCH);
  root.style.setProperty('--rows', ROWS);
  root.style.setProperty('--lh', LH);

  const tl = BODY / TIERS;
  const tierStart = (t) => Math.floor(t * tl);

  const lens = [];
  const skirt = new Set(); // última línea de cada piso (el "vuelo" de las ramas)
  for (let i = 0; i < ROWS; i++) {
    let w;
    if (i >= BODY) {
      w = [14, 12, 12, 16][i - BODY];
    } else {
      let t = 0;
      while (t < TIERS - 1 && i >= tierStart(t + 1)) t++;
      const a = tierStart(t), b = tierStart(t + 1) - 1;
      const k = b > a ? (i - a) / (b - a) : 1;
      const end = 0.40 + 0.20 * t;      // ancho al final del piso
      const start = end - 0.40;         // ancho al inicio del piso (más angosto → escalón marcado)
      w = Math.max(4, Math.round((start + (end - start) * k) * MAXCH));
      if (i === b) skirt.add(i);
    }
    lens.push(w % 2 ? w + 1 : w);
  }

  const treeEl = $('tree');
  const rows = lens.map((len, i) => {
    const el = document.createElement('div');
    el.className = 'row' + (skirt.has(i) ? ' skirt' : '');
    el.style.width = len + 'ch';
    // degradado vertical: verde-lima arriba → verde esmeralda abajo
    const hue = 82 + (i / ROWS) * 66;
    const light = 74 - (i / ROWS) * 16;
    el.style.color = `hsl(${hue.toFixed(0)} 100% ${light.toFixed(0)}%)`;
    el.innerHTML = rowHTML(len);
    treeEl.appendChild(el);
    return { el, len, skirt: skirt.has(i) };
  });

  // Adornos { } </> ( ) [ ] repartidos de forma ordenada por piso
  const SYMS = ['{ }', '</>', '( )', '[ ]'];
  const ORN_COLORS = ['o-y', 'o-c', 'o-g'];
  const ornsEl = $('orns');
  let oi = 0;
  function addOrn(r, cx) {
    const el = document.createElement('span');
    el.className = 'orn ' + ORN_COLORS[oi % ORN_COLORS.length];
    el.textContent = SYMS[(oi * 3 + (oi >> 2)) % SYMS.length];
    el.style.left = (cx / MAXCH) * 100 + '%';
    el.style.top = ((r + 0.5) / ROWS) * 100 + '%';
    el.style.setProperty('--d', rand(2, 4.2).toFixed(2) + 's');
    el.style.setProperty('--dl', (-rand(0, 4)).toFixed(2) + 's');
    ornsEl.appendChild(el);
    oi++;
  }
  for (let t = 0; t < TIERS; t++) {
    const rEnd = tierStart(t + 1) - 1;
    [[rEnd - 1, 2 + t], [rEnd - 4, 1 + t]].forEach(([r, n]) => {
      if (r < 2) return;
      for (let j = 0; j < n; j++) {
        addOrn(r, MAXCH / 2 + ((j + 0.5) / n - 0.5) * lens[r] * 0.78);
      }
    });
  }

  // Las líneas se reescriben solas, como si el árbol se estuviera programando
  let lastMutate = 0;
  function mutateRows(t) {
    if (t - lastMutate < 0.1) return;
    lastMutate = t;
    const n = 1 + ((Math.random() * 3) | 0);
    for (let i = 0; i < n; i++) {
      const r = rows[(Math.random() * rows.length) | 0];
      r.el.innerHTML = rowHTML(r.len);
    }
  }

  /* ----------------------------------------------------------
     ESTRELLA
  ---------------------------------------------------------- */
  const starEl = $('star');
  const starCode = $('starCode');

  function binaryStar() {
    let s = '';
    for (let l = 0; l < 15; l++) {
      for (let c = 0; c < 25; c++) s += Math.random() < 0.5 ? '0' : '1';
      s += '\n';
    }
    starCode.textContent = s;
  }
  binaryStar();
  setInterval(binaryStar, 160);

  function spark() {
    const a = rand(0, Math.PI * 2);
    const d = rand(4, 10) * fs;
    const el = document.createElement('i');
    el.className = 'spark';
    el.textContent = pick(['0', '1', '*', '+', '·', '<', '/']);
    el.style.setProperty('--dx', Math.cos(a) * d + 'px');
    el.style.setProperty('--dy', Math.sin(a) * d + 'px');
    starEl.appendChild(el);
    el.addEventListener('animationend', () => el.remove());
  }
  setInterval(spark, 150);

  function burst() {
    boost = 1;
    for (let i = 0; i < 26; i++) setTimeout(spark, i * 25);
  }

  /* ----------------------------------------------------------
     FONDO (canvas): luces y palabras de código flotando
  ---------------------------------------------------------- */
  const cv = $('bg');
  const ctx = cv.getContext('2d');
  let W = 0, H = 0;
  let dots = [], words = [];

  const WORDS = ['commits', '{', '}', '1', '0', 'pequeños glifos', '</>', '()', 'git',
                 'natal', 'push', '[ ]', '=>', '0x2F', '++', 'origin', 'amor', '<3'];
  const DOT_COLORS = ['#5ff3ff', '#34e6c3', '#3aa0ff', '#9dffb0', '#7ad7ff'];

  function sizeCanvas() {
    const d = Math.min(2, window.devicePixelRatio || 1);
    W = window.innerWidth;
    H = window.innerHeight;
    cv.width = W * d;
    cv.height = H * d;
    ctx.setTransform(d, 0, 0, d, 0, 0);
  }

  function initParticles() {
    const count = Math.round((W * H) / 9000);
    dots = Array.from({ length: count }, (_, i) => {
      const bokeh = i < 12;
      return {
        x: rand(0, W), y: rand(0, H),
        r: bokeh ? rand(6, 14) : rand(0.6, 3),
        a: bokeh ? rand(0.04, 0.09) : rand(0.35, 0.9),
        vx: rand(-4, 4), vy: -rand(2, 12),
        ph: rand(0, 6.28), tw: rand(0.6, 2.2),
        c: pick(DOT_COLORS)
      };
    });
    words = Array.from({ length: 28 }, () => ({
      x: rand(0, W), y: rand(0, H),
      t: pick(WORDS), s: rand(10, 18),
      a: rand(0.12, 0.34), vy: -rand(3, 10),
      c: Math.random() < 0.8 ? '#4fd8ff' : '#6dff5a'
    }));
  }

  function drawBg(t, dt) {
    ctx.clearRect(0, 0, W, H);

    for (const d of dots) {
      d.y += d.vy * dt;
      d.x += d.vx * dt + Math.sin(t * 0.4 + d.ph) * 0.12;
      if (d.y < -20) { d.y = H + 20; d.x = rand(0, W); }
      if (d.x < -20) d.x = W + 20;
      if (d.x > W + 20) d.x = -20;

      const a = d.a * (0.55 + 0.45 * Math.sin(t * d.tw + d.ph));
      ctx.fillStyle = d.c;
      ctx.globalAlpha = a;
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, 6.283);
      ctx.fill();
      if (d.r > 2 && d.r < 5) {
        ctx.globalAlpha = a * 0.18;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r * 3.2, 0, 6.283);
        ctx.fill();
      }
    }

    for (const w of words) {
      w.y += w.vy * dt;
      if (w.y < -20) { w.y = H + 20; w.x = rand(0, W); }
      ctx.globalAlpha = w.a * (0.7 + 0.3 * Math.sin(t + w.x));
      ctx.fillStyle = w.c;
      ctx.font = `${w.s}px ${MONO}`;
      ctx.fillText(w.t, w.x, w.y);
    }
    ctx.globalAlpha = 1;
  }

  /* ----------------------------------------------------------
     TERMINAL: > git push origin natal▌
  ---------------------------------------------------------- */
  const typedEl = $('typed');
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  (async function typeLoop() {
    await sleep(700);
    for (;;) {
      for (let i = 0; i <= COMMAND.length; i++) {
        typedEl.textContent = COMMAND.slice(0, i);
        await sleep(rand(60, 130));
      }
      burst();                 // ¡push! el árbol destella
      await sleep(5500);
      for (let i = COMMAND.length; i >= 0; i--) {
        typedEl.textContent = COMMAND.slice(0, i);
        await sleep(28);
      }
      await sleep(600);
    }
  })();

  /* ----------------------------------------------------------
     AVIONETA DE CÓDIGO + BANNER
  ---------------------------------------------------------- */
  const flyer = $('flyer');
  const planeEl = $('plane');
  const planeTxt = $('planeTxt');
  const msgEl = $('msg');

  // Banner: cada letra es un <span> para poder hacerlo ondear (degradado dorado)
  const letters = [...MESSAGE].map((ch, i) => {
    const s = document.createElement('span');
    s.className = 'ltr';
    s.textContent = ch;
    s.style.color = `hsl(${(36 + (i / MESSAGE.length) * 14).toFixed(0)} 100% ${(76 + Math.sin(i * 0.5) * 6).toFixed(0)}%)`;
    msgEl.appendChild(s);
    return s;
  });
  const heart = document.createElement('span');
  heart.className = 'ltr heart';
  heart.textContent = ' ♥';
  msgEl.appendChild(heart);
  letters.push(heart);

  // El fuselaje muestra código que va cambiando
  const PLANE_CODE = ['</>', '{ }', 'git', '0101', 'push', '( )', '<3'];
  let codeIdx = 0;
  setInterval(() => {
    codeIdx = (codeIdx + 1) % PLANE_CODE.length;
    planeTxt.textContent = PLANE_CODE[codeIdx];
  }, 700);

  let dir = 1; // 1 = izquierda→derecha, -1 = derecha→izquierda

  // Letras de código que caen de la avioneta
  function spawnPuff() {
    const r = planeEl.getBoundingClientRect();
    if (r.right < 0 || r.left > window.innerWidth) return;
    const el = document.createElement('i');
    el.className = 'puff';
    el.textContent = pick(['0', '1', '<', '>', '/', '{', '}', ';', '()']);
    el.style.left = r.left + rand(0.15, 0.85) * r.width + 'px';
    el.style.top = r.bottom - 6 + 'px';
    document.body.appendChild(el);
    el.addEventListener('animationend', () => el.remove());
  }

  // Estado del vuelo
  let state = 'wait';
  let waitUntil = performance.now() + 900;
  let x = -9999;
  let w = 0;
  let puffAcc = 0;

  function startFlight() {
    flyer.classList.toggle('rtl', dir === -1);
    w = flyer.offsetWidth;
    x = dir === 1 ? -w - 30 : window.innerWidth + 30;
    state = 'fly';
  }

  function updateFlight(now, dt, t) {
    if (state === 'wait' && now >= waitUntil) startFlight();
    if (state !== 'fly') return;

    const speed = Math.max(150, window.innerWidth * 0.17);
    x += dir * speed * dt;

    // salió completamente de la pantalla → espera 2 s → vuelve por el otro lado
    if ((dir === 1 && x > window.innerWidth + 30) || (dir === -1 && x < -w - 30)) {
      state = 'wait';
      waitUntil = now + WAIT_OFFSCREEN;
      dir = -dir;
      flyer.style.transform = 'translate3d(-300vw,0,0)';
      return;
    }

    const baseY = Math.max(6, window.innerHeight * 0.025);
    const y = baseY + Math.sin(t * 2.2) * 8;
    const tilt = Math.sin(t * 1.7) * 1.6;
    flyer.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${tilt.toFixed(2)}deg)`;

    // el banner ondea
    const amp = pfs * 0.32;
    for (let i = 0; i < letters.length; i++) {
      letters[i].style.transform = `translateY(${(Math.sin(t * 5 + dir * i * 0.45) * amp).toFixed(2)}px)`;
    }

    puffAcc += dt;
    if (puffAcc > 0.09) { puffAcc = 0; spawnPuff(); }
  }

  /* ----------------------------------------------------------
     LAYOUT Y BUCLE PRINCIPAL
  ---------------------------------------------------------- */
  function layout() {
    // alto total ≈ árbol + estrella (11 fs) + terminal (4 fs)
    fs = Math.max(5, Math.min((window.innerHeight * 0.94) / (ROWS * LH + 15), (window.innerWidth * 0.96) / (MAXCH * 0.6)));
    pfs = Math.max(8, Math.min(15, window.innerWidth / 70));
    root.style.setProperty('--fs', fs.toFixed(2) + 'px');
    root.style.setProperty('--pfs', pfs.toFixed(2) + 'px');
    sizeCanvas();
    initParticles();
  }
  window.addEventListener('resize', layout);
  layout();

  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const t = now / 1000;

    drawBg(t, dt);

    // Árbol: ola de brillo que baja + balanceo suave
    boost *= Math.exp(-dt * 1.2);
    mutateRows(t);
    for (let i = 0; i < rows.length; i++) {
      const wave = 0.5 + 0.5 * Math.sin(t * 2.4 - i * 0.32);
      let op = 0.66 + 0.34 * wave + boost * 0.35;
      if (rows[i].skirt) op = Math.max(op, 0.95); // los bordes de cada piso siempre brillan
      const sway = Math.sin(t * 1.3 + i * 0.22) * fs * 0.1;
      const el = rows[i].el;
      el.style.opacity = Math.min(1, op).toFixed(2);
      el.style.transform = `translateX(${sway.toFixed(2)}px)`;
    }

    starEl.style.setProperty('--boost', boost.toFixed(3));
    updateFlight(now, dt, t);

    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();