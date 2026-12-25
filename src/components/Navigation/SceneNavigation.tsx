import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import gsap from 'gsap';
import { CONTACT_CONFIG, PROFILE } from '../../data/portfolio';
import { useHorizontalEngine } from '../../engine/HorizontalExperience';
import { MonogramAM } from '../MonogramAM/MonogramAM';
import styles from './SceneNavigation.module.css';

interface SceneNavigationProps {
  statementThemeOverride?: 'dark' | 'light';
}

export function SceneNavigation({ statementThemeOverride }: SceneNavigationProps) {
  const {
    scenes,
    activeSceneId,
    activeSceneIndex,
    scrollProgressRef,
    isHorizontalMode,
    navigateToScene,
  } = useHorizontalEngine();

  const [menuOpen, setMenuOpen] = useState(false);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);

  const activeScene = scenes[activeSceneIndex] ?? scenes[0];
  const resolvedTheme =
    activeScene?.id === 'statement' && statementThemeOverride
      ? statementThemeOverride
      : activeScene?.theme;
  const isLightSurface = resolvedTheme === 'light' && !menuOpen;
  const totalCount = String(scenes.length).padStart(2, '0');
  const currentNum = activeScene?.index ?? '01';

  // Drive top horizontal progress bar directly via GPU scaleX without React re-renders
  useEffect(() => {
    let rafId = 0;
    let lastVal = -1;

    const tick = () => {
      const val = Math.max(0, Math.min(1, scrollProgressRef.current));
      if (progressBarRef.current && Math.abs(val - lastVal) > 0.0002) {
        lastVal = val;
        progressBarRef.current.style.transform = `scaleX(${val})`;
      }
      rafId = requestAnimationFrame(tick);
    };

    tick();
    return () => cancelAnimationFrame(rafId);
  }, [scrollProgressRef]);

  // Animate drawer entry & close on Escape
  useEffect(() => {
    if (!menuOpen) return;

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', handleKey);

    if (drawerRef.current) {
      const rows = drawerRef.current.querySelectorAll('[data-drawer-item]');
      gsap.fromTo(
        drawerRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.28, ease: 'power2.out' }
      );
      gsap.fromTo(
        rows,
        { opacity: 0, y: 18 },
        { opacity: 1, y: 0, duration: 0.45, stagger: 0.05, ease: 'power3.out', delay: 0.06 }
      );
    }

    return () => window.removeEventListener('keydown', handleKey);
  }, [menuOpen]);

  const handleSelect = (sceneId: string) => {
    setMenuOpen(false);
    navigateToScene(sceneId);
  };

  return (
    <>
      <header
        className={`${styles.header} ${isLightSurface ? styles.headerLight : ''} ${
          menuOpen ? styles.headerMenuOpen : ''
        }`}
      >
        {/* Zone 1: AM Monogram & Brand */}
        <a
          href="#entrance"
          onClick={(e) => {
            e.preventDefault();
            handleSelect('entrance');
          }}
          className={styles.brand}
          aria-label="Return to scene 01"
        >
          <MonogramAM size={24} animate={false} strokeWidth={4.2} interactive />
          <span className={styles.brandName}>{PROFILE.name}</span>
        </a>

        {/* Zone 2: Current scene number & title */}
        <div className={styles.sceneStatus} aria-live="polite">
          <span className={styles.sceneNum}>
            {currentNum} / {totalCount}
          </span>
          <span className={styles.sceneSep} aria-hidden="true" />
          <span className={styles.sceneTitle}>{activeScene?.title ?? 'The Entrance'}</span>
        </div>

        {/* Zone 3: Navigation menu trigger */}
        <div className={styles.actions}>
          <button
            type="button"
            className={styles.menuBtn}
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {menuOpen ? <X size={14} strokeWidth={1.6} /> : <Menu size={14} strokeWidth={1.6} />}
            <span>{menuOpen ? 'Close' : 'Menu'}</span>
          </button>
        </div>

        {/* Persistent hairline horizontal progress bar */}
        <div ref={progressBarRef} className={styles.progressLine} aria-hidden="true" />
      </header>

      {menuOpen && (
        <div
          ref={drawerRef}
          data-lenis-prevent
          className={styles.drawerBackdrop}
          role="dialog"
          aria-modal="true"
          aria-label="Exhibition navigation menu"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMenuOpen(false);
          }}
        >
          <nav className={styles.drawerNav} aria-label="Exhibition scenes">
            {scenes.map((scene) => {
              const isActive = scene.id === activeSceneId;
              return (
                <button
                  key={scene.id}
                  type="button"
                  data-drawer-item
                  onClick={() => handleSelect(scene.id)}
                  className={`${styles.drawerRow} ${isActive ? styles.drawerRowActive : ''}`}
                  aria-current={isActive ? 'true' : undefined}
                >
                  <span className="type-mono-index">{scene.index}</span>
                  <span className={styles.drawerRowTitle}>{scene.title}</span>
                  <ArrowUpRight size={18} strokeWidth={1.4} aria-hidden="true" />
                </button>
              );
            })}
          </nav>

          <div className={styles.drawerFooter}>
            <span className="type-mono-index">
              {isHorizontalMode
                ? 'Scroll or use ← / → arrow keys to move horizontally'
                : 'Scroll vertically through each scene'}
            </span>
            {CONTACT_CONFIG.email.trim() && (
              <a
                href={`mailto:${CONTACT_CONFIG.email}`}
                className={`type-meta ${styles.drawerEmail}`}
              >
                {CONTACT_CONFIG.email}
              </a>
            )}
          </div>
        </div>
      )}
    </>
  );
}
