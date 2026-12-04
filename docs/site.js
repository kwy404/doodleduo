// Interactive parts of the doodleduo site, built with Voodoo.js. Voodoo is loaded with
// data-manual: this module publishes the UI store and its actions on V.config.globals, then
// calls V.start(). The page declares the rest in HTML (@click, :class, v-for, v-text).
//   - the hero and the small mirror are steamed up: the pointer wipes the fog away, the fog
//     slowly returns and drips run down from the wettest spots;
//   - the tap knob switches between the morning and the night bathroom;
//   - the header menu and the language list close on Escape and on an outside click.
// With reduced motion the fog does not return, nothing drips and nothing is animated.

const V = window.V;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const root = document.documentElement;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

const UI = V.reactive({
  open: false,
  lang: false,
  dark: root.getAttribute('data-theme') !== 'light',
  brush: 'finger',
  clear: 0,
  wiped: false,
  wordsClear: false,
  scrolled: false,
});

// ---------- Theme ----------

function setTheme(name) {
  root.setAttribute('data-theme', name);
  root.style.colorScheme = 'only ' + name;
  UI.dark = name === 'dark';
  try {
    localStorage.setItem('voodoo:theme', name);
  } catch {
    // private mode: the choice lasts for this visit only
  }
}
const toggleTheme = () => setTheme(UI.dark ? 'light' : 'dark');

// ---------- Fog ----------

const BRUSHES = { finger: 17, palm: 50, sponge: 32 };

