import React from 'react';
import { Flame } from 'lucide-react';
import type { DaySummary } from '../types/tracker';
import type { TranslationDictionary } from '../i18n/translations';
import { interpolate } from '../i18n/i18n';
import { DualStreakRing } from './StreakRing';

interface WeeklyStreakStripProps {
  summaries: DaySummary[];
  selectedDateKey: string;
  overallStreak: number;
  t: TranslationDictionary;
  onSelectDate: (dateKey: string) => void;
}

export const WeeklyStreakStrip: React.FC<WeeklyStreakStripProps> = ({
  summaries,
  selectedDateKey,
  overallStreak,
  t,
  onSelectDate,
}) => {
  const activeDay =
    summaries.find((d) => d.dateKey === selectedDateKey) ?? summaries[summaries.length - 1];

  return (
    <section
      aria-label={t.weeklyStreakRings}
      className="rounded-3xl glass-surface border border-m3-outline-variant p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-3 mb-5">
        <div>
          <h2 className="font-display text-lg font-bold tracking-tight text-m3-on-surface">
            {t.weeklyStreakRings}
          </h2>
          <p className="text-xs text-m3-on-surface-variant mt-0.5 tabular-nums">
            {interpolate(t.outerRingHabits, {
              pct: Math.round((activeDay?.habitRatio ?? 0) * 100),
            })}
            <span aria-hidden="true" className="mx-1.5">
              ·
            </span>
            {interpolate(t.innerRingWater, {
              pct: Math.round((activeDay?.hydrationRatio ?? 0) * 100),
            })}
          </p>
        </div>

        <div className="flex items-center gap-1.5 text-sm font-semibold text-m3-tertiary tabular-nums">
          <Flame className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{interpolate(t.dayStreakLabel, { count: overallStreak })}</span>
        </div>
      </div>

      <div
        role="tablist"
        aria-label={t.weeklyStreakRings}
        className="grid grid-cols-7 gap-1.5 sm:gap-2.5"
      >
        {summaries.map((day) => {
          const isSelected = day.dateKey === selectedDateKey;
          const habitPct = Math.round(day.habitRatio * 100);
          const waterPct = Math.round(day.hydrationRatio * 100);
          return (
            <button
              key={day.dateKey}
              type="button"
              role="tab"
              aria-selected={isSelected}
              aria-label={`${day.weekdayShort} ${day.dayNumber}${day.isToday ? ` (${t.today})` : ''}: ${habitPct}% / ${waterPct}%`}
              onClick={() => onSelectDate(day.dateKey)}
              className={`m3-interactive flex flex-col items-center justify-center rounded-2xl py-2.5 px-1 min-h-[86px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-m3-primary ${
                isSelected
                  ? 'bg-m3-primary-container/75 text-m3-on-primary-container ring-1 ring-m3-primary/40'
                  : 'bg-m3-surface-low/70 text-m3-on-surface hover:bg-m3-surface-container'
              }`}
            >
              <span
                className={`text-[11px] font-medium leading-none mb-2 ${
                  isSelected
                    ? 'text-m3-on-primary-container font-semibold'
                    : 'text-m3-on-surface-variant'
                }`}
              >
                {day.isToday ? t.today : day.weekdayShort}
              </span>

              <DualStreakRing
                habitRatio={day.habitRatio}
                hydrationRatio={day.hydrationRatio}
                size={40}
                strokeWidth={3.5}
                centerLabel={String(day.dayNumber)}
              />
            </button>
          );
        })}
      </div>
    </section>
  );
};
