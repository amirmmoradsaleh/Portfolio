import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { MutableRefObject, ReactNode } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import {
  buildMasterTimeline,
  getScrollYForScene,
  resolveSceneState,
} from './MasterTimeline';
import type {
  PinnedSequenceBuilder,
  RegisteredScene,
  SceneConfig,
  SceneTimelineSegment,
  TravelParallaxBuilder,
} from './MasterTimeline';
import styles from './HorizontalExperience.module.css';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

export interface HorizontalEngineContextValue {
  scenes: SceneConfig[];
  segments: SceneTimelineSegment[];
  activeSceneId: string;
  activeSceneIndex: number;
  isPausedInPin: boolean;
  isHorizontalMode: boolean;
  isReducedMotion: boolean;
  scrollProgressRef: MutableRefObject<number>;
  scrollVelocityRef: MutableRefObject<number>;
  registerScene: (entry: RegisteredScene) => () => void;
  attachPinnedSequence: (
    sceneId: string,
    distanceFactor: number,
    builder: PinnedSequenceBuilder
  ) => () => void;
  attachTravelParallax: (sceneId: string, builder: TravelParallaxBuilder) => () => void;
  navigateToScene: (sceneId: string, pinSubProgress?: number) => void;
  navigateToProgress: (progress: number) => void;
  navigateStep: (delta: -1 | 1) => void;
}

const HorizontalEngineContext = createContext<HorizontalEngineContextValue | null>(null);

export function useHorizontalEngine(): HorizontalEngineContextValue {
  const ctx = useContext(HorizontalEngineContext);
  if (!ctx) {
    throw new Error('useHorizontalEngine must be used inside <HorizontalExperience>.');
  }
  return ctx;
}

interface HorizontalExperienceProps {
  initialScenes: SceneConfig[];
  disableKeyboard?: boolean;
  externalProgressRef?: MutableRefObject<number>;
  externalVelocityRef?: MutableRefObject<number>;
  overlay?: ReactNode;
  children: ReactNode;
}

