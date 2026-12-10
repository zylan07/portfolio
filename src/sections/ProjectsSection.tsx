import React, { useCallback, useEffect, useRef, useState } from 'react';
import { WorksWheel, type WorksWheelHandle } from '../components/WorksWheel';
import { useTheme, type Theme } from '../context/ThemeContext';
import { ASSETS, getActiveAssetUrl } from '../data/assets';
import {
  ARCHIVE_PROJECTS,
  FEATURED_PROJECTS,
  type FeaturedProjectData,
} from '../data/portfolioData';
import { useDialogA11y } from '../hooks/useDialogA11y';
import {
  registerScrollAnimation,
  suppressSettleSnap,
} from '../hooks/useScrollController';
import { useStageMode } from '../hooks/useStageMode';

function readDomTheme(fallback: Theme): Theme {
  if (typeof document === 'undefined') return fallback;
  const attr = document.documentElement.getAttribute('data-theme');
  return attr === 'light' || attr === 'dark' ? attr : fallback;
}

const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));

export const ProjectsSection: React.FC = () => {
  const { theme } = useTheme();
  const { isMotionActive, prefersReducedMotion } = useStageMode();

  const scrollTrackRef = useRef<HTMLDivElement>(null);
  const wheelRef = useRef<WorksWheelHandle>(null);
  const leftCardRef = useRef<HTMLElement>(null);
  const rightCardRef = useRef<HTMLElement>(null);
  const mobileStripRef = useRef<HTMLElement>(null);
  const archiveBtnRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const closeDrawerBtnRef = useRef<HTMLButtonElement>(null);

  const [domTheme, setDomTheme] = useState<Theme>(() => readDomTheme(theme));
  const [activeIdx, setActiveIdx] = useState(0);
  const [isUnfolded, setIsUnfolded] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [failedArchiveImages, setFailedArchiveImages] = useState<Record<string, boolean>>({});
  const [loadedArchiveImages, setLoadedArchiveImages] = useState<Record<string, boolean>>({});

  const isScrollPinned = isMotionActive;
  const maxTurn = FEATURED_PROJECTS.length;

  const closeDrawer = useCallback(() => setDrawerOpen(false), []);
  useDialogA11y(drawerOpen, drawerRef, closeDrawerBtnRef, closeDrawer);

  // Watch data-theme changes on documentElement cleanly via MutationObserver
  useEffect(() => {
    setDomTheme(readDomTheme(theme));
    if (typeof document === 'undefined' || typeof MutationObserver === 'undefined') return;
    const observer = new MutationObserver(() => {
      setDomTheme(readDomTheme(theme));
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });
    return () => observer.disconnect();
  }, [theme]);

  const handleMorphProgress = useCallback(
    (m: number) => {
      const reveal = prefersReducedMotion ? 1 : clamp((m - 0.35) / 0.65, 0, 1);
      const interactive = reveal >= 0.25 ? 'auto' : 'none';
      const yPx = prefersReducedMotion ? 0 : (1 - reveal) * 10;
      const opacityStr = reveal.toFixed(3);
      const transformStr = `translate3d(0px, ${yPx.toFixed(2)}px, 0px)`;

      [leftCardRef.current, rightCardRef.current, mobileStripRef.current].forEach((el) => {
        if (!el) return;
        el.style.opacity = opacityStr;
        el.style.pointerEvents = interactive;
        el.style.transform = transformStr;
      });
    },
    [prefersReducedMotion]
  );

  // Synchronize pinned vertical scroll track progress (0 -> count) to 3D Hexagon -> Cylinder timeline
  useEffect(() => {
    const scrollTrack = scrollTrackRef.current;

    if (!scrollTrack || !isScrollPinned) {
      const targetTurn = isUnfolded ? activeIdx + 1 : 0;
      wheelRef.current?.setTargetTurn(targetTurn, prefersReducedMotion);
      return;
    }

    const readProgress = (): number => {
      const scrollable = Math.max(1, scrollTrack.offsetHeight - window.innerHeight);
      const rect = scrollTrack.getBoundingClientRect();
      return clamp(-rect.top / scrollable, 0, 1);
    };

    wheelRef.current?.setTargetTurn(readProgress() * maxTurn, true);

    const controller = registerScrollAnimation({
      targetEl: scrollTrack,
      onResize: () => {
        wheelRef.current?.setTargetTurn(readProgress() * maxTurn, true);
      },
      onFrame: (_dtSec, _isVisible, snapNow) => {
        const nextTurn = readProgress() * maxTurn;
        wheelRef.current?.setTargetTurn(nextTurn, Boolean(snapNow));
        return false;
      },
    });

    const ro =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            controller.wake();
          })
        : null;
    ro?.observe(scrollTrack);

    return () => {
      controller.destroy();
      ro?.disconnect();
    };
    // activeIdx & isUnfolded are only read when switching out of pinned scroll mode
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isScrollPinned, prefersReducedMotion, maxTurn]);

  const scrollToTurn = useCallback(
    (targetTurn: number) => {
      const clampedTurn = clamp(targetTurn, 0, maxTurn);
      const scrollTrack = scrollTrackRef.current;

      if (isScrollPinned && scrollTrack && maxTurn > 0) {
        const trackTop = scrollTrack.getBoundingClientRect().top + window.scrollY;
        const totalScrollDist = Math.max(0, scrollTrack.offsetHeight - window.innerHeight);
        const targetTop = trackTop + (clampedTurn / maxTurn) * totalScrollDist;
        suppressSettleSnap(650);
        window.scrollTo({ top: targetTop, behavior: 'smooth' });
        return;
      }

      const nextUnfolded = clampedTurn >= 0.5;
      const nextIdx = clamp(Math.round(Math.max(0, clampedTurn - 1)), 0, maxTurn - 1);
      setIsUnfolded(nextUnfolded);
      setActiveIdx(nextIdx);
      wheelRef.current?.setTargetTurn(clampedTurn, prefersReducedMotion);
    },
    [isScrollPinned, maxTurn, prefersReducedMotion]
  );

  const handleHorizontalDrag = useCallback(
    (deltaPx: number, stageWidth: number) => {
      const scrollTrack = scrollTrackRef.current;
      if (!scrollTrack) return;
      const trackTop = scrollTrack.getBoundingClientRect().top + window.scrollY;
      const totalScrollDist = Math.max(0, scrollTrack.offsetHeight - window.innerHeight);
      if (totalScrollDist <= 0) return;

      const dragSpanPx = Math.max(360, stageWidth * 0.6);
      const scrollDeltaY = (-deltaPx / dragSpanPx) * totalScrollDist;
      const nextY = clamp(window.scrollY + scrollDeltaY, trackTop, trackTop + totalScrollDist);
      suppressSettleSnap(250);
      window.scrollTo({ top: nextY, behavior: 'instant' });
    },
    []
  );

  const handleMobileSwipeEnd = useCallback(
    (turn: number) => {
      setIsUnfolded(turn >= 0.5);
      setActiveIdx(clamp(Math.round(Math.max(0, turn - 1)), 0, Math.max(0, maxTurn - 1)));
    },
    [maxTurn]
  );

  const handleSelectProject = useCallback((proj: FeaturedProjectData) => {
    const targetAction = proj.actions.find((a) => a.primary) ?? proj.actions[0];
    if (targetAction?.href) {
      window.open(targetAction.href, '_blank', 'noopener,noreferrer');
    }
  }, []);

  const handleStageKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (drawerOpen) return;
    const targetTag = (e.target as HTMLElement | null)?.tagName;
    if (targetTag === 'INPUT' || targetTag === 'TEXTAREA') return;

    if (e.key === 'ArrowRight') {
      e.preventDefault();
      scrollToTurn(isUnfolded ? activeIdx + 2 : 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      if (isUnfolded) {
        scrollToTurn(activeIdx);
      }
    } else if (e.key === 'Escape' && isUnfolded) {
      e.preventDefault();
      scrollToTurn(0);
    }
  };

  const activeProject = FEATURED_PROJECTS[activeIdx] ?? FEATURED_PROJECTS[0];
  const totalCount = FEATURED_PROJECTS.length;
  const activeDigits = String(activeIdx + 1).padStart(2, '0');
  const totalDigits = String(totalCount).padStart(2, '0');

  const githubAction = activeProject.actions.find((a) => a.href.includes('github.com'));
  const liveAction = activeProject.actions.find((a) => !a.href.includes('github.com'));

  const renderIconActions = (sizeClass = 'w-[38px] h-[38px] rounded-[12px]') => (
    <div className="inline-flex items-center gap-2 shrink-0">
      {githubAction && (
        <a
          href={githubAction.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${activeProject.title} GitHub repository`}
          title="GitHub Repository"
          className={`${sizeClass} border border-[var(--border-hairline)] proj-text-primary hover:border-coral transition-colors inline-flex items-center justify-center shrink-0`}
        >
          <svg
            className="w-[17px] h-[17px]"
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.15-1.11-1.46-1.11-1.46-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.89 1.52 2.34 1.08 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.64 0 0 .84-.27 2.75 1.02a9.56 9.56 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.37.2 2.39.1 2.64.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.85v2.75c0 .27.18.58.69.48A10 10 0 0 0 12 2z" />
          </svg>
        </a>
      )}

      {liveAction && (
        <a
          href={liveAction.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${activeProject.title} Live Demo`}
          title="Live Demo"
          className={`${sizeClass} proj-cta-primary hover:opacity-90 transition-opacity inline-flex items-center justify-center shrink-0`}
        >
          <svg
            className="w-[16px] h-[16px]"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
            <polyline points="15 3 21 3 21 9" />
            <line x1="10" y1="14" x2="21" y2="3" />
          </svg>
        </a>
      )}
    </div>
  );

  const renderStepButtons = (sizeClass = 'w-9 h-9 rounded-[11px]') => (
    <div className="inline-flex items-center gap-1.5 shrink-0">
      <button
        type="button"
        onClick={() => scrollToTurn(clamp(activeIdx, 1, totalCount))}
        aria-label="Previous project"
        aria-disabled={activeIdx <= 0}
        className={`${sizeClass} border border-[var(--border-hairline)] font-mono text-xs proj-text-primary hover:border-coral transition-colors inline-flex items-center justify-center ${
          activeIdx <= 0 ? 'opacity-45' : ''
        }`}
      >
        &larr;
      </button>
      <button
        type="button"
        onClick={() => scrollToTurn(clamp(activeIdx + 2, 1, totalCount))}
        aria-label="Next project"
        aria-disabled={activeIdx >= totalCount - 1}
        className={`${sizeClass} border border-[var(--border-hairline)] font-mono text-xs proj-text-primary hover:border-coral transition-colors inline-flex items-center justify-center ${
          activeIdx >= totalCount - 1 ? 'opacity-45' : ''
        }`}
      >
        &rarr;
      </button>
    </div>
  );

  return (
    <section id="projects">
      {/* 320vh mobile/tablet & 420vh desktop Sticky Scroll Track (0->1 Hexagon morph, 1->6 Horizontal Cylinder) */}
      <div
        id="projects-scroll-track"
        ref={scrollTrackRef}
        className={`relative ${isScrollPinned ? 'h-[320vh] min-[1180px]:h-[420vh]' : ''} w-full overflow-x-clip`}
      >
        <div
          id="projects-stage"
          onKeyDown={handleStageKeyDown}
          className={`projects-emerald-stage relative ${
            isScrollPinned
              ? 'sticky top-0 h-[100dvh] overflow-hidden pt-[calc(var(--pill-nav-clearance)+12px)] min-[1180px]:pt-[calc(var(--pill-nav-clearance)+20px)] pb-3 min-[1180px]:pb-6'
              : 'h-auto overflow-x-clip pt-[calc(var(--pill-nav-clearance)+20px)] pb-6'
          } w-full flex flex-col`}
        >
          {/* COMPACT TOP HEADER ROW */}
          <header className="relative z-20 w-full shrink-0">
            <div className="max-w-[1420px] w-full mx-auto px-4 sm:px-8 pb-2 sm:pb-3 header-hairline flex flex-wrap items-center justify-between gap-2 sm:gap-3">
              <div className="flex flex-col gap-0.5 sm:gap-1">
                <div className="inline-flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-coral inline-block shrink-0" />
                  <span className="font-mono text-mono-bar proj-text-muted uppercase">
                    04 &mdash; FEATURED PROJECTS
                  </span>
                </div>
                <div className="flex flex-wrap items-baseline gap-2.5">
                  <h2 className="font-display text-[clamp(1.25rem,2.1vw,1.8rem)] leading-tight font-extrabold proj-text-primary">
                    Selected Works
                  </h2>
                  <span className="font-editorial text-xs sm:text-sec-note proj-text-secondary">
                    &mdash; Production event platforms, industry software &amp; AI systems
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <nav
                  aria-label="Featured projects stepper"
                  className="flex flex-wrap items-center gap-1 font-mono text-mono-bar"
                >
                  {FEATURED_PROJECTS.map((proj, idx) => {
                    const isAct = isUnfolded && idx === activeIdx;
                    return (
                      <button
                        key={proj.num}
                        type="button"
                        data-proj-pill={idx}
                        onClick={() => scrollToTurn(idx + 1)}
                        aria-current={isAct ? 'step' : undefined}
                        className={`min-h-[30px] px-2.5 py-1 rounded-full inline-flex items-center gap-1.5 transition-colors ${
                          isAct ? 'proj-pill-active' : 'proj-pill-idle hover:border-coral'
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full bg-coral ${
                            isAct ? 'inline-block' : 'hidden'
                          } shrink-0`}
                        />
                        <span>{proj.num}</span>
                      </button>
                    );
                  })}
                </nav>

                {isUnfolded && (
                  <button
                    type="button"
                    onClick={() => scrollToTurn(0)}
                    className="proj-btn-outline min-h-[34px] px-3.5 py-1.5 rounded-full font-mono text-mono-bar uppercase hover:border-coral transition-colors inline-flex items-center"
                  >
                    RING
                  </button>
                )}

                <button
                  id="open-archive-btn"
                  ref={archiveBtnRef}
                  type="button"
                  onClick={() => setDrawerOpen(true)}
                  className="cta-arrow-nudge proj-btn-outline min-h-[34px] px-4 py-1.5 rounded-full font-mono text-mono-bar uppercase inline-flex items-center gap-1.5 hover:border-coral transition-colors"
                >
                  <span>ARCHIVE (+{ARCHIVE_PROJECTS.length})</span>
                  <span className="arrow-glyph" aria-hidden="true">
                    &#8599;
                  </span>
                </button>
              </div>
            </div>
          </header>

          {/* 3-COLUMN DESKTOP STAGE + COMPACT MOBILE/TABLET SYNCHRONIZED STRIP */}
          <div className="proj-stage-grid">
            {/* LEFT STATIC CARD (Desktop >= 1180px): Minimal Brief */}
            <aside
              ref={leftCardRef}
              aria-label="Active project brief"
              aria-hidden={!isUnfolded}
              inert={!isUnfolded ? true : undefined}
              style={{
                opacity: 0,
                pointerEvents: 'none',
                transform: 'translate3d(0px, 10px, 0px)',
              }}
              className="proj-side-card hidden min-[1180px]:flex"
            >
              <div className="flex items-center gap-2 pb-2.5 border-b border-[var(--border-hairline)]">
                <span className="w-1.5 h-1.5 rounded-full bg-coral shrink-0" />
                <span className="font-mono text-[11px] font-semibold tabular-nums uppercase tracking-[0.08em]">
                  <span className="proj-text-primary">{activeDigits} / {totalDigits}</span>
                  <span className="proj-text-muted"> &middot; BRIEF</span>
                </span>
              </div>

              <div key={activeProject.num} className="proj-side-content">
                <p className="font-sans text-[13px] leading-relaxed proj-text-secondary">
                  {activeProject.mobileSummary}
                </p>
              </div>

              <div className="pt-2.5 border-t border-[var(--border-hairline)]">
                <div
                  key={activeProject.num}
                  className="proj-side-content inline-flex items-center gap-1.5"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-coral shrink-0" />
                  <span className="font-mono text-[11px] font-semibold proj-text-primary uppercase tabular-nums">
                    {activeProject.dockBadge ?? activeProject.badge}
                  </span>
                </div>
              </div>
            </aside>

            {/* CENTER COLUMN: HEXAGON RING -> TALL 3D HORIZONTAL CYLINDER */}
            <div className="proj-grid-center">
              <WorksWheel
                ref={wheelRef}
                projects={FEATURED_PROJECTS}
                theme={domTheme}
                reducedMotion={prefersReducedMotion}
                isPinnedDesktop={isScrollPinned}
                onActiveChange={setActiveIdx}
                onUnfoldedChange={setIsUnfolded}
                onMorphProgress={handleMorphProgress}
                onSelectProject={handleSelectProject}
                onRequestTurn={scrollToTurn}
                onHorizontalDrag={handleHorizontalDrag}
                onMobileSwipeEnd={handleMobileSwipeEnd}
              />
            </div>

            {/* RIGHT STATIC CARD (Desktop >= 1180px): Minimal Stack & Symbol Actions */}
            <aside
              ref={rightCardRef}
              aria-label="Active project stack and quick actions"
              aria-hidden={!isUnfolded}
              inert={!isUnfolded ? true : undefined}
              style={{
                opacity: 0,
                pointerEvents: 'none',
                transform: 'translate3d(0px, 10px, 0px)',
              }}
              className="proj-side-card hidden min-[1180px]:flex"
            >
              <div key={activeProject.num} className="proj-side-content flex flex-col gap-2.5">
                <span className="font-mono text-[11px] font-semibold tracking-[0.08em] proj-text-muted uppercase">
                  STACK
                </span>
                <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11px] proj-text-secondary">
                  {activeProject.stack.slice(0, 5).map((tech) => (
                    <span
                      key={tech}
                      className="px-2.5 py-1 rounded-full border border-[var(--border-hairline)]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-[var(--border-hairline)] flex items-center justify-between gap-2">
                {renderIconActions('w-[38px] h-[38px] rounded-[12px]')}
                {renderStepButtons('w-9 h-9 rounded-[11px]')}
              </div>
            </aside>

            {/* COMPACT MOBILE / TABLET SYNCHRONIZED STRIP (< 1180px, fades in as m: 0.35 -> 1) */}
            <aside
              ref={mobileStripRef}
              aria-label="Active project details"
              aria-hidden={!isUnfolded && !prefersReducedMotion}
              inert={!isUnfolded && !prefersReducedMotion ? true : undefined}
              style={{
                opacity: prefersReducedMotion ? 1 : 0,
                pointerEvents: prefersReducedMotion ? 'auto' : 'none',
                transform: prefersReducedMotion ? 'none' : 'translate3d(0px, 10px, 0px)',
              }}
              className="proj-mobile-strip min-[1180px]:hidden"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex items-center gap-2 min-w-0">
                  <span className="w-1.5 h-1.5 rounded-full bg-coral shrink-0" />
                  <span className="font-mono text-[11px] font-semibold tabular-nums uppercase tracking-[0.08em]">
                    <span className="proj-text-primary">
                      {activeDigits} / {totalDigits}
                    </span>
                    <span className="proj-text-muted">
                      {' '}
                      &middot; {activeProject.dockBadge ?? activeProject.badge}
                    </span>
                  </span>
                </div>

                <div className="hidden sm:flex flex-wrap items-center gap-1 font-mono text-[10px] proj-text-secondary">
                  {activeProject.stack.slice(0, 3).map((tech) => (
                    <span
                      key={tech}
                      className="px-2 py-0.5 rounded-full border border-[var(--border-hairline)] whitespace-nowrap"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              <p
                key={activeProject.num}
                className="proj-side-content font-sans text-xs sm:text-[13px] leading-snug proj-text-secondary"
              >
                {activeProject.mobileSummary}
              </p>

              <div className="flex items-center justify-between gap-2 pt-2 border-t border-[var(--border-hairline)]">
                <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                  {renderIconActions('w-8 h-8 rounded-[10px]')}
                  <div className="flex sm:hidden flex-wrap items-center gap-1 font-mono text-[10px] proj-text-secondary">
                    {activeProject.stack.slice(0, 3).map((tech) => (
                      <span
                        key={tech}
                        className="px-2 py-0.5 rounded-full border border-[var(--border-hairline)] whitespace-nowrap"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
                {renderStepButtons('w-8 h-8 rounded-[10px]')}
              </div>
            </aside>
          </div>
        </div>
      </div>

      {/* FULL-PAGE PROJECT ARCHIVE POPUP */}
      <div
        id="archive-backdrop"
        onClick={(e) => {
          if (e.target === e.currentTarget) closeDrawer();
        }}
        className={`archive-drawer-backdrop fixed inset-0 z-[70] pt-[calc(var(--pill-nav-clearance)+20px)] pb-5 sm:pb-7 px-4 sm:px-8 ${
          drawerOpen ? 'flex' : 'hidden'
        } items-stretch justify-center`}
        aria-hidden={!drawerOpen}
        inert={!drawerOpen ? true : undefined}
      >
        <div
          id="archive-drawer"
          ref={drawerRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby="archive-drawer-title"
          className="archive-popup-surface w-full max-w-[1440px] h-full rounded-2xl shadow-2xl flex flex-col overflow-hidden"
        >
          <div className="h-1 w-full bg-coral shrink-0" />

          <div className="shrink-0 px-6 sm:px-8 py-4 border-b border-[var(--border-hairline)] flex items-center justify-between gap-4">
            <div className="flex flex-col gap-1 min-w-0">
              <div className="inline-flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-coral inline-block shrink-0" />
                <span
                  id="archive-drawer-title"
                  className="font-mono text-mono-bar proj-text-secondary uppercase"
                >
                  SECONDARY ARCHIVE (+{ARCHIVE_PROJECTS.length})
                </span>
              </div>
              <p className="font-editorial text-sm proj-text-muted">
                Additional engineering builds &amp; prototypes across multimodal AI, geospatial
                analytics, utilities &amp; Flutter.
              </p>
            </div>
            <button
              id="close-archive-btn"
              ref={closeDrawerBtnRef}
              type="button"
              onClick={closeDrawer}
              aria-label="Close archive popup"
              className="w-9 h-9 rounded-full border border-[var(--border-hairline)] inline-flex items-center justify-center proj-text-primary hover:border-coral transition-colors shrink-0"
            >
              &times;
            </button>
          </div>

          <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-6 sm:px-8 py-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {ARCHIVE_PROJECTS.map((item) => {
                const archiveImgUrl = getActiveAssetUrl(ASSETS[item.assetId]);
                const documentPdfUrl = item.documentPdfAssetId
                  ? getActiveAssetUrl(ASSETS[item.documentPdfAssetId])
                  : null;
                const isArchiveImgLoaded = Boolean(loadedArchiveImages[item.assetId]);
                const showArchiveImg = Boolean(archiveImgUrl) && !failedArchiveImages[item.assetId];
                return (
                  <article
                    key={item.code}
                    className="archive-grid-card p-4 sm:p-5 flex flex-col justify-between gap-4"
                  >
                    <div>
                      <div
                        style={{ aspectRatio: '1855 / 1018' }}
                        className={`screenshot-bay w-full flex flex-col items-center justify-center px-4 text-center ${
                          drawerOpen && showArchiveImg && !isArchiveImgLoaded ? 'img-bay-shimmer' : ''
                        }`}
                      >
                        {drawerOpen && showArchiveImg && archiveImgUrl ? (
                          <img
                            src={archiveImgUrl}
                            alt={item.title}
                            loading="lazy"
                            decoding="async"
                            data-loaded={isArchiveImgLoaded}
                            onLoad={() =>
                              setLoadedArchiveImages((prev) => ({
                                ...prev,
                                [item.assetId]: true,
                              }))
                            }
                            onError={() =>
                              setFailedArchiveImages((prev) => ({
                                ...prev,
                                [item.assetId]: true,
                              }))
                            }
                            className="img-blur-reveal absolute inset-0 w-full h-full object-contain block"
                          />
                        ) : (
                          <div className="flex flex-col items-center justify-center gap-2">
                            <span className="inline-flex items-center gap-1.5 font-mono text-mono-xs text-sage-meta uppercase tracking-[0.14em]">
                              <span className="w-1.5 h-1.5 rounded-full bg-coral shrink-0" />
                              <span>{item.code}</span>
                            </span>
                            <span className="font-mono text-xs sm:text-[13px] font-semibold tracking-[0.22em] text-silk-cream uppercase">
                              COMING SOON
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="mt-3.5">
                        <span className="font-mono text-mono-card proj-text-muted uppercase">
                          {item.code}
                        </span>
                        <h3 className="mt-1 font-display text-lg font-extrabold proj-text-primary leading-snug">
                          {item.title}
                        </h3>
                        <p className="mt-1.5 font-sans text-xs sm:text-[13px] leading-relaxed proj-text-muted">
                          {item.desc}
                        </p>
                      </div>
                    </div>

                    {(item.githubHref || documentPdfUrl) && (
                      <div className="pt-3 border-t border-[var(--border-hairline)] flex flex-wrap items-center justify-end gap-2">
                        {documentPdfUrl && (
                          <a
                            href={documentPdfUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="cta-arrow-nudge px-3.5 py-1.5 rounded-full proj-cta-primary font-mono text-mono-card uppercase hover:opacity-90 transition-opacity inline-flex items-center gap-1.5"
                          >
                            <span>{item.documentLabel ?? 'DOCUMENT PDF'}</span>
                            <span className="arrow-glyph" aria-hidden="true">
                              &#8599;
                            </span>
                          </a>
                        )}
                        {item.githubHref && (
                          <a
                            href={item.githubHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="cta-arrow-nudge px-3.5 py-1.5 rounded-full border border-[var(--border-hairline)] font-mono text-mono-card proj-text-primary hover:border-coral transition-colors inline-flex items-center gap-1.5"
                          >
                            <span>GITHUB</span>
                            <span className="arrow-glyph" aria-hidden="true">
                              &#8599;
                            </span>
                          </a>
                        )}
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          </div>

          <div className="shrink-0 px-6 sm:px-8 py-3 border-t border-[var(--border-hairline)] flex items-center justify-between gap-2 font-mono text-mono-card proj-text-muted uppercase">
            <span>SATHYA R V &bull; ENGINEERING PROJECT ARCHIVE</span>
            <span>ESC TO CLOSE</span>
          </div>
        </div>
      </div>
    </section>
  );
};
