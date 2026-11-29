import React, { useEffect, useMemo, useState } from 'react';
import { Bell, Clock, Pencil, Plus, Send, Trash2, X } from 'lucide-react';
import type {
  Habit,
  HydrationScheduleConfig,
  ReminderRule,
} from '../types/tracker';
import type { TranslationDictionary } from '../i18n/translations';
import { interpolate } from '../i18n/i18n';
import {
  computeIntervalSchedule,
  formatDaysSummary,
  formatFriendlyTime,
  validateReminderInput,
} from '../utils/trackerLogic';

interface RemindersViewProps {
  hydrationSchedule: HydrationScheduleConfig;
  reminders: ReminderRule[];
  habits: Habit[];
  locale: string;
  t: TranslationDictionary;
  onUpdateHydrationSchedule: (next: HydrationScheduleConfig) => void;
  onToggleReminder: (id: string) => void;
  onSaveReminder: (rule: Omit<ReminderRule, 'id'>, existingId?: string) => void;
  onDeleteReminder: (id: string) => void;
  notificationPermission?: NotificationPermission | 'unsupported';
  onEnableNotifications?: () => void;
  onTriggerTestNotification: (title: string, body: string) => void;
}

const SOUND_OPTIONS = [
  'Soft Water Chime',
  'Bamboo Bell',
  'Gentle Pulse',
  'Vibrate Only',
];

const M3Switch: React.FC<{
  checked: boolean;
  label: string;
  onChange: () => void;
}> = ({ checked, label, onChange }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={label}
    onClick={onChange}
    className={`m3-interactive relative inline-flex items-center w-[52px] h-8 rounded-full border-2 shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-m3-primary ${
      checked
        ? 'bg-m3-primary border-m3-primary'
        : 'bg-m3-surface-high border-m3-outline'
    }`}
  >
    <span
      aria-hidden="true"
      className={`block rounded-full transition-transform duration-150 ${
        checked
          ? 'w-5 h-5 bg-m3-on-primary translate-x-[24px]'
          : 'w-4 h-4 bg-m3-outline translate-x-[5px]'
      }`}
    />
  </button>
);

