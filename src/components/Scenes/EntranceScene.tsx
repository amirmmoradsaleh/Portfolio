import { useCallback, useEffect, useId, useRef } from 'react';
import { ArrowRight } from 'lucide-react';
import gsap from 'gsap';
import { PinnedSequence } from '../../engine/PinnedSequence';
import { useHorizontalEngine } from '../../engine/HorizontalExperience';
import styles from './EntranceScene.module.css';

interface EntranceSceneProps {
  introDone: boolean;
}

export function EntranceScene({ introDone }: EntranceSceneProps) {
  const { navigateToScene } = useHorizontalEngine();
  const rootRef = useRef<HTMLDivElement>(null);
  const archSvgRef = useRef<SVGSVGElement>(null);
  const rawId = useId();
  const clipId = `entrance-clip-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;

  // Play crisp entrance reveal right as the AM monogram curtain completes
  useEffect(() => {
    if (!introDone || !rootRef.current) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      const lines = rootRef.current?.querySelectorAll('[data-entrance-line]');
      const meta = rootRef.current?.querySelectorAll('[data-entrance-meta]');
      const archPaths = archSvgRef.current?.querySelectorAll<SVGGeometryElement>('[data-arch-draw]');
      const clipRect = archSvgRef.current?.querySelector<SVGRectElement>('[data-arch-clip]');

      const tl = gsap.timeline();

      if (lines && lines.length > 0) {
        tl.fromTo(
          lines,
          { yPercent: 108, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 0.92, stagger: 0.1, ease: 'power4.out' },
          0
        );
      }

      if (meta && meta.length > 0) {
        tl.fromTo(
          meta,
          { y: 18, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.72, stagger: 0.08, ease: 'power3.out' },
          0.22
        );
      }

      if (clipRect) {
        tl.fromTo(
          clipRect,
          { attr: { height: 0, y: 420 } },
          { attr: { height: 420, y: 0 }, duration: 1.1, ease: 'power3.inOut' },
          0.08
        );
      }

      if (archPaths && archPaths.length > 0) {
        archPaths.forEach((p) => {
          const len = p.getTotalLength();
          gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
        });
        tl.to(
          archPaths,
          { strokeDashoffset: 0, duration: 1.15, stagger: 0.07, ease: 'power3.inOut' },
          0.1
        );
      }
    }, rootRef);

    return () => ctx.revert();
  }, [introDone]);

  // Brief pinned exit choreography synced strictly to the MasterTimeline
  const buildEntranceExit = useCallback(
    (tl: gsap.core.Timeline, duration: number, sceneEl: HTMLElement) => {
      const line1 = sceneEl.querySelector('[data-exit-line-1]');
      const line2 = sceneEl.querySelector('[data-exit-line-2]');
      const arch = sceneEl.querySelector('[data-exit-arch]');
      const meta = sceneEl.querySelector('[data-exit-meta]');

      if (line1) {
        tl.fromTo(
          line1,
          { x: 0, opacity: 1 },
          { x: -34, opacity: 0.48, duration: duration * 0.9, ease: 'power1.inOut', immediateRender: false },
          0
        );
      }
      if (line2) {
        tl.fromTo(
          line2,
          { x: 0, opacity: 1 },
          { x: 28, opacity: 0.42, duration: duration * 0.9, ease: 'power1.inOut', immediateRender: false },
          0
        );
      }
      if (meta) {
        tl.fromTo(
          meta,
          { y: 0, opacity: 1 },
          { y: -18, opacity: 0.3, duration: duration * 0.72, ease: 'power1.out', immediateRender: false },
          duration * 0.1
        );
      }
      if (arch) {
        tl.fromTo(
          arch,
          { scale: 1, opacity: 1 },
          { scale: 0.94, opacity: 0.45, duration: duration * 0.92, ease: 'power1.inOut', immediateRender: false },
          0
        );
      }
    },
    []
  );

  return (
    <PinnedSequence sceneId="entrance" distanceFactor={0.45} buildTimeline={buildEntranceExit}>
      <div ref={rootRef} className={styles.room}>
        <div className={styles.typeColumn}>
          <div className={styles.topLine} data-entrance-meta>
            <span className={styles.topRule} aria-hidden="true" />
            <span className="type-mono-index">01 · The Entrance</span>
          </div>

          <div className={styles.nameBlock}>
            <h1 className={styles.oversizedTitle}>
              <span className={styles.titleLineWrap}>
                <span
                  className={styles.titleLine}
                  data-entrance-line
                  data-exit-line-1
                  data-pin-animate
                >
                  AMIR
                </span>
              </span>
              <span className={styles.titleLineWrap}>
                <span
                  className={styles.titleLine}
                  data-entrance-line
                  data-exit-line-2
                  data-pin-animate
                >
                  MORADSALEH
                  <span className={styles.accentDot}>.</span>
                </span>
              </span>
            </h1>

            <div className={styles.metaCluster} data-entrance-meta data-exit-meta data-pin-animate>
              <p className={styles.subtitle}>Independent Designer &amp; Developer</p>
              <p className={styles.supporting}>
                Design with intention.
                <br />
                Build with precision.
              </p>
            </div>
          </div>

          <div className={styles.bottomRow} data-entrance-meta>
            <button
              type="button"
              className={styles.scrollIndicator}
              onClick={() => navigateToScene('philosophy')}
              aria-label="Scroll to Philosophy"
            >
              <span>Scroll</span>
              <span className={styles.scrollTrack} aria-hidden="true">
                <span className={styles.scrollRunner} />
              </span>
              <ArrowRight size={13} strokeWidth={1.5} />
            </button>
          </div>
        </div>

        <div className={styles.visualColumn} data-exit-arch data-pin-animate>
          {/* Original architectural drafting SVG composition */}
          <svg
            ref={archSvgRef}
            viewBox="0 0 420 420"
            className={styles.archSvg}
            fill="none"
            role="img"
            aria-label="Minimalist architectural geometric elevation study"
          >
            <defs>
              <clipPath id={clipId}>
                <rect data-arch-clip x="0" y="0" width="420" height="420" />
              </clipPath>
            </defs>

            <g clipPath={`url(#${clipId})`}>
              {/* Outer structural square frame */}
              <rect
                data-arch-draw
                x="34"
                y="34"
                width="352"
                height="352"
                stroke="#F1F0EB"
                strokeOpacity="0.18"
                strokeWidth="1"
              />

              {/* Inner cantilevered rectangle (golden section proportion) */}
              <rect
                data-arch-draw
                x="118"
                y="34"
                width="268"
                height="244"
                stroke="#F1F0EB"
                strokeOpacity="0.34"
                strokeWidth="1"
              />

              {/* Golden-ratio drafting arc */}
              <path
                data-arch-draw
                d="M 118 278 A 196 196 0 0 1 314 82"
                stroke="#B8A68B"
                strokeWidth="1.25"
              />

              {/* Secondary lower quarter-arc */}
              <path
                data-arch-draw
                d="M 34 386 A 244 244 0 0 1 278 142"
                stroke="#F1F0EB"
                strokeOpacity="0.24"
                strokeWidth="0.9"
              />

              {/* Vertical datum & axis hairlines */}
              <line
                data-arch-draw
                x1="278"
                y1="14"
                x2="278"
                y2="406"
                stroke="#F1F0EB"
                strokeOpacity="0.16"
                strokeWidth="0.85"
              />
              <line
                data-arch-draw
                x1="14"
                y1="278"
                x2="406"
                y2="278"
                stroke="#F1F0EB"
                strokeOpacity="0.16"
                strokeWidth="0.85"
              />

              {/* Architectural diagonal elevation sightline */}
              <line
                data-arch-draw
                x1="34"
                y1="386"
                x2="386"
                y2="34"
                stroke="#B8A68B"
                strokeOpacity="0.52"
                strokeWidth="0.95"
              />

              {/* Brass keystone focal square at datum intersection */}
              <rect
                x="273"
                y="273"
                width="10"
                height="10"
                fill="#B8A68B"
                transform="rotate(45 278 278)"
              />

              {/* Quiet drafting tick marks */}
              <line
                data-arch-draw
                x1="34"
                y1="156"
                x2="58"
                y2="156"
                stroke="#B8A68B"
                strokeWidth="1"
              />
              <line
                data-arch-draw
                x1="198"
                y1="386"
                x2="198"
                y2="362"
                stroke="#B8A68B"
                strokeWidth="1"
              />
              <circle
                data-arch-draw
                cx="118"
                cy="278"
                r="4"
                stroke="#F1F0EB"
                strokeWidth="1"
              />
            </g>
          </svg>
        </div>
      </div>
    </PinnedSequence>
  );
}
