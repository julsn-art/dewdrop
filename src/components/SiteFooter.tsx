import React, { useState } from 'react';
import { ArrowUp, ArrowUpRight } from 'lucide-react';
import type { SiteCopy } from '../i18n/siteCopy';
import {
  SUPPORTED_LANGUAGES,
  type LanguagePreference,
  type SupportedLanguage,
} from '../i18n/translations';
import type { ReleaseLinks } from '../config/releases';
import type { SiteRoute } from '../utils/siteRouter';

interface SiteFooterProps {
  copy: SiteCopy;
  activeLanguage: SupportedLanguage;
  darkMode: boolean;
  releases: ReleaseLinks;
  onNavigate: (route: SiteRoute) => void;
  onJumpToFeatures: () => void;
  onChangeLanguage: (pref: LanguagePreference) => void;
  onSetDarkMode: (dark: boolean) => void;
  onTriggerWaterPulse?: () => void;
}

const FOOTER_LETTERS = ['D', 'E', 'W', 'D', 'R', 'O', 'P'] as const;

export const SiteFooter: React.FC<SiteFooterProps> = ({
  copy,
  activeLanguage,
  darkMode,
  releases,
  onNavigate,
  onJumpToFeatures,
  onChangeLanguage,
  onSetDarkMode,
  onTriggerWaterPulse,
}) => {
  const [bounced, setBounced] = useState<Record<number, number>>({});

  const tapLetter = (index: number) => {
    setBounced((prev) => ({ ...prev, [index]: (prev[index] ?? 0) + 1 }));
    onTriggerWaterPulse?.();
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="relative z-10 border-t border-m3-outline-variant glass-surface text-m3-on-surface">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 pt-16 pb-10 space-y-14">
        {/* Dewdrop in short */}
        <section
          aria-labelledby="footer-in-short"
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-12 border-b border-m3-outline-variant"
        >
          <div className="lg:col-span-4">
            <h2
              id="footer-in-short"
              className="font-display text-lg font-bold tracking-tight text-m3-on-surface"
            >
              {copy.inShortTitle}
            </h2>
          </div>
          <div className="lg:col-span-8 space-y-5">
            <p className="text-sm sm:text-base text-m3-on-surface-variant leading-relaxed max-w-2xl">
              {copy.inShortBody}
            </p>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2 text-sm text-m3-on-surface">
              {copy.inShortPoints.map((point) => (
                <li key={point} className="flex items-baseline gap-2.5">
                  <span className="text-m3-secondary font-bold" aria-hidden="true">
                    ·
                  </span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Controls + Links Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-6 space-y-6">
            <p className="text-xs text-m3-on-surface-variant max-w-sm leading-relaxed">
              {copy.footerDisclaimer}
            </p>

            {/* Language selector */}
            <div className="flex flex-wrap items-center gap-4">
              <div
                role="radiogroup"
                aria-label="Language"
                className="inline-flex items-center p-1 rounded-xl bg-m3-surface-container"
              >
                {SUPPORTED_LANGUAGES.map((lang) => {
                  const selected = activeLanguage === lang.code;
                  return (
                    <button
                      key={lang.code}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => onChangeLanguage(lang.code)}
                      className={`m3-interactive min-h-[34px] px-2.5 rounded-lg text-xs font-semibold uppercase tracking-wide whitespace-nowrap ${
                        selected
                          ? 'bg-m3-surface text-m3-on-surface shadow-xs'
                          : 'text-m3-on-surface-variant hover:text-m3-on-surface'
                      }`}
                    >
                      {lang.code}
                    </button>
                  );
                })}
              </div>

              {/* Appearance selector */}
              <div
                role="radiogroup"
                aria-label="Appearance"
                className="inline-flex items-center p-1 rounded-xl bg-m3-surface-container"
              >
                <button
                  type="button"
                  role="radio"
                  aria-checked={!darkMode}
                  onClick={() => onSetDarkMode(false)}
                  className={`m3-interactive min-h-[34px] px-3 rounded-lg text-xs font-semibold whitespace-nowrap ${
                    !darkMode
                      ? 'bg-m3-surface text-m3-on-surface shadow-xs'
                      : 'text-m3-on-surface-variant hover:text-m3-on-surface'
                  }`}
                >
                  {copy.footerThemeLight}
                </button>
                <button
                  type="button"
                  role="radio"
                  aria-checked={darkMode}
                  onClick={() => onSetDarkMode(true)}
                  className={`m3-interactive min-h-[34px] px-3 rounded-lg text-xs font-semibold whitespace-nowrap ${
                    darkMode
                      ? 'bg-m3-surface text-m3-on-surface shadow-xs'
                      : 'text-m3-on-surface-variant hover:text-m3-on-surface'
                  }`}
                >
                  {copy.footerThemeDark}
                </button>
              </div>
            </div>
          </div>

          <nav aria-label={copy.footerProduct} className="md:col-span-3 space-y-3">
            <h3 className="text-xs font-semibold text-m3-on-surface-variant">
              {copy.footerProduct}
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <button
                  type="button"
                  onClick={onJumpToFeatures}
                  className="text-m3-on-surface hover:text-m3-secondary transition-colors"
                >
                  {copy.navFeatures}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('app')}
                  className="text-m3-on-surface hover:text-m3-secondary transition-colors"
                >
                  {copy.openApp}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('get-android')}
                  className="text-m3-on-surface hover:text-m3-secondary transition-colors"
                >
                  {copy.getAndroid}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('get-ios')}
                  className="text-m3-on-surface hover:text-m3-secondary transition-colors"
                >
                  {copy.getIphone}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('get-web')}
                  className="text-m3-on-surface hover:text-m3-secondary transition-colors"
                >
                  {copy.getWebApp}
                </button>
              </li>
            </ul>
          </nav>

          <nav aria-label={copy.footerProject} className="md:col-span-3 space-y-3">
            <h3 className="text-xs font-semibold text-m3-on-surface-variant">
              {copy.footerProject}
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <a
                  href={releases.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-m3-on-surface hover:text-m3-secondary transition-colors"
                >
                  <span>GitHub</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </li>
              <li>
                <a
                  href={releases.releasesUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-m3-on-surface hover:text-m3-secondary transition-colors"
                >
                  <span>{copy.footerReleases}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </li>
            </ul>
          </nav>
        </div>

        {/* Bottom Copyright + Back to top */}
        <div className="pt-6 border-t border-m3-outline-variant flex items-center justify-between gap-4 text-xs text-m3-on-surface-variant">
          <span>© {new Date().getFullYear()} Dewdrop</span>
          <button
            type="button"
            onClick={scrollToTop}
            className="inline-flex items-center gap-1.5 font-medium text-m3-on-surface-variant hover:text-m3-on-surface transition-colors"
          >
            <span>{copy.backToTop}</span>
            <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>

        {/* Playful interactive wordmark strip (pokyh.com inspired) */}
        <div className="pt-4 select-none">
          <p className="text-xs text-m3-on-surface-variant mb-3">{copy.tapLetters}</p>
          <div className="grid grid-cols-7 gap-1 sm:gap-2">
            {FOOTER_LETTERS.map((letter, idx) => {
              const count = bounced[idx] ?? 0;
              const isFlipped = count % 2 === 1;
              return (
                <button
                  key={`${letter}-${idx}`}
                  type="button"
                  onClick={() => tapLetter(idx)}
                  aria-label={letter}
                  className={`font-display font-extrabold text-[clamp(2.2rem,10vw,7.5rem)] leading-[0.88] tracking-tighter text-center transition-transform duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-m3-primary ${
                    isFlipped
                      ? '-translate-y-2 text-m3-secondary'
                      : 'text-m3-on-surface hover:-translate-y-1.5'
                  }`}
                >
                  {letter}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </footer>
  );
};
