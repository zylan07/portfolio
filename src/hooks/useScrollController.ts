import type { SectionId } from '../data/portfolioData';

export function dtLerpFactor(dtSec: number, tauSec = 0.21): number {
  const clampedDt = Math.min(Math.max(dtSec, 0), 0.1);
  return 1 - Math.exp(-clampedDt / tauSec);
}

export interface NavScrollState {
  activeSectionId: SectionId;
  isPastHero: boolean;
}

const ORDERED_SECTIONS: SectionId[] = [
  'home',
  'about',
  'experience',
  'skills',
  'projects',
  'leadership',
  'achievements',
  'certificates',
  'contact',
];

interface AnimationEntry {
  targetEl: Element;
  isVisible: boolean;
  dirty: boolean;
  onFrame: (dtSec: number, isVisible: boolean, snapNow?: boolean) => boolean;
  onResize?: () => void;
  getSettleTargetTop?: () => number | null;
  observer: IntersectionObserver | null;
}

const entries = new Set<AnimationEntry>();
const navListeners = new Set<(state: NavScrollState) => void>();

let rafId = 0;
let lastTimeMs = 0;
let listenersAttached = false;
let settleTimerId: number | null = null;
let programmaticJumpUntilMs = 0;
let activePointerDown = false;

let currentNavState: NavScrollState = {
  activeSectionId: 'home',
  isPastHero: false,
};

export function computeNavState(): NavScrollState {
  if (typeof window === 'undefined') return currentNavState;

  const heroEl = document.getElementById('home');
  const isPastHero = heroEl ? heroEl.getBoundingClientRect().bottom <= 64 : window.scrollY > 400;

  let activeSectionId: SectionId = 'home';
  const thresholdY = window.innerHeight * 0.4;

  for (let i = 0; i < ORDERED_SECTIONS.length; i++) {
    const id = ORDERED_SECTIONS[i];
    const el = document.getElementById(id);
    if (!el) continue;
    const rect = el.getBoundingClientRect();
    if (rect.top <= thresholdY) {
      activeSectionId = id;
    }
  }

  if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 24) {
    activeSectionId = 'contact';
  }

  return { activeSectionId, isPastHero };
}

function broadcastNavState() {
  const next = computeNavState();

  if (
    next.activeSectionId !== currentNavState.activeSectionId ||
    next.isPastHero !== currentNavState.isPastHero
  ) {
    currentNavState = next;
    navListeners.forEach((cb) => cb(next));
  } else {
    currentNavState = next;
  }
}

export function getNavScrollState(): NavScrollState {
  return currentNavState;
}

export function subscribeNavState(cb: (state: NavScrollState) => void): () => void {
  attachGlobalListeners();
  navListeners.add(cb);
  const next = computeNavState();
  currentNavState = next;
  cb(next);
  return () => {
    navListeners.delete(cb);
    detachGlobalListenersIfEmpty();
  };
}

function scheduleTick() {
  if (rafId !== 0 || entries.size === 0) return;
  lastTimeMs = performance.now();
  rafId = window.requestAnimationFrame(step);
}

function step(nowMs: number) {
  rafId = 0;
  const dtSec = Math.min(Math.max((nowMs - lastTimeMs) / 1000, 0), 0.1);
  lastTimeMs = nowMs;

  let anyActive = false;
  entries.forEach((entry) => {
    if (!entry.isVisible && !entry.dirty) return;
    const keepRunning = entry.onFrame(dtSec, entry.isVisible, false);
    entry.dirty = keepRunning && entry.isVisible;
    if (entry.dirty) {
      anyActive = true;
    }
  });

  if (anyActive) {
    rafId = window.requestAnimationFrame(step);
  }
}

function wakeVisibleEntries(markAll = false) {
  let hasWork = false;
  entries.forEach((entry) => {
    if (markAll || entry.isVisible) {
      entry.dirty = true;
      hasWork = true;
    }
  });
  if (hasWork) scheduleTick();
}

