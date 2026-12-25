import { useCallback } from 'react';
import gsap from 'gsap';
import { PinnedSequence } from '../../engine/PinnedSequence';
import { useHorizontalEngine } from '../../engine/HorizontalExperience';
import styles from './PhilosophyScene.module.css';

const STEPS = [
  {
    index: '01',
    label: 'Design',
    statement: 'I design experiences.',
    emphasis: '',
    subProgress: 0.04,
  },
  {
    index: '02',
    label: 'Interface',
    statement: 'I build interfaces.',
    emphasis: '',
    subProgress: 0.32,
  },
  {
    index: '03',
    label: 'Systems',
    statement: 'I engineer systems.',
    emphasis: '',
    subProgress: 0.58,
  },
  {
    index: '04',
    label: 'Synthesis',
    statement: 'And connect them into',
    emphasis: 'one seamless product.',
    subProgress: 0.92,
  },
];

export function PhilosophyScene() {
  const { isReducedMotion, navigateToScene } = useHorizontalEngine();

  const buildPhilosophyTimeline = useCallback(
    (tl: gsap.core.Timeline, duration: number, sceneEl: HTMLElement) => {
      const statements = Array.from(
        sceneEl.querySelectorAll<HTMLElement>('[data-phil-statement]')
      );
      const bars = Array.from(sceneEl.querySelectorAll<HTMLElement>('[data-phil-bar]'));

      // Geometric transformation SVG layers
      const designLayer = sceneEl.querySelector<SVGGElement>('[data-geo-design]');
      const interfaceLayer = sceneEl.querySelector<SVGGElement>('[data-geo-interface]');
      const systemLayer = sceneEl.querySelector<SVGGElement>('[data-geo-system]');
      const coreDiamond = sceneEl.querySelector<SVGRectElement>('[data-geo-core]');
      const outerCompass = sceneEl.querySelector<SVGCircleElement>('[data-geo-compass]');

      if (statements.length < 4) return;

      const seg = duration / 4;

      // Initial resting state as scene aligns (Step 01 visible immediately)
      gsap.set(statements[0], { opacity: 1, y: 0 });
      gsap.set(statements.slice(1), { opacity: 0, y: 40 });
      gsap.set(bars, { scaleX: 0 });
      gsap.set(bars[0], { scaleX: 0.25 });

      if (designLayer) gsap.set(designLayer, { opacity: 1, scale: 1, rotation: 0, transformOrigin: '210px 210px' });
      if (interfaceLayer) gsap.set(interfaceLayer, { opacity: 0, scale: 0.84, rotation: -12, transformOrigin: '210px 210px' });
      if (systemLayer) gsap.set(systemLayer, { opacity: 0, scale: 0.82, rotation: 15, transformOrigin: '210px 210px' });
      if (coreDiamond) gsap.set(coreDiamond, { scale: 0.85, rotation: 45, transformOrigin: '210px 210px' });
      if (outerCompass) gsap.set(outerCompass, { rotation: 0, transformOrigin: '210px 210px' });

      // Continuous subtle compass drift across entire pinned segment
      if (outerCompass) {
        tl.fromTo(
          outerCompass,
          { rotation: 0 },
          { rotation: 135, duration, ease: 'none', immediateRender: false },
          0
        );
      }

      // STEP 1 -> 2 (Design -> Interfaces)
      tl.fromTo(bars[0], { scaleX: 0.25 }, { scaleX: 1, duration: seg * 0.72, immediateRender: false }, 0);
      const t1 = seg * 0.76;
      tl.fromTo(statements[0], { opacity: 1, y: 0 }, { opacity: 0, y: -34, duration: seg * 0.26, ease: 'power2.in', immediateRender: false }, t1);
      tl.fromTo(statements[1], { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: seg * 0.28, ease: 'power3.out', immediateRender: false }, t1 + seg * 0.18);
      tl.fromTo(bars[1], { scaleX: 0 }, { scaleX: 1, duration: seg * 0.68, immediateRender: false }, t1 + seg * 0.22);

      if (designLayer) {
        tl.fromTo(
          designLayer,
          { opacity: 1, scale: 1, rotation: 0 },
          { opacity: 0.16, scale: 0.76, rotation: 45, duration: seg * 0.45, ease: 'power2.inOut', immediateRender: false },
          t1
        );
      }
      if (interfaceLayer) {
        tl.fromTo(
          interfaceLayer,
          { opacity: 0, scale: 0.84, rotation: -12 },
          { opacity: 1, scale: 1, rotation: 0, duration: seg * 0.46, ease: 'power3.out', immediateRender: false },
          t1 + seg * 0.08
        );
      }

      // STEP 2 -> 3 (Interfaces -> Systems)
      const t2 = seg * 1.76;
      tl.fromTo(statements[1], { opacity: 1, y: 0 }, { opacity: 0, y: -34, duration: seg * 0.26, ease: 'power2.in', immediateRender: false }, t2);
      tl.fromTo(statements[2], { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: seg * 0.28, ease: 'power3.out', immediateRender: false }, t2 + seg * 0.18);
      tl.fromTo(bars[2], { scaleX: 0 }, { scaleX: 1, duration: seg * 0.68, immediateRender: false }, t2 + seg * 0.22);

      if (interfaceLayer) {
        tl.fromTo(
          interfaceLayer,
          { opacity: 1, scale: 1, rotation: 0 },
          { opacity: 0.18, scale: 0.78, rotation: 18, duration: seg * 0.45, ease: 'power2.inOut', immediateRender: false },
          t2
        );
      }
      if (systemLayer) {
        tl.fromTo(
          systemLayer,
          { opacity: 0, scale: 0.82, rotation: 15 },
          { opacity: 1, scale: 1, rotation: 0, duration: seg * 0.46, ease: 'power3.out', immediateRender: false },
          t2 + seg * 0.08
        );
      }

      // STEP 3 -> 4 (Synthesis: all three geometric disciplines lock together)
      const t3 = seg * 2.76;
      tl.fromTo(statements[2], { opacity: 1, y: 0 }, { opacity: 0, y: -34, duration: seg * 0.26, ease: 'power2.in', immediateRender: false }, t3);
      tl.fromTo(statements[3], { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: seg * 0.3, ease: 'power3.out', immediateRender: false }, t3 + seg * 0.18);
      tl.fromTo(bars[3], { scaleX: 0 }, { scaleX: 1, duration: seg * 0.85, immediateRender: false }, t3 + seg * 0.16);

      if (designLayer) {
        tl.fromTo(
          designLayer,
          { opacity: 0.16, scale: 0.76, rotation: 45 },
          { opacity: 0.88, scale: 0.94, rotation: 0, duration: seg * 0.56, ease: 'power3.inOut', immediateRender: false },
          t3
        );
      }
      if (interfaceLayer) {
        tl.fromTo(
          interfaceLayer,
          { opacity: 0.18, scale: 0.78, rotation: 18 },
          { opacity: 0.76, scale: 0.9, rotation: 0, duration: seg * 0.56, ease: 'power3.inOut', immediateRender: false },
          t3 + seg * 0.04
        );
      }
      if (systemLayer) {
        tl.fromTo(
          systemLayer,
          { opacity: 1, scale: 1, rotation: 0 },
          { opacity: 0.92, scale: 0.96, rotation: 0, duration: seg * 0.56, ease: 'power3.inOut', immediateRender: false },
          t3
        );
      }
      if (coreDiamond) {
        tl.fromTo(
          coreDiamond,
          { scale: 0.85, rotation: 45 },
          { scale: 1.4, rotation: 225, duration: seg * 0.58, ease: 'power3.out', immediateRender: false },
          t3
        );
      }
    },
    []
  );

  return (
    <PinnedSequence
      sceneId="philosophy"
      distanceFactor={2.35}
      buildTimeline={buildPhilosophyTimeline}
    >
      <div className={styles.room}>
        <div className={styles.statementCol}>
          <div className={styles.kickerRow}>
            <span className={styles.kickerRule} aria-hidden="true" />
            <span className="type-mono-index">02 · Philosophy</span>
          </div>

          <div className={styles.statementStage}>
            {STEPS.map((step, idx) => (
              <div
                key={step.index}
                data-phil-statement
                data-pin-animate
                className={styles.statementItem}
                style={!isReducedMotion && idx > 0 ? { opacity: 0 } : undefined}
              >
                <span className={`type-mono-index ${styles.statementIndex}`}>
                  {step.index} — {step.label}
                </span>
                <h2 className={styles.statementText}>
                  {step.statement}
                  {step.emphasis && (
                    <>
                      {' '}
                      <br />
                      <span className={styles.statementEm}>{step.emphasis}</span>
                    </>
                  )}
                </h2>
              </div>
            ))}
          </div>

          <div className={styles.stepMarkers} aria-label="Philosophy progression">
            {STEPS.map((step) => (
              <button
                key={step.index}
                type="button"
                className={styles.stepBtn}
                onClick={() => navigateToScene('philosophy', step.subProgress)}
              >
                <span className={styles.stepBar} data-phil-bar data-pin-animate aria-hidden="true" />
                <span className="type-mono-index">{step.index}</span>
                <span className="type-meta">{step.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className={styles.graphicCol}>
          {/* Continuous geometric SVG morph representing Design -> Interfaces -> Systems -> Unified */}
          <svg
            viewBox="0 0 420 420"
            className={styles.morphSvg}
            fill="none"
            role="img"
            aria-label="Geometric transformation connecting design, interfaces, and software systems"
          >
            {/* Constant outer orbital reference ring */}
            <circle
              data-geo-compass
              cx="210"
              cy="210"
              r="186"
              stroke="#F1F0EB"
              strokeOpacity="0.16"
              strokeWidth="1"
              strokeDasharray="6 10"
            />

            {/* Layer 1: DESIGN (Golden ratio harmonic circles & compass arcs) */}
            <g data-geo-design data-pin-animate>
              <circle cx="210" cy="210" r="144" stroke="#B8A68B" strokeWidth="1.25" />
              <circle cx="210" cy="210" r="90" stroke="#F1F0EB" strokeOpacity="0.55" strokeWidth="1" />
              <circle cx="210" cy="120" r="54" stroke="#B8A68B" strokeOpacity="0.48" strokeWidth="0.9" />
              <line x1="210" y1="42" x2="210" y2="378" stroke="#F1F0EB" strokeOpacity="0.22" strokeWidth="0.85" />
              <line x1="42" y1="210" x2="378" y2="210" stroke="#F1F0EB" strokeOpacity="0.22" strokeWidth="0.85" />
              <circle cx="210" cy="66" r="3.5" fill="#B8A68B" />
            </g>

            {/* Layer 2: INTERFACES (Modular Swiss viewport grid & layout planes) */}
            <g
              data-geo-interface
              data-pin-animate
              style={!isReducedMotion ? { opacity: 0 } : undefined}
            >
              <rect x="86" y="106" width="248" height="208" stroke="#F1F0EB" strokeWidth="1.25" />
              <line x1="86" y1="142" x2="334" y2="142" stroke="#F1F0EB" strokeOpacity="0.48" strokeWidth="1" />
              <line x1="168" y1="142" x2="168" y2="314" stroke="#F1F0EB" strokeOpacity="0.34" strokeWidth="0.9" />
              <line x1="252" y1="142" x2="252" y2="314" stroke="#F1F0EB" strokeOpacity="0.34" strokeWidth="0.9" />
              <rect x="104" y="160" width="46" height="68" stroke="#B8A68B" strokeWidth="1" />
              <rect x="184" y="160" width="132" height="132" stroke="#B8A68B" strokeOpacity="0.65" strokeWidth="1" />
              <line x1="104" y1="124" x2="148" y2="124" stroke="#B8A68B" strokeWidth="1.2" />
            </g>

            {/* Layer 3: SOFTWARE SYSTEMS (Hexagonal node architecture & orthogonal data buses) */}
            <g
              data-geo-system
              data-pin-animate
              style={!isReducedMotion ? { opacity: 0 } : undefined}
            >
              <polygon
                points="210,82 321,146 321,274 210,338 99,274 99,146"
                stroke="#F1F0EB"
                strokeOpacity="0.58"
                strokeWidth="1.15"
              />
              {/* Orthogonal connectors from center to outer nodes */}
              <line x1="210" y1="210" x2="210" y2="82" stroke="#B8A68B" strokeWidth="1" />
              <line x1="210" y1="210" x2="321" y2="146" stroke="#B8A68B" strokeWidth="1" />
              <line x1="210" y1="210" x2="321" y2="274" stroke="#B8A68B" strokeWidth="1" />
              <line x1="210" y1="210" x2="210" y2="338" stroke="#B8A68B" strokeWidth="1" />
              <line x1="210" y1="210" x2="99" y2="274" stroke="#B8A68B" strokeWidth="1" />
              <line x1="210" y1="210" x2="99" y2="146" stroke="#B8A68B" strokeWidth="1" />
              {/* Outer system nodes */}
              <circle cx="210" cy="82" r="5.5" fill="#0C0C0C" stroke="#F1F0EB" strokeWidth="1.3" />
              <circle cx="321" cy="146" r="5.5" fill="#0C0C0C" stroke="#F1F0EB" strokeWidth="1.3" />
              <circle cx="321" cy="274" r="5.5" fill="#0C0C0C" stroke="#F1F0EB" strokeWidth="1.3" />
              <circle cx="210" cy="338" r="5.5" fill="#0C0C0C" stroke="#F1F0EB" strokeWidth="1.3" />
              <circle cx="99" cy="274" r="5.5" fill="#0C0C0C" stroke="#F1F0EB" strokeWidth="1.3" />
              <circle cx="99" cy="146" r="5.5" fill="#0C0C0C" stroke="#F1F0EB" strokeWidth="1.3" />
            </g>

            {/* Shared central keystone locking all three stages */}
            <rect
              data-geo-core
              x="202"
              y="202"
              width="16"
              height="16"
              fill="#B8A68B"
              transform="rotate(45 210 210)"
            />
          </svg>
        </div>
      </div>
    </PinnedSequence>
  );
}
