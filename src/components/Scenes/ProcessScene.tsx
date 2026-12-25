import { useCallback, useEffect, useState } from 'react';
import gsap from 'gsap';
import { PROCESS_STAGES } from '../../data/portfolio';
import { PinnedSequence } from '../../engine/PinnedSequence';
import styles from './ProcessScene.module.css';

// Original minimalist architectural symbol for each process phase
function ProcessGlyph({ index, cx, cy }: { index: number; cx: number; cy: number }) {
  switch (index) {
    case 0: // Discover — optical aperture circle
      return (
        <g>
          <circle cx={cx} cy={cy} r="20" stroke="#F1F0EB" strokeOpacity="0.45" strokeWidth="1" />
          <circle cx={cx} cy={cy} r="6" fill="#B8A68B" />
        </g>
      );
    case 1: // Define — axis crosshair
      return (
        <g>
          <circle cx={cx} cy={cy} r="18" stroke="#F1F0EB" strokeOpacity="0.45" strokeWidth="1" />
          <line x1={cx - 26} y1={cy} x2={cx + 26} y2={cy} stroke="#B8A68B" strokeWidth="1" />
          <line x1={cx} y1={cy - 26} x2={cx} y2={cy + 26} stroke="#B8A68B" strokeWidth="1" />
        </g>
      );
    case 2: // Design — golden section rectangle
      return (
        <g>
          <rect x={cx - 22} y={cy - 14} width="44" height="28" stroke="#F1F0EB" strokeOpacity="0.55" strokeWidth="1" />
          <line x1={cx + 5} y1={cy - 14} x2={cx + 5} y2={cy + 14} stroke="#B8A68B" strokeWidth="1" />
        </g>
      );
    case 3: // Develop — structured bracket module
      return (
        <g>
          <path d={`M ${cx - 12} ${cy - 16} L ${cx - 22} ${cy} L ${cx - 12} ${cy + 16}`} stroke="#F1F0EB" strokeOpacity="0.6" strokeWidth="1.2" />
          <path d={`M ${cx + 12} ${cy - 16} L ${cx + 22} ${cy} L ${cx + 12} ${cy + 16}`} stroke="#F1F0EB" strokeOpacity="0.6" strokeWidth="1.2" />
          <line x1={cx - 4} y1={cy + 14} x2={cx + 4} y2={cy - 14} stroke="#B8A68B" strokeWidth="1.2" />
        </g>
      );
    case 4: // Refine — calibration dial arc
      return (
        <g>
          <path d={`M ${cx - 20} ${cy + 10} A 22 22 0 1 1 ${cx + 20} ${cy + 10}`} stroke="#F1F0EB" strokeOpacity="0.55" strokeWidth="1" />
          <line x1={cx} y1={cy + 6} x2={cx + 12} y2={cy - 10} stroke="#B8A68B" strokeWidth="1.4" />
          <circle cx={cx} cy={cy + 6} r="3" fill="#B8A68B" />
        </g>
      );
    default: // Deliver — locked diamond keystone
      return (
        <g>
          <rect
            x={cx - 14}
            y={cy - 14}
            width="28"
            height="28"
            stroke="#F1F0EB"
            strokeOpacity="0.55"
            strokeWidth="1"
            transform={`rotate(45 ${cx} ${cy})`}
          />
          <rect
            x={cx - 6}
            y={cy - 6}
            width="12"
            height="12"
            fill="#B8A68B"
            transform={`rotate(45 ${cx} ${cy})`}
          />
        </g>
      );
  }
}

function wrapLines(text: string, maxChars: number): [string, string] {
  const words = text.split(' ');
  let line1 = '';
  let line2 = '';
  for (const word of words) {
    if ((line1 + (line1 ? ' ' : '') + word).length <= maxChars && !line2) {
      line1 = line1 ? `${line1} ${word}` : word;
    } else {
      line2 = line2 ? `${line2} ${word}` : word;
    }
  }
  return [line1, line2];
}

const MOBILE_PATH =
  'M 30 48 C 44 74, 16 98, 30 124 S 16 174, 30 200 S 44 250, 30 276 S 16 326, 30 352 S 44 402, 30 428';