function scheduleSettleSnap() {
  if (typeof window === 'undefined') return;
  if (settleTimerId !== null) {
    window.clearTimeout(settleTimerId);
    settleTimerId = null;
  }

  if (
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
    performance.now() < programmaticJumpUntilMs ||
    activePointerDown
  ) {
    return;
  }

  settleTimerId = window.setTimeout(() => {
    settleTimerId = null;
    if (activePointerDown || performance.now() < programmaticJumpUntilMs) return;

    entries.forEach((entry) => {
      if (!entry.isVisible || !entry.getSettleTargetTop) return;
      const targetTop = entry.getSettleTargetTop();
      if (targetTop !== null && Math.abs(targetTop - window.scrollY) > 6) {
        programmaticJumpUntilMs = performance.now() + 450;
        window.scrollTo({ top: targetTop, behavior: 'smooth' });
      }
    });
  }, 220);
}

function handleScroll() {
  broadcastNavState();
  if (entries.size === 0) return;
  wakeVisibleEntries(false);
  scheduleSettleSnap();
}

function handleResize() {
  broadcastNavState();
  if (entries.size === 0) return;
  entries.forEach((entry) => {
    entry.onResize?.();
    if (entry.isVisible) {
      entry.dirty = true;
    }
  });
  scheduleTick();
}

function handlePointerDown() {
  activePointerDown = true;
  if (settleTimerId !== null) {
    window.clearTimeout(settleTimerId);
    settleTimerId = null;
  }
}

function handlePointerUp() {
  activePointerDown = false;
}

function attachGlobalListeners() {
  if (listenersAttached || typeof window === 'undefined') return;
  listenersAttached = true;
  window.addEventListener('scroll', handleScroll, { passive: true });
  window.addEventListener('resize', handleResize);
  window.addEventListener('pointerdown', handlePointerDown, { passive: true });
  window.addEventListener('pointerup', handlePointerUp, { passive: true });
  window.addEventListener('pointercancel', handlePointerUp, { passive: true });
  broadcastNavState();
}

function detachGlobalListenersIfEmpty() {
  if (!listenersAttached || (entries.size > 0 || navListeners.size > 0)) return;
  listenersAttached = false;
  window.removeEventListener('scroll', handleScroll);
  window.removeEventListener('resize', handleResize);
  window.removeEventListener('pointerdown', handlePointerDown);
  window.removeEventListener('pointerup', handlePointerUp);
  window.removeEventListener('pointercancel', handlePointerUp);
  if (settleTimerId !== null) {
    window.clearTimeout(settleTimerId);
    settleTimerId = null;
  }
  if (rafId !== 0) {
    window.cancelAnimationFrame(rafId);
    rafId = 0;
  }
}

export function snapAllScrollAnimations() {
  programmaticJumpUntilMs = performance.now() + 400;
  if (settleTimerId !== null) {
    window.clearTimeout(settleTimerId);
    settleTimerId = null;
  }
  entries.forEach((entry) => {
    entry.onFrame(0.016, true, true);
    entry.dirty = false;
  });
  broadcastNavState();
}

export function suppressSettleSnap(durationMs = 450) {
  programmaticJumpUntilMs = performance.now() + durationMs;
  if (settleTimerId !== null) {
    window.clearTimeout(settleTimerId);
    settleTimerId = null;
  }
}

export interface ScrollAnimationOptions {
  targetEl: Element;
  rootMargin?: string;
  onFrame: (dtSec: number, isVisible: boolean, snapNow?: boolean) => boolean;
  onResize?: () => void;
  getSettleTargetTop?: () => number | null;
}

export function registerScrollAnimation(options: ScrollAnimationOptions) {
  attachGlobalListeners();

  const entry: AnimationEntry = {
    targetEl: options.targetEl,
    isVisible: true,
    dirty: true,
    onFrame: options.onFrame,
    onResize: options.onResize,
    getSettleTargetTop: options.getSettleTargetTop,
    observer: null,
  };

  if (typeof IntersectionObserver !== 'undefined') {
    entry.observer = new IntersectionObserver(
      (obsEntries) => {
        obsEntries.forEach((obs) => {
          entry.isVisible = obs.isIntersecting;
          if (obs.isIntersecting) {
            entry.dirty = true;
            scheduleTick();
          }
        });
      },
      { rootMargin: options.rootMargin ?? '240px 0px', threshold: [0, 0.05] }
    );
    entry.observer.observe(options.targetEl);
  }

  entries.add(entry);
  scheduleTick();

  return {
    wake() {
      entry.dirty = true;
      scheduleTick();
    },
    destroy() {
      entry.observer?.disconnect();
      entries.delete(entry);
      detachGlobalListenersIfEmpty();
    },
  };
}
