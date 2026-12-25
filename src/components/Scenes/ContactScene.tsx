import { useState } from 'react';
import { ArrowLeft, ArrowUpRight, Check, Copy } from 'lucide-react';
import { CONTACT_CONFIG, PROFILE } from '../../data/portfolio';
import { useHorizontalEngine } from '../../engine/HorizontalExperience';
import { MonogramAM } from '../MonogramAM/MonogramAM';
import { ArchitecturalButton } from '../UI/ArchitecturalButton';
import styles from './ContactScene.module.css';

export function ContactScene() {
  const { navigateToScene } = useHorizontalEngine();
  const [copied, setCopied] = useState(false);

  const hasEmail = Boolean(CONTACT_CONFIG.email.trim());
  const configuredSocials = CONTACT_CONFIG.socialLinks.filter((link) => Boolean(link.href.trim()));

  const handleCopyEmail = () => {
    if (!hasEmail) return;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(CONTACT_CONFIG.email).catch(() => {});
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className={styles.room}>
      <div className={styles.topMeta}>
        <div className={styles.kickerRow}>
          <span className={styles.kickerRule} aria-hidden="true" />
          <span className="type-mono-index">12 · Contact</span>
        </div>
        <span className="type-mono-index">{PROFILE.name}</span>
      </div>

      <div className={styles.mainBlock}>
        <h2 className={styles.headline}>
          Let&apos;s make
          <br />
          <span className={styles.headlineEm}>something meaningful.</span>
        </h2>

        <div className={styles.contactGrid}>
          {hasEmail && (
            <div className={styles.emailGroup}>
              <a href={`mailto:${CONTACT_CONFIG.email}`} className={styles.emailLink}>
                {CONTACT_CONFIG.email}
              </a>
              <div className={styles.actionRow}>
                <ArchitecturalButton variant="outlineLight" href={`mailto:${CONTACT_CONFIG.email}`}>
                  <span>Send Email</span>
                  <ArrowUpRight size={14} strokeWidth={1.6} />
                </ArchitecturalButton>
                <ArchitecturalButton variant="outlineLight" onClick={handleCopyEmail}>
                  {copied ? (
                    <>
                      <Check size={14} strokeWidth={1.8} />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy size={14} strokeWidth={1.5} />
                      <span>Copy Email</span>
                    </>
                  )}
                </ArchitecturalButton>
              </div>
            </div>
          )}

          {configuredSocials.length > 0 && (
            <div className={styles.socialLinks} aria-label="Social links">
              {configuredSocials.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  target="_blank"
                  rel="noreferrer"
                  className={styles.socialAnchor}
                >
                  <span>{link.label}</span>
                  <ArrowUpRight size={13} strokeWidth={1.5} />
                </a>
              ))}
            </div>
          )}
        </div>
      </div>

      <footer className={styles.footerBar}>
        <div className={styles.brandSignoff}>
          <MonogramAM size={44} animate={false} strokeWidth={2.5} showFrame interactive />
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
            <span className="type-meta" style={{ fontWeight: 600 }}>
              {PROFILE.name}
            </span>
            <span className="type-mono-index" style={{ color: '#5a5954' }}>
              {PROFILE.taglineLineOne} {PROFILE.taglineLineTwo}
            </span>
          </div>
        </div>

        <button
          type="button"
          className={styles.backBtn}
          onClick={() => navigateToScene('entrance')}
        >
          <ArrowLeft size={14} strokeWidth={1.5} />
          <span>Back to start</span>
        </button>
      </footer>
    </div>
  );
}
