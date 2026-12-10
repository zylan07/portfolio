import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useTheme } from '../context/ThemeContext';
import { ASSETS, getActiveAssetUrl } from '../data/assets';
import { CREDENTIALS } from '../data/portfolioData';
import { useDialogA11y } from '../hooks/useDialogA11y';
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
  return clamp(v, 0, 1);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

interface RibbonStageMetrics {
  stageW: number;
  stageH: number;
  baseW: number;
  baseH: number;
}

export const CertificatesSection: React.FC = () => {
  const { theme } = useTheme();
  const themeRef = useRef(theme);
  themeRef.current = theme;

  const { isMotionActive, prefersReducedMotion } = useStageMode();

  const scrollTrackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const coralBarRefs = useRef<Array<HTMLDivElement | null>>([]);
  const detailContentRef = useRef<HTMLDivElement>(null);
  const openPreviewBtnRef = useRef<HTMLButtonElement>(null);
  const modalDialogRef = useRef<HTMLDivElement>(null);
  const closeModalBtnRef = useRef<HTMLButtonElement>(null);

  const metricsRef = useRef<RibbonStageMetrics>({
    stageW: 1200,
    stageH: 480,
    baseW: 510,
    baseH: 382,
  });
  const currentIndexRef = useRef(0);
  const activeIndexRef = useRef(0);
  const swapTimerRef = useRef<number | null>(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const [displayedIdx, setDisplayedIdx] = useState(0);
  const [cardDims, setCardDims] = useState<{ w: number; h: number }>({ w: 510, h: 382 });
  const [isDragging, setIsDragging] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [modalIdx, setModalIdx] = useState(0);
  const [modalGalleryIdx, setModalGalleryIdx] = useState(0);
  const [failedStageImages, setFailedStageImages] = useState<Record<string, boolean>>({});
  const [failedModalImages, setFailedModalImages] = useState<Record<string, boolean>>({});
  const [loadedModalImages, setLoadedModalImages] = useState<Record<string, boolean>>({});

  const openPreviewModal = useCallback((idx: number) => {
    setModalIdx(idx);
    setModalGalleryIdx(0);
    setModalOpen(true);
  }, []);

  const closePreviewModal = useCallback(() => {
    setModalOpen(false);
  }, []);

  useDialogA11y(modalOpen, modalDialogRef, closeModalBtnRef, closePreviewModal);

  const renderRibbonFrame = useCallback((curIdx: number) => {
    const m = metricsRef.current;
    const isLight = themeRef.current === 'light';
    const isNarrow = m.stageW < 680;
    const maxShiftX = isNarrow ? Math.max(92, m.baseW * 0.34) : Math.max(150, m.baseW * 0.44);
    const stepY = isNarrow ? Math.max(68, m.stageH * 0.21) : Math.max(82, m.stageH * 0.24);

    for (let i = 0; i < CREDENTIALS.length; i++) {
      const cardEl = cardRefs.current[i];
      if (!cardEl) continue;

      const d = i - curIdx;
      const absD = Math.abs(d);
      const focus = Math.exp(-(d * d) * 2.5);

      const scale = lerp(0.64, 1.08, focus);
      const zPx = lerp(-70, 85, focus);
      const rotateX = -clamp(d, -1.8, 1.8) * 18 * (1 - focus);
      const rotateY = clamp(d, -1.8, 1.8) * 10 * (1 - focus);
      const xPx = clamp(d, -2.4, 2.4) * maxShiftX;
      const yPx = clamp(d, -2.4, 2.4) * stepY;

      const baseOpacity =
        absD >= 2.35
          ? 0
          : lerp(0.32, 1.0, Math.pow(focus, 0.85)) *
            clamp(1 - Math.max(0, absD - 1.35) / 0.85, 0, 1);

      cardEl.style.transform =
        `translate3d(${xPx.toFixed(2)}px, ${yPx.toFixed(2)}px, ${zPx.toFixed(2)}px) ` +
        `rotateX(${rotateX.toFixed(3)}deg) ` +
        `rotateY(${rotateY.toFixed(3)}deg) ` +
        `scale(${scale.toFixed(4)})`;
      cardEl.style.opacity = baseOpacity.toFixed(3);
      cardEl.style.pointerEvents = baseOpacity > 0.08 ? 'auto' : 'none';
      cardEl.style.zIndex = String(Math.round(focus * 1000));

      // Sculptural multi-layered elevation shadow & top 1px light specular bevel rim
      const rimAlpha = isLight ? lerp(0.08, 0.34, focus) : lerp(0.08, 0.28, focus);
      const shadowY1 = Math.round(lerp(8, 28, focus));
      const shadowBlur1 = Math.round(lerp(16, 56, focus));
      const shadowAlpha1 = isLight ? lerp(0.1, 0.32, focus) : lerp(0.24, 0.72, focus);
      const shadowY2 = Math.round(lerp(4, 12, focus));
      const shadowBlur2 = Math.round(lerp(8, 22, focus));
      const shadowAlpha2 = isLight ? lerp(0.06, 0.2, focus) : lerp(0.16, 0.44, focus);

      cardEl.style.boxShadow =
        `inset 0 1px 0 rgba(255, 255, 255, ${rimAlpha.toFixed(3)}), ` +
        `0 ${shadowY1}px ${shadowBlur1}px -12px rgba(2, 12, 10, ${shadowAlpha1.toFixed(3)}), ` +
        `0 ${shadowY2}px ${shadowBlur2}px -6px rgba(2, 12, 10, ${shadowAlpha2.toFixed(3)})`;

      const coralEl = coralBarRefs.current[i];
      if (coralEl) {
        coralEl.style.opacity = lerp(0.35, 1.0, focus).toFixed(3);
      }
    }
  }, []);

  useEffect(() => {
    renderRibbonFrame(currentIndexRef.current);
  }, [theme, renderRibbonFrame]);

  useEffect(() => {
    const scrollTrack = scrollTrackRef.current;
    const stageEl = stageRef.current;
    if (!scrollTrack || !stageEl || !isMotionActive) return;

    let isDisposed = false;
    let targetIndex = 0;
    let currentIndex = 0;
    let scrollable = Math.max(1, scrollTrack.offsetHeight - window.innerHeight);

    function measureStage() {
      if (!scrollTrack || !stageEl || isDisposed) return;
      scrollable = Math.max(1, scrollTrack.offsetHeight - window.innerHeight);
      const stageW = Math.max(280, stageEl.clientWidth);
      const stageH = Math.max(260, stageEl.clientHeight);
      const vw = typeof window !== 'undefined' ? window.innerWidth : stageW;
      const isNarrowMobile = vw < 768;
      const isTablet = vw >= 768 && vw < 1024;

      // Mobile (<768px): width min(86vw, 360px) in 4:3; Desktop (>=1024px): ~520-580px
      const maxFrontH = stageH * 0.86;
      const maxFrontW = isNarrowMobile
        ? Math.min(stageW * 0.86, 360, maxFrontH * (4 / 3))
        : isTablet
          ? Math.min(stageW * 0.68, maxFrontH * (4 / 3), 500)
          : Math.min(stageW * 0.56, maxFrontH * (4 / 3), 580);
      const frontW = Math.min(maxFrontW, maxFrontH * (4 / 3));
      const frontH = frontW * 0.75;

      const baseW = Math.round(frontW / 1.08);
      const baseH = Math.round(frontH / 1.08);

      metricsRef.current = { stageW, stageH, baseW, baseH };
      setCardDims({ w: baseW, h: baseH });
      renderRibbonFrame(currentIndex);
    }

    function updateSyncedDetail(idx: number) {
      if (idx === activeIndexRef.current) return;
      activeIndexRef.current = idx;
      setActiveIndex(idx);

      const detailContent = detailContentRef.current;
      if (!detailContent || prefersReducedMotion) {
        setDisplayedIdx(idx);
        return;
      }

      if (swapTimerRef.current !== null) {
        window.clearTimeout(swapTimerRef.current);
      }

      detailContent.style.transition = 'opacity 150ms ease, transform 150ms ease';
      detailContent.style.opacity = '0';
      detailContent.style.transform = 'translate3d(0, -6px, 0)';

      swapTimerRef.current = window.setTimeout(() => {
        if (isDisposed) return;
        setDisplayedIdx(activeIndexRef.current);
        detailContent.style.transition = 'none';
        detailContent.style.transform = 'translate3d(0, 8px, 0)';
        void detailContent.offsetWidth;
        detailContent.style.transition =
          'opacity 280ms cubic-bezier(0.22, 1, 0.36, 1), transform 280ms cubic-bezier(0.22, 1, 0.36, 1)';
        detailContent.style.opacity = '1';
        detailContent.style.transform = 'translate3d(0, 0, 0)';
        swapTimerRef.current = null;
      }, 150);
    }

    function readTargetIndex(): number {
      if (!scrollTrack) return 0;
      const rect = scrollTrack.getBoundingClientRect();
      const p = clamp01(-rect.top / scrollable);
      const pEff = clamp01((p - 0.08) / 0.84);
      const maxCertIdx = Math.max(1, CREDENTIALS.length - 1);
      return clamp(pEff * maxCertIdx, 0, maxCertIdx);
    }

    function paintFrame(idxVal: number) {
      currentIndexRef.current = idxVal;
      renderRibbonFrame(idxVal);
      const roundedIdx = clamp(Math.round(idxVal), 0, CREDENTIALS.length - 1);
      updateSyncedDetail(roundedIdx);
    }

    measureStage();
    currentIndex = readTargetIndex();
    targetIndex = currentIndex;
    paintFrame(currentIndex);

    const controllerHandle = registerScrollAnimation({
      targetEl: scrollTrack,
      onResize: () => {
        measureStage();
        targetIndex = readTargetIndex();
        paintFrame(currentIndex);
      },
      getSettleTargetTop: () => {
        if (!scrollTrack) return null;
        const rect = scrollTrack.getBoundingClientRect();
        const rawP = clamp01(-rect.top / scrollable);
        if (rawP <= 0.06 || rawP >= 0.94) return null;

        const maxCertIdx = Math.max(1, CREDENTIALS.length - 1);
        const pEff = clamp01((rawP - 0.08) / 0.84);
        const nearestIdx = clamp(Math.round(pEff * maxCertIdx), 0, maxCertIdx);
        const idealRawP = 0.08 + (nearestIdx / maxCertIdx) * 0.84;
        const trackTop = rect.top + window.scrollY;
        const targetTop = trackTop + idealRawP * scrollable;
        const itemSpanPx = (0.84 / maxCertIdx) * scrollable;
        if (Math.abs(targetTop - window.scrollY) > itemSpanPx * 0.42) return null;
        return targetTop;
      },
      onFrame: (dtSec, _isVisible, snapNow) => {
        targetIndex = readTargetIndex();
        if (snapNow) {
          currentIndex = targetIndex;
          paintFrame(currentIndex);
          return false;
        }
        const velocity = targetIndex - currentIndex;
        const alpha = dtLerpFactor(dtSec, 0.21);
        if (Math.abs(velocity) < 0.0005) {
          if (currentIndex !== targetIndex) {
            currentIndex = targetIndex;
            paintFrame(currentIndex);
          }
          return false;
        }
        currentIndex += velocity * alpha;
        paintFrame(currentIndex);
        return true;
      },
    });

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            measureStage();
            controllerHandle?.wake();
          })
        : null;
    resizeObserver?.observe(stageEl);
    resizeObserver?.observe(scrollTrack);

    return () => {
      isDisposed = true;
      controllerHandle?.destroy();
      if (swapTimerRef.current !== null) {
        window.clearTimeout(swapTimerRef.current);
      }
      resizeObserver?.disconnect();
    };
  }, [isMotionActive, prefersReducedMotion, renderRibbonFrame]);

  const scrollToCert = useCallback(
    (idx: number) => {
      const scrollTrack = scrollTrackRef.current;
      if (!scrollTrack || !isMotionActive) return;
      suppressSettleSnap();
      const maxCertIdx = Math.max(1, CREDENTIALS.length - 1);
      const clamped = clamp(idx, 0, maxCertIdx);
      const rawP = 0.08 + (clamped / maxCertIdx) * 0.84;
      const wrapperTop = scrollTrack.getBoundingClientRect().top + window.scrollY;
      const scrollable = Math.max(1, scrollTrack.offsetHeight - window.innerHeight);
      window.scrollTo({ top: wrapperTop + rawP * scrollable, behavior: 'smooth' });
    },
    [isMotionActive]
  );

  // Smooth stage horizontal & vertical swipe / pointer drag synced with sticky scroll track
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
      if (e.pointerType !== 'mouse' && absY >= absX) {
        return;
      }
      const dominant = absX >= absY ? dx : dy;
      if (Math.abs(dominant) > 6) {
        if (!ds.wasDragged) {
          ds.wasDragged = true;
          setIsDragging(true);
        }
        suppressSettleSnap();
        const scrollable = Math.max(1, scrollTrack.offsetHeight - window.innerHeight);
        const wrapperTop = scrollTrack.getBoundingClientRect().top + window.scrollY;
        const nextTop = clamp(ds.startScrollY - dominant * 2.0, wrapperTop, wrapperTop + scrollable);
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
      setIsDragging(false);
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
    dragStateRef.current.startX = e.clientX;
    dragStateRef.current.startY = e.clientY;
    dragStateRef.current.startScrollY = window.scrollY;
    dragStateRef.current.wasDragged = false;
  };

  const handleRibbonCardClick = (idx: number) => {
    if (performance.now() < dragStateRef.current.ignoreClickUntil) return;
    if (idx === activeIndex) {
      openPreviewModal(idx);
      return;
    }
    scrollToCert(idx);
  };

  const handleStageKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      scrollToCert(activeIndex + 1);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      scrollToCert(activeIndex - 1);
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openPreviewModal(activeIndex);
    }
  };

  const activeCred = CREDENTIALS[displayedIdx] ?? CREDENTIALS[0];
  const modalCred = CREDENTIALS[modalIdx] ?? CREDENTIALS[0];
  const modalPreviewUrl = getActiveAssetUrl(ASSETS[modalCred.previewAssetId]);
  const modalPdfUrl = modalCred.pdfAssetId
    ? getActiveAssetUrl(ASSETS[modalCred.pdfAssetId])
    : null;
  const modalHandbookUrl = modalCred.handbookAssetId
    ? getActiveAssetUrl(ASSETS[modalCred.handbookAssetId])
    : null;
  const modalGalleryUrls = (modalCred.galleryAssetIds ?? [])
    .map((id) => getActiveAssetUrl(ASSETS[id]))
    .filter((u): u is string => Boolean(u));
  const activeModalUrl =
    modalGalleryUrls.length > 0
      ? (modalGalleryUrls[modalGalleryIdx] ?? modalGalleryUrls[0])
      : modalPreviewUrl;
  const activeModalLoadKey =
    modalGalleryUrls.length > 0
      ? `${modalCred.num}-slide-${modalGalleryIdx}`
      : modalCred.previewAssetId;

  const hasActiveCredAsset = Boolean(
    getActiveAssetUrl(ASSETS[activeCred.previewAssetId]) ||
      (activeCred.pdfAssetId ? getActiveAssetUrl(ASSETS[activeCred.pdfAssetId]) : null)
  );
  const showModalImage = Boolean(activeModalUrl) && !failedModalImages[activeModalLoadKey];
  const isModalImageLoaded = Boolean(loadedModalImages[activeModalLoadKey]);

  const isLightTheme = theme === 'light';

  return (
    <section id="certificates">
      {/* 280vh mobile / 355vh desktop Sticky Scroll Track (natural only on prefers-reduced-motion) */}
      <div
        id="ribbon-scroll-track"
        ref={scrollTrackRef}
        className={`relative ${isMotionActive ? 'h-[280vh] lg:h-[355vh]' : ''} w-full overflow-x-clip`}
      >
        <div
          id="cert-stage"
          className={`ribbon-emerald-stage relative ${
            isMotionActive ? 'sticky top-0 h-[100dvh]' : ''
          } w-full overflow-hidden flex flex-col justify-between`}
        >
          {/* TOP HEADER BAND */}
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
                  <span className="font-mono text-mono-bar cred-text-muted uppercase">
                    07 &mdash; CERTIFICATES &amp; CREDENTIALS
                  </span>
                </div>
                <div className="flex flex-wrap items-baseline gap-2.5">
                  <h2 className="font-display text-[clamp(1.25rem,2.2vw,1.75rem)] leading-tight font-extrabold cred-text-primary">
                    Verified Learning &amp; Credentials
                  </h2>
                  <span className="font-editorial text-xs sm:text-sec-note cred-text-secondary">
                    &mdash; Cloud, AI, data &amp; engineering credentials
                  </span>
                </div>
              </div>
            </div>
          </header>

          {/* MAIN STAGE: 3D EMBOSSED CERTIFICATE RIBBON */}
          {isMotionActive && (
            <div
              ref={stageRef}
              tabIndex={0}
              onPointerDown={handleStagePointerDown}
              onKeyDown={handleStageKeyDown}
              aria-label={`3D embossed ribbon showcasing ${CREDENTIALS.length} credentials. Use arrow keys to navigate or Enter to inspect.`}
              style={{ perspective: '1400px', touchAction: 'pan-y' }}
              className={`flex ribbon-stage-wrap items-center justify-center select-none outline-none focus-visible:outline-2 focus-visible:outline-coral ${
                isDragging ? 'cursor-grabbing' : 'cursor-grab'
              }`}
            >
              {/* Left Outer Flank Indicator (hidden below 1100px to avoid colliding with center card) */}
              <div
                aria-hidden="true"
                className="pointer-events-none select-none hidden min-[1100px]:flex flex-col gap-1.5 absolute left-8 xl:left-12 top-1/2 -translate-y-1/2 z-10 font-mono text-[11px] tracking-[0.08em] uppercase"
              >
                <span className="inline-flex items-center gap-2 cred-text-muted">
                  <span className="w-1.5 h-1.5 rounded-full bg-coral inline-block shrink-0" />
                  <span>SCROLL / DRAG</span>
                </span>
                <span className="cred-text-primary tabular-nums font-medium">
                  {String(activeIndex + 1).padStart(2, '0')} /{' '}
                  {String(CREDENTIALS.length).padStart(2, '0')}
                </span>
              </div>

              {/* 3D Embossed Ribbon Track */}
              <div
                className="relative w-full h-full pointer-events-none"
                style={{ transformStyle: 'preserve-3d' }}
              >
                {CREDENTIALS.map((cred, idx) => {
                  const previewUrl = getActiveAssetUrl(ASSETS[cred.previewAssetId]);
                  const galleryUrls = (cred.galleryAssetIds ?? [])
                    .map((id) => getActiveAssetUrl(ASSETS[id]))
                    .filter((u): u is string => Boolean(u));
                  const hasGallery = galleryUrls.length > 1;
                  const showCardImage = Boolean(previewUrl) && !failedStageImages[cred.previewAssetId];
                  const isAlt = idx % 2 === 1;
                  const cardDark = isLightTheme ? !isAlt : isAlt;

                  return (
                    <button
                      key={cred.num}
                      ref={(el) => {
                        cardRefs.current[idx] = el;
                      }}
                      type="button"
                      data-ribbon-card={idx}
                      onClick={() => handleRibbonCardClick(idx)}
                      aria-label={`${cred.indexLabel}: ${cred.title}`}
                      style={{
                        width: `${cardDims.w}px`,
                        height: `${cardDims.h}px`,
                        marginLeft: `${-Math.round(cardDims.w / 2)}px`,
                        marginTop: `${-Math.round(cardDims.h / 2)}px`,
                        transformStyle: 'preserve-3d',
                        willChange: 'transform, opacity',
                        backgroundColor: cardDark ? '#062521' : '#FAF8F3',
                        color: cardDark ? '#F1EEE8' : '#041D1A',
                        borderColor: cardDark
                          ? 'rgba(241, 238, 232, 0.24)'
                          : 'rgba(4, 29, 26, 0.24)',
                      }}
                      className="cert-ribbon-card pointer-events-auto absolute left-1/2 top-1/2 text-left rounded-2xl overflow-hidden border flex flex-col justify-between focus-visible:outline-2 focus-visible:outline-coral"
                    >
                      {/* Top Coral (#FF6F5E) Emboss Accent Strip */}
                      <div
                        ref={(el) => {
                          coralBarRefs.current[idx] = el;
                        }}
                        className="h-[3.5px] w-full bg-coral shrink-0"
                      />

                      <div className="p-3.5 sm:p-5 lg:p-6 flex-1 min-h-0 flex flex-col justify-between gap-2 sm:gap-3">
                        {/* Card Meta Header */}
                        <div className="flex items-center justify-between gap-2 shrink-0">
                          <div className="inline-flex items-center gap-1.5 sm:gap-2 min-w-0">
                            <span className="w-1.5 sm:w-2 h-1.5 sm:h-2 rounded-full bg-coral shrink-0" />
                            <span
                              className={`font-mono text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.06em] sm:tracking-[0.08em] ${
                                cardDark ? 'text-[#B8CFC8]' : 'text-[#083530]'
                              }`}
                            >
                              {cred.indexLabel}
                            </span>
                          </div>
                          <span
                            className={`px-2 sm:px-2.5 py-0.5 rounded-full font-mono text-[9.5px] sm:text-[10px] font-semibold uppercase shrink-0 ${
                              cardDark
                                ? 'bg-[#FAF8F3] text-[#041D1A]'
                                : 'bg-[#041D1A] text-[#FAF8F3]'
                            }`}
                          >
                            {cred.badge}
                          </span>
                        </div>

                        {/* Title + Issuer */}
                        <div className="shrink-0">
                          <h3 className="font-display text-[15px] sm:text-lg lg:text-[21px] font-extrabold leading-[1.15]">
                            {cred.title}
                          </h3>
                          <p
                            className={`mt-0.5 sm:mt-1 font-editorial text-xs sm:text-[13px] lg:text-sm ${
                              cardDark ? 'text-[#D8E6E1]' : 'text-[#0E4F4A]'
                            }`}
                          >
                            {cred.issuer}
                          </p>
                        </div>

                        {/* 4:3 Certificate Scan Slot / MongoDB Continuous 4-Card Auto-Scroll */}
                        <div
                          className="relative flex-1 min-h-0 w-full rounded-xl overflow-hidden flex flex-col items-center justify-center text-center"
                          style={{
                            backgroundColor: hasGallery || showCardImage
                              ? '#F7F5F0'
                              : cardDark
                                ? '#09322D'
                                : '#041D1A',
                            border: '1px solid rgba(241, 238, 232, 0.22)',
                          }}
                        >
                          {hasGallery ? (
                            prefersReducedMotion ? (
                              <div className="w-full h-full grid grid-cols-2 grid-rows-2 gap-1.5 p-1.5">
                                {galleryUrls.slice(0, 4).map((url, gIdx) => (
                                  <div
                                    key={url}
                                    className="w-full h-full rounded-lg overflow-hidden bg-[#FAF9F6] border border-[#041D1A]/15 p-1"
                                  >
                                      <img
                                        src={url}
                                        alt={`${cred.title} module ${gIdx + 1}`}
                                        loading="lazy"
                                        decoding="async"
                                        draggable={false}
                                        className="w-full h-full object-contain block"
                                      />
                                    </div>
                                  ))}
                                </div>
                              ) : (
                                <div className="mongo-marquee-viewport p-1.5 sm:p-2">
                                  <div className="mongo-marquee-track">
                                    {[0, 1].map((copyIdx) => (
                                      <div
                                        key={copyIdx}
                                        aria-hidden={copyIdx === 1 ? true : undefined}
                                        className="mongo-marquee-group"
                                      >
                                        {galleryUrls.map((url, sIdx) => (
                                          <div key={`${copyIdx}-${url}`} className="mongo-marquee-slide">
                                            <img
                                              src={url}
                                              alt={`${cred.title} certificate ${sIdx + 1}`}
                                              loading="lazy"
                                              decoding="async"
                                              draggable={false}
                                              className="w-full h-full object-contain block"
                                            />
                                          </div>
                                        ))}
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )
                            ) : showCardImage && previewUrl ? (
                              <div className="w-full h-full p-0.5 flex items-center justify-center">
                                <img
                                  src={previewUrl}
                                  alt={cred.title}
                                  loading="lazy"
                                  decoding="async"
                                  draggable={false}
                                onError={() =>
                                  setFailedStageImages((prev) => ({
                                    ...prev,
                                    [cred.previewAssetId]: true,
                                  }))
                                }
                                className="w-full h-full object-contain block"
                              />
                            </div>
                          ) : (
                            <div className="px-3 sm:px-4 flex flex-col items-center">
                              <span className="font-mono text-[11px] font-medium text-[#F1EEE8] uppercase tracking-[0.06em]">
                                {import.meta.env.DEV ? cred.devSlotLabel : cred.visitorSlotLabel}
                              </span>
                              <span className="mt-1.5 font-mono text-[10px] text-[#B8CFC8] uppercase">
                                {import.meta.env.DEV
                                  ? 'CLICK TO INSPECT / UPLOAD WEBP OR PDF'
                                  : 'CLICK TO INSPECT CREDENTIAL'}
                              </span>
                            </div>
                          )}
                        </div>

                        {hasGallery && (
                          <div
                            className={`shrink-0 flex items-center justify-between gap-2 font-mono text-[9.5px] sm:text-[10px] uppercase tracking-[0.06em] ${
                              cardDark ? 'text-[#B8CFC8]' : 'text-[#2A544E]'
                            }`}
                          >
                            <span>4 CERTIFICATES &middot; AUTO-SCROLL</span>
                            <span className="hidden sm:inline">CLICK TO INSPECT ALL</span>
                          </div>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Right Outer Flank Indicator (hidden below 1100px) */}
              <div
                aria-hidden="true"
                className="pointer-events-none select-none hidden min-[1100px]:flex flex-col items-end text-right gap-1.5 max-w-[200px] absolute right-8 xl:right-12 top-1/2 -translate-y-1/2 z-10 font-mono text-[11px] tracking-[0.06em] uppercase"
              >
                <span className="cred-text-secondary leading-snug">{activeCred.issuer}</span>
                <span className="inline-flex items-center gap-2 cred-text-muted">
                  <span className="w-1.5 h-1.5 rounded-full bg-coral inline-block shrink-0" />
                  <span>{activeCred.badge}</span>
                </span>
              </div>
            </div>
          )}

          {/* REDUCED-MOTION STATIC GRID */}
          {prefersReducedMotion && (
            <div
              id="reduced-motion-ribbon"
              className="w-full max-w-[1520px] mx-auto px-5 sm:px-8 lg:px-12 py-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"
            >
              {CREDENTIALS.map((item, idx) => (
                <button
                  key={item.num}
                  type="button"
                  data-reduced-idx={idx}
                  onClick={() => {
                    setActiveIndex(idx);
                    setDisplayedIdx(idx);
                    openPreviewModal(idx);
                  }}
                  className="text-left rounded-xl bg-ivory-card text-emerald-dark p-4 border border-silk-cream/25 flex flex-col justify-between gap-3 hover:border-coral transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-mono-xs text-emerald-mid uppercase">
                      {item.indexLabel}
                    </span>
                    <span className="w-1.5 h-1.5 rounded-full bg-coral inline-block shrink-0" />
                  </div>
                  <div>
                    <h3 className="font-display text-base font-extrabold text-emerald-dark leading-snug">
                      {item.title}
                    </h3>
                    <p className="font-editorial text-xs text-emerald-mid mt-1">{item.issuer}</p>
                  </div>
                  <span className="font-mono text-mono-xs text-emerald-muted uppercase">
                    {item.badge}
                  </span>
                </button>
              ))}
            </div>
          )}

          {/* SYNCED DETAIL & QUICK-JUMP BAR BELOW THE RIBBON */}
          {isMotionActive && (
            <footer className="pt-1 pb-2.5 sm:pb-3 shrink-0 relative z-20">
              <div className="max-w-[1520px] mx-auto w-full px-4 sm:px-6 lg:px-12">
                <div className="detail-dock-card cred-text-primary">
                  <div
                    id="detail-content"
                    ref={detailContentRef}
                    className="px-4 py-2.5 sm:px-[22px] sm:py-[14px] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-6 border-b border-[var(--border-hairline)]"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-coral inline-block shrink-0" />
                        <span
                          id="detail-index"
                          className="font-mono text-[10px] sm:text-mono-bar cred-text-secondary uppercase"
                        >
                          {activeCred.indexLabel}
                        </span>
                        <span className="hidden sm:inline cred-text-muted">&bull;</span>
                        <span
                          id="detail-issuer"
                          className="hidden sm:inline font-editorial text-sm cred-text-secondary"
                        >
                          {activeCred.issuer}
                        </span>
                      </div>
                      <h3
                        id="detail-title"
                        className="mt-0.5 sm:mt-1 font-display text-base sm:text-detail-title cred-text-primary leading-tight"
                      >
                        {activeCred.title}
                      </h3>
                      <p
                        id="detail-summary"
                        className="hidden sm:block mt-0.5 font-sans text-sm cred-text-muted"
                      >
                        {activeCred.summary}
                      </p>
                    </div>

                    <div className="shrink-0 flex flex-row sm:flex-col items-center sm:items-end justify-between sm:justify-start gap-2 sm:gap-1.5">
                      <button
                        id="open-preview-btn"
                        ref={openPreviewBtnRef}
                        type="button"
                        onClick={() => openPreviewModal(activeIndex)}
                        className="cta-arrow-nudge cred-cta-primary px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-full font-mono text-[10px] sm:text-mono-bar uppercase inline-flex items-center gap-1.5 sm:gap-2 hover:opacity-90 whitespace-nowrap"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-coral inline-block shrink-0" />
                        <span>
                          {import.meta.env.DEV
                            ? 'Preview Certificate (WebP / PDF)'
                            : 'Preview Credential'}
                        </span>
                        <span className="arrow-glyph" aria-hidden="true">
                          &#8599;
                        </span>
                      </button>
                      <span className="hidden sm:inline font-mono text-mono-xs cred-text-muted uppercase">
                        {import.meta.env.DEV
                          ? hasActiveCredAsset
                            ? 'UPLOADED CREDENTIAL ASSET'
                            : '4:3 UPLOAD-READY SLOT'
                          : hasActiveCredAsset
                            ? 'CREDENTIAL SCAN ATTACHED'
                            : 'CREDENTIAL SCAN PENDING'}
                      </span>
                    </div>
                  </div>

                  <div className="cred-jump-strip px-3 sm:px-[22px] py-1.5 sm:py-2 flex items-center justify-between gap-2 sm:gap-4 overflow-x-auto no-scrollbar">
                    <nav
                      aria-label="Credential ribbon quick jump"
                      className="flex flex-nowrap sm:flex-wrap items-center gap-1 sm:gap-1.5 xl:gap-2 font-mono text-[10px] sm:text-mono-bar cred-text-primary uppercase"
                    >
                      {CREDENTIALS.map((cred, idx) => {
                        const isAct = idx === activeIndex;
                        return (
                          <React.Fragment key={cred.num}>
                            {idx > 0 && <span className="cred-text-muted">&bull;</span>}
                            <button
                              type="button"
                              data-ribbon-jump={idx}
                              onClick={() => scrollToCert(idx)}
                              className={`ribbon-jump-btn whitespace-nowrap px-2.5 py-1 rounded transition-colors ${
                                isAct ? 'cred-jump-active' : 'hover:opacity-80 transition-opacity'
                              }`}
                            >
                              {cred.jumpLabel}
                            </button>
                          </React.Fragment>
                        );
                      })}
                    </nav>
                  </div>
                </div>
              </div>
            </footer>
          )}
        </div>
      </div>

      {/* CERTIFICATE PREVIEW MODAL */}
      <div
        id="preview-modal-backdrop"
        onClick={(e) => {
          if (e.target === e.currentTarget) closePreviewModal();
        }}
        className={`fixed inset-0 z-[70] bg-emerald-dark/75 ${
          modalOpen ? 'flex' : 'hidden'
        } items-center justify-center pt-[calc(var(--pill-nav-clearance)+16px)] pb-6 px-4 sm:px-6 overflow-y-auto`}
        aria-hidden={!modalOpen}
        inert={!modalOpen ? true : undefined}
      >
        <div
          ref={modalDialogRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-cert-title"
          className="w-full max-w-2xl max-h-[calc(100dvh-var(--pill-nav-clearance)-32px)] rounded-2xl bg-ivory-card text-emerald-dark border border-silk-cream/25 shadow-2xl overflow-hidden flex flex-col"
        >
          <div className="h-1 w-full bg-coral shrink-0" />
          <div className="p-5 sm:p-6 flex flex-col gap-4 overflow-y-auto min-h-0">
            <div className="flex items-start justify-between gap-4 shrink-0">
              <div>
                <div className="inline-flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-coral inline-block shrink-0" />
                  <span
                    id="modal-cert-index"
                    className="font-mono text-mono-xs text-emerald-mid uppercase"
                  >
                    {modalCred.indexLabel}
                  </span>
                </div>
                <h3
                  id="modal-cert-title"
                  className="mt-1 font-display text-xl sm:text-2xl font-extrabold text-emerald-dark"
                >
                  {modalCred.title}
                </h3>
                <p id="modal-cert-issuer" className="mt-0.5 font-editorial text-sm text-emerald-muted">
                  {modalCred.issuer}
                </p>
              </div>
              <button
                id="close-preview-btn"
                ref={closeModalBtnRef}
                type="button"
                onClick={closePreviewModal}
                aria-label="Close certificate preview"
                className="w-8 h-8 rounded-full border border-emerald-mid/25 inline-flex items-center justify-center text-emerald-dark hover:bg-emerald-mid/10 transition-colors shrink-0"
              >
                &times;
              </button>
            </div>

            <div
              className={`w-full aspect-[4/3] ${
                modalGalleryUrls.length > 1 ? 'max-h-[38dvh]' : 'max-h-[46dvh]'
              } mx-auto rounded-xl border border-emerald-mid/25 flex flex-col items-center justify-center text-center relative overflow-hidden shrink-0 ${
                showModalImage ? 'bg-[#F7F5F0] p-1' : 'bg-emerald-bay px-6'
              } ${showModalImage && !isModalImageLoaded ? 'img-bay-shimmer' : ''}`}
            >
              {showModalImage && activeModalUrl ? (
                <img
                  src={activeModalUrl}
                  alt={
                    modalGalleryUrls.length > 1
                      ? `${modalCred.title} module ${modalGalleryIdx + 1}`
                      : modalCred.title
                  }
                  loading="lazy"
                  decoding="async"
                  data-loaded={isModalImageLoaded}
                  onLoad={() =>
                    setLoadedModalImages((prev) => ({
                      ...prev,
                      [activeModalLoadKey]: true,
                    }))
                  }
                  onError={() =>
                    setFailedModalImages((prev) => ({
                      ...prev,
                      [activeModalLoadKey]: true,
                    }))
                  }
                  className="img-blur-reveal w-full h-full object-contain block"
                />
              ) : (
                <>
                  <span className="font-mono text-mono-bar text-silk-cream uppercase">
                    CREDENTIAL SCAN PENDING
                  </span>
                  <span
                    id="modal-cert-slot"
                    className="mt-2 font-mono text-mono-xs text-sage-meta uppercase"
                  >
                    {import.meta.env.DEV ? modalCred.devSlotLabel : modalCred.visitorSlotLabel}
                  </span>
                </>
              )}
            </div>

            {modalGalleryUrls.length > 1 && (
              <div
                className="grid grid-cols-4 gap-2.5 shrink-0"
                role="tablist"
                aria-label="MongoDB certificate switcher"
              >
                {modalGalleryUrls.map((url, idx) => {
                  const isSelected = idx === modalGalleryIdx;
                  return (
                    <button
                      key={url}
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      aria-label={`Inspect certificate 0${idx + 1}`}
                      onClick={() => setModalGalleryIdx(idx)}
                      className={`group rounded-lg border p-1 bg-[#F7F5F0] transition-colors flex flex-col items-center gap-1 ${
                        isSelected
                          ? 'border-coral ring-1 ring-coral'
                          : 'border-emerald-mid/25 hover:border-coral/60'
                      }`}
                    >
                      <div className="w-full aspect-[4/3] overflow-hidden rounded bg-[#FAF9F6]">
                        <img
                          src={url}
                          alt={`${modalCred.title} thumbnail ${idx + 1}`}
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-contain block"
                        />
                      </div>
                      <span
                        className={`font-mono text-[10px] uppercase ${
                          isSelected ? 'text-coral font-bold' : 'text-emerald-mid'
                        }`}
                      >
                        0{idx + 1}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3">
              {modalCred.verifyUrl ? (
                <a
                  href={modalCred.verifyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="cta-arrow-nudge px-4 py-2 rounded-full border border-emerald-mid/35 bg-silk-cream text-emerald-dark font-mono text-mono-xs uppercase inline-flex items-center gap-2 hover:border-coral transition-colors"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-coral inline-block shrink-0" />
                  <span>Verify Certificate</span>
                  <span className="arrow-glyph" aria-hidden="true">
                    &#8599;
                  </span>
                </a>
              ) : modalHandbookUrl ? (
                <a
                  href={modalHandbookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="cta-arrow-nudge px-4 py-2 rounded-full border border-emerald-mid/35 bg-silk-cream text-emerald-dark font-mono text-mono-xs uppercase inline-flex items-center gap-2 hover:border-coral transition-colors"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-coral inline-block shrink-0" />
                  <span>Visual AI Handbook PDF</span>
                  <span className="arrow-glyph" aria-hidden="true">
                    &#8599;
                  </span>
                </a>
              ) : (
                <span />
              )}

              {modalPdfUrl ? (
                <a
                  href={modalPdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="cta-arrow-nudge px-4 py-2 rounded-full bg-emerald-dark text-ivory-card font-mono text-mono-xs uppercase inline-flex items-center gap-2 hover:opacity-90 transition-opacity"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-coral inline-block shrink-0" />
                  <span>Open Full Certificate PDF</span>
                  <span className="arrow-glyph" aria-hidden="true">
                    &#8599;
                  </span>
                </a>
              ) : (
                <p className="font-mono text-mono-xs text-emerald-muted uppercase text-right">
                  {modalGalleryUrls.length > 1
                    ? '4 verified certificates \u2014 select 01\u201304 above'
                    : modalCred.verifyUrl
                      ? 'Verified credential image loaded \u2014 issuer link active'
                      : 'Verified credential scan loaded'}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
