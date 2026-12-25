import { useCallback, useEffect, useState } from 'react';
import gsap from 'gsap';
import { PinnedSequence } from '../../engine/PinnedSequence';
import { useHorizontalEngine } from '../../engine/HorizontalExperience';
import styles from './ExpertiseBackendScene.module.css';

const NODES = [
  { index: '01', label: 'Client', detail: 'Request origin', x: 110, mobileY: 46, sub: 0.04 },
  { index: '02', label: 'API', detail: 'Contract & routing', x: 310, mobileY: 118, sub: 0.25 },
  { index: '03', label: 'Server', detail: 'Domain logic', x: 510, mobileY: 190, sub: 0.48 },
  { index: '04', label: 'Database', detail: 'Structured storage', x: 710, mobileY: 262, sub: 0.7 },
  { index: '05', label: 'Response', detail: 'Validated payload', x: 910, mobileY: 334, sub: 0.92 },
];

export function ExpertiseBackendScene() {
  const { navigateToScene } = useHorizontalEngine();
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
      const nodeFrames = Array.from(sceneEl.querySelectorAll<SVGRectElement>('[data-be-node]'));
      const connectors = Array.from(sceneEl.querySelectorAll<SVGLineElement>('[data-be-link]'));
      const forwardSignal = sceneEl.querySelector<SVGCircleElement>('[data-be-pulse-fwd]');
      const returnPath = sceneEl.querySelector<SVGPathElement>('[data-be-return-path]');
      const bars = Array.from(sceneEl.querySelectorAll<HTMLElement>('[data-be-bar]'));
      const labels = Array.from(sceneEl.querySelectorAll<HTMLElement>('[data-be-label]'));

      gsap.set(nodeFrames, { stroke: 'rgba(241,240,235,0.28)' });
      if (nodeFrames[0]) gsap.set(nodeFrames[0], { stroke: '#B8A68B' });
      gsap.set(bars, { scaleX: 0 });
      if (bars[0]) gsap.set(bars[0], { scaleX: 0.4 });
      gsap.set(labels, { color: '#8A8A85' });
      if (labels[0]) gsap.set(labels[0], { color: '#F1F0EB' });

      connectors.forEach((c) => {
        const len = c.getTotalLength();
        gsap.set(c, { strokeDasharray: len, strokeDashoffset: len });
      });

      if (returnPath) {
        const rLen = returnPath.getTotalLength();
        gsap.set(returnPath, { strokeDasharray: rLen, strokeDashoffset: rLen });
      }

      if (forwardSignal) {
        if (isMobileLayout) {
          gsap.set(forwardSignal, { attr: { cx: 20, cy: NODES[0].mobileY }, opacity: 1 });
        } else {
          gsap.set(forwardSignal, { attr: { cx: NODES[0].x, cy: 145 }, opacity: 1 });
        }
      }

      const step = duration / 5;

      // Progressive signal travel across Client -> API -> Server -> Database -> Response
      NODES.forEach((node, idx) => {
        const t = idx * step;

        if (idx > 0) {
          tl.fromTo(
            nodeFrames[idx - 1],
            { stroke: '#B8A68B' },
            { stroke: 'rgba(241,240,235,0.42)', duration: step * 0.2, immediateRender: false },
            t
          );
          tl.fromTo(
            labels[idx - 1],
            { color: '#F1F0EB' },
            { color: '#8A8A85', duration: step * 0.2, immediateRender: false },
            t
          );
          tl.fromTo(
            bars[idx - 1],
            { scaleX: 1 },
            { scaleX: 0.25, duration: step * 0.2, immediateRender: false },
            t
          );

          if (connectors[idx - 1]) {
            tl.fromTo(
              connectors[idx - 1],
              { strokeDashoffset: connectors[idx - 1].getTotalLength() },
              { strokeDashoffset: 0, duration: step * 0.52, ease: 'power2.inOut', immediateRender: false },
              t - step * 0.16
            );
          }

          if (forwardSignal) {
            if (isMobileLayout) {
              tl.fromTo(
                forwardSignal,
                { attr: { cy: NODES[idx - 1].mobileY } },
                { attr: { cy: node.mobileY }, duration: step * 0.58, ease: 'power2.inOut', immediateRender: false },
                t - step * 0.16
              );
            } else {
              tl.fromTo(
                forwardSignal,
                { attr: { cx: NODES[idx - 1].x } },
                { attr: { cx: node.x }, duration: step * 0.58, ease: 'power2.inOut', immediateRender: false },
                t - step * 0.16
              );
            }
          }

          tl.fromTo(
            nodeFrames[idx],
            { stroke: 'rgba(241,240,235,0.28)' },
            { stroke: '#B8A68B', duration: step * 0.24, immediateRender: false },
            t + step * 0.26
          );
          tl.fromTo(
            labels[idx],
            { color: '#8A8A85' },
            { color: '#F1F0EB', duration: step * 0.24, immediateRender: false },
            t + step * 0.26
          );
          tl.fromTo(
            bars[idx],
            { scaleX: 0 },
            { scaleX: 1, duration: step * 0.65, immediateRender: false },
            t + step * 0.22
          );
        } else {
          tl.fromTo(bars[0], { scaleX: 0.4 }, { scaleX: 1, duration: step * 0.72, immediateRender: false }, 0);
        }
      });

      // Closing return loop arc illuminating cleanly back to the Client
      if (returnPath) {
        const rLen = returnPath.getTotalLength();
        tl.fromTo(
          returnPath,
          { strokeDashoffset: rLen },
          { strokeDashoffset: 0, duration: step * 1.1, ease: 'power3.inOut', immediateRender: false },
          step * 3.85
        );
      }
    },
    [isMobileLayout]
  );

  return (
    <PinnedSequence sceneId="backend" distanceFactor={1.95} buildTimeline={buildSequence}>
      <div className={styles.room}>
        <div className={styles.topRow}>
          <div>
            <div className={styles.kickerRow}>
              <span className={styles.kickerRule} aria-hidden="true" />
              <span className="type-mono-index">06 · Expertise 03 — Backend Development</span>
            </div>
            <h2 className={styles.heading}>
              Complexity, made <span className={styles.headingEm}>invisible.</span>
            </h2>
          </div>

          <p className={`type-body ${styles.lead}`}>
            Calm interfaces depend on structured systems underneath — clear APIs, predictable data
            flow, and resilient request lifecycles (visualized here frontend-only).
          </p>
        </div>

        <div className={styles.architectureWrap}>
          {isMobileLayout ? (
            <svg
              viewBox="0 0 340 380"
              className={styles.archSvg}
              fill="none"
              role="img"
              aria-label="Animated backend architecture diagram from client through API, server, database, and response"
            >
              {/* Left architectural bus guide rail */}
              <line
                x1="20"
                y1="46"
                x2="20"
                y2="334"
                stroke="#F1F0EB"
                strokeOpacity="0.14"
                strokeWidth="1"
                strokeDasharray="4 6"
              />

              {/* Forward vertical bus segments drawn progressively */}
              {[0, 1, 2, 3].map((idx) => (
                <line
                  key={idx}
                  data-be-link
                  data-pin-animate
                  x1="20"
                  y1={NODES[idx].mobileY}
                  x2="20"
                  y2={NODES[idx + 1].mobileY}
                  stroke="#B8A68B"
                  strokeWidth="1.5"
                />
              ))}

              {/* Right return loop from Response back up to Client */}
              <path
                data-be-return-path
                data-pin-animate
                d="M 288 334 L 314 334 L 314 46 L 288 46"
                stroke="#B8A68B"
                strokeOpacity="0.65"
                strokeWidth="1.25"
                strokeDasharray="6 5"
              />
              <text
                x="329"
                y="190"
                textAnchor="middle"
                fill="#8A8A85"
                fontFamily="var(--font-mono)"
                fontSize="8.5"
                letterSpacing="0.12em"
                transform="rotate(90 329 190)"
              >
                STRUCTURED RESPONSE CYCLE
              </text>

              {/* Stacked horizontal node cards */}
              {NODES.map((node, idx) => {
                const y = node.mobileY;
                const iconX = 68;
                return (
                  <g key={node.index}>
                    {/* Horizontal tick from left bus into card */}
                    <line
                      x1="20"
                      y1={y}
                      x2="36"
                      y2={y}
                      stroke="#F1F0EB"
                      strokeOpacity="0.28"
                      strokeWidth="1"
                    />
                    <rect
                      data-be-node
                      data-pin-animate
                      x="36"
                      y={y - 25}
                      width="252"
                      height="50"
                      fill="#111110"
                      stroke="#F1F0EB"
                      strokeOpacity="0.28"
                      strokeWidth="1.25"
                    />
                    <line
                      x1="98"
                      y1={y - 14}
                      x2="98"
                      y2={y + 14}
                      stroke="#F1F0EB"
                      strokeOpacity="0.14"
                      strokeWidth="1"
                    />

                    {/* Unique symbolic geometry per layer */}
                    {idx === 0 && (
                      <rect
                        x={iconX - 14}
                        y={y - 10}
                        width="28"
                        height="20"
                        stroke="#F1F0EB"
                        strokeOpacity="0.78"
                        strokeWidth="1.15"
                      />
                    )}
                    {idx === 1 && (
                      <polygon
                        points={`${iconX},${y - 12} ${iconX + 14},${y} ${iconX},${y + 12} ${iconX - 14},${y}`}
                        stroke="#F1F0EB"
                        strokeOpacity="0.78"
                        strokeWidth="1.15"
                      />
                    )}
                    {idx === 2 && (
                      <g>
                        <line x1={iconX - 13} y1={y - 9} x2={iconX + 13} y2={y - 9} stroke="#F1F0EB" strokeOpacity="0.8" strokeWidth="1.5" />
                        <line x1={iconX - 13} y1={y} x2={iconX + 13} y2={y} stroke="#B8A68B" strokeWidth="1.5" />
                        <line x1={iconX - 13} y1={y + 9} x2={iconX + 13} y2={y + 9} stroke="#F1F0EB" strokeOpacity="0.8" strokeWidth="1.5" />
                      </g>
                    )}
                    {idx === 3 && (
                      <g>
                        <ellipse cx={iconX} cy={y - 8} rx="13" ry="5" stroke="#F1F0EB" strokeOpacity="0.8" strokeWidth="1.15" />
                        <path
                          d={`M ${iconX - 13} ${y - 8} L ${iconX - 13} ${y + 8} A 13 5 0 0 0 ${iconX + 13} ${y + 8} L ${iconX + 13} ${y - 8}`}
                          stroke="#F1F0EB"
                          strokeOpacity="0.8"
                          strokeWidth="1.15"
                        />
                      </g>
                    )}
                    {idx === 4 && (
                      <path
                        d={`M ${iconX - 11} ${y + 1} L ${iconX - 3} ${y + 9} L ${iconX + 12} ${y - 8}`}
                        stroke="#B8A68B"
                        strokeWidth="1.8"
                      />
                    )}

                    <text
                      x="112"
                      y={y - 3}
                      fill="#F1F0EB"
                      fontFamily="var(--font-sans)"
                      fontSize="14"
                      fontWeight="600"
                    >
                      {node.label}
                    </text>
                    <text
                      x="112"
                      y={y + 13}
                      fill="#9C9A92"
                      fontFamily="var(--font-mono)"
                      fontSize="9.5"
                    >
                      {node.detail}
                    </text>
                    <text
                      x="273"
                      y={y + 4}
                      textAnchor="end"
                      fill="#B8A68B"
                      fontFamily="var(--font-mono)"
                      fontSize="10.5"
                    >
                      {node.index}
                    </text>
                  </g>
                );
              })}

              {/* Animated signal bead riding vertically along the left bus */}
              <circle data-be-pulse-fwd cx="20" cy="46" r="4.5" fill="#B8A68B" />
            </svg>
          ) : (
            <svg
              viewBox="0 0 1020 290"
              className={styles.archSvg}
              fill="none"
              role="img"
              aria-label="Animated backend architecture diagram from client through API, server, database, and response"
            >
              {/* Background guide rails */}
              <line x1="60" y1="145" x2="960" y2="145" stroke="#F1F0EB" strokeOpacity="0.1" strokeWidth="1" strokeDasharray="4 6" />

              {/* Forward orthogonal links drawn progressively */}
              {[0, 1, 2, 3].map((idx) => (
                <line
                  key={idx}
                  data-be-link
                  data-pin-animate
                  x1={NODES[idx].x + 56}
                  y1="145"
                  x2={NODES[idx + 1].x - 56}
                  y2="145"
                  stroke="#B8A68B"
                  strokeWidth="1.5"
                />
              ))}

              {/* Graceful return arc from Response back to Client */}
              <path
                data-be-return-path
                data-pin-animate
                d="M 910 198 L 910 248 L 110 248 L 110 198"
                stroke="#B8A68B"
                strokeOpacity="0.6"
                strokeWidth="1.15"
                strokeDasharray="6 6"
              />
              <text x="510" y="270" textAnchor="middle" fill="#8A8A85" fontFamily="var(--font-mono)" fontSize="10">
                STRUCTURED RESPONSE CYCLE
              </text>

              {/* Architectural layer nodes */}
              {NODES.map((node, idx) => (
                <g key={node.index}>
                  <rect
                    data-be-node
                    data-pin-animate
                    x={node.x - 56}
                    y="92"
                    width="112"
                    height="106"
                    fill="#111110"
                    stroke="#F1F0EB"
                    strokeOpacity="0.28"
                    strokeWidth="1.25"
                  />
                  {/* Minimal symbolic geometry unique to each layer */}
                  {idx === 0 && (
                    <rect x={node.x - 22} y="114" width="44" height="30" stroke="#F1F0EB" strokeOpacity="0.7" strokeWidth="1" />
                  )}
                  {idx === 1 && (
                    <polygon points={`${node.x},112 ${node.x + 22},129 ${node.x},146 ${node.x - 22},129`} stroke="#F1F0EB" strokeOpacity="0.7" strokeWidth="1" />
                  )}
                  {idx === 2 && (
                    <g>
                      <line x1={node.x - 20} y1="116" x2={node.x + 20} y2="116" stroke="#F1F0EB" strokeOpacity="0.75" strokeWidth="1.5" />
                      <line x1={node.x - 20} y1="129" x2={node.x + 20} y2="129" stroke="#B8A68B" strokeWidth="1.5" />
                      <line x1={node.x - 20} y1="142" x2={node.x + 20} y2="142" stroke="#F1F0EB" strokeOpacity="0.75" strokeWidth="1.5" />
                    </g>
                  )}
                  {idx === 3 && (
                    <g>
                      <ellipse cx={node.x} cy="116" rx="20" ry="7" stroke="#F1F0EB" strokeOpacity="0.75" strokeWidth="1" />
                      <path d={`M ${node.x - 20} 116 L ${node.x - 20} 140 A 20 7 0 0 0 ${node.x + 20} 140 L ${node.x + 20} 116`} stroke="#F1F0EB" strokeOpacity="0.75" strokeWidth="1" />
                    </g>
                  )}
                  {idx === 4 && (
                    <path d={`M ${node.x - 16} 129 L ${node.x - 4} 141 L ${node.x + 18} 117`} stroke="#B8A68B" strokeWidth="1.75" />
                  )}

                  <text
                    x={node.x}
                    y="174"
                    textAnchor="middle"
                    fill="#F1F0EB"
                    fontFamily="var(--font-sans)"
                    fontSize="12"
                    fontWeight="600"
                  >
                    {node.label}
                  </text>
                </g>
              ))}

              {/* Animated signal bead riding forward along the pipeline */}
              <circle data-be-pulse-fwd cx="110" cy="145" r="4.5" fill="#B8A68B" />
            </svg>
          )}
        </div>

        <div className={styles.flowRail} aria-label="Backend request lifecycle">
          {NODES.map((node) => (
            <button
              key={node.index}
              type="button"
              data-be-label
              data-pin-animate
              className={styles.flowBtn}
              onClick={() => navigateToScene('backend', node.sub)}
            >
              <span className={styles.flowBar} data-be-bar data-pin-animate aria-hidden="true" />
              <span className="type-mono-index">{node.index}</span>
              <span className="type-meta" style={{ fontWeight: 600 }}>
                {node.label}
              </span>
              <span className="type-mono-index" style={{ color: 'var(--color-muted)' }}>
                {node.detail}
              </span>
            </button>
          ))}
        </div>
      </div>
    </PinnedSequence>
  );
}
