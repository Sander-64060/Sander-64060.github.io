const PALETTE = ['#E13C4E', '#F2C879', '#FBE7C6', '#F46B5E', '#D9A85B'];

export function createFireworksController(canvas) {
  if (!canvas) {
    return { burst() {} };
  }

  const ctx = canvas.getContext('2d');
  let particles = [];
  let rafId = null;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    canvas.style.width = `${window.innerWidth}px`;
    canvas.style.height = `${window.innerHeight}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  resize();
  window.addEventListener('resize', resize);

  function spawnCluster(originX, originY, count = 34) {
    const baseColor = PALETTE[Math.floor(Math.random() * PALETTE.length)];
    for (let i = 0; i < count; i += 1) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.22;
      const speed = 1.6 + Math.random() * 4.2;
      const color = Math.random() < 0.65 ? baseColor : PALETTE[Math.floor(Math.random() * PALETTE.length)];
      particles.push({
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.8,
        alpha: 1,
        decay: 0.013 + Math.random() * 0.012,
        size: 1.6 + Math.random() * 2.2,
        color,
      });
    }
  }

  function tick() {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    const alive = [];
    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.vx *= 0.982;
      p.vy = p.vy * 0.982 + 0.055;
      p.alpha -= p.decay;

      if (p.alpha > 0.02) {
        alive.push(p);
        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    particles = alive;
    if (particles.length > 0) {
      rafId = window.requestAnimationFrame(tick);
    } else {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      rafId = null;
    }
  }

  function burst() {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    const w = window.innerWidth;
    const h = window.innerHeight;
    const spots = [
      { x: w * 0.24, y: h * 0.28, delay: 0 },
      { x: w * 0.74, y: h * 0.24, delay: 180 },
      { x: w * 0.5, y: h * 0.19, delay: 360 },
      { x: w * 0.34, y: h * 0.36, delay: 560 },
      { x: w * 0.68, y: h * 0.34, delay: 740 },
    ];

    for (const spot of spots) {
      window.setTimeout(() => {
        spawnCluster(spot.x, spot.y, 32);
        if (!rafId) {
          rafId = window.requestAnimationFrame(tick);
        }
      }, spot.delay);
    }
  }

  return { burst };
}
