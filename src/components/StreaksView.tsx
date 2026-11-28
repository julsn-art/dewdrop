import React from 'react';
import { Award, Check, Droplets, Flame, TrendingUp } from 'lucide-react';
import type { DaySummary, Habit, VolumeUnit } from '../types/tracker';
import type { TranslationDictionary } from '../i18n/translations';
import { interpolate, translateCategory } from '../i18n/i18n';
import {
  calculateHabitStreak,
  formatVolume,
  isHabitCompletedOnDay,
} from '../utils/trackerLogic';
import { DualStreakRing, SingleRing } from './StreakRing';

interface StreaksViewProps {
  habits: Habit[];
  habitLogs: Record<string, Record<string, number>>;
  weeklySummaries: DaySummary[];
  overallStreak: number;
  hydrationGoalMl: number;
  volumeUnit: VolumeUnit;
  todayKey: string;
  locale: string;
  t: TranslationDictionary;
  onSelectDateAndGoToday: (dateKey: string) => void;
}

export const StreaksView: React.FC<StreaksViewProps> = ({
  habits,
  habitLogs,
  weeklySummaries,
  overallStreak,
  hydrationGoalMl,
  volumeUnit,
  todayKey,
  locale,
  t,
  onSelectDateAndGoToday,
}) => {
  const avgHabitPct = Math.round(
    (weeklySummaries.reduce((sum, d) => sum + d.habitRatio, 0) /
      Math.max(1, weeklySummaries.length)) *
      100
  );
  const avgHydrationMl = Math.round(
    weeklySummaries.reduce((sum, d) => sum + d.hydrationMl, 0) /
      Math.max(1, weeklySummaries.length)
  );
  const goalDaysMet = weeklySummaries.filter((d) => d.hydrationRatio >= 1).length;
  const maxBarMl = Math.max(
    hydrationGoalMl * 1.15,
    ...weeklySummaries.map((d) => d.hydrationMl)
  );

  return (
    <div className="space-y-6">
      {/* 4-Column Summary Strip */}
      <section
        aria-label={t.weeklyStreaksTitle}
        className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4"
      >
        <div className="rounded-3xl glass-surface border border-m3-outline-variant p-4 sm:p-5">
          <div className="flex items-center justify-between text-m3-tertiary mb-2">
            <span className="text-xs font-medium text-m3-on-surface-variant">
              {t.activeStreak}
            </span>
            <Flame className="w-4 h-4" aria-hidden="true" />
          </div>
          <div className="font-display text-2xl sm:text-3xl font-extrabold tabular-nums text-m3-on-surface">
            {overallStreak} {overallStreak === 1 ? t.dayUnitSingular : t.dayUnitPlural}
          </div>
          <p className="text-xs text-m3-on-surface-variant mt-1">
            {t.streakCriteria}
          </p>
        </div>

        <div className="rounded-3xl glass-surface border border-m3-outline-variant p-4 sm:p-5">
          <div className="flex items-center justify-between text-m3-primary mb-2">
            <span className="text-xs font-medium text-m3-on-surface-variant">
              {t.sevenDayHabitRate}
            </span>
            <TrendingUp className="w-4 h-4" aria-hidden="true" />
          </div>
          <div className="font-display text-2xl sm:text-3xl font-extrabold tabular-nums text-m3-on-surface">
            {avgHabitPct}%
          </div>
          <p className="text-xs text-m3-on-surface-variant mt-1">
            {t.dailyCompletionAvg}
          </p>
        </div>

        <div className="rounded-3xl glass-surface border border-m3-outline-variant p-4 sm:p-5">
          <div className="flex items-center justify-between text-m3-secondary mb-2">
            <span className="text-xs font-medium text-m3-on-surface-variant">
              {t.avgDailyWater}
            </span>
            <Droplets className="w-4 h-4" aria-hidden="true" />
          </div>
          <div className="font-display text-2xl sm:text-3xl font-extrabold tabular-nums text-m3-on-surface">
            {formatVolume(avgHydrationMl, volumeUnit, locale)}
          </div>
          <p className="text-xs text-m3-on-surface-variant mt-1 tabular-nums">
            {interpolate(t.hydrationGoalSubtitle, {
              goal: formatVolume(hydrationGoalMl, volumeUnit, locale),
            })}
          </p>
        </div>

        <div className="rounded-3xl glass-surface border border-m3-outline-variant p-4 sm:p-5">
          <div className="flex items-center justify-between text-m3-primary mb-2">
            <span className="text-xs font-medium text-m3-on-surface-variant">
              {t.hydrationGoalsHit}
            </span>
            <Award className="w-4 h-4" aria-hidden="true" />
          </div>
          <div className="font-display text-2xl sm:text-3xl font-extrabold tabular-nums text-m3-on-surface">
            {goalDaysMet} / 7
          </div>
          <p className="text-xs text-m3-on-surface-variant mt-1">
            {t.fullHydrationRings}
          </p>
        </div>
      </section>

      {/* Main 2-Column Split: Weekly Rings & Hydration Volume */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-6">
          <section
            aria-label={t.dualRingBreakdown}
            className="rounded-3xl glass-surface border border-m3-outline-variant p-5 sm:p-6"
          >
            <h2 className="font-display text-lg font-bold text-m3-on-surface">
              {t.dualRingBreakdown}
            </h2>
            <p className="text-xs text-m3-on-surface-variant mt-0.5 mb-5">
              {t.tapDayToInspect}
            </p>

            <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
              {weeklySummaries.map((day) => (
                <button
                  key={day.dateKey}
                  type="button"
                  onClick={() => onSelectDateAndGoToday(day.dateKey)}
                  aria-label={`${day.weekdayShort} ${day.dayNumber}: ${day.habitsCompleted}/${day.habitsTotal}, ${formatVolume(day.hydrationMl, volumeUnit, locale)}`}
                  className="m3-interactive flex flex-col items-center rounded-2xl py-3 px-1 bg-m3-surface-low/75 hover:bg-m3-surface-container focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-m3-primary"
                >
                  <span className="text-[11px] font-semibold text-m3-on-surface-variant mb-2">
                    {day.isToday ? t.today : day.weekdayShort}
                  </span>
                  <DualStreakRing
                    habitRatio={day.habitRatio}
                    hydrationRatio={day.hydrationRatio}
                    size={50}
                    strokeWidth={4}
                    centerLabel={String(day.dayNumber)}
                  />
                  <span className="text-[11px] font-semibold tabular-nums text-m3-primary mt-2 leading-tight">
                    {Math.round(day.habitRatio * 100)}%
                  </span>
                  <span className="text-[10px] font-medium tabular-nums text-m3-secondary leading-tight">
                    {Math.round(day.hydrationRatio * 100)}%
                  </span>
                </button>
              ))}
            </div>
          </section>

          {/* Per-Habit Weekly Ring Matrix */}
          <section
            aria-label={t.habitConsistency}
            className="rounded-3xl glass-surface border border-m3-outline-variant p-5 sm:p-6"
          >
            <div className="flex items-baseline justify-between gap-3 mb-4">
              <div>
                <h2 className="font-display text-lg font-bold text-m3-on-surface">
                  {t.habitConsistency}
                </h2>
                <p className="text-xs text-m3-on-surface-variant mt-0.5">
                  {t.completionLast7Days}
                </p>
              </div>
            </div>

            {habits.length === 0 ? (
              <p className="text-sm text-m3-on-surface-variant py-6 text-center">
                {t.addHabitsForStreaks}
              </p>
            ) : (
              <div className="divide-y divide-m3-outline-variant/60">
                {habits.map((habit) => {
                  const completedDays = weeklySummaries.filter((d) =>
                    isHabitCompletedOnDay(habit, habitLogs, d.dateKey)
                  ).length;
                  const streak = calculateHabitStreak(habit, habitLogs, todayKey);
                  const ratio = completedDays / 7;

                  return (
                    <div
                      key={habit.id}
                      className="py-3.5 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <SingleRing
                          ratio={ratio}
                          size={42}
                          strokeWidth={4}
                          label={`${completedDays}/7`}
                        />
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-m3-on-surface truncate">
                            {habit.name}
                          </div>
                          <div className="text-xs text-m3-on-surface-variant tabular-nums">
                            {translateCategory(habit.category, t)}
                            <span aria-hidden="true" className="mx-1.5">
                              ·
                            </span>
                            {interpolate(t.dayStreakLabel, { count: streak })}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {weeklySummaries.map((d) => {
                          const done = isHabitCompletedOnDay(habit, habitLogs, d.dateKey);
                          return (
                            <div
                              key={d.dateKey}
                              title={`${d.weekdayShort} ${d.dayNumber}`}
                              className={`w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-semibold ${
                                done
                                  ? 'bg-m3-primary text-m3-on-primary'
                                  : 'bg-m3-surface-container text-m3-on-surface-variant'
                              }`}
                            >
                              {done ? (
                                <Check className="w-3.5 h-3.5 stroke-[2.5]" aria-hidden="true" />
                              ) : (
                                <span>{d.weekdayLetter}</span>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        {/* Right: 7-Day Hydration Volume Bars */}
        <section
          aria-label={t.hydrationVolume}
          className="lg:col-span-5 rounded-3xl glass-surface border border-m3-outline-variant p-5 sm:p-6"
        >
          <div className="flex items-baseline justify-between gap-2 mb-4">
            <div>
              <h2 className="font-display text-lg font-bold text-m3-on-surface">
                {t.hydrationVolume}
              </h2>
              <p className="text-xs text-m3-on-surface-variant mt-0.5 tabular-nums">
                {interpolate(t.dashedLineGoal, {
                  goal: formatVolume(hydrationGoalMl, volumeUnit, locale),
                })}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-2 mb-2">
            {weeklySummaries.map((day) => (
              <span
                key={`lbl-${day.dateKey}`}
                className="text-center text-[11px] font-medium tabular-nums text-m3-on-surface-variant"
              >
                {volumeUnit === 'ml'
                  ? `${(day.hydrationMl / 1000).toFixed(1)}L`
                  : formatVolume(day.hydrationMl, 'oz', locale).replace(' oz', '')}
              </span>
            ))}
          </div>

          <div className="relative h-44 grid grid-cols-7 gap-2 items-end">
            <div
              aria-hidden="true"
              className="absolute left-0 right-0 border-t-2 border-dashed border-m3-secondary/55 pointer-events-none z-10"
              style={{
                bottom: `${Math.min(98, Math.round((hydrationGoalMl / maxBarMl) * 100))}%`,
              }}
            />

            {weeklySummaries.map((day) => {
              const heightPct = Math.max(
                4,
                Math.min(100, Math.round((day.hydrationMl / maxBarMl) * 100))
              );
              const metGoal = day.hydrationMl >= hydrationGoalMl;
              return (
                <div
                  key={day.dateKey}
                  className="h-full flex items-end justify-center"
                >
                  <div
                    className={`w-full max-w-[34px] rounded-t-xl transition-all duration-300 ${
                      metGoal ? 'bg-m3-secondary' : 'bg-m3-secondary-container'
                    }`}
                    style={{ height: `${heightPct}%` }}
                    title={`${day.weekdayShort}: ${formatVolume(day.hydrationMl, volumeUnit, locale)}`}
                  />
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-7 gap-2 mt-2.5">
            {weeklySummaries.map((day) => (
              <span
                key={`day-${day.dateKey}`}
                className={`text-center text-xs font-medium ${
                  day.isToday
                    ? 'font-bold text-m3-on-surface'
                    : 'text-m3-on-surface-variant'
                }`}
              >
                {day.isToday ? t.now : day.weekdayShort}
              </span>
            ))}
          </div>

          <div className="mt-4 pt-4 border-t border-m3-outline-variant/60 space-y-2 text-xs text-m3-on-surface-variant">
            <div className="flex items-center justify-between tabular-nums">
              <span>{t.weeklyTotalLogged}</span>
              <span className="font-semibold text-m3-on-surface">
                {formatVolume(
                  weeklySummaries.reduce((sum, d) => sum + d.hydrationMl, 0),
                  volumeUnit,
                  locale
                )}
              </span>
            </div>
            <div className="flex items-center justify-between tabular-nums">
              <span>{t.highestHydrationDay}</span>
              <span className="font-semibold text-m3-on-surface">
                {formatVolume(
                  Math.max(...weeklySummaries.map((d) => d.hydrationMl)),
                  volumeUnit,
                  locale
                )}
              </span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
