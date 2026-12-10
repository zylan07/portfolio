import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import type { Theme } from '../context/ThemeContext';
import { ASSETS, getActiveAssetUrl } from '../data/assets';
import type { FeaturedProjectData } from '../data/portfolioData';

const DESKTOP_ANGLE_STEP = 36;
const MOBILE_ANGLE_STEP = 38;

const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));
const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
const smoothstep = (edge0: number, edge1: number, x: number): number => {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
};

function wrapDelta(delta: number, count: number): number {
  const half = count / 2;
  return ((((delta + half) % count) + count) % count) - half;
}

export interface WorksWheelHandle {
  setTargetTurn: (turn: number, snapNow?: boolean) => void;
}

export interface WorksWheelProps {
  projects: FeaturedProjectData[];
  theme: Theme;
  reducedMotion?: boolean;
  isPinnedDesktop?: boolean;
  ariaLabel?: string;
  onActiveChange?: (index: number) => void;
  onUnfoldedChange?: (unfolded: boolean) => void;
  onMorphProgress?: (morph: number) => void;
  onSelectProject?: (project: FeaturedProjectData) => void;
  onRequestTurn?: (targetTurn: number) => void;
  onHorizontalDrag?: (deltaPx: number, stageWidth: number) => void;
  onMobileSwipeEnd?: (targetTurn: number) => void;
}

interface CylinderMetrics {
  stageW: number;
  stageH: number;
  cardW: number;
  cardH: number;
  angleStep: number;
  cylinderR: number;
  embossLift: number;
  perspectivePx: number;
  ringScale: number;
  ringR: number;
}

