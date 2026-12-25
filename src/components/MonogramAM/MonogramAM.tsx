import { useEffect, useId, useRef } from 'react';
import gsap from 'gsap';
import styles from './MonogramAM.module.css';

interface MonogramAMProps {
  size?: number;
  animate?: boolean;
  delay?: number;
  strokeWidth?: number;
  showFrame?: boolean;
  useMaskReveal?: boolean;
  interactive?: boolean;
  className?: string;
  ariaLabel?: string;
  onComplete?: () => void;
}

export function MonogramAM({
  size = 40,
  animate = true,
  delay = 0,
  strokeWidth = 2.1,
  showFrame = false,
  useMaskReveal = false,
  interactive = false,
  className = '',
  ariaLabel = 'Amir Moradsaleh monogram',
  onComplete,
}: MonogramAMProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const rawId = useId();
  const maskId = `am-mask-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg || !animate) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      onCompleteRef.current?.();
      return;
    }

    const paths = Array.from(svg.querySelectorAll<SVGGeometryElement>('[data-draw]'));
    const keystone = svg.querySelector<SVGElement>('[data-keystone]');
    const maskRect = svg.querySelector<SVGRectElement>('[data-mask-rect]');

    const ctx = gsap.context(() => {
      paths.forEach((path) => {
        const length = path.getTotalLength();
        gsap.set(path, {
          strokeDasharray: length,
          strokeDashoffset: length,
        });
      });

      if (keystone) {
        gsap.set(keystone, { opacity: 0, scale: 0.35, transformOrigin: '60px 26px' });
      }

      if (maskRect) {
        gsap.set(maskRect, { attr: { height: 0, y: 120 } });
      }

      const tl = gsap.timeline({
        delay,
        onComplete: () => {
          onCompleteRef.current?.();
        },
      });

      if (maskRect) {
        tl.to(
          maskRect,
          {
            attr: { height: 120, y: 0 },
            duration: 0.85,
            ease: 'power3.inOut',
          },
          0
        );
      }

      tl.to(
        paths,
        {
          strokeDashoffset: 0,
          duration: 0.98,
          ease: 'power3.inOut',
          stagger: 0.065,
        },
        maskRect ? 0.08 : 0
      );

      if (keystone) {
        tl.to(
          keystone,
          {
            opacity: 1,
            scale: 1,
            duration: 0.42,
            ease: 'power2.out',
          },
          '-=0.32'
        );
      }
    }, svg);

    return () => ctx.revert();
  }, [animate, delay, useMaskReveal]);

  return (
    <svg
      ref={svgRef}
      width={size}
      height={size}
      viewBox="0 0 120 120"
      role="img"
      aria-label={ariaLabel}
      className={`${styles.monogram} ${interactive ? styles.interactive : ''} ${className}`}
    >
      {useMaskReveal && (
        <defs>
          <mask id={maskId}>
            <rect
              data-mask-rect
              x="0"
              y="0"
              width="120"
              height="120"
              fill="white"
            />
          </mask>
        </defs>
      )}

      <g mask={useMaskReveal ? `url(#${maskId})` : undefined}>
        {/* Optional fine architectural drafting frame */}
        {showFrame && (
          <>
            <rect
              data-draw
              x="6"
              y="6"
              width="108"
              height="108"
              strokeWidth="0.9"
              className={styles.strokeHairline}
            />
            <line
              data-draw
              x1="60"
              y1="6"
              x2="60"
              y2="18"
              strokeWidth="0.9"
              className={styles.strokeHairline}
            />
            <line
              data-draw
              x1="60"
              y1="102"
              x2="60"
              y2="114"
              strokeWidth="0.9"
              className={styles.strokeHairline}
            />
          </>
        )}

        {/* Structural baseline reference */}
        <line
          data-draw
          x1="18"
          y1="92"
          x2="102"
          y2="92"
          strokeWidth="0.85"
          className={styles.strokeHairline}
        />

        {/* Original intertwined A and M architecture */}
        <path
          data-draw
          d="M22 92 L50 26 L70 72 L90 26 L98 92"
          strokeWidth={strokeWidth}
          className={styles.strokePrimary}
        />

        {/* Inner vertical spine locking the A peak and M valley */}
        <path
          data-draw
          d="M22 92 L30 26 L60 92 L90 26"
          strokeWidth={strokeWidth * 0.62}
          className={styles.strokeHairline}
        />

        {/* Architectural crossbar completing the A counter */}
        <line
          data-draw
          x1="33"
          y1="68"
          x2="62"
          y2="68"
          strokeWidth={strokeWidth * 0.85}
          className={styles.strokePrimary}
        />

        {/* Accent keystone marking the golden miter apex */}
        <rect
          data-keystone
          x="56.5"
          y="22.5"
          width="7"
          height="7"
          transform="rotate(45 60 26)"
          className={styles.keystone}
        />
      </g>
    </svg>
  );
}
