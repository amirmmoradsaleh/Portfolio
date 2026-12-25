import { useCallback } from 'react';
import gsap from 'gsap';
import { PinnedSequence } from '../../engine/PinnedSequence';
import { useHorizontalEngine } from '../../engine/HorizontalExperience';
import styles from './ExpertiseFrontendScene.module.css';

const STAGES = [
  { index: '01', label: 'Component Structure', sub: 0.04 },
  { index: '02', label: 'Layout Assembly', sub: 0.3 },
  { index: '03', label: 'Interface Rendering', sub: 0.56 },
  { index: '04', label: 'Live Interaction', sub: 0.9 },
];

export function ExpertiseFrontendScene() {
  const { isReducedMotion, navigateToScene } = useHorizontalEngine();

  const buildSequence = useCallback(
    (tl: gsap.core.Timeline, duration: number, sceneEl: HTMLElement) => {
      const bars = Array.from(sceneEl.querySelectorAll<HTMLElement>('[data-fe-bar]'));
      const rows = Array.from(sceneEl.querySelectorAll<HTMLElement>('[data-fe-row]'));
      const treeLines = sceneEl.querySelector<SVGGElement>('[data-fe-tree-lines]');
      const nodeHeader = sceneEl.querySelector<SVGGElement>('[data-fe-node-header]');
      const nodeHero = sceneEl.querySelector<SVGGElement>('[data-fe-node-hero]');
      const nodeCardA = sceneEl.querySelector<SVGGElement>('[data-fe-node-a]');
      const nodeCardB = sceneEl.querySelector<SVGGElement>('[data-fe-node-b]');
      const uiDetail = sceneEl.querySelector<SVGGElement>('[data-fe-ui-detail]');
      const activePill = sceneEl.querySelector<SVGRectElement>('[data-fe-active-tab]');
      const drawer = sceneEl.querySelector<SVGGElement>('[data-fe-drawer]');
      const cursor = sceneEl.querySelector<SVGGElement>('[data-fe-cursor]');
      const seg = duration / 4;

      // Stage 1 starting position: exploded React component tree
      if (treeLines) gsap.set(treeLines, { opacity: 1 });
      if (nodeHeader) gsap.set(nodeHeader, { x: 0, y: 0, scale: 1 });
      if (nodeHero) gsap.set(nodeHero, { x: 0, y: 0, scale: 1 });
      if (nodeCardA) gsap.set(nodeCardA, { x: 0, y: 0, scale: 1 });
      if (nodeCardB) gsap.set(nodeCardB, { x: 0, y: 0, scale: 1 });
      if (uiDetail) gsap.set(uiDetail, { opacity: 0 });
      if (drawer) gsap.set(drawer, { opacity: 0, x: 24 });
      if (cursor) gsap.set(cursor, { opacity: 0, x: 140, y: 270 });
      if (activePill) gsap.set(activePill, { x: 0 });
      gsap.set(bars, { scaleX: 0 });
      gsap.set(bars[0], { scaleX: 0.3 });
      gsap.set(rows[0], { color: '#f1f0eb' });

      tl.fromTo(bars[0], { scaleX: 0.3 }, { scaleX: 1, duration: seg * 0.72, immediateRender: false }, 0);

      // Stage 2: Nodes glide from tree hierarchy into actual 2D interface layout slots
      const t2 = seg * 0.85;
      tl.fromTo(rows[0], { color: '#f1f0eb' }, { color: '#8a8a85', duration: seg * 0.14, immediateRender: false }, t2);
      tl.fromTo(bars[0], { scaleX: 1 }, { scaleX: 0, duration: seg * 0.14, immediateRender: false }, t2);
      tl.fromTo(rows[1], { color: '#8a8a85' }, { color: '#f1f0eb', duration: seg * 0.14, immediateRender: false }, t2 + seg * 0.08);
      tl.fromTo(bars[1], { scaleX: 0 }, { scaleX: 1, duration: seg * 0.72, immediateRender: false }, t2 + seg * 0.08);

      if (treeLines) {
        tl.fromTo(treeLines, { opacity: 1 }, { opacity: 0, duration: seg * 0.32, immediateRender: false }, t2);
      }
      if (nodeHeader) {
        tl.fromTo(nodeHeader, { x: 0, y: 0 }, { x: 0, y: -24, duration: seg * 0.65, ease: 'power3.inOut', immediateRender: false }, t2);
      }
      if (nodeHero) {
        tl.fromTo(nodeHero, { x: 0, y: 0 }, { x: -48, y: -12, duration: seg * 0.65, ease: 'power3.inOut', immediateRender: false }, t2);
      }
      if (nodeCardA) {
        tl.fromTo(nodeCardA, { x: 0, y: 0 }, { x: 18, y: 12, duration: seg * 0.65, ease: 'power3.inOut', immediateRender: false }, t2);
      }
      if (nodeCardB) {
        tl.fromTo(nodeCardB, { x: 0, y: 0 }, { x: 56, y: 12, duration: seg * 0.65, ease: 'power3.inOut', immediateRender: false }, t2);
      }

      // Stage 3: Functional interface chrome renders crisply over assembled layout
      const t3 = seg * 1.85;
      tl.fromTo(rows[1], { color: '#f1f0eb' }, { color: '#8a8a85', duration: seg * 0.14, immediateRender: false }, t3);
      tl.fromTo(bars[1], { scaleX: 1 }, { scaleX: 0, duration: seg * 0.14, immediateRender: false }, t3);
      tl.fromTo(rows[2], { color: '#8a8a85' }, { color: '#f1f0eb', duration: seg * 0.14, immediateRender: false }, t3 + seg * 0.08);
      tl.fromTo(bars[2], { scaleX: 0 }, { scaleX: 1, duration: seg * 0.72, immediateRender: false }, t3 + seg * 0.08);
      if (uiDetail) {
        tl.fromTo(uiDetail, { opacity: 0 }, { opacity: 1, duration: seg * 0.55, ease: 'power2.out', immediateRender: false }, t3);
      }

      // Stage 4: Cursor glides, tab indicator shifts, and interactive side panel opens
      const t4 = seg * 2.85;
      tl.fromTo(rows[2], { color: '#f1f0eb' }, { color: '#8a8a85', duration: seg * 0.14, immediateRender: false }, t4);
      tl.fromTo(bars[2], { scaleX: 1 }, { scaleX: 0, duration: seg * 0.14, immediateRender: false }, t4);
      tl.fromTo(rows[3], { color: '#8a8a85' }, { color: '#f1f0eb', duration: seg * 0.14, immediateRender: false }, t4 + seg * 0.08);
      tl.fromTo(bars[3], { scaleX: 0 }, { scaleX: 1, duration: seg * 0.85, immediateRender: false }, t4 + seg * 0.08);

      if (cursor) {
        tl.fromTo(cursor, { opacity: 0, x: 140, y: 270 }, { opacity: 1, x: 256, y: 122, duration: seg * 0.42, ease: 'power2.inOut', immediateRender: false }, t4);
      }
      if (activePill) {
        tl.fromTo(activePill, { x: 0 }, { x: 64, duration: seg * 0.28, ease: 'power3.out', immediateRender: false }, t4 + seg * 0.36);
      }
      if (drawer) {
        tl.fromTo(drawer, { opacity: 0, x: 24 }, { opacity: 1, x: 0, duration: seg * 0.42, ease: 'power3.out', immediateRender: false }, t4 + seg * 0.38);
      }
    },
    []
  );

  return (
    <PinnedSequence sceneId="frontend" distanceFactor={1.95} buildTimeline={buildSequence}>
      <div className={styles.room}>
        <div className={styles.canvasCol}>
          <div className={styles.stageFrame}>
            <svg
              viewBox="0 0 520 380"
              className={styles.svgCanvas}
              fill="none"
              role="img"
              aria-label="Animated frontend architecture transforming from component tree into interactive interface"
            >
              {/* Subtle outer frame */}
              <rect x="24" y="24" width="472" height="332" stroke="#F1F0EB" strokeOpacity="0.16" strokeWidth="1" />

              {/* Hierarchy connectors (fade cleanly as tree becomes spatial layout) */}
              <g data-fe-tree-lines data-pin-animate style={!isReducedMotion ? undefined : { opacity: 0.25 }}>
                <line x1="260" y1="88" x2="260" y2="128" stroke="#B8A68B" strokeWidth="1.15" />
                <line x1="150" y1="128" x2="370" y2="128" stroke="#F1F0EB" strokeOpacity="0.38" strokeWidth="1" />
                <line x1="150" y1="128" x2="150" y2="154" stroke="#F1F0EB" strokeOpacity="0.38" strokeWidth="1" />
                <line x1="370" y1="128" x2="370" y2="154" stroke="#F1F0EB" strokeOpacity="0.38" strokeWidth="1" />
                <line x1="370" y1="226" x2="370" y2="256" stroke="#F1F0EB" strokeOpacity="0.38" strokeWidth="1" />
                <line x1="292" y1="256" x2="414" y2="256" stroke="#F1F0EB" strokeOpacity="0.38" strokeWidth="1" />
                <line x1="292" y1="256" x2="292" y2="274" stroke="#F1F0EB" strokeOpacity="0.38" strokeWidth="1" />
                <line x1="414" y1="256" x2="414" y2="274" stroke="#F1F0EB" strokeOpacity="0.38" strokeWidth="1" />
              </g>

              {/* Moving Component Nodes */}
              <g data-fe-node-header data-pin-animate>
                <rect x="64" y="64" width="392" height="28" fill="#181816" stroke="#B8A68B" strokeWidth="1" />
                <text x="78" y="82" fill="#F1F0EB" fontFamily="IBM Plex Mono, monospace" fontSize="10">
                  Navigation
                </text>
                <circle cx="440" cy="78" r="3" fill="#B8A68B" />
              </g>

              <g data-fe-node-hero data-pin-animate>
                <rect x="92" y="154" width="168" height="92" fill="#151513" stroke="#F1F0EB" strokeOpacity="0.52" strokeWidth="1" />
                <text x="106" y="176" fill="#B8A68B" fontFamily="IBM Plex Mono, monospace" fontSize="10">
                  Viewport
                </text>
                <line x1="106" y1="194" x2="220" y2="194" stroke="#F1F0EB" strokeOpacity="0.3" strokeWidth="1" />
                <line x1="106" y1="208" x2="190" y2="208" stroke="#8A8A85" strokeWidth="1" />
              </g>

              <g data-fe-node-a data-pin-animate>
                <rect x="234" y="274" width="112" height="58" fill="#181816" stroke="#F1F0EB" strokeOpacity="0.36" strokeWidth="1" />
                <text x="248" y="298" fill="#8A8A85" fontFamily="IBM Plex Mono, monospace" fontSize="9.5">
                  Module A
                </text>
              </g>

              <g data-fe-node-b data-pin-animate>
                <rect x="358" y="274" width="102" height="58" fill="#181816" stroke="#F1F0EB" strokeOpacity="0.36" strokeWidth="1" />
                <text x="372" y="298" fill="#8A8A85" fontFamily="IBM Plex Mono, monospace" fontSize="9.5">
                  Module B
                </text>
              </g>

              {/* Stage 3: Functional Interface Layer */}
              <g data-fe-ui-detail data-pin-animate style={!isReducedMotion ? { opacity: 0 } : undefined}>
                <rect x="44" y="102" width="432" height="236" fill="#141413" stroke="#F1F0EB" strokeOpacity="0.38" strokeWidth="1" />
                {/* Segmented interactive tab track */}
                <rect x="64" y="118" width="132" height="22" fill="#0C0C0C" stroke="#F1F0EB" strokeOpacity="0.22" strokeWidth="1" />
                <rect data-fe-active-tab x="66" y="120" width="64" height="18" fill="#B8A68B" />
                <text x="82" y="133" fill="#0C0C0C" fontFamily="IBM Plex Mono, monospace" fontSize="8.5" fontWeight="500">
                  VIEW
                </text>
                <text x="148" y="133" fill="#8A8A85" fontFamily="IBM Plex Mono, monospace" fontSize="8.5">
                  STATE
                </text>

                {/* Live canvas card */}
                <rect x="64" y="156" width="228" height="162" fill="#0C0C0C" stroke="#F1F0EB" strokeOpacity="0.18" strokeWidth="1" />
                <circle cx="178" cy="236" r="44" stroke="#B8A68B" strokeWidth="1.2" />
                <line x1="112" y1="236" x2="244" y2="236" stroke="#F1F0EB" strokeOpacity="0.2" strokeWidth="1" />
                <line x1="178" y1="170" x2="178" y2="302" stroke="#F1F0EB" strokeOpacity="0.2" strokeWidth="1" />
              </g>

              {/* Stage 4: Interactive response drawer */}
              <g data-fe-drawer data-pin-animate style={!isReducedMotion ? { opacity: 0 } : undefined}>
                <rect x="308" y="156" width="148" height="162" fill="#F1F0EB" />
                <rect x="326" y="176" width="44" height="3" fill="#6B5E49" />
                <text x="326" y="204" fill="#0C0C0C" fontFamily="Inter, Manrope, sans-serif" fontSize="16" fontWeight="500" letterSpacing="-0.02em">
                  State updated
                </text>
                <rect x="326" y="220" width="96" height="4" fill="#0C0C0C" fillOpacity="0.28" />
                <rect x="326" y="232" width="76" height="4" fill="#0C0C0C" fillOpacity="0.2" />
                <rect x="326" y="274" width="112" height="26" fill="#0C0C0C" />
                <text x="358" y="291" fill="#F1F0EB" fontFamily="Manrope, sans-serif" fontSize="9.5" fontWeight="500">
                  ACTIVE
                </text>
              </g>

              {/* Minimal precision vector cursor */}
              <g data-fe-cursor data-pin-animate style={!isReducedMotion ? { opacity: 0 } : undefined}>
                <path d="M0 0 L0 18 L5 13.5 L11 19.5 L13.5 17 L7.5 11 L14 10 Z" fill="#F1F0EB" stroke="#0C0C0C" strokeWidth="1.2" />
              </g>
            </svg>
          </div>
        </div>

        <div className={styles.copyCol}>
          <div className={styles.kickerRow}>
            <span className={styles.kickerRule} aria-hidden="true" />
            <span className="type-mono-index">05 · Expertise 02 — Frontend Development</span>
          </div>

          <div className={styles.headerGroup}>
            <h2 className={styles.heading}>
              Ideas made <span className={styles.headingEm}>interactive.</span>
            </h2>
            <p className={`type-body ${styles.lead}`}>
              Component architecture translated faithfully into fluid, responsive interfaces with
              deliberate motion and predictable state.
            </p>
          </div>

          <div className={styles.stageList} aria-label="Frontend engineering stages">
            {STAGES.map((stage) => (
              <button
                key={stage.index}
                type="button"
                data-fe-row
                data-pin-animate
                className={styles.stageBtn}
                onClick={() => navigateToScene('frontend', stage.sub)}
              >
                <span className="type-mono-index">{stage.index}</span>
                <span className="type-meta">{stage.label}</span>
                <span className={styles.stageBar} data-fe-bar data-pin-animate aria-hidden="true" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </PinnedSequence>
  );
}
