import { useEffect, useRef } from 'react';
import { usePreferences } from '../hooks/usePreferences';

const RAYS = [
  { left: '10%', animationDuration: '12s', animationDelay: '0s' },
  { left: '32%', animationDuration: '16s', animationDelay: '2s' },
  { left: '58%', animationDuration: '14s', animationDelay: '4s' },
  { left: '80%', animationDuration: '20s', animationDelay: '6s' },
];

function createParticles(width, height) {
  let count = Math.round((width * height) / 18000);
  count = Math.max(18, Math.min(70, count));
  if (width < 768) {
    count = Math.min(30, count);
  }

  const bubbleCount = Math.round(count * 0.6);
  const particles = [];

  for (let i = 0; i < count; i++) {
    if (i < bubbleCount) {
      const radius = 2 + Math.random() * 12;
      const sizeRatio = (radius - 2) / 12;
      particles.push({
        kind: 'bubble',
        x: Math.random() * width,
        y: Math.random() * (height + 40),
        radius,
        speed: 20 + sizeRatio * 40,
        freq: 0.6 + Math.random() * 1.0,
        phase: Math.random() * Math.PI * 2,
        amp: 4 + Math.random() * 10,
        depthFactor: 0.2 + sizeRatio * 0.8,
      });
    } else {
      particles.push({
        kind: 'snow',
        x: Math.random() * width,
        y: Math.random() * height,
        radius: 0.6 + Math.random() * 1.0,
        vy: 3 + Math.random() * 7,
        vx: (Math.random() - 0.5) * 6,
        depthFactor: 0.1 + Math.random() * 0.5,
      });
    }
  }

  return particles;
}

function AmbientBackground() {
  const { ambientActive } = usePreferences();
  const canvasRef = useRef(null);
  const raysRef = useRef(null);

  useEffect(() => {
    if (!ambientActive) {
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

    let width = window.innerWidth;
    let height = window.innerHeight;
    let particles = createParticles(width, height);

    function updateSize() {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      particles = createParticles(width, height);
    }

    updateSize();
    window.addEventListener('resize', updateSize);

    let targetOffsetX = 0;
    let targetOffsetY = 0;
    let offsetX = 0;
    let offsetY = 0;

    const hasFinePointer = window.matchMedia('(pointer: fine)').matches;
    function handlePointerMove(event) {
      targetOffsetX = (event.clientX - width / 2) * -0.03;
      targetOffsetY = (event.clientY - height / 2) * -0.03;
    }
    if (hasFinePointer) {
      window.addEventListener('pointermove', handlePointerMove);
    }

    let frameId = null;
    let lastTime = null;
    let elapsedTotal = 0;

    function renderFrame(timestamp) {
      if (lastTime === null) {
        lastTime = timestamp;
      }
      const dt = Math.min((timestamp - lastTime) / 1000, 0.05);
      lastTime = timestamp;
      elapsedTotal += dt;

      const ease = Math.min(1, dt * 5);
      offsetX += (targetOffsetX - offsetX) * ease;
      offsetY += (targetOffsetY - offsetY) * ease;

      if (raysRef.current) {
        raysRef.current.style.transform = `translate3d(${offsetX * 0.4}px, 0, 0)`;
      }

      const isDark = document.documentElement.classList.contains('dark');
      ctx.clearRect(0, 0, width, height);

      for (const p of particles) {
        if (p.kind === 'bubble') {
          p.y -= p.speed * dt;
          if (p.y < -p.radius * 2) {
            p.y = height + p.radius * 2 + Math.random() * 20;
            p.x = Math.random() * width;
          }

          const wobble = Math.sin(elapsedTotal * p.freq + p.phase) * p.amp;
          const px = p.x + wobble + offsetX * p.depthFactor;
          const py = p.y + offsetY * p.depthFactor;

          ctx.beginPath();
          ctx.arc(px, py, p.radius, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(186, 230, 253, 0.12)';
          ctx.fill();
          ctx.lineWidth = 1;
          ctx.strokeStyle = 'rgba(125, 211, 252, 0.55)';
          ctx.stroke();

          if (p.radius >= 3.5) {
            ctx.beginPath();
            ctx.arc(
              px - p.radius * 0.3,
              py - p.radius * 0.3,
              p.radius * 0.28,
              Math.PI * 0.9,
              Math.PI * 1.6,
            );
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
            ctx.lineWidth = Math.max(1, p.radius * 0.12);
            ctx.stroke();
          }
        } else {
          p.y += p.vy * dt;
          p.x += p.vx * dt;

          if (p.y > height + p.radius) {
            p.y = -p.radius;
            p.x = Math.random() * width;
          }
          if (p.x < -p.radius) {
            p.x = width + p.radius;
          } else if (p.x > width + p.radius) {
            p.x = -p.radius;
          }

          const px = p.x + offsetX * p.depthFactor;
          const py = p.y + offsetY * p.depthFactor;

          ctx.beginPath();
          ctx.arc(px, py, p.radius, 0, Math.PI * 2);
          ctx.fillStyle = isDark ? 'rgba(255, 255, 255, 0.35)' : 'rgba(125, 211, 252, 0.4)';
          ctx.fill();
        }
      }

      frameId = requestAnimationFrame(renderFrame);
    }

    function startLoop() {
      if (frameId === null && !document.hidden) {
        lastTime = null;
        frameId = requestAnimationFrame(renderFrame);
      }
    }

    function stopLoop() {
      if (frameId !== null) {
        cancelAnimationFrame(frameId);
        frameId = null;
      }
    }

    function handleVisibilityChange() {
      if (document.hidden) {
        stopLoop();
      } else {
        startLoop();
      }
    }

    document.addEventListener('visibilitychange', handleVisibilityChange);
    startLoop();

    return () => {
      stopLoop();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('resize', updateSize);
      if (hasFinePointer) {
        window.removeEventListener('pointermove', handlePointerMove);
      }
    };
  }, [ambientActive]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-linear-to-b from-white via-sky-50 to-sky-100 dark:from-[#06121f] dark:via-[#082033] dark:to-[#0a2540]"
    >
      <div
        className="absolute inset-0 bg-linear-to-b from-transparent via-sky-200/40 to-sky-300/70 transition-opacity duration-[2000ms] dark:via-[#041322]/50 dark:to-[#020a12]/90"
        style={{ opacity: 'var(--depth, 0)' }}
      />
      {ambientActive && (
        <>
          <div ref={raysRef} className="absolute inset-0">
            {RAYS.map((ray, index) => (
              <div
                key={index}
                className="absolute -top-[10%] h-[120%] w-24 animate-ray bg-linear-to-b from-white/60 to-transparent blur-2xl dark:from-sky-200/10"
                style={{
                  left: ray.left,
                  animationDuration: ray.animationDuration,
                  animationDelay: ray.animationDelay,
                }}
              />
            ))}
          </div>
          <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
        </>
      )}
    </div>
  );
}

export default AmbientBackground;
