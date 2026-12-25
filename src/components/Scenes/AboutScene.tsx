import { useCallback, useId } from 'react';
import gsap from 'gsap';
import { PinnedSequence, useTravelParallax } from '../../engine/PinnedSequence';
import styles from './AboutScene.module.css';

const DISCIPLINES = ['UI/UX Design', 'Frontend Development', 'Backend Engineering'];

export function AboutScene() {
  const rawId = useId();
  const maskTopId = `about-mask-top-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const maskArcId = `about-mask-arc-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;

  // Reveal the architectural arch ONCE while scrolling into the scene (no reload once pinned)
  const buildAboutEntry = useCallback(
    (tl: gsap.core.Timeline, startTime: number, duration: number, sceneEl: HTMLElement) => {
      const revealRect = sceneEl.querySelector<SVGRectElement>('[data-about-reveal-rect]');
      const arcGroup = sceneEl.querySelector<SVGGElement>('[data-about-arc]');
      const horizonLine = sceneEl.querySelector<SVGLineElement>('[data-about-horizon]');

      if (revealRect) {
        gsap.set(revealRect, { attr: { height: 210, y: 290 } });
        tl.fromTo(
          revealRect,
          { attr: { height: 210, y: 290 } },
          { attr: { height: 500, y: 0 }, duration: duration * 0.9, ease: 'power2.out', immediateRender: false },
          startTime
        );
      }

      if (arcGroup) {
        gsap.set(arcGroup, { y: 24, rotation: -6, transformOrigin: '200px 260px' });
        tl.fromTo(
          arcGroup,
          { y: 24, rotation: -6, transformOrigin: '200px 260px' },
          { y: 0, rotation: 0, duration, ease: 'power2.out', immediateRender: false },
          startTime
        );
      }

      if (horizonLine) {
        gsap.set(horizonLine, { scaleX: 0.3, transformOrigin: 'left center' });
        tl.fromTo(
          horizonLine,
          { scaleX: 0.3, transformOrigin: 'left center' },
          { scaleX: 1, duration: duration * 0.85, ease: 'power2.out', immediateRender: false },
          startTime
        );
      }
    },
    []
  );

  useTravelParallax('about', buildAboutEntry);

  const buildAboutSequence = useCallback(
    (tl: gsap.core.Timeline, duration: number, sceneEl: HTMLElement) => {
      const heading = sceneEl.querySelector('[data-about-heading]');
      const paragraphs = Array.from(sceneEl.querySelectorAll<HTMLElement>('[data-about-copy]'));
      const strip = sceneEl.querySelector('[data-about-strip]');

      if (heading) {
        tl.fromTo(
          heading,
          { y: 18, opacity: 0.72 },
          { y: 0, opacity: 1, duration: duration * 0.34, ease: 'power3.out', immediateRender: false },
          0
        );
      }

      paragraphs.forEach((p, idx) => {
        tl.fromTo(
          p,
          { y: 20, opacity: 0.35 },
          { y: 0, opacity: 1, duration: duration * 0.32, ease: 'power2.out', immediateRender: false },
          duration * (0.18 + idx * 0.16)
        );
      });

      if (strip) {
        tl.fromTo(
          strip,
          { y: 14, opacity: 0.3 },
          { y: 0, opacity: 1, duration: duration * 0.28, ease: 'power2.out', immediateRender: false },
          duration * 0.55
        );
      }
    },
    []
  );

  return (
    <PinnedSequence sceneId="about" distanceFactor={1.05} buildTimeline={buildAboutSequence}>
      <div className={styles.room}>
        <div className={styles.graphicCol}>
          {/* Abstract masked architectural portrait study (no fabricated portrait photo) */}
          <div className={styles.abstractFrame}>
            <svg
              viewBox="0 0 400 500"
              className={styles.abstractSvg}
              fill="none"
              role="img"
              aria-label="Abstract architectural geometric composition"
            >
              <defs>
                <mask id={maskTopId}>
                  <rect data-about-reveal-rect x="0" y="0" width="400" height="500" fill="white" />
                </mask>
                <clipPath id={maskArcId}>
                  <path d="M 60 440 L 60 220 A 140 140 0 0 1 340 220 L 340 440 Z" />
                </clipPath>
              </defs>

              {/* Soft warm stone structural backdrop */}
              <rect width="400" height="500" fill="#E6E3DA" />

              {/* Subtle grid coordinates */}
              <line x1="200" y1="0" x2="200" y2="500" stroke="#0C0C0C" strokeOpacity="0.09" strokeWidth="1" />
              <line
                data-about-horizon
                x1="36"
                y1="308"
                x2="364"
                y2="308"
                stroke="#0C0C0C"
                strokeOpacity="0.22"
                strokeWidth="1"
              />

              {/* Masked monumental arch silhouette */}
              <g mask={`url(#${maskTopId})`}>
                <g clipPath={`url(#${maskArcId})`}>
                  <rect x="60" y="80" width="280" height="360" fill="#0C0C0C" />
                  {/* Warm parchment diagonal aperture cutting across obsidian monolith */}
                  <polygon points="188,80 340,80 340,260 112,440 60,440 60,348" fill="#1C1B19" />
                  <g data-about-arc data-pin-animate>
                    <circle cx="200" cy="240" r="96" stroke="#B8A68B" strokeWidth="1.25" />
                    <circle cx="200" cy="240" r="52" stroke="#F1F0EB" strokeOpacity="0.32" strokeWidth="1" />
                    <line x1="104" y1="240" x2="296" y2="240" stroke="#F1F0EB" strokeOpacity="0.18" strokeWidth="0.9" />
                  </g>
                </g>

                {/* Fine brass arch contour floating slightly above the monolith */}
                <path
                  d="M 60 440 L 60 220 A 140 140 0 0 1 340 220 L 340 440"
                  stroke="#B8A68B"
                  strokeWidth="1.2"
                />
              </g>

              {/* Corner keystone diamond */}
              <rect
                x="194"
                y="74"
                width="12"
                height="12"
                fill="#B8A68B"
                transform="rotate(45 200 80)"
              />

              {/* Clean architectural registration ticks */}
              <line x1="40" y1="40" x2="62" y2="40" stroke="#0C0C0C" strokeOpacity="0.4" strokeWidth="1" />
              <line x1="40" y1="40" x2="40" y2="62" stroke="#0C0C0C" strokeOpacity="0.4" strokeWidth="1" />
              <line x1="360" y1="460" x2="338" y2="460" stroke="#0C0C0C" strokeOpacity="0.4" strokeWidth="1" />
              <line x1="360" y1="460" x2="360" y2="438" stroke="#0C0C0C" strokeOpacity="0.4" strokeWidth="1" />
            </svg>
          </div>
        </div>

        <div className={styles.contentCol}>
          <div className={styles.kickerRow}>
            <span className={styles.kickerRule} aria-hidden="true" />
            <span className="type-mono-index">03 · About</span>
          </div>

          <h2 className={styles.heading} data-about-heading data-pin-animate>
            The person behind <span className={styles.headingItalic}>the pixels.</span>
          </h2>

          <div className={styles.copyBlock}>
            <p className={styles.leadCopy} data-about-copy data-pin-animate>
              I am Amir Moradsaleh — a designer and developer focused on creating digital
              experiences where clarity, precision, and engineering come together.
            </p>
            <p className={styles.secondaryCopy} data-about-copy data-pin-animate>
              I move fluidly across interface design, interactive frontend architecture, and the
              systems underneath — shaping products that feel calm on the surface and resilient at
              every layer.
            </p>
          </div>

          <div className={styles.disciplineStrip} data-about-strip data-pin-animate>
            {DISCIPLINES.map((item, idx) => (
              <span
                key={item}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 'var(--space-3)' }}
              >
                {idx > 0 && <span aria-hidden="true">·</span>}
                <span className="type-meta">{item}</span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </PinnedSequence>
  );
}
