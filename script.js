// ---------- ambient neural-network canvas (light background) ----------
const canvas = document.getElementById('net-bg');
const ctx = canvas.getContext('2d');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const ACCENT = '46,125,107'; // matches --accent #2E7D6B
const MAX_DIST = 140;
let w, h, nodes;

function resize(){
  const dpr = window.devicePixelRatio || 1;
  w = window.innerWidth; h = window.innerHeight;
  canvas.width = w * dpr; canvas.height = h * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
function initNodes(){
  const count = Math.round(Math.min(60, (w * h) / 26000));
  nodes = Array.from({length: count}, () => ({
    x: Math.random() * w, y: Math.random() * h,
    vx: (Math.random() - 0.5) * 0.18, vy: (Math.random() - 0.5) * 0.18
  }));
}
function draw(){
  ctx.clearRect(0, 0, w, h);
  for (let i = 0; i < nodes.length; i++){
    for (let j = i + 1; j < nodes.length; j++){
      const a = nodes[i], b = nodes[j];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (d < MAX_DIST){
        ctx.strokeStyle = `rgba(${ACCENT},${(1 - d / MAX_DIST) * 0.18})`;
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
    }
  }
  ctx.fillStyle = `rgba(${ACCENT},0.4)`;
  for (const n of nodes){
    ctx.beginPath(); ctx.arc(n.x, n.y, 1.7, 0, Math.PI * 2); ctx.fill();
  }
}
function step(){
  for (const n of nodes){
    n.x += n.vx; n.y += n.vy;
    if (n.x < 0 || n.x > w) n.vx *= -1;
    if (n.y < 0 || n.y > h) n.vy *= -1;
  }
  draw();
  requestAnimationFrame(step);
}
resize(); initNodes();
if (reduceMotion) draw(); else requestAnimationFrame(step);
window.addEventListener('resize', () => { resize(); initNodes(); if (reduceMotion) draw(); });

// ---------- mobile menu ----------
const toggle = document.querySelector('.nav-toggle');
const navLinks = document.querySelector('.nav-links');
toggle.addEventListener('click', () => {
  const open = navLinks.classList.toggle('open');
  toggle.setAttribute('aria-expanded', open);
});
navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
  navLinks.classList.remove('open');
  toggle.setAttribute('aria-expanded', false);
}));

// ---------- active nav link ----------
const links = [...navLinks.querySelectorAll('a[href^="#"]')];
const sections = links.map(l => document.querySelector(l.getAttribute('href'))).filter(Boolean);
const spy = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting){
      links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + e.target.id));
    }
  });
}, {rootMargin: '-45% 0px -50% 0px'});
sections.forEach(s => spy.observe(s));

// ---------- project filter (cards pop back in one after another) ----------
const projectList = document.querySelector('.project-list');
const projects = [...document.querySelectorAll('.project')];
document.querySelectorAll('.filter').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const f = btn.dataset.filter;
    let n = 0;
    projects.forEach(card => {
      const show = f === 'all' || card.dataset.cat === f;
      card.classList.toggle('hidden', !show);
      card.classList.remove('pop');
      if (show){
        void card.offsetWidth;                       // restart the animation
        card.style.animationDelay = (n++ * 70) + 'ms';
        card.classList.add('pop');
      }
    });
    measure3d(); update3d();
  });
});
projects.forEach(c => c.addEventListener('animationend', () => c.classList.remove('pop')));