export const RemindersView: React.FC<RemindersViewProps> = ({
  hydrationSchedule,
  reminders,
  habits,
  locale,
  t,
  onUpdateHydrationSchedule,
  onToggleReminder,
  onSaveReminder,
  onDeleteReminder,
  notificationPermission,
  onEnableNotifications,
  onTriggerTestNotification,
}) => {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingRule, setEditingRule] = useState<ReminderRule | null>(null);

  const [title, setTitle] = useState('');
  const [time, setTime] = useState('09:00');
  const [type, setType] = useState<'habit' | 'hydration'>('habit');
  const [habitId, setHabitId] = useState<string>('');
  const [daysOfWeek, setDaysOfWeek] = useState<number[]>([0, 1, 2, 3, 4, 5, 6]);
  const [note, setNote] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!modalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setModalOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modalOpen]);

  const weekdays = useMemo(() => {
    // 2026-11-22 is a Sunday (index 0)
    return [0, 1, 2, 3, 4, 5, 6].map((idx) => {
      const dt = new Date(2026, 10, 22 + idx, 12, 0, 0);
      const name = dt.toLocaleDateString(locale, { weekday: 'long' });
      const short = dt.toLocaleDateString(locale, { weekday: 'narrow' });
      return { idx, short, name };
    });
  }, [locale]);

  const intervalOptions: Array<{ value: 45 | 60 | 90 | 120; label: string }> = [
    { value: 45, label: interpolate(t.minShort, { n: 45 }) },
    { value: 60, label: interpolate(t.minShort, { n: 60 }) },
    { value: 90, label: interpolate(t.minShort, { n: 90 }) },
    { value: 120, label: interpolate(t.hrsShort, { n: 2 }) },
  ];

  const daysLabels = {
    noDaysSelected: t.noDaysSelected,
    everyDay: t.everyDay,
    weekdaysLabel: t.weekdaysLabel,
    weekendsLabel: t.weekendsLabel,
    locale,
  };

  const computedSlots = computeIntervalSchedule(hydrationSchedule);
  const windowInvalid =
    hydrationSchedule.enabled &&
    hydrationSchedule.daysOfWeek.length > 0 &&
    computedSlots.length === 0;

  const toggleScheduleDay = (dayIdx: number) => {
    const exists = hydrationSchedule.daysOfWeek.includes(dayIdx);
    const nextDays = exists
      ? hydrationSchedule.daysOfWeek.filter((d) => d !== dayIdx)
      : [...hydrationSchedule.daysOfWeek, dayIdx].sort((a, b) => a - b);
    onUpdateHydrationSchedule({ ...hydrationSchedule, daysOfWeek: nextDays });
  };

  const openNewReminderModal = () => {
    setEditingRule(null);
    setTitle('');
    setTime('15:30');
    setType('habit');
    setHabitId(habits[0]?.id ?? '');
    setDaysOfWeek([0, 1, 2, 3, 4, 5, 6]);
    setNote('');
    setErrors({});
    setModalOpen(true);
  };

  const openEditReminderModal = (rule: ReminderRule) => {
    setEditingRule(rule);
    setTitle(rule.title);
    setTime(rule.time);
    setType(rule.type);
    setHabitId(rule.habitId ?? '');
    setDaysOfWeek([...rule.daysOfWeek]);
    setNote(rule.note ?? '');
    setErrors({});
    setModalOpen(true);
  };

  const toggleModalDay = (dayIdx: number) => {
    setDaysOfWeek((prev) =>
      prev.includes(dayIdx)
        ? prev.filter((d) => d !== dayIdx)
        : [...prev, dayIdx].sort((a, b) => a - b)
    );
  };

  const handleSubmitReminder = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateReminderInput({ title, time, daysOfWeek });
    if (!validation.valid) {
      const mapped: Record<string, string> = {};
      if (validation.errors.title) {
        mapped.title =
          title.trim().length > 60 ? t.errReminderTitleMax : t.errEnterReminderTitle;
      }
      if (validation.errors.time) mapped.time = t.errChooseReminderTime;
      if (validation.errors.daysOfWeek) mapped.daysOfWeek = t.errSelectOneDay;
      setErrors(mapped);
      return;
    }

    onSaveReminder(
      {
        title: title.trim(),
        time,
        type,
        habitId: type === 'habit' && habitId ? habitId : undefined,
        daysOfWeek,
        enabled: editingRule ? editingRule.enabled : true,
        note: note.trim() || undefined,
      },
      editingRule?.id
    );
    setModalOpen(false);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left: Hydration Smart Interval Scheduler */}
      <section
        aria-label={t.hydrationIntervalSchedule}
        className="lg:col-span-5 rounded-3xl glass-surface border border-m3-outline-variant p-5 sm:p-6 space-y-5"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-bold text-m3-on-surface">
              {t.hydrationIntervalSchedule}
            </h2>
            <p className="text-xs text-m3-on-surface-variant mt-0.5">
              {t.hydrationIntervalSubtitle}
            </p>
          </div>
          <M3Switch
            checked={hydrationSchedule.enabled}
            label={t.hydrationIntervalSchedule}
            onChange={() =>
              onUpdateHydrationSchedule({
                ...hydrationSchedule,
                enabled: !hydrationSchedule.enabled,
              })
            }
          />
        </div>

        <div>
          <span className="block text-xs font-semibold text-m3-on-surface-variant mb-2">
            {t.repeatEvery}
          </span>
          <div className="grid grid-cols-4 gap-2" role="group" aria-label={t.repeatEvery}>
            {intervalOptions.map((opt) => {
              const active = hydrationSchedule.intervalMinutes === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() =>
                    onUpdateHydrationSchedule({
                      ...hydrationSchedule,
                      intervalMinutes: opt.value,
                    })
                  }
                  className={`m3-interactive min-h-[44px] rounded-2xl text-xs font-semibold whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-m3-secondary ${
                    active
                      ? 'bg-m3-secondary text-m3-on-secondary'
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
              htmlFor="hyd-start-time"
              className="block text-xs font-semibold text-m3-on-surface-variant mb-1.5"
            >
              {t.startTime}
            </label>
            <input
              id="hyd-start-time"
              type="time"
              value={hydrationSchedule.startTime}
              onChange={(e) =>
                onUpdateHydrationSchedule({
                  ...hydrationSchedule,
                  startTime: e.target.value,
                })
              }
              className="w-full min-h-[44px] rounded-2xl bg-m3-surface-low border border-m3-outline-variant px-3.5 text-sm font-medium tabular-nums text-m3-on-surface focus:outline-none focus:border-m3-secondary"
            />
          </div>
          <div>
            <label
              htmlFor="hyd-end-time"
              className="block text-xs font-semibold text-m3-on-surface-variant mb-1.5"
            >
              {t.quietAfter}
            </label>
            <input
              id="hyd-end-time"
              type="time"
              value={hydrationSchedule.endTime}
              onChange={(e) =>
                onUpdateHydrationSchedule({
                  ...hydrationSchedule,
                  endTime: e.target.value,
                })
              }
              className="w-full min-h-[44px] rounded-2xl bg-m3-surface-low border border-m3-outline-variant px-3.5 text-sm font-medium tabular-nums text-m3-on-surface focus:outline-none focus:border-m3-secondary"
            />
          </div>
        </div>

        {windowInvalid && (
          <p role="alert" className="text-xs font-medium text-m3-error">
            {t.quietAfterError}
          </p>
        )}

        <div>
          <span className="block text-xs font-semibold text-m3-on-surface-variant mb-2">
            {t.activeDays} ({formatDaysSummary(hydrationSchedule.daysOfWeek, daysLabels)})
          </span>
          <div className="grid grid-cols-7 gap-1.5">
            {weekdays.map((day) => {
              const active = hydrationSchedule.daysOfWeek.includes(day.idx);
              return (
                <button
                  key={day.idx}
                  type="button"
                  aria-pressed={active}
                  aria-label={day.name}
                  onClick={() => toggleScheduleDay(day.idx)}
                  className={`m3-interactive h-11 rounded-full text-xs font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-m3-secondary ${
                    active
                      ? 'bg-m3-secondary-container text-m3-on-secondary-container'
                      : 'bg-m3-surface-low text-m3-on-surface-variant hover:bg-m3-surface-container'
                  }`}
                >
                  {day.short}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label
            htmlFor="hyd-sound-select"
            className="block text-xs font-semibold text-m3-on-surface-variant mb-1.5"
          >
            {t.notificationTone}
          </label>
          <select
            id="hyd-sound-select"
            value={hydrationSchedule.soundLabel}
            onChange={(e) =>
              onUpdateHydrationSchedule({
                ...hydrationSchedule,
                soundLabel: e.target.value,
              })
            }
            className="w-full min-h-[44px] rounded-2xl bg-m3-surface-low border border-m3-outline-variant px-3.5 text-sm font-medium text-m3-on-surface focus:outline-none focus:border-m3-secondary"
          >
            {SOUND_OPTIONS.map((tone) => (
              <option key={tone} value={tone}>
                {tone}
              </option>
            ))}
          </select>
        </div>

        <div className="pt-4 border-t border-m3-outline-variant/60 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-m3-on-surface-variant tabular-nums">
              {interpolate(t.generatedSchedule, { count: computedSlots.length })}
            </span>
            <div className="flex flex-wrap items-center gap-2">
              {onEnableNotifications && notificationPermission !== 'unsupported' && (
                <button
                  type="button"
                  onClick={onEnableNotifications}
                  disabled={notificationPermission === 'granted'}
                  className={`m3-interactive inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 ${
                    notificationPermission === 'granted'
                      ? 'bg-m3-primary-container text-m3-on-primary-container'
                      : 'bg-m3-primary text-m3-on-primary hover:brightness-110'
                  }`}
                >
                  <Bell className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>
                    {notificationPermission === 'granted'
                      ? t.safetyAlertsActive
                      : t.enableSafetyAlerts}
                  </span>
                </button>
              )}
              <button
                type="button"
                onClick={() =>
                  onTriggerTestNotification(
                    t.testNotificationTitle,
                    interpolate(t.testNotificationBody, {
                      tone: hydrationSchedule.soundLabel,
                    })
                  )
                }
                className="m3-interactive inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-full bg-m3-secondary-container text-m3-on-secondary-container text-xs font-semibold hover:brightness-95 whitespace-nowrap shrink-0"
              >
                <Send className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.testAlert}</span>
              </button>
            </div>
          </div>

          {computedSlots.length === 0 ? (
            <p className="text-xs text-m3-on-surface-variant py-2">
              {t.intervalPausedNote}
            </p>
          ) : (
            <p
              data-testid="hydration-schedule-slots"
              className="text-xs leading-relaxed text-m3-on-surface font-mono tabular-nums"
            >
              {computedSlots.map((slot) => formatFriendlyTime(slot, locale)).join('  ·  ')}
            </p>
          )}
        </div>
      </section>

      {/* Right: Custom Habit & Hydration Reminders */}
      <section
        aria-label={t.customReminderRules}
        className="lg:col-span-7 rounded-3xl glass-surface border border-m3-outline-variant p-5 sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div>
            <h2 className="font-display text-lg font-bold text-m3-on-surface">
              {t.customReminderRules}
            </h2>
            <p className="text-xs text-m3-on-surface-variant mt-0.5 tabular-nums">
              {interpolate(t.activeOfScheduled, {
                active: reminders.filter((r) => r.enabled).length,
                total: reminders.length,
              })}
            </p>
          </div>

          <button
            type="button"
            onClick={openNewReminderModal}
            className="m3-interactive inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-full bg-m3-primary text-m3-on-primary text-xs font-semibold hover:brightness-110 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-m3-primary"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>{t.addReminder}</span>
          </button>
        </div>

        {reminders.length === 0 ? (
          <div className="py-10 text-center">
            <Bell className="w-6 h-6 mx-auto mb-2 text-m3-on-surface-variant opacity-60" aria-hidden="true" />
            <p className="text-sm font-medium text-m3-on-surface">{t.noCustomReminders}</p>
            <p className="text-xs text-m3-on-surface-variant mt-1">
              {t.noCustomRemindersSubtitle}
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-m3-outline-variant/60">
            {reminders.map((rule) => (
              <li
                key={rule.id}
                className="py-4 first:pt-1 last:pb-1 flex items-start sm:items-center justify-between gap-4"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline gap-2.5 flex-wrap">
                    <span className="font-mono text-base font-semibold tabular-nums text-m3-on-surface">
                      {formatFriendlyTime(rule.time, locale)}
                    </span>
                    <span className="text-sm font-semibold text-m3-on-surface truncate">
                      {rule.title}
                    </span>
                  </div>
                  <div className="text-xs text-m3-on-surface-variant mt-1 flex flex-wrap items-center gap-x-1.5">
                    <span>{rule.type === 'habit' ? t.habitCheckInLabel : t.hydration}</span>
                    <span aria-hidden="true">·</span>
                    <span>{formatDaysSummary(rule.daysOfWeek, daysLabels)}</span>
                    <span aria-hidden="true">·</span>
                    <span>{rule.enabled ? t.activeWord : t.pausedWord}</span>
                  </div>
                  {rule.note && (
                    <p className="text-xs text-m3-on-surface-variant/90 mt-1">
                      {rule.note}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => openEditReminderModal(rule)}
                    aria-label={`${t.editReminder}: ${rule.title}`}
                    className="m3-interactive w-11 h-11 rounded-full flex items-center justify-center text-m3-on-surface-variant hover:bg-m3-surface-container hover:text-m3-on-surface"
                  >
                    <Pencil className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteReminder(rule.id)}
                    aria-label={`${t.deleteAction}: ${rule.title}`}
                    className="m3-interactive w-11 h-11 rounded-full flex items-center justify-center text-m3-on-surface-variant hover:bg-m3-error-container hover:text-m3-on-error-container"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <div className="pl-1">
                    <M3Switch
                      checked={rule.enabled}
                      label={rule.title}
                      onChange={() => onToggleReminder(rule.id)}
                    />
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Add / Edit Reminder Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reminder-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setModalOpen(false);
          }}
        >
          <div className="w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl bg-white/95 dark:bg-[#0b0f17]/95 backdrop-blur-2xl border border-m3-outline-variant p-5 sm:p-6 max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="w-10 h-1.5 rounded-full bg-m3-outline-variant mx-auto mb-4 sm:hidden" aria-hidden="true" />
            <div className="flex items-center justify-between gap-3 mb-5">
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-m3-primary" aria-hidden="true" />
                <h3
                  id="reminder-modal-title"
                  className="font-display text-lg font-bold text-m3-on-surface"
                >
                  {editingRule ? t.editReminder : t.newReminder}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label={t.close}
                className="m3-interactive w-11 h-11 rounded-full flex items-center justify-center text-m3-on-surface-variant hover:bg-m3-surface-container"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSubmitReminder} noValidate className="space-y-4">
              <div>
                <label
                  htmlFor="rem-title-input"
                  className="block text-xs font-semibold text-m3-on-surface-variant mb-1.5"
                >
                  {t.reminderTitleLabel}
                </label>
                <input
                  id="rem-title-input"
                  type="text"
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    if (errors.title) setErrors((prev) => ({ ...prev, title: '' }));
                  }}
                  placeholder={t.reminderTitlePlaceholder}
                  className="w-full min-h-[46px] rounded-2xl bg-m3-surface-low border border-m3-outline-variant px-4 text-sm text-m3-on-surface focus:outline-none focus:border-m3-primary"
                />
                {errors.title && (
                  <p role="alert" className="text-xs text-m3-error mt-1">
                    {errors.title}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="rem-time-input"
                    className="block text-xs font-semibold text-m3-on-surface-variant mb-1.5"
                  >
                    {t.timeLabel}
                  </label>
                  <input
                    id="rem-time-input"
                    type="time"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className="w-full min-h-[46px] rounded-2xl bg-m3-surface-low border border-m3-outline-variant px-3.5 text-sm font-medium tabular-nums text-m3-on-surface focus:outline-none focus:border-m3-primary"
                  />
                  {errors.time && (
                    <p role="alert" className="text-xs text-m3-error mt-1">
                      {errors.time}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="rem-type-select"
                    className="block text-xs font-semibold text-m3-on-surface-variant mb-1.5"
                  >
                    {t.reminderTypeLabel}
                  </label>
                  <select
                    id="rem-type-select"
                    value={type}
                    onChange={(e) => setType(e.target.value as 'habit' | 'hydration')}
                    className="w-full min-h-[46px] rounded-2xl bg-m3-surface-low border border-m3-outline-variant px-3.5 text-sm font-medium text-m3-on-surface focus:outline-none focus:border-m3-primary"
                  >
                    <option value="habit">{t.habitCheckInLabel}</option>
                    <option value="hydration">{t.hydration}</option>
                  </select>
                </div>
              </div>

              {type === 'habit' && habits.length > 0 && (
                <div>
                  <label
                    htmlFor="rem-habit-select"
                    className="block text-xs font-semibold text-m3-on-surface-variant mb-1.5"
                  >
                    {t.linkedHabitLabel}
                  </label>
                  <select
                    id="rem-habit-select"
                    value={habitId}
                    onChange={(e) => setHabitId(e.target.value)}
                    className="w-full min-h-[46px] rounded-2xl bg-m3-surface-low border border-m3-outline-variant px-3.5 text-sm font-medium text-m3-on-surface focus:outline-none focus:border-m3-primary"
                  >
                    <option value="">{t.generalHabitReminder}</option>
                    {habits.map((h) => (
                      <option key={h.id} value={h.id}>
                        {h.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <span className="block text-xs font-semibold text-m3-on-surface-variant mb-2">
                  {t.repeatDaysLabel}
                </span>
                <div className="grid grid-cols-7 gap-1.5">
                  {weekdays.map((d) => {
                    const selected = daysOfWeek.includes(d.idx);
                    return (
                      <button
                        key={d.idx}
                        type="button"
                        aria-pressed={selected}
                        aria-label={d.name}
                        onClick={() => toggleModalDay(d.idx)}
                        className={`m3-interactive h-11 rounded-full text-xs font-bold ${
                          selected
                            ? 'bg-m3-primary text-m3-on-primary'
                            : 'bg-m3-surface-low text-m3-on-surface-variant hover:bg-m3-surface-container'
                        }`}
                      >
                        {d.short}
                      </button>
                    );
                  })}
                </div>
                {errors.daysOfWeek && (
                  <p role="alert" className="text-xs text-m3-error mt-1">
                    {errors.daysOfWeek}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="rem-note-input"
                  className="block text-xs font-semibold text-m3-on-surface-variant mb-1.5"
                >
                  {t.shortPromptNoteLabel}
                </label>
                <input
                  id="rem-note-input"
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder={t.shortPromptNotePlaceholder}
                  className="w-full min-h-[46px] rounded-2xl bg-m3-surface-low border border-m3-outline-variant px-4 text-sm text-m3-on-surface focus:outline-none focus:border-m3-primary"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="m3-interactive min-h-[44px] px-5 rounded-full text-sm font-medium text-m3-on-surface-variant hover:bg-m3-surface-container"
                >
                  {t.cancel}
                </button>
                <button
                  type="submit"
                  className="m3-interactive min-h-[44px] px-6 rounded-full bg-m3-primary text-m3-on-primary text-sm font-semibold hover:brightness-110"
                >
                  {t.saveReminder}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