class Fog {
  /** box: the element the pointer wipes, canvas: the fog layer inside it. */
  constructor(box, canvas, { brush = () => 'finger', onClear = null, drips = true, regrow = 0.016 } = {}) {
    this.box = box;
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { willReadFrequently: true });
    this.brush = brush;
    this.onClear = onClear;
    this.drips = drips && !reduced;
    this.regrow = reduced ? 0 : regrow;
    this.last = null;
    this.dripList = [];
    this.live = false;
    this.w = 0;
    this.h = 0;
    this.dpr = Math.min(2, window.devicePixelRatio || 1);
    this.size();
    new ResizeObserver(() => this.size()).observe(box);
    box.addEventListener('pointerdown', (e) => this.down(e));
    box.addEventListener('pointermove', (e) => this.move(e));
    box.addEventListener('pointerup', () => this.up());
    box.addEventListener('pointerleave', () => this.up());
    box.addEventListener('pointercancel', () => this.up());
    this.timer = setInterval(() => this.tick(), 120);
    this.sampleTimer = setInterval(() => this.sample(), 600);
  }

  color() {
    return getComputedStyle(this.canvas).getPropertyValue('--fog-fill').trim() || '#dfeff2';
  }

  size() {
    const r = this.box.getBoundingClientRect();
    const w = Math.max(1, Math.round(r.width));
    const h = Math.max(1, Math.round(r.height));
    if (w === this.w && h === this.h) return;
    this.w = w;
    this.h = h;
    this.canvas.width = Math.round(w * this.dpr);
    this.canvas.height = Math.round(h * this.dpr);
    this.fill();
  }

  /** Cover the glass with fog and a grain of tiny droplets. */
  fill(alpha = 1) {
    const { ctx } = this;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = alpha;
    ctx.fillStyle = this.color();
    ctx.fillRect(0, 0, this.w, this.h);
    ctx.globalAlpha = 1;
    this.grain();
  }

  grain() {
    const { ctx } = this;
    const n = Math.round((this.w * this.h) / 1400);
    ctx.fillStyle = 'rgba(255,255,255,.16)';
    for (let i = 0; i < n; i++) {
      ctx.beginPath();
      ctx.arc(Math.random() * this.w, Math.random() * this.h, 0.6 + Math.random() * 1.4, 0, 6.3);
      ctx.fill();
    }
  }

  point(e) {
    const r = this.box.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  }

  down(e) {
    if (e.target.closest('a, button')) return;
    this.live = true;
    this.last = this.point(e);
    this.dab(this.last[0], this.last[1], 1);
    UI.wiped = true;
  }

  move(e) {
    const p = this.point(e);
    // Mouse and pen wipe on hover, like a hand passing over the glass; touch wipes while pressed.
    if (e.pointerType === 'touch' && !this.live) return;
    if (e.target.closest('a, button')) {
      this.last = null;
      return;
    }
    if (!this.last) this.last = p;
    this.stroke(this.last, p);
    this.last = p;
    this.live = true;
    UI.wiped = true;
  }

  up() {
    if (this.live && this.last && this.drips && Math.random() < 0.7) this.drip(this.last[0], this.last[1]);
    this.live = false;
    this.last = null;
  }

  stroke(a, b) {
    const dist = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const r = BRUSHES[this.brush()] ?? 17;
    const steps = Math.max(1, Math.ceil(dist / (r * 0.35)));
    for (let i = 1; i <= steps; i++) this.dab(a[0] + ((b[0] - a[0]) * i) / steps, a[1] + ((b[1] - a[1]) * i) / steps, 1);
  }

  dab(x, y, strength) {
    const { ctx } = this;
    const r = BRUSHES[this.brush()] ?? 17;
    ctx.globalCompositeOperation = 'destination-out';
    const g = ctx.createRadialGradient(x, y, r * 0.2, x, y, r);
    g.addColorStop(0, `rgba(0,0,0,${strength})`);
    g.addColorStop(0.7, `rgba(0,0,0,${strength * 0.85})`);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    if (this.brush() === 'sponge') ctx.fillRect(x - r, y - r * 0.8, r * 2, r * 1.6);
    else {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, 6.3);
      ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';
  }

  /** A scripted finger that writes a loop across the glass, to show what the mirror does. */
  hint(points, ms = 1500) {
    if (reduced) return;
    const start = performance.now();
    let prev = null;
    const step = (now) => {
      const t = clamp((now - start) / ms, 0, 1);
      const idx = t * (points.length - 1);
      const i = Math.floor(idx);
      const f = idx - i;
      const a = points[i];
      const b = points[Math.min(points.length - 1, i + 1)];
      const p = [(a[0] + (b[0] - a[0]) * f) * this.w, (a[1] + (b[1] - a[1]) * f) * this.h];
      if (prev) this.stroke(prev, p);
      prev = p;
      if (t < 1) requestAnimationFrame(step);
      else this.drip(p[0], p[1]);
    };
    requestAnimationFrame(step);
  }

  drip(x, y) {
    if (this.dripList.length > 5) return;
    this.dripList.push({ x, y, to: y + 60 + Math.random() * 110, speed: 0.9 + Math.random() * 0.6 });
  }

  tick() {
    const { ctx } = this;
    if (document.hidden) return;
    if (this.regrow) {
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = this.regrow;
      ctx.fillStyle = this.color();
      ctx.fillRect(0, 0, this.w, this.h);
      ctx.globalAlpha = 1;
    }
    for (const d of this.dripList) {
      const from = d.y;
      d.y += d.speed * 5;
      ctx.globalCompositeOperation = 'destination-out';
      ctx.strokeStyle = 'rgba(0,0,0,.9)';
      ctx.lineCap = 'round';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(d.x, from);
      ctx.lineTo(d.x, d.y);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(d.x, d.y, 3.6, 0, 6.3);
      ctx.fillStyle = 'rgba(0,0,0,.9)';
      ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
    }
    this.dripList = this.dripList.filter((d) => d.y < d.to);
  }

  /** The share of the glass that is clear, from a small copy of the fog. */
  sample() {
    if (document.hidden || !this.onClear) return;
    const w = 48;
    const h = Math.max(8, Math.round((48 * this.h) / this.w));
    this.probe ??= document.createElement('canvas');
    this.probe.width = w;
    this.probe.height = h;
    const pc = this.probe.getContext('2d', { willReadFrequently: true });
    pc.drawImage(this.canvas, 0, 0, w, h);
    const data = pc.getImageData(0, 0, w, h).data;
    let clear = 0;
    for (let i = 3; i < data.length; i += 4) if (data[i] < 110) clear++;
    this.onClear(Math.round((clear / (w * h)) * 100));
  }

  /** Cover everything with fog again. */
  refog() {
    this.fill(1);
  }

  /** Clear everything at once (for keyboard and screen reader users). */
  wipeAll() {
    this.ctx.globalCompositeOperation = 'destination-out';
    this.ctx.fillStyle = '#000';
    this.ctx.fillRect(0, 0, this.w, this.h);
    this.ctx.globalCompositeOperation = 'source-over';
    this.sample();
  }
}

