import React, { useEffect, useRef, useState } from 'react';
import { ASSETS, getActiveAssetUrl } from '../data/assets';
import { EXPERIENCE_CARDS } from '../data/portfolioData';
import {
  registerScrollAnimation,
  suppressSettleSnap,
} from '../hooks/useScrollController';
import { useStageMode } from '../hooks/useStageMode';

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

export const ExperienceSection: React.FC = () => {
  const { isMotionActive } = useStageMode();

  const scrollTrackRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const kineticUpperRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Array<HTMLElement | null>>([]);
  const cardCentersRef = useRef<number[]>([]);
  const maxScrollXRef = useRef(0);
  const activeCardIdxRef = useRef(0);
  const dragStateRef = useRef<{
    startX: number | null;
    startY: number | null;
    lastX: number;
    axis: 'none' | 'x' | 'y';
  }>({ startX: null, startY: null, lastX: 0, axis: 'none' });

  const [activeCardIdx, setActiveCardIdx] = useState(0);

  useEffect(() => {
    const scrollTrack = scrollTrackRef.current;
    const track = trackRef.current;
    if (!scrollTrack || !track) return;

    const cards = cardRefs.current
      .slice(0, EXPERIENCE_CARDS.length)
      .filter((c): c is HTMLElement => c !== null);

    if (!isMotionActive) {
      track.style.transform = '';
      cards.forEach((c) => {
        c.style.transform = '';
        c.style.opacity = '1';
      });
      return;
    }

    let scrollable = Math.max(1, scrollTrack.offsetHeight - window.innerHeight);

    function measure() {
      if (!scrollTrack || !track) return;
      scrollable = Math.max(1, scrollTrack.offsetHeight - window.innerHeight);
      maxScrollXRef.current = Math.max(0, track.scrollWidth - window.innerWidth);
      cardCentersRef.current = cards.map((card) => card.offsetLeft + card.offsetWidth * 0.5);
    }

    function render(p: number) {
      if (!track) return;
      // Entry/exit dwell zone so card 01 and final internship card hold comfortably
      const pEff = clamp01((p - 0.08) / 0.84);

      const tx = -(pEff * maxScrollXRef.current);
      track.style.transform = `translate3d(${tx.toFixed(2)}px, 0, 0)`;

      if (kineticUpperRef.current) {
        const uX = 6 - pEff * 54;
        kineticUpperRef.current.style.transform = `translate3d(${uX.toFixed(3)}vw, 0, 0)`;
      }

      const trackVpCenter = window.innerWidth * 0.5 - tx;
      let closestIdx = 0;
      let closestDist = Infinity;

      cards.forEach((card, idx) => {
        const center = cardCentersRef.current[idx] ?? 0;
        const dist = Math.abs(center - trackVpCenter);
        if (dist < closestDist) {
          closestDist = dist;
          closestIdx = idx;
        }
        const norm = Math.min(1, dist / (window.innerWidth * 0.6));
        const scale = 1 - 0.025 * norm;
        const op = 1 - 0.14 * norm;
        card.style.transform = `scale(${scale.toFixed(4)})`;
        card.style.opacity = op.toFixed(3);
      });

      const currentActive = activeCardIdxRef.current;
      const currentDist = Math.abs((cardCentersRef.current[currentActive] ?? 0) - trackVpCenter);
      const nextIdx =
        closestIdx !== currentActive && closestDist + 32 < currentDist ? closestIdx : currentActive;

      cards.forEach((card, idx) => {
        card.classList.toggle('is-active', idx === nextIdx);
      });

      if (nextIdx !== activeCardIdxRef.current) {
        activeCardIdxRef.current = nextIdx;
        setActiveCardIdx(nextIdx);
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
        if (!scrollTrack || maxScrollXRef.current === 0) return null;
        const rect = scrollTrack.getBoundingClientRect();
        const rawP = clamp01(-rect.top / scrollable);
        if (rawP <= 0.06 || rawP >= 0.94) return null;

        const pEff = clamp01((rawP - 0.08) / 0.84);
        const tx = -(pEff * maxScrollXRef.current);
        const trackVpCenter = window.innerWidth * 0.5 - tx;
        let bestIdx = 0;
        let bestDist = Infinity;
        cardCentersRef.current.forEach((c, idx) => {
          const d = Math.abs(c - trackVpCenter);
          if (d < bestDist) {
            bestDist = d;
            bestIdx = idx;
          }
        });

        const idealPEff = clamp01(
          -((window.innerWidth * 0.5 - (cardCentersRef.current[bestIdx] ?? 0)) / maxScrollXRef.current)
        );
        const idealRawP = 0.08 + idealPEff * 0.84;
        const trackTop = rect.top + window.scrollY;
        const targetTop = trackTop + idealRawP * scrollable;
        if (Math.abs(targetTop - window.scrollY) > 220) return null;
        return targetTop;
      },
      onFrame: (dtSec, _isVisible, snapNow) => {
        targetP = readProgress();
        if (snapNow) {
          currentP = targetP;
          render(currentP);
          return false;
        }
        const clampedDt = Math.min(Math.max(dtSec, 0), 0.05);
        const alpha = 1 - Math.exp(-clampedDt * 7);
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
    resizeObserver?.observe(track);

    return () => {
      controller.destroy();
      resizeObserver?.disconnect();
    };
  }, [isMotionActive]);

  useEffect(() => {
    if (!isMotionActive) return;
    const scrollTrack = scrollTrackRef.current;
    if (!scrollTrack) return;

    const onPointerMove = (e: PointerEvent) => {
      const ds = dragStateRef.current;
      if (ds.startX === null || ds.startY === null) return;
      const totalDx = e.clientX - ds.startX;
      const totalDy = e.clientY - ds.startY;
      if (ds.axis === 'none' && (Math.abs(totalDx) > 6 || Math.abs(totalDy) > 6)) {
        ds.axis = Math.abs(totalDx) > Math.abs(totalDy) ? 'x' : 'y';
      }
      if (ds.axis !== 'x') return;

      const dx = e.clientX - ds.lastX;
      ds.lastX = e.clientX;
      const scrollable = Math.max(1, scrollTrack.offsetHeight - window.innerHeight);
      const trackTop = scrollTrack.getBoundingClientRect().top + window.scrollY;
      const dragSpanPx = Math.max(320, window.innerWidth * 0.8);
      const nextTop = Math.min(
        trackTop + scrollable,
        Math.max(trackTop, window.scrollY - (dx / dragSpanPx) * scrollable)
      );
      suppressSettleSnap(250);
      window.scrollTo({ top: nextTop, behavior: 'instant' });
    };

    const onPointerUp = () => {
      dragStateRef.current.startX = null;
      dragStateRef.current.startY = null;
      dragStateRef.current.axis = 'none';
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

  const handleStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isMotionActive || (e.button !== undefined && e.button !== 0)) return;
    const target = e.target as HTMLElement | null;
    if (target?.closest('a, button')) return;
    dragStateRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      axis: 'none',
    };
  };

  const handleStepClick = (idx: number) => {
    const scrollTrack = scrollTrackRef.current;
    if (!scrollTrack || !isMotionActive || maxScrollXRef.current === 0) return;
    suppressSettleSnap();
    const wrapperTop = scrollTrack.getBoundingClientRect().top + window.scrollY;
    const scrollable = Math.max(1, scrollTrack.offsetHeight - window.innerHeight);
    const center = cardCentersRef.current[idx] ?? 0;
    const targetTx = window.innerWidth * 0.5 - center;
    const pEff = clamp01(-targetTx / maxScrollXRef.current);
    const rawP = 0.08 + pEff * 0.84;
    window.scrollTo({ top: wrapperTop + rawP * scrollable, behavior: 'smooth' });
  };

  const activeData = EXPERIENCE_CARDS[activeCardIdx] ?? EXPERIENCE_CARDS[0];

  return (
    <section id="experience">
      {/* 250vh/245vh Sticky Vertical Scroll Track (natural stack only on prefers-reduced-motion) */}
      <div
        id="exp-scroll-track"
        ref={scrollTrackRef}
        className={`relative ${isMotionActive ? 'h-[250vh] lg:h-[245vh]' : ''} w-full overflow-x-clip`}
      >
        <div
          id="exp-stage"
          onPointerDown={handleStagePointerDown}
          style={{ touchAction: 'pan-y' }}
          className={`cream-exp-stage relative ${
            isMotionActive ? 'sticky top-0 h-[100dvh]' : ''
          } w-full overflow-hidden flex flex-col justify-between`}
        >
          {/* LAYER 1 (Back): Single Kinetic Background Typography Row */}
          {isMotionActive && (
            <div
              aria-hidden="true"
              className="pointer-events-none select-none absolute inset-0 z-[1] overflow-hidden"
            >
              <div
                id="kinetic-upper"
                ref={kineticUpperRef}
                className="kinetic-upper absolute left-0"
                style={{ top: '12%' }}
              >
                FULL-STACK DEVELOPER &nbsp;&bull;&nbsp; AI/ML BUILDER &nbsp;&bull;&nbsp; PRODUCTION
                UI &nbsp;&bull;&nbsp; EVENT ARCHITECT &nbsp;&bull;&nbsp; FULL-STACK DEVELOPER
                &nbsp;&bull;&nbsp;
              </div>
            </div>
          )}

          {/* ARCHITECTURAL HEADER & LIVE ROLE PILL STEPPER */}
          <header
            className={`relative z-20 w-full header-hairline shrink-0 ${
              isMotionActive
                ? 'pt-[calc(var(--pill-nav-clearance)+14px)] pb-2 lg:pt-[calc(var(--pill-nav-clearance)+16px)] lg:pb-2.5'
                : 'section-header-stacked'
            }`}
          >
            <div className="max-w-[1520px] mx-auto w-full px-4 sm:px-8 lg:px-14 flex flex-col lg:flex-row lg:items-center justify-between gap-2 lg:gap-4">
              <div className="flex flex-col gap-1 lg:gap-1.5">
                <div className="inline-flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-coral inline-block shrink-0" />
                  <span className="font-mono text-mono-bar exp-text-secondary uppercase">
                    02 &mdash; EXPERIENCE &amp; INTERNSHIPS
                  </span>
                </div>
                <div className="flex flex-wrap items-baseline gap-2.5">
                  <h2 className="font-display text-[clamp(1.35rem,2.2vw,1.75rem)] leading-tight font-extrabold exp-text-primary">
                    Where I&apos;ve Been
                  </h2>
                  <span className="font-editorial text-sm sm:text-header-note exp-text-muted">
                    &mdash; Web platforms, AI workflows &amp; startup UI
                  </span>
                </div>
              </div>

              {isMotionActive && (
                <nav
                  aria-label="Experience card stepper"
                  className="hidden md:flex items-center gap-2 font-mono text-mono-bar"
                >
                  {EXPERIENCE_CARDS.map((card, idx) => {
                    const isAct = idx === activeCardIdx;
                    return (
                      <React.Fragment key={card.id}>
                        {idx > 0 && <span className="exp-text-muted">&bull;</span>}
                        <button
                          type="button"
                          data-step-btn={idx}
                          onClick={() => handleStepClick(idx)}
                          className={`step-pill ${
                            isAct ? 'step-pill-active' : 'step-pill-idle'
                          } px-3.5 py-2 rounded-full inline-flex items-center gap-1.5 transition-colors`}
                        >
                          <span
                            className={`step-dot w-1.5 h-1.5 rounded-full bg-coral ${
                              isAct ? 'inline-block' : 'hidden'
                            } shrink-0`}
                          />
                          <span>{card.pillLabel}</span>
                        </button>
                      </React.Fragment>
                    );
                  })}
                </nav>
              )}
            </div>
          </header>

          {/* HORIZONTAL EXPERIENCE TRACK */}
          <div className="relative z-10 w-full flex-1 min-h-0 flex items-center py-2 lg:py-0">
            <div
              id="exp-track"
              ref={trackRef}
              className={`exp-track flex ${
                isMotionActive
                  ? 'flex-row items-center pl-4 pr-10 sm:pl-8 lg:pl-14 lg:pr-[120px] w-max gap-5 sm:gap-7 lg:gap-10'
                  : 'flex-col items-stretch gap-7 px-5 w-full'
              }`}
            >
              <div
                className={`w-full ${
                  isMotionActive ? 'w-[min(70vw,240px)] sm:w-[290px] lg:w-[340px]' : ''
                } shrink-0 flex flex-col items-start`}
              >
                <p className="font-display text-[clamp(1.75rem,4vw,3.625rem)] leading-[0.94] font-extrabold exp-text-primary uppercase">
                  INTERNSHIP
                  <br />
                  TIMELINE
                </p>
                <p className="mt-2.5 sm:mt-3 font-editorial text-base sm:text-lg exp-text-muted">
                  Hands-on engineering across real production systems.
                </p>
              </div>

              {EXPERIENCE_CARDS.map((card, idx) => (
                <div key={card.id} className="flex flex-col gap-3 shrink-0">
                  <article
                    ref={(el) => {
                      cardRefs.current[idx] = el;
                    }}
                    data-exp-card={idx}
                    className={`emerald-exp-card ${
                      idx === 0 ? 'is-active' : ''
                    } ${
                      isMotionActive
                        ? 'w-[min(88vw,380px)] lg:w-[680px] lg:min-h-[315px] p-5 sm:p-6 lg:px-9 lg:py-7'
                        : 'w-full p-7'
                    } flex flex-col justify-between`}
                  >
                    <svg
                      aria-hidden="true"
                      width="180"
                      height="180"
                      viewBox="0 0 180 180"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1"
                      className="pointer-events-none select-none absolute right-0 bottom-0 z-0 text-silk-cream opacity-[0.07]"
                    >
                      <path d="M 180 124 A 56 56 0 0 0 124 180" />
                      <path d="M 180 78 A 102 102 0 0 0 78 180" />
                      <path d="M 180 32 A 148 148 0 0 0 32 180" />
                      <line x1="180" y1="180" x2="72" y2="72" />
                      <line x1="180" y1="180" x2="118" y2="38" />
                      <line x1="180" y1="180" x2="38" y2="118" />
                    </svg>

                    <div className="relative z-[1]">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        {card.hasLeadingDot ? (
                          <div className="inline-flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-coral inline-block shrink-0" />
                            <span className="font-mono text-mono-bar text-silk-cream uppercase">
                              {card.codeLabel}
                            </span>
                          </div>
                        ) : (
                          <span className="font-mono text-mono-bar text-silk-cream uppercase">
                            {card.codeLabel}
                          </span>
                        )}
                        <span className="px-3 py-1 rounded-full border border-silk-cream/30 font-mono text-mono-bar text-silk-cream uppercase">
                          {card.dateBadge}
                        </span>
                      </div>

                      <h3 className="mt-3 sm:mt-4 font-display text-xl sm:text-2xl lg:text-role-title text-silk-cream uppercase">
                        {card.roleTitle}
                      </h3>

                      {card.projectSub && (
                        <p className="mt-1 sm:mt-1.5 font-editorial text-sm sm:text-proj-sub text-sub-cream">
                          {card.projectSub}
                        </p>
                      )}

                      {card.description && (
                        <p className="mt-2 sm:mt-3 font-sans text-[13px] sm:text-card-body text-bright-cream leading-snug sm:leading-normal">
                          {card.description}
                        </p>
                      )}
                    </div>

                    <div className="relative z-[1] mt-3.5 sm:mt-5 flex flex-wrap items-center justify-between gap-4 pt-2.5 sm:pt-3 border-t border-silk-cream/15">
                      <div className="flex flex-wrap items-center gap-2 font-mono text-mono-bar text-silk-cream">
                        {card.tags.map((tag) => (
                          <span
                            key={tag}
                            className="px-2.5 py-1 rounded-full border border-silk-cream/25"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                      <div className="flex items-center gap-[10px] shrink-0">
                        {card.certPdfAssetId &&
                          (() => {
                            const certUrl = getActiveAssetUrl(ASSETS[card.certPdfAssetId]);
                            if (!certUrl) return null;
                            return (
                              <a
                                href={certUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="min-h-[34px] h-[34px] px-3 rounded-full border border-silk-cream/30 font-mono text-mono-bar text-silk-cream uppercase inline-flex items-center gap-1.5 hover:border-coral transition-colors"
                              >
                                <span>CREDENTIAL PDF</span>
                                <span aria-hidden="true">&#8599;</span>
                              </a>
                            );
                          })()}
                        {card.linkHref && (
                          <a
                            href={card.linkHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Open ${card.orgName} GitHub repository`}
                            title={`${card.orgName} GitHub Repository`}
                            className="w-[34px] h-[34px] rounded-full border border-silk-cream/30 text-silk-cream inline-flex items-center justify-center shrink-0 hover:border-coral transition-colors"
                          >
                            <svg
                              className="w-4 h-4"
                              viewBox="0 0 24 24"
                              fill="currentColor"
                              aria-hidden="true"
                            >
                              <path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.15-1.11-1.46-1.11-1.46-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.89 1.52 2.34 1.08 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.64 0 0 .84-.27 2.75 1.02a9.56 9.56 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.37.2 2.39.1 2.64.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.85v2.75c0 .27.18.58.69.48A10 10 0 0 0 12 2z" />
                            </svg>
                          </a>
                        )}
                      </div>
                    </div>
                  </article>

                  {!isMotionActive && (
                    <div className="grid grid-cols-3 gap-2.5">
                      {card.mobileStats.map((st) => (
                        <div
                          key={st.lbl}
                          className={`stat-ivory-card ${
                            st.coralAccent ? 'stat-coral-accent' : ''
                          } p-3 flex flex-col gap-0.5`}
                        >
                          <span className="font-display text-lg stat-val-theme font-extrabold">
                            {st.val}
                          </span>
                          <span className="font-sans text-[11px] font-bold stat-lbl-theme">
                            {st.lbl}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* BOTTOM DYNAMIC 3-CARD STATISTICS DOCK */}
          {isMotionActive && (
            <footer className="stats-dock relative z-20 pt-1.5 pb-2.5 sm:pt-2 sm:pb-3.5 shrink-0">
              <div className="max-w-[1520px] mx-auto w-full px-4 sm:px-6 lg:px-12">
                <div className="flex items-center justify-between mb-1.5 sm:mb-2">
                  <div id="telemetry-label" className="inline-flex flex-wrap items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-coral inline-block shrink-0" />
                    <span className="font-editorial text-xs sm:text-[14px] exp-text-primary">
                      What stayed after the work shipped
                    </span>
                    <span className="font-mono text-[10px] sm:text-[11px] tracking-[0.08em] exp-text-secondary uppercase">
                      &mdash; {activeData.orgName}
                    </span>
                  </div>
                </div>

                <div
                  key={activeCardIdx}
                  id="stats-grid"
                  className="stat-swap-anim grid grid-cols-3 gap-2 sm:gap-4"
                >
                  {activeData.telemetryStats.map((stat, sIdx) => {
                    const isThird = sIdx === 2;
                    return (
                      <div
                        key={sIdx}
                        className={`stat-ivory-card ${
                          isThird ? 'stat-coral-accent' : ''
                        } py-2 px-2.5 sm:py-3 sm:px-5 flex flex-col gap-0.5 sm:gap-1`}
                      >
                        {isThird ? (
                          <div className="inline-flex items-center gap-1.5 sm:gap-2">
                            <span
                              id={`stat-val-${sIdx}`}
                              className="font-display text-base sm:text-2xl lg:text-stat-num stat-val-theme font-extrabold tabular-nums"
                            >
                              {stat.val}
                            </span>
                            <span className="w-1.5 h-1.5 rounded-full bg-coral inline-block shrink-0" />
                          </div>
                        ) : (
                          <span
                            id={`stat-val-${sIdx}`}
                            className="font-display text-base sm:text-2xl lg:text-stat-num stat-val-theme font-extrabold tabular-nums"
                          >
                            {stat.val}
                          </span>
                        )}
                        <span
                          id={`stat-lbl-${sIdx}`}
                          className="font-sans text-[10.5px] sm:text-stat-lbl stat-lbl-theme leading-tight"
                        >
                          {stat.lbl}
                        </span>
                        <span
                          id={`stat-sub-${sIdx}`}
                          className="hidden sm:block font-mono text-stat-sub stat-sub-theme"
                        >
                          {stat.sub}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </footer>
          )}
        </div>
      </div>
    </section>
  );
};