// ---------- 3D scroll effect on project cards ----------
// Cards lie back as they rise from the bottom of the screen, sit flat in the
// middle, and fold forward as they leave at the top. Side columns fan outward.
// Positions come from offsetTop/offsetLeft (they ignore transforms), so the
// effect never feeds back into its own measurements.
let layout = [];
function docOffset(el){
  let top = 0, left = 0;
  for (let n = el; n; n = n.offsetParent){ top += n.offsetTop; left += n.offsetLeft; }
  return {top, left};
}
function measure3d(){
  const list = docOffset(projectList);
  const listMid = list.left + projectList.offsetWidth / 2;
  layout = projects.filter(c => !c.classList.contains('hidden')).map(c => {
    const o = docOffset(c);
    const mid = o.left + c.offsetWidth / 2;
    const side = Math.abs(mid - listMid) < 20 ? 0 : Math.sign(mid - listMid);
    return {el: c, top: o.top, h: c.offsetHeight, side};
  });
}
let ticking = false;
function update3d(){
  ticking = false;
  const vh = window.innerHeight, sy = window.scrollY;
  const small = window.innerWidth < 640;
  const maxX = small ? 16 : 22, maxY = small ? 0 : 8, maxZ = small ? 70 : 130;
  for (const {el, top, h, side} of layout){
    const center = top + h / 2 - sy;
    if (center < -h || center > vh + h) continue;
    // p: -1 (card above viewport centre) … 0 (centred) … +1 (card below)
    let p = (center - vh / 2) / (vh / 2 + h / 2);
    p = Math.max(-1, Math.min(1, p));
    const a = Math.max(0, Math.abs(p) - 0.25) / 0.75;   // flat zone in the middle
    const e = Math.sign(p) * a * a;
    el.style.setProperty('--rx', (e * maxX).toFixed(2) + 'deg');
    el.style.setProperty('--ry', (side * Math.abs(e) * maxY).toFixed(2) + 'deg');
    el.style.setProperty('--tz', (-Math.abs(e) * maxZ).toFixed(1) + 'px');
    el.style.opacity = (1 - a * 0.5).toFixed(3);
  }
}
function request3d(){ if (!ticking){ ticking = true; requestAnimationFrame(update3d); } }
if (!reduceMotion){
  measure3d(); update3d();
  window.addEventListener('scroll', request3d, {passive: true});
  window.addEventListener('resize', () => { measure3d(); request3d(); });
  window.addEventListener('load', () => { measure3d(); request3d(); }); // after web fonts settle
  new ResizeObserver(() => { measure3d(); request3d(); }).observe(projectList);
}

// ---------- mouse tilt + spotlight on project cards (mouse/trackpad only) ----------
if (!reduceMotion && window.matchMedia('(hover: hover)').matches){
  projects.forEach(card => {
    card.addEventListener('mousemove', e => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      const max = card.classList.contains('wide') ? 2.5 : 6;
      card.style.setProperty('--hy', ((x - 0.5) * 2 * max).toFixed(2) + 'deg');
      card.style.setProperty('--hx', (-(y - 0.5) * 2 * max).toFixed(2) + 'deg');
      card.style.setProperty('--px', (x * 100).toFixed(1) + '%');
      card.style.setProperty('--py', (y * 100).toFixed(1) + '%');
    });
    card.addEventListener('mouseleave', () => {
      card.style.setProperty('--hx', '0deg');
      card.style.setProperty('--hy', '0deg');
    });
  });
}

// ---------- reveal on scroll, staggered within each group ----------
document.querySelectorAll('.skill-box .tags').forEach(t =>
  [...t.children].forEach((s, i) => s.style.setProperty('--i', i)));
const revealTargets = document.querySelectorAll('section h2, .skill-box, .cert, .timeline > li, .stat, .profile-col');
revealTargets.forEach(el => {
  const siblings = [...el.parentElement.children].filter(c => c.matches('.skill-box, .cert, .stat, .profile-col'));
  const i = siblings.indexOf(el);
  if (i > 0) el.style.setProperty('--d', Math.min(i % 4, 3) * 90 + 'ms');
});
const revealer = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting){
      e.target.classList.add('visible');
      revealer.unobserve(e.target);
      if (e.target.classList.contains('stat')) countUp(e.target.querySelector('dt'));
    }
  });
}, {threshold: 0.1});
revealTargets.forEach(el => { el.classList.add('reveal'); revealer.observe(el); });

// ---------- count-up numbers in the hero boxes ("18/20", "Top 10%", "2nd") ----------
function countUp(el){
  const m = el.textContent.match(/^(\D*)(\d+)(.*)$/);
  if (!m || reduceMotion) return;
  const [, pre, num, post] = m, target = +num, dur = 1100, t0 = performance.now();
  (function tick(t){
    const k = Math.min(1, (t - t0) / dur), eased = 1 - Math.pow(1 - k, 3);
    el.textContent = pre + Math.round(target * eased) + post;
    if (k < 1) requestAnimationFrame(tick);
  })(t0);
}

// ---------- footer year ----------
document.getElementById('year').textContent = new Date().getFullYear();
