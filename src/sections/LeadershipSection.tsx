import React, { useEffect, useRef, useState } from 'react';
import { CONTACT_INFO, HONORS_RIBBON, SPOTLIGHT_DATA } from '../data/portfolioData';
import {
  dtLerpFactor,
  registerScrollAnimation,
  suppressSettleSnap,
} from '../hooks/useScrollController';
import { useStageMode } from '../hooks/useStageMode';

function clamp(v: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, v));
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export const LeadershipSection: React.FC = () => {
  const { isMotionActive } = useStageMode();

  const scrollTrackRef = useRef<HTMLDivElement>(null);
  const cylinderRef = useRef<HTMLDivElement>(null);
  const faceRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const cylinderRadiusRef = useRef(296);

  const [activeIndex, setActiveIndex] = useState(0);
  const [cylinderRadius, setCylinderRadius] = useState(296);
  const activeIndexRef = useRef(0);
  const dragStateRef = useRef<{
    startX: number | null;
    startY: number | null;
    startScrollY: number;
    wasDragged: boolean;
    ignoreClickUntil: number;
  }>({
    startX: null,
    startY: null,
    startScrollY: 0,
    wasDragged: false,
    ignoreClickUntil: 0,
  });

  useEffect(() => {
    const scrollTrack = scrollTrackRef.current;
    const cylinderEl = cylinderRef.current;
    if (!scrollTrack || !cylinderEl || !isMotionActive) return;

    let scrollable = Math.max(1, scrollTrack.offsetHeight - window.innerHeight);

    function measure() {
      if (!scrollTrack) return;
      scrollable = Math.max(1, scrollTrack.offsetHeight - window.innerHeight);
      const isDesktop = typeof window !== 'undefined' ? window.innerWidth >= 1024 : true;
      const nextR = isDesktop ? 296 : Math.round(clamp(window.innerHeight * 0.24, 175, 228));
      cylinderRadiusRef.current = nextR;
      setCylinderRadius(nextR);
    }

    function render(p: number) {
      if (!cylinderEl) return;
      const totalFaces = HONORS_RIBBON.length;
      const angleStep = 360 / totalFaces;
      const halfFaces = totalFaces / 2;
      // Entry/exit dwell zone so first and final achievements hold cleanly
      const pEff = clamp01((p - 0.08) / 0.84);
      const curIdx = pEff * (totalFaces - 1);
      const roundedIdx = Math.min(totalFaces - 1, Math.max(0, Math.round(curIdx)));
      const cylinderAngle = curIdx * angleStep;
      const baseR = cylinderRadiusRef.current;
      const embossBoost = baseR >= 260 ? 34 : 24;

      cylinderEl.style.transform = `translateZ(${-(baseR + embossBoost * 0.5)}px) rotateX(${cylinderAngle.toFixed(3)}deg)`;

      faceRefs.current.slice(0, totalFaces).forEach((faceEl, i) => {
        if (!faceEl) return;
        let diff = Math.abs(i - curIdx);
        if (diff > halfFaces) diff = totalFaces - diff;

        // Continuous Gaussian 3D center embossment
        const focus = Math.exp(-(diff * diff) * 2.5);
        const faceR = baseR + focus * embossBoost;
        const faceScale = lerp(0.86, 1.06, focus);
        const opacity = diff > 2.2 ? 0.06 : lerp(0.28, 1.0, Math.pow(focus, 0.85));

        faceEl.style.transform = `rotateX(${(-i * angleStep).toFixed(3)}deg) translateZ(${faceR.toFixed(2)}px) scale(${faceScale.toFixed(4)})`;
        faceEl.style.opacity = opacity.toFixed(3);
        faceEl.classList.toggle('is-front', diff < 0.45);
      });

      if (roundedIdx !== activeIndexRef.current) {
        activeIndexRef.current = roundedIdx;
        setActiveIndex(roundedIdx);
      }
    }

    function readProgress(): number {
      if (!scrollTrack) return 0;
      const rect = scrollTrack.getBoundingClientRect();
      return clamp01(-rect.top / scrollable);
    }

    measure();
    let currentP = readProgress();
    let targetP = currentP;
    render(currentP);

    const controller = registerScrollAnimation({
      targetEl: scrollTrack,
      onResize: () => {
        measure();
        targetP = readProgress();
        render(currentP);
      },
      getSettleTargetTop: () => {
        if (!scrollTrack) return null;
        const rect = scrollTrack.getBoundingClientRect();
        const rawP = clamp01(-rect.top / scrollable);
        if (rawP <= 0.06 || rawP >= 0.94) return null;

        const pEff = clamp01((rawP - 0.08) / 0.84);
        const maxIdx = HONORS_RIBBON.length - 1;
        const nearestIdx = Math.min(maxIdx, Math.max(0, Math.round(pEff * maxIdx)));
        const idealRawP = 0.08 + (nearestIdx / maxIdx) * 0.84;
        const trackTop = rect.top + window.scrollY;
        const targetTop = trackTop + idealRawP * scrollable;
        const itemSpanPx = (0.84 / maxIdx) * scrollable;
        if (Math.abs(targetTop - window.scrollY) > itemSpanPx * 0.42) return null;
        return targetTop;
      },
      onFrame: (dtSec, _isVisible, snapNow) => {
        targetP = readProgress();
        if (snapNow) {
          currentP = targetP;
          render(currentP);
          return false;
        }
        const alpha = dtLerpFactor(dtSec, 0.21);
        const diff = targetP - currentP;
        if (Math.abs(diff) < 0.0004) {
          if (currentP !== targetP) {
            currentP = targetP;
            render(currentP);
          }
          return false;
        }
        currentP += diff * alpha;
        render(currentP);
        return true;
      },
    });

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            measure();
            controller.wake();
          })
        : null;
    resizeObserver?.observe(scrollTrack);

    return () => {
      controller.destroy();
      resizeObserver?.disconnect();
    };
  }, [isMotionActive]);

  // Smooth horizontal or vertical drag progression synced with sticky scroll track
  useEffect(() => {
    if (!isMotionActive) return;
    const scrollTrack = scrollTrackRef.current;
    if (!scrollTrack) return;

    const onPointerMove = (e: PointerEvent) => {
      const ds = dragStateRef.current;
      if (ds.startX === null || ds.startY === null) return;
      const dx = e.clientX - ds.startX;
      const dy = e.clientY - ds.startY;
      const absX = Math.abs(dx);
      const absY = Math.abs(dy);
      if (e.pointerType !== 'mouse' && absY >= absX) return;
      const dominant = absX >= absY ? dx : dy;
      if (Math.abs(dominant) > 6) {
        ds.wasDragged = true;
        suppressSettleSnap();
        const scrollable = Math.max(1, scrollTrack.offsetHeight - window.innerHeight);
        const wrapperTop = scrollTrack.getBoundingClientRect().top + window.scrollY;
        const nextTop = clamp(ds.startScrollY - dominant * 2.2, wrapperTop, wrapperTop + scrollable);
        window.scrollTo({ top: nextTop, behavior: 'instant' });
      }
    };

    const onPointerUp = () => {
      const ds = dragStateRef.current;
      if (ds.startY === null) return;
      if (ds.wasDragged) {
        ds.ignoreClickUntil = performance.now() + 90;
      }
      ds.startX = null;
      ds.startY = null;
      ds.wasDragged = false;
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
    };
  }, [isMotionActive]);

  const scrollToFace = (idx: number) => {
    const scrollTrack = scrollTrackRef.current;
    if (!scrollTrack || !isMotionActive) return;
    suppressSettleSnap();
    const maxIdx = HONORS_RIBBON.length - 1;
    const clamped = Math.min(maxIdx, Math.max(0, idx));
    const rawP = 0.08 + (clamped / maxIdx) * 0.84;
    const wrapperTop = scrollTrack.getBoundingClientRect().top + window.scrollY;
    const scrollable = Math.max(1, scrollTrack.offsetHeight - window.innerHeight);
    window.scrollTo({
      top: wrapperTop + rawP * scrollable,
      behavior: 'smooth',
    });
  };

  const handleFaceClick = (idx: number) => {
    if (performance.now() < dragStateRef.current.ignoreClickUntil) return;
    scrollToFace(idx);
  };

  const handleRibbonPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isMotionActive || (e.button !== undefined && e.button !== 0)) return;
    dragStateRef.current.startX = e.clientX;
    dragStateRef.current.startY = e.clientY;
    dragStateRef.current.startScrollY = window.scrollY;
    dragStateRef.current.wasDragged = false;
  };

  const handleFaceKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, idx: number) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
      e.preventDefault();
      e.stopPropagation();
      const next = Math.min(HONORS_RIBBON.length - 1, idx + 1);
      scrollToFace(next);
      faceRefs.current[next]?.focus();
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
      e.preventDefault();
      e.stopPropagation();
      const prev = Math.max(0, idx - 1);
      scrollToFace(prev);
      faceRefs.current[prev]?.focus();
    }
  };

  const handleStageKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
      e.preventDefault();
      scrollToFace(activeIndex + 1);
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
      e.preventDefault();
      scrollToFace(activeIndex - 1);
    }
  };

  return (
    <section id="achievements">
      {/* 280vh mobile / 360vh desktop Sticky Scroll Track (natural only on prefers-reduced-motion) */}
      <div
        id="lead-scroll-track"
        ref={scrollTrackRef}
        className={`relative ${isMotionActive ? 'h-[280vh] lg:h-[360vh]' : ''} w-full overflow-x-clip`}
      >
        <div
          id="lead-stage"
          className={`leadership-cream-stage relative ${
            isMotionActive ? 'sticky top-0 h-[100dvh]' : ''
          } w-full overflow-hidden flex flex-col justify-between`}
        >
          {/* TOP ARCHITECTURAL HEADER BAND */}
          <header
            className={`relative z-20 w-full header-hairline shrink-0 ${
              isMotionActive
                ? 'pt-[calc(var(--pill-nav-clearance)+10px)] lg:pt-[var(--pill-nav-clearance)] pb-2 lg:pb-2.5'
                : 'section-header-stacked'
            }`}
          >
            <div className="max-w-[1520px] mx-auto w-full px-4 sm:px-8 lg:px-12 flex flex-col lg:flex-row lg:items-center justify-between gap-2 lg:gap-3">
              <div className="flex flex-col gap-0.5 lg:gap-1">
                <div className="inline-flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-coral inline-block shrink-0" />
                  <span className="font-mono text-mono-bar lead-text-secondary uppercase">
                    06 &mdash; ACHIEVEMENTS
                  </span>
                </div>
                <div className="flex flex-wrap items-baseline gap-2.5">
                  <h2 className="font-display text-[clamp(1.25rem,2.2vw,1.75rem)] leading-tight font-extrabold lead-text-primary">
                    Wins, Finishes &amp; Recognitions
                  </h2>
                  <span className="font-editorial text-xs sm:text-sec-note lead-text-muted">
                    &mdash; Competitions, hackathons, awards &amp; coding milestones
                  </span>
                </div>
              </div>
            </div>
          </header>

          {/* MIDDLE 2-COLUMN / RESPONSIVE 3D CYLINDRICAL EMBOSS STAGE */}
          {isMotionActive && (
            <div className="flex-auto min-h-0 max-w-[1520px] mx-auto w-full stage-grid">
              {/* SPOTLIGHT COLUMN: STACKED SPOTLIGHT LAYERS */}
              <article className="spotlight-card flex flex-col">
                <div className="spotlight-stack">
                  {SPOTLIGHT_DATA.map((spotlight, idx) => {
                    const isActive = idx === activeIndex;
                    return (
                      <div
                        key={spotlight.num}
                        data-active={isActive}
                        aria-hidden={!isActive}
                        inert={!isActive ? true : undefined}
                        className="spotlight-layer"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="inline-flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-coral inline-block shrink-0" />
                            <span className="font-mono text-[10px] sm:text-mono-bar text-silk-cream uppercase">
                              {spotlight.badge}
                            </span>
                          </div>
                          <span className="px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-full border border-silk-cream/25 font-mono text-[10px] sm:text-mono-bar text-sage-meta uppercase shrink-0">
                            {spotlight.date}
                          </span>
                        </div>

                        <div>
                          <p className="font-mono text-[10px] sm:text-mono-wide text-coral-soft uppercase">
                            {spotlight.eyebrow}
                          </p>
                          <h3 className="mt-0.5 sm:mt-1 font-display spotlight-title-fluid text-silk-cream uppercase">
                            {spotlight.title}
                          </h3>
                          <p className="mt-0.5 sm:mt-1 font-editorial text-xs sm:text-[14.5px] leading-snug text-mist-sub">
                            {spotlight.sub}
                          </p>
                        </div>

                        <div className="spotlight-stats grid grid-cols-3 gap-2 sm:gap-3">
                          {spotlight.stats.map(([val, label], sIdx) => (
                            <div
                              key={label}
                              className={sIdx > 0 ? 'spotlight-stat-col min-w-0' : 'min-w-0'}
                            >
                              <div className="font-display spotlight-stat-val text-silk-cream tabular-nums">
                                {val}
                              </div>
                              <div className="mt-0.5 font-mono text-[9.5px] sm:text-mono-xs text-sage-meta uppercase leading-tight">
                                {label}
                              </div>
                            </div>
                          ))}
                        </div>

                        <p className="hidden sm:block font-sans text-xs sm:text-[13.5px] leading-relaxed text-body-mist">
                          {spotlight.desc}
                        </p>

                        <div className="hidden lg:block roles-footer-box">
                          <div className="flex flex-wrap items-center gap-2 font-mono text-mono-xs text-silk-cream uppercase">
                            {spotlight.tags.slice(0, 2).map((tag) => (
                              <span
                                key={tag}
                                className="px-3 py-1 rounded-full border border-silk-cream/25 bg-silk-cream/5 whitespace-nowrap shrink-0"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </article>

              {/* 3D ROLLING CYLINDRICAL EMBOSSMENT STAGE */}
              <div
                id="lead-ribbon-stage"
                tabIndex={0}
                onPointerDown={handleRibbonPointerDown}
                onKeyDown={handleStageKeyDown}
                style={{ touchAction: 'pan-y' }}
                aria-label={`Achievements wheel. Use arrow keys or scroll to step through ${HONORS_RIBBON.length} honors.`}
                className="ribbon-stage-box flex-1 min-h-[205px] lg:h-full"
              >
                <div className="ribbon-tilt-wrap">
                  <div id="ribbon-cylinder" ref={cylinderRef}>
                    {HONORS_RIBBON.map((item, i) => {
                      const angleStep = 360 / HONORS_RIBBON.length;
                      return (
                        <button
                          key={item.num}
                          type="button"
                          ref={(el) => {
                            faceRefs.current[i] = el;
                          }}
                          onClick={() => handleFaceClick(i)}
                          onKeyDown={(e) => handleFaceKeyDown(e, i)}
                          aria-pressed={i === activeIndex}
                          className={`ribbon-face${i === 0 ? ' is-front' : ''}`}
                          style={{
                            transform: `rotateX(${(-i * angleStep).toFixed(3)}deg) translateZ(${cylinderRadius}px)`,
                          }}
                        >
                          <div className="flex items-center justify-between gap-2 sm:gap-3 w-full">
                            <span className="font-mono text-[10px] sm:text-mono-bar text-sage-meta uppercase">
                              {item.num} &middot; {item.tag}
                            </span>
                            <span className="px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-full bg-silk-cream text-emerald-dark font-mono text-[9.5px] sm:text-mono-xs uppercase inline-flex items-center gap-1.5 shrink-0">
                              {item.coral && (
                                <span className="w-1.5 h-1.5 rounded-full bg-coral inline-block" />
                              )}
                              <span>{item.badge}</span>
                            </span>
                          </div>
                          <div className="w-full">
                            <h3 className="font-display text-base sm:text-xl lg:text-ribbon-title text-silk-cream leading-tight">
                              {item.title}
                            </h3>
                            <p className="mt-0.5 sm:mt-1 font-editorial text-xs sm:text-sm text-mist-sub">
                              {item.sub}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* REDUCED-MOTION STACKED ACCESSIBLE FALLBACK */}
          {!isMotionActive && (
            <div className="px-5 py-6 flex flex-col gap-5 max-w-[960px] mx-auto w-full">
              {SPOTLIGHT_DATA.map((spotlight) => (
                <article key={spotlight.num} className="spotlight-card flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="inline-flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-coral inline-block shrink-0" />
                      <span className="font-mono text-mono-bar text-silk-cream uppercase">
                        {spotlight.badge}
                      </span>
                    </div>
                    <span className="px-2.5 py-1 rounded-full border border-silk-cream/25 font-mono text-mono-xs text-sage-meta uppercase">
                      {spotlight.date}
                    </span>
                  </div>
                  <div>
                    <p className="font-mono text-mono-wide text-coral-soft uppercase">
                      {spotlight.eyebrow}
                    </p>
                    <h3 className="mt-1 font-display text-2xl font-extrabold text-silk-cream uppercase">
                      {spotlight.title}
                    </h3>
                    <p className="mt-1 font-editorial text-sm text-mist-sub">
                      {spotlight.sub}
                    </p>
                  </div>
                  <div className="spotlight-stats grid grid-cols-3 gap-2">
                    {spotlight.mobileStats.map(([val, label], sIdx) => (
                      <div key={label} className={sIdx > 0 ? 'spotlight-stat-col' : ''}>
                        <div className="font-display text-lg font-extrabold text-silk-cream tabular-nums">
                          {val}
                        </div>
                        <div className="font-mono text-mono-xs text-sage-meta uppercase">{label}</div>
                      </div>
                    ))}
                  </div>
                  <p className="font-sans text-xs sm:text-sm leading-relaxed text-body-mist">
                    {spotlight.desc}
                  </p>
                </article>
              ))}
            </div>
          )}

          {/* BOTTOM LIVE DETAIL & CODING PROOF DOCK */}
          <footer className="pt-1.5 pb-2.5 lg:pt-2 lg:pb-3.5 shrink-0">
            <div className="max-w-[1520px] mx-auto w-full px-4 sm:px-6 lg:px-12">
              <div className="dock-split-grid">
                <div className="detail-dock-card relative hidden lg:flex flex-col justify-center">
                  <div className="px-6 py-3 flex flex-col justify-center gap-1.5">
                    <div className="inline-flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-coral inline-block shrink-0" />
                      <span className="font-mono text-mono-xs lead-text-secondary uppercase">
                        AWARD &amp; ACADEMIC RECOGNITIONS
                      </span>
                    </div>
                    <p className="font-sans text-[13px] leading-snug lead-text-primary">
                      Best UI Website (TechByte Summit &apos;26) &bull; CIA Coimbatore Honor &bull;
                      Varchasva Top 15/246 &bull; SDG 4 2nd Prize &bull; 9.06 CGPA &bull; Top-Tier
                      Standing
                    </p>
                  </div>
                </div>

                <div className="coding-proof-card flex items-center justify-between gap-3 sm:gap-5">
                  <a
                    href={CONTACT_INFO.codingHighlights.codechef.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group focus-visible:outline-2 focus-visible:outline-coral rounded"
                  >
                    <div className="font-display text-xl sm:text-[30px] leading-none font-extrabold text-silk-cream inline-flex items-center gap-1.5 sm:gap-2 tabular-nums group-hover:text-coral transition-colors">
                      <span>{CONTACT_INFO.codingHighlights.codechef.compactStat}</span>
                      <span className="w-1.5 h-1.5 rounded-full bg-coral inline-block shrink-0" />
                    </div>
                    <div className="mt-1 sm:mt-1.5 font-mono text-[10px] sm:text-mono-bar text-sage-meta uppercase">
                      {CONTACT_INFO.codingHighlights.codechef.compactLabel} &#8599;
                    </div>
                  </a>

                  <div className="w-px h-9 sm:h-11 bg-silk-cream/20 shrink-0" />

                  <a
                    href={CONTACT_INFO.codingHighlights.hackerrank.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group focus-visible:outline-2 focus-visible:outline-coral rounded"
                  >
                    <div className="font-display text-sm sm:text-[20px] leading-tight font-bold text-silk-cream group-hover:text-coral transition-colors">
                      {CONTACT_INFO.codingHighlights.hackerrank.stat}
                    </div>
                    <div className="mt-1 sm:mt-1.5 font-mono text-[10px] sm:text-mono-bar text-sage-meta uppercase">
                      {CONTACT_INFO.codingHighlights.hackerrank.label} &#8599;
                    </div>
                  </a>
                </div>
              </div>
            </div>
          </footer>
        </div>
      </div>
    </section>
  );
};
