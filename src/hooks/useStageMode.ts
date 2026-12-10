import { useEffect, useState } from 'react';

export interface StageMode {
  isDesktopViewport: boolean;
  prefersReducedMotion: boolean;
  isMotionActive: boolean;
  isPinnedDesktop: boolean;
}

const DESKTOP_QUERY = '(min-width: 1024px)';
const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

function readStageMode(): StageMode {
  if (typeof window === 'undefined') {
    return {
      isDesktopViewport: true,
      prefersReducedMotion: false,
      isMotionActive: true,
      isPinnedDesktop: true,
    };
  }
  const isDesktopViewport = window.matchMedia(DESKTOP_QUERY).matches;
  const prefersReducedMotion = window.matchMedia(REDUCED_MOTION_QUERY).matches;
  return {
    isDesktopViewport,
    prefersReducedMotion,
    isMotionActive: !prefersReducedMotion,
    isPinnedDesktop: isDesktopViewport && !prefersReducedMotion,
  };
}

/**
 * Shared viewport-sizing vs. prefers-reduced-motion stage contract across sections.
 */
export function useStageMode(): StageMode {
  const [mode, setMode] = useState<StageMode>(readStageMode);

  useEffect(() => {
    const desktopMq = window.matchMedia(DESKTOP_QUERY);
    const motionMq = window.matchMedia(REDUCED_MOTION_QUERY);

    const sync = () => {
      setMode(readStageMode());
    };

    desktopMq.addEventListener('change', sync);
    motionMq.addEventListener('change', sync);
    return () => {
      desktopMq.removeEventListener('change', sync);
      motionMq.removeEventListener('change', sync);
    };
  }, []);

  return mode;
}
