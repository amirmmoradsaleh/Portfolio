import styles from './SectionHeading.module.css';

interface SectionHeadingProps {
  index?: string;
  title: string;
  lead?: string;
  theme?: 'dark' | 'light';
  size?: 'display' | 'headline';
  className?: string;
}

export function SectionHeading({
  index,
  title,
  lead,
  theme = 'dark',
  size = 'display',
  className = '',
}: SectionHeadingProps) {
  const isLight = theme === 'light';

  return (
    <header className={`${styles.root} ${className}`}>
      {index && (
        <div className={styles.indexRow}>
          <span className={styles.rule} aria-hidden="true" />
          <span className={`type-mono-index ${isLight ? styles.indexTextLight : styles.indexText}`}>
            {index}
          </span>
        </div>
      )}
      <h2 className={`${size === 'display' ? 'type-display' : 'type-headline'} ${styles.title}`}>
        {title}
      </h2>
      {lead && (
        <p className={`type-body ${styles.lead} ${isLight ? styles.leadLight : ''}`}>{lead}</p>
      )}
    </header>
  );
}
