import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useTheme } from '../context/ThemeContext';
import { NAV_ITEMS } from '../data/portfolioData';
import { useDrawerA11y } from '../hooks/useDialogA11y';
import { getNavScrollState, subscribeNavState } from '../hooks/useScrollController';
import { jumpTo } from '../utils/navigation';
import { RESUME_PDF_URL } from '../utils/resumeAction';

export const FloatingNav: React.FC = () => {
  const { theme, toggleTheme } = useTheme();

  const [navState, setNavState] = useState(getNavScrollState);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  const mobileTriggerRef = useRef<HTMLButtonElement>(null);
  const mobileDrawerRef = useRef<HTMLDivElement>(null);

  const closeMobileDrawer = useCallback(() => {
    setMobileDrawerOpen(false);
  }, []);

  useEffect(() => {
    return subscribeNavState((next) => {
      setNavState(next);
      if (!next.isPastHero) {
        setMobileDrawerOpen(false);
      }
    });
  }, []);

  const visible = navState.isPastHero;
  useDrawerA11y(visible && mobileDrawerOpen, mobileDrawerRef, mobileTriggerRef, closeMobileDrawer);

  const activeItem =
    NAV_ITEMS.find((item) => item.id === navState.activeSectionId) ?? NAV_ITEMS[0];

  return (
    <>
      <nav
        aria-label="Floating section navigation"
        data-visible={visible}
        aria-hidden={!visible}
        inert={!visible ? true : undefined}
        className="floating-pill-nav rounded-full flex items-center gap-1.5 whitespace-nowrap"
      >
        {/* Desktop (>=1024px): compact single-row section links */}
        <div className="hidden lg:flex items-center gap-0.5">
          {NAV_ITEMS.map((item) => {
            const isActive = navState.activeSectionId === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                onClick={(e) => {
                  e.preventDefault();
                  jumpTo(item.id);
                }}
                aria-current={isActive ? 'location' : undefined}
                className={`h-[30px] px-2 xl:px-2.5 rounded-full font-mono text-[10.5px] xl:text-[11px] leading-none inline-flex items-center whitespace-nowrap transition-colors ${
                  isActive
                    ? 'proj-cta-primary font-semibold'
                    : 'proj-text-secondary hover:opacity-80'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </div>

        {/* Tablet & Mobile (<1024px): active section trigger staying strictly 40px single-row */}
        <button
          ref={mobileTriggerRef}
          type="button"
          onClick={() => setMobileDrawerOpen((prev) => !prev)}
          aria-expanded={mobileDrawerOpen}
          aria-controls="floating-mobile-drawer"
          aria-label="Open section navigation menu"
          className="lg:hidden h-[30px] px-3 rounded-full proj-cta-primary font-mono text-[11px] leading-none uppercase inline-flex items-center gap-1.5 whitespace-nowrap"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-coral inline-block shrink-0" />
          <span>{activeItem.label}</span>
          <span aria-hidden="true" className="text-[10px]">
            {mobileDrawerOpen ? '\u25B4' : '\u25BE'}
          </span>
        </button>

        <span className="w-px h-4 bg-[var(--border-hairline)] shrink-0" aria-hidden="true" />

        {/* Synced Theme Toggle */}
        <button
          id="floating-theme-toggle"
          type="button"
          onClick={toggleTheme}
          aria-label="Toggle color theme"
          aria-pressed={theme === 'light'}
          className="w-7 h-7 rounded-full inline-flex items-center justify-center proj-text-primary hover:opacity-80 transition-opacity shrink-0"
        >
          {theme === 'light' ? (
            <svg
              className="w-3.5 h-3.5"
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
          ) : (
            <svg
              className="w-3.5 h-3.5"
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
          )}
        </button>

        {/* Prominent Resume PDF Link */}
        <a
          href={RESUME_PDF_URL}
          target="_blank"
          rel="noopener noreferrer"
          title="Open Resume PDF"
          className="cta-arrow-nudge proj-cta-primary h-[30px] px-3 rounded-full font-mono text-[11px] leading-none uppercase inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 hover:opacity-90"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-coral inline-block shrink-0" />
          <span>RESUME</span>
          <span className="arrow-glyph" aria-hidden="true">
            &#8599;
          </span>
        </a>
      </nav>

      {/* Solid Tablet & Mobile Floating Section Menu */}
      {visible && mobileDrawerOpen && (
        <div
          id="floating-mobile-drawer"
          ref={mobileDrawerRef}
          role="dialog"
          aria-modal="true"
          aria-label="Floating section menu"
          className="floating-pill-dropdown lg:hidden w-[min(92vw,340px)] rounded-2xl p-2 flex flex-wrap items-center justify-center gap-1.5"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = navState.activeSectionId === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                onClick={(e) => {
                  e.preventDefault();
                  setMobileDrawerOpen(false);
                  jumpTo(item.id);
                }}
                aria-current={isActive ? 'location' : undefined}
                className={`min-h-[30px] px-3 py-1.5 rounded-full font-mono text-[11px] leading-none uppercase transition-colors inline-flex items-center ${
                  isActive
                    ? 'proj-cta-primary font-semibold'
                    : 'proj-text-secondary hover:opacity-80'
                }`}
              >
                {item.label}
              </a>
            );
          })}
          <button
            type="button"
            onClick={closeMobileDrawer}
            aria-label="Close navigation menu"
            className="min-h-[30px] min-w-[30px] px-2.5 py-1.5 rounded-full border border-[var(--border-hairline)] font-mono text-[11px] leading-none uppercase proj-text-secondary hover:opacity-80 inline-flex items-center justify-center"
          >
            CLOSE
          </button>
        </div>
      )}
    </>
  );
};
