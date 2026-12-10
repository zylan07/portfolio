import React, { useEffect, useRef, useState } from 'react';
import { LEADERSHIP_TIMELINE } from '../data/portfolioData';
import {
  dtLerpFactor,
  registerScrollAnimation,
  suppressSettleSnap,
} from '../hooks/useScrollController';
import { useStageMode } from '../hooks/useStageMode';

function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

export const LeadershipVolunteeringSection: React.FC = () => {
  const { isMotionActive } = useStageMode();

  const scrollTrackRef = useRef<HTMLDivElement>(null);
  const timelineViewportRef = useRef<HTMLDivElement>(null);
  const slotRefs = useRef<Array<HTMLDivElement | null>>([]);
  const cardRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const activeIdxRef = useRef(0);
  const dragStartRef = useRef<{ x: number; y: number } | null>(null);

  const [activeIdx, setActiveIdx] = useState(0);
  const slotCount = LEADERSHIP_TIMELINE.length;
  const maxIdx = Math.max(1, slotCount - 1);

  useEffect(() => {
    const scrollTrack = scrollTrackRef.current;
    const viewportEl = timelineViewportRef.current;
    let slotStep = 148;

    function measureSlotStep() {
      const viewportH = viewportEl?.clientHeight ?? 460;
      const maxCardH = cardRefs.current.reduce(
        (max, el) => (el ? Math.max(max, el.offsetHeight) : max),
        128
      );
      slotStep = clamp(
        Math.max(maxCardH + 22, Math.round(viewportH * 0.36)),
        142,
        Math.max(200, maxCardH + 26)
      );
    }

    function applySlotTransforms(floatIdx: number) {
      if (!isMotionActive) {
        slotRefs.current.forEach((slotEl, i) => {
          if (!slotEl) return;
          slotEl.style.opacity = '';
          slotEl.style.filter = '';
          slotEl.style.transform = '';
          slotEl.style.pointerEvents = '';
          slotEl.setAttribute('data-active', i === activeIdxRef.current ? 'true' : 'false');
        });
        return;
      }

      const rounded = Math.min(slotCount - 1, Math.max(0, Math.round(floatIdx)));
      slotRefs.current.forEach((slotEl, i) => {
        if (!slotEl) return;
        const delta = i - floatIdx;
        const absDelta = Math.abs(delta);
        slotEl.setAttribute('data-active', i === rounded ? 'true' : 'false');

        if (absDelta >= 1.65) {
          slotEl.style.opacity = '0';
          slotEl.style.filter = 'blur(0.6px)';
          slotEl.style.transform = `translate3d(0, calc(-50% + ${(delta * slotStep).toFixed(2)}px), 0) scale(0.97)`;
          slotEl.style.pointerEvents = 'none';
        } else {
          const opacity =
            absDelta <= 1
              ? 1 - absDelta * 0.75
              : clamp(0.25 * (1 - (absDelta - 1) / 0.65), 0, 0.25);
          const scale = 1 - clamp(absDelta, 0, 1) * 0.03;
          const blur = clamp(absDelta, 0, 1) * 0.6;
          slotEl.style.opacity = opacity.toFixed(4);
          slotEl.style.filter = blur > 0.02 ? `blur(${blur.toFixed(2)}px)` : 'none';
          slotEl.style.transform = `translate3d(0, calc(-50% + ${(delta * slotStep).toFixed(2)}px), 0) scale(${scale.toFixed(4)})`;
          slotEl.style.pointerEvents = absDelta <= 1.15 ? 'auto' : 'none';
        }
      });

      if (rounded !== activeIdxRef.current) {
        activeIdxRef.current = rounded;
        setActiveIdx(rounded);
      }
    }

    if (!scrollTrack || !isMotionActive) {
      applySlotTransforms(0);
      return;
    }

    let scrollable = Math.max(1, scrollTrack.offsetHeight - window.innerHeight);

    function measure() {
      if (!scrollTrack) return;
      scrollable = Math.max(1, scrollTrack.offsetHeight - window.innerHeight);
      measureSlotStep();
    }

    function readProgress(): number {
      if (!scrollTrack) return 0;
      const rect = scrollTrack.getBoundingClientRect();
      return clamp01(-rect.top / scrollable);
    }

    function renderAtProgress(p: number) {
      const dwellP = clamp01((p - 0.08) / 0.84);
      const floatIdx = dwellP * maxIdx;
      applySlotTransforms(floatIdx);
    }

    measure();
    let currentP = readProgress();
    let targetP = currentP;
    renderAtProgress(currentP);

    const controller = registerScrollAnimation({
      targetEl: scrollTrack,
      onResize: () => {
        measure();
        targetP = readProgress();
        renderAtProgress(currentP);
      },
      getSettleTargetTop: () => {
        if (!scrollTrack) return null;
        const rect = scrollTrack.getBoundingClientRect();
        const rawP = clamp01(-rect.top / scrollable);
        if (rawP <= 0.06 || rawP >= 0.94) return null;

        const pEff = clamp01((rawP - 0.08) / 0.84);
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
          renderAtProgress(currentP);
          return false;
        }
        const alpha = dtLerpFactor(dtSec, 0.14);
        const diff = targetP - currentP;
        if (Math.abs(diff) < 0.0004) {
          if (currentP !== targetP) {
            currentP = targetP;
            renderAtProgress(currentP);
          }
          return false;
        }
        currentP += diff * alpha;
        renderAtProgress(currentP);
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
  }, [isMotionActive, maxIdx, slotCount]);

  const scrollToSlot = (idx: number) => {
    const clamped = clamp(idx, 0, slotCount - 1);
    const scrollTrack = scrollTrackRef.current;

    if (!isMotionActive || !scrollTrack) {
      activeIdxRef.current = clamped;
      setActiveIdx(clamped);
      return;
    }

    suppressSettleSnap();
    const rawP = 0.08 + (clamped / maxIdx) * 0.84;
    const wrapperTop = scrollTrack.getBoundingClientRect().top + window.scrollY;
    const scrollable = Math.max(1, scrollTrack.offsetHeight - window.innerHeight);
    window.scrollTo({
      top: wrapperTop + rawP * scrollable,
      behavior: 'smooth',
    });
  };

  const handleCardKeyDown = (e: React.KeyboardEvent<HTMLElement>, idx: number) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
      e.preventDefault();
      const next = Math.min(slotCount - 1, idx + 1);
      scrollToSlot(next);
      cardRefs.current[next]?.focus();
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
      e.preventDefault();
      const prev = Math.max(0, idx - 1);
      scrollToSlot(prev);
      cardRefs.current[prev]?.focus();
    }
  };

  const handleViewportPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isMotionActive) return;
    if (e.button !== undefined && e.button !== 0) return;
    dragStartRef.current = { x: e.clientX, y: e.clientY };
  };

  const handleViewportPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isMotionActive || !dragStartRef.current) return;
    const dx = dragStartRef.current.x - e.clientX;
    const dy = dragStartRef.current.y - e.clientY;
    dragStartRef.current = null;
    const selectedText = window.getSelection()?.toString().trim() ?? '';
    if (selectedText.length > 0) return;
    if (Math.abs(dy) < 56 || Math.abs(dy) <= Math.abs(dx)) return;
    scrollToSlot(dy > 0 ? activeIdxRef.current + 1 : activeIdxRef.current - 1);
  };

  return (
    <section id="leadership" aria-labelledby="lv-heading">
      {/* 250vh mobile / 290vh desktop Sticky Scroll Track (natural only on prefers-reduced-motion) */}
      <div
        id="lv-scroll-track"
        ref={scrollTrackRef}
        className={`relative ${isMotionActive ? 'h-[250vh] lg:h-[290vh]' : ''} w-full overflow-x-clip`}
      >
        <div
          id="lv-stage"
          style={{ touchAction: 'pan-y' }}
          className={`lv-section relative ${
            isMotionActive ? 'sticky top-0 h-[100dvh]' : ''
          } w-full`}
        >
          {/* HEADER */}
          <header className="lv-header header-hairline">
            <div className="min-w-0">
              <div className="inline-flex items-center gap-2 lv-mono-meta mb-1">
                <span
                  className="w-1.5 h-1.5 rounded-full bg-coral inline-block shrink-0"
                  aria-hidden="true"
                />
                <span>05 &mdash; LEADERSHIP &amp; VOLUNTEERING</span>
              </div>
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <h2 id="lv-heading" className="lv-headline">
                  Positions &amp; Volunteering
                </h2>
                <p className="lv-subtitle font-editorial">
                  &mdash; Chronological roles across clubs and events.
                </p>
              </div>
            </div>

            <div className="inline-flex items-center gap-2 shrink-0 self-center">
              <button
                type="button"
                onClick={() => scrollToSlot(activeIdx - 1)}
                disabled={activeIdx <= 0}
                aria-label="Previous leadership period"
                className="lv-step-btn inline-flex"
              >
                &uarr;
              </button>
              <span
                id="lv-step-counter"
                className="font-mono text-xs font-semibold tracking-[0.08em] tabular-nums"
                style={{ color: 'var(--lv-text-mono)' }}
                aria-live="polite"
              >
                {String(activeIdx + 1).padStart(2, '0')} / {String(slotCount).padStart(2, '0')}
              </span>
              <button
                type="button"
                onClick={() => scrollToSlot(activeIdx + 1)}
                disabled={activeIdx >= slotCount - 1}
                aria-label="Next leadership period"
                className="lv-step-btn inline-flex"
              >
                &darr;
              </button>
            </div>
          </header>

          {/* 3-SLOT VERTICAL TIMELINE VIEWPORT */}
          <div
            id="lv-timeline-viewport"
            ref={timelineViewportRef}
            onPointerDown={handleViewportPointerDown}
            onPointerUp={handleViewportPointerUp}
            onPointerCancel={() => {
              dragStartRef.current = null;
            }}
            className="lv-timeline-viewport"
            aria-label="Chronological leadership and volunteering timeline"
          >
            <div className="lv-timeline-spine" aria-hidden="true" />

            {LEADERSHIP_TIMELINE.map((slot, idx) => {
              const isSplit = slot.roles.length > 1;
              const isActive = idx === activeIdx;
              return (
                <div
                  key={slot.num}
                  ref={(el) => {
                    slotRefs.current[idx] = el;
                  }}
                  data-idx={idx}
                  data-active={isActive}
                  className="lv-timeline-slot"
                >
                  <div className="lv-timeline-date">{slot.period}</div>
                  <span className="lv-timeline-node" aria-hidden="true" />
                  <div className="lv-timeline-card-col">
                    <button
                      type="button"
                      ref={(el) => {
                        cardRefs.current[idx] = el;
                      }}
                      onClick={() => scrollToSlot(idx)}
                      onKeyDown={(e) => handleCardKeyDown(e, idx)}
                      aria-current={isActive ? 'step' : undefined}
                      className="lv-timeline-card"
                    >
                      {isSplit ? (
                        <span className="lv-split-grid">
                          <span className="lv-split-half min-w-0 block">
                            {slot.roles[0].subDate && (
                              <span
                                className="block font-mono text-[11px] tracking-[0.06em] uppercase mb-1"
                                style={{ color: 'var(--lv-text-mono)' }}
                              >
                                {slot.roles[0].subDate}
                              </span>
                            )}
                            <span className="lv-role-title block" role="heading" aria-level={3}>
                              {slot.roles[0].title}
                            </span>
                            <span className="lv-role-desc block">{slot.roles[0].desc}</span>
                          </span>
                          <span className="lv-split-divider" aria-hidden="true" />
                          <span className="lv-split-half min-w-0 block">
                            {slot.roles[1].subDate && (
                              <span
                                className="block font-mono text-[11px] tracking-[0.06em] uppercase mb-1"
                                style={{ color: 'var(--lv-text-mono)' }}
                              >
                                {slot.roles[1].subDate}
                              </span>
                            )}
                            <span className="lv-role-title block" role="heading" aria-level={3}>
                              {slot.roles[1].title}
                            </span>
                            <span className="lv-role-desc block">{slot.roles[1].desc}</span>
                          </span>
                        </span>
                      ) : (
                        <span className="block">
                          <span className="lv-role-title block" role="heading" aria-level={3}>
                            {slot.roles[0].title}
                          </span>
                          <span className="lv-role-desc block">{slot.roles[0].desc}</span>
                        </span>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
