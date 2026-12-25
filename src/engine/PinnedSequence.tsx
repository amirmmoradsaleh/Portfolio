import { useEffect } from 'react';
import type { ReactNode } from 'react';
import type { PinnedSequenceBuilder, TravelParallaxBuilder } from './MasterTimeline';
import { useHorizontalEngine } from './HorizontalExperience';

interface PinnedSequenceProps {
  /** Scene ID this pinned sequence belongs to */
  sceneId: string;
  /** Scroll distance expressed as a multiple of viewport height (e.g. 1.5 = 150vh dwell) */
  distanceFactor: number;
  /** Builds internal enter / transform / exit animations into the reserved master timeline segment */
  buildTimeline: PinnedSequenceBuilder;
  children?: ReactNode;
}

/**
 * Registers an internal animation sequence that pauses horizontal travel while the
 * visitor continues scrolling vertically through the scene's dedicated scroll segment.
 * Creates zero competing ScrollTriggers.
 */
export function PinnedSequence({
  sceneId,
  distanceFactor,
  buildTimeline,
  children,
}: PinnedSequenceProps) {
  const { attachPinnedSequence } = useHorizontalEngine();

  useEffect(() => {
    return attachPinnedSequence(sceneId, distanceFactor, buildTimeline);
  }, [sceneId, distanceFactor, buildTimeline, attachPinnedSequence]);

  return <>{children}</>;
}

/**
 * Registers continuous non-pinned parallax animations tied strictly to a scene's
 * horizontal travel segment inside the master timeline.
 */
export function useTravelParallax(sceneId: string, buildParallax: TravelParallaxBuilder) {
  const { attachTravelParallax } = useHorizontalEngine();

  useEffect(() => {
    return attachTravelParallax(sceneId, buildParallax);
  }, [sceneId, buildParallax, attachTravelParallax]);
}
