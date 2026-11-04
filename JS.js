const $ = (id) => document.getElementById(id);
const rand = (a, b) => Math.random() * (b - a) + a;
const COLORES = ['#ff5fa2', '#ffd84d', '#5ff0c4', '#b38cff', '#ff8a3d', '#ffffff'];
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

/* ---------- Canvas: fuegos artificiales y confeti ---------- */
const canvas = $('fx');
const ctx = canvas.getContext('2d');
let particulas = [];
let corriendo = false;

function ajustar() {
  const dpr = window.devicePixelRatio || 1;
  canvas.width = innerWidth * dpr;
  canvas.height = innerHeight * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
addEventListener('resize', ajustar);
ajustar();

function explosion(x, y) {
  const color = pick(COLORES);
  for (let i = 0; i < 70; i++) {
    const ang = (Math.PI * 2 * i) / 70;
    const vel = rand(1.5, 6);
    particulas.push({
      tipo: 'chispa', x, y, vx: Math.cos(ang) * vel, vy: Math.sin(ang) * vel,
      vida: 1, color: Math.random() < 0.7 ? color : pick(COLORES), g: 0.06
    });
  }
  arrancar();
}

function confeti(cantidad = 120) {
  for (let i = 0; i < cantidad; i++) {
    particulas.push({
      tipo: 'confeti', x: rand(0, innerWidth), y: rand(-200, -10),
      vx: rand(-1.5, 1.5), vy: rand(2, 5), g: 0.02, vida: 1,
      w: rand(6, 12), h: rand(4, 8), rot: rand(0, 6), vr: rand(-.2, .2), color: pick(COLORES)
    });
  }
  arrancar();
}

function arrancar() {
  if (!corriendo) { corriendo = true; requestAnimationFrame(dibujar); }
}

function dibujar() {
  ctx.clearRect(0, 0, innerWidth, innerHeight);
  particulas = particulas.filter((p) => p.vida > 0 && p.y < innerHeight + 40);
  for (const p of particulas) {
    p.vy += p.g; p.x += p.vx; p.y += p.vy;
    ctx.fillStyle = p.color;
    if (p.tipo === 'chispa') {
      p.vx *= 0.985; p.vida -= 0.014;
      ctx.globalAlpha = Math.max(p.vida, 0);
      ctx.beginPath(); ctx.arc(p.x, p.y, 2.6, 0, 7); ctx.fill();
    } else {
      p.rot += p.vr; p.vx += Math.sin(p.rot) * 0.03; p.vida -= 0.002;
      ctx.globalAlpha = 1;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); ctx.restore();
    }
  }
  ctx.globalAlpha = 1;
  if (particulas.length) requestAnimationFrame(dibujar);
  else { corriendo = false; ctx.clearRect(0, 0, innerWidth, innerHeight); }
}

function show(n = 5) {
  for (let i = 0; i < n; i++) {
    setTimeout(() => explosion(rand(innerWidth * .1, innerWidth * .9), rand(innerHeight * .1, innerHeight * .55)), i * 280);
  }
}

/* ---------- Estrellas de fondo ---------- */
const cielo = $('stars');
for (let i = 0; i < 70; i++) {
  const s = document.createElement('span');
  s.className = 'star';
  s.style.cssText = `left:${rand(0, 100)}%;top:${rand(0, 100)}%;--s:${rand(2, 5)}px;--d:${rand(2, 6)}s;animation-delay:${rand(0, 5)}s`;
  cielo.appendChild(s);
}

/* ---------- Globos que suben ---------- */
const globos = $('balloons');
function nuevoGlobo() {
  const g = document.createElement('div');
  g.className = 'globo';
  g.style.cssText = `left:${rand(2, 92)}%;--c:${pick(COLORES.slice(0, 5))};--t:${rand(9, 16)}s;--r:${rand(-8, 8)}deg`;
  g.innerHTML = '<i></i>';
  g.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    const r = g.getBoundingClientRect();
    explosion(r.left + r.width / 2, r.top + r.height / 2);
    g.remove();
  });
  g.addEventListener('animationend', () => g.remove());
  globos.appendChild(g);
}
for (let i = 0; i < 6; i++) setTimeout(nuevoGlobo, i * 700);
setInterval(nuevoGlobo, 1800);

/* ---------- Título con letras saltarinas ---------- */
document.querySelectorAll('#titulo .linea').forEach((linea) => {
  const texto = linea.textContent;
  linea.textContent = '';
  [...texto].forEach((c, i) => {
    const s = document.createElement('span');
    s.className = 'letra';
    s.style.setProperty('--i', i);
    s.textContent = c === ' ' ? '\u00A0' : c;
    linea.appendChild(s);
  });
});

