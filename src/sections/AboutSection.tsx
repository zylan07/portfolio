import React, { useEffect, useRef } from 'react';
import { dtLerpFactor, registerScrollAnimation } from '../hooks/useScrollController';
import { useStageMode } from '../hooks/useStageMode';

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function range(p: number, start: number, end: number): number {
  return clamp01((p - start) / (end - start));
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

export const AboutSection: React.FC = () => {
  const { isMotionActive } = useStageMode();

  const trackRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLElement>(null);
  const borderRectRef = useRef<SVGRectElement>(null);
  const borderSvgRef = useRef<SVGSVGElement>(null);
  const compactChromeRef = useRef<HTMLDivElement>(null);
  const wordAboutRef = useRef<HTMLSpanElement>(null);
  const wordMeRef = useRef<HTMLSpanElement>(null);
  const expHeaderRef = useRef<HTMLElement>(null);
  const expSpreadRef = useRef<HTMLDivElement>(null);
  const expCardsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const track = trackRef.current;
    const card = cardRef.current;
    if (!track || !card) return;

    const borderRect = borderRectRef.current;
    const borderSvg = borderSvgRef.current;
    const compactChrome = compactChromeRef.current;
    const wordAbout = wordAboutRef.current;
    const wordMe = wordMeRef.current;
    const expHeader = expHeaderRef.current;
    const expSpread = expSpreadRef.current;
    const expCards = expCardsRef.current;

    if (!isMotionActive) {
      card.style.width = '';
      card.style.height = '';
      card.style.clipPath = '';
      [expHeader, expSpread, expCards].forEach((el) => {
        if (el) {
          el.style.opacity = '1';
          el.style.transform = 'translate3d(0, 0, 0)';
        }
      });
      return;
    }

    let targetW = Math.min(window.innerWidth * 0.94, 1380);
    let targetH = Math.min(Math.max(440, window.innerHeight - 60 - 16), 820);
    let baseW = Math.min(440, targetW * 0.72);
    let baseH = Math.min(targetH * 0.72, 500);
    let scrollable = Math.max(1, track.offsetHeight - window.innerHeight);

    function measure() {
      if (!track || !card) return;
      targetW = Math.min(window.innerWidth * 0.94, 1380);
      const availH = Math.max(440, window.innerHeight - 60 - 16);
      targetH = Math.min(availH, 820);
      baseW = Math.min(440, targetW * 0.72);
      baseH = Math.min(targetH * 0.72, 500);
      scrollable = Math.max(1, track.offsetHeight - window.innerHeight);

      card.style.width = `${targetW.toFixed(1)}px`;
      card.style.height = `${targetH.toFixed(1)}px`;
      if (borderSvg) {
        borderSvg.setAttribute('viewBox', `0 0 ${targetW.toFixed(1)} ${targetH.toFixed(1)}`);
      }
    }

    function applyReveal(
      el: HTMLElement | null,
      p: number,
      start: number,
      end: number,
      yOffset: number
    ) {
      if (!el) return;
      const t = easeOutCubic(range(p, start, end));
      el.style.opacity = t.toFixed(4);
      el.style.transform = `translate3d(0, ${((1 - t) * yOffset).toFixed(2)}px, 0)`;
    }

    function render(p: number) {
      if (!card) return;
      // Faster expansion (0 -> 0.45), content reveal (0.40 -> 0.75), clean hold (0.75 -> 1.0)
      const exp = easeOutCubic(range(p, 0.0, 0.45));
      const curW = baseW + (targetW - baseW) * exp;
      const curH = baseH + (targetH - baseH) * exp;
      const dx = Math.max(0, (targetW - curW) * 0.5);
      const dy = Math.max(0, (targetH - curH) * 0.5);
      const radius = 22 - 4 * exp;

      card.style.clipPath = `inset(${dy.toFixed(1)}px ${dx.toFixed(1)}px round ${radius.toFixed(2)}px)`;

      if (borderRect) {
        borderRect.setAttribute('x', (dx + 0.5).toFixed(1));
        borderRect.setAttribute('y', (dy + 0.5).toFixed(1));
        borderRect.setAttribute('width', Math.max(1, curW - 1).toFixed(1));
        borderRect.setAttribute('height', Math.max(1, curH - 1).toFixed(1));
        borderRect.setAttribute('rx', radius.toFixed(2));
      }

      const chromeOp = (1 - range(p, 0.0, 0.18)).toFixed(3);
      if (compactChrome) compactChrome.style.opacity = chromeOp;

      const slideT = easeOutCubic(range(p, 0.02, 0.45));
      const fadeT = (1 - range(p, 0.26, 0.44)).toFixed(3);
      const distVW = (slideT * (window.innerWidth < 768 ? 54 : 46)).toFixed(2);
      if (wordAbout) {
        wordAbout.style.transform = `translate3d(-${distVW}vw, 0, 0)`;
        wordAbout.style.opacity = fadeT;
      }
      if (wordMe) {
        wordMe.style.transform = `translate3d(${distVW}vw, 0, 0)`;
        wordMe.style.opacity = fadeT;
      }

      applyReveal(expHeader, p, 0.4, 0.56, 20);
      applyReveal(expSpread, p, 0.46, 0.65, 24);
      applyReveal(expCards, p, 0.54, 0.75, 24);
    }

    function readProgress(): number {
      if (!track) return 0;
      const rect = track.getBoundingClientRect();
      return clamp01(-rect.top / scrollable);
    }

    measure();
    let currentP = readProgress();
    let targetP = currentP;
    render(currentP);

    const controller = registerScrollAnimation({
      targetEl: track,
      onResize: () => {
        measure();
        targetP = readProgress();
        render(currentP);
      },
      onFrame: (dtSec, _isVisible, snapNow) => {
        targetP = readProgress();
        if (snapNow) {
          currentP = targetP;
          render(currentP);
          return false;
        }
        const alpha = dtLerpFactor(dtSec, 0.18);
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
    resizeObserver?.observe(track);

    return () => {
      controller.destroy();
      resizeObserver?.disconnect();
    };
  }, [isMotionActive]);

  return (
    <section id="about" className="about-stage-bg text-emerald-mid">
      {/* 195vh/220vh Sticky Vertical Scroll Track (natural height only on prefers-reduced-motion) */}
      <div
        id="about-scroll-track"
        ref={trackRef}
        className={`relative ${isMotionActive ? 'h-[195vh] lg:h-[220vh]' : ''} w-full overflow-x-clip`}
      >
        <div
          id="about-stage"
          className={`relative ${
            isMotionActive
              ? 'sticky top-0 h-[100dvh] pt-[var(--pill-nav-clearance)] pb-[14px] lg:pb-[18px] px-0'
              : 'pt-[calc(var(--pill-nav-clearance)+20px)] pb-8 px-4'
          } w-full overflow-hidden flex flex-col items-center justify-center`}
        >
          <article
            id="monolith-card"
            ref={cardRef}
            className="monolith-card relative w-full overflow-hidden flex flex-col justify-between px-4 py-4 sm:px-8 sm:py-6 lg:px-12 lg:py-6 xl:py-8"
          >
            {isMotionActive && (
              <svg
                id="monolith-border-svg"
                ref={borderSvgRef}
                aria-hidden="true"
                className="pointer-events-none block absolute inset-0 w-full h-full z-30"
              >
                <rect
                  ref={borderRectRef}
                  x="0.5"
                  y="0.5"
                  width="439"
                  height="499"
                  rx="22"
                  fill="none"
                  stroke="var(--about-monolith-border)"
                  strokeWidth="1"
                />
              </svg>
            )}

            {isMotionActive && (
              <div
                id="compact-chrome"
                ref={compactChromeRef}
                className="compact-chrome pointer-events-none select-none flex items-center justify-center absolute inset-0 z-10"
              >
                <div className="relative w-[min(440px,68vw)] h-[min(500px,64dvh)]">
                  <div className="absolute top-4 sm:top-6 inset-x-4 sm:inset-x-7 flex items-center justify-between font-mono text-[10px] sm:text-mono-micro text-sage-meta uppercase">
                    <span>01 &middot; PROFILE</span>
                    <span>KPRIET &bull; CSE</span>
                  </div>
                  <div className="absolute bottom-4 sm:bottom-6 inset-x-4 sm:inset-x-7 text-center font-mono text-[10px] sm:text-mono-micro text-sage-meta uppercase">
                    SATHYA R V — COIMBATORE, INDIA
                  </div>
                </div>
              </div>
            )}

            <div className="relative z-10 w-full h-full flex flex-col justify-between gap-2 sm:gap-3.5 xl:gap-5 overflow-y-auto no-scrollbar lg:overflow-visible">
              <header
                id="exp-header"
                ref={expHeaderRef}
                className="reveal-layer emerald-hairline-b pb-2 sm:pb-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-2.5 shrink-0"
              >
                <div className="inline-flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-coral inline-block shrink-0" />
                  <span className="font-mono text-mono-about-bar text-silk-cream uppercase">
                    01 &mdash; ABOUT ME
                  </span>
                </div>

                <span className="font-mono text-mono-about-bar text-sage-meta uppercase">
                  B.E. COMPUTER SCIENCE &amp; ENGINEERING • KPRIET • 2024–2028
                </span>
              </header>

              <div
                id="exp-spread"
                ref={expSpreadRef}
                className="reveal-layer editorial-spread my-auto"
              >
                <div className="flex flex-col items-start min-w-0">
                  <h2 className="font-editorial text-[clamp(1.25rem,3vw,2.85rem)] leading-[1.1] text-silk-cream">
                    I build the systems, then coordinate the event they run in.
                  </h2>

                  <p className="mt-2 sm:mt-3.5 font-sans text-[13px] sm:text-[clamp(0.875rem,1.05vw,1rem)] leading-[1.5] sm:leading-[1.6] text-bright-cream max-w-[580px]">
                    Pre-final-year CSE student at KPRIET, Coimbatore. I build full-stack apps and
                    ML systems, design interfaces that don&apos;t look like templates, and
                    coordinated TechByte Summit &apos;26: two days, six events, a 12-hour
                    hackathon, 700+ participants.
                  </p>

                  <div className="mt-3 sm:mt-[18px] flex flex-wrap items-center gap-1.5 sm:gap-2">
                    <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-silk-cream/20 bg-silk-cream/5 font-mono text-[11px] leading-none tracking-[0.04em] text-silk-cream whitespace-nowrap">
                      <span
                        className="w-[5px] h-[5px] rounded-full bg-coral inline-block shrink-0"
                        aria-hidden="true"
                      />
                      <span>9.06 CGPA &middot; Top-Tier Standing</span>
                    </span>
                    <span className="inline-flex items-center px-3 py-1.5 rounded-full border border-silk-cream/20 bg-silk-cream/5 font-mono text-[11px] leading-none tracking-[0.04em] text-silk-cream whitespace-nowrap">
                      College Scholarship Recipient
                    </span>
                    <span className="inline-flex items-center px-3 py-1.5 rounded-full border border-silk-cream/20 bg-silk-cream/5 font-mono text-[11px] leading-none tracking-[0.04em] text-silk-cream whitespace-nowrap">
                      Coimbatore, India
                    </span>
                  </div>
                </div>

                <div className="proof-grid grid grid-cols-2 min-w-0">
                  <div className="proof-cell-br p-2.5 sm:p-4 xl:p-6 flex flex-col gap-1 sm:gap-1.5 min-w-0">
                    <span className="font-display text-2xl sm:text-[clamp(1.75rem,2.8vw,2.75rem)] leading-none font-extrabold text-silk-cream tabular-nums">
                      9.06
                    </span>
                    <span className="font-mono text-[10px] sm:text-mono-about-bar text-sage-meta">
                      CGPA • Semester V
                    </span>
                  </div>

                  <div className="proof-cell-b p-2.5 sm:p-4 xl:p-6 flex flex-col gap-1 sm:gap-1.5 min-w-0">
                    <div className="inline-flex items-center gap-2 min-w-0">
                      <span className="font-display text-2xl sm:text-[clamp(1.75rem,2.8vw,2.75rem)] leading-none font-extrabold text-silk-cream tabular-nums">
                        700+
                      </span>
                      <span className="w-1.5 h-1.5 rounded-full bg-coral inline-block shrink-0" />
                    </div>
                    <span className="font-mono text-[10px] sm:text-mono-about-bar text-sage-meta">
                      TechByte &apos;26 Participants
                    </span>
                  </div>

                  <div className="proof-cell-r p-2.5 sm:p-4 xl:p-6 flex flex-col gap-1 sm:gap-1.5 min-w-0">
                    <span className="font-display text-2xl sm:text-[clamp(1.75rem,2.8vw,2.75rem)] leading-none font-extrabold text-silk-cream tabular-nums">
                      03
                    </span>
                    <span className="font-mono text-[10px] sm:text-mono-about-bar text-sage-meta">
                      Web &amp; AI Internships
                    </span>
                  </div>

                  <div className="p-2.5 sm:p-4 xl:p-6 flex flex-col gap-1 sm:gap-1.5 min-w-0">
                    <span className="font-display text-xl sm:text-[clamp(1.5rem,2.4vw,2.25rem)] leading-tight font-extrabold text-silk-cream">
                      Best UI
                    </span>
                    <span className="font-mono text-[10px] sm:text-mono-about-bar text-sage-meta">
                      TechByte &apos;26 Website
                    </span>
                  </div>
                </div>
              </div>

              <div
                id="exp-cards"
                ref={expCardsRef}
                className="reveal-layer grid grid-cols-1 md:grid-cols-3 gap-2 sm:gap-3.5 lg:gap-4 shrink-0"
              >
                <div className="discipline-card rounded-xl p-2.5 sm:p-4 xl:p-5 flex flex-col">
                  <div className="inline-flex items-center gap-2.5">
                    <span
                      className="w-[30px] h-[30px] rounded-lg border border-silk-cream/20 bg-silk-cream/5 inline-flex items-center justify-center text-silk-cream shrink-0"
                      aria-hidden="true"
                    >
                      <svg
                        className="w-[18px] h-[18px]"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <polygon points="12 3 21 8 12 13 3 8 12 3" />
                        <polyline points="3 13 12 18 21 13" />
                        <polyline points="3 17.5 12 22 21 17.5" />
                      </svg>
                    </span>
                    <span className="font-mono text-[11px] leading-none tracking-[0.12em] text-sage-meta uppercase">
                      BUILDER
                    </span>
                  </div>
                  <h3 className="mt-2.5 font-display text-disc-title text-silk-cream">
                    Full-Stack &amp; AI/ML
                  </h3>
                  <p className="mt-1 font-sans text-disc-copy text-card-copy">
                    FastAPI and React portals, plus ML systems like CitySafe&apos;s KNN risk model.
                  </p>
                </div>

                <div className="discipline-card rounded-xl p-2.5 sm:p-4 xl:p-5 flex flex-col">
                  <div className="inline-flex items-center gap-2.5">
                    <span
                      className="w-[30px] h-[30px] rounded-lg border border-silk-cream/20 bg-silk-cream/5 inline-flex items-center justify-center text-silk-cream shrink-0"
                      aria-hidden="true"
                    >
                      <svg
                        className="w-[18px] h-[18px]"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M12 19l7-7 3 3-7 7-3-3z" />
                        <path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z" />
                        <path d="M2 2l7.5 7.5" />
                        <circle cx="11" cy="11" r="1.5" />
                      </svg>
                    </span>
                    <span className="font-mono text-[11px] leading-none tracking-[0.12em] text-sage-meta uppercase">
                      DESIGNER
                    </span>
                  </div>
                  <h3 className="mt-1.5 sm:mt-2.5 font-display text-lg sm:text-disc-title text-silk-cream">
                    Original Interfaces
                  </h3>
                  <p className="mt-0.5 sm:mt-1 font-sans text-xs sm:text-disc-copy text-card-copy">
                    Custom visual systems, not templates. Best UI Website at TechByte &apos;26.
                  </p>
                </div>

                <div className="discipline-card rounded-xl p-2.5 sm:p-4 xl:p-5 flex flex-col">
                  <div className="inline-flex items-center gap-2.5">
                    <span
                      className="w-[30px] h-[30px] rounded-lg border border-silk-cream/20 bg-silk-cream/5 inline-flex items-center justify-center text-silk-cream shrink-0"
                      aria-hidden="true"
                    >
                      <svg
                        className="w-[18px] h-[18px]"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <circle cx="5.5" cy="12" r="2.2" />
                        <circle cx="18.5" cy="6.5" r="2.2" />
                        <circle cx="18.5" cy="17.5" r="2.2" />
                        <path d="M7.6 11.1L16.4 7.4M7.6 12.9L16.4 16.6" />
                      </svg>
                    </span>
                    <span className="w-1.5 h-1.5 rounded-full bg-coral inline-block shrink-0" />
                    <span className="font-mono text-[11px] leading-none tracking-[0.12em] text-sage-meta uppercase">
                      ORGANIZER
                    </span>
                  </div>
                  <h3 className="mt-2.5 font-display text-disc-title text-silk-cream">
                    Event Execution
                  </h3>
                  <p className="mt-1 font-sans text-disc-copy text-card-copy">
                    Overall Coordinator for six events, a 12-hour hackathon and 700+ participants.
                  </p>
                </div>
              </div>
            </div>
          </article>

          {isMotionActive && (
            <div
              aria-hidden="true"
              className="split-word-overlay pointer-events-none select-none flex flex-col items-center justify-center absolute inset-x-0 top-[var(--pill-nav-clearance)] bottom-[18px] z-20"
            >
              <span id="word-about" ref={wordAboutRef} className="split-word-giant uppercase">
                ABOUT
              </span>
              <span id="word-me" ref={wordMeRef} className="split-word-giant uppercase">
                ME
              </span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