let heroFog = null;
let wordsFog = null;

function startFogs() {
  const hero = $('#hero-glass');
  if (hero) {
    heroFog = new Fog(hero, $('#hero-fog'), { brush: () => UI.brush, onClear: (n) => (UI.clear = n) });
    // A scripted finger draws a loop on the right of the glass, where the room is.
    setTimeout(() => heroFog.hint([[0.58, 0.55], [0.64, 0.3], [0.74, 0.22], [0.84, 0.34], [0.8, 0.55], [0.7, 0.62], [0.62, 0.5], [0.68, 0.4]], 1900), 700);
  }
  const words = $('#words-glass');
  if (words) {
    wordsFog = new Fog(words, $('#words-fog'), { brush: () => (UI.brush === 'finger' ? 'palm' : UI.brush), drips: false, regrow: 0.004, onClear: (n) => (UI.wordsClear = n > 55) });
    if (reduced) wordsFog.fill(0.82);
  }
}

const refogHero = () => heroFog?.refog();
function toggleWords() {
  if (!wordsFog) return;
  if (UI.wordsClear) wordsFog.refog();
  else wordsFog.wipeAll();
  setTimeout(() => wordsFog.sample(), 80);
}

// ---------- Menus ----------

function closeMenus() {
  UI.open = false;
  UI.lang = false;
}

document.addEventListener('pointerdown', (e) => {
  if (!e.target.closest('.bt-langs')) UI.lang = false;
  if (!e.target.closest('.bt-head')) UI.open = false;
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && (UI.open || UI.lang)) {
    const lang = UI.lang;
    closeMenus();
    $(lang ? '#lang-btn' : '#menu-btn')?.focus();
  }
});

/** Arrow keys inside a radio group made of buttons. */
function radioKey(e) {
  const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
  if (!step) return;
  const items = $$('[role="radio"]', e.currentTarget);
  const at = items.indexOf(e.target.closest('[role="radio"]'));
  if (at < 0) return;
  e.preventDefault();
  const next = items[(at + step + items.length) % items.length];
  next.focus();
  next.click();
}

// ---------- Page effects ----------

function reveal() {
  const items = $$('.bt-rise');
  if (reduced || !('IntersectionObserver' in window)) {
    for (const el of items) el.classList.add('is-in');
    return;
  }
  const io = new IntersectionObserver(
    (list) => {
      for (const it of list) {
        if (it.isIntersecting) {
          it.target.classList.add('is-in');
          io.unobserve(it.target);
        }
      }
    },
    { rootMargin: '0px 0px -8% 0px' },
  );
  for (const el of items) io.observe(el);
}

function onScroll() {
  UI.scrolled = window.scrollY > 24;
}
addEventListener('scroll', onScroll, { passive: true });
onScroll();

// Redraw the fog tint when the theme changes: the next regrowth uses the new color.
new MutationObserver(() => {
  UI.dark = root.getAttribute('data-theme') !== 'light';
  heroFog?.refog();
  wordsFog?.refog();
}).observe(root, { attributes: true, attributeFilter: ['data-theme'] });

Object.assign(V.config.globals, { UI, toggleTheme, closeMenus, radioKey, refogHero, toggleWords });
V.start();
startFogs();
reveal();
