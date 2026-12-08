import { useEffect, useRef } from 'react';
import { usePreferences } from '../hooks/usePreferences';

const COLORS = ['#38bdf8', '#7dd3fc', '#bae6fd', '#fbbf24', '#f59e0b', '#ffffff'];

function CelebrationBurst({ burstKey }) {
  const { prefersReducedMotion } = usePreferences();
  const canvasRef = useRef(null);

  useEffect(() => {
    if (burstKey === 0 || prefersReducedMotion) {
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return;
    }

    const width = window.innerWidth;
    const height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const originX = width / 2;
    const originY = height * 0.42;

    const particles = Array.from({ length: 48 }, () => {
      const angle = Math.random() * Math.PI * 2;
      const speed = 120 + Math.random() * 340;
      return {
        x: originX + (Math.random() - 0.5) * 80,
        y: originY + (Math.random() - 0.5) * 40,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 120,
        radius: 2.5 + Math.random() * 5,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        hollow: Math.random() > 0.45,
        life: 0,
        maxLife: 1.1 + Math.random() * 0.5,
      };
    });

    let frameId = null;
    let lastTime = null;

    function tick(timestamp) {
      if (lastTime === null) {
        lastTime = timestamp;
      }
      const dt = Math.min((timestamp - lastTime) / 1000, 0.05);
      lastTime = timestamp;

      ctx.clearRect(0, 0, width, height);
      let alive = false;

      for (const p of particles) {
        p.life += dt;
        if (p.life >= p.maxLife) {
          continue;
        }
        alive = true;
        p.vy += 320 * dt;
        p.vx *= 0.985;
        p.x += p.vx * dt;
        p.y += p.vy * dt;

        const alpha = Math.max(0, 1 - p.life / p.maxLife);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        if (p.hollow) {
          ctx.strokeStyle = p.color;
          ctx.lineWidth = 1.5;
          ctx.stroke();
        } else {
          ctx.fillStyle = p.color;
          ctx.fill();
        }
        ctx.restore();
      }

      if (alive) {
        frameId = requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, width, height);
      }
    }

    frameId = requestAnimationFrame(tick);
    return () => {
      if (frameId !== null) {
        cancelAnimationFrame(frameId);
      }
      ctx.clearRect(0, 0, width, height);
    };
  }, [burstKey, prefersReducedMotion]);

  if (prefersReducedMotion || burstKey === 0) {
    return null;
  }

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[95] h-full w-full"
    />
  );
}

export default CelebrationBurst;
