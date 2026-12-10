import type { SectionId } from '../data/portfolioData';
import { snapAllScrollAnimations } from '../hooks/useScrollController';

const PINNED_LANDING_RATIO: Record<SectionId, number | null> = {
  home: null,
  about: 0.85,
  experience: 0.08,
  skills: 0.08,
  projects: 0,
  leadership: 0.08,
  achievements: 0.08,
  certificates: 0.08,
  contact: null,
};

const TRACK_ID_MAP: Partial<Record<SectionId, string>> = {
  about: 'about-scroll-track',
  experience: 'exp-scroll-track',
  skills: 'skills-scroll-track',
  projects: 'projects-scroll-track',
  leadership: 'lv-scroll-track',
  achievements: 'lead-scroll-track',
  certificates: 'ribbon-scroll-track',
};

/**
 * Instantly jumps to a section's informative resting state and snaps all scroll animations
 * so pinned sections never replay transitions awkwardly on nav clicks.
 */
export function jumpTo(sectionId: SectionId): void {
  if (typeof window === 'undefined') return;

  const isPinnedMotion = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (sectionId === 'home') {
    window.scrollTo({ top: 0, behavior: 'instant' });
    snapAllScrollAnimations();
    return;
  }

  const sectionEl = document.getElementById(sectionId);
  if (!sectionEl) return;

  const landingRatio = PINNED_LANDING_RATIO[sectionId];
  const trackId = TRACK_ID_MAP[sectionId];
  const trackEl = trackId ? document.getElementById(trackId) : null;

  let targetTop = sectionEl.getBoundingClientRect().top + window.scrollY;

  if (isPinnedMotion && landingRatio !== null && trackEl) {
    const trackTop = trackEl.getBoundingClientRect().top + window.scrollY;
    const scrollable = Math.max(0, trackEl.offsetHeight - window.innerHeight);
    targetTop = trackTop + landingRatio * scrollable;
  }

  window.scrollTo({ top: Math.max(0, Math.round(targetTop)), behavior: 'instant' });
  snapAllScrollAnimations();
}
