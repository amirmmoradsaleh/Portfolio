import gsap from 'gsap';

export interface SceneConfig {
  id: string;
  index: string;
  title: string;
  shortTitle: string;
  theme: 'dark' | 'light';
}

export type PinnedSequenceBuilder = (
  tl: gsap.core.Timeline,
  duration: number,
  sceneEl: HTMLElement
) => void;

export type TravelParallaxBuilder = (
  tl: gsap.core.Timeline,
  startTime: number,
  duration: number,
  sceneEl: HTMLElement
) => void;

export interface RegisteredScene {
  config: SceneConfig;
  element: HTMLElement;
  pinDistanceFactor?: number;
  buildPinned?: PinnedSequenceBuilder;
  buildParallax?: TravelParallaxBuilder;
}

export interface SceneTimelineSegment {
  id: string;
  index: string;
  title: string;
  shortTitle: string;
  theme: 'dark' | 'light';
  /** Timeline timestamp where the scene finishes entering and is fully aligned */
  enterTime: number;
  /** Timeline timestamp where the pinned internal sequence starts (same as enterTime) */
  pinStart: number;
  /** Timeline timestamp where the pinned internal sequence ends */
  pinEnd: number;
  /** Timeline timestamp where leaving this scene begins */
  exitTime: number;
  /** Horizontal pixel X offset of this scene inside the track */
  targetX: number;
  /** Normalized progress [0..1] when scene reaches resting position */
  progressAtEnter: number;
  /** Normalized progress [0..1] when scene pin ends */
  progressAtPinEnd: number;
  /** True when the scene has a dedicated pinned pause segment */
  isPinned: boolean;
}

export interface MasterTimelineResult {
  timeline: gsap.core.Timeline;
  segments: SceneTimelineSegment[];
  totalDuration: number;
  maxScrollX: number;
}

/**
 * Constructs a single coordinated GSAP master timeline where:
 * - Each horizontal travel transition duration equals its exact pixel distance.
 * - Each pinned sequence inserts a dedicated dwell segment (horizontal movement pauses)
 *   where continued vertical scrolling scrubs internal enter/transform/exit choreography.
 * - Total ScrollTrigger scroll distance equals `totalDuration`, guaranteeing 1:1 scroll feel
 *   and zero competing pin instances.
 */
export function buildMasterTimeline(
  trackEl: HTMLElement,
  scenes: RegisteredScene[],
  viewportWidth: number,
  viewportHeight: number
): MasterTimelineResult {
  const tl = gsap.timeline({
    defaults: { ease: 'none' },
  });

  const maxScrollX = Math.max(0, trackEl.scrollWidth - viewportWidth);
  const orderedScenes = [...scenes].sort((a, b) => {
    const idxA = Number.parseInt(a.config.index, 10);
    const idxB = Number.parseInt(b.config.index, 10);
    if (!Number.isNaN(idxA) && !Number.isNaN(idxB) && idxA !== idxB) {
      return idxA - idxB;
    }
    const pos = a.element.compareDocumentPosition(b.element);
    if (pos & Node.DOCUMENT_POSITION_FOLLOWING) return -1;
    if (pos & Node.DOCUMENT_POSITION_PRECEDING) return 1;
    return a.element.offsetLeft - b.element.offsetLeft;
  });

  const segments: SceneTimelineSegment[] = [];
  let currentTranslateX = 0;
  gsap.set(trackEl, { x: 0 });
  tl.set(trackEl, { x: 0 }, 0);

  orderedScenes.forEach((scene, idx) => {
    const el = scene.element;
    const clampedOffset = Math.min(maxScrollX, Math.max(0, el.offsetLeft));
    const targetTranslateX = idx === orderedScenes.length - 1 ? -maxScrollX : -clampedOffset;

    // 1. Travel segment into this scene (duration equals exact pixel distance)
    const travelStart = tl.duration();
    const travelDistance = Math.abs(targetTranslateX - currentTranslateX);

    if (travelDistance > 0.5) {
      tl.fromTo(
        trackEl,
        { x: currentTranslateX },
        {
          x: targetTranslateX,
          duration: travelDistance,
          ease: 'none',
          immediateRender: false,
        },
        travelStart
      );

      // Attach continuous non-pinned parallax strictly once inside this scene's travel window
      if (scene.buildParallax) {
        scene.buildParallax(tl, travelStart, travelDistance, scene.element);
      }
    } else if (idx === 0 && scene.buildParallax) {
      // Allow opening scene parallax hook even at initial rest position
      scene.buildParallax(tl, 0, Math.max(1, viewportHeight * 0.5), scene.element);
    }

    currentTranslateX = targetTranslateX;
    const enterTime = tl.duration();

    // 2. Pinned dwell segment: horizontal movement holds stationary at `targetTranslateX`
    const pinDuration =
      scene.buildPinned && scene.pinDistanceFactor && scene.pinDistanceFactor > 0
        ? Math.round(viewportHeight * scene.pinDistanceFactor)
        : 0;

    if (pinDuration > 0 && scene.buildPinned) {
      const internalTl = gsap.timeline({ defaults: { ease: 'none' } });
      scene.buildPinned(internalTl, pinDuration, scene.element);

      // Anchor a zero-movement hold across the exact dwell span using explicit fromTo
      tl.fromTo(
        trackEl,
        { x: targetTranslateX },
        { x: targetTranslateX, duration: pinDuration, ease: 'none', immediateRender: false },
        enterTime
      );
      tl.add(internalTl, enterTime);
    }

    const pinEnd = enterTime + pinDuration;

    // Ensure timeline cursor advances through the full pin duration even if internal animations end slightly earlier
    if (pinDuration > 0 && tl.duration() < pinEnd) {
      tl.to({}, { duration: pinEnd - tl.duration() });
    }

    segments.push({
      id: scene.config.id,
      index: scene.config.index,
      title: scene.config.title,
      shortTitle: scene.config.shortTitle,
      theme: scene.config.theme,
      enterTime,
      pinStart: enterTime,
      pinEnd,
      exitTime: pinEnd,
      targetX: Math.abs(targetTranslateX),
      progressAtEnter: 0,
      progressAtPinEnd: 0,
      isPinned: pinDuration > 0,
    });
  });

  const totalDuration = Math.max(1, tl.duration());

  // Normalize progress positions once total duration is finalized
  for (const seg of segments) {
    seg.progressAtEnter = seg.enterTime / totalDuration;
    seg.progressAtPinEnd = seg.pinEnd / totalDuration;
  }

  return { timeline: tl, segments, totalDuration, maxScrollX };
}

