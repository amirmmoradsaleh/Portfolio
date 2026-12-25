import { useEffect, useRef } from 'react';
import type { MutableRefObject } from 'react';
import styles from './GenerativeField.module.css';

interface GenerativeFieldProps {
  /** Normalized blend 0 (obsidian dark) -> 1 (warm off-white parchment) */
  toneProgressRef: MutableRefObject<number>;
  className?: string;
}

/**
 * Subtle HTML5 Canvas API generative architectural field drawing quiet
 * harmonic meridian contours that pause automatically when off-screen.
 */
export function GenerativeField({ toneProgressRef, className = '' }: GenerativeFieldProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let disposed = false;
    let isInView = false;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = parent.clientWidth || 1;
      const h = parent.clientHeight || 1;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    let time = 0;

    const renderFrame = () => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (w <= 0 || h <= 0) return;

      const t = Math.max(0, Math.min(1, toneProgressRef.current));
      ctx.clearRect(0, 0, w, h);

      const r = Math.round(184 + (12 - 184) * t);
      const g = Math.round(166 + (12 - 166) * t);
      const b = Math.round(139 + (12 - 139) * t);
      const alpha = 0.085 + Math.sin(t * Math.PI) * 0.055;

      ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`;
      ctx.lineWidth = 1;

      const lines = 11;
      const cx = w * 0.5;
      const cy = h * 0.5;

      for (let i = 0; i < lines; i++) {
        const norm = (i / (lines - 1)) * 2 - 1;
        const baseRadius = Math.min(w, h) * (0.28 + Math.abs(norm) * 0.34);

        ctx.beginPath();
        const steps = 60;
        for (let s = 0; s <= steps; s++) {
          const angle = (s / steps) * Math.PI * 2;
          const ripple =
            Math.sin(angle * 3 + time * 0.5 + i * 0.45) * 10 +
            Math.cos(angle * 2 - time * 0.3 + t * 2.2) * 8;
          const rx = baseRadius + ripple + norm * w * 0.08;
          const ry = baseRadius * (0.58 + t * 0.14) + ripple * 0.6;
          const x = cx + Math.cos(angle) * rx;
          const y = cy + Math.sin(angle) * ry;
          if (s === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.stroke();
      }
    };

    const tick = () => {
      if (disposed || !isInView) return;
      renderFrame();
      if (!prefersReduced && !document.hidden) {
        time += 0.011;
        rafId = requestAnimationFrame(tick);
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const nowVisible = entries.some((e) => e.isIntersecting);
        if (nowVisible && !isInView) {
          isInView = true;
          renderFrame();
          if (!prefersReduced) rafId = requestAnimationFrame(tick);
        } else if (!nowVisible) {
          isInView = false;
          cancelAnimationFrame(rafId);
        }
      },
      { rootMargin: '120px' }
    );
    observer.observe(canvas);

    return () => {
      disposed = true;
      isInView = false;
      observer.disconnect();
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [toneProgressRef]);

  return <canvas ref={canvasRef} className={`${styles.canvas} ${className}`} aria-hidden="true" />;
}
