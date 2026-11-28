import React, { useEffect, useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import type { SiteCopy } from '../i18n/siteCopy';

interface PWAInstallButtonProps {
  copy: SiteCopy;
  variant?: 'primary' | 'subtle' | 'rail';
  className?: string;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  copy,
  variant = 'subtle',
  className = '',
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  useEffect(() => {
    if (!showIOSGuide) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowIOSGuide(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showIOSGuide]);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    if (variant === 'rail') {
      return (
        <button
          type="button"
          onClick={() => void install()}
          aria-label={copy.pwaInstallApp}
          title={copy.pwaInstallApp}
          className={`m3-interactive w-12 h-12 rounded-full bg-m3-surface-container text-m3-on-surface flex items-center justify-center hover:bg-m3-surface-high focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-m3-primary ${className}`}
        >
          <Download className="w-5 h-5" aria-hidden="true" />
        </button>
      );
    }

    return (
      <button
        type="button"
        onClick={() => void install()}
        className={`m3-interactive inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full text-sm font-semibold whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-m3-primary ${
          variant === 'primary'
            ? 'bg-m3-primary text-m3-on-primary hover:brightness-110'
            : 'border border-m3-outline-variant bg-m3-surface-low text-m3-on-surface hover:bg-m3-surface-container'
        } ${className}`}
      >
        <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>{copy.pwaInstallApp}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        {variant === 'rail' ? (
          <button
            type="button"
            onClick={() => setShowIOSGuide(true)}
            aria-label={copy.pwaInstallOnIos}
            title={copy.pwaInstallOnIos}
            className={`m3-interactive w-12 h-12 rounded-full bg-m3-surface-container text-m3-on-surface flex items-center justify-center hover:bg-m3-surface-high focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-m3-primary ${className}`}
          >
            <Download className="w-5 h-5" aria-hidden="true" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setShowIOSGuide(true)}
            className={`m3-interactive inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full text-sm font-semibold whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-m3-primary ${
              variant === 'primary'
                ? 'bg-m3-primary text-m3-on-primary hover:brightness-110'
                : 'border border-m3-outline-variant bg-m3-surface-low text-m3-on-surface hover:bg-m3-surface-container'
            } ${className}`}
          >
            <Share className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{copy.pwaInstallOnIos}</span>
          </button>
        )}

        {showIOSGuide && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-pwa-guide-title"
            onClick={(e) => {
              if (e.target === e.currentTarget) setShowIOSGuide(false);
            }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4"
          >
            <div className="w-full max-w-sm rounded-3xl bg-m3-surface border border-m3-outline-variant p-6 shadow-xl">
              <div className="flex items-start justify-between gap-3">
                <h3
                  id="ios-pwa-guide-title"
                  className="font-display text-lg font-bold text-m3-on-surface"
                >
                  {copy.pwaIosGuideTitle}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label={copy.pwaClose}
                  className="m3-interactive w-9 h-9 rounded-full flex items-center justify-center text-m3-on-surface-variant hover:bg-m3-surface-container shrink-0"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
              <ol className="mt-4 space-y-2.5 text-sm text-m3-on-surface-variant leading-relaxed list-decimal list-inside">
                <li>{copy.pwaIosGuideStep1}</li>
                <li>{copy.pwaIosGuideStep2}</li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="m3-interactive mt-5 w-full min-h-[44px] rounded-full bg-m3-primary text-m3-on-primary text-sm font-semibold hover:brightness-110"
              >
                {copy.pwaClose}
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