/**
 * Determines which scene owns the current normalized master timeline progress [0..1],
 * plus whether the viewport is currently paused inside a pinned sequence.
 */
export function resolveSceneState(
  progress: number,
  segments: SceneTimelineSegment[],
  totalDuration: number
): { segment: SceneTimelineSegment | null; isPausedInPin: boolean; pinLocalProgress: number } {
  if (segments.length === 0) {
    return { segment: null, isPausedInPin: false, pinLocalProgress: 0 };
  }

  const time = Math.max(0, Math.min(totalDuration, progress * totalDuration));

  // First check exact pinned sequence ownership
  for (const seg of segments) {
    if (seg.isPinned && time >= seg.pinStart && time <= seg.pinEnd) {
      const span = Math.max(1, seg.pinEnd - seg.pinStart);
      return {
        segment: seg,
        isPausedInPin: true,
        pinLocalProgress: (time - seg.pinStart) / span,
      };
    }
  }

  // Otherwise pick the scene whose center arrival window is closest/active
  let active = segments[0];
  for (let i = 0; i < segments.length; i++) {
    const seg = segments[i];
    const nextSeg = segments[i + 1];
    if (!nextSeg) {
      active = seg;
      break;
    }
    const midpoint = seg.pinEnd + (nextSeg.enterTime - seg.pinEnd) * 0.42;
    if (time <= midpoint) {
      active = seg;
      break;
    }
  }

  return { segment: active, isPausedInPin: false, pinLocalProgress: 0 };
}

/**
 * Computes exact vertical scrollY to land cleanly on a target scene (or sub-progress within its pinned sequence).
 */
export function getScrollYForScene(
  stStart: number,
  stEnd: number,
  totalDuration: number,
  segments: SceneTimelineSegment[],
  sceneId: string,
  pinSubProgress = 0
): number | null {
  const seg = segments.find((s) => s.id === sceneId);
  if (!seg || totalDuration <= 0) return null;

  const clampedSub = Math.max(0, Math.min(1, pinSubProgress));
  const targetTime = seg.isPinned
    ? seg.pinStart + (seg.pinEnd - seg.pinStart) * clampedSub
    : seg.enterTime;

  const ratio = Math.max(0, Math.min(1, targetTime / totalDuration));
  return stStart + ratio * (stEnd - stStart);
}
