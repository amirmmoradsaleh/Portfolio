import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import type { SceneConfig } from './MasterTimeline';
import { useHorizontalEngine } from './HorizontalExperience';
import styles from './HorizontalScene.module.css';

export type SceneWidthMode = 'full' | 'extended' | 'wide';

interface HorizontalSceneProps extends SceneConfig {
  widthMode?: SceneWidthMode;
  surface?: 'transparent' | 'obsidian' | 'parchment';
  isLast?: boolean;
  className?: string;
  children: ReactNode;
}

export function HorizontalScene({
  id,
  index,
  title,
  shortTitle,
  theme,
  widthMode = 'full',
  surface = 'transparent',
  isLast = false,
  className = '',
  children,
}: HorizontalSceneProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const { registerScene } = useHorizontalEngine();

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    return registerScene({
      config: { id, index, title, shortTitle, theme },
      element: el,
    });
  }, [id, index, title, shortTitle, theme, registerScene]);

  const surfaceClass =
    surface === 'parchment'
      ? styles.light
      : surface === 'obsidian'
        ? styles.darkOpaque
        : styles.dark;

  return (
    <section
      ref={sectionRef}
      id={id}
      data-scene-id={id}
      data-chapter={id}
      aria-label={`${index} ${title}`}
      className={`${styles.scene} ${styles[widthMode]} ${surfaceClass} ${isLast ? styles.last : ''} ${className}`}
    >
      {children}
    </section>
  );
}
