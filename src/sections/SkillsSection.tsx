import React, { useEffect, useRef, useState } from 'react';
import { SKILL_DOMAINS, type SkillIconId } from '../data/portfolioData';
import {
  dtLerpFactor,
  registerScrollAnimation,
  suppressSettleSnap,
} from '../hooks/useScrollController';
import { useStageMode } from '../hooks/useStageMode';

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function renderSkillIcon(icon: SkillIconId): React.ReactNode {
  switch (icon) {
    case 'python':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M11.9 2C7.8 2 8.1 3.8 8.1 3.8v1.9h3.9v.6H6.5S4 6 4 9.7s2.2 3.6 2.2 3.6h1.3v-1.7s-.1-2.2 2.2-2.2h3.8s2.1 0 2.1-2V4.1S16 2 11.9 2zm-1.8 1.2a.7.7 0 1 1 0 1.4.7.7 0 0 1 0-1.4z" />
          <path d="M12.1 22c4.1 0 3.8-1.8 3.8-1.8v-1.9H12v-.6h5.5S20 18 20 14.3s-2.2-3.6-2.2-3.6h-1.3v1.7s.1 2.2-2.2 2.2h-3.8s-2.1 0-2.1 2v3.3S8 22 12.1 22zm1.8-1.2a.7.7 0 1 1 0-1.4.7.7 0 0 1 0 1.4z" />
        </svg>
      );
    case 'typescript':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="3" y="3" width="18" height="18" rx="2.5" />
          <path d="M7 11.5h4.5M9.25 11.5v6.5" />
          <path d="M17.5 12.2c-.5-.5-1.2-.7-1.9-.7-1.1 0-1.8.6-1.8 1.5 0 2 3.8 1.1 3.8 3.3 0 1-.8 1.7-2 1.7-.9 0-1.7-.3-2.2-.9" />
        </svg>
      );
    case 'javascript':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="3" y="3" width="18" height="18" rx="2.5" />
          <path d="M11 11.5v4.8c0 1.1-.6 1.7-1.6 1.7-.7 0-1.2-.3-1.6-.8" />
          <path d="M17.5 12.2c-.5-.5-1.2-.7-1.9-.7-1.1 0-1.8.6-1.8 1.5 0 2 3.8 1.1 3.8 3.3 0 1-.8 1.7-2 1.7-.9 0-1.7-.3-2.2-.9" />
        </svg>
      );
    case 'java':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M9.5 3.5c1.5 1.3-1.2 2.4 0 3.7M13.5 3c1.5 1.3-1.2 2.4 0 3.7" />
          <path d="M6 10.5h9.5v4.2a4.75 4.75 0 0 1-9.5 0v-4.2z" />
          <path d="M15.5 11.5h1.8a2.2 2.2 0 0 1 0 4.4h-1.8" />
          <path d="M5 20.5h12.5" />
        </svg>
      );
    case 'c':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <polygon points="12 2.5 20.5 7.25 20.5 16.75 12 21.5 3.5 16.75 3.5 7.25" />
          <path d="M15.2 9.4A4.2 4.2 0 1 0 15.2 14.6" />
        </svg>
      );
    case 'dart':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M5.5 12.2L12.3 5.4h6.3l-11 11-2.1-4.2zM7.2 16.7l6.4 3.8h5.4v-5.3l-6.4-6.4-5.4 7.9z" />
        </svg>
      );
    case 'html5':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M4 3h16l-1.5 15.5L12 21l-6.5-2.5L4 3z" />
          <path d="M8.5 8h7l-.3 3H8.8l.4 3.5 2.8.8 2.8-.8.2-2" />
        </svg>
      );
    case 'css3':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M4 3h16l-1.5 15.5L12 21l-6.5-2.5L4 3z" />
          <path d="M8 8h8l-.5 3.5H10l-.2 2 2.2.7 2.4-.7.3-2" />
        </svg>
      );
    case 'sql':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <ellipse cx="12" cy="6" rx="7.5" ry="3" />
          <path d="M4.5 6v6c0 1.66 3.36 3 7.5 3s7.5-1.34 7.5-3V6" />
          <path d="M4.5 12v6c0 1.66 3.36 3 7.5 3s7.5-1.34 7.5-3v-6" />
        </svg>
      );
    case 'react':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
          <circle cx="12" cy="12" r="1.9" fill="currentColor" stroke="none" />
          <ellipse cx="12" cy="12" rx="9.5" ry="3.8" />
          <ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(60 12 12)" />
          <ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(120 12 12)" />
        </svg>
      );
    case 'nextjs':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="9" />
          <path d="M9 15.5v-7l7.5 9.5" />
          <path d="M15 8.5v4.5" />
        </svg>
      );
    case 'vite':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M12 21L3.5 5.5 12 8l8.5-2.5L12 21z" />
          <path d="M13.5 3.5l-3 6h3.5l-2.5 5.5" />
        </svg>
      );
    case 'tailwind':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 6c-2.67 0-4.33 1.33-5 4 1-1.33 2.17-1.83 3.5-1.5.76.19 1.3.74 1.9 1.35.98 1 2.12 2.15 4.6 2.15 2.67 0 4.33-1.33 5-4-1 1.33-2.17 1.83-3.5 1.5-.76-.19-1.3-.74-1.9-1.35C15.62 7.15 14.48 6 12 6zm-5 6c-2.67 0-4.33 1.33-5 4 1-1.33 2.17-1.83 3.5-1.5.76.19 1.3.74 1.9 1.35.98 1 2.12 2.15 4.6 2.15 2.67 0 4.33-1.33 5-4-1 1.33-2.17 1.83-3.5 1.5-.76-.19-1.3-.74-1.9-1.35C10.62 13.15 9.48 12 7 12z" />
        </svg>
      );
    case 'flutter':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M14.3 2.5L4.8 12l2.9 2.9L20.1 2.5h-5.8zM14.3 11.4l-4.9 4.9 4.9 5.2h5.8l-4.9-5.2 4.9-4.9h-5.8z" />
        </svg>
      );
    case 'streamlit':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 4.5l9 4.8-3.6 9.2H6.6L3 9.3l9-4.8zm0 2.5L6.2 10l2.2 6h7.2l2.2-6L12 7z" />
        </svg>
      );
    case 'fastapi':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 2.5a9.5 9.5 0 1 0 0 19 9.5 9.5 0 0 0 0-19zm.8 4.2l-1.2 4.5h3.2L11 17.5l1.1-4.7H9l3.8-6.1z" />
        </svg>
      );
    case 'flask':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M9 3h6M10 3v5l-5.5 9.5A2 2 0 0 0 6.2 20.5h11.6a2 2 0 0 0 1.7-3L14 8V3" />
          <path d="M7 15h10" />
        </svg>
      );
    case 'nodejs':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <polygon points="12 2.5 20.5 7.25 20.5 16.75 12 21.5 3.5 16.75 3.5 7.25" />
          <path d="M9 15V9l6 6V9" />
        </svg>
      );
    case 'supabase':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M13.6 21.2c-.5.7-1.6.3-1.6-.5v-7.5H5.2c-.9 0-1.4-1-.8-1.7L13.1 2.8c.5-.7 1.6-.3 1.6.5v7.5h6.8c.9 0 1.4 1 .8 1.7l-8.7 8.7z" />
        </svg>
      );
    case 'sqlite':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="4" y="4" width="16" height="16" rx="2.5" />
          <path d="M4 9.5h16M4 14.5h16M9.5 4v16" />
        </svg>
      );
    case 'mongodb':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M12 2.5c3.8 4 5.5 7.4 5.5 10.7 0 3.3-2 5.9-5.5 7.3-3.5-1.4-5.5-4-5.5-7.3 0-3.3 1.7-6.7 5.5-10.7z" />
          <path d="M12 8.5v13" />
        </svg>
      );
    case 'reportlab':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M6 3h8l4 4v14H6V3z" />
          <path d="M14 3v4h4M9 12h6M9 16h4" />
        </svg>
      );
    case 'gsheets':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M6 3h8l4 4v14H6V3z" />
          <path d="M14 3v4h4" />
          <rect x="8.5" y="10.5" width="7" height="6.5" rx="0.5" />
          <path d="M8.5 13.75h7M12 10.5v6.5" />
        </svg>
      );
    case 'sklearn':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="7" cy="15" r="3" />
          <circle cx="16.5" cy="8.5" r="3.5" />
          <path d="M9.5 13l4.2-2.8M6 6h4M15 17h4" />
        </svg>
      );
    case 'sbert':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="6" cy="12" r="2.2" />
          <circle cx="18" cy="7" r="2.2" />
          <circle cx="18" cy="17" r="2.2" />
          <path d="M8.1 11.1L15.9 7.9M8.1 12.9L15.9 16.1" />
        </svg>
      );
    case 'openclip':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="3.5" y="5" width="17" height="14" rx="2.5" />
          <circle cx="9" cy="10" r="1.5" />
          <path d="M4.5 17l4.5-4.5 3.5 3.5 3-3 4 4" />
        </svg>
      );
    case 'blip':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6-10-6-10-6z" />
          <circle cx="12" cy="12" r="2.5" />
        </svg>
      );
    case 'faiss':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="10.5" cy="10.5" r="6" />
          <path d="M15 15l5 5M8 10.5h5M10.5 8v5" />
        </svg>
      );
    case 'nlp':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M4 6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H9l-5 3V6z" />
          <path d="M8 9h8M8 12.5h5" />
        </svg>
      );
    case 'kg':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="5" r="2" />
          <circle cx="5.5" cy="17.5" r="2" />
          <circle cx="18.5" cy="17.5" r="2" />
          <circle cx="12" cy="13" r="2" />
          <path d="M12 7v4M10.3 14.3l-3.4 2.1M13.7 14.3l3.4 2.1" />
        </svg>
      );
    case 'gemini':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 2c0 5.5-4.5 10-10 10 5.5 0 10 4.5 10 10 0-5.5 4.5-10 10-10-5.5 0-10-4.5-10-10z" />
        </svg>
      );
    case 'cloudflare':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M17.6 10.1a5.4 5.4 0 0 0-10.3-1.4A4.2 4.2 0 0 0 6.2 17h11.3a3.5 3.5 0 0 0 .1-6.9z" />
        </svg>
      );
    case 'aws':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M4 15.5c2.5 2.5 5.5 3.5 8.5 3.5s6-1 8-3" />
          <path d="M18.5 15l2.5.5-.5 2.5" />
          <path d="M6.5 12l2-6 2 6M7 10.5h3M13 6l1.2 6 1.3-4.5 1.3 4.5L18 6" />
        </svg>
      );
    case 'render':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="3" y="4" width="18" height="16" rx="2.5" />
          <path d="M7.5 15.5l3-3.5 3 2.5 3-4.5" />
        </svg>
      );
    case 'git':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="7" cy="6" r="2" />
          <circle cx="7" cy="18" r="2" />
          <circle cx="17" cy="9" r="2" />
          <path d="M7 8v8M9 6h4a4 4 0 0 1 4 3" />
        </svg>
      );
    case 'github':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.15-1.11-1.46-1.11-1.46-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.89 1.52 2.34 1.08 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.64 0 0 .84-.27 2.75 1.02a9.56 9.56 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.37.2 2.39.1 2.64.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.85v2.75c0 .27.18.58.69.48A10 10 0 0 0 12 2z" />
        </svg>
      );
  }
}

export const SkillsSection: React.FC = () => {
  const { isMotionActive, prefersReducedMotion } = useStageMode();

  const scrollTrackRef = useRef<HTMLDivElement>(null);
  const domainNavRef = useRef<HTMLElement>(null);
  const manualLockUntilRef = useRef(0);
  const activeIdxRef = useRef(0);
  const currentPRef = useRef(0);

  const [activeIdx, setActiveIdx] = useState(0);
  const [hasTransitioned, setHasTransitioned] = useState(false);

  const maxDomainIdx = Math.max(1, SKILL_DOMAINS.length - 1);

  useEffect(() => {
    const scrollTrack = scrollTrackRef.current;
    if (!scrollTrack || !isMotionActive) return;

    let scrollable = Math.max(1, scrollTrack.offsetHeight - window.innerHeight);

    function measure() {
      if (!scrollTrack) return;
      scrollable = Math.max(1, scrollTrack.offsetHeight - window.innerHeight);
    }

    function readProgress(): number {
      if (!scrollTrack) return 0;
      const rect = scrollTrack.getBoundingClientRect();
      return clamp01(-rect.top / scrollable);
    }

    function syncDomainFromP(p: number) {
      const pEff = clamp01((p - 0.08) / 0.84);
      const nextIdx = Math.min(maxDomainIdx, Math.max(0, Math.round(pEff * maxDomainIdx)));
      if (nextIdx !== activeIdxRef.current) {
        activeIdxRef.current = nextIdx;
        setHasTransitioned(true);
        setActiveIdx(nextIdx);
      }
    }

    measure();
    currentPRef.current = readProgress();
    syncDomainFromP(currentPRef.current);

    const controller = registerScrollAnimation({
      targetEl: scrollTrack,
      onResize: () => {
        measure();
        const nextP = readProgress();
        currentPRef.current = nextP;
        if (performance.now() >= manualLockUntilRef.current) {
          syncDomainFromP(nextP);
        }
      },
      getSettleTargetTop: () => {
        if (!scrollTrack) return null;
        const rect = scrollTrack.getBoundingClientRect();
        const rawP = clamp01(-rect.top / scrollable);
        if (rawP <= 0.06 || rawP >= 0.94) return null;

        const pEff = clamp01((rawP - 0.08) / 0.84);
        const nearestIdx = Math.min(maxDomainIdx, Math.max(0, Math.round(pEff * maxDomainIdx)));
        const idealRawP = 0.08 + (nearestIdx / maxDomainIdx) * 0.84;
        const trackTop = rect.top + window.scrollY;
        const targetTop = trackTop + idealRawP * scrollable;
        const itemSpanPx = (0.84 / maxDomainIdx) * scrollable;
        if (Math.abs(targetTop - window.scrollY) > itemSpanPx * 0.42) return null;
        return targetTop;
      },
      onFrame: (dtSec, _isVisible, snapNow) => {
        const targetP = readProgress();

        if (snapNow) {
          manualLockUntilRef.current = 0;
          currentPRef.current = targetP;
          syncDomainFromP(targetP);
          return false;
        }

        const alpha = dtLerpFactor(dtSec, 0.14);
        const diff = targetP - currentPRef.current;

        if (Math.abs(diff) < 0.0004) {
          if (currentPRef.current !== targetP) {
            currentPRef.current = targetP;
          }
          if (performance.now() >= manualLockUntilRef.current) {
            syncDomainFromP(currentPRef.current);
          }
          return false;
        }

        currentPRef.current += diff * alpha;
        if (performance.now() >= manualLockUntilRef.current) {
          syncDomainFromP(currentPRef.current);
        }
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
  }, [isMotionActive, maxDomainIdx]);

  useEffect(() => {
    const navEl = domainNavRef.current;
    if (!navEl) return;
    const activeBtn = navEl.querySelector<HTMLElement>(`[data-idx="${activeIdx}"]`);
    if (!activeBtn) return;
    if (navEl.scrollWidth > navEl.clientWidth + 4) {
      const targetLeft = activeBtn.offsetLeft - navEl.clientWidth * 0.5 + activeBtn.offsetWidth * 0.5;
      navEl.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
    }
  }, [activeIdx]);

  const handleDomainSelect = (idx: number) => {
    const clamped = Math.min(maxDomainIdx, Math.max(0, idx));
    const scrollTrack = scrollTrackRef.current;

    if (clamped !== activeIdxRef.current) {
      activeIdxRef.current = clamped;
      setHasTransitioned(true);
      setActiveIdx(clamped);
    }

    if (isMotionActive && scrollTrack) {
      suppressSettleSnap(650);
      manualLockUntilRef.current = performance.now() + 650;
      const scrollable = Math.max(1, scrollTrack.offsetHeight - window.innerHeight);
      if (scrollable > 0) {
        const targetP = 0.08 + (clamped / maxDomainIdx) * 0.84;
        currentPRef.current = targetP;
        const trackTop = scrollTrack.getBoundingClientRect().top + window.scrollY;
        window.scrollTo({ top: trackTop + targetP * scrollable, behavior: 'smooth' });
      }
    }
  };

  const handleTabKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, idx: number) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
      e.preventDefault();
      handleDomainSelect((idx + 1) % SKILL_DOMAINS.length);
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
      e.preventDefault();
      handleDomainSelect((idx - 1 + SKILL_DOMAINS.length) % SKILL_DOMAINS.length);
    } else if (e.key === 'Home') {
      e.preventDefault();
      handleDomainSelect(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      handleDomainSelect(SKILL_DOMAINS.length - 1);
    }
  };

  const activeDomain = SKILL_DOMAINS[activeIdx] ?? SKILL_DOMAINS[0];
  const isOddCount = activeDomain.items.length % 2 === 1;
  const shouldAnimateCards = hasTransitioned && !prefersReducedMotion;
  const totalToolsCount = SKILL_DOMAINS.reduce((sum, domain) => sum + domain.items.length, 0);
  const formatTwoDigits = (n: number) => String(n).padStart(2, '0');

  return (
    <section id="skills" aria-labelledby="toolkit-heading">
      <div
        id="skills-scroll-track"
        ref={scrollTrackRef}
        className={`toolkit-track relative ${isMotionActive ? 'h-[210vh]' : ''} w-full overflow-x-clip`}
      >
        <div
          id="skills-stage"
          className={`toolkit-stage relative ${
            isMotionActive ? 'sticky top-0 h-[100dvh]' : ''
          } w-full overflow-hidden`}
        >
          <div className="toolkit-shell">
            {/* LEFT COLUMN (28%): COMPACT EDITORIAL INDEX */}
            <aside className="toolkit-index-rail">
              <div className="flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-2 toolkit-mono-meta">
                  <span
                    className="w-[5px] h-[5px] rounded-full bg-coral inline-block shrink-0"
                    aria-hidden="true"
                  />
                  <span>03 &mdash; TECHNICAL TOOLKIT</span>
                </span>
              </div>

              <div>
                <h2 id="toolkit-heading" className="toolkit-heading">
                  Stack &amp; Engineering Tools
                </h2>
                <p className="toolkit-subtitle font-editorial">
                  Tools, languages, and AI stacks used across production web apps, internships, and
                  hackathons.
                </p>
              </div>

              <nav
                id="domain-nav"
                ref={domainNavRef}
                className="toolkit-domain-list"
                role="tablist"
                aria-label="Technical stack domains"
              >
                {SKILL_DOMAINS.map((domain, idx) => {
                  const isActive = idx === activeIdx;
                  return (
                    <button
                      key={domain.num}
                      type="button"
                      data-idx={idx}
                      data-active={isActive}
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => handleDomainSelect(idx)}
                      onKeyDown={(e) => handleTabKeyDown(e, idx)}
                      className="toolkit-domain-btn"
                    >
                      <span className="inline-flex items-center gap-2.5 min-w-0">
                        <span className="toolkit-domain-btn-num">{domain.num}</span>
                        <span className="font-sans text-sm font-semibold leading-snug">
                          {domain.title}
                        </span>
                      </span>
                      <span className="inline-flex items-center gap-2 shrink-0">
                        <span className="toolkit-domain-btn-dot" aria-hidden="true" />
                        <span className="toolkit-domain-btn-count">
                          {formatTwoDigits(domain.items.length)}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </nav>

              <div className="toolkit-index-summary toolkit-mono-meta">
                <span>{formatTwoDigits(totalToolsCount)} TOOLS</span>
                <span aria-hidden="true">&bull;</span>
                <span>{formatTwoDigits(SKILL_DOMAINS.length)} DOMAINS</span>
              </div>
            </aside>

            {/* RIGHT COLUMN (72%): ACTIVE DOMAIN HEADER + BALANCED 2-COLUMN LOGO GRID */}
            <div className="toolkit-stage-column">
              <header className="toolkit-domain-header">
                <div className="flex flex-wrap items-center gap-x-3.5 gap-y-2 min-w-0">
                  <span className="inline-flex items-center gap-2 toolkit-mono-meta shrink-0">
                    <span
                      className="w-[5px] h-[5px] rounded-full bg-coral inline-block shrink-0"
                      aria-hidden="true"
                    />
                    <span id="stage-domain-num">{activeDomain.num}</span>
                  </span>
                  <h3 id="stage-domain-title" className="toolkit-domain-title">
                    {activeDomain.title}
                  </h3>
                  <p id="stage-domain-focus" className="toolkit-domain-focus font-editorial">
                    {activeDomain.focus}
                  </p>
                </div>
                <span id="stage-domain-count" className="toolkit-mono-meta shrink-0 tabular-nums">
                  {formatTwoDigits(activeDomain.items.length)} TOOLS
                </span>
              </header>

              <div
                key={activeDomain.num}
                id="logo-grid"
                className="toolkit-logo-grid"
                role="tabpanel"
                aria-label={`${activeDomain.title} tools`}
                aria-live="polite"
              >
                {activeDomain.items.map((item, idx) => {
                  const isLastOdd = isOddCount && idx === activeDomain.items.length - 1;
                  return (
                    <article
                      key={item.name}
                      style={shouldAnimateCards ? { animationDelay: `${idx * 25}ms` } : undefined}
                      className={`toolkit-tech-card ${
                        isLastOdd ? 'toolkit-tech-card--wide' : ''
                      } ${shouldAnimateCards ? 'toolkit-tech-card--entering' : ''}`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="toolkit-icon-frame" aria-hidden="true">
                          {renderSkillIcon(item.icon)}
                        </span>
                        <div className="min-w-0">
                          <div className="font-sans text-[14.5px] font-semibold leading-snug">
                            {item.name}
                          </div>
                          <div
                            className="mt-0.5 font-sans text-[11.5px] leading-snug"
                            style={{ color: 'var(--text-secondary)' }}
                          >
                            {item.note}
                          </div>
                        </div>
                      </div>
                      <span className="toolkit-tech-dot" aria-hidden="true" />
                    </article>
                  );
                })}
              </div>
            </div>
          </div>

          {/* FULL-LENGTH MINIMAL BOTTOM OUTCOMES BOX */}
          <div className="toolkit-outcomes-box" aria-live="polite">
            <div className="inline-flex items-center gap-2.5 shrink-0">
              <span
                className="w-1.5 h-1.5 rounded-full bg-coral inline-block shrink-0"
                aria-hidden="true"
              />
              <span className="toolkit-mono-meta">OUTCOME &mdash;</span>
              <span id="outcomes-domain" className="font-sans text-[13px] font-semibold">
                {activeDomain.title}
              </span>
            </div>
            <p
              id="outcomes-text"
              className="toolkit-outcomes-text m-0 font-sans text-[13.5px] leading-snug text-right"
              style={{ color: 'var(--text-secondary)' }}
            >
              {activeDomain.outcome}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
