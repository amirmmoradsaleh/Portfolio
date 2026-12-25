import { useCallback, useRef } from 'react';
import gsap from 'gsap';
import { PinnedSequence } from '../../engine/PinnedSequence';
import { useHorizontalEngine } from '../../engine/HorizontalExperience';
import { GenerativeField } from '../Canvas/GenerativeField';
import styles from './FinalStatementScene.module.css';

interface FinalStatementSceneProps {
  onPolarityChange?: (theme: 'dark' | 'light') => void;
}

export function FinalStatementScene({ onPolarityChange }: FinalStatementSceneProps) {
  const { isReducedMotion } = useHorizontalEngine();
  const toneProgressRef = useRef(0);
  const lastPolarityRef = useRef<'dark' | 'light'>('dark');
  const onPolarityRef = useRef(onPolarityChange);
  onPolarityRef.current = onPolarityChange;

  const buildSequence = useCallback(
    (tl: gsap.core.Timeline, duration: number, sceneEl: HTMLElement) => {
      const surface = sceneEl.querySelector<HTMLElement>('[data-fs-surface]');
      const lines = Array.from(sceneEl.querySelectorAll<HTMLElement>('[data-fs-line]'));
      const toneProxy = { t: 0 };
      const seg = duration / 3;

      if (lines.length < 3) return;

      gsap.set(lines[0], { opacity: 1, y: 0 });
      gsap.set(lines[1], { opacity: 0, y: 30 });
      gsap.set(lines[2], { opacity: 0, y: 30 });
      if (surface) gsap.set(surface, { backgroundColor: '#0c0c0c', color: '#f1f0eb' });

      // Smooth full-room background & ink transition from obsidian #0C0C0C -> warm parchment #F1F0EB
      if (surface) {
        tl.fromTo(
          surface,
          { backgroundColor: '#0c0c0c', color: '#f1f0eb' },
          {
            backgroundColor: '#f1f0eb',
            color: '#0c0c0c',
            duration: duration * 0.78,
            ease: 'power2.inOut',
            immediateRender: false,
          },
          duration * 0.14
        );
      }

      tl.fromTo(
        toneProxy,
        { t: 0 },
        {
          t: 1,
          duration: duration * 0.78,
          ease: 'power2.inOut',
          immediateRender: false,
          onUpdate: () => {
            toneProgressRef.current = toneProxy.t;
            const nextPolarity: 'dark' | 'light' = toneProxy.t >= 0.52 ? 'light' : 'dark';
            if (nextPolarity !== lastPolarityRef.current) {
              lastPolarityRef.current = nextPolarity;
              onPolarityRef.current?.(nextPolarity);
            }
          },
        },
        duration * 0.14
      );

      // Line 1 -> Line 2
      tl.fromTo(
        lines[0],
        { opacity: 1, y: 0 },
        { opacity: 0, y: -26, duration: seg * 0.34, ease: 'power2.in', immediateRender: false },
        seg * 0.72
      );
      tl.fromTo(
        lines[1],
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, duration: seg * 0.38, ease: 'power3.out', immediateRender: false },
        seg * 0.9
      );

      // Line 2 -> Line 3 (holds poised on warm parchment)
      tl.fromTo(
        lines[1],
        { opacity: 1, y: 0 },
        { opacity: 0, y: -26, duration: seg * 0.34, ease: 'power2.in', immediateRender: false },
        seg * 1.78
      );
      tl.fromTo(
        lines[2],
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, duration: seg * 0.42, ease: 'power3.out', immediateRender: false },
        seg * 1.98
      );
    },
    []
  );

  return (
    <PinnedSequence sceneId="statement" distanceFactor={2.1} buildTimeline={buildSequence}>
      <div className={styles.room} data-fs-surface>
        <GenerativeField toneProgressRef={toneProgressRef} />

        <div className={styles.kicker}>
          <span className={styles.kickerRule} aria-hidden="true" />
          <span className="type-mono-index">11 · The Final Statement</span>
        </div>

        <div className={styles.statementStack}>
          <h2 data-fs-line data-pin-animate className={styles.statementLine}>
            Good design is experienced.
          </h2>
          <h2
            data-fs-line
            data-pin-animate
            className={styles.statementLine}
            style={!isReducedMotion ? { opacity: 0 } : undefined}
          >
            Good engineering is invisible.
          </h2>
          <h2
            data-fs-line
            data-pin-animate
            className={styles.statementLine}
            style={!isReducedMotion ? { opacity: 0 } : undefined}
          >
            <span>
              The best digital experiences bring{' '}
              <span className={styles.accentEm}>both together.</span>
            </span>
          </h2>
        </div>
      </div>
    </PinnedSequence>
  );
}
