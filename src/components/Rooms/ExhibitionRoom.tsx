import { useCallback } from 'react';
import { ArrowUpRight } from 'lucide-react';
import type gsap from 'gsap';
import { EXHIBITION_PLATES } from '../../data/portfolio';
import type { ExhibitionPlate } from '../../data/portfolio';
import { useTravelParallax } from '../../engine/PinnedSequence';
import { ExhibitionImage } from '../UI/ExhibitionImage';
import { SectionHeading } from '../UI/SectionHeading';
import styles from './ExhibitionRoom.module.css';

interface ExhibitionRoomProps {
  onSelectPlate: (plate: ExhibitionPlate) => void;
}

export function ExhibitionRoom({ onSelectPlate }: ExhibitionRoomProps) {
  const buildParallax = useCallback(
    (tl: gsap.core.Timeline, startTime: number, duration: number, sceneEl: HTMLElement) => {
      const plates = Array.from(sceneEl.querySelectorAll<HTMLElement>('[data-plate-depth]'));
      plates.forEach((plate) => {
        tl.fromTo(
          plate,
          { opacity: 0.92 },
          { opacity: 1, duration, ease: 'none' },
          startTime
        );
      });
    },
    []
  );

  useTravelParallax('work', buildParallax);

  return (
    <div className={styles.room}>
      <div className={styles.introCol}>
        <SectionHeading
          index="09 · Selected Work"
          title="Selected products & systems"
          lead="Production platforms and enterprise interfaces spanning browser-native utilities, end-to-end ERP operations, and identity security."
        />

        <div className={styles.galleryNote}>
          <span className="type-mono-index" style={{ color: 'var(--color-accent)' }}>
            Selected Archive
          </span>
          <span className="type-meta">
            Select any project to inspect its architecture, interface views, and process notes.
          </span>
        </div>
      </div>

      <div className={styles.platesTrack}>
        {EXHIBITION_PLATES.map((plate) => (
          <button
            key={plate.id}
            type="button"
            data-plate-depth
            data-pin-animate
            onClick={() => onSelectPlate(plate)}
            className={styles.plateCard}
            aria-label={`Inspect ${plate.status.toLowerCase()} ${plate.index}: ${plate.title}`}
          >
            <ExhibitionImage
              src={plate.image}
              alt={plate.imageAlt}
              aspectRatio="16 / 10"
              fallbackTitle={plate.title}
              frameClassName={styles.plateFrame}
            />

            <div className={styles.plateMeta}>
              <div className={styles.plateMetaTop}>
                <span className="type-mono-index">
                  {plate.index} · {plate.category}
                </span>
                <span className="type-mono-index" style={{ color: 'var(--color-accent)' }}>
                  {plate.status}
                </span>
              </div>

              <h3 className={styles.plateTitle}>{plate.title}</h3>
              <p className={`type-meta ${styles.plateSubtitle}`}>{plate.subtitle}</p>

              <div className={`${styles.plateMetaTop} ${styles.plateMetaBottom}`}>
                <span className="type-mono-index">{plate.roles.join(' · ')}</span>
                <span className={styles.viewAction} style={{ marginTop: 0 }}>
                  <span>View Project</span>
                  <ArrowUpRight size={13} strokeWidth={1.6} />
                </span>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
