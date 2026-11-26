// Slow rising embers behind the hero. Off for reduced motion; paused when off screen or hidden.
const canvas = document.querySelector('canvas.embers');
const ctx = canvas?.getContext('2d');

if (ctx && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const COLORS = ['226,191,112', '199,119,58', '232,150,80'];
  let w = 0;
  let h = 0;
  let embers = [];
  let running = false;
  let visible = true;

  const spawn = (anywhere) => ({
    x: Math.random() * w,
    y: anywhere ? Math.random() * h : h + 10,
    r: 0.6 + Math.random() * 1.6,
    vy: 0.15 + Math.random() * 0.45,
    sway: Math.random() * Math.PI * 2,
    swaySpeed: 0.004 + Math.random() * 0.01,
    life: 0.35 + Math.random() * 0.6,
    color: COLORS[Math.floor(Math.random() * COLORS.length)],
  });

  const resize = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.min(70, Math.round(w / 22));
    embers = Array.from({ length: count }, () => spawn(true));
  };

  const frame = () => {
    if (!running) return;
    ctx.clearRect(0, 0, w, h);
    for (const e of embers) {
      e.y -= e.vy;
      e.sway += e.swaySpeed;
      const x = e.x + Math.sin(e.sway) * 14;
      const fade = Math.min(1, e.y / (h * 0.9)); // fade out towards the top
      const flicker = 0.75 + Math.sin(e.sway * 3) * 0.25;
      ctx.beginPath();
      ctx.fillStyle = `rgba(${e.color},${(e.life * fade * flicker).toFixed(3)})`;
      ctx.shadowColor = `rgba(${e.color},0.8)`;
      ctx.shadowBlur = e.r * 6;
      ctx.arc(x, e.y, e.r, 0, Math.PI * 2);
      ctx.fill();
      if (e.y < -10) Object.assign(e, spawn(false));
    }
    requestAnimationFrame(frame);
  };

  const update = () => {
    const should = visible && !document.hidden;
    if (should && !running) {
      running = true;
      requestAnimationFrame(frame);
    } else if (!should) {
      running = false;
    }
  };

  resize();
  addEventListener('resize', resize);
  document.addEventListener('visibilitychange', update);
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    update();
  }).observe(canvas);
}