export function HorizontalExperience({
  initialScenes,
  disableKeyboard = false,
  externalProgressRef,
  externalVelocityRef,
  overlay,
  children,
}: HorizontalExperienceProps) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  const registryRef = useRef<Map<string, RegisteredScene>>(new Map());
  const pinnedRef = useRef<Map<string, { factor: number; builder: PinnedSequenceBuilder }>>(
    new Map()
  );
  const parallaxRef = useRef<Map<string, TravelParallaxBuilder>>(new Map());

  const masterRef = useRef<ReturnType<typeof buildMasterTimeline> | null>(null);
  const stRef = useRef<ScrollTrigger | null>(null);
  const mobileTriggersRef = useRef<Map<string, ScrollTrigger>>(new Map());
  const lenisRef = useRef<Lenis | null>(null);
  const isProgrammaticScrollRef = useRef(false);

  const localProgressRef = useRef(0);
  const localVelocityRef = useRef(0);
  const scrollProgressRef = externalProgressRef ?? localProgressRef;
  const scrollVelocityRef = externalVelocityRef ?? localVelocityRef;

  const [segments, setSegments] = useState<SceneTimelineSegment[]>([]);
  const [activeSceneId, setActiveSceneId] = useState<string>(initialScenes[0]?.id ?? 'entrance');
  const [isPausedInPin, setIsPausedInPin] = useState(false);
  const [isReducedMotion, setIsReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [isHorizontalMode, setIsHorizontalMode] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return (
      window.matchMedia('(min-width: 1024px)').matches &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  });
  const [registryVersion, setRegistryVersion] = useState(0);
  const [layoutVersion, setLayoutVersion] = useState(0);

  const activeSceneIdRef = useRef(activeSceneId);
  activeSceneIdRef.current = activeSceneId;

  const registerScene = useCallback((entry: RegisteredScene) => {
    registryRef.current.set(entry.config.id, entry);
    setRegistryVersion((v) => v + 1);
    return () => {
      registryRef.current.delete(entry.config.id);
      setRegistryVersion((v) => v + 1);
    };
  }, []);

  const attachPinnedSequence = useCallback(
    (sceneId: string, distanceFactor: number, builder: PinnedSequenceBuilder) => {
      pinnedRef.current.set(sceneId, { factor: distanceFactor, builder });
      setRegistryVersion((v) => v + 1);
      return () => {
        pinnedRef.current.delete(sceneId);
        setRegistryVersion((v) => v + 1);
      };
    },
    []
  );

  const attachTravelParallax = useCallback((sceneId: string, builder: TravelParallaxBuilder) => {
    parallaxRef.current.set(sceneId, builder);
    setRegistryVersion((v) => v + 1);
    return () => {
      parallaxRef.current.delete(sceneId);
      setRegistryVersion((v) => v + 1);
    };
  }, []);

  // Track viewport mode & reduced-motion preference so React updates layout classes BEFORE measuring
  useEffect(() => {
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const desktopQuery = window.matchMedia('(min-width: 1024px)');
    let resizeTimer = 0;

    let lastWidth = window.innerWidth;

    const syncMode = () => {
      const reduced = motionQuery.matches;
      const desktop = desktopQuery.matches;
      setIsReducedMotion(reduced);
      setIsHorizontalMode(desktop && !reduced);
    };

    const handleResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        const nextWidth = window.innerWidth;
        const widthChanged = Math.abs(nextWidth - lastWidth) > 2;
        lastWidth = nextWidth;
        syncMode();
        // Ignore vertical-only resizes on mobile (address bar collapse/expand) so ScrollTriggers never reset mid-scroll
        if (widthChanged || desktopQuery.matches) {
          setLayoutVersion((v) => v + 1);
        }
      }, 220);
    };

    syncMode();
    window.addEventListener('resize', handleResize);
    desktopQuery.addEventListener('change', syncMode);
    motionQuery.addEventListener('change', syncMode);

    return () => {
      window.clearTimeout(resizeTimer);
      window.removeEventListener('resize', handleResize);
      desktopQuery.removeEventListener('change', syncMode);
      motionQuery.removeEventListener('change', syncMode);
    };
  }, []);

  // Silky momentum smoothing on mobile/tablet vertical-pinned mode synced 1:1 with GSAP ticker
  useEffect(() => {
    if (isReducedMotion || isHorizontalMode) {
      if (lenisRef.current) {
        lenisRef.current.destroy();
        lenisRef.current = null;
      }
      return;
    }

    const lenis = new Lenis({
      lerp: 0.085,
      smoothWheel: true,
      wheelMultiplier: 0.55,
      syncTouch: true,
      syncTouchLerp: 0.08,
      touchInertiaExponent: 1.08,
      touchMultiplier: 0.52,
      overscroll: false,
      virtualScroll: (data) => {
        isProgrammaticScrollRef.current = false;
        const vh = window.innerHeight || 720;
        const maxDelta = Math.max(54, Math.min(88, vh * 0.11));
        if (Math.abs(data.deltaY) > maxDelta) {
          data.deltaY = Math.sign(data.deltaY) * maxDelta;
        }
        const currentLenis = lenisRef.current;
        if (currentLenis) {
          const lead = currentLenis.targetScroll - currentLenis.animatedScroll;
          const sameDir = (data.deltaY > 0 && lead > 0) || (data.deltaY < 0 && lead < 0);
          if (sameDir && Math.abs(lead) >= vh * 0.42) {
            return false;
          }
        }
        return true;
      },
    });

    lenisRef.current = lenis;

    const onLenisScroll = (e: { scroll: number; limit: number; velocity: number }) => {
      ScrollTrigger.update();
      scrollProgressRef.current = e.limit > 0 ? Math.max(0, Math.min(1, e.scroll / e.limit)) : 0;
      scrollVelocityRef.current = Math.max(-1.5, Math.min(1.5, e.velocity / 32));
    };

    lenis.on('scroll', onLenisScroll);

    const onTick = (time: number) => {
      // Hard brake against unbounded momentum bursts (e.g. rapid consecutive flicks / wheel spins)
      if (!isProgrammaticScrollRef.current) {
        const vh = window.innerHeight || 720;
        const maxLead = vh * 0.46;
        const lead = lenis.targetScroll - lenis.animatedScroll;
        if (Math.abs(lead) > maxLead) {
          const clampedTarget = Math.max(
            0,
            Math.min(lenis.limit, lenis.animatedScroll + Math.sign(lead) * maxLead)
          );
          lenis.scrollTo(clampedTarget, { lerp: 0.085, programmatic: false });
        }
      } else if (Math.abs(lenis.targetScroll - lenis.animatedScroll) < 4) {
        isProgrammaticScrollRef.current = false;
      }
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      isProgrammaticScrollRef.current = false;
      gsap.ticker.remove(onTick);
      lenis.off('scroll', onLenisScroll);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [isHorizontalMode, isReducedMotion, scrollProgressRef, scrollVelocityRef]);

  // Pause Lenis background scroll while a modal overlay is open
  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;
    if (disableKeyboard) {
      lenis.stop();
    } else {
      lenis.start();
    }
  }, [disableKeyboard]);

  // Build / rebuild scroll choreography for desktop horizontal OR mobile vertical pinned OR reduced motion
  useEffect(() => {
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!viewport || !track) return;

    // 1. Reduced-motion accessible static vertical layout
    if (isReducedMotion) {
      setIsPausedInPin(false);
      setSegments([]);
      gsap.set(track, { clearProps: 'transform' });

      track.querySelectorAll<HTMLElement>('[data-scene-id]').forEach((el) => {
        delete el.dataset.pinned;
        el.style.removeProperty('--mobile-pin-height');
      });
      track.querySelectorAll<HTMLElement>('[data-pin-animate]').forEach((el) => {
        gsap.set(el, { clearProps: 'all' });
      });

      const handleReducedScroll = () => {
        const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        scrollProgressRef.current = Math.max(0, Math.min(1, window.scrollY / maxScroll));

        const midY = window.innerHeight * 0.38;
        const sceneEls = Array.from(track.querySelectorAll<HTMLElement>('[data-scene-id]'));
        for (const el of sceneEls) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= midY && rect.bottom >= midY) {
            const nextId = el.dataset.sceneId;
            if (nextId && nextId !== activeSceneIdRef.current) {
              setActiveSceneId(nextId);
            }
            break;
          }
        }
      };

      window.addEventListener('scroll', handleReducedScroll, { passive: true });
      handleReducedScroll();

      return () => {
        window.removeEventListener('scroll', handleReducedScroll);
      };
    }

    // 2. Mobile / tablet (< 1024px) native CSS sticky pinning + scrubbed GSAP ScrollTriggers
    if (!isHorizontalMode) {
      setSegments([]);
      gsap.set(track, { clearProps: 'transform' });

      let cancelled = false;
      let rafId = 0;
      let teardownMobile: (() => void) | null = null;

      const setupMobilePinned = () => {
        if (cancelled) return;

        const registeredList = Array.from(registryRef.current.values()).sort((a, b) => {
          const idxA = Number.parseInt(a.config.index, 10);
          const idxB = Number.parseInt(b.config.index, 10);
          if (!Number.isNaN(idxA) && !Number.isNaN(idxB) && idxA !== idxB) {
            return idxA - idxB;
          }
          return 0;
        });

        if (registeredList.length === 0) return;

        // First pass: assign generous outer section heights for sticky travel so fast swipes never skip animations
        registeredList.forEach((scene) => {
          const pin = pinnedRef.current.get(scene.config.id);
          if (pin && pin.factor > 0) {
            const mobileFactor =
              scene.config.id === 'entrance'
                ? Math.max(0.75, pin.factor * 1.4)
                : Math.min(3.5, Math.max(1.5, pin.factor * 1.25));
            const totalSvh = Math.round(100 + mobileFactor * 100);
            scene.element.dataset.pinned = 'true';
            scene.element.style.setProperty('--mobile-pin-height', `${totalSvh}svh`);
          } else {
            delete scene.element.dataset.pinned;
            scene.element.style.removeProperty('--mobile-pin-height');
          }
        });

        // Force synchronous layout flush so ScrollTrigger reads final sticky heights immediately
        void track.offsetHeight;

        const sceneEls = registeredList.map((s) => s.element);
        const createdTriggers: ScrollTrigger[] = [];
        const createdTimelines: gsap.core.Timeline[] = [];
        mobileTriggersRef.current.clear();

        registeredList.forEach((scene) => {
          const pin = pinnedRef.current.get(scene.config.id);
          const parallax = parallaxRef.current.get(scene.config.id);

          // Skip vertical parallax on ExhibitionRoom mobile cards so vertical spacing stays exact
          if (parallax && scene.config.id !== 'work') {
            const pDur = 1000;
            const pTl = gsap.timeline({ defaults: { ease: 'none' } });
            parallax(pTl, 0, pDur, scene.element);
            if (pTl.duration() < pDur) {
              pTl.to({}, { duration: pDur - pTl.duration() });
            }
            createdTimelines.push(pTl);

            const pSt = ScrollTrigger.create({
              id: `mobile-parallax-${scene.config.id}`,
              trigger: scene.element,
              start: 'top 95%',
              end: 'top 12%',
              scrub: true,
              animation: pTl,
              invalidateOnRefresh: true,
            });
            createdTriggers.push(pSt);
          }

          if (pin && pin.factor > 0) {
            const tlDur = 1000;
            // Finish internal animation cleanly at 80% and hold completed state for the final 20%
            const animDur = 800;
            const tl = gsap.timeline({ defaults: { ease: 'none' } });
            pin.builder(tl, animDur, scene.element);

            if (tl.duration() < tlDur) {
              tl.to({}, { duration: tlDur - tl.duration() });
            }
            createdTimelines.push(tl);

            // scrub: true keeps timelines 1:1 with Lenis smoothing so scenes never skip past mid-animation
            const st = ScrollTrigger.create({
              id: `mobile-sticky-${scene.config.id}`,
              trigger: scene.element,
              start: 'top top',
              end: 'bottom bottom',
              scrub: true,
              animation: tl,
              invalidateOnRefresh: true,
              onToggle: (self) => {
                if (self.isActive) {
                  setActiveSceneId(scene.config.id);
                  setIsPausedInPin(true);
                }
              },
              onLeave: () => setIsPausedInPin(false),
              onLeaveBack: () => setIsPausedInPin(false),
            });

            createdTriggers.push(st);
            mobileTriggersRef.current.set(scene.config.id, st);
          }
        });

        let cachedMaxScroll = Math.max(
          1,
          document.documentElement.scrollHeight - window.innerHeight
        );
        let activeRaf = 0;

        const updateActiveScene = () => {
          activeRaf = 0;
          if (!lenisRef.current) {
            scrollProgressRef.current = Math.max(0, Math.min(1, window.scrollY / cachedMaxScroll));
          }

          let foundActivePin = false;
          for (const [id, st] of mobileTriggersRef.current.entries()) {
            if (st.isActive) {
              foundActivePin = true;
              if (id !== activeSceneIdRef.current) {
                setActiveSceneId(id);
              }
              break;
            }
          }
          if (!foundActivePin) {
            const midY = window.innerHeight * 0.38;
            for (const el of sceneEls) {
              const rect = el.getBoundingClientRect();
              if (rect.top <= midY && rect.bottom >= midY) {
                const nextId = el.dataset.sceneId;
                if (nextId && nextId !== activeSceneIdRef.current) {
                  setActiveSceneId(nextId);
                }
                break;
              }
            }
          }
        };

        const handleVerticalProgress = () => {
          if (!activeRaf) {
            activeRaf = requestAnimationFrame(updateActiveScene);
          }
        };

        const handleRefresh = () => {
          cachedMaxScroll = Math.max(
            1,
            document.documentElement.scrollHeight - window.innerHeight
          );
          lenisRef.current?.resize();
        };

        ScrollTrigger.addEventListener('refresh', handleRefresh);
        window.addEventListener('scroll', handleVerticalProgress, { passive: true });
        ScrollTrigger.refresh();
        handleRefresh();
        updateActiveScene();

        teardownMobile = () => {
          if (activeRaf) cancelAnimationFrame(activeRaf);
          ScrollTrigger.removeEventListener('refresh', handleRefresh);
          window.removeEventListener('scroll', handleVerticalProgress);
          createdTriggers.forEach((st) => st.kill());
          createdTimelines.forEach((tl) => tl.kill());
          mobileTriggersRef.current.clear();
          registeredList.forEach((scene) => {
            delete scene.element.dataset.pinned;
            scene.element.style.removeProperty('--mobile-pin-height');
          });
        };
      };

      // Wait one frame for CSS mobile heights to settle before creating ScrollTriggers
      rafId = requestAnimationFrame(setupMobilePinned);

      return () => {
        cancelled = true;
        cancelAnimationFrame(rafId);
        if (teardownMobile) teardownMobile();
      };
    }

    // 3. Desktop horizontal mode with SINGLE master ScrollTrigger
    let teardownCurrent: (() => void) | null = null;
    let rafId = 0;
    let retries = 0;
    let cancelled = false;

    const setupHorizontal = () => {
      if (cancelled) return;

      const registeredList: RegisteredScene[] = Array.from(registryRef.current.values()).map(
        (scene) => {
          delete scene.element.dataset.pinned;
          scene.element.style.removeProperty('--mobile-pin-height');
          const pin = pinnedRef.current.get(scene.config.id);
          const parallax = parallaxRef.current.get(scene.config.id);
          return {
            ...scene,
            pinDistanceFactor: pin?.factor,
            buildPinned: pin?.builder,
            buildParallax: parallax,
          };
        }
      );

      if (registeredList.length === 0) return;

      // Guarantee flex-row layout is actually expanded before measuring offsets & maxScrollX
      const vw = window.innerWidth;
      if (registeredList.length > 1 && track.scrollWidth <= vw && retries < 10) {
        retries += 1;
        rafId = requestAnimationFrame(setupHorizontal);
        return;
      }

      const built = buildMasterTimeline(track, registeredList, vw, window.innerHeight);
      masterRef.current = built;
      setSegments(built.segments);

      const st = ScrollTrigger.create({
        id: 'master-horizontal-exhibition',
        trigger: viewport,
        start: 'top top',
        end: () => `+=${built.totalDuration}`,
        pin: true,
        scrub: 0.65,
        animation: built.timeline,
        invalidateOnRefresh: false,
        anticipatePin: 1,
        onUpdate: (self) => {
          scrollProgressRef.current = self.progress;
          scrollVelocityRef.current = self.getVelocity() / 1600;

          const resolved = resolveSceneState(self.progress, built.segments, built.totalDuration);
          if (resolved.segment && resolved.segment.id !== activeSceneIdRef.current) {
            setActiveSceneId(resolved.segment.id);
          }
          setIsPausedInPin((prev) =>
            prev === resolved.isPausedInPin ? prev : resolved.isPausedInPin
          );
        },
      });

      stRef.current = st;

      // Keep progress synced right after construction (handles reloads mid-scroll)
      const initialResolved = resolveSceneState(st.progress, built.segments, built.totalDuration);
      if (initialResolved.segment) {
        setActiveSceneId(initialResolved.segment.id);
      }

      const velocityDecay = window.setInterval(() => {
        scrollVelocityRef.current *= 0.86;
        if (Math.abs(scrollVelocityRef.current) < 0.002) {
          scrollVelocityRef.current = 0;
        }
      }, 40);

      ScrollTrigger.refresh();
      scrollProgressRef.current = st.progress;
      built.timeline.progress(st.progress);
      if (st.progress <= 0.0001) {
        gsap.set(track, { x: 0 });
      }

      teardownCurrent = () => {
        window.clearInterval(velocityDecay);
        st.kill();
        built.timeline.kill();
        stRef.current = null;
        masterRef.current = null;
      };
    };

    // Wait one animation frame so child refs, styles & fonts settle before measuring track widths
    rafId = requestAnimationFrame(setupHorizontal);

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      if (teardownCurrent) teardownCurrent();
    };
  }, [isHorizontalMode, isReducedMotion, registryVersion, layoutVersion, scrollProgressRef, scrollVelocityRef]);

  const navigateToScene = useCallback(
    (sceneId: string, pinSubProgress = 0) => {
      const st = stRef.current;
      const built = masterRef.current;

      if (isHorizontalMode && st && built) {
        const targetY = getScrollYForScene(
          st.start,
          st.end,
          built.totalDuration,
          built.segments,
          sceneId,
          pinSubProgress
        );
        if (targetY !== null) {
          const jumpDistance = Math.abs(targetY - window.scrollY);
          window.scrollTo({
            top: targetY,
            behavior: isReducedMotion || jumpDistance > 4500 ? 'auto' : 'smooth',
          });
          return;
        }
      }

      // Mobile vertical pinned scroll targeting exact pin start/sub-progress
      const mobileSt = mobileTriggersRef.current.get(sceneId);
      if (!isHorizontalMode && !isReducedMotion && mobileSt) {
        const clamped = Math.max(0, Math.min(1, pinSubProgress));
        const targetY = mobileSt.start + clamped * (mobileSt.end - mobileSt.start);
        if (lenisRef.current) {
          isProgrammaticScrollRef.current = true;
          lenisRef.current.scrollTo(targetY, { duration: 1.05 });
        } else {
          window.scrollTo({ top: targetY, behavior: 'smooth' });
        }
        return;
      }

      // Linear fallback scroll
      const el = trackRef.current?.querySelector<HTMLElement>(`[data-scene-id="${sceneId}"]`);
      if (el) {
        if (lenisRef.current && !isReducedMotion) {
          isProgrammaticScrollRef.current = true;
          lenisRef.current.scrollTo(el, { duration: 1.05 });
        } else {
          el.scrollIntoView({
            behavior: isReducedMotion ? 'auto' : 'smooth',
            block: 'start',
          });
        }
      }
    },
    [isHorizontalMode, isReducedMotion]
  );

  const navigateToProgress = useCallback(
    (progress: number) => {
      const clamped = Math.max(0, Math.min(1, progress));
      const st = stRef.current;
      if (isHorizontalMode && st) {
        const targetY = st.start + clamped * (st.end - st.start);
        window.scrollTo({ top: targetY, behavior: 'smooth' });
      } else {
        const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        const targetY = clamped * maxScroll;
        if (lenisRef.current) {
          isProgrammaticScrollRef.current = true;
          lenisRef.current.scrollTo(targetY, { duration: 0.9 });
        } else {
          window.scrollTo({ top: targetY, behavior: 'smooth' });
        }
      }
    },
    [isHorizontalMode]
  );

  const navigateStep = useCallback(
    (delta: -1 | 1) => {
      const currentIdx = initialScenes.findIndex((s) => s.id === activeSceneIdRef.current);
      if (currentIdx === -1) return;
      const nextIdx = Math.max(0, Math.min(initialScenes.length - 1, currentIdx + delta));
      if (nextIdx !== currentIdx) {
        navigateToScene(initialScenes[nextIdx].id);
      }
    },
    [initialScenes, navigateToScene]
  );

  // Accessible keyboard navigation (ArrowRight/ArrowLeft/Home/End) when modal is closed
  useEffect(() => {
    if (disableKeyboard) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        navigateStep(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        navigateStep(-1);
      } else if (e.key === 'Home') {
        e.preventDefault();
        navigateToScene(initialScenes[0]?.id ?? 'entrance');
      } else if (e.key === 'End') {
        e.preventDefault();
        navigateToScene(initialScenes[initialScenes.length - 1]?.id ?? 'contact');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [disableKeyboard, initialScenes, navigateStep, navigateToScene]);

  const activeSceneIndex = Math.max(
    0,
    initialScenes.findIndex((s) => s.id === activeSceneId)
  );

  const value = useMemo<HorizontalEngineContextValue>(
    () => ({
      scenes: initialScenes,
      segments,
      activeSceneId,
      activeSceneIndex,
      isPausedInPin,
      isHorizontalMode,
      isReducedMotion,
      scrollProgressRef,
      scrollVelocityRef,
      registerScene,
      attachPinnedSequence,
      attachTravelParallax,
      navigateToScene,
      navigateToProgress,
      navigateStep,
    }),
    [
      initialScenes,
      segments,
      activeSceneId,
      activeSceneIndex,
      isPausedInPin,
      isHorizontalMode,
      isReducedMotion,
      scrollProgressRef,
      scrollVelocityRef,
      registerScene,
      attachPinnedSequence,
      attachTravelParallax,
      navigateToScene,
      navigateToProgress,
      navigateStep,
    ]
  );

  const motionMode = isReducedMotion
    ? 'reduced'
    : isHorizontalMode
      ? 'horizontal'
      : 'vertical-pinned';

  const wrapperClass = isHorizontalMode
    ? ''
    : isReducedMotion
      ? `${styles.linearMode} ${styles.reducedMode}`
      : styles.linearMode;

  return (
    <HorizontalEngineContext.Provider value={value}>
      {overlay}
      <div className={wrapperClass} data-motion-mode={motionMode}>
        <main
          id="main-exhibition"
          tabIndex={-1}
          ref={viewportRef}
          className={styles.viewport}
          aria-label="Portfolio exhibition"
        >
          <div ref={trackRef} className={styles.track}>
            {children}
          </div>
        </main>
      </div>
    </HorizontalEngineContext.Provider>
  );
}
