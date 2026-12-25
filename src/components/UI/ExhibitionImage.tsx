import { useEffect, useState } from 'react';
import styles from './ExhibitionImage.module.css';

interface ExhibitionImageProps {
  src: string;
  alt: string;
  aspectRatio?: string;
  fit?: 'cover' | 'contain';
  caption?: string;
  fallbackTitle?: string;
  theme?: 'dark' | 'light';
  className?: string;
  frameClassName?: string;
}

export function ExhibitionImage({
  src,
  alt,
  aspectRatio = '4 / 3',
  fit = 'cover',
  caption,
  fallbackTitle,
  theme = 'dark',
  className = '',
  frameClassName = '',
}: ExhibitionImageProps) {
  const [failed, setFailed] = useState(false);
  const isLight = theme === 'light';

  useEffect(() => {
    setFailed(false);
  }, [src]);

  return (
    <figure className={`${styles.figure} ${className}`}>
      <div
        className={`${styles.frame} ${isLight ? styles.frameLight : ''} ${frameClassName}`}
        style={{ aspectRatio }}
      >
        {!failed ? (
          <img
            src={src}
            alt={alt}
            referrerPolicy="no-referrer"
            loading="eager"
            onError={() => setFailed(true)}
            className={`${styles.img} ${fit === 'contain' ? styles.imgContain : ''}`}
          />
        ) : (
          <div className={`${styles.fallback} ${isLight ? styles.fallbackLight : ''}`}>
            <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
              <rect x="2" y="2" width="24" height="24" stroke="currentColor" strokeWidth="1" />
              <line x1="2" y1="26" x2="26" y2="2" stroke="currentColor" strokeWidth="0.75" />
            </svg>
            <span className="type-mono-index">{fallbackTitle ?? alt}</span>
          </div>
        )}
      </div>
      {caption && (
        <figcaption className={`${styles.caption} ${isLight ? styles.captionLight : ''}`}>
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
