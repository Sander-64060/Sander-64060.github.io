const FIREWORK_PALETTE = ['#FF3B5C', '#F7C96E', '#FFE6B0', '#FF6B5A', '#E11D48', '#FFD166'];
const CONFETTI_PALETTE = ['#E13C4E', '#F2C879', '#FFE8B6', '#FF6F61', '#D9A85B'];

export function playFortuneChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    // Warm Chinese pentatonic chime: C5, D5, E5, G5, A5, C6
    const notes = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
    const now = ctx.currentTime;

    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = i === notes.length - 1 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.085);

      gain.gain.setValueAtTime(0.0001, now + i * 0.085);
      gain.gain.exponentialRampToValueAtTime(0.048, now + i * 0.085 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.085 + 0.62);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.085);
      osc.stop(now + i * 0.085 + 0.68);
    });

    window.setTimeout(() => {
      ctx.close().catch(() => {});
    }, 1500);
  } catch {
    // Gracefully skip if Web Audio is unavailable or blocked
  }
}

export function createFireworksController(canvas) {
  if (!canvas) {
    return { burst() {}, burstMega() {} };
  }

  const ctx = canvas.getContext('2d');
  let rockets = [];
  let sparks = [];
  let confetti = [];
  let flashAlpha = 0;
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

  function explode(x, y, intensity = 1) {
    const outerColor = FIREWORK_PALETTE[Math.floor(Math.random() * FIREWORK_PALETTE.length)];
    const innerColor = '#FFE6B0';
    const outerCount = Math.round(46 * intensity);
    const innerCount = Math.round(20 * intensity);

    flashAlpha = Math.max(flashAlpha, 0.12 * intensity);

    // Outer chrysanthemum ring
    for (let i = 0; i < outerCount; i += 1) {
      const angle = (Math.PI * 2 * i) / outerCount + (Math.random() - 0.5) * 0.15;
      const speed = (2.6 + Math.random() * 4.4) * intensity;
      sparks.push({
        x,
        y,
        px: x,
        py: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.6,
        alpha: 1,
        decay: 0.011 + Math.random() * 0.01,
        size: 1.8 + Math.random() * 2.2,
        color: Math.random() < 0.72 ? outerColor : FIREWORK_PALETTE[Math.floor(Math.random() * FIREWORK_PALETTE.length)],
        twinkle: Math.random() > 0.45,
      });
    }

    // Inner bright gold core ring
    for (let i = 0; i < innerCount; i += 1) {
      const angle = (Math.PI * 2 * i) / innerCount;
      const speed = (1.2 + Math.random() * 1.9) * intensity;
      sparks.push({
        x,
        y,
        px: x,
        py: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        alpha: 1,
        decay: 0.018 + Math.random() * 0.012,
        size: 1.5 + Math.random() * 1.4,
        color: innerColor,
        twinkle: true,
      });
    }
  }

  function launchRocket(targetX, targetY, intensity = 1) {
    const startX = targetX + (Math.random() - 0.5) * 90;
    const startY = window.innerHeight + 16;
    const frames = 22 + Math.floor(Math.random() * 10);
    rockets.push({
      x: startX,
      y: startY,
      px: startX,
      py: startY,
      vx: (targetX - startX) / frames,
      vy: (targetY - startY) / frames,
      framesLeft: frames,
      color: '#F7C96E',
      intensity,
    });
    ensureRunning();
  }

  function spawnConfettiShower(count = 64) {
    const w = window.innerWidth;
    for (let i = 0; i < count; i += 1) {
      confetti.push({
        x: Math.random() * w,
        y: -20 - Math.random() * 180,
        vx: (Math.random() - 0.5) * 2.2,
        vy: 1.8 + Math.random() * 2.8,
        w: 5 + Math.random() * 5,
        h: 8 + Math.random() * 7,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.16,
        tilt: Math.random() * Math.PI * 2,
        vtilt: 0.08 + Math.random() * 0.09,
        alpha: 0.95,
        color: CONFETTI_PALETTE[Math.floor(Math.random() * CONFETTI_PALETTE.length)],
      });
    }
    ensureRunning();
  }

  function ensureRunning() {
    if (!rafId) {
      rafId = window.requestAnimationFrame(tick);
    }
  }

  function tick() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    ctx.clearRect(0, 0, w, h);

    // Subtle warm sky glow on detonation
    if (flashAlpha > 0.005) {
      const grad = ctx.createRadialGradient(w * 0.5, h * 0.3, 10, w * 0.5, h * 0.3, w * 0.55);
      grad.addColorStop(0, `rgba(247, 201, 110, ${flashAlpha})`);
      grad.addColorStop(0.5, `rgba(225, 29, 72, ${flashAlpha * 0.5})`);
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      flashAlpha *= 0.88;
    }

    // Update & draw launching rockets
    const nextRockets = [];
    for (const r of rockets) {
      r.px = r.x;
      r.py = r.y;
      r.x += r.vx;
      r.y += r.vy;
      r.framesLeft -= 1;

      ctx.save();
      ctx.strokeStyle = r.color;
      ctx.lineWidth = 2.4;
      ctx.shadowColor = '#F7C96E';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.moveTo(r.px, r.py);
      ctx.lineTo(r.x, r.y);
      ctx.stroke();
      ctx.restore();

      if (r.framesLeft <= 0) {
        explode(r.x, r.y, r.intensity);
      } else {
        nextRockets.push(r);
      }
    }
    rockets = nextRockets;

    // Update & draw sparks with glowing trails
    const nextSparks = [];
    for (const p of sparks) {
      p.px = p.x;
      p.py = p.y;
      p.x += p.vx;
      p.y += p.vy;
      p.vx *= 0.972;
      p.vy = p.vy * 0.972 + 0.068;
      p.alpha -= p.decay;

      if (p.alpha > 0.025) {
        nextSparks.push(p);
        const flicker = p.twinkle ? 0.65 + Math.random() * 0.35 : 1;
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha * flicker);
        ctx.strokeStyle = p.color;
        ctx.lineWidth = p.size;
        ctx.lineCap = 'round';
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.moveTo(p.px, p.py);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();
        ctx.restore();
      }
    }
    sparks = nextSparks;

    // Update & draw festive foil confetti
    const nextConfetti = [];
    for (const c of confetti) {
      c.x += c.vx + Math.sin(c.tilt) * 0.65;
      c.y += c.vy;
      c.rot += c.vrot;
      c.tilt += c.vtilt;
      if (c.y > h * 0.78) {
        c.alpha -= 0.022;
      }

      if (c.alpha > 0.02 && c.y < h + 30) {
        nextConfetti.push(c);
        ctx.save();
        ctx.globalAlpha = Math.max(0, c.alpha);
        ctx.translate(c.x, c.y);
        ctx.rotate(c.rot);
        ctx.scale(1, Math.cos(c.tilt));
        ctx.fillStyle = c.color;
        ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
        ctx.restore();
      }
    }
    confetti = nextConfetti;

    if (rockets.length > 0 || sparks.length > 0 || confetti.length > 0 || flashAlpha > 0.005) {
      rafId = window.requestAnimationFrame(tick);
    } else {
      ctx.clearRect(0, 0, w, h);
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
      { x: w * 0.25, y: h * 0.28, delay: 0, power: 1.0 },
      { x: w * 0.74, y: h * 0.25, delay: 180, power: 1.0 },
      { x: w * 0.5, y: h * 0.2, delay: 360, power: 1.1 },
    ];
    for (const s of spots) {
      window.setTimeout(() => launchRocket(s.x, s.y, s.power), s.delay);
    }
    spawnConfettiShower(32);
  }

  function burstMega() {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    const w = window.innerWidth;
    const h = window.innerHeight;
    const wave = [
      { x: w * 0.2, y: h * 0.26, delay: 0, power: 1.15 },
      { x: w * 0.8, y: h * 0.24, delay: 120, power: 1.15 },
      { x: w * 0.5, y: h * 0.17, delay: 240, power: 1.3 },
      { x: w * 0.34, y: h * 0.33, delay: 460, power: 1.1 },
      { x: w * 0.66, y: h * 0.31, delay: 580, power: 1.1 },
      { x: w * 0.26, y: h * 0.22, delay: 820, power: 1.05 },
      { x: w * 0.73, y: h * 0.22, delay: 940, power: 1.05 },
    ];
    for (const s of wave) {
      window.setTimeout(() => launchRocket(s.x, s.y, s.power), s.delay);
    }
    spawnConfettiShower(72);
  }

  return { burst, burstMega };
}
