import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import type { Habit, HabitCategory, TimeOfDay } from '../types/tracker';
import type { TranslationDictionary } from '../i18n/translations';
import { translateCategory } from '../i18n/i18n';
import { validateHabitInput } from '../utils/trackerLogic';

interface HabitModalProps {
  open: boolean;
  editingHabit: Habit | null;
  t: TranslationDictionary;
  onClose: () => void;
  onSave: (
    payload: {
      name: string;
      category: HabitCategory;
      timeOfDay: TimeOfDay;
      targetCount: number;
      unitLabel?: string;
      reminderTime?: string;
    },
    existingId?: string
  ) => void;
}

const CATEGORIES: HabitCategory[] = ['Wellness', 'Movement', 'Focus', 'Nutrition', 'Sleep'];

export const HabitModal: React.FC<HabitModalProps> = ({
  open,
  editingHabit,
  t,
  onClose,
  onSave,
}) => {
  const [name, setName] = useState('');
  const [category, setCategory] = useState<HabitCategory>('Wellness');
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>('morning');
  const [targetCount, setTargetCount] = useState(1);
  const [unitLabel, setUnitLabel] = useState('');
  const [reminderTime, setReminderTime] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!open) return;
    if (editingHabit) {
      setName(editingHabit.name);
      setCategory(editingHabit.category);
      setTimeOfDay(editingHabit.timeOfDay);
      setTargetCount(editingHabit.targetCount);
      setUnitLabel(editingHabit.unitLabel ?? '');
      setReminderTime(editingHabit.reminderTime ?? '');
    } else {
      setName('');
      setCategory('Wellness');
      setTimeOfDay('morning');
      setTargetCount(1);
      setUnitLabel('');
      setReminderTime('08:00');
    }
    setErrors({});
  }, [open, editingHabit]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const timeOptions: Array<{ value: TimeOfDay; label: string }> = [
    { value: 'morning', label: t.morning },
    { value: 'afternoon', label: t.afternoon },
    { value: 'evening', label: t.evening },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateHabitInput({
      name,
      category,
      timeOfDay,
      targetCount,
      reminderTime,
    });
    if (!validation.valid) {
      const mapped: Record<string, string> = {};
      if (validation.errors.name) {
        mapped.name = name.trim().length > 60 ? t.errHabitNameMax : t.errEnterHabitName;
      }
      if (validation.errors.targetCount) mapped.targetCount = t.errTargetRange;
      if (validation.errors.reminderTime) mapped.reminderTime = t.errValidTime;
      setErrors(mapped);
      return;
    }

    onSave(
      {
        name: name.trim(),
        category,
        timeOfDay,
        targetCount,
        unitLabel: targetCount > 1 ? unitLabel.trim() || t.stepsWord : undefined,
        reminderTime: reminderTime.trim() || undefined,
      },
      editingHabit?.id
    );
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="habit-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl bg-white/95 dark:bg-[#0b0f17]/95 backdrop-blur-2xl border border-m3-outline-variant p-5 sm:p-6 max-h-[90vh] overflow-y-auto shadow-2xl">
        <div
          className="w-10 h-1.5 rounded-full bg-m3-outline-variant mx-auto mb-4 sm:hidden"
          aria-hidden="true"
        />

        <div className="flex items-center justify-between gap-3 mb-5">
          <h2
            id="habit-modal-title"
            className="font-display text-lg font-bold text-m3-on-surface"
          >
            {editingHabit ? t.editHabit : t.newDailyHabit}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="m3-interactive w-11 h-11 rounded-full flex items-center justify-center text-m3-on-surface-variant hover:bg-m3-surface-container"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <label
              htmlFor="habit-name-input"
              className="block text-xs font-semibold text-m3-on-surface-variant mb-1.5"
            >
              {t.habitNameLabel}
            </label>
            <input
              id="habit-name-input"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (errors.name) setErrors((prev) => ({ ...prev, name: '' }));
              }}
              placeholder={t.habitNamePlaceholder}
              className="w-full min-h-[46px] rounded-2xl bg-m3-surface-low border border-m3-outline-variant px-4 text-sm text-m3-on-surface focus:outline-none focus:border-m3-primary"
            />
            {errors.name && (
              <p role="alert" className="text-xs font-medium text-m3-error mt-1.5">
                {errors.name}
              </p>
            )}
          </div>

          <div>
            <span className="block text-xs font-semibold text-m3-on-surface-variant mb-2">
              {t.timeOfDayLabel}
            </span>
            <div className="grid grid-cols-3 gap-2" role="group" aria-label={t.timeOfDayLabel}>
              {timeOptions.map((opt) => {
                const active = timeOfDay === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setTimeOfDay(opt.value)}
                    className={`m3-interactive min-h-[44px] rounded-2xl text-xs font-semibold ${
                      active
                        ? 'bg-m3-primary text-m3-on-primary'
                        : 'bg-m3-surface-low text-m3-on-surface hover:bg-m3-surface-container'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="habit-category-select"
                className="block text-xs font-semibold text-m3-on-surface-variant mb-1.5"
              >
                {t.categoryLabel}
              </label>
              <select
                id="habit-category-select"
                value={category}
                onChange={(e) => setCategory(e.target.value as HabitCategory)}
                className="w-full min-h-[46px] rounded-2xl bg-m3-surface-low border border-m3-outline-variant px-3.5 text-sm font-medium text-m3-on-surface focus:outline-none focus:border-m3-primary"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {translateCategory(cat, t)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="habit-reminder-time"
                className="block text-xs font-semibold text-m3-on-surface-variant mb-1.5"
              >
                {t.reminderOptionalLabel}
              </label>
              <input
                id="habit-reminder-time"
                type="time"
                value={reminderTime}
                onChange={(e) => setReminderTime(e.target.value)}
                className="w-full min-h-[46px] rounded-2xl bg-m3-surface-low border border-m3-outline-variant px-3.5 text-sm font-medium tabular-nums text-m3-on-surface focus:outline-none focus:border-m3-primary"
              />
              {errors.reminderTime && (
                <p role="alert" className="text-xs text-m3-error mt-1">
                  {errors.reminderTime}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="habit-target-count"
                className="block text-xs font-semibold text-m3-on-surface-variant mb-1.5"
              >
                {t.dailyCheckInsLabel}
              </label>
              <input
                id="habit-target-count"
                type="number"
                min={1}
                max={12}
                value={targetCount}
                onChange={(e) => setTargetCount(Number(e.target.value))}
                className="w-full min-h-[46px] rounded-2xl bg-m3-surface-low border border-m3-outline-variant px-4 text-sm font-medium tabular-nums text-m3-on-surface focus:outline-none focus:border-m3-primary"
              />
              {errors.targetCount && (
                <p role="alert" className="text-xs text-m3-error mt-1">
                  {errors.targetCount}
                </p>
              )}
            </div>

            {targetCount > 1 && (
              <div>
                <label
                  htmlFor="habit-unit-label"
                  className="block text-xs font-semibold text-m3-on-surface-variant mb-1.5"
                >
                  {t.stepLabel}
                </label>
                <input
                  id="habit-unit-label"
                  type="text"
                  value={unitLabel}
                  onChange={(e) => setUnitLabel(e.target.value)}
                  placeholder={t.stepLabelPlaceholder}
                  className="w-full min-h-[46px] rounded-2xl bg-m3-surface-low border border-m3-outline-variant px-4 text-sm text-m3-on-surface focus:outline-none focus:border-m3-primary"
                />
              </div>
            )}
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3">
            <button
              type="button"
              onClick={onClose}
              className="m3-interactive min-h-[44px] px-5 rounded-full text-sm font-medium text-m3-on-surface-variant hover:bg-m3-surface-container"
            >
              {t.cancel}
            </button>
            <button
              type="submit"
              className="m3-interactive min-h-[44px] px-6 rounded-full bg-m3-primary text-m3-on-primary text-sm font-semibold hover:brightness-110"
            >
              {editingHabit ? t.saveChanges : t.createHabit}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