export function ProcessScene() {
  const [isMobileLayout, setIsMobileLayout] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 1023px)').matches : false
  );

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 1023px)');
    const onChange = () => setIsMobileLayout(mq.matches);
    onChange();
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const buildSequence = useCallback(
    (tl: gsap.core.Timeline, duration: number, sceneEl: HTMLElement) => {
      const path = sceneEl.querySelector<SVGPathElement>('[data-proc-path]');
      const glyphs = Array.from(sceneEl.querySelectorAll<SVGGElement>('[data-proc-glyph]'));
      const cards = Array.from(sceneEl.querySelectorAll<HTMLElement | SVGGElement>('[data-proc-card]'));

      if (path) {
        const len = path.getTotalLength();
        gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
        tl.fromTo(
          path,
          { strokeDashoffset: len },
          { strokeDashoffset: 0, duration: duration * 0.92, ease: 'none', immediateRender: false },
          0
        );
      }

      const step = duration / 6;
      cards.forEach((card, idx) => {
        tl.fromTo(
          card,
          { opacity: idx === 0 ? 0.78 : 0.22, y: isMobileLayout ? 10 : 20 },
          { opacity: 1, y: 0, duration: step * 0.65, ease: 'power3.out', immediateRender: false },
          idx * step * 0.85
        );
      });

      glyphs.forEach((g, idx) => {
        const origin = isMobileLayout
          ? `30px ${48 + idx * 76}px`
          : `${100 + idx * 200}px 70px`;
        tl.fromTo(
          g,
          { opacity: idx === 0 ? 0.88 : 0.24, scale: 0.88, transformOrigin: origin },
          { opacity: 1, scale: 1, duration: step * 0.58, ease: 'power3.out', immediateRender: false },
          idx * step * 0.85
        );
      });
    },
    [isMobileLayout]
  );

  return (
    <PinnedSequence sceneId="process" distanceFactor={1.45} buildTimeline={buildSequence}>
      <div className={styles.room}>
        <div className={styles.headerRow}>
          <div>
            <div className={styles.kickerRow}>
              <span className={styles.kickerRule} aria-hidden="true" />
              <span className="type-mono-index">10 · My Process</span>
            </div>
            <h2 className={styles.heading}>
              From first question <span className={styles.headingEm}>to delivery.</span>
            </h2>
          </div>
          <span className={`type-mono-index ${styles.footerHint}`}>
            Discover → Define → Design → Develop → Refine → Deliver
          </span>
        </div>

        <div className={styles.trackWrap}>
          {isMobileLayout ? (
            <svg
              viewBox="0 0 340 480"
              className={styles.pathSvg}
              fill="none"
              role="img"
              aria-label="Continuous vertical process path connecting Discover, Define, Design, Develop, Refine, and Deliver"
            >
              {/* Quiet dashed vertical spine */}
              <path
                d={MOBILE_PATH}
                stroke="#F1F0EB"
                strokeOpacity="0.14"
                strokeWidth="1"
                strokeDasharray="4 6"
              />
              {/* Progressively scrubbed warm brass path */}
              <path
                data-proc-path
                data-pin-animate
                d={MOBILE_PATH}
                stroke="#B8A68B"
                strokeWidth="1.6"
              />

              {PROCESS_STAGES.map((stage, idx) => {
                const y = 48 + idx * 76;
                const [line1, line2] = wrapLines(stage.description, 42);
                return (
                  <g key={stage.index}>
                    {/* Horizontal tick from path node into card */}
                    <line
                      x1="46"
                      y1={y}
                      x2="58"
                      y2={y}
                      stroke="#F1F0EB"
                      strokeOpacity="0.24"
                      strokeWidth="1"
                    />

                    {/* Glyph node with opaque obsidian disc so path passes cleanly underneath */}
                    <g data-proc-glyph data-pin-animate>
                      <circle
                        cx="30"
                        cy={y}
                        r="19"
                        fill="#0C0C0C"
                        stroke="#F1F0EB"
                        strokeOpacity="0.16"
                        strokeWidth="1"
                      />
                      <g transform={`translate(30 ${y}) scale(0.54) translate(-30 -${y})`}>
                        <ProcessGlyph index={idx} cx={30} cy={y} />
                      </g>
                    </g>

                    {/* Stage card */}
                    <g data-proc-card data-pin-animate>
                      <rect
                        x="58"
                        y={y - 31}
                        width="272"
                        height="62"
                        fill="#111110"
                        stroke="#F1F0EB"
                        strokeOpacity="0.2"
                        strokeWidth="1"
                      />
                      <text
                        x="72"
                        y={y - 10}
                        fill="#F1F0EB"
                        fontFamily="var(--font-display)"
                        fontSize="15.5"
                        fontWeight="400"
                      >
                        {stage.title}
                      </text>
                      <text
                        x="316"
                        y={y - 11}
                        textAnchor="end"
                        fill="#B8A68B"
                        fontFamily="var(--font-mono)"
                        fontSize="10"
                      >
                        {stage.index}
                      </text>
                      <text
                        x="72"
                        y={y + 7}
                        fill="#9C9A92"
                        fontFamily="var(--font-sans)"
                        fontSize="10"
                      >
                        <tspan x="72" dy="0">
                          {line1}
                        </tspan>
                        {line2 && (
                          <tspan x="72" dy="13.5">
                            {line2}
                          </tspan>
                        )}
                      </text>
                    </g>
                  </g>
                );
              })}
            </svg>
          ) : (
            <>
              <svg
                viewBox="0 0 1200 140"
                className={styles.pathSvg}
                fill="none"
                role="img"
                aria-label="Continuous process path connecting Discover, Define, Design, Develop, Refine, and Deliver"
              >
                {/* Quiet dashed base track */}
                <path
                  d="M 100 70 C 150 28, 250 28, 300 70 S 450 112, 500 70 S 650 28, 700 70 S 850 112, 900 70 S 1050 28, 1100 70"
                  stroke="#F1F0EB"
                  strokeOpacity="0.14"
                  strokeWidth="1"
                  strokeDasharray="4 6"
                />
                {/* Progressively scrubbed warm brass path */}
                <path
                  data-proc-path
                  data-pin-animate
                  d="M 100 70 C 150 28, 250 28, 300 70 S 450 112, 500 70 S 650 28, 700 70 S 850 112, 900 70 S 1050 28, 1100 70"
                  stroke="#B8A68B"
                  strokeWidth="1.6"
                />
                {PROCESS_STAGES.map((stage, idx) => (
                  <g key={stage.index} data-proc-glyph data-pin-animate>
                    <ProcessGlyph index={idx} cx={100 + idx * 200} cy={70} />
                  </g>
                ))}
              </svg>

              <div className={styles.stagesGrid}>
                {PROCESS_STAGES.map((stage) => (
                  <div key={stage.index} data-proc-card data-pin-animate className={styles.stageCard}>
                    <span className={`type-mono-index ${styles.stageIndex}`}>{stage.index}</span>
                    <h3 className={styles.stageTitle}>{stage.title}</h3>
                    <p className={styles.stageDesc}>{stage.description}</p>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </PinnedSequence>
  );
}
