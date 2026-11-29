import React, { useEffect, useState } from 'react';
import {
  BellRing,
  CheckCircle2,
  Download,
  Droplets,
  Flame,
  Moon,
  Plus,
  Sun,
  UserCircle2,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import type { TabId } from '../types/tracker';
import type { TranslationDictionary } from '../i18n/translations';
import type { SiteCopy } from '../i18n/siteCopy';
import type { HydrationSafetyLevel } from '../utils/trackerLogic';
import { WaterBackdrop } from './WaterBackdrop';
import { PWAInstallButton } from './PWAInstallButton';

interface NavigationShellProps {
  activeTab: TabId;
  darkMode: boolean;
  user: User | null;
  t: TranslationDictionary;
  siteCopy: SiteCopy;
  headerTitle: string;
  headerSubtitle: string;
  hydrationRatio: number;
  safetyLevel: HydrationSafetyLevel;
  rippleKey: number;
  onSelectTab: (tab: TabId) => void;
  onToggleDarkMode: () => void;
  onOpenNewHabit: () => void;
  onOpenAccountModal: () => void;
  onOpenWebsite?: () => void;
  onOpenGetApp?: () => void;
  children: React.ReactNode;
}

export const NavigationShell: React.FC<NavigationShellProps> = ({
  activeTab,
  darkMode,
  user,
  t,
  siteCopy,
  headerTitle,
  headerSubtitle,
  hydrationRatio,
  safetyLevel,
  rippleKey,
  onSelectTab,
  onToggleDarkMode,
  onOpenNewHabit,
  onOpenAccountModal,
  onOpenWebsite,
  onOpenGetApp,
  children,
}) => {
  const [avatarFailed, setAvatarFailed] = useState(false);

  useEffect(() => {
    setAvatarFailed(false);
  }, [user?.photoURL]);

  const navItems: Array<{
    id: TabId;
    label: string;
    icon: React.FC<{ className?: string }>;
  }> = [
    { id: 'today', label: t.navToday, icon: CheckCircle2 },
    { id: 'hydration', label: t.navWater, icon: Droplets },
    { id: 'streaks', label: t.navStreaks, icon: Flame },
    { id: 'reminders', label: t.navReminders, icon: BellRing },
  ];

  const userInitials = (user?.displayName || user?.email || 'D')
    .trim()
    .slice(0, 2)
    .toUpperCase();

  const renderAvatar = (sizeClass = 'w-6 h-6') => {
    if (!user) {
      return <UserCircle2 className="w-5 h-5" aria-hidden="true" />;
    }
    if (user.photoURL && !avatarFailed) {
      return (
        <img
          src={user.photoURL}
          alt={user.displayName || t.account}
          referrerPolicy="no-referrer"
          onError={() => setAvatarFailed(true)}
          className={`${sizeClass} rounded-full object-cover`}
        />
      );
    }
    return (
      <span className="text-xs font-bold leading-none">{userInitials}</span>
    );
  };

  return (
    <div className="min-h-screen relative flex bg-transparent text-m3-on-surface">
      <WaterBackdrop
        darkMode={darkMode}
        hydrationRatio={hydrationRatio}
        safetyLevel={safetyLevel}
        rippleKey={rippleKey}
      />

      {/* Desktop Navigation Rail */}
      <aside
        aria-label="Primary navigation"
        className="hidden md:flex relative z-10 flex-col items-center justify-between w-[92px] shrink-0 sticky top-0 h-screen py-6 px-2 glass-surface border-r border-m3-outline-variant"
      >
        <div className="flex flex-col items-center gap-6 w-full">
          {/* App Brand Mark -> Returns to Dewdrop Website on web */}
          {onOpenWebsite ? (
            <button
              type="button"
              onClick={onOpenWebsite}
              aria-label={siteCopy.backToWebsite}
              title={siteCopy.backToWebsite}
              className="m3-interactive flex flex-col items-center gap-1.5 rounded-2xl p-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-m3-primary"
            >
              <div className="w-11 h-11 rounded-2xl bg-m3-primary text-m3-on-primary flex items-center justify-center shadow-xs">
                <Droplets className="w-5 h-5" aria-hidden="true" />
              </div>
              <span className="font-display text-xs font-bold tracking-tight text-m3-on-surface">
                {t.appName}
              </span>
            </button>
          ) : (
            <div className="flex flex-col items-center gap-1.5 p-1">
              <div className="w-11 h-11 rounded-2xl bg-m3-primary text-m3-on-primary flex items-center justify-center shadow-xs">
                <Droplets className="w-5 h-5" aria-hidden="true" />
              </div>
              <span className="font-display text-xs font-bold tracking-tight text-m3-on-surface">
                {t.appName}
              </span>
            </div>
          )}

          {/* M3 Rail FAB */}
          <button
            type="button"
            onClick={onOpenNewHabit}
            aria-label={t.newHabit}
            className="m3-interactive w-14 h-14 rounded-2xl bg-m3-primary-container text-m3-on-primary-container flex items-center justify-center shadow-sm hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-m3-primary"
          >
            <Plus className="w-6 h-6" aria-hidden="true" />
          </button>

          {/* Rail Destinations */}
          <nav className="flex flex-col items-center gap-2 w-full">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className="m3-interactive group flex flex-col items-center justify-center w-full py-1.5 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-m3-primary"
                >
                  <span
                    className={`w-14 h-8 rounded-full flex items-center justify-center transition-colors ${
                      isActive
                        ? 'bg-m3-primary-container text-m3-on-primary-container'
                        : 'text-m3-on-surface-variant group-hover:bg-m3-surface-container group-hover:text-m3-on-surface'
                    }`}
                  >
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <span
                    className={`text-[11px] mt-1 whitespace-nowrap ${
                      isActive
                        ? 'font-bold text-m3-on-surface'
                        : 'font-medium text-m3-on-surface-variant'
                    }`}
                  >
                    {item.label}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Rail Controls: PWA Install + Account/Language + Theme */}
        <div className="flex flex-col items-center gap-2.5">
          <PWAInstallButton copy={siteCopy} variant="rail" />

          <button
            type="button"
            onClick={onOpenAccountModal}
            aria-label={t.accountAndLanguage}
            className={`m3-interactive w-12 h-12 rounded-full flex items-center justify-center overflow-hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-m3-primary ${
              user
                ? 'bg-m3-primary text-m3-on-primary ring-2 ring-m3-primary-container'
                : 'bg-m3-surface-container text-m3-on-surface hover:bg-m3-surface-high'
            }`}
          >
            {renderAvatar('w-12 h-12')}
          </button>

          <button
            type="button"
            onClick={onToggleDarkMode}
            aria-label={darkMode ? t.switchToLight : t.switchToDark}
            className="m3-interactive w-12 h-12 rounded-full bg-m3-surface-container text-m3-on-surface flex items-center justify-center hover:bg-m3-surface-high focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-m3-primary"
          >
            {darkMode ? (
              <Sun className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Moon className="w-5 h-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="relative z-10 flex-1 min-w-0 flex flex-col pb-24 md:pb-10">
        {/* Top App Bar */}
        <header className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-[max(1.25rem,env(safe-area-inset-top))] pb-4 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-m3-on-surface truncate">
              {headerTitle}
            </h1>
            <p className="text-xs sm:text-sm text-m3-on-surface-variant mt-0.5 truncate">
              {headerSubtitle}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Desktop Get App / Downloads shortcut (web only) */}
            {onOpenGetApp && (
              <button
                type="button"
                onClick={onOpenGetApp}
                aria-label={siteCopy.navGetApp}
                className="hidden md:inline-flex m3-interactive items-center gap-2 min-h-[44px] px-4 rounded-full glass-surface border border-m3-outline-variant text-xs font-semibold text-m3-on-surface hover:bg-m3-surface-low whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-m3-primary"
              >
                <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{siteCopy.navGetApp}</span>
              </button>
            )}

            {/* Desktop Account / Sync Chip */}
            <button
              type="button"
              onClick={onOpenAccountModal}
              aria-label={t.accountAndLanguage}
              className="hidden md:inline-flex m3-interactive items-center gap-2.5 min-h-[44px] pl-2 pr-4 rounded-full glass-surface border border-m3-outline-variant text-xs font-semibold text-m3-on-surface hover:bg-m3-surface-low whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-m3-primary"
            >
              <span
                className={`w-7 h-7 rounded-full flex items-center justify-center overflow-hidden shrink-0 ${
                  user
                    ? 'bg-m3-primary text-m3-on-primary'
                    : 'bg-m3-surface-container text-m3-on-surface-variant'
                }`}
              >
                {renderAvatar('w-7 h-7')}
              </span>
              <span className="max-w-[140px] truncate">
                {user ? user.displayName || user.email : t.signIn}
              </span>
            </button>

            {/* Mobile Get App / Website shortcut (web only) */}
            {onOpenGetApp && (
              <button
                type="button"
                onClick={onOpenGetApp}
                aria-label={siteCopy.navGetApp}
                className="md:hidden m3-interactive w-11 h-11 rounded-full bg-m3-surface-container text-m3-on-surface flex items-center justify-center hover:bg-m3-surface-high focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-m3-primary"
              >
                <Download className="w-5 h-5" aria-hidden="true" />
              </button>
            )}

            {/* Mobile Account & Language Button */}
            <button
              type="button"
              onClick={onOpenAccountModal}
              aria-label={t.accountAndLanguage}
              className={`md:hidden m3-interactive w-11 h-11 rounded-full flex items-center justify-center overflow-hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-m3-primary ${
                user
                  ? 'bg-m3-primary text-m3-on-primary'
                  : 'bg-m3-surface-container text-m3-on-surface hover:bg-m3-surface-high'
              }`}
            >
              {renderAvatar('w-11 h-11')}
            </button>

            <button
              type="button"
              onClick={onToggleDarkMode}
              aria-label={darkMode ? t.switchToLight : t.switchToDark}
              className="md:hidden m3-interactive w-11 h-11 rounded-full bg-m3-surface-container text-m3-on-surface flex items-center justify-center hover:bg-m3-surface-high focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-m3-primary"
            >
              {darkMode ? (
                <Sun className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Moon className="w-5 h-5" aria-hidden="true" />
              )}
            </button>

            {activeTab !== 'reminders' && (
              <button
                type="button"
                onClick={onOpenNewHabit}
                aria-label={t.newHabit}
                className="md:hidden m3-interactive inline-flex items-center justify-center w-11 h-11 rounded-full bg-m3-primary text-m3-on-primary hover:brightness-110 shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-m3-primary"
              >
                <Plus className="w-5 h-5" aria-hidden="true" />
              </button>
            )}
          </div>
        </header>

        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>

      {/* Mobile Fixed Bottom Navigation Bar */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 min-h-16 pb-[env(safe-area-inset-bottom)] glass-surface border-t border-m3-outline-variant px-2"
      >
        <div className="grid grid-cols-4 h-16 max-w-md mx-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className="m3-interactive flex flex-col items-center justify-center min-h-[44px] focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-m3-primary"
              >
                <span
                  className={`w-14 h-7 rounded-full flex items-center justify-center transition-colors ${
                    isActive
                      ? 'bg-m3-primary-container text-m3-on-primary-container'
                      : 'text-m3-on-surface-variant'
                  }`}
                >
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </span>
                <span
                  className={`text-[11px] leading-none mt-1 whitespace-nowrap ${
                    isActive
                      ? 'font-bold text-m3-on-surface'
                      : 'font-medium text-m3-on-surface-variant'
                  }`}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
};
