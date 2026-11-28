import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Download,
  Globe,
  Info,
  Smartphone,
} from 'lucide-react';
import type { SiteCopy } from '../i18n/siteCopy';
import type { ReleaseLinks } from '../config/releases';
import type { SiteRoute } from '../utils/siteRouter';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { PWAInstallButton } from './PWAInstallButton';

interface GetAppPageProps {
  route: 'get' | 'get-android' | 'get-ios' | 'get-web';
  copy: SiteCopy;
  releases: ReleaseLinks;
  onNavigate: (route: SiteRoute) => void;
}

type IosMethod = 'altstore' | 'sideloadly' | 'safari';

export const GetAppPage: React.FC<GetAppPageProps> = ({
  route,
  copy,
  releases,
  onNavigate,
}) => {
  const [iosMethod, setIosMethod] = useState<IosMethod>('altstore');
  const { isInstalled } = usePWAInstall();

  const platformTabs: Array<{ id: 'get' | 'get-android' | 'get-ios' | 'get-web'; label: string }> = [
    { id: 'get', label: copy.tabOverview },
    { id: 'get-android', label: copy.tabAndroid },
    { id: 'get-ios', label: copy.tabIphone },
    { id: 'get-web', label: copy.tabWeb },
  ];

  const renderRepoNotice = () => {
    if (releases.isConfigured) return null;
    return (
      <div className="rounded-2xl border border-m3-outline-variant bg-m3-surface-low px-5 py-4 flex items-start gap-3.5 text-sm">
        <Info
          className="w-4 h-4 text-m3-secondary shrink-0 mt-0.5"
          aria-hidden="true"
        />
        <div className="space-y-1">
          <div className="font-semibold text-m3-on-surface">
            {copy.repoSetupNoticeTitle}
          </div>
          <p className="text-m3-on-surface-variant leading-relaxed">
            {copy.repoSetupNoticeBody}
          </p>
        </div>
      </div>
    );
  };

  return (
    <main className="relative z-10 bg-transparent text-m3-on-surface min-h-[75vh]">
      <div className="max-w-5xl mx-auto px-5 sm:px-8 py-12 sm:py-16 space-y-10">
        {/* Back link + Platform Segmented Switcher */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="inline-flex items-center gap-2 text-sm font-medium text-m3-on-surface-variant hover:text-m3-on-surface transition-colors w-fit"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>{copy.backToOverview}</span>
          </button>

          <div
            role="tablist"
            aria-label={copy.navGetApp}
            className="grid grid-cols-2 sm:inline-flex items-center gap-1 p-1 rounded-2xl glass-surface w-full sm:w-auto"
          >
            {platformTabs.map((tab) => {
              const active = route === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onNavigate(tab.id)}
                  className={`m3-interactive min-h-[38px] px-3 sm:px-3.5 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap text-center ${
                    active
                      ? 'bg-m3-surface text-m3-on-surface shadow-xs'
                      : 'text-m3-on-surface-variant hover:text-m3-on-surface'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* OVERVIEW VIEW */}
        {route === 'get' && (
          <div className="space-y-10">
            <header className="space-y-3 max-w-2xl">
              <h1 className="font-display text-[clamp(2.25rem,4.5vw,3.5rem)] font-extrabold tracking-tight leading-[1.05] text-balance">
                {copy.getPageTitle}
              </h1>
              <p className="text-base text-m3-on-surface-variant leading-relaxed">
                {copy.getPageSubtitle}
              </p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Browser */}
              <article className="rounded-3xl border border-m3-outline-variant glass-surface p-7 flex flex-col justify-between gap-6">
                <div className="space-y-2.5">
                  <Globe className="w-5 h-5 text-m3-secondary" aria-hidden="true" />
                  <h2 className="font-display text-xl font-bold text-m3-on-surface">
                    {copy.overviewWebTitle}
                  </h2>
                  <p className="text-sm text-m3-on-surface-variant leading-relaxed">
                    {copy.overviewWebDesc}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('app')}
                  className="m3-interactive inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full bg-m3-primary text-m3-on-primary text-sm font-semibold hover:brightness-110 w-fit whitespace-nowrap"
                >
                  <span>{copy.overviewWebAction}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </article>

              {/* Android .apk */}
              <article className="rounded-3xl border border-m3-outline-variant glass-surface p-7 flex flex-col justify-between gap-6">
                <div className="space-y-2.5">
                  <Download className="w-5 h-5 text-m3-secondary" aria-hidden="true" />
                  <h2 className="font-display text-xl font-bold text-m3-on-surface">
                    {copy.overviewAndroidTitle}
                  </h2>
                  <p className="text-sm text-m3-on-surface-variant leading-relaxed">
                    {copy.overviewAndroidDesc}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('get-android')}
                  className="m3-interactive inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full border border-m3-outline-variant bg-m3-surface text-m3-on-surface text-sm font-semibold hover:bg-m3-surface-container w-fit whitespace-nowrap"
                >
                  <span>{copy.overviewAndroidAction}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </article>

              {/* iPhone .ipa */}
              <article className="rounded-3xl border border-m3-outline-variant glass-surface p-7 flex flex-col justify-between gap-6">
                <div className="space-y-2.5">
                  <Smartphone className="w-5 h-5 text-m3-secondary" aria-hidden="true" />
                  <h2 className="font-display text-xl font-bold text-m3-on-surface">
                    {copy.overviewIosTitle}
                  </h2>
                  <p className="text-sm text-m3-on-surface-variant leading-relaxed">
                    {copy.overviewIosDesc}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('get-ios')}
                  className="m3-interactive inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full border border-m3-outline-variant bg-m3-surface text-m3-on-surface text-sm font-semibold hover:bg-m3-surface-container w-fit whitespace-nowrap"
                >
                  <span>{copy.overviewIosAction}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </article>

              {/* PWA */}
              <article className="rounded-3xl border border-m3-outline-variant glass-surface p-7 flex flex-col justify-between gap-6">
                <div className="space-y-2.5">
                  <CheckCircle2 className="w-5 h-5 text-m3-secondary" aria-hidden="true" />
                  <h2 className="font-display text-xl font-bold text-m3-on-surface">
                    {copy.overviewPwaTitle}
                  </h2>
                  <p className="text-sm text-m3-on-surface-variant leading-relaxed">
                    {copy.overviewPwaDesc}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('get-web')}
                  className="m3-interactive inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full border border-m3-outline-variant bg-m3-surface text-m3-on-surface text-sm font-semibold hover:bg-m3-surface-container w-fit whitespace-nowrap"
                >
                  <span>{copy.overviewPwaAction}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </article>
            </div>
          </div>
        )}

        {/* ANDROID (.apk) VIEW */}
        {route === 'get-android' && (
          <div className="space-y-9">
            <header className="space-y-3 max-w-2xl">
              <p className="text-xs font-medium text-m3-on-surface-variant">
                {copy.androidMeta}
              </p>
              <h1 className="font-display text-[clamp(2.25rem,4.5vw,3.5rem)] font-extrabold tracking-tight leading-[1.05] text-balance">
                {copy.androidTitle}
              </h1>
              <p className="text-base text-m3-on-surface-variant leading-relaxed">
                {copy.androidSubtitle}
              </p>
            </header>

            <div className="flex flex-wrap items-center gap-3">
              <a
                href={releases.androidApkUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="m3-interactive inline-flex items-center gap-2.5 min-h-[50px] px-7 py-3 rounded-full bg-m3-primary text-m3-on-primary text-sm sm:text-base font-semibold hover:brightness-110 whitespace-nowrap"
              >
                <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{copy.androidDownloadBtn}</span>
              </a>

              <a
                href={releases.releasesUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="m3-interactive inline-flex items-center gap-2 min-h-[50px] px-6 py-3 rounded-full border border-m3-outline-variant bg-m3-surface-low text-m3-on-surface text-sm font-semibold hover:bg-m3-surface-container whitespace-nowrap"
              >
                <span>{copy.androidAllReleasesBtn}</span>
                <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </a>
            </div>

            {renderRepoNotice()}

            <section className="rounded-3xl border border-m3-outline-variant glass-surface p-7 sm:p-9 space-y-6">
              <h2 className="font-display text-xl font-bold text-m3-on-surface">
                {copy.androidStepsTitle}
              </h2>
              <ol className="space-y-4">
                {copy.androidSteps.map((step, index) => (
                  <li key={step} className="flex items-start gap-4">
                    <span className="font-mono text-sm font-bold text-m3-secondary tabular-nums pt-0.5 shrink-0">
                      0{index + 1}.
                    </span>
                    <p className="text-sm sm:text-base text-m3-on-surface leading-relaxed">
                      {step}
                    </p>
                  </li>
                ))}
              </ol>
              <p className="pt-4 border-t border-m3-outline-variant text-xs sm:text-sm text-m3-on-surface-variant leading-relaxed">
                {copy.androidNote}
              </p>
            </section>
          </div>
        )}

        {/* IPHONE (.ipa SIDELOADING) VIEW */}
        {route === 'get-ios' && (
          <div className="space-y-9">
            <header className="space-y-3 max-w-2xl">
              <p className="text-xs font-medium text-m3-on-surface-variant">
                {copy.iosMeta}
              </p>
              <h1 className="font-display text-[clamp(2.25rem,4.5vw,3.5rem)] font-extrabold tracking-tight leading-[1.05] text-balance">
                {copy.iosTitle}
              </h1>
              <p className="text-base text-m3-on-surface-variant leading-relaxed">
                {copy.iosSubtitle}
              </p>
            </header>

            <div className="flex flex-wrap items-center gap-3">
              <a
                href={releases.iosIpaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="m3-interactive inline-flex items-center gap-2.5 min-h-[50px] px-7 py-3 rounded-full bg-m3-primary text-m3-on-primary text-sm sm:text-base font-semibold hover:brightness-110 whitespace-nowrap"
              >
                <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{copy.iosDownloadBtn}</span>
              </a>

              <a
                href={releases.releasesUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="m3-interactive inline-flex items-center gap-2 min-h-[50px] px-6 py-3 rounded-full border border-m3-outline-variant bg-m3-surface-low text-m3-on-surface text-sm font-semibold hover:bg-m3-surface-container whitespace-nowrap"
              >
                <span>{copy.iosAllReleasesBtn}</span>
                <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </a>
            </div>

            {renderRepoNotice()}

            {/* Method Selector: AltStore / SideStore vs Sideloadly vs Safari PWA */}
            <section className="rounded-3xl border border-m3-outline-variant glass-surface p-7 sm:p-9 space-y-6">
              <div
                role="tablist"
                aria-label="iPhone installation method"
                className="inline-flex flex-wrap items-center gap-1 p-1 rounded-2xl bg-m3-surface-container"
              >
                {(
                  [
                    { id: 'altstore', label: copy.iosMethodAltStore },
                    { id: 'sideloadly', label: copy.iosMethodSideloadly },
                    { id: 'safari', label: copy.iosMethodSafari },
                  ] as const
                ).map((item) => {
                  const active = iosMethod === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setIosMethod(item.id)}
                      className={`m3-interactive min-h-[38px] px-3.5 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap ${
                        active
                          ? 'bg-m3-surface text-m3-on-surface shadow-xs'
                          : 'text-m3-on-surface-variant hover:text-m3-on-surface'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>

              {iosMethod === 'altstore' && (
                <div className="space-y-5">
                  <ol className="space-y-4">
                    {copy.iosAltStoreSteps.map((step, index) => (
                      <li key={step} className="flex items-start gap-4">
                        <span className="font-mono text-sm font-bold text-m3-secondary tabular-nums pt-0.5 shrink-0">
                          0{index + 1}.
                        </span>
                        <p className="text-sm sm:text-base text-m3-on-surface leading-relaxed">
                          {step}
                        </p>
                      </li>
                    ))}
                  </ol>
                  <p className="pt-4 border-t border-m3-outline-variant text-xs sm:text-sm text-m3-on-surface-variant leading-relaxed">
                    {copy.iosAltStoreNote}
                  </p>
                </div>
              )}

              {iosMethod === 'sideloadly' && (
                <div className="space-y-5">
                  <ol className="space-y-4">
                    {copy.iosSideloadlySteps.map((step, index) => (
                      <li key={step} className="flex items-start gap-4">
                        <span className="font-mono text-sm font-bold text-m3-secondary tabular-nums pt-0.5 shrink-0">
                          0{index + 1}.
                        </span>
                        <p className="text-sm sm:text-base text-m3-on-surface leading-relaxed">
                          {step}
                        </p>
                      </li>
                    ))}
                  </ol>
                  <p className="pt-4 border-t border-m3-outline-variant text-xs sm:text-sm text-m3-on-surface-variant leading-relaxed">
                    {copy.iosSideloadlyNote}
                  </p>
                </div>
              )}

              {iosMethod === 'safari' && (
                <div className="space-y-5">
                  <ol className="space-y-4">
                    {copy.iosSafariSteps.map((step, index) => (
                      <li key={step} className="flex items-start gap-4">
                        <span className="font-mono text-sm font-bold text-m3-secondary tabular-nums pt-0.5 shrink-0">
                          0{index + 1}.
                        </span>
                        <p className="text-sm sm:text-base text-m3-on-surface leading-relaxed">
                          {step}
                        </p>
                      </li>
                    ))}
                  </ol>
                  <div className="pt-4 border-t border-m3-outline-variant flex flex-wrap items-center justify-between gap-4">
                    <p className="text-xs sm:text-sm text-m3-on-surface-variant leading-relaxed max-w-xl">
                      {copy.iosSafariNote}
                    </p>
                    <button
                      type="button"
                      onClick={() => onNavigate('app')}
                      className="m3-interactive inline-flex items-center gap-2 min-h-[42px] px-5 rounded-full bg-m3-primary text-m3-on-primary text-sm font-semibold hover:brightness-110 whitespace-nowrap"
                    >
                      <span>{copy.webStartBrowserBtn}</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              )}
            </section>
          </div>
        )}

        {/* WEB APP (PWA) VIEW */}
        {route === 'get-web' && (
          <div className="space-y-9">
            <header className="space-y-3 max-w-2xl">
              <p className="text-xs font-medium text-m3-on-surface-variant">
                {copy.webMeta}
              </p>
              <h1 className="font-display text-[clamp(2.25rem,4.5vw,3.5rem)] font-extrabold tracking-tight leading-[1.05] text-balance">
                {copy.webTitle}
              </h1>
              <p className="text-base text-m3-on-surface-variant leading-relaxed">
                {copy.webSubtitle}
              </p>
            </header>

            <div className="flex flex-wrap items-center gap-3">
              {isInstalled ? (
                <span className="inline-flex items-center gap-2 text-sm font-semibold text-m3-secondary">
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  <span>{copy.webInstalledBadge}</span>
                </span>
              ) : (
                <PWAInstallButton copy={copy} variant="primary" />
              )}

              <button
                type="button"
                onClick={() => onNavigate('app')}
                className="m3-interactive glass-surface inline-flex items-center gap-2 min-h-[44px] px-6 py-2.5 rounded-full text-m3-on-surface text-sm font-semibold hover:brightness-105 whitespace-nowrap"
              >
                <span>{copy.webStartBrowserBtn}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <section className="glass-surface rounded-3xl p-7 space-y-4">
                <h2 className="font-display text-lg font-bold text-m3-on-surface">
                  {copy.webChromeTitle}
                </h2>
                <ol className="space-y-3">
                  {copy.webChromeSteps.map((step, i) => (
                    <li key={step} className="flex items-start gap-3 text-sm text-m3-on-surface-variant leading-relaxed">
                      <span className="font-mono font-bold text-m3-secondary tabular-nums">
                        0{i + 1}.
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </section>

              <section className="glass-surface rounded-3xl p-7 space-y-4">
                <h2 className="font-display text-lg font-bold text-m3-on-surface">
                  {copy.webSafariTitle}
                </h2>
                <ol className="space-y-3">
                  {copy.webSafariSteps.map((step, i) => (
                    <li key={step} className="flex items-start gap-3 text-sm text-m3-on-surface-variant leading-relaxed">
                      <span className="font-mono font-bold text-m3-secondary tabular-nums">
                        0{i + 1}.
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </section>
            </div>
          </div>
        )}
      </div>
    </main>
  );
};
