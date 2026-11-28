import React from 'react';
import { Check, Pencil, Plus, Trash2 } from 'lucide-react';
import type { Habit, HabitFilter, TimeOfDay } from '../types/tracker';
import type { TranslationDictionary } from '../i18n/translations';
import { interpolate, translateCategory } from '../i18n/i18n';
import {
  calculateHabitStreak,
  formatFriendlyTime,
  getHabitCountForDay,
  isHabitCompletedOnDay,
} from '../utils/trackerLogic';

interface HabitListProps {
  habits: Habit[];
  habitLogs: Record<string, Record<string, number>>;
  selectedDateKey: string;
  todayKey: string;
  filter: HabitFilter;
  locale: string;
  t: TranslationDictionary;
  onChangeFilter: (filter: HabitFilter) => void;
  onCheckInHabit: (habitId: string) => void;
  onEditHabit: (habit: Habit) => void;
  onDeleteHabit: (habitId: string) => void;
  onOpenNewHabit: () => void;
}

export const HabitList: React.FC<HabitListProps> = ({
  habits,
  habitLogs,
  selectedDateKey,
  todayKey,
  filter,
  locale,
  t,
  onChangeFilter,
  onCheckInHabit,
  onEditHabit,
  onDeleteHabit,
  onOpenNewHabit,
}) => {
  const timeGroups: Array<{ key: TimeOfDay; label: string }> = [
    { key: 'morning', label: t.morning },
    { key: 'afternoon', label: t.afternoon },
    { key: 'evening', label: t.evening },
  ];

  const completedCount = habits.filter((h) =>
    isHabitCompletedOnDay(h, habitLogs, selectedDateKey)
  ).length;
  const remainingCount = habits.length - completedCount;

  const filteredHabits = habits.filter((habit) => {
    const done = isHabitCompletedOnDay(habit, habitLogs, selectedDateKey);
    if (filter === 'completed') return done;
    if (filter === 'remaining') return !done;
    return true;
  });

  return (
    <section
      aria-label={t.dailyHabits}
      className="rounded-3xl glass-surface border border-m3-outline-variant p-5 sm:p-6"
    >
      {/* Header + M3 Segmented Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <div>
          <h2 className="font-display text-lg font-bold tracking-tight text-m3-on-surface">
            {t.dailyHabits}
          </h2>
          <p className="text-xs text-m3-on-surface-variant mt-0.5 tabular-nums">
            {interpolate(t.checkedInSummary, {
              done: completedCount,
              total: habits.length,
            })}
            <span aria-hidden="true" className="mx-1.5">
              ·
            </span>
            {t.tapToCheckIn}
          </p>
        </div>

        <div
          role="group"
          aria-label={t.dailyHabits}
          className="inline-flex items-center p-1 rounded-full bg-m3-surface-container self-start sm:self-auto"
        >
          {(
            [
              { id: 'all', label: `${t.filterAll} (${habits.length})` },
              { id: 'remaining', label: `${t.filterLeft} (${remainingCount})` },
              { id: 'completed', label: `${t.filterDone} (${completedCount})` },
            ] as const
          ).map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                aria-pressed={active}
                onClick={() => onChangeFilter(tab.id)}
                className={`m3-interactive min-h-[38px] px-3.5 rounded-full text-xs font-medium whitespace-nowrap shrink-0 tabular-nums focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-m3-primary ${
                  active
                    ? 'bg-m3-primary text-m3-on-primary shadow-xs'
                    : 'text-m3-on-surface-variant hover:text-m3-on-surface'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Empty States */}
      {habits.length === 0 ? (
        <div className="py-10 text-center">
          <p className="text-sm font-medium text-m3-on-surface">{t.noHabitsYet}</p>
          <p className="text-xs text-m3-on-surface-variant mt-1 mb-4">
            {t.noHabitsSubtitle}
          </p>
          <button
            type="button"
            onClick={onOpenNewHabit}
            className="m3-interactive inline-flex items-center gap-2 min-h-[44px] px-5 rounded-full bg-m3-primary text-m3-on-primary text-sm font-semibold hover:brightness-110"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>{t.addFirstHabit}</span>
          </button>
        </div>
      ) : filteredHabits.length === 0 ? (
        <div className="py-8 text-center">
          <p className="text-sm font-medium text-m3-on-surface">
            {filter === 'remaining' ? t.allHabitsDone : t.noCompletedHabits}
          </p>
          <button
            type="button"
            onClick={() => onChangeFilter('all')}
            className="m3-interactive mt-3 inline-flex items-center min-h-[44px] px-4 rounded-full bg-m3-surface-container text-m3-on-surface text-xs font-medium hover:bg-m3-surface-high"
          >
            {t.showAllHabits}
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {timeGroups.map((group) => {
            const items = filteredHabits.filter((h) => h.timeOfDay === group.key);
            if (items.length === 0) return null;

            return (
              <div key={group.key}>
                <h3 className="text-xs font-semibold text-m3-on-surface-variant mb-2.5 px-1">
                  {group.label}
                </h3>
                <ul className="space-y-2">
                  {items.map((habit) => {
                    const count = getHabitCountForDay(habitLogs, selectedDateKey, habit.id);
                    const done = count >= habit.targetCount;
                    const streak = calculateHabitStreak(habit, habitLogs, todayKey);
                    const isMultiStep = habit.targetCount > 1;

                    return (
                      <li
                        key={habit.id}
                        className={`flex items-center gap-2 rounded-2xl border transition-colors ${
                          done
                            ? 'bg-m3-primary-container/40 border-m3-primary/30'
                            : 'bg-m3-surface-low/65 border-m3-outline-variant/65 hover:bg-m3-surface-container/75'
                        }`}
                      >
                        {/* One-Tap Check-in Primary Row Button */}
                        <button
                          type="button"
                          onClick={() => onCheckInHabit(habit.id)}
                          aria-pressed={done}
                          aria-label={`${habit.name}${
                            isMultiStep ? ` (${count}/${habit.targetCount})` : ''
                          }`}
                          className="m3-interactive flex-1 flex items-center gap-3.5 px-3.5 py-3 min-h-[64px] text-left rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-m3-primary min-w-0"
                        >
                          {/* M3 Tactile Check Circle */}
                          <span
                            aria-hidden="true"
                            className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                              done
                                ? 'bg-m3-primary text-m3-on-primary'
                                : count > 0
                                  ? 'bg-m3-primary-container text-m3-on-primary-container border border-m3-primary/40'
                                  : 'bg-m3-surface-card border-2 border-m3-outline text-transparent'
                            }`}
                          >
                            {done ? (
                              <Check className="w-5 h-5 stroke-[2.5]" />
                            ) : isMultiStep && count > 0 ? (
                              <span className="text-xs font-bold tabular-nums text-m3-on-primary-container">
                                {count}/{habit.targetCount}
                              </span>
                            ) : (
                              <Check className="w-4 h-4 opacity-0" />
                            )}
                          </span>

                          {/* Habit Title & Unboxed Metadata */}
                          <div className="min-w-0 flex-1">
                            <div
                              className={`text-sm sm:text-[15px] font-semibold leading-snug line-clamp-2 ${
                                done
                                  ? 'text-m3-on-surface line-through decoration-m3-primary/60'
                                  : 'text-m3-on-surface'
                              }`}
                            >
                              {habit.name}
                            </div>
                            <div className="text-xs text-m3-on-surface-variant mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 tabular-nums">
                              <span className="whitespace-nowrap">
                                {translateCategory(habit.category, t)}
                              </span>
                              <span className="whitespace-nowrap">
                                <span aria-hidden="true" className="mr-2">
                                  ·
                                </span>
                                {streak}{' '}
                                {streak === 1 ? t.dayUnitSingular : t.dayUnitPlural}{' '}
                                {t.streakWord}
                              </span>
                              {habit.reminderTime && (
                                <span className="whitespace-nowrap">
                                  <span aria-hidden="true" className="mr-2">
                                    ·
                                  </span>
                                  {formatFriendlyTime(habit.reminderTime, locale)}
                                </span>
                              )}
                              {isMultiStep && (
                                <span className="font-medium text-m3-primary whitespace-nowrap">
                                  <span
                                    aria-hidden="true"
                                    className="mr-2 text-m3-on-surface-variant"
                                  >
                                    ·
                                  </span>
                                  {count}/{habit.targetCount} {habit.unitLabel || t.stepsWord}
                                </span>
                              )}
                            </div>
                          </div>
                        </button>

                        {/* Row Edit / Delete Controls */}
                        <div className="flex items-center pr-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => onEditHabit(habit)}
                            aria-label={`${t.editHabit}: ${habit.name}`}
                            className="m3-interactive w-11 h-11 rounded-full flex items-center justify-center text-m3-on-surface-variant hover:bg-m3-surface-high hover:text-m3-on-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-m3-primary"
                          >
                            <Pencil className="w-4 h-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteHabit(habit.id)}
                            aria-label={`${t.deleteAction}: ${habit.name}`}
                            className="m3-interactive w-11 h-11 rounded-full flex items-center justify-center text-m3-on-surface-variant hover:bg-m3-error-container hover:text-m3-on-error-container focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-m3-error"
                          >
                            <Trash2 className="w-4 h-4" aria-hidden="true" />
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
