import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';
import { FEATURES } from '../../config/features';
import { useLiteMode } from '../../context/useLiteMode';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  decay: number;
  color: string;
}

const COLORS = ['#C49A59', '#F7F0E6', '#F2C9D0'];

/**
 * Glimmer Sparkle Layer:
 * - Soft gold/cream trail ONLY on (hover: hover) and (pointer: fine)
 * - Throttled rAF loop, max ~20 trail particles, hidden over form inputs
 * - Everywhere (including touch): listens for `glimmer:sparkle-burst` on poster tap (~600ms)
 * - Disabled completely under prefers-reduced-motion
 */
export function SparkleLayer() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const prefersReduced = useReducedMotion();
  const { isLite } = useLiteMode();

  useEffect(() => {
    if (!FEATURES.sparkleCursor || prefersReduced || isLite) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const particles: Particle[] = [];
    let rafId = 0;
    let running = false;
    let lastTrailTime = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const startLoop = () => {
      if (running) return;
      running = true;
      const tick = () => {
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
        for (let i = particles.length - 1; i >= 0; i--) {
          const p = particles[i];
          p.x += p.vx;
          p.y += p.vy;
          p.alpha -= p.decay;
          if (p.alpha <= 0) {
            particles.splice(i, 1);
            continue;
          }
          ctx.save();
          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        if (particles.length > 0) {
          rafId = requestAnimationFrame(tick);
        } else {
          running = false;
        }
      };
      rafId = requestAnimationFrame(tick);
    };

    const fineHover = window.matchMedia(
      '(hover: hover) and (pointer: fine)'
    ).matches;

    const onMouseMove = (e: MouseEvent) => {
      if (!fineHover) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest('input, textarea, select')) return;

      const now = performance.now();
      if (now - lastTrailTime < 36) return;
      lastTrailTime = now;

      if (particles.length >= 20) particles.shift();
      particles.push({
        x: e.clientX,
        y: e.clientY,
        vx: (Math.random() - 0.5) * 0.6,
        vy: -0.4 - Math.random() * 0.5,
        size: 1.6 + Math.random() * 1.6,
        alpha: 0.75,
        decay: 0.032,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
      });
      startLoop();
    };

    const onBurst = (e: Event) => {
      const custom = e as CustomEvent<{ x: number; y: number }>;
      const { x, y } = custom.detail ?? { x: 0, y: 0 };
      for (let i = 0; i < 14; i++) {
        const angle = (Math.PI * 2 * i) / 14 + Math.random() * 0.3;
        const speed = 1.4 + Math.random() * 2.2;
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: 2 + Math.random() * 2,
          alpha: 0.95,
          decay: 0.028, // ~600ms lifetime at 60fps
          color: COLORS[i % COLORS.length],
        });
      }
      startLoop();
    };

    window.addEventListener('resize', resize);
    if (fineHover) {
      window.addEventListener('mousemove', onMouseMove, { passive: true });
    }
    window.addEventListener('glimmer:sparkle-burst', onBurst);

    return () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('glimmer:sparkle-burst', onBurst);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [prefersReduced, isLite]);

  if (!FEATURES.sparkleCursor || prefersReduced || isLite) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[65] h-full w-full"
    />
  );
}
