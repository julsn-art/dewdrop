import React from 'react';
import {
  AlertTriangle,
  BellRing,
  CupSoda,
  Droplets,
  Plus,
  RotateCcw,
  ShieldAlert,
  SlidersHorizontal,
  Trash2,
} from 'lucide-react';
import type { HydrationEntry, VolumeUnit } from '../types/tracker';
import type { TranslationDictionary } from '../i18n/translations';
import { interpolate } from '../i18n/i18n';
import {
  formatFriendlyTime,
  formatQuickAddVolume,
  formatVolume,
  getHydrationRatio,
  type HydrationSafetyAssessment,
} from '../utils/trackerLogic';

interface HydrationWidgetProps {
  entries: HydrationEntry[];
  goalMl: number;
  unit: VolumeUnit;
  dateLabel: string;
  locale: string;
  t: TranslationDictionary;
  safety: HydrationSafetyAssessment;
  browserNotificationPermission: NotificationPermission | 'unsupported';
  compact?: boolean;
  onAddDrink: (amountMl: number, label: string) => void;
  onUndoLastDrink: () => void;
  onRemoveEntry: (entryId: string) => void;
  onOpenGoalModal: () => void;
  onEnableBrowserNotifications: () => void;
}

export const HydrationWidget: React.FC<HydrationWidgetProps> = ({
  entries,
  goalMl,
  unit,
  dateLabel,
  locale,
  t,
  safety,
  browserNotificationPermission,
  compact = false,
  onAddDrink,
  onUndoLastDrink,
  onRemoveEntry,
  onOpenGoalModal,
  onEnableBrowserNotifications,
}) => {
  const quickVessels = [
    { amountMl: 150, label: t.vesselSmallCup },
    { amountMl: 250, label: t.vesselWaterGlass },
    { amountMl: 500, label: t.vesselBottle },
    { amountMl: 750, label: t.vesselLargeFlask },
  ];

  const totalMl = entries.reduce((sum, e) => sum + e.amountMl, 0);
  const ratio = getHydrationRatio(totalMl, goalMl);
  const pct = Math.round(ratio * 100);
  const remainingMl = Math.max(0, goalMl - totalMl);
  const goalReached = totalMl >= goalMl;

  const waveY = 160 - Math.max(6, Math.round(ratio * 144));
  const isDanger = safety.level === 'danger';
  const isCaution = safety.level === 'caution';

  const getSafetyDetails = (): string => {
    const hourlyText = formatVolume(safety.lastHourMl, unit, locale);
    const totalText = formatVolume(safety.totalMl, unit, locale);
    if (safety.reasons.includes('hourly_danger')) {
      return interpolate(t.overhydrationHourlyDanger, { hourly: hourlyText });
    }
    if (safety.reasons.includes('daily_danger')) {
      return interpolate(t.overhydrationDailyDanger, { total: totalText });
    }
    if (safety.reasons.includes('hourly_caution')) {
      return interpolate(t.overhydrationHourlyCaution, { hourly: hourlyText });
    }
    return interpolate(t.overhydrationDailyCaution, { total: totalText });
  };

  return (
    <section
      aria-label={t.hydration}
      className="rounded-3xl glass-surface border border-m3-outline-variant p-5 sm:p-6 flex flex-col gap-5"
    >
      {/* Header Row */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-bold tracking-tight text-m3-on-surface">
            {t.hydration}
          </h2>
          <p className="text-xs text-m3-on-surface-variant mt-0.5 tabular-nums">
            {dateLabel}
            <span aria-hidden="true" className="mx-1.5">
              ·
            </span>
            {goalReached
              ? t.dailyGoalReached
              : interpolate(t.remainingVolume, {
                  vol: formatVolume(remainingMl, unit, locale),
                })}
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenGoalModal}
          aria-label={t.hydrationGoalAndCustom}
          className="m3-interactive inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 rounded-full bg-m3-surface-container text-m3-on-surface text-xs font-medium hover:bg-m3-surface-high whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-m3-secondary"
        >
          <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{t.goalAndCustom}</span>
        </button>
      </div>

      {/* Overhydration Medical Safety Warning Card */}
      {safety.level !== 'safe' && (
        <div
          role="alert"
          data-testid="overhydration-warning"
          className={`rounded-2xl border p-4 space-y-2.5 ${
            isDanger
              ? 'bg-m3-error-container border-m3-error/45 text-m3-on-error-container'
              : 'bg-m3-tertiary-container border-m3-tertiary/45 text-m3-on-tertiary-container'
          }`}
        >
          <div className="flex items-start gap-3">
            <div
              className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${
                isDanger
                  ? 'bg-m3-error text-white'
                  : 'bg-m3-tertiary text-m3-on-tertiary'
              }`}
            >
              {isDanger ? (
                <ShieldAlert className="w-5 h-5" aria-hidden="true" />
              ) : (
                <AlertTriangle className="w-5 h-5" aria-hidden="true" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-sm font-bold leading-snug">
                {isDanger ? t.overhydrationDangerTitle : t.overhydrationCautionTitle}
              </div>
              <p className="text-xs mt-1 leading-relaxed opacity-95">
                {getSafetyDetails()}
              </p>
              <p className="text-xs mt-1 leading-relaxed font-medium">
                {t.overhydrationAdvice}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-0.5 pl-12">
            {browserNotificationPermission === 'default' && (
              <button
                type="button"
                onClick={onEnableBrowserNotifications}
                className="m3-interactive inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-full bg-m3-surface-card border border-current/25 text-xs font-semibold hover:opacity-90 whitespace-nowrap"
              >
                <BellRing className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.enableSafetyAlerts}</span>
              </button>
            )}
            {browserNotificationPermission === 'granted' && (
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold opacity-85">
                <BellRing className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.safetyAlertsActive}</span>
              </span>
            )}
          </div>
        </div>
      )}

      {/* Interactive Hydration Vessel & Live Counter */}
      <div className="flex items-center gap-5 sm:gap-6">
        <div
          className={`relative w-28 h-36 sm:w-32 sm:h-40 rounded-3xl bg-m3-surface-low border overflow-hidden shrink-0 ${
            isDanger
              ? 'border-m3-error/60'
              : isCaution
                ? 'border-m3-tertiary/60'
                : 'border-m3-outline-variant'
          }`}
          role="progressbar"
          aria-label={t.hydration}
          aria-valuenow={pct}
          aria-valuemin={0}
          aria-valuemax={100}
          data-testid="hydration-vessel"
        >
          <svg
            viewBox="0 0 120 160"
            preserveAspectRatio="none"
            className="w-full h-full block"
            aria-hidden="true"
          >
            <line x1="8" y1="40" x2="18" y2="40" stroke="currentColor" strokeWidth="1.5" className="text-m3-outline-variant" />
            <line x1="8" y1="80" x2="22" y2="80" stroke="currentColor" strokeWidth="1.5" className="text-m3-outline-variant" />
            <line x1="8" y1="120" x2="18" y2="120" stroke="currentColor" strokeWidth="1.5" className="text-m3-outline-variant" />

            <path
              d={`M 0 ${waveY + 4} Q 30 ${waveY - 6}, 60 ${waveY + 4} T 120 ${waveY + 4} L 120 160 L 0 160 Z`}
              fillOpacity={0.32}
              className={`transition-colors duration-300 ease-out ${
                isDanger
                  ? 'fill-m3-error'
                  : isCaution
                    ? 'fill-m3-tertiary'
                    : 'fill-m3-secondary'
              }`}
            />
            <path
              d={`M 0 ${waveY} Q 30 ${waveY + 8}, 60 ${waveY} T 120 ${waveY} L 120 160 L 0 160 Z`}
              fillOpacity={0.88}
              className={`transition-colors duration-300 ease-out ${
                isDanger
                  ? 'fill-m3-error'
                  : isCaution
                    ? 'fill-m3-tertiary'
                    : 'fill-m3-secondary'
              }`}
            />
          </svg>
          <div
            className={`absolute inset-x-0 flex flex-col items-center pointer-events-none transition-all duration-300 ${
              ratio >= 0.65 ? 'bottom-5' : 'top-5'
            }`}
          >
            <span
              className={`font-display text-2xl font-extrabold tabular-nums ${
                ratio >= 0.65
                  ? isDanger
                    ? 'text-white'
                    : isCaution
                      ? 'text-m3-on-tertiary'
                      : 'text-m3-on-secondary'
                  : 'text-m3-on-surface'
              }`}
            >
              {pct}%
            </span>
          </div>
        </div>

        <div className="flex-1 min-w-0">
          <div className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-m3-on-surface tabular-nums">
            {formatVolume(totalMl, unit, locale)}
          </div>
          <div className="text-sm text-m3-on-surface-variant mt-1 tabular-nums">
            {interpolate(t.ofDailyTarget, {
              goal: formatVolume(goalMl, unit, locale),
            })}
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onUndoLastDrink}
              disabled={entries.length === 0}
              aria-label={t.undoLast}
              className="m3-interactive inline-flex items-center gap-1.5 min-h-[44px] px-3.5 rounded-full border border-m3-outline-variant text-xs font-medium text-m3-on-surface hover:bg-m3-surface-low disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-m3-secondary"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.undoLast}</span>
            </button>
            <button
              type="button"
              onClick={onOpenGoalModal}
              aria-label={t.customDrink}
              className="m3-interactive inline-flex items-center gap-1.5 min-h-[44px] px-3.5 rounded-full bg-m3-secondary-container text-m3-on-secondary-container text-xs font-semibold hover:brightness-95 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-m3-secondary"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.customDrink}</span>
            </button>
          </div>
        </div>
      </div>

      {/* One-Tap Quick-Log Buttons */}
      <div>
        <div className="text-xs font-medium text-m3-on-surface-variant mb-2.5">
          {t.oneTapLog}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4 gap-2">
          {quickVessels.map((vessel) => (
            <button
              key={vessel.amountMl}
              type="button"
              onClick={() => onAddDrink(vessel.amountMl, vessel.label)}
              aria-label={`${formatQuickAddVolume(vessel.amountMl, unit, locale)} ${vessel.label}`}
              className="m3-interactive flex flex-col items-start justify-center min-h-[58px] px-3.5 py-2.5 rounded-2xl bg-m3-secondary-container hover:bg-m3-secondary/20 border border-m3-secondary/15 text-m3-on-secondary-container text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-m3-secondary"
            >
              <span className="text-sm font-bold tabular-nums whitespace-nowrap">
                {formatQuickAddVolume(vessel.amountMl, unit, locale)}
              </span>
              <span className="text-[11px] opacity-80 truncate max-w-full">
                {vessel.label}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Intake History List */}
      <div className="pt-1 border-t border-m3-outline-variant">
        <div className="flex items-center justify-between mb-2.5 pt-2">
          <h3 className="text-xs font-semibold text-m3-on-surface-variant">
            {interpolate(t.loggedDrinks, { count: entries.length })}
          </h3>
        </div>

        {entries.length === 0 ? (
          <div className="py-5 text-center text-sm text-m3-on-surface-variant">
            <Droplets className="w-5 h-5 mx-auto mb-1.5 opacity-55" aria-hidden="true" />
            {t.noDrinksLogged}
          </div>
        ) : (
          <ul className="divide-y divide-m3-outline-variant/60">
            {(compact ? entries.slice(-4).reverse() : [...entries].reverse()).map((entry) => (
              <li
                key={entry.id}
                className="flex items-center justify-between gap-3 py-2 min-h-[48px]"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-full bg-m3-secondary-container text-m3-on-secondary-container flex items-center justify-center shrink-0">
                    <CupSoda className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-m3-on-surface truncate">
                      {entry.label}
                    </div>
                    <div className="text-xs text-m3-on-surface-variant tabular-nums">
                      {formatFriendlyTime(entry.timestamp, locale)}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-sm font-semibold tabular-nums text-m3-secondary">
                    {formatQuickAddVolume(entry.amountMl, unit, locale)}
                  </span>
                  <button
                    type="button"
                    onClick={() => onRemoveEntry(entry.id)}
                    aria-label={`${entry.label} (${formatVolume(entry.amountMl, unit, locale)})`}
                    className="m3-interactive w-11 h-11 rounded-full flex items-center justify-center text-m3-on-surface-variant hover:bg-m3-error-container hover:text-m3-on-error-container focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-m3-error"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
};
