import { useEffect, useRef } from 'react';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import gsap from 'gsap';
import type { ExhibitionPlate } from '../../data/portfolio';
import { ExhibitionImage } from '../UI/ExhibitionImage';
import styles from './PlateModal.module.css';

interface PlateModalProps {
  plate: ExhibitionPlate | null;
  onClose: () => void;
  onSelectAdjacent: (direction: -1 | 1) => void;
}

export function PlateModal({ plate, onClose, onSelectAdjacent }: PlateModalProps) {
  const backdropRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const visualColRef = useRef<HTMLDivElement>(null);
  const metaColRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!plate) return;
    if (backdropRef.current) backdropRef.current.scrollTop = 0;
    if (visualColRef.current) visualColRef.current.scrollTop = 0;
    if (metaColRef.current) metaColRef.current.scrollTop = 0;
  }, [plate?.id]);

  useEffect(() => {
    if (!plate) return;

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onSelectAdjacent(1);
      if (e.key === 'ArrowLeft') onSelectAdjacent(-1);
    };

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKey);

    if (dialogRef.current) {
      gsap.fromTo(
        dialogRef.current,
        { opacity: 0, y: 18 },
        { opacity: 1, y: 0, duration: 0.42, ease: 'power3.out' }
      );
    }

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [plate, onClose, onSelectAdjacent]);

  if (!plate) return null;

  return (
    <div
      ref={backdropRef}
      data-lenis-prevent
      className={styles.backdrop}
      role="dialog"
      aria-modal="true"
      aria-labelledby="plate-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div ref={dialogRef} className={styles.dialog}>
        <div className={styles.topBar}>
          <span className="type-mono-index" style={{ color: 'var(--color-muted)' }}>
            Project {plate.index} · {plate.status}
          </span>
          <button
            type="button"
            onClick={onClose}
            className={styles.closeBtn}
            aria-label="Close project study"
          >
            <span>Close</span>
            <X size={14} strokeWidth={1.6} />
          </button>
        </div>

        <div className={styles.content}>
          <div ref={visualColRef} data-lenis-prevent className={styles.visualCol}>
            {plate.gallery && plate.gallery.length > 0 ? (
              plate.gallery.map((frame) => (
                <ExhibitionImage
                  key={frame.src}
                  src={frame.src}
                  alt={frame.alt}
                  aspectRatio={frame.aspectRatio ?? '16 / 9'}
                  fit="contain"
                  caption={frame.caption}
                  fallbackTitle={plate.title}
                  frameClassName={styles.galleryFrame}
                />
              ))
            ) : (
              <ExhibitionImage
                src={plate.image}
                alt={plate.imageAlt}
                aspectRatio="4 / 3"
                caption={plate.caption}
                fallbackTitle={plate.title}
              />
            )}
          </div>

          <div ref={metaColRef} data-lenis-prevent className={styles.metaCol}>
            <div className={styles.headerBlock}>
              <h2 id="plate-modal-title" className="type-headline" style={{ margin: 0 }}>
                {plate.title}
              </h2>
              <p className={`type-body ${styles.subtitle}`}>{plate.subtitle}</p>
            </div>

            <dl className={styles.specList}>
              <div className={styles.specRow}>
                <dt className={`type-mono-index ${styles.specTerm}`}>Status</dt>
                <dd className={`type-meta ${styles.specVal}`} style={{ color: 'var(--color-accent)' }}>
                  {plate.status}
                </dd>
              </div>
              <div className={styles.specRow}>
                <dt className={`type-mono-index ${styles.specTerm}`}>Category</dt>
                <dd className={`type-meta ${styles.specVal}`}>{plate.category}</dd>
              </div>
              <div className={styles.specRow}>
                <dt className={`type-mono-index ${styles.specTerm}`}>Disciplines</dt>
                <dd className={`type-meta ${styles.specVal}`}>{plate.roles.join(' · ')}</dd>
              </div>
              <div className={styles.specRow}>
                <dt className={`type-mono-index ${styles.specTerm}`}>Medium</dt>
                <dd className={`type-meta ${styles.specVal}`}>{plate.medium}</dd>
              </div>
              <div className={styles.specRow}>
                <dt className={`type-mono-index ${styles.specTerm}`}>Stack</dt>
                <dd className={`type-meta ${styles.specVal}`}>{plate.stack.join(' · ')}</dd>
              </div>
            </dl>

            <div className={styles.narrativeBlock}>
              <div className={styles.narrativeGroup}>
                <span className={`type-mono-index ${styles.narrativeLabel}`}>Overview</span>
                <p className={`type-body ${styles.narrativeCopy}`}>{plate.overview}</p>
              </div>
              <div className={styles.narrativeGroup}>
                <span className={`type-mono-index ${styles.narrativeLabel}`}>Architecture</span>
                <p className={`type-body ${styles.narrativeCopy}`}>{plate.architecture}</p>
              </div>
              <div className={styles.narrativeGroup}>
                <span className={`type-mono-index ${styles.narrativeLabel}`}>
                  {plate.thirdSectionLabel ?? 'Direction'}
                </span>
                <p className={`type-body ${styles.narrativeCopy}`}>{plate.outcome}</p>
              </div>
            </div>
          </div>
        </div>

        <div className={styles.footerBar}>
          <button
            type="button"
            onClick={() => onSelectAdjacent(-1)}
            className={styles.navStepBtn}
          >
            <ArrowLeft size={16} strokeWidth={1.5} />
            <span>Previous</span>
          </button>
          <button
            type="button"
            onClick={() => onSelectAdjacent(1)}
            className={styles.navStepBtn}
          >
            <span>Next</span>
            <ArrowRight size={16} strokeWidth={1.5} />
          </button>
        </div>
      </div>
    </div>
  );
}
