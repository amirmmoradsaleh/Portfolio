import { useCallback, useId } from 'react';
import gsap from 'gsap';
import { PinnedSequence } from '../../engine/PinnedSequence';
import { useHorizontalEngine } from '../../engine/HorizontalExperience';
import styles from './ExpertiseUIUXScene.module.css';

const STAGES = [
  { index: '01', label: 'Empty Grid', sub: 0.04 },
  { index: '02', label: 'Wireframe', sub: 0.3 },
  { index: '03', label: 'Components', sub: 0.56 },
  { index: '04', label: 'Polished Interface', sub: 0.9 },
];

export function ExpertiseUIUXScene() {
  const { isReducedMotion, navigateToScene } = useHorizontalEngine();
  const rawId = useId();
  const maskId = `uiux-polish-mask-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;

  const buildSequence = useCallback(
    (tl: gsap.core.Timeline, duration: number, sceneEl: HTMLElement) => {
      const bars = Array.from(sceneEl.querySelectorAll<HTMLElement>('[data-ux-bar]'));
      const rows = Array.from(sceneEl.querySelectorAll<HTMLElement>('[data-ux-row]'));
      const gridLines = Array.from(sceneEl.querySelectorAll<SVGGeometryElement>('[data-ux-grid]'));
      const wireGroup = sceneEl.querySelector<SVGGElement>('[data-ux-wire]');
      const compGroup = sceneEl.querySelector<SVGGElement>('[data-ux-comp]');
      const polishMaskRect = sceneEl.querySelector<SVGRectElement>('[data-ux-mask-rect]');
      const polishGroup = sceneEl.querySelector<SVGGElement>('[data-ux-polish]');
      const seg = duration / 4;

      // Initial resting frame: clean Empty Grid immediately legible on entry
      gridLines.forEach((line) => {
        const len = line.getTotalLength();
        gsap.set(line, { strokeDasharray: len, strokeDashoffset: len * 0.25 });
      });
      if (wireGroup) gsap.set(wireGroup, { opacity: 0, y: 12 });
      if (compGroup) gsap.set(compGroup, { opacity: 0, scale: 0.97, transformOrigin: '260px 190px' });
      if (polishMaskRect) gsap.set(polishMaskRect, { attr: { width: 0 } });
      if (polishGroup) gsap.set(polishGroup, { opacity: 0 });
      gsap.set(bars, { scaleX: 0 });
      gsap.set(bars[0], { scaleX: 0.3 });
      gsap.set(rows[0], { color: '#f1f0eb' });

      // Stage 1: Empty grid lines lock in cleanly
      tl.fromTo(
        gridLines,
        { strokeDashoffset: (i, el) => (el as SVGGeometryElement).getTotalLength() * 0.25 },
        { strokeDashoffset: 0, duration: seg * 0.72, stagger: 0.02, ease: 'power2.out', immediateRender: false },
        0
      );
      tl.fromTo(bars[0], { scaleX: 0.3 }, { scaleX: 1, duration: seg * 0.75, immediateRender: false }, 0);

      // Stage 2: Wireframe geometry enters
      const t2 = seg * 0.85;
      tl.fromTo(rows[0], { color: '#f1f0eb' }, { color: '#8a8a85', duration: seg * 0.14, immediateRender: false }, t2);
      tl.fromTo(bars[0], { scaleX: 1 }, { scaleX: 0, duration: seg * 0.14, immediateRender: false }, t2);
      tl.fromTo(rows[1], { color: '#8a8a85' }, { color: '#f1f0eb', duration: seg * 0.14, immediateRender: false }, t2 + seg * 0.08);
      tl.fromTo(bars[1], { scaleX: 0 }, { scaleX: 1, duration: seg * 0.72, immediateRender: false }, t2 + seg * 0.08);
      if (wireGroup) {
        tl.fromTo(
          wireGroup,
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: seg * 0.55, ease: 'power3.out', immediateRender: false },
          t2
        );
      }

      // Stage 3: Components snap over wireframe
      const t3 = seg * 1.85;
      tl.fromTo(rows[1], { color: '#f1f0eb' }, { color: '#8a8a85', duration: seg * 0.14, immediateRender: false }, t3);
      tl.fromTo(bars[1], { scaleX: 1 }, { scaleX: 0, duration: seg * 0.14, immediateRender: false }, t3);
      tl.fromTo(rows[2], { color: '#8a8a85' }, { color: '#f1f0eb', duration: seg * 0.14, immediateRender: false }, t3 + seg * 0.08);
      tl.fromTo(bars[2], { scaleX: 0 }, { scaleX: 1, duration: seg * 0.72, immediateRender: false }, t3 + seg * 0.08);
      if (wireGroup) {
        tl.fromTo(wireGroup, { opacity: 1 }, { opacity: 0.16, duration: seg * 0.45, immediateRender: false }, t3);
      }
      if (compGroup) {
        tl.fromTo(
          compGroup,
          { opacity: 0, scale: 0.97 },
          { opacity: 1, scale: 1, duration: seg * 0.55, ease: 'power3.out', immediateRender: false },
          t3
        );
      }

      // Stage 4: Polished interface sweeps cleanly across via SVG mask
      const t4 = seg * 2.85;
      tl.fromTo(rows[2], { color: '#f1f0eb' }, { color: '#8a8a85', duration: seg * 0.14, immediateRender: false }, t4);
      tl.fromTo(bars[2], { scaleX: 1 }, { scaleX: 0, duration: seg * 0.14, immediateRender: false }, t4);
      tl.fromTo(rows[3], { color: '#8a8a85' }, { color: '#f1f0eb', duration: seg * 0.14, immediateRender: false }, t4 + seg * 0.08);
      tl.fromTo(bars[3], { scaleX: 0 }, { scaleX: 1, duration: seg * 0.85, immediateRender: false }, t4 + seg * 0.08);
      if (polishGroup) {
        tl.fromTo(polishGroup, { opacity: 0 }, { opacity: 1, duration: seg * 0.18, immediateRender: false }, t4);
      }
      if (polishMaskRect) {
        tl.fromTo(
          polishMaskRect,
          { attr: { width: 0 } },
          { attr: { width: 520 }, duration: seg * 0.78, ease: 'power3.inOut', immediateRender: false },
          t4
        );
      }
      if (compGroup) {
        tl.fromTo(compGroup, { opacity: 1 }, { opacity: 0.12, duration: seg * 0.5, immediateRender: false }, t4 + seg * 0.18);
      }
    },
    []
  );

  return (
    <PinnedSequence sceneId="uiux" distanceFactor={1.95} buildTimeline={buildSequence}>
      <div className={styles.room}>
        <div className={styles.copyCol}>
          <div className={styles.kickerRow}>
            <span className={styles.kickerRule} aria-hidden="true" />
            <span className="type-mono-index">04 · Expertise 01 — UI/UX Design</span>
          </div>

          <div className={styles.headerGroup}>
            <h2 className={styles.heading}>
              Designed around <span className={styles.headingEm}>people.</span>
            </h2>
            <p className={`type-body ${styles.lead}`}>
              Every interface begins as calm spatial order — evolving deliberately from proportion
              and wireframe to reusable components and tactile craft.
            </p>
          </div>

          <div className={styles.stageList} aria-label="UI/UX progression stages">
            {STAGES.map((stage) => (
              <button
                key={stage.index}
                type="button"
                data-ux-row
                data-pin-animate
                className={styles.stageBtn}
                onClick={() => navigateToScene('uiux', stage.sub)}
              >
                <span className="type-mono-index">{stage.index}</span>
                <span className="type-meta">{stage.label}</span>
                <span className={styles.stageBar} data-ux-bar data-pin-animate aria-hidden="true" />
              </button>
            ))}
          </div>
        </div>

        <div className={styles.canvasCol}>
          <div className={styles.stageFrame}>
            <svg
              viewBox="0 0 520 380"
              className={styles.svgCanvas}
              fill="none"
              role="img"
              aria-label="Animated UI/UX transformation from empty grid to wireframe, components, and polished interface"
            >
              <defs>
                <mask id={maskId}>
                  <rect data-ux-mask-rect x="0" y="0" width="520" height="380" fill="white" />
                </mask>
              </defs>

              {/* Layer 1: EMPTY GRID (Swiss 4-column drafting lattice) */}
              <g>
                <rect data-ux-grid x="24" y="24" width="472" height="332" stroke="#F1F0EB" strokeOpacity="0.3" strokeWidth="1" />
                <line data-ux-grid x1="142" y1="24" x2="142" y2="356" stroke="#F1F0EB" strokeOpacity="0.18" strokeWidth="1" />
                <line data-ux-grid x1="260" y1="24" x2="260" y2="356" stroke="#F1F0EB" strokeOpacity="0.18" strokeWidth="1" />
                <line data-ux-grid x1="378" y1="24" x2="378" y2="356" stroke="#F1F0EB" strokeOpacity="0.18" strokeWidth="1" />
                <line data-ux-grid x1="24" y1="84" x2="496" y2="84" stroke="#F1F0EB" strokeOpacity="0.22" strokeWidth="1" />
                <line data-ux-grid x1="24" y1="258" x2="496" y2="258" stroke="#F1F0EB" strokeOpacity="0.22" strokeWidth="1" />
              </g>

              {/* Layer 2: WIREFRAME (low-fidelity layout blocks & cross placeholder) */}
              <g
                data-ux-wire
                data-pin-animate
                style={!isReducedMotion ? { opacity: 0 } : { opacity: 0.14 }}
              >
                {/* Header bar wire */}
                <rect x="44" y="44" width="76" height="16" stroke="#F1F0EB" strokeOpacity="0.45" strokeWidth="1" />
                <line x1="220" y1="52" x2="258" y2="52" stroke="#F1F0EB" strokeOpacity="0.4" strokeWidth="1" />
                <line x1="274" y1="52" x2="312" y2="52" stroke="#F1F0EB" strokeOpacity="0.4" strokeWidth="1" />
                <rect x="414" y="42" width="62" height="20" stroke="#B8A68B" strokeWidth="1" />
                {/* Left copy wire bars */}
                <rect x="44" y="108" width="186" height="18" stroke="#F1F0EB" strokeOpacity="0.5" strokeWidth="1" />
                <rect x="44" y="134" width="150" height="18" stroke="#F1F0EB" strokeOpacity="0.5" strokeWidth="1" />
                <line x1="44" y1="172" x2="210" y2="172" stroke="#8A8A85" strokeWidth="1" />
                <line x1="44" y1="186" x2="188" y2="186" stroke="#8A8A85" strokeWidth="1" />
                <rect x="44" y="210" width="94" height="28" stroke="#B8A68B" strokeWidth="1" />
                {/* Right image frame cross */}
                <rect x="278" y="106" width="198" height="132" stroke="#F1F0EB" strokeOpacity="0.5" strokeWidth="1" />
                <line x1="278" y1="106" x2="476" y2="238" stroke="#F1F0EB" strokeOpacity="0.22" strokeWidth="0.9" />
                <line x1="476" y1="106" x2="278" y2="238" stroke="#F1F0EB" strokeOpacity="0.22" strokeWidth="0.9" />
                {/* Lower 3-column wire cards */}
                <rect x="44" y="278" width="132" height="58" stroke="#F1F0EB" strokeOpacity="0.34" strokeWidth="1" />
                <rect x="194" y="278" width="132" height="58" stroke="#F1F0EB" strokeOpacity="0.34" strokeWidth="1" />
                <rect x="344" y="278" width="132" height="58" stroke="#F1F0EB" strokeOpacity="0.34" strokeWidth="1" />
              </g>

              {/* Layer 3: COMPONENTS (elevated tokens, modular outlines, control states) */}
              <g
                data-ux-comp
                data-pin-animate
                style={!isReducedMotion ? { opacity: 0 } : { opacity: 0 }}
              >
                <rect x="44" y="38" width="432" height="32" fill="#181816" stroke="#F1F0EB" strokeOpacity="0.3" strokeWidth="1" />
                <rect x="408" y="44" width="60" height="20" fill="#B8A68B" fillOpacity="0.22" stroke="#B8A68B" strokeWidth="1" />
                <rect x="44" y="104" width="210" height="138" stroke="#B8A68B" strokeDasharray="3 4" strokeWidth="1" />
                <rect x="56" y="116" width="168" height="22" fill="#F1F0EB" fillOpacity="0.09" />
                <rect x="56" y="146" width="130" height="18" fill="#F1F0EB" fillOpacity="0.06" />
                <rect x="56" y="200" width="98" height="30" fill="#B8A68B" fillOpacity="0.28" stroke="#B8A68B" strokeWidth="1" />
                <rect x="278" y="104" width="198" height="138" fill="#1D1D1B" stroke="#F1F0EB" strokeOpacity="0.4" strokeWidth="1" />
                <circle cx="377" cy="173" r="32" stroke="#B8A68B" strokeWidth="1" />
                <rect x="44" y="276" width="132" height="62" fill="#181816" stroke="#F1F0EB" strokeOpacity="0.28" strokeWidth="1" />
                <rect x="194" y="276" width="132" height="62" fill="#181816" stroke="#B8A68B" strokeOpacity="0.55" strokeWidth="1" />
                <rect x="344" y="276" width="132" height="62" fill="#181816" stroke="#F1F0EB" strokeOpacity="0.28" strokeWidth="1" />
              </g>

              {/* Layer 4: POLISHED INTERFACE (masked editorial reveal) */}
              <g
                data-ux-polish
                data-pin-animate
                mask={!isReducedMotion ? `url(#${maskId})` : undefined}
              >
                <rect x="24" y="24" width="472" height="332" fill="#F1F0EB" />
                {/* Refined top navigation bar */}
                <line x1="44" y1="74" x2="476" y2="74" stroke="#0C0C0C" strokeOpacity="0.14" strokeWidth="1" />
                <rect x="44" y="45" width="14" height="14" fill="#0C0C0C" />
                <rect x="66" y="49" width="54" height="6" fill="#0C0C0C" />
                <rect x="234" y="50" width="28" height="4" fill="#8A8A85" />
                <rect x="276" y="50" width="28" height="4" fill="#8A8A85" />
                <rect x="318" y="50" width="28" height="4" fill="#8A8A85" />
                <rect x="412" y="41" width="64" height="22" fill="#0C0C0C" />
                <rect x="427" y="50" width="34" height="4" fill="#F1F0EB" />

                {/* Polished typography & hierarchy */}
                <text x="44" y="132" fill="#0C0C0C" fontFamily="Inter, Manrope, sans-serif" fontSize="24" fontWeight="500" letterSpacing="-0.03em">
                  Clarity by design.
                </text>
                <text x="44" y="160" fill="#6B5E49" fontFamily="Inter, Manrope, sans-serif" fontSize="15" fontWeight="400">
                  Structured for calm focus.
                </text>
                <rect x="44" y="180" width="178" height="4" fill="#0C0C0C" fillOpacity="0.32" />
                <rect x="44" y="191" width="146" height="4" fill="#0C0C0C" fillOpacity="0.22" />
                <rect x="44" y="212" width="102" height="28" fill="#B8A68B" />
                <text x="64" y="230" fill="#0C0C0C" fontFamily="Manrope, sans-serif" fontSize="10" fontWeight="600" letterSpacing="0.06em">
                  EXPLORE
                </text>

                {/* Architectural hero visual block */}
                <rect x="282" y="102" width="194" height="140" fill="#0C0C0C" />
                <circle cx="379" cy="172" r="42" stroke="#B8A68B" strokeWidth="1.25" />
                <line x1="282" y1="226" x2="476" y2="122" stroke="#F1F0EB" strokeOpacity="0.28" strokeWidth="1" />
                <rect x="373" y="166" width="12" height="12" fill="#B8A68B" transform="rotate(45 379 172)" />

                {/* Balanced bottom cards */}
                <line x1="44" y1="266" x2="476" y2="266" stroke="#0C0C0C" strokeOpacity="0.14" strokeWidth="1" />
                <rect x="44" y="284" width="132" height="52" fill="#E6E3DA" />
                <rect x="58" y="298" width="28" height="3" fill="#6B5E49" />
                <rect x="58" y="310" width="84" height="5" fill="#0C0C0C" />
                <rect x="58" y="321" width="60" height="4" fill="#8A8A85" />

                <rect x="194" y="284" width="132" height="52" fill="#0C0C0C" />
                <rect x="208" y="298" width="28" height="3" fill="#B8A68B" />
                <rect x="208" y="310" width="84" height="5" fill="#F1F0EB" />
                <rect x="208" y="321" width="60" height="4" fill="#8A8A85" />

                <rect x="344" y="284" width="132" height="52" fill="#E6E3DA" />
                <rect x="358" y="298" width="28" height="3" fill="#6B5E49" />
                <rect x="358" y="310" width="84" height="5" fill="#0C0C0C" />
                <rect x="358" y="321" width="60" height="4" fill="#8A8A85" />
              </g>
            </svg>
          </div>
        </div>
      </div>
    </PinnedSequence>
  );
}
