import { useCallback, useId } from 'react';
import gsap from 'gsap';
import { PinnedSequence } from '../../engine/PinnedSequence';
import { useHorizontalEngine } from '../../engine/HorizontalExperience';
import styles from './IdeaToProductScene.module.css';

interface ProductStage {
  index: string;
  label: string;
  heading: string;
  subheading?: string;
  subProgress: number;
  isFinal?: boolean;
}

const STAGES: ProductStage[] = [
  { index: '01', label: 'Idea', heading: 'Every experience begins with a question.', subProgress: 0.03 },
  { index: '02', label: 'Wireframe', heading: 'Complexity becomes structure.', subProgress: 0.17 },
  { index: '03', label: 'Interface', heading: 'Structure becomes experience.', subProgress: 0.31 },
  { index: '04', label: 'Components', heading: 'Design becomes a system.', subProgress: 0.45 },
  { index: '05', label: 'Engineering', heading: 'Systems become functional.', subProgress: 0.6 },
  { index: '06', label: 'Product', heading: 'Ideas become reality.', subProgress: 0.74 },
  {
    index: '07',
    label: 'Synthesis',
    heading: 'Designed to be experienced.',
    subheading: 'Engineered to work.',
    subProgress: 0.92,
    isFinal: true,
  },
];

export function IdeaToProductScene() {
  const { isReducedMotion, navigateToScene } = useHorizontalEngine();
  const rawId = useId();
  const productMaskId = `flagship-mask-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;

  const buildSequence = useCallback(
    (tl: gsap.core.Timeline, duration: number, sceneEl: HTMLElement) => {
      const textItems = Array.from(sceneEl.querySelectorAll<HTMLElement>('[data-ip-text]'));
      const railBars = Array.from(sceneEl.querySelectorAll<HTMLElement>('[data-ip-bar]'));
      const railBtns = Array.from(sceneEl.querySelectorAll<HTMLElement>('[data-ip-rail]'));

      // Single continuous SVG groups sharing center (280, 220)
      const ideaRing = sceneEl.querySelector<SVGGElement>('[data-ip-idea]');
      const wireLayer = sceneEl.querySelector<SVGGElement>('[data-ip-wire]');
      const uiLayer = sceneEl.querySelector<SVGGElement>('[data-ip-interface]');
      const compLeft = sceneEl.querySelector<SVGGElement>('[data-ip-comp-left]');
      const compRight = sceneEl.querySelector<SVGGElement>('[data-ip-comp-right]');
      const compTop = sceneEl.querySelector<SVGGElement>('[data-ip-comp-top]');
      const engLayer = sceneEl.querySelector<SVGGElement>('[data-ip-eng]');
      const engSignals = Array.from(sceneEl.querySelectorAll<SVGLineElement>('[data-ip-signal]'));
      const productMask = sceneEl.querySelector<SVGRectElement>('[data-ip-mask-rect]');
      const productLayer = sceneEl.querySelector<SVGGElement>('[data-ip-product]');
      const coreNode = sceneEl.querySelector<SVGRectElement>('[data-ip-core]');

      const slots = 7;
      const seg = duration / slots;

      // Resting Stage 01: Idea seed visible immediately
      gsap.set(textItems[0], { opacity: 1, y: 0 });
      gsap.set(textItems.slice(1), { opacity: 0, y: 28 });
      gsap.set(railBars, { scaleX: 0 });
      gsap.set(railBars[0], { scaleX: 0.35 });
      gsap.set(railBtns, { color: '#696863' });
      gsap.set(railBtns[0], { color: '#0C0C0C' });

      if (ideaRing) gsap.set(ideaRing, { opacity: 1, scale: 1, transformOrigin: '280px 220px' });
      if (wireLayer) gsap.set(wireLayer, { opacity: 0, scale: 0.88, transformOrigin: '280px 220px' });
      if (uiLayer) gsap.set(uiLayer, { opacity: 0, scale: 0.94, transformOrigin: '280px 220px' });
      if (compLeft) gsap.set(compLeft, { x: 0, y: 0, opacity: 0 });
      if (compRight) gsap.set(compRight, { x: 0, y: 0, opacity: 0 });
      if (compTop) gsap.set(compTop, { y: 0, opacity: 0 });
      if (engLayer) gsap.set(engLayer, { opacity: 0, y: 22 });
      engSignals.forEach((s) => {
        const len = s.getTotalLength();
        gsap.set(s, { strokeDasharray: len, strokeDashoffset: len });
      });
      if (productLayer) gsap.set(productLayer, { opacity: 0 });
      if (productMask) gsap.set(productMask, { attr: { height: 0, y: 440 } });
      if (coreNode) gsap.set(coreNode, { scale: 1, rotation: 45, transformOrigin: '280px 220px' });

      const switchText = (fromIdx: number, toIdx: number, atTime: number) => {
        tl.fromTo(
          textItems[fromIdx],
          { opacity: 1, y: 0 },
          { opacity: 0, y: -24, duration: seg * 0.28, ease: 'power2.in', immediateRender: false },
          atTime
        );
        tl.fromTo(
          textItems[toIdx],
          { opacity: 0, y: 28 },
          { opacity: 1, y: 0, duration: seg * 0.34, ease: 'power3.out', immediateRender: false },
          atTime + seg * 0.16
        );
      };

      const switchRail = (fromIdx: number, toIdx: number, atTime: number) => {
        if (railBars[fromIdx]) {
          tl.fromTo(railBars[fromIdx], { scaleX: 1 }, { scaleX: 0, duration: seg * 0.16, immediateRender: false }, atTime);
          tl.fromTo(railBtns[fromIdx], { color: '#0C0C0C' }, { color: '#696863', duration: seg * 0.16, immediateRender: false }, atTime);
        }
        if (railBars[toIdx]) {
          tl.fromTo(railBars[toIdx], { scaleX: 0 }, { scaleX: 1, duration: seg * 0.72, immediateRender: false }, atTime + seg * 0.1);
          tl.fromTo(railBtns[toIdx], { color: '#696863' }, { color: '#0C0C0C', duration: seg * 0.16, immediateRender: false }, atTime + seg * 0.1);
        }
      };

      // Stage 1 hold
      tl.fromTo(railBars[0], { scaleX: 0.35 }, { scaleX: 1, duration: seg * 0.75, immediateRender: false }, 0);
      if (ideaRing) {
        tl.fromTo(
          ideaRing,
          { rotation: 0 },
          { rotation: 45, duration: seg * 0.85, ease: 'none', immediateRender: false },
          0
        );
      }

      // 1 -> 2: IDEA -> WIREFRAME (circle unfolds into structural grid)
      const t2 = seg * 0.88;
      switchText(0, 1, t2);
      switchRail(0, 1, t2);
      if (ideaRing) {
        tl.fromTo(ideaRing, { opacity: 1, scale: 1 }, { opacity: 0.22, scale: 1.24, duration: seg * 0.55, ease: 'power2.inOut', immediateRender: false }, t2);
      }
      if (wireLayer) {
        tl.fromTo(wireLayer, { opacity: 0, scale: 0.88 }, { opacity: 1, scale: 1, duration: seg * 0.58, ease: 'power3.out', immediateRender: false }, t2);
      }

      // 2 -> 3: WIREFRAME -> INTERFACE (structure gains calm editorial composition)
      const t3 = seg * 1.88;
      switchText(1, 2, t3);
      switchRail(1, 2, t3);
      if (wireLayer) {
        tl.fromTo(wireLayer, { opacity: 1 }, { opacity: 0.18, duration: seg * 0.45, immediateRender: false }, t3);
      }
      if (uiLayer) {
        tl.fromTo(uiLayer, { opacity: 0, scale: 0.94 }, { opacity: 1, scale: 1, duration: seg * 0.58, ease: 'power3.out', immediateRender: false }, t3);
      }

      // 3 -> 4: INTERFACE -> COMPONENTS (modular primitives pull outward into system orbit)
      const t4 = seg * 2.88;
      switchText(2, 3, t4);
      switchRail(2, 3, t4);
      if (uiLayer) {
        tl.fromTo(uiLayer, { opacity: 1, scale: 1 }, { opacity: 0.28, scale: 0.9, duration: seg * 0.52, ease: 'power2.inOut', immediateRender: false }, t4);
      }
      if (compTop) {
        tl.fromTo(compTop, { opacity: 0, y: 12 }, { opacity: 1, y: -18, duration: seg * 0.55, ease: 'power3.out', immediateRender: false }, t4);
      }
      if (compLeft) {
        tl.fromTo(compLeft, { opacity: 0, x: 16 }, { opacity: 1, x: -24, duration: seg * 0.55, ease: 'power3.out', immediateRender: false }, t4);
      }
      if (compRight) {
        tl.fromTo(compRight, { opacity: 0, x: -16 }, { opacity: 1, x: 24, duration: seg * 0.55, ease: 'power3.out', immediateRender: false }, t4);
      }

      // 4 -> 5: COMPONENTS -> ENGINEERING (systems layer draws beneath, signals connect)
      const t5 = seg * 3.88;
      switchText(3, 4, t5);
      switchRail(3, 4, t5);
      if (engLayer) {
        tl.fromTo(engLayer, { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: seg * 0.52, ease: 'power3.out', immediateRender: false }, t5);
      }
      if (engSignals.length > 0) {
        tl.fromTo(
          engSignals,
          { strokeDashoffset: (i, el) => (el as SVGGeometryElement).getTotalLength() },
          { strokeDashoffset: 0, duration: seg * 0.65, stagger: 0.06, ease: 'power2.inOut', immediateRender: false },
          t5 + seg * 0.1
        );
      }

      // 5 -> 6: ENGINEERING -> PRODUCT (all exploded modules lock together + obsidian product reveal)
      const t6 = seg * 4.88;
      switchText(4, 5, t6);
      switchRail(4, 5, t6);
      if (compTop) {
        tl.fromTo(compTop, { y: -18, opacity: 1 }, { y: 0, opacity: 0, duration: seg * 0.45, ease: 'power2.in', immediateRender: false }, t6);
      }
      if (compLeft) {
        tl.fromTo(compLeft, { x: -24, opacity: 1 }, { x: 0, opacity: 0, duration: seg * 0.45, ease: 'power2.in', immediateRender: false }, t6);
      }
      if (compRight) {
        tl.fromTo(compRight, { x: 24, opacity: 1 }, { x: 0, opacity: 0, duration: seg * 0.45, ease: 'power2.in', immediateRender: false }, t6);
      }
      if (productLayer) {
        tl.fromTo(productLayer, { opacity: 0 }, { opacity: 1, duration: seg * 0.2, immediateRender: false }, t6 + seg * 0.06);
      }
      if (productMask) {
        tl.fromTo(productMask, { attr: { height: 0, y: 440 } }, { attr: { height: 440, y: 0 }, duration: seg * 0.72, ease: 'power3.inOut', immediateRender: false }, t6 + seg * 0.06);
      }
      if (coreNode) {
        tl.fromTo(coreNode, { scale: 1, rotation: 45 }, { scale: 1.45, rotation: 225, duration: seg * 0.65, ease: 'power3.out', immediateRender: false }, t6 + seg * 0.12);
      }

      // 6 -> 7: CLOSING FINAL STATEMENT ("Designed to be experienced. Engineered to work.")
      const t7 = seg * 5.88;
      switchText(5, 6, t7);
    },
    []
  );

  return (
    <PinnedSequence sceneId="product" distanceFactor={3.3} buildTimeline={buildSequence}>
      <div className={styles.room}>
        <div className={styles.narrativeCol}>
          <div className={styles.kickerRow}>
            <span className={styles.kickerRule} aria-hidden="true" />
            <span className="type-mono-index">07 · From Idea to Product</span>
          </div>

          <div className={styles.stageTextStack}>
            {STAGES.map((stage, idx) => (
              <div
                key={`${stage.index}-${stage.label}`}
                data-ip-text
                data-pin-animate
                className={styles.stageTextItem}
                style={!isReducedMotion && idx > 0 ? { opacity: 0 } : undefined}
              >
                <span className={`type-mono-index ${styles.stageMeta}`}>
                  {stage.isFinal ? 'Complete Synthesis' : `${stage.index} — ${stage.label}`}
                </span>
                <h2 className={styles.stageHeading}>
                  {stage.heading}
                  {stage.subheading && (
                    <>
                      {' '}
                      <br />
                      <span className={styles.finalEm}>{stage.subheading}</span>
                    </>
                  )}
                </h2>
              </div>
            ))}
          </div>
        </div>

        <div className={styles.visualCol}>
          <div className={styles.canvasBox}>
            {/* ONE continuous evolving SVG composition anchored at (280, 220) */}
            <svg
              viewBox="0 0 560 440"
              className={styles.stageSvg}
              fill="none"
              role="img"
              aria-label="Continuous architectural transformation evolving from idea to wireframe, interface, components, engineering, and final product"
            >
              <defs>
                <mask id={productMaskId}>
                  <rect data-ip-mask-rect x="0" y="0" width="560" height="440" fill="white" />
                </mask>
              </defs>

              {/* Constant subtle crosshair datum */}
              <line x1="280" y1="24" x2="280" y2="416" stroke="#0C0C0C" strokeOpacity="0.08" strokeWidth="1" />
              <line x1="36" y1="220" x2="524" y2="220" stroke="#0C0C0C" strokeOpacity="0.08" strokeWidth="1" />

              {/* 01 · IDEA */}
              <g data-ip-idea data-pin-animate>
                <circle cx="280" cy="220" r="118" stroke="#0C0C0C" strokeOpacity="0.22" strokeWidth="1" strokeDasharray="5 9" />
                <circle cx="280" cy="220" r="68" stroke="#B8A68B" strokeWidth="1.4" />
                <circle cx="280" cy="220" r="24" stroke="#0C0C0C" strokeOpacity="0.45" strokeWidth="1" />
              </g>

              {/* 02 · WIREFRAME */}
              <g data-ip-wire data-pin-animate style={!isReducedMotion ? { opacity: 0 } : { opacity: 0.14 }}>
                <rect x="104" y="84" width="352" height="272" stroke="#0C0C0C" strokeOpacity="0.48" strokeWidth="1.1" />
                <line x1="104" y1="126" x2="456" y2="126" stroke="#0C0C0C" strokeOpacity="0.3" strokeWidth="1" />
                <line x1="244" y1="126" x2="244" y2="356" stroke="#0C0C0C" strokeOpacity="0.24" strokeWidth="1" />
                <rect x="124" y="148" width="98" height="42" stroke="#0C0C0C" strokeOpacity="0.3" strokeWidth="1" />
                <rect x="266" y="148" width="170" height="122" stroke="#0C0C0C" strokeOpacity="0.32" strokeWidth="1" />
                <line x1="266" y1="148" x2="436" y2="270" stroke="#0C0C0C" strokeOpacity="0.16" strokeWidth="0.9" />
                <line x1="436" y1="148" x2="266" y2="270" stroke="#0C0C0C" strokeOpacity="0.16" strokeWidth="0.9" />
                <rect x="124" y="294" width="312" height="42" stroke="#0C0C0C" strokeOpacity="0.26" strokeWidth="1" />
              </g>

              {/* 03 · INTERFACE */}
              <g data-ip-interface data-pin-animate style={!isReducedMotion ? { opacity: 0 } : { opacity: 0 }}>
                <rect x="104" y="84" width="352" height="272" fill="#F1F0EB" stroke="#0C0C0C" strokeOpacity="0.55" strokeWidth="1.2" />
                <rect x="124" y="100" width="44" height="10" fill="#0C0C0C" />
                <rect x="388" y="96" width="48" height="18" fill="#B8A68B" />
                <rect x="124" y="148" width="102" height="14" fill="#0C0C0C" />
                <rect x="124" y="170" width="76" height="8" fill="#6B5E49" />
                <rect x="124" y="192" width="92" height="4" fill="#8A8A85" />
                <rect x="124" y="220" width="74" height="22" fill="#0C0C0C" />
                <rect x="266" y="148" width="170" height="122" fill="#1C1B19" />
                <circle cx="351" cy="209" r="36" stroke="#B8A68B" strokeWidth="1.2" />
              </g>

              {/* 04 · COMPONENTS (exploded modular layer orbiting shared datum) */}
              <g data-ip-comp-top data-pin-animate style={!isReducedMotion ? { opacity: 0 } : { opacity: 0 }}>
                <rect x="124" y="64" width="312" height="32" fill="#F1F0EB" stroke="#0C0C0C" strokeWidth="1.2" />
                <rect x="138" y="75" width="36" height="10" fill="#0C0C0C" />
                <rect x="378" y="72" width="44" height="16" fill="#B8A68B" />
              </g>
              <g data-ip-comp-left data-pin-animate style={!isReducedMotion ? { opacity: 0 } : { opacity: 0 }}>
                <rect x="86" y="138" width="136" height="148" fill="#F1F0EB" stroke="#6B5E49" strokeWidth="1.2" />
                <rect x="102" y="158" width="92" height="10" fill="#0C0C0C" />
                <rect x="102" y="178" width="74" height="5" fill="#8A8A85" />
                <rect x="102" y="242" width="68" height="24" fill="#B8A68B" />
              </g>
              <g data-ip-comp-right data-pin-animate style={!isReducedMotion ? { opacity: 0 } : { opacity: 0 }}>
                <rect x="266" y="138" width="194" height="148" fill="#0C0C0C" stroke="#0C0C0C" strokeWidth="1.2" />
                <circle cx="363" cy="212" r="42" stroke="#B8A68B" strokeWidth="1.25" />
              </g>

              {/* 05 · ENGINEERING (underlying schematic buses & nodes) */}
              <g data-ip-eng data-pin-animate style={!isReducedMotion ? { opacity: 0 } : { opacity: 0 }}>
                <rect x="134" y="330" width="292" height="50" fill="#0C0C0C" />
                <circle cx="174" cy="355" r="5" stroke="#B8A68B" strokeWidth="1.2" />
                <circle cx="280" cy="355" r="5" fill="#B8A68B" />
                <circle cx="386" cy="355" r="5" stroke="#F1F0EB" strokeWidth="1.2" />
                <line data-ip-signal x1="179" y1="355" x2="275" y2="355" stroke="#B8A68B" strokeWidth="1.25" />
                <line data-ip-signal x1="285" y1="355" x2="381" y2="355" stroke="#F1F0EB" strokeWidth="1.25" />
                <line data-ip-signal x1="280" y1="292" x2="280" y2="350" stroke="#B8A68B" strokeWidth="1.25" />
              </g>

              {/* 06 · FINAL FINISHED PRODUCT (masked convergence) */}
              <g
                data-ip-product
                data-pin-animate
                mask={!isReducedMotion ? `url(#${productMaskId})` : undefined}
              >
                <rect x="100" y="80" width="360" height="280" fill="#0C0C0C" />
                <rect x="100" y="80" width="360" height="280" stroke="#B8A68B" strokeWidth="1.5" />
                {/* Refined product chrome */}
                <line x1="126" y1="126" x2="434" y2="126" stroke="#F1F0EB" strokeOpacity="0.16" strokeWidth="1" />
                <rect x="126" y="100" width="12" height="12" fill="#B8A68B" />
                <rect x="148" y="104" width="54" height="4" fill="#F1F0EB" />
                <rect x="382" y="96" width="52" height="20" fill="#B8A68B" />

                <text x="126" y="192" fill="#F1F0EB" fontFamily="Inter, Manrope, sans-serif" fontSize="24" fontWeight="400" letterSpacing="-0.025em">
                  Built to endure.
                </text>
                <text x="126" y="220" fill="#B8A68B" fontFamily="Inter, Manrope, sans-serif" fontSize="15" fontWeight="400">
                  Precision in every frame.
                </text>

                <rect x="126" y="246" width="164" height="4" fill="#F1F0EB" fillOpacity="0.32" />
                <rect x="126" y="258" width="132" height="4" fill="#F1F0EB" fillOpacity="0.2" />
                <rect x="126" y="294" width="308" height="38" fill="#181816" stroke="#F1F0EB" strokeOpacity="0.14" strokeWidth="1" />
                <rect x="144" y="311" width="96" height="4" fill="#B8A68B" />
                <rect x="374" y="311" width="40" height="4" fill="#F1F0EB" fillOpacity="0.5" />

                <circle cx="386" cy="200" r="34" stroke="#B8A68B" strokeOpacity="0.65" strokeWidth="1.2" />
              </g>

              {/* Constant central keystone diamond anchoring every stage */}
              <rect
                data-ip-core
                x="273"
                y="213"
                width="14"
                height="14"
                fill="#B8A68B"
                transform="rotate(45 280 220)"
              />
            </svg>
          </div>
        </div>

        <div className={styles.rail} aria-label="Idea to Product progression">
          {STAGES.slice(0, 6).map((stage) => (
            <button
              key={stage.index}
              type="button"
              data-ip-rail
              data-pin-animate
              className={styles.railBtn}
              onClick={() => navigateToScene('product', stage.subProgress)}
            >
              <span className={styles.railBar} data-ip-bar data-pin-animate aria-hidden="true" />
              <span className="type-mono-index">{stage.index}</span>
              <span className="type-meta" style={{ fontWeight: 600 }}>
                {stage.label}
              </span>
            </button>
          ))}
        </div>
      </div>
    </PinnedSequence>
  );
}
