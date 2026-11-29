import type { HydrationScheduleConfig, ReminderRule } from '../types/tracker';
import { computeIntervalSchedule } from './trackerLogic';

export interface NativeScheduleSpec {
  id: number;
  title: string;
  body: string;
  /** Capacitor weekday (1 = Sunday ... 7 = Saturday). Omitted means every day. */
  weekday?: number;
  hour: number;
  minute: number;
}

export interface BuildNativeNotificationSpecsInput {
  reminders: ReminderRule[];
  hydrationSchedule: HydrationScheduleConfig;
  hydrationTitle: string;
  hydrationBody: string;
  defaultHabitBody: string;
  /** iOS enforces a hard limit of 64 pending local notifications per app. */
  maxNotifications?: number;
}

/**
 * Convert JS/Dewdrop day index (0 = Sunday .. 6 = Saturday)
 * to Capacitor / Apple Calendar weekday (1 = Sunday .. 7 = Saturday).
 */
export function toCapacitorWeekday(jsDayOfWeek: number): number {
  if (!Number.isInteger(jsDayOfWeek) || jsDayOfWeek < 0 || jsDayOfWeek > 6) {
    return 1;
  }
  return jsDayOfWeek + 1;
}

export function parseTimeHHMM(time: string): { hour: number; minute: number } | null {
  const match = /^(\d{2}):(\d{2})$/.exec(time.trim());
  if (!match) return null;
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  if (hour < 0 || hour > 23 || minute < 0 || minute > 59) return null;
  return { hour, minute };
}

/**
 * Build deterministic local notification schedules for Android & iOS.
 * Uses daily repeating slots when all 7 days are active so we stay comfortably
 * below iOS's 64-notification ceiling while covering both custom reminders and
 * hydration interval alerts.
 */
export function buildNativeNotificationSpecs(
  input: BuildNativeNotificationSpecsInput
): NativeScheduleSpec[] {
  const cap = Math.max(1, Math.min(60, input.maxNotifications ?? 60));
  const specs: NativeScheduleSpec[] = [];

  // 1. Custom habit & hydration reminder rules (IDs 10000..19999)
  let reminderSeq = 10000;
  for (const rule of input.reminders) {
    if (!rule.enabled) continue;
    const parsed = parseTimeHHMM(rule.time);
    if (!parsed) continue;

    const uniqueDays = Array.from(
      new Set(rule.daysOfWeek.filter((d) => Number.isInteger(d) && d >= 0 && d <= 6))
    ).sort((a, b) => a - b);
    if (uniqueDays.length === 0) continue;

    const body = (rule.note ?? '').trim() || input.defaultHabitBody;

    if (uniqueDays.length === 7) {
      if (specs.length >= cap) break;
      specs.push({
        id: reminderSeq++,
        title: rule.title.trim() || 'Dewdrop',
        body,
        hour: parsed.hour,
        minute: parsed.minute,
      });
    } else {
      for (const day of uniqueDays) {
        if (specs.length >= cap) break;
        specs.push({
          id: reminderSeq++,
          title: rule.title.trim() || 'Dewdrop',
          body,
          weekday: toCapacitorWeekday(day),
          hour: parsed.hour,
          minute: parsed.minute,
        });
      }
    }
  }

  // 2. Hydration smart interval schedule (IDs 20000..29999)
  if (input.hydrationSchedule.enabled) {
    const slots = computeIntervalSchedule(input.hydrationSchedule);
    const uniqueDays = Array.from(
      new Set(
        input.hydrationSchedule.daysOfWeek.filter(
          (d) => Number.isInteger(d) && d >= 0 && d <= 6
        )
      )
    ).sort((a, b) => a - b);

    let hydSeq = 20000;
    if (uniqueDays.length === 7) {
      for (const slot of slots) {
        if (specs.length >= cap) break;
        const parsed = parseTimeHHMM(slot);
        if (!parsed) continue;
        specs.push({
          id: hydSeq++,
          title: input.hydrationTitle,
          body: input.hydrationBody,
          hour: parsed.hour,
          minute: parsed.minute,
        });
      }
    } else if (uniqueDays.length > 0) {
      for (const slot of slots) {
        const parsed = parseTimeHHMM(slot);
        if (!parsed) continue;
        for (const day of uniqueDays) {
          if (specs.length >= cap) break;
          specs.push({
            id: hydSeq++,
            title: input.hydrationTitle,
            body: input.hydrationBody,
            weekday: toCapacitorWeekday(day),
            hour: parsed.hour,
            minute: parsed.minute,
          });
        }
        if (specs.length >= cap) break;
      }
    }
  }

  return specs;
}