/* ---------- Toast (notitas bonitas) ---------- */
let tToast;
function toast(msg) {
  const t = $('toast');
  t.textContent = msg;
  t.classList.add('ver');
  clearTimeout(tToast);
  tToast = setTimeout(() => t.classList.remove('ver'), 4200);
}

const MENSAJES = [
  'Michi, eres la mejor. 💖',
  'Que este año te llene de sonrisas, abrazos y muchos regalos. 🍰',
  'Tu sonrisa ilumina más que mil fuegos artificiales. 🎆',
  'Hoy mereces todo lo bonito del mundo. ✨',
  'Gracias por existir, Michi. Eres luz. 🌟',
  'Que todos tus sueños se vuelvan realidad este año. 🌈'
];
const DESEOS = [
  'Deseo: mucha felicidad todos los días 🌸',
  'Deseo: viajes y aventuras inolvidables 🌍',
  'Deseo: que siempre te rodees de gente que te quiera 🫶',
  'Deseo: que cada meta se cumpla 🎯',
  'Deseo: dulces, risas y días tranquilos 🍬'
];

/* ---------- Botones ---------- */
$('btnFuegos').addEventListener('click', () => { show(6); toast('¡Fuegos artificiales para Michi! 🎆'); });
$('btnConfeti').addEventListener('click', () => { confeti(160); toast('¡Lluvia de confeti! 🎊'); });
$('btnMensaje').addEventListener('click', () => { confeti(40); toast(pick(MENSAJES)); });
$('btnDeseo').addEventListener('click', () => { show(2); toast(pick(DESEOS)); });

/* Michi: al tocarlo brinca y suelta corazones */
$('michi').addEventListener('click', (e) => {
  const m = e.currentTarget;
  m.classList.remove('feliz'); void m.offsetWidth; m.classList.add('feliz');
  const r = m.getBoundingClientRect();
  for (let i = 0; i < 8; i++) chispa(r.left + rand(0, r.width), r.top + rand(0, 40), '💗');
  toast(pick(['¡Miau! 🐱', '¡Prrr prrr! 💕', 'Michi dice: ¡feliz cumple! 🎂']));
});

/* Pastel: soplar y volver a encender */
const cake = $('cake');
$('btnSoplar').addEventListener('click', (e) => {
  const apagado = cake.classList.toggle('apagado');
  e.currentTarget.textContent = apagado ? '🔥 Encender de nuevo' : '💨 Soplar velitas';
  $('estadoVelas').textContent = apagado ? '¡Pide un deseo, Michi! 🌟' : '';
  if (apagado) { show(4); confeti(80); }
});
cake.addEventListener('click', () => $('btnSoplar').click());

/* ---------- Calculadora de edad ---------- */
$('formEdad').addEventListener('submit', (e) => {
  e.preventDefault();
  const input = $('edad');
  const out = $('resultado');
  const n = Number(input.value);
  out.classList.remove('pop', 'fallo');
  input.classList.remove('error');
  if (!Number.isInteger(n) || n < 1 || n > 120) {
    void input.offsetWidth;
    input.classList.add('error');
    out.classList.add('fallo');
    out.textContent = 'Escribe un número entero entre 1 y 120.';
    return;
  }
  out.textContent = `Michell tiene ${n} ${n === 1 ? 'año' : 'años'} 🎂`;
  void out.offsetWidth;
  out.classList.add('pop');
  show(5); confeti(100);
});

/* ---------- Clic en el cielo = fuegos; rastro de chispas ---------- */
addEventListener('pointerdown', (e) => {
  if (e.target.closest('button, input, form, label, .cake')) return;
  explosion(e.clientX, e.clientY);
});

function chispa(x, y, emoji) {
  const s = document.createElement('span');
  s.className = 'chispa';
  s.textContent = emoji;
  s.style.left = x + 'px';
  s.style.top = y + 'px';
  document.body.appendChild(s);
  setTimeout(() => s.remove(), 900);
}
let ultimo = 0;
addEventListener('pointermove', (e) => {
  if (e.pointerType === 'touch') return;
  const ahora = performance.now();
  if (ahora - ultimo < 70) return;
  ultimo = ahora;
  chispa(e.clientX, e.clientY, pick(['✨', '⭐', '💖', '🌸']));
});

/* Bienvenida */
setTimeout(() => { show(4); confeti(100); }, 600);