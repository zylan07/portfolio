import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Theme, useTheme } from '../context/ThemeContext';
import { ASSETS, getActiveAssetUrl } from '../data/assets';
import { CONTACT_INFO, PORTFOLIO_URL } from '../data/portfolioData';
import { dtLerpFactor, registerScrollAnimation } from '../hooks/useScrollController';
import { useStageMode } from '../hooks/useStageMode';
import { buildQrSvgData } from '../utils/qrSvg';
import { RESUME_PDF_URL } from '../utils/resumeAction';

function clamp(val: number, min: number, max: number): number {
  return val < min ? min : val > max ? max : val;
}

function elasticRubber(rawDelta: number, maxTravel: number): number {
  if (maxTravel <= 0) return 0;
  return maxTravel * Math.tanh(rawDelta / maxTravel);
}

export const ContactFooterSection: React.FC = () => {
  const { theme } = useTheme();
  const { isMotionActive } = useStageMode();

  const footerStageRef = useRef<HTMLElement>(null);
  const lanyardRigRef = useRef<HTMLDivElement>(null);
  const cardRotatorRef = useRef<HTMLDivElement>(null);
  const cordBaseRef = useRef<SVGPathElement>(null);
  const cordSheenRef = useRef<SVGPathElement>(null);
  const cordStitchRef = useRef<SVGPathElement>(null);

  const [observedTheme, setObservedTheme] = useState<Theme>(theme);
  useEffect(() => {
    setObservedTheme(theme);
  }, [theme]);

  useEffect(() => {
    if (typeof document === 'undefined' || typeof MutationObserver === 'undefined') return;
    const root = document.documentElement;
    const syncAttr = () => {
      const attr = root.dataset.theme;
      if (attr === 'light' || attr === 'dark') {
        setObservedTheme(attr);
      }
    };
    syncAttr();
    const observer = new MutationObserver(syncAttr);
    observer.observe(root, { attributes: true, attributeFilter: ['data-theme'] });
    return () => observer.disconnect();
  }, []);

  const idPhotoAsset =
    observedTheme === 'light' ? ASSETS.footerIdPhotoLight : ASSETS.footerIdPhotoDark;
  const uploadedIdPhotoUrl = getActiveAssetUrl(idPhotoAsset);

  const [isFlipped, setIsFlipped] = useState(false);
  const [failedPhotoUrls, setFailedPhotoUrls] = useState<Record<string, boolean>>({});
  const [loadedPhotoUrls, setLoadedPhotoUrls] = useState<Record<string, boolean>>({});

  const idPhotoFailed = uploadedIdPhotoUrl ? Boolean(failedPhotoUrls[uploadedIdPhotoUrl]) : false;
  const idPhotoLoaded = uploadedIdPhotoUrl ? Boolean(loadedPhotoUrls[uploadedIdPhotoUrl]) : false;
  const showIdPhoto = Boolean(uploadedIdPhotoUrl) && !idPhotoFailed;
  const qrData = useMemo(() => buildQrSvgData(PORTFOLIO_URL), []);
  const locationItems = useMemo(
    () => CONTACT_INFO.locations.split(/\s*(?:\u2022|\u00b7)\s*/).filter(Boolean),
    []
  );
  const focusAreaItems = useMemo(
    () => CONTACT_INFO.focusAreas.split(/\s*(?:\u2022|\u00b7)\s*/).filter(Boolean),
    []
  );

  const toggleFlip = useCallback(() => {
    setIsFlipped((prev) => !prev);
  }, []);

  useEffect(() => {
    const footerStage = footerStageRef.current;
    const lanyardRig = lanyardRigRef.current;
    const cardRotator = cardRotatorRef.current;
    if (!footerStage || !lanyardRig || !cardRotator) return;

    if (!isMotionActive) {
      lanyardRig.style.transform = '';
      lanyardRig.style.opacity = '1';
      return;
    }

    let isDisposed = false;
    let hasEntered = false;
    let entranceOpacity = 0;

    let posX = 0;
    let posY = -44;
    let velX = 0;
    let velY = 0;
    let angleDeg = 0;
    let angVel = 0;
    let targetX = 0;
    let targetY = 0;
    let isDragging = false;
    let dragMode: 'free' | 'pending' | 'x' | 'y' = 'free';
    let pointerStartX = 0;
    let pointerStartY = 0;
    let startOffsetX = 0;
    let startOffsetY = 0;
    let dragMoved = false;
    let activePointerId: number | null = null;

    const omegaX = 7.4;
    const zetaX = 0.24;
    const stiffX = omegaX * omegaX;
    const dampX = 2 * zetaX * omegaX;

    const omegaY = 9.4;
    const zetaY = 0.30;
    const stiffY = omegaY * omegaY;
    const dampY = 2 * zetaY * omegaY;

    const omegaA = 8.4;
    const zetaA = 0.22;
    const stiffA = omegaA * omegaA;
    const dampA = 2 * zetaA * omegaA;

    function updateLanyardSVG(x: number, y: number, ang: number, vx: number) {
      const endX = 210 + x;
      const endY = Math.max(10, 48 + y);
      const whip = clamp(-vx * 0.012 + ang * 0.55, -24, 24);
      const stretchRatio = clamp(Math.max(0, y) / 42, 0, 1);
      const sag = Math.max(0, 1 - stretchRatio) * (Math.abs(x) * 0.045);
      const ctrlX = 210 + x * 0.46 + whip;
      const ctrlY = 4 + (endY - 4) * 0.54 + sag;
      const d = `M 210 4 Q ${ctrlX.toFixed(1)} ${ctrlY.toFixed(1)} ${endX.toFixed(1)} ${endY.toFixed(1)}`;
      cordBaseRef.current?.setAttribute('d', d);
      cordSheenRef.current?.setAttribute('d', d);
      cordStitchRef.current?.setAttribute('d', d);

      const strapW = (26 - stretchRatio * 4.5).toFixed(1);
      const sheenW = (9 - stretchRatio * 2).toFixed(1);
      cordBaseRef.current?.setAttribute('stroke-width', strapW);
      cordSheenRef.current?.setAttribute('stroke-width', sheenW);
    }

    function renderPhysics() {
      if (!lanyardRig) return;
      const rotZ = clamp(angleDeg, -24, 24);
      const rotX = clamp(posY * 0.12 - velY * 0.008, -14, 14);
      const tiltY = clamp(posX * 0.055 + velX * 0.01, -14, 14);
      const skewX = clamp(velX * 0.007 - posX * 0.01, -3.5, 3.5);

      lanyardRig.style.opacity = entranceOpacity.toFixed(3);
      lanyardRig.style.transform =
        `translate3d(${posX.toFixed(2)}px, ${posY.toFixed(2)}px, 0) ` +
        `rotateX(${rotX.toFixed(2)}deg) ` +
        `rotateY(${tiltY.toFixed(2)}deg) ` +
        `rotateZ(${rotZ.toFixed(2)}deg) ` +
        `skewX(${skewX.toFixed(2)}deg)`;

      updateLanyardSVG(posX, posY, rotZ, velX);
    }

    lanyardRig.style.opacity = '0';
    renderPhysics();

    const controller = registerScrollAnimation({
      targetEl: footerStage,
      rootMargin: '80px 0px',
      onFrame: (dtSec, _isVisible, snapNow) => {
        if (isDisposed) return false;

        if (snapNow) {
          if (!wasInView && footerStage.getBoundingClientRect().top < window.innerHeight) {
            wasInView = true;
            triggerDescent();
            return true;
          }
          hasEntered = true;
          posX = 0;
          posY = 0;
          velX = 0;
          velY = 0;
          angleDeg = 0;
          angVel = 0;
          entranceOpacity = 1;
          renderPhysics();
          return false;
        }

        if (!hasEntered) return false;

        if (entranceOpacity < 1) {
          entranceOpacity = Math.min(1, entranceOpacity + dtSec * 4.5);
        }

        if (isDragging) {
          const prevX = posX;
          const prevY = posY;
          const prevAng = angleDeg;
          const follow = dtLerpFactor(dtSec, 0.042);
          posX += (targetX - posX) * follow;
          posY += (targetY - posY) * follow;
          if (dtSec > 0) {
            velX = (posX - prevX) / dtSec;
            velY = (posY - prevY) / dtSec;
          }
          const dragEqAngle = clamp(-posX * 0.085 + velX * 0.02, -22, 22);
          const angFollow = dtLerpFactor(dtSec, 0.08);
          angleDeg += (dragEqAngle - angleDeg) * angFollow;
          if (dtSec > 0) {
            angVel = (angleDeg - prevAng) / dtSec;
          }
          renderPhysics();
          return true;
        }

        const subSteps = 3;
        const h = Math.min(dtSec, 0.04) / subSteps;
        for (let s = 0; s < subSteps; s++) {
          const ax = -stiffX * posX - dampX * velX;
          const ay = -stiffY * posY - dampY * velY;
          velX += ax * h;
          velY += ay * h;
          posX += velX * h;
          posY += velY * h;

          const eqAngle = clamp(-posX * 0.085 + velX * 0.02, -22, 22);
          const angAcc = stiffA * (eqAngle - angleDeg) - dampA * angVel;
          angVel += angAcc * h;
          angleDeg += angVel * h;
        }

        const settled =
          Math.abs(posX) < 0.08 &&
          Math.abs(velX) < 0.4 &&
          Math.abs(posY) < 0.08 &&
          Math.abs(velY) < 0.4 &&
          Math.abs(angleDeg) < 0.08 &&
          Math.abs(angVel) < 0.5 &&
          entranceOpacity >= 1;

        if (settled) {
          posX = 0;
          posY = 0;
          velX = 0;
          velY = 0;
          angleDeg = 0;
          angVel = 0;
          entranceOpacity = 1;
          renderPhysics();
          return false;
        }

        renderPhysics();
        return true;
      },
    });

    function onPointerDown(e: PointerEvent) {
      if (e.button !== undefined && e.button !== 0) return;
      const target = e.target as HTMLElement | null;
      if (target && target.closest('a, button')) return;
      if (!hasEntered) return;

      isDragging = true;
      dragMode = e.pointerType === 'mouse' ? 'free' : 'pending';
      dragMoved = false;
      activePointerId = e.pointerId;
      pointerStartX = e.clientX;
      pointerStartY = e.clientY;
      startOffsetX = posX;
      startOffsetY = posY;
      targetX = posX;
      targetY = posY;

      if (dragMode === 'free') {
        try {
          cardRotator?.setPointerCapture(e.pointerId);
        } catch {
          // Ignore capture issues on synthetic pointers
        }
        cardRotator?.classList.add('is-dragging');
        controller.wake();
      }
    }

    function onPointerMove(e: PointerEvent) {
      if (!isDragging || (activePointerId !== null && e.pointerId !== activePointerId)) return;
      const dx = e.clientX - pointerStartX;
      const dy = e.clientY - pointerStartY;

      if (dragMode === 'pending') {
        if (Math.hypot(dx, dy) < 6) return;
        if (Math.abs(dy) > Math.abs(dx)) {
          // Allow native vertical scroll on touch pointers without cancelling scroll momentum
          isDragging = false;
          dragMode = 'y';
          activePointerId = null;
          return;
        }
        dragMode = 'x';
        try {
          cardRotator?.setPointerCapture(e.pointerId);
        } catch {
          // Ignore capture issues on touch pointers
        }
        cardRotator?.classList.add('is-dragging');
      }

      if (Math.hypot(dx, dy) > 6) dragMoved = true;

      const maxTravelX =
        typeof window !== 'undefined' && window.innerWidth < 768
          ? Math.max(68, window.innerWidth * 0.22)
          : 195;
      const rawX = startOffsetX + dx * 0.85;
      const rawY = dragMode === 'x' ? startOffsetY : startOffsetY + dy * 0.72;
      targetX = elasticRubber(rawX, maxTravelX);
      targetY = rawY >= 0 ? elasticRubber(rawY, 42) : -elasticRubber(-rawY, 52);
      controller.wake();
    }

    function endDrag(e: PointerEvent | FocusEvent, allowFlip: boolean) {
      if (!isDragging) return;
      isDragging = false;
      if (activePointerId !== null) {
        try {
          if (cardRotator?.hasPointerCapture(activePointerId)) {
            cardRotator.releasePointerCapture(activePointerId);
          }
        } catch {
          // Ignore release issues
        }
      }
      activePointerId = null;
      cardRotator?.classList.remove('is-dragging');
      controller.wake();

      if (allowFlip && !dragMoved && 'target' in e && e.target) {
        toggleFlip();
      }
    }

    const handlePointerUp = (e: PointerEvent) => endDrag(e, true);
    const handlePointerCancel = (e: PointerEvent) => endDrag(e, false);
    const handleBlur = (e: FocusEvent) => endDrag(e, false);

    cardRotator.addEventListener('pointerdown', onPointerDown);
    cardRotator.addEventListener('pointermove', onPointerMove);
    cardRotator.addEventListener('pointerup', handlePointerUp);
    cardRotator.addEventListener('pointercancel', handlePointerCancel);
    window.addEventListener('blur', handleBlur);

    let wasInView = false;

    // Trigger lanyard elastic drop-and-swing animation whenever entering #contact
    function triggerDescent() {
      if (isDisposed) return;
      hasEntered = true;
      entranceOpacity = 0.05;
      posY = -46;
      posX = -38;
      velX = 220;
      velY = 240;
      angleDeg = 10;
      angVel = -75;
      controller.wake();
    }

    function resetRigHidden() {
      if (isDisposed || isDragging) return;
      hasEntered = false;
      entranceOpacity = 0;
      posX = 0;
      posY = -46;
      velX = 0;
      velY = 0;
      angleDeg = 0;
      angVel = 0;
      renderPhysics();
    }

    let observer: IntersectionObserver | null = null;
    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver(
        (entries) => {
          const latest = entries[entries.length - 1];
          if (!latest) return;
          if (latest.isIntersecting && latest.intersectionRatio >= 0.05) {
            if (!wasInView) {
              wasInView = true;
              triggerDescent();
            }
          } else if (!latest.isIntersecting) {
            if (wasInView) {
              wasInView = false;
              resetRigHidden();
            }
          }
        },
        { threshold: [0, 0.05] }
      );
      observer.observe(footerStage);
    } else {
      wasInView = true;
      triggerDescent();
    }

    const initRect = footerStage.getBoundingClientRect();
    if (initRect.top < window.innerHeight * 0.95 && initRect.bottom > 0 && !wasInView) {
      wasInView = true;
      triggerDescent();
    }

    return () => {
      isDisposed = true;
      controller.destroy();
      observer?.disconnect();
      cardRotator.removeEventListener('pointerdown', onPointerDown);
      cardRotator.removeEventListener('pointermove', onPointerMove);
      cardRotator.removeEventListener('pointerup', handlePointerUp);
      cardRotator.removeEventListener('pointercancel', handlePointerCancel);
      window.removeEventListener('blur', handleBlur);
    };
  }, [isMotionActive, toggleFlip]);

  const handleCardSimpleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isMotionActive) return;
    const target = e.target as HTMLElement | null;
    if (target && target.closest('a, button')) return;
    toggleFlip();
  };

  const quickResumeIcon = (
    <svg
      className="w-[18px] h-[18px]"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" y1="13" x2="8" y2="13" />
      <line x1="16" y1="17" x2="8" y2="17" />
    </svg>
  );

  return (
    <footer
      id="contact"
      ref={footerStageRef}
      className="contact-cream-stage relative min-h-[100dvh] w-full overflow-x-clip flex flex-col justify-between"
    >
      {/* MAIN 3-COLUMN CONTACT & LANYARD STAGE */}
      <div className="w-full max-w-[1480px] mx-auto px-5 sm:px-8 md:px-12 pb-6 pt-[calc(var(--pill-nav-clearance)+28px)] flex-1 flex items-center">
        <div className="contact-grid w-full">
          {/* 1. LEFT EDITORIAL CONTACT COLUMN */}
          <div className="flex flex-col gap-5 lg:self-center">
            <div className="inline-flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-coral inline-block shrink-0" />
              <span className="font-mono text-mono-bar theme-secondary-text uppercase">
                08 &mdash; CONTACT
              </span>
            </div>

            <h2 className="font-display text-3xl md:text-hero-cta theme-primary-text text-balance">
              Let&rsquo;s build something that ships.
            </h2>

            <p className="font-editorial text-[16px] leading-relaxed theme-copy-text max-w-md text-balance">
              Looking for SDE, AI engineering and full-stack roles and internships. Based in
              Coimbatore, open to Bengaluru, Chennai and nearby hubs. Email is the fastest way to
              reach me.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                id="contact-mail-link"
                href={`mailto:${CONTACT_INFO.email}`}
                aria-label={`Send email to ${CONTACT_INFO.email}`}
                className="px-4 py-2.5 rounded-full theme-btn-primary font-mono text-mono-bar uppercase inline-flex items-center gap-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-coral"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-coral inline-block shrink-0" />
                <span>MAIL</span>
              </a>

              <a
                id="contact-resume-link"
                href={RESUME_PDF_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="cta-arrow-nudge px-4 py-2.5 rounded-full theme-btn-secondary font-mono text-mono-bar uppercase inline-flex items-center gap-2"
              >
                <span>RESUME PDF</span>
                <span className="arrow-glyph" aria-hidden="true">
                  &#8599;
                </span>
              </a>
            </div>
          </div>

          {/* 2. CENTER SCROLL-TRIGGERED & DRAGGABLE LANYARD ID CARD */}
          <div id="lanyard-stage" className="lanyard-stage lg:self-center">
            {isMotionActive && (
              <svg
                id="lanyard-svg"
                className="lanyard-svg-layer"
                viewBox="0 0 420 520"
                aria-hidden="true"
              >
                <circle
                  cx="210"
                  cy="4"
                  r="5"
                  style={{ fill: 'var(--lanyard-base)', stroke: 'var(--lanyard-ring-stroke)' }}
                  strokeWidth="1.5"
                />
                <path
                  id="lanyard-cord-base"
                  ref={cordBaseRef}
                  d="M 210 4 Q 210 28 210 52"
                  fill="none"
                  style={{ stroke: 'var(--lanyard-base)' }}
                  strokeWidth="26"
                  strokeLinecap="round"
                />
                <path
                  id="lanyard-cord-sheen"
                  ref={cordSheenRef}
                  d="M 210 4 Q 210 28 210 52"
                  fill="none"
                  style={{ stroke: 'var(--lanyard-sheen)' }}
                  strokeWidth="9"
                  strokeLinecap="round"
                />
                <path
                  id="lanyard-cord-stitch"
                  ref={cordStitchRef}
                  d="M 210 4 Q 210 28 210 52"
                  fill="none"
                  style={{ stroke: 'var(--lanyard-stitch)' }}
                  strokeWidth="1.5"
                  strokeDasharray="5 5"
                />
              </svg>
            )}

            <div
              id="lanyard-rig"
              ref={lanyardRigRef}
              className="lanyard-rig"
            >
              {isMotionActive && (
                <div className="lanyard-clasp" aria-hidden="true" />
              )}

              <div className="id-card-perspective">
                <div
                  id="id-card-rotator"
                  ref={cardRotatorRef}
                  onClick={handleCardSimpleClick}
                  style={{ transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)' }}
                  className="id-card-rotator"
                >
                  {/* FRONT FACE */}
                  <article
                    className="id-face text-silk-cream"
                    aria-label="Sathya R V ID Card Front"
                    aria-hidden={isFlipped}
                    inert={isFlipped ? true : undefined}
                  >
                    <div className="flex-1 flex flex-col justify-between">
                      {isMotionActive && <div className="id-punch-slot" />}
                      <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-silk-cream/15">
                        <div className="inline-flex items-center gap-1.5 min-w-0">
                          <span className="w-1.5 h-1.5 rounded-full bg-coral inline-block shrink-0" />
                          <span className="font-mono text-mono-xs text-sage-meta uppercase whitespace-nowrap">
                            KPRIET &bull; CSE
                          </span>
                        </div>
                        <span className="font-mono text-mono-xs text-sage-meta uppercase shrink-0">
                          ID &middot; 2024&ndash;2028
                        </span>
                      </div>

                      <div className="flex-1 flex flex-col items-center justify-center py-3">
                        <div
                          style={{
                            backgroundColor: 'var(--hero-poster-bg)',
                            backgroundImage: 'var(--hero-poster-grad)',
                          }}
                          className={`w-[156px] h-[156px] aspect-square mx-auto rounded-xl border border-silk-cream/25 relative flex flex-col items-center justify-center text-center overflow-hidden ${
                            showIdPhoto && !idPhotoLoaded ? 'img-bay-shimmer' : ''
                          }`}
                        >
                          <div
                            aria-hidden="true"
                            className="pointer-events-none select-none absolute inset-0"
                            style={{ backgroundImage: 'var(--hero-bloom-grad)' }}
                          />
                          {showIdPhoto && uploadedIdPhotoUrl ? (
                            <img
                              key={uploadedIdPhotoUrl}
                              src={uploadedIdPhotoUrl}
                              alt="Sathya R V"
                              loading="lazy"
                              decoding="async"
                              data-loaded={idPhotoLoaded}
                              onLoad={() =>
                                setLoadedPhotoUrls((prev) => ({
                                  ...prev,
                                  [uploadedIdPhotoUrl]: true,
                                }))
                              }
                              onError={() =>
                                setFailedPhotoUrls((prev) => ({
                                  ...prev,
                                  [uploadedIdPhotoUrl]: true,
                                }))
                              }
                              className="img-blur-reveal absolute inset-0 z-[1] w-full h-full object-cover object-[50%_10%] block"
                            />
                          ) : import.meta.env.DEV ? (
                            <>
                              <span className="font-mono text-mono-xs text-silk-cream uppercase">
                                ID PHOTO &mdash; 1:1
                              </span>
                              <span className="mt-1 font-mono text-mono-xs text-sage-meta uppercase">
                                (UPLOAD READY)
                              </span>
                            </>
                          ) : (
                            <>
                              <span className="font-display text-3xl font-extrabold text-silk-cream tracking-tight">
                                SRV
                              </span>
                              <span className="mt-1 font-mono text-mono-xs text-sage-meta uppercase">
                                KPRIET &bull; CSE
                              </span>
                            </>
                          )}
                        </div>

                        <div className="mt-4 text-center">
                          <h3 className="font-display text-card-name text-silk-cream">SATHYA R V</h3>
                          <p className="mt-1 font-editorial text-sm text-mist-sub">
                            Full-Stack &amp; AI/ML Developer
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="pt-2.5 border-t border-silk-cream/15 flex items-center justify-center font-mono text-mono-xs text-sage-meta uppercase">
                      <span>Event Coordinator, Creative Learner</span>
                    </div>
                  </article>

                  {/* BACK FACE */}
                  <article
                    className="id-face id-face-back text-silk-cream"
                    aria-label="Sathya R V ID Card Back"
                    aria-hidden={!isFlipped}
                    inert={!isFlipped ? true : undefined}
                  >
                    <div>
                      {isMotionActive && <div className="id-punch-slot" />}
                      <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-silk-cream/15">
                        <div className="inline-flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-coral inline-block shrink-0" />
                          <span className="font-mono text-mono-xs text-sage-meta uppercase">
                            DIRECT PROFILES &amp; CREDENTIALS
                          </span>
                        </div>
                        <span className="font-mono text-mono-xs text-sage-meta uppercase">
                          SCAN QR
                        </span>
                      </div>

                      <dl className="mt-1.5 divide-y divide-silk-cream/15 text-xs">
                        <div className="py-2 flex items-center justify-between gap-2">
                          <dt className="font-mono text-mono-xs text-sage-meta uppercase shrink-0">
                            Phone
                          </dt>
                          <dd className="font-mono text-[11px] text-silk-cream">
                            <a
                              href={CONTACT_INFO.phoneHref}
                              className="link-wipe hover:text-coral-soft transition-colors"
                            >
                              {CONTACT_INFO.phoneDisplay}
                            </a>
                          </dd>
                        </div>
                        <div className="py-2 flex items-center justify-between gap-2">
                          <dt className="font-mono text-mono-xs text-sage-meta uppercase shrink-0">
                            LinkedIn
                          </dt>
                          <dd className="font-mono text-[10.5px] text-silk-cream whitespace-nowrap">
                            <a
                              href={CONTACT_INFO.linkedinUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="link-wipe hover:text-coral-soft transition-colors"
                            >
                              {CONTACT_INFO.linkedinDisplay} &#8599;
                            </a>
                          </dd>
                        </div>
                        <div className="py-2 flex items-center justify-between gap-2">
                          <dt className="font-mono text-mono-xs text-sage-meta uppercase shrink-0">
                            {CONTACT_INFO.codingHighlights.codechef.platform}
                          </dt>
                          <dd className="font-sans text-[11px] text-mist-sub">
                            {CONTACT_INFO.codingHighlights.codechef.url ? (
                              <a
                                href={CONTACT_INFO.codingHighlights.codechef.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="link-wipe text-silk-cream hover:text-coral-soft transition-colors"
                              >
                                {CONTACT_INFO.codingHighlights.codechef.stat} &#8599;
                              </a>
                            ) : (
                              <span>{CONTACT_INFO.codingHighlights.codechef.stat}</span>
                            )}
                          </dd>
                        </div>
                        <div className="py-2 flex items-center justify-between gap-2">
                          <dt className="font-mono text-mono-xs text-sage-meta uppercase shrink-0">
                            {CONTACT_INFO.codingHighlights.hackerrank.platform}
                          </dt>
                          <dd className="font-sans text-[11px] text-mist-sub">
                            {CONTACT_INFO.codingHighlights.hackerrank.url ? (
                              <a
                                href={CONTACT_INFO.codingHighlights.hackerrank.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="link-wipe text-silk-cream hover:text-coral-soft transition-colors"
                              >
                                {CONTACT_INFO.codingHighlights.hackerrank.stat} &#8599;
                              </a>
                            ) : (
                              <span>{CONTACT_INFO.codingHighlights.hackerrank.stat}</span>
                            )}
                          </dd>
                        </div>
                      </dl>
                    </div>

                    <div className="pt-2.5 border-t border-silk-cream/15 flex items-center justify-between gap-3">
                      <a
                        id="resume-btn"
                        href={RESUME_PDF_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1.5 rounded-full bg-silk-cream text-emerald-dark font-mono text-mono-xs uppercase inline-flex items-center gap-1.5 hover:bg-ivory-card transition-colors"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-coral inline-block shrink-0" />
                        <span id="resume-btn-label">RESUME PDF &#8599;</span>
                      </a>

                      <div className="flex flex-col items-center shrink-0">
                        <div
                          className="w-12 h-12 rounded-lg bg-silk-cream p-1 flex items-center justify-center"
                          title={PORTFOLIO_URL}
                        >
                          <svg
                            viewBox={`0 0 ${qrData.size} ${qrData.size}`}
                            className="w-full h-full"
                            shapeRendering="crispEdges"
                            role="img"
                            aria-label={`QR code linking to ${PORTFOLIO_URL}`}
                          >
                            <rect width={qrData.size} height={qrData.size} fill="#FAF8F3" />
                            <path fill="#041D1A" d={qrData.pathD} />
                          </svg>
                        </div>
                        <span className="mt-1 font-mono text-mono-xs text-sage-meta uppercase">
                          PORTFOLIO QR
                        </span>
                      </div>
                    </div>
                  </article>
                </div>
              </div>
            </div>

            <button
              id="flip-card-btn"
              type="button"
              onClick={toggleFlip}
              aria-label="Flip ID card"
              aria-pressed={isFlipped}
              className="mt-12 relative z-20 px-4 py-2 rounded-full theme-btn-secondary font-mono text-mono-bar uppercase inline-flex items-center gap-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-coral"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-coral inline-block shrink-0" />
              <span>Flip Front / Back &#8635;</span>
            </button>
          </div>

          {/* 3. RIGHT QUICK-LINKS & AVAILABILITY CARD */}
          <aside className="availability-card p-6 md:p-7 flex flex-col justify-between gap-6 lg:self-center">
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between gap-2 pb-3 theme-divider-b">
                <div className="inline-flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-coral inline-block shrink-0" />
                  <span className="font-mono text-mono-xs theme-secondary-text uppercase">
                    OPEN TO INTERNSHIPS &amp; ROLES
                  </span>
                </div>
                <span className="font-mono text-mono-xs theme-copy-text uppercase">2026</span>
              </div>

              <div>
                <p className="font-mono text-mono-xs theme-copy-text uppercase">
                  Preferred Locations
                </p>
                <p className="mt-1.5 font-display text-[clamp(16px,1.35vw,19px)] leading-snug font-extrabold theme-primary-text flex flex-wrap items-center gap-x-2 gap-y-1">
                  {locationItems.map((city, idx) =>
                    idx === 0 ? (
                      <span key={city} className="whitespace-nowrap">
                        {city}
                      </span>
                    ) : (
                      <span key={city} className="whitespace-nowrap inline-flex items-center gap-2">
                        <span aria-hidden="true" className="theme-copy-text">
                          &middot;
                        </span>
                        <span>{city}</span>
                      </span>
                    )
                  )}
                </p>
              </div>

              <div className="theme-divide-y theme-divider-tb">
                <div className="py-3.5">
                  <p className="font-mono text-mono-xs theme-copy-text uppercase">
                    Focus Areas
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    {focusAreaItems.map((area) => (
                      <span
                        key={area}
                        className="px-2.5 py-1 rounded-full border border-[var(--panel-divider)] font-sans text-xs font-medium theme-primary-text whitespace-nowrap"
                      >
                        {area}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="py-3.5 flex flex-col gap-2.5">
                  <span className="font-mono text-mono-xs theme-copy-text uppercase">
                    Quick Links
                  </span>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <a
                      href={RESUME_PDF_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Resume PDF"
                      title="Resume PDF"
                      className="w-10 h-10 rounded-xl border border-[var(--border-hairline)] theme-primary-text hover:border-coral transition-colors inline-flex items-center justify-center"
                    >
                      {quickResumeIcon}
                    </a>
                    <a
                      href={CONTACT_INFO.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="GitHub"
                      title="GitHub"
                      className="w-10 h-10 rounded-xl border border-[var(--border-hairline)] theme-primary-text hover:border-coral transition-colors inline-flex items-center justify-center"
                    >
                      <svg
                        className="w-[18px] h-[18px]"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                        aria-hidden="true"
                      >
                        <path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.15-1.11-1.46-1.11-1.46-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.89 1.52 2.34 1.08 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.64 0 0 .84-.27 2.75 1.02a9.56 9.56 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.37.2 2.39.1 2.64.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.85v2.75c0 .27.18.58.69.48A10 10 0 0 0 12 2z" />
                      </svg>
                    </a>
                    <a
                      href={CONTACT_INFO.linkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="LinkedIn"
                      title="LinkedIn"
                      className="w-10 h-10 rounded-xl border border-[var(--border-hairline)] theme-primary-text hover:border-coral transition-colors inline-flex items-center justify-center"
                    >
                      <svg
                        className="w-[18px] h-[18px]"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <rect x="3" y="3" width="18" height="18" rx="3" />
                        <path d="M8 11v5M8 8v.01M12 16v-5M16 16v-3a2 2 0 0 0-4 0" />
                      </svg>
                    </a>
                    <a
                      href={CONTACT_INFO.codechefUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="CodeChef"
                      title="CodeChef"
                      className="w-10 h-10 rounded-xl border border-[var(--border-hairline)] theme-primary-text hover:border-coral transition-colors inline-flex items-center justify-center"
                    >
                      <svg
                        className="w-[18px] h-[18px]"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M6 13.5V18a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1v-4.5" />
                        <path d="M7 13.5a3.5 3.5 0 0 1-.4-6.96A4.5 4.5 0 0 1 15.5 6a3.5 3.5 0 0 1 1.5 6.68" />
                        <line x1="9" y1="15.5" x2="15" y2="15.5" />
                      </svg>
                    </a>
                    <a
                      href={CONTACT_INFO.hackerrankUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="HackerRank"
                      title="HackerRank"
                      className="w-10 h-10 rounded-xl border border-[var(--border-hairline)] theme-primary-text hover:border-coral transition-colors inline-flex items-center justify-center"
                    >
                      <svg
                        className="w-[18px] h-[18px]"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <polygon points="12 2.5 20 7.25 20 16.75 12 21.5 4 16.75 4 7.25" />
                        <path d="M9.5 8v8M14.5 8v8M9.5 12h5" />
                      </svg>
                    </a>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-end justify-between gap-3 font-mono text-mono-xs theme-secondary-text uppercase">
              <div className="flex flex-col leading-snug">
                <span>KPRIET &bull; B.E. CSE</span>
                <span className="whitespace-nowrap">(2024&ndash;2028)</span>
              </div>
              <span className="whitespace-nowrap shrink-0">{CONTACT_INFO.cgpa}</span>
            </div>
          </aside>
        </div>
      </div>

      {/* BOTTOM COPYRIGHT STRIP */}
      <div className="w-full theme-footer-bar px-5 sm:px-8 md:px-12 py-4 flex items-center justify-center text-center font-mono text-mono-xs uppercase">
        <span>&copy; {new Date().getFullYear()} SATHYA R V</span>
      </div>
    </footer>
  );
};
