import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  BellRing,
  Check,
  Droplets,
  Flame,
  RotateCcw,
  Smartphone,
} from 'lucide-react';
import type { SiteCopy } from '../i18n/siteCopy';
import type { ReleaseLinks } from '../config/releases';
import type { SiteRoute } from '../utils/siteRouter';

interface LandingPageProps {
  copy: SiteCopy;
  releases: ReleaseLinks;
  darkMode: boolean;
  onNavigate: (route: SiteRoute) => void;
  onTriggerWaterPulse: (ratio?: number) => void;
}

interface RipplePoint {
  id: number;
  x: number;
  y: number;
}

const HERO_LETTERS = ['D', 'E', 'W', 'D', 'R', 'O', 'P'] as const;

export const LandingPage: React.FC<LandingPageProps> = ({
  copy,
  releases,
  darkMode,
  onNavigate,
  onTriggerWaterPulse,
}) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [ripples, setRipples] = useState<RipplePoint[]>([]);
  const [cursorNorm, setCursorNorm] = useState<{ x: number; y: number }>({ x: 0.5, y: 0.5 });
  const rippleIdRef = useRef(1);
  const heroRef = useRef<HTMLElement | null>(null);
  const cleanupTimersRef = useRef<number[]>([]);

  // Interactive mini-demo states inside the Capabilities cards
  const [demoHabits, setDemoHabits] = useState<[boolean, boolean]>([true, false]);
  const [demoWaterMl, setDemoWaterMl] = useState<number>(1500);
  const demoGoalMl = 2500;
  const demoWaterRatio = Math.min(1, demoWaterMl / demoGoalMl);
  const demoHabitRatio = (demoHabits.filter(Boolean).length) / demoHabits.length;

  useEffect(() => {
    return () => {
      for (const timer of cleanupTimersRef.current) {
        window.clearTimeout(timer);
      }
    };
  }, []);

  const spawnRipple = useCallback(
    (x: number, y: number) => {
      const id = rippleIdRef.current++;
      setRipples((prev) => [...prev.slice(-4), { id, x, y }]);
      onTriggerWaterPulse();
      const timer = window.setTimeout(() => {
        setRipples((prev) => prev.filter((r) => r.id !== id));
      }, 1550);
      cleanupTimersRef.current.push(timer);
    },
    [onTriggerWaterPulse]
  );

  const handleHeroClick = (e: React.MouseEvent<HTMLElement>) => {
    const target = e.target as HTMLElement;
    if (target.closest('a, button')) return;
    const rect = heroRef.current?.getBoundingClientRect();
    if (!rect) return;
    spawnRipple(e.clientX - rect.left, e.clientY - rect.top);
  };

  const handleHeroPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const rect = heroRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return;
    setCursorNorm({
      x: Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)),
      y: Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height)),
    });
  };

  const handleLetterClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = heroRef.current?.getBoundingClientRect();
    if (!rect) return;
    spawnRipple(e.clientX - rect.left, e.clientY - rect.top);
  };

  const handleToggleDemoHabit = (idx: 0 | 1) => {
    setDemoHabits((prev) => {
      const next: [boolean, boolean] = [...prev] as [boolean, boolean];
      next[idx] = !next[idx];
      return next;
    });
    onTriggerWaterPulse();
  };

  const handleAddDemoWater = () => {
    const next = demoWaterMl >= demoGoalMl ? 500 : demoWaterMl + 250;
    setDemoWaterMl(next);
    onTriggerWaterPulse(Math.min(1, next / demoGoalMl));
  };

  const scrollToStatement = () => {
    document.getElementById('dewdrop-statement')?.scrollIntoView({ behavior: 'smooth' });
  };

  const causticOffsetX = (cursorNorm.x - 0.5) * 44;
  const causticOffsetY = (cursorNorm.y - 0.5) * 28;

  return (
    <main className="relative z-10 bg-transparent text-m3-on-surface">
      {/* 1. LIQUID-GLASS MONUMENTAL EDITORIAL HERO */}
      <section
        ref={heroRef}
        aria-label="Dewdrop"
        onClick={handleHeroClick}
        onPointerMove={handleHeroPointerMove}
        className="relative min-h-[calc(100vh-4rem)] max-h-[860px] flex flex-col justify-between overflow-hidden"
      >
        {/* Subtle cursor-reactive water caustic specular sheen (compositor transform only) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <div
            className="absolute left-1/2 top-[44%] w-[680px] h-[360px] -ml-[340px] -mt-[180px] rounded-full blur-3xl transition-transform duration-500 ease-out"
            style={{
              transform: `translate3d(${causticOffsetX}px, ${causticOffsetY}px, 0)`,
              background: darkMode
                ? 'radial-gradient(ellipse at center, rgba(56, 189, 248, 0.20) 0%, rgba(14, 116, 174, 0.08) 45%, transparent 72%)'
                : 'radial-gradient(ellipse at center, rgba(2, 132, 199, 0.14) 0%, rgba(56, 189, 248, 0.07) 48%, transparent 74%)',
            }}
          />

          {/* Interactive click-to-ripple water rings */}
          {ripples.map((r) => (
            <React.Fragment key={r.id}>
              <span
                className="absolute w-72 h-72 rounded-full animate-point-ripple"
                style={{
                  left: r.x,
                  top: r.y,
                  border: darkMode
                    ? '1.5px solid rgba(125, 211, 252, 0.55)'
                    : '1.5px solid rgba(2, 132, 199, 0.42)',
                  boxShadow: darkMode
                    ? '0 0 28px rgba(56, 189, 248, 0.22)'
                    : '0 0 24px rgba(2, 132, 199, 0.14)',
                }}
              />
              <span
                className="absolute w-96 h-96 rounded-full animate-point-ripple-delayed"
                style={{
                  left: r.x,
                  top: r.y,
                  border: darkMode
                    ? '1px solid rgba(186, 230, 253, 0.30)'
                    : '1px solid rgba(14, 165, 233, 0.24)',
                }}
              />
            </React.Fragment>
          ))}
        </div>

        {/* Hero Foreground Container */}
        <div className="relative z-10 flex-1 flex flex-col justify-between max-w-6xl w-full mx-auto px-5 sm:px-8 pt-10 pb-8">
          <div className="flex-1 flex flex-col justify-center gap-6 sm:gap-8">
            {/* Subtle floating crystal droplet emblem above the wordmark */}
            <div className="flex items-center justify-center">
              <div className="animate-droplet-float w-14 h-14 sm:w-16 sm:h-16 rounded-full glass-surface border border-m3-outline-variant p-1.5 shadow-md">
                <img
                  src="/dewdrop-logo.png"
                  alt=""
                  aria-hidden="true"
                  referrerPolicy="no-referrer"
                  className="w-full h-full rounded-full object-cover"
                />
              </div>
            </div>

            {/* Monumental interactive DEWDROP wordmark */}
            <h1
              aria-label="Dewdrop"
              className="font-display font-extrabold tracking-[-0.055em] leading-[0.86] text-[clamp(3.6rem,15.5vw,13.5rem)] text-m3-on-surface select-none flex items-center justify-between"
            >
              {HERO_LETTERS.map((letter, idx) => (
                <button
                  key={`${letter}-${idx}`}
                  type="button"
                  aria-hidden="true"
                  tabIndex={-1}
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  onClick={handleLetterClick}
                  className={`inline-block bg-transparent border-0 p-0 font-inherit text-inherit transition-transform duration-200 cursor-pointer ${
                    hoveredIdx === idx ? '-translate-y-2.5 text-m3-secondary' : ''
                  }`}
                >
                  {letter}
                </button>
              ))}
            </h1>
          </div>

          {/* Hero Bottom Strip: GitHub | Scroll | Positioning */}
          <div className="pt-7 border-t border-m3-outline-variant flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-sm">
            <a
              href={releases.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-medium text-m3-on-surface-variant hover:text-m3-on-surface transition-colors w-fit"
            >
              <span>{copy.heroGithub}</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </a>

            <button
              type="button"
              onClick={scrollToStatement}
              className="hidden sm:inline-flex items-center gap-2 text-xs font-medium text-m3-on-surface-variant hover:text-m3-on-surface transition-colors"
            >
              <span>{copy.heroScroll}</span>
              <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
            </button>

            <p className="text-m3-on-surface-variant sm:text-right max-w-md">
              {copy.heroTagline}
            </p>
          </div>
        </div>
      </section>

      {/* 2. EDITORIAL STATEMENT & SINGLE PRIMARY ACTION */}
      <section
        id="dewdrop-statement"
        className="scroll-mt-20 border-t border-m3-outline-variant glass-surface py-20 sm:py-28"
      >
        <div className="max-w-6xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
          <div className="lg:col-span-8">
            <h2 className="font-display text-[clamp(2.1rem,4.5vw,3.75rem)] font-extrabold tracking-tight leading-[1.06] text-m3-on-surface text-balance">
              {copy.statementTitle}
            </h2>
          </div>

          <div className="lg:col-span-4 flex flex-col items-start lg:items-end gap-3.5">
            <button
              type="button"
              onClick={() => onNavigate('app')}
              className="m3-interactive inline-flex items-center gap-2.5 min-h-[52px] px-7 py-3 rounded-full bg-m3-primary text-m3-on-primary text-base font-semibold hover:brightness-110 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-m3-primary"
            >
              <span>{copy.statementCta}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
            <p className="text-xs text-m3-on-surface-variant lg:text-right">
              {copy.statementMeta}
            </p>
          </div>
        </div>
      </section>

      {/* 3. ASYMMETRIC FROSTED WATER-GLASS CAPABILITIES SHOWCASE (#features) */}
      <section
        id="features"
        aria-labelledby="capabilities-heading"
        className="scroll-mt-20 border-t border-m3-outline-variant py-20 sm:py-28"
      >
        <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-14">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <h2
              id="capabilities-heading"
              className="font-display text-[clamp(1.75rem,3.2vw,2.75rem)] font-extrabold tracking-tight text-m3-on-surface text-balance"
            >
              {copy.capabilitiesTitle}
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('app')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-m3-secondary hover:underline underline-offset-4 w-fit"
            >
              <span>{copy.tryInBrowser}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          {/* Asymmetric 12-column frosted glass grid with live tactile demos */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* 01. Interactive Habits Demo Card */}
            <article className="lg:col-span-7 rounded-3xl glass-surface border border-m3-outline-variant p-7 sm:p-9 flex flex-col justify-between gap-8">
              <div className="space-y-3">
                <p className="text-xs font-medium text-m3-on-surface-variant">
                  {copy.cap01Meta}
                </p>
                <h3 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-m3-on-surface">
                  {copy.cap01Title}
                </h3>
                <p className="text-sm sm:text-base text-m3-on-surface-variant leading-relaxed max-w-xl">
                  {copy.cap01Body}
                </p>
              </div>

              {/* Tactile live demo check-ins */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4 border-t border-m3-outline-variant">
                {(
                  [
                    { idx: 0 as const, label: '10 min Lesen' },
                    { idx: 1 as const, label: 'Abendspaziergang' },
                  ] as const
                ).map((item) => {
                  const done = demoHabits[item.idx];
                  return (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => handleToggleDemoHabit(item.idx)}
                      aria-pressed={done}
                      className={`m3-interactive flex items-center justify-between px-4 py-3 rounded-2xl border text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-m3-primary ${
                        done
                          ? 'bg-m3-secondary-container/75 border-m3-secondary/40 text-m3-on-surface'
                          : 'bg-m3-surface/70 border-m3-outline-variant text-m3-on-surface hover:bg-m3-surface-low'
                      }`}
                    >
                      <span className="flex items-center gap-3 min-w-0">
                        <span
                          className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                            done
                              ? 'bg-m3-primary text-m3-on-primary'
                              : 'border-2 border-m3-outline-variant'
                          }`}
                        >
                          {done && <Check className="w-4 h-4" aria-hidden="true" />}
                        </span>
                        <span
                          className={`text-sm font-semibold truncate ${
                            done ? 'line-through opacity-75' : ''
                          }`}
                        >
                          {item.label}
                        </span>
                      </span>
                      <span className="text-xs font-mono tabular-nums text-m3-on-surface-variant ml-2">
                        {done ? '1/1' : '0/1'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </article>

            {/* 02. Interactive Liquid Hydration Demo Card */}
            <article className="lg:col-span-5 relative overflow-hidden rounded-3xl glass-surface border border-m3-outline-variant p-7 sm:p-9 flex flex-col justify-between gap-8">
              {/* Rising subtle liquid fill inside card */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 transition-all duration-700 ease-out"
                style={{
                  height: `${Math.round(demoWaterRatio * 48)}%`,
                  background: darkMode
                    ? 'linear-gradient(180deg, rgba(56, 189, 248, 0.14) 0%, rgba(14, 116, 174, 0.08) 100%)'
                    : 'linear-gradient(180deg, rgba(2, 132, 199, 0.10) 0%, rgba(186, 230, 253, 0.14) 100%)',
                }}
              />

              <div className="relative z-10 space-y-3">
                <p className="text-xs font-medium text-m3-on-surface-variant">
                  {copy.cap02Meta}
                </p>
                <h3 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-m3-on-surface">
                  {copy.cap02Title}
                </h3>
                <p className="text-sm sm:text-base text-m3-on-surface-variant leading-relaxed">
                  {copy.cap02Body}
                </p>
              </div>

              <div className="relative z-10 flex items-center justify-between gap-3 pt-4 border-t border-m3-outline-variant">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-m3-secondary-container text-m3-on-secondary-container flex items-center justify-center shrink-0">
                    <Droplets className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div>
                    <div className="font-display text-lg font-bold tabular-nums text-m3-on-surface">
                      {demoWaterMl.toLocaleString('de-DE')} ml
                    </div>
                    <div className="text-xs text-m3-on-surface-variant tabular-nums">
                      {Math.round(demoWaterRatio * 100)}% · 2.500 ml
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleAddDemoWater}
                  className="m3-interactive inline-flex items-center gap-1.5 min-h-[40px] px-4 rounded-full bg-m3-primary text-m3-on-primary font-mono text-xs font-semibold tabular-nums hover:brightness-110 whitespace-nowrap"
                >
                  {demoWaterMl >= demoGoalMl ? (
                    <>
                      <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Reset</span>
                    </>
                  ) : (
                    <span>+250 ml</span>
                  )}
                </button>
              </div>
            </article>

            {/* 03. Reactive Dual Streak Rings Card */}
            <article className="lg:col-span-5 rounded-3xl glass-surface border border-m3-outline-variant p-7 sm:p-9 flex flex-col justify-between gap-8">
              <div className="space-y-3">
                <p className="text-xs font-medium text-m3-on-surface-variant">
                  {copy.cap03Meta}
                </p>
                <h3 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-m3-on-surface">
                  {copy.cap03Title}
                </h3>
                <p className="text-sm sm:text-base text-m3-on-surface-variant leading-relaxed">
                  {copy.cap03Body}
                </p>
              </div>

              <div
                aria-hidden="true"
                className="flex items-center justify-between pt-4 border-t border-m3-outline-variant"
              >
                <div className="flex items-center gap-2.5">
                  <Flame className="w-5 h-5 text-m3-secondary" />
                  <span className="font-display text-base font-bold tabular-nums text-m3-on-surface">
                    7 / 7
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  {[
                    { h: 0.9, w: 0.85 },
                    { h: 1, w: 1 },
                    { h: 0.75, w: 0.8 },
                    { h: 1, w: 0.95 },
                    { h: 0.85, w: 0.9 },
                    { h: 1, w: 1 },
                    { h: demoHabitRatio, w: demoWaterRatio },
                  ].map((day, i) => (
                    <svg key={i} className="w-7 h-7 -rotate-90" viewBox="0 0 32 32">
                      <circle
                        cx="16"
                        cy="16"
                        r="13"
                        fill="none"
                        stroke="currentColor"
                        className="text-m3-outline-variant"
                        strokeWidth="2.5"
                      />
                      <circle
                        cx="16"
                        cy="16"
                        r="13"
                        fill="none"
                        stroke="currentColor"
                        className="text-m3-on-surface transition-all duration-500"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeDasharray={81.68}
                        strokeDashoffset={81.68 * (1 - day.h)}
                      />
                      <circle
                        cx="16"
                        cy="16"
                        r="8.5"
                        fill="none"
                        stroke="currentColor"
                        className="text-m3-secondary transition-all duration-500"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeDasharray={53.4}
                        strokeDashoffset={53.4 * (1 - day.w)}
                      />
                    </svg>
                  ))}
                </div>
              </div>
            </article>

            {/* 04. Reminders & Cross-Device Sync Card */}
            <article className="lg:col-span-7 rounded-3xl glass-surface border border-m3-outline-variant p-7 sm:p-9 flex flex-col justify-between gap-8">
              <div className="space-y-3">
                <p className="text-xs font-medium text-m3-on-surface-variant">
                  {copy.cap04Meta}
                </p>
                <h3 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-m3-on-surface">
                  {copy.cap04Title}
                </h3>
                <p className="text-sm sm:text-base text-m3-on-surface-variant leading-relaxed max-w-xl">
                  {copy.cap04Body}
                </p>
              </div>

              <div
                aria-hidden="true"
                className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-m3-outline-variant text-sm"
              >
                <div className="flex items-center gap-3 text-m3-on-surface">
                  <BellRing className="w-4 h-4 text-m3-secondary" />
                  <span className="font-mono tabular-nums font-medium">08:00 — 20:00</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-m3-on-surface-variant">
                  <Smartphone className="w-4 h-4" />
                  <span>Web · Android .apk · iPhone .ipa</span>
                </div>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* 4. GET DEWDROP SECTION */}
      <section
        id="get-dewdrop"
        aria-labelledby="get-dewdrop-heading"
        className="scroll-mt-20 border-t border-m3-outline-variant glass-surface py-24 sm:py-32"
      >
        <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-10">
          <h2
            id="get-dewdrop-heading"
            className="font-display text-[clamp(2.5rem,6vw,4.75rem)] font-extrabold tracking-tight leading-[0.98] text-m3-on-surface text-balance"
          >
            {copy.getTitlePrefix}{' '}
            <span className="text-m3-secondary">Dewdrop.</span>
          </h2>

          <ul className="flex flex-wrap items-center gap-3 sm:gap-4">
            <li>
              <button
                type="button"
                onClick={() => onNavigate('app')}
                className="m3-interactive inline-flex items-center gap-2.5 min-h-[52px] px-7 py-3 rounded-full bg-m3-primary text-m3-on-primary text-base font-semibold hover:brightness-110 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-m3-primary"
              >
                <span>{copy.getBrowser}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('get-android')}
                className="m3-interactive inline-flex items-center gap-2 min-h-[52px] px-6 py-3 rounded-full border border-m3-outline-variant glass-surface text-m3-on-surface text-base font-semibold hover:bg-m3-surface-container whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-m3-primary"
              >
                <span>{copy.getAndroid}</span>
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('get-ios')}
                className="m3-interactive inline-flex items-center gap-2 min-h-[52px] px-6 py-3 rounded-full border border-m3-outline-variant glass-surface text-m3-on-surface text-base font-semibold hover:bg-m3-surface-container whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-m3-primary"
              >
                <span>{copy.getIphone}</span>
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('get-web')}
                className="m3-interactive inline-flex items-center gap-2 min-h-[52px] px-6 py-3 rounded-full border border-m3-outline-variant glass-surface text-m3-on-surface text-base font-semibold hover:bg-m3-surface-container whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-m3-primary"
              >
                <span>{copy.getWebApp}</span>
              </button>
            </li>
          </ul>

          <p className="text-sm text-m3-on-surface-variant max-w-xl">
            {copy.getNote}
          </p>
        </div>
      </section>
    </main>
  );
};
