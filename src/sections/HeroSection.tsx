import React, { useCallback, useEffect, useRef, useState } from 'react';
import darkCutoutSrc from '../assets/portrait/sathya-dark-cutout.webp';
import lightCutoutSrc from '../assets/portrait/sathya-light-cutout.webp';
import { useTheme } from '../context/ThemeContext';
import { NAV_ITEMS } from '../data/portfolioData';
import { useDrawerA11y } from '../hooks/useDialogA11y';
import { useStageMode } from '../hooks/useStageMode';
import { jumpTo } from '../utils/navigation';
import { RESUME_PDF_URL } from '../utils/resumeAction';

const HERO_NAV_ITEMS = NAV_ITEMS.filter((item) => item.id !== 'contact');

export const HeroSection: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const { prefersReducedMotion } = useStageMode();
  const heroRef = useRef<HTMLElement>(null);
  const mobileMenuBtnRef = useRef<HTMLButtonElement>(null);
  const mobileDrawerRef = useRef<HTMLElement>(null);
  const hasLeftHeroRef = useRef(false);

  const [heroPlay, setHeroPlay] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const closeMobileMenu = useCallback(() => {
    setMobileMenuOpen(false);
  }, []);

  useDrawerA11y(mobileMenuOpen, mobileDrawerRef, mobileMenuBtnRef, closeMobileMenu);

  const portraitSrc = theme === 'light' ? lightCutoutSrc : darkCutoutSrc;

  useEffect(() => {
    if (typeof document === 'undefined' || !portraitSrc) return;
    let preloadLink = document.getElementById('hero-portrait-preload') as HTMLLinkElement | null;
    if (!preloadLink) {
      preloadLink = document.createElement('link');
      preloadLink.id = 'hero-portrait-preload';
      preloadLink.rel = 'preload';
      preloadLink.as = 'image';
      preloadLink.href = portraitSrc;
      document.head.appendChild(preloadLink);
      return;
    }
    preloadLink.href = portraitSrc;
  }, [portraitSrc]);

  useEffect(() => {
    const heroEl = heroRef.current;
    if (!heroEl || prefersReducedMotion || typeof IntersectionObserver === 'undefined') {
      setHeroPlay(true);
      hasLeftHeroRef.current = false;
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const latest = entries[entries.length - 1];
        if (!latest) return;

        if (!latest.isIntersecting) {
          hasLeftHeroRef.current = true;
          setHeroPlay(false);
        } else if (latest.isIntersecting && latest.intersectionRatio >= 0.05 && hasLeftHeroRef.current) {
          hasLeftHeroRef.current = false;
          setHeroPlay(true);
        }
      },
      { threshold: [0, 0.05] }
    );

    observer.observe(heroEl);
    return () => {
      observer.disconnect();
    };
  }, [prefersReducedMotion]);

  return (
    <section
      id="home"
      ref={heroRef}
      data-hero-play={prefersReducedMotion || heroPlay ? 'true' : 'false'}
      className="hero-outer-frame min-h-[100dvh] lg:h-[100dvh] w-full flex flex-col"
    >
      {/* LAYER 1 (Back): Rounded 24px Deep Emerald / Silk Cream Poster Canvas */}
      <div className="emerald-poster-canvas relative w-full flex-1 rounded-3xl overflow-hidden flex flex-col justify-between">
        {/* Ambient Emerald Radial Spotlight Bloom Layer */}
        <div
          aria-hidden="true"
          className="emerald-spotlight-bloom pointer-events-none select-none absolute inset-0 z-0"
        />

        {/* LAYER 4 (Front): Top Navigation Bar (height 56px) */}
        <header className="anim-nav relative z-40 h-14 px-4 sm:px-6 lg:px-9 flex items-center justify-between shrink-0 max-w-[1520px] mx-auto w-full">
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              setMobileMenuOpen(false);
              jumpTo('home');
            }}
            className="font-display text-poster-brand hero-text-primary uppercase whitespace-nowrap"
          >
            SATHYA R V
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-3.5 xl:gap-5 font-sans text-poster-nav hero-text-primary whitespace-nowrap"
          >
            {HERO_NAV_ITEMS.map((item) => (
              <a
                key={item.id}
                href={item.href}
                onClick={(e) => {
                  e.preventDefault();
                  jumpTo(item.id);
                }}
                className={
                  item.id === 'home'
                    ? 'nav-active-pill min-h-[28px] px-3.5 lg:px-4 py-1 rounded-full hero-text-primary font-medium inline-flex items-center whitespace-nowrap'
                    : 'link-wipe min-h-[28px] px-1 inline-flex items-center hover:opacity-85 transition-opacity whitespace-nowrap'
                }
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2.5 sm:gap-4">
            <button
              id="theme-toggle-btn"
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle color theme"
              aria-pressed={theme === 'light'}
              className="w-9 h-9 rounded-full inline-flex items-center justify-center hero-text-primary hover:opacity-80 transition-opacity"
            >
              <svg
                id="icon-sun"
                className={theme === 'light' ? 'w-4 h-4 hidden' : 'w-4 h-4'}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
              </svg>
              <svg
                id="icon-moon"
                className={theme === 'light' ? 'w-4 h-4' : 'w-4 h-4 hidden'}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
              </svg>
            </button>

            <a
              href="#contact"
              onClick={(e) => {
                e.preventDefault();
                setMobileMenuOpen(false);
                jumpTo('contact');
              }}
              className="btn-hover-lift hero-cta-primary h-9 px-4 sm:px-6 rounded-full font-sans text-xs font-bold tracking-wider uppercase inline-flex items-center justify-center hover:opacity-95"
            >
              CONTACT
            </a>

            <button
              id="mobile-menu-btn"
              ref={mobileMenuBtnRef}
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-nav-drawer"
              className="lg:hidden w-9 h-9 rounded-full inline-flex items-center justify-center hero-text-primary hover:opacity-80 transition-opacity"
            >
              <svg
                className="w-5 h-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <line x1="4" y1="7" x2="20" y2="7" />
                <line x1="4" y1="12" x2="20" y2="12" />
                <line x1="4" y1="17" x2="20" y2="17" />
              </svg>
            </button>
          </div>
        </header>

        {/* Mobile & Tablet Collapsible Navigation Drawer */}
        <nav
          id="mobile-nav-drawer"
          ref={mobileDrawerRef}
          aria-label="Mobile navigation"
          aria-hidden={!mobileMenuOpen}
          className={`${
            mobileMenuOpen ? 'flex' : 'hidden'
          } lg:hidden relative z-40 px-5 py-3 nav-hairline hero-drawer flex-wrap items-center gap-2 font-sans text-poster-nav hero-text-primary`}
        >
          {NAV_ITEMS.map((item) => (
            <a
              key={item.id}
              href={item.href}
              onClick={(e) => {
                e.preventDefault();
                setMobileMenuOpen(false);
                jumpTo(item.id);
              }}
              className={
                item.id === 'home'
                  ? 'nav-active-pill min-h-[32px] px-3.5 py-1.5 rounded-full hero-text-primary font-medium inline-flex items-center'
                  : 'min-h-[32px] px-3 py-1.5 rounded-full hover:opacity-80 transition-opacity inline-flex items-center'
              }
            >
              {item.label}
            </a>
          ))}
          <button
            type="button"
            onClick={closeMobileMenu}
            aria-label="Close mobile navigation menu"
            className="ml-auto min-h-[32px] min-w-[32px] px-3 py-1 rounded-full border border-[var(--border-hairline)] font-mono text-[11px] leading-none uppercase hero-text-secondary hover:opacity-85 inline-flex items-center justify-center"
          >
            CLOSE
          </button>
        </nav>

        {/* HERO VISUAL STAGE: Top-anchored under nav on <1024px, dissolved into poster canvas on lg+ */}
        <div className="hero-visual-bay relative w-full flex-1 min-h-0 flex flex-col items-center justify-start pt-4 sm:pt-5 lg:contents">
          <div className="hero-poster-centerpiece relative w-full flex-1 min-h-0 flex flex-col items-center justify-end pt-7 sm:pt-10 lg:contents">
            {/* LAYER 2 (Behind Portrait): GIANT DISPLAY WORDMARK "Sathya" */}
            <div
              aria-hidden="true"
              className="pointer-events-none select-none absolute inset-x-0 top-0 lg:top-14 z-10 flex justify-center px-4 md:px-6 overflow-hidden pb-6"
            >
              <span className="anim-name-drop giant-wordmark block text-center w-full">
                Sathya
              </span>
            </div>

            {/* LAYER 3 (Middle — OVERLAPPING IN FRONT OF GIANT TEXT): Seamless Cutout Portrait */}
            <div className="pointer-events-none select-none relative z-20 flex-1 min-h-0 w-full lg:absolute lg:inset-x-0 lg:bottom-0 lg:h-[85%] flex justify-center items-end">
              {portraitSrc && (
                <img
                  id="hero-portrait-img"
                  src={portraitSrc}
                  width={600}
                  height={896}
                  fetchPriority="high"
                  decoding="sync"
                  alt="Sathya R V Portrait"
                  className="anim-portrait-rise hero-portrait-img h-full w-auto max-w-[92vw] lg:max-w-none object-contain object-bottom block"
                />
              )}
            </div>
          </div>
        </div>

        {/* LAYER 4 (Front): BOTTOM ROW (Left Editorial Block + Right Bio & Metrics) */}
        <div className="hero-bottom-row relative z-30 shrink-0 max-w-[1520px] mx-auto w-full px-4 sm:px-7 lg:px-10 pb-2 sm:pb-6 lg:pb-24 pt-2 sm:pt-4 lg:pt-0 flex flex-col lg:flex-row lg:items-start justify-between gap-2.5 sm:gap-5 pointer-events-auto">
          {/* 1. LOWER-LEFT EDITORIAL BLOCK */}
          <div className="anim-slide-left w-full lg:max-w-[390px] flex flex-col items-start">
            <div className="inline-flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-coral inline-block shrink-0" />
              <span className="font-mono text-editorial-eyebrow hero-text-secondary uppercase">
                B.E. CSE • KPRIET • COIMBATORE
              </span>
            </div>

            <h1 className="mt-1.5 sm:mt-2.5 font-editorial text-[clamp(1.3rem,2.4vw,1.875rem)] leading-[1.15] hero-text-primary">
              <span className="sr-only">Sathya R V — </span>
              Full-Stack &amp; AI/ML Developer
            </h1>

            <p className="mt-1.5 sm:mt-2.5 font-sans text-[13.5px] sm:text-editorial-body leading-snug sm:leading-normal hero-text-secondary">
              <span className="md:hidden">
                Web platforms, AI tools &amp; TechByte &apos;26 systems.
              </span>
              <span className="hidden md:inline">
                Built TechByte Summit &apos;26&apos;s website, registration, and certificate portal,
                plus AI/ML apps like CitySafe and ASCEND.
              </span>
            </p>

            <div className="mt-3 sm:mt-4 flex flex-wrap items-center gap-2.5 sm:gap-3">
              <a
                href="#projects"
                onClick={(e) => {
                  e.preventDefault();
                  jumpTo('projects');
                }}
                className="btn-hover-lift cta-arrow-nudge hero-cta-primary h-9 sm:h-10 px-4 sm:px-5 rounded-full font-sans text-xs font-bold inline-flex items-center gap-2 hover:opacity-95 whitespace-nowrap"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-coral inline-block" />
                <span>Explore Work</span>
                <span className="arrow-glyph" aria-hidden="true">
                  &rarr;
                </span>
              </a>

              <a
                href={RESUME_PDF_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-hover-lift cta-arrow-nudge hero-cta-outline h-9 sm:h-10 px-4 sm:px-5 rounded-full font-mono text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <span>RESUME PDF</span>
                <span className="arrow-glyph" aria-hidden="true">
                  &#8599;
                </span>
              </a>
            </div>
          </div>

          {/* 2. LOWER-RIGHT BIO & METRICS */}
          <div className="anim-slide-right w-full lg:max-w-[310px] grid grid-cols-1 md:grid-cols-2 lg:flex lg:flex-col gap-3 sm:gap-4 lg:gap-5 items-end lg:items-stretch">
            <p className="hidden md:block mt-0 font-serif text-poster-bio hero-text-secondary">
              Pre-final-year CSE builder at KPRIET. Three web/AI internships, Best UI Website, 9.06 CGPA.
            </p>

            <div className="flex items-start gap-7 sm:gap-8 lg:gap-10">
              <div className="flex flex-col gap-1">
                <div className="inline-flex items-center gap-1.5">
                  <span className="font-display text-[clamp(1.6rem,3vw,2.625rem)] leading-none font-bold hero-text-primary tabular-nums">
                    700+
                  </span>
                  <span className="w-1.5 h-1.5 rounded-full bg-coral inline-block -mt-4" />
                </div>
                <span className="font-sans text-poster-stat-label hero-text-secondary">
                  Event Participants
                </span>
              </div>

              <div className="flex flex-col gap-1">
                <span className="font-display text-[clamp(1.6rem,3vw,2.625rem)] leading-none font-bold hero-text-primary tabular-nums">
                  9.06
                </span>
                <span className="font-sans text-poster-stat-label hero-text-secondary">
                  CGPA &bull; Top-Tier Standing
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
