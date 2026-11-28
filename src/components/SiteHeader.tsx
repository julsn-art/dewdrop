import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { SiteCopy } from '../i18n/siteCopy';
import type { SiteRoute } from '../utils/siteRouter';

interface SiteHeaderProps {
  route: SiteRoute;
  copy: SiteCopy;
  onNavigate: (route: SiteRoute) => void;
  onJumpToFeatures: () => void;
}

export const SiteHeader: React.FC<SiteHeaderProps> = ({
  route,
  copy,
  onNavigate,
  onJumpToFeatures,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNav = (action: () => void) => {
    setMobileMenuOpen(false);
    action();
  };

  return (
    <header className="sticky top-0 z-30 border-b border-m3-outline-variant glass-surface">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single clean wordmark */}
        <button
          type="button"
          onClick={() => handleNav(() => onNavigate('home'))}
          className="font-display text-lg font-extrabold tracking-tight text-m3-on-surface whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-m3-primary"
        >
          Dewdrop
        </button>

        {/* Zone 2: 4 concise single-line nav links */}
        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-m3-on-surface-variant"
        >
          <button
            type="button"
            onClick={onJumpToFeatures}
            className="hover:text-m3-on-surface transition-colors whitespace-nowrap shrink-0 underline-offset-4 hover:underline"
          >
            {copy.navFeatures}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('get')}
            aria-current={route === 'get' ? 'page' : undefined}
            className={`transition-colors whitespace-nowrap shrink-0 underline-offset-4 hover:underline ${
              route === 'get'
                ? 'text-m3-on-surface font-semibold'
                : 'hover:text-m3-on-surface'
            }`}
          >
            {copy.navGetApp}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('get-android')}
            aria-current={route === 'get-android' ? 'page' : undefined}
            className={`transition-colors whitespace-nowrap shrink-0 underline-offset-4 hover:underline ${
              route === 'get-android'
                ? 'text-m3-on-surface font-semibold'
                : 'hover:text-m3-on-surface'
            }`}
          >
            {copy.navAndroid}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('get-ios')}
            aria-current={route === 'get-ios' ? 'page' : undefined}
            className={`transition-colors whitespace-nowrap shrink-0 underline-offset-4 hover:underline ${
              route === 'get-ios'
                ? 'text-m3-on-surface font-semibold'
                : 'hover:text-m3-on-surface'
            }`}
          >
            {copy.navIphone}
          </button>
        </nav>

        {/* Zone 3: 1 primary CTA (+ mobile menu trigger on small screens) */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => handleNav(() => onNavigate('app'))}
            className="m3-interactive min-h-[40px] px-4 py-2 rounded-full bg-m3-primary text-m3-on-primary text-sm font-semibold hover:brightness-110 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-m3-primary"
          >
            {copy.openApp}
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-expanded={mobileMenuOpen}
            aria-label={copy.menuLabel}
            className="md:hidden m3-interactive w-10 h-10 rounded-full flex items-center justify-center text-m3-on-surface hover:bg-m3-surface-container shrink-0"
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Menu className="w-5 h-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile slide-down nav drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile"
          className="md:hidden border-t border-m3-outline-variant bg-m3-surface px-5 py-4 flex flex-col gap-1"
        >
          <button
            type="button"
            onClick={() => handleNav(onJumpToFeatures)}
            className="text-left min-h-[44px] px-3 rounded-xl text-sm font-medium text-m3-on-surface hover:bg-m3-surface-container"
          >
            {copy.navFeatures}
          </button>
          <button
            type="button"
            onClick={() => handleNav(() => onNavigate('get'))}
            className="text-left min-h-[44px] px-3 rounded-xl text-sm font-medium text-m3-on-surface hover:bg-m3-surface-container"
          >
            {copy.navGetApp}
          </button>
          <button
            type="button"
            onClick={() => handleNav(() => onNavigate('get-android'))}
            className="text-left min-h-[44px] px-3 rounded-xl text-sm font-medium text-m3-on-surface hover:bg-m3-surface-container"
          >
            {copy.navAndroid}
          </button>
          <button
            type="button"
            onClick={() => handleNav(() => onNavigate('get-ios'))}
            className="text-left min-h-[44px] px-3 rounded-xl text-sm font-medium text-m3-on-surface hover:bg-m3-surface-container"
          >
            {copy.navIphone}
          </button>
        </nav>
      )}
    </header>
  );
};
