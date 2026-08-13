// ambient neural-network canvas (tuned for light background)
const canvas = document.getElementById('net-bg');
const ctx = canvas.getContext('2d');
let w, h, nodes;
const NODE_COUNT = 46;
const MAX_DIST = 140;

function resize(){
  w = canvas.width = window.innerWidth;
  h = canvas.height = Math.max(document.body.scrollHeight, window.innerHeight);
}
function initNodes(){
  nodes = Array.from({length: NODE_COUNT}, () => ({
    x: Math.random()*w,
    y: Math.random()*h,
    vx: (Math.random()-0.5)*0.15,
    vy: (Math.random()-0.5)*0.15
  }));
}
function step(){
  ctx.clearRect(0,0,w,h);
  for(const n of nodes){
    n.x += n.vx; n.y += n.vy;
    if(n.x<0||n.x>w) n.vx*=-1;
    if(n.y<0||n.y>h) n.vy*=-1;
  }
  for(let i=0;i<nodes.length;i++){
    for(let j=i+1;j<nodes.length;j++){
      const a=nodes[i], b=nodes[j];
      const d = Math.hypot(a.x-b.x, a.y-b.y);
      if(d < MAX_DIST){
        ctx.strokeStyle = `rgba(14,156,140,${(1-d/MAX_DIST)*0.22})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(a.x,a.y); ctx.lineTo(b.x,b.y);
        ctx.stroke();
      }
    }
  }
  for(const n of nodes){
    ctx.fillStyle = 'rgba(14,156,140,0.45)';
    ctx.beginPath();
    ctx.arc(n.x,n.y,1.6,0,Math.PI*2);
    ctx.fill();
  }
  requestAnimationFrame(step);
}

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
resize();
initNodes();
if(!reduceMotion) requestAnimationFrame(step);
window.addEventListener('resize', () => { resize(); });