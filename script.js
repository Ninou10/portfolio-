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

// ---------- project filter ----------
document.querySelectorAll('.filter').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const f = btn.dataset.filter;
    document.querySelectorAll('.project, .wip').forEach(card => {
      card.classList.toggle('hidden', f !== 'all' && card.dataset.cat !== f);
    });
  });
});

// ---------- reveal on scroll ----------
const revealTargets = document.querySelectorAll('section h2, .goal, .skill-box, .project, .wip, .cert, .timeline li, .stat');
const revealer = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting){ e.target.classList.add('visible'); revealer.unobserve(e.target); }
  });
}, {threshold: 0.1});
revealTargets.forEach(el => { el.classList.add('reveal'); revealer.observe(el); });

// ---------- footer year ----------
document.getElementById('year').textContent = new Date().getFullYear();
