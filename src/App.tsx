import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { CHAPTERS, EXHIBITION_PLATES, PROFILE } from './data/portfolio';
import type { ExhibitionPlate } from './data/portfolio';
import type { SceneConfig } from './engine/MasterTimeline';
import { HorizontalExperience } from './engine/HorizontalExperience';
import { HorizontalScene } from './engine/HorizontalScene';
import { SceneNavigation } from './components/Navigation/SceneNavigation';
import { ExhibitionCanvas } from './components/WebGLCanvas/ExhibitionCanvas';
import { MonogramAM } from './components/MonogramAM/MonogramAM';
import { PlateModal } from './components/PlateModal/PlateModal';
import { EntranceScene } from './components/Scenes/EntranceScene';
import { PhilosophyScene } from './components/Scenes/PhilosophyScene';
import { AboutScene } from './components/Scenes/AboutScene';
import { ExpertiseUIUXScene } from './components/Scenes/ExpertiseUIUXScene';
import { ExpertiseFrontendScene } from './components/Scenes/ExpertiseFrontendScene';
import { ExpertiseBackendScene } from './components/Scenes/ExpertiseBackendScene';
import { IdeaToProductScene } from './components/Scenes/IdeaToProductScene';
import { BeyondSurfaceScene } from './components/Scenes/BeyondSurfaceScene';
import { ExhibitionRoom } from './components/Rooms/ExhibitionRoom';
import { ProcessScene } from './components/Scenes/ProcessScene';
import { FinalStatementScene } from './components/Scenes/FinalStatementScene';
import { ContactScene } from './components/Scenes/ContactScene';
import styles from './App.module.css';

const SCENE_CONFIGS: SceneConfig[] = CHAPTERS.map((ch) => ({
  id: ch.id,
  index: ch.index,
  title: ch.label,
  shortTitle: ch.shortLabel,
  theme: ch.theme,
}));

export default function App() {
  const introRef = useRef<HTMLDivElement>(null);
  const scrollProgressRef = useRef(0);
  const scrollVelocityRef = useRef(0);

  const [introDone, setIntroDone] = useState(false);
  const [selectedPlate, setSelectedPlate] = useState<ExhibitionPlate | null>(null);
  const [statementTheme, setStatementTheme] = useState<'dark' | 'light'>('dark');

  // Brief masked AM monogram intro revealing Scene 01 seamlessly
  const handleIntroComplete = useCallback(() => {
    const overlay = introRef.current;
    if (!overlay) {
      setIntroDone(true);
      return;
    }

    gsap.to(overlay, {
      opacity: 0,
      duration: 0.5,
      delay: 0.14,
      ease: 'power3.inOut',
      onComplete: () => {
        setIntroDone(true);
      },
    });
  }, []);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setIntroDone(true);
      return;
    }

    // Safety timer guarantees intro curtain never lingers even if tab is backgrounded
    const fallbackTimer = window.setTimeout(() => {
      setIntroDone(true);
    }, 2400);

    return () => window.clearTimeout(fallbackTimer);
  }, []);

  const handleSelectAdjacentPlate = useCallback((direction: -1 | 1) => {
    setSelectedPlate((current) => {
      if (!current) return null;
      const idx = EXHIBITION_PLATES.findIndex((p) => p.id === current.id);
      const nextIdx = (idx + direction + EXHIBITION_PLATES.length) % EXHIBITION_PLATES.length;
      return EXHIBITION_PLATES[nextIdx];
    });
  }, []);

  return (
    <div className={styles.appRoot}>
      <a href="#main-exhibition" className="skip-link">
        Skip to exhibition content
      </a>

      {/* Fixed lazy-loaded GLSL architectural gallery light wall */}
      <ExhibitionCanvas
        scrollProgressRef={scrollProgressRef}
        scrollVelocityRef={scrollVelocityRef}
      />

      {/* Short masked AM monogram entrance curtain */}
      {!introDone && (
        <div ref={introRef} className={styles.introOverlay} aria-hidden="true">
          <MonogramAM
            size={104}
            animate
            useMaskReveal
            strokeWidth={2.0}
            showFrame
            onComplete={handleIntroComplete}
          />
          <span className={`type-mono-index ${styles.introCaption}`}>{PROFILE.name}</span>
        </div>
      )}

      {/* Coordinated Master Scrolling Engine (Horizontal on desktop, Pinned Vertical on mobile) */}
      <HorizontalExperience
        initialScenes={SCENE_CONFIGS}
        disableKeyboard={selectedPlate !== null}
        externalProgressRef={scrollProgressRef}
        externalVelocityRef={scrollVelocityRef}
        overlay={<SceneNavigation statementThemeOverride={statementTheme} />}
      >
        <HorizontalScene {...SCENE_CONFIGS[0]} widthMode="full" surface="transparent">
          <EntranceScene introDone={introDone} />
        </HorizontalScene>

        <HorizontalScene {...SCENE_CONFIGS[1]} widthMode="full" surface="transparent">
          <PhilosophyScene />
        </HorizontalScene>

        <HorizontalScene {...SCENE_CONFIGS[2]} widthMode="full" surface="parchment">
          <AboutScene />
        </HorizontalScene>

        <HorizontalScene {...SCENE_CONFIGS[3]} widthMode="full" surface="transparent">
          <ExpertiseUIUXScene />
        </HorizontalScene>

        <HorizontalScene {...SCENE_CONFIGS[4]} widthMode="full" surface="transparent">
          <ExpertiseFrontendScene />
        </HorizontalScene>

        <HorizontalScene {...SCENE_CONFIGS[5]} widthMode="full" surface="transparent">
          <ExpertiseBackendScene />
        </HorizontalScene>

        <HorizontalScene {...SCENE_CONFIGS[6]} widthMode="full" surface="parchment">
          <IdeaToProductScene />
        </HorizontalScene>

        <HorizontalScene {...SCENE_CONFIGS[7]} widthMode="full" surface="transparent">
          <BeyondSurfaceScene />
        </HorizontalScene>

        <HorizontalScene {...SCENE_CONFIGS[8]} widthMode="wide" surface="transparent">
          <ExhibitionRoom onSelectPlate={setSelectedPlate} />
        </HorizontalScene>

        <HorizontalScene {...SCENE_CONFIGS[9]} widthMode="full" surface="transparent">
          <ProcessScene />
        </HorizontalScene>

        <HorizontalScene {...SCENE_CONFIGS[10]} widthMode="full" surface="obsidian">
          <FinalStatementScene onPolarityChange={setStatementTheme} />
        </HorizontalScene>

        <HorizontalScene {...SCENE_CONFIGS[11]} widthMode="full" surface="parchment" isLast>
          <ContactScene />
        </HorizontalScene>
      </HorizontalExperience>

      {/* Fullscreen case-study dossier modal */}
      <PlateModal
        plate={selectedPlate}
        onClose={() => setSelectedPlate(null)}
        onSelectAdjacent={handleSelectAdjacentPlate}
      />
    </div>
  );
}