export const WorksWheel = forwardRef<WorksWheelHandle, WorksWheelProps>(
  function WorksWheel(props, ref) {
    const {
      projects,
      theme,
      reducedMotion = false,
      isPinnedDesktop = false,
      ariaLabel = 'Selected projects 3D hexagon and rolling cylinder carousel',
      onActiveChange,
      onUnfoldedChange,
      onMorphProgress,
      onSelectProject,
      onRequestTurn,
      onHorizontalDrag,
      onMobileSwipeEnd,
    } = props;

    const count = projects.length;

    const stageRef = useRef<HTMLDivElement>(null);
    const cylinderRef = useRef<HTMLDivElement>(null);
    const centerPromptRef = useRef<HTMLDivElement>(null);
    const leftCurtainRef = useRef<HTMLDivElement>(null);
    const rightCurtainRef = useRef<HTMLDivElement>(null);
    const cardElsRef = useRef<Array<HTMLButtonElement | null>>([]);

    const [cardDims, setCardDims] = useState<{ w: number; h: number; compact: boolean }>({
      w: 490,
      h: 600,
      compact: false,
    });
    const [failedImgs, setFailedImgs] = useState<Record<string, boolean>>({});
    const [isDragging, setIsDragging] = useState(false);

    const onActiveRef = useRef(onActiveChange);
    onActiveRef.current = onActiveChange;
    const onUnfoldedRef = useRef(onUnfoldedChange);
    onUnfoldedRef.current = onUnfoldedChange;
    const onMorphRef = useRef(onMorphProgress);
    onMorphRef.current = onMorphProgress;
    const onSelectRef = useRef(onSelectProject);
    onSelectRef.current = onSelectProject;
    const onRequestTurnRef = useRef(onRequestTurn);
    onRequestTurnRef.current = onRequestTurn;
    const onDragRef = useRef(onHorizontalDrag);
    onDragRef.current = onHorizontalDrag;
    const onSwipeEndRef = useRef(onMobileSwipeEnd);
    onSwipeEndRef.current = onMobileSwipeEnd;
    const projectsRef = useRef(projects);
    projectsRef.current = projects;

    const themeRef = useRef<Theme>(theme);
    themeRef.current = theme;
    const reducedRef = useRef(reducedMotion);
    reducedRef.current = reducedMotion;
    const pinnedRef = useRef(isPinnedDesktop);
    pinnedRef.current = isPinnedDesktop;

    const stateRef = useRef({
      currentTurn: 0,
      targetTurn: 0,
      lastTime: 0,
      rafId: 0,
      lastActiveIdx: 0,
      lastUnfolded: false,
      lastMorph: -1,
      dragging: false,
      dragAxisLock: 'none' as 'none' | 'x' | 'y',
      pointerStartX: 0,
      pointerStartY: 0,
      dragLastX: 0,
      dragTotalX: 0,
      dragStartTurn: 0,
      ignoreClickUntil: 0,
      metrics: {
        stageW: 820,
        stageH: 660,
        cardW: 490,
        cardH: 594,
        angleStep: DESKTOP_ANGLE_STEP,
        cylinderR: 362,
        embossLift: 118,
        perspectivePx: 1127,
        ringScale: 0.28,
        ringR: 205,
      } as CylinderMetrics,
    });

    const applyCylinderFrame = useCallback(() => {
      const s = stateRef.current;
      const metrics = s.metrics;
      const cardCount = projectsRef.current.length;
      if (cardCount === 0) return;

      const isDark = themeRef.current === 'dark';
      const turn = s.currentTurn;
      const morph = smoothstep(0, 1, clamp(turn, 0, 1));
      const pos = Math.max(0, turn - 1);

      if (cylinderRef.current) {
        const depthOffset = morph * (metrics.cylinderR + metrics.embossLift);
        cylinderRef.current.style.transform = `translate3d(0px, 0px, ${(-depthOffset).toFixed(2)}px)`;
      }

      if (centerPromptRef.current) {
        centerPromptRef.current.style.opacity = (1 - clamp(morph * 2, 0, 1)).toFixed(3);
      }

      const curtainOpacity = morph.toFixed(3);
      if (leftCurtainRef.current) leftCurtainRef.current.style.opacity = curtainOpacity;
      if (rightCurtainRef.current) rightCurtainRef.current.style.opacity = curtainOpacity;

      for (let i = 0; i < cardCount; i++) {
        const cardEl = cardElsRef.current[i];
        if (!cardEl) continue;

        const d = wrapDelta(i - pos, cardCount);
        const absD = Math.abs(d);
        const focus = Math.exp(-(d * d) * 2.8);

        // Shortest signed radial hexagon angle (0, 60, 120, ±180, -120, -60) -> unwinds smoothly into cylinder
        const ringDeg = d * (360 / cardCount);
        const cylScale = lerp(0.76, 1.0, focus);
        const finalScale = lerp(metrics.ringScale, cylScale, morph);

        const theta = morph * (d * metrics.angleStep);
        const radiusAtAngle = morph * (metrics.cylinderR + focus * metrics.embossLift);

        const flankOpacity =
          absD >= 1.65
            ? 0
            : lerp(0.24, 1.0, Math.pow(focus, 1.15)) *
              clamp(1 - Math.max(0, absD - 1.1) / 0.55, 0, 1);

        const opacity = lerp(1, flankOpacity, morph);
        const blurPx = morph * (1 - focus) * 2.5;

        cardEl.style.transform =
          `rotateZ(${((1 - morph) * ringDeg).toFixed(3)}deg) ` +
          `translateY(${(-(1 - morph) * metrics.ringR).toFixed(2)}px) ` +
          `rotateY(${theta.toFixed(3)}deg) ` +
          `translateZ(${radiusAtAngle.toFixed(2)}px) ` +
          `scale(${finalScale.toFixed(4)})`;
        cardEl.style.opacity = opacity.toFixed(3);
        cardEl.style.filter = blurPx > 0.06 ? `blur(${blurPx.toFixed(2)}px)` : 'none';
        cardEl.style.pointerEvents = opacity > 0.08 ? 'auto' : 'none';
        cardEl.style.zIndex = String(Math.round(lerp(50, focus * 1000, morph)));

        // Blend border & elevation cleanly from crisp Hexagon cards to embossed cylinder center
        const elevation = lerp(0.55, focus, morph);
        if (isDark) {
          const borderAlpha = lerp(0.14, 0.32, elevation);
          const shadowY = Math.round(lerp(10, 30, elevation));
          const shadowBlur = Math.round(lerp(20, 58, elevation));
          const shadowAlpha = lerp(0.3, 0.76, elevation);
          cardEl.style.borderColor = `rgba(241, 238, 232, ${borderAlpha.toFixed(3)})`;
          cardEl.style.boxShadow = `0 ${shadowY}px ${shadowBlur}px -16px rgba(1, 10, 9, ${shadowAlpha.toFixed(3)})`;
        } else {
          const borderAlpha = lerp(0.18, 0.4, elevation);
          const shadowY = Math.round(lerp(8, 28, elevation));
          const shadowBlur = Math.round(lerp(18, 54, elevation));
          const shadowAlpha = lerp(0.1, 0.34, elevation);
          cardEl.style.borderColor = `rgba(8, 53, 48, ${borderAlpha.toFixed(3)})`;
          cardEl.style.boxShadow = `0 ${shadowY}px ${shadowBlur}px -14px rgba(4, 29, 26, ${shadowAlpha.toFixed(3)})`;
        }

        // In hexagon state keep mini cards readable; in cylinder mode mask flanking secondary copy
        const detailAlpha = clamp(lerp(1, (focus - 0.35) / 0.65, morph), 0, 1);
        cardEl.style.setProperty('--card-detail-alpha', detailAlpha.toFixed(3));
      }

      const nextActive = clamp(Math.round(pos), 0, cardCount - 1);
      if (nextActive !== s.lastActiveIdx) {
        s.lastActiveIdx = nextActive;
        onActiveRef.current?.(nextActive);
      }

      const unfoldedNow = morph >= 0.5;
      if (unfoldedNow !== s.lastUnfolded) {
        s.lastUnfolded = unfoldedNow;
        onUnfoldedRef.current?.(unfoldedNow);
      }

      if (Math.abs(morph - s.lastMorph) > 0.001) {
        s.lastMorph = morph;
        onMorphRef.current?.(morph);
      }
    }, []);

    const scheduleTick = useCallback(() => {
      const s = stateRef.current;
      if (s.rafId !== 0) return;

      const tick = (now: number) => {
        s.rafId = 0;
        const dt = s.lastTime > 0 ? Math.min(0.05, Math.max(0.001, (now - s.lastTime) / 1000)) : 0.016;
        s.lastTime = now;

        const alpha = reducedRef.current ? 1 : 1 - Math.exp(-dt * 5.2);
        s.currentTurn += (s.targetTurn - s.currentTurn) * alpha;

        const diff = Math.abs(s.targetTurn - s.currentTurn);
        if (diff < 0.0004) {
          s.currentTurn = s.targetTurn;
        }

        applyCylinderFrame();

        if (diff >= 0.0004) {
          s.rafId = window.requestAnimationFrame(tick);
        } else {
          s.lastTime = 0;
        }
      };

      s.lastTime = performance.now();
      s.rafId = window.requestAnimationFrame(tick);
    }, [applyCylinderFrame]);

    const setTargetTurn = useCallback(
      (nextTurn: number, snapNow = false) => {
        const s = stateRef.current;
        const clamped = clamp(nextTurn, 0, count);
        s.targetTurn = clamped;
        if (snapNow || reducedRef.current) {
          if (s.rafId !== 0) {
            window.cancelAnimationFrame(s.rafId);
            s.rafId = 0;
            s.lastTime = 0;
          }
          s.currentTurn = clamped;
          applyCylinderFrame();
          return;
        }
        scheduleTick();
      },
      [applyCylinderFrame, count, scheduleTick]
    );

    useImperativeHandle(
      ref,
      () => ({
        setTargetTurn,
      }),
      [setTargetTurn]
    );

    useEffect(() => {
      applyCylinderFrame();
    }, [theme, applyCylinderFrame]);

    // Measure stage dimensions while preserving locked full center card size when unfolded
    useEffect(() => {
      const stage = stageRef.current;
      if (!stage) return;

      const measure = () => {
        const s = stateRef.current;
        const stageW = Math.max(260, stage.clientWidth);
        const stageH = Math.max(260, stage.clientHeight);
        const isWide = typeof window !== 'undefined' ? window.innerWidth >= 768 : stageW >= 600;

        const cardH = isWide ? Math.min(stageH * 0.9, 600) : Math.min(stageH * 0.78, 340);
        const cardW = isWide
          ? Math.min(stageW * 0.62, cardH * 0.88, 490)
          : Math.min(stageW * 0.74, 320);

        const angleStep = isWide ? DESKTOP_ANGLE_STEP : MOBILE_ANGLE_STEP;
        const cylinderR = isWide ? cardW * 0.74 : cardW * 0.72;
        const embossLift = isWide ? cardW * 0.24 : cardW * 0.22;
        const perspectivePx = Math.round(cardW * 2.3);

        const ringR = Math.min(stageW, stageH) * (isWide ? 0.33 : 0.31);
        const maxScaleByPerimeter = (((2 * Math.PI * ringR) / Math.max(count, 1)) * 0.8) / Math.max(cardW, 1);
        const maxScaleByStage = ((Math.min(stageW, stageH) * 0.45 - ringR) * 2) / Math.max(cardH, 1);
        const ringScale = clamp(Math.min(maxScaleByPerimeter, maxScaleByStage), 0.18, 0.38);

        s.metrics = {
          stageW,
          stageH,
          cardW,
          cardH,
          angleStep,
          cylinderR,
          embossLift,
          perspectivePx,
          ringScale,
          ringR,
        };

        stage.style.perspective = `${perspectivePx}px`;
        const isCompact = isWide ? cardH < 440 : cardH < 330;
        setCardDims({ w: Math.round(cardW), h: Math.round(cardH), compact: isCompact });
        applyCylinderFrame();
      };

      measure();
      const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
      ro?.observe(stage);

      return () => {
        ro?.disconnect();
      };
    }, [applyCylinderFrame]);

    // Horizontal drag / touch swipe controls
    useEffect(() => {
      const s = stateRef.current;

      const onPointerMove = (e: PointerEvent) => {
        if (!s.dragging) return;
        const totalDx = e.clientX - s.pointerStartX;
        const totalDy = e.clientY - s.pointerStartY;

        if (s.dragAxisLock === 'none' && (Math.abs(totalDx) > 5 || Math.abs(totalDy) > 5)) {
          s.dragAxisLock = Math.abs(totalDx) >= Math.abs(totalDy) ? 'x' : 'y';
        }
        if (s.dragAxisLock !== 'x') return;

        const dx = e.clientX - s.dragLastX;
        s.dragLastX = e.clientX;
        s.dragTotalX = Math.max(s.dragTotalX, Math.abs(totalDx));

        if (pinnedRef.current) {
          onDragRef.current?.(dx, s.metrics.stageW);
        } else {
          const spanPx = Math.max(200, s.metrics.cardW * 0.65);
          const next = clamp(s.dragStartTurn - totalDx / spanPx, 0, count);
          setTargetTurn(next, false);
        }
      };

      const onPointerUp = () => {
        if (!s.dragging) return;
        const wasHorizontal = s.dragAxisLock === 'x' && s.dragTotalX > 6;
        s.dragging = false;
        s.dragAxisLock = 'none';
        setIsDragging(false);

        if (wasHorizontal) {
          s.ignoreClickUntil = performance.now() + 90;
          if (!pinnedRef.current) {
            const snapped = clamp(Math.round(s.targetTurn), 0, count);
            setTargetTurn(snapped, false);
            onSwipeEndRef.current?.(snapped);
          }
        }
      };

      window.addEventListener('pointermove', onPointerMove);
      window.addEventListener('pointerup', onPointerUp);
      window.addEventListener('pointercancel', onPointerUp);

      return () => {
        if (s.rafId !== 0) {
          window.cancelAnimationFrame(s.rafId);
          s.rafId = 0;
        }
        s.lastTime = 0;
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('pointerup', onPointerUp);
        window.removeEventListener('pointercancel', onPointerUp);
      };
    }, [count, setTargetTurn]);

    const handleStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
      if (e.button !== undefined && e.button !== 0) return;
      const s = stateRef.current;
      s.dragging = true;
      s.dragAxisLock = e.pointerType === 'mouse' ? 'x' : 'none';
      s.pointerStartX = e.clientX;
      s.pointerStartY = e.clientY;
      s.dragLastX = e.clientX;
      s.dragTotalX = 0;
      s.dragStartTurn = s.targetTurn;
      if (e.pointerType === 'mouse') {
        setIsDragging(true);
      }
    };

    const handleStageClick = (e: React.MouseEvent<HTMLDivElement>) => {
      const s = stateRef.current;
      if (performance.now() < s.ignoreClickUntil) return;
      const targetEl = e.target as HTMLElement | null;
      if (targetEl?.closest('[data-cylinder-card]')) return;

      if (s.targetTurn < 0.5) {
        onRequestTurnRef.current?.(1);
      }
    };

    const handleCardClick = (e: React.MouseEvent<HTMLButtonElement>, index: number) => {
      e.stopPropagation();
      const s = stateRef.current;
      if (performance.now() < s.ignoreClickUntil) return;

      if (s.targetTurn < 0.5) {
        onRequestTurnRef.current?.(index + 1);
        return;
      }

      const activeSlot = clamp(Math.round(Math.max(0, s.currentTurn - 1)), 0, Math.max(0, count - 1));
      if (index !== activeSlot) {
        onRequestTurnRef.current?.(index + 1);
        return;
      }

      onSelectRef.current?.(projects[index]);
    };

    const isDark = theme === 'dark';

    return (
      <div
        ref={stageRef}
        tabIndex={0}
        role="region"
        aria-roledescription="carousel"
        aria-label={ariaLabel}
        onPointerDown={handleStagePointerDown}
        onClick={handleStageClick}
        className={`relative w-full h-full min-h-0 overflow-hidden select-none outline-none focus-visible:outline-2 focus-visible:outline-coral ${
          isDragging ? 'cursor-grabbing' : 'cursor-pointer'
        }`}
        style={{
          perspectiveOrigin: '50% 50%',
          touchAction: 'pan-y',
        }}
      >
        {/* Center Label Inside Hexagon (visible at m < 0.5) */}
        <div
          ref={centerPromptRef}
          className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 flex flex-col items-center text-center max-w-[170px] px-2"
        >
          <span className="font-mono text-mono-bar uppercase tracking-[0.14em] proj-text-muted">
            {String(projects.length).padStart(2, '0')} PROJECTS
          </span>
          <p className="mt-1 font-editorial text-sm sm:text-base proj-text-secondary">
            Scroll or click to explore
          </p>
        </div>

        {/* Centered Horizontal 3D Cylinder Anchor */}
        <div
          ref={cylinderRef}
          className="absolute left-1/2 top-1/2"
          style={{ transformStyle: 'preserve-3d', willChange: 'transform' }}
        >
          {projects.map((proj, idx) => {
            const uploadedUrl =
              ASSETS[proj.assetId].status === 'Uploaded'
                ? getActiveAssetUrl(ASSETS[proj.assetId])
                : null;
            const showImage = Boolean(uploadedUrl) && !failedImgs[proj.assetId];
            const primaryActionLabel =
              proj.actions[0]?.label.replace(/\s*\u2197/, '') ?? 'Featured Build';

            return (
              <button
                key={proj.num}
                ref={(el) => {
                  cardElsRef.current[idx] = el;
                }}
                type="button"
                data-cylinder-card={idx}
                onClick={(e) => handleCardClick(e, idx)}
                aria-label={`${proj.num} ${proj.title}`}
                className="group absolute text-left rounded-2xl overflow-hidden border focus-visible:outline-2 focus-visible:outline-coral"
                style={{
                  width: `${cardDims.w}px`,
                  height: `${cardDims.h}px`,
                  left: `${-Math.round(cardDims.w / 2)}px`,
                  top: `${-Math.round(cardDims.h / 2)}px`,
                  transformStyle: 'preserve-3d',
                  backfaceVisibility: 'hidden',
                  willChange: 'transform, opacity, filter',
                }}
              >
                <span
                  className={`relative w-full h-full flex flex-col justify-between text-[#F1EEE8] ${
                    cardDims.compact ? 'p-2.5 sm:p-3.5' : 'p-3.5 sm:p-5 lg:p-6'
                  }`}
                  style={{
                    background: isDark
                      ? 'linear-gradient(155deg, #0B3530 0%, #092E29 52%, #072622 100%)'
                      : 'linear-gradient(155deg, #041D1A 0%, #062A26 52%, #083530 100%)',
                  }}
                >
                  {/* Top Highlight Rule */}
                  <span
                    className={`block absolute top-0 inset-x-0 ${
                      proj.coral ? 'h-[3px] bg-coral' : 'h-[1px] bg-[#F1EEE8]/20'
                    }`}
                  />

                  {/* TOP BAND: Index · Category + Highlight Badge */}
                  <span
                    className={`relative z-10 flex items-center justify-between gap-2 border-b border-[#F1EEE8]/15 shrink-0 ${
                      cardDims.compact ? 'pb-1.5' : 'pb-2 sm:pb-3'
                    }`}
                  >
                    <span className="flex items-center gap-1.5 sm:gap-2 min-w-0">
                      <span className="w-2 h-2 rounded-full bg-coral shrink-0" />
                      <span className="font-mono text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.08em] sm:tracking-[0.1em] text-[#B8CFC8]">
                        {proj.num} &middot; {proj.cat}
                      </span>
                    </span>
                    <span
                      className="px-2 sm:px-2.5 py-0.5 rounded-full border border-[#F1EEE8]/25 bg-[#F1EEE8]/10 font-mono text-[9.5px] sm:text-[10px] font-semibold uppercase text-[#F1EEE8] shrink-0"
                      style={{ opacity: 'var(--card-detail-alpha, 1)' }}
                    >
                      {proj.badge}
                    </span>
                  </span>

                  {/* MIDDLE VISUAL SHOWCASE AREA */}
                  {showImage && uploadedUrl ? (
                    <span className={`relative z-10 block my-auto ${cardDims.compact ? 'py-1' : 'py-1.5 sm:py-3'}`}>
                      <span
                        style={{ aspectRatio: '1855 / 1018' }}
                        className="w-full rounded-xl overflow-hidden border border-[#F1EEE8]/25 bg-[#041D1A] flex items-center justify-center"
                      >
                        <img
                          src={uploadedUrl}
                          alt={proj.title}
                          loading="lazy"
                          decoding="async"
                          draggable={false}
                          onError={() =>
                            setFailedImgs((prev) => ({
                              ...prev,
                              [proj.assetId]: true,
                            }))
                          }
                          className="w-full h-full object-contain block"
                        />
                      </span>
                    </span>
                  ) : (
                    <span
                      className={`relative z-10 flex-1 rounded-xl border border-[#F1EEE8]/14 flex flex-col justify-center overflow-hidden ${
                        cardDims.compact ? 'my-1.5 p-2.5 sm:p-3.5' : 'my-2 sm:my-3 p-3.5 sm:p-5 lg:p-6'
                      }`}
                      style={{
                        background:
                          'radial-gradient(ellipse 75% 65% at 24% 22%, rgba(18, 97, 89, 0.45) 0%, rgba(4, 29, 26, 0.15) 70%)',
                      }}
                    >
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 220 220"
                        className="pointer-events-none absolute bottom-0 right-0 w-32 h-32 sm:w-44 sm:h-44"
                      >
                        {[56, 98, 140, 182].map((r) => (
                          <circle
                            key={r}
                            cx="220"
                            cy="220"
                            r={r}
                            fill="none"
                            stroke="#F1EEE8"
                            strokeOpacity="0.07"
                            strokeWidth="1.25"
                          />
                        ))}
                      </svg>

                      <span
                        className="relative z-10 block font-mono text-[9.5px] sm:text-[10px] uppercase tracking-[0.14em] text-[#9FBAB3] mb-1.5 sm:mb-2"
                        style={{ opacity: 'var(--card-detail-alpha, 1)' }}
                      >
                        FEATURED CASE &middot; {proj.num}
                      </span>
                      <span className="relative z-10 block font-display font-extrabold text-[17px] sm:text-[22px] lg:text-[26px] leading-[1.14] text-[#F1EEE8]">
                        {proj.title}
                      </span>
                      {!cardDims.compact && (
                        <span
                          className="relative z-10 block mt-1.5 sm:mt-2.5 font-editorial text-[12.5px] sm:text-[14px] lg:text-[16px] leading-snug text-[#D8E6E1]"
                          style={{ opacity: 'var(--card-detail-alpha, 1)' }}
                        >
                          {proj.sub}
                        </span>
                      )}
                    </span>
                  )}

                  {/* LOWER BAND: Title/Subtitle (when uploaded) or Key Metadata + Subtle Footer Hairline */}
                  {(showImage || !cardDims.compact) && (
                    <span
                      className="relative z-10 shrink-0 flex flex-col gap-1.5 sm:gap-2"
                      style={{ opacity: 'var(--card-detail-alpha, 1)' }}
                    >
                      {showImage && (
                        <span className="block">
                          <span
                            className={`block font-display font-extrabold leading-snug text-[#F1EEE8] ${
                              cardDims.compact
                                ? 'text-[14px] sm:text-[16px]'
                                : 'text-[16px] sm:text-[19px] lg:text-[22px]'
                            }`}
                          >
                            {proj.title}
                          </span>
                          {!cardDims.compact && (
                            <span className="block mt-0.5 sm:mt-1 font-editorial text-[12px] sm:text-[13px] lg:text-[14px] leading-snug text-[#D8E6E1]">
                              {proj.sub}
                            </span>
                          )}
                        </span>
                      )}

                      {!cardDims.compact && (
                        <span className="pt-2 sm:pt-2.5 border-t border-[#F1EEE8]/15 flex items-center justify-between gap-2">
                          <span className="font-mono text-[9.5px] sm:text-[10px] uppercase tracking-[0.1em] sm:tracking-[0.12em] text-[#B8CFC8]">
                            {proj.stack.slice(0, 3).join(' · ')}
                          </span>
                          <span className="font-mono text-[9.5px] sm:text-[10px] font-semibold uppercase text-[#F1EEE8] shrink-0">
                            {primaryActionLabel} &#8599;
                          </span>
                        </span>
                      )}
                    </span>
                  )}
                </span>
              </button>
            );
          })}
        </div>

        {/* Narrow Left & Right Solid Canvas Edge Fade Curtains (active when unfolded into cylinder) */}
        <div
          ref={leftCurtainRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 z-20 w-[32px] sm:w-[56px]"
          style={{
            opacity: 0,
            background: 'linear-gradient(to right, var(--bg-canvas) 0%, transparent 100%)',
          }}
        />
        <div
          ref={rightCurtainRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 z-20 w-[32px] sm:w-[56px]"
          style={{
            opacity: 0,
            background: 'linear-gradient(to left, var(--bg-canvas) 0%, transparent 100%)',
          }}
        />
      </div>
    );
  }
);
