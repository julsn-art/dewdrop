import type {
  DaySummary,
  Habit,
  HabitCategory,
  HydrationEntry,
  HydrationScheduleConfig,
  ReminderRule,
  TimeOfDay,
  TrackerState,
  ValidationResult,
  VolumeUnit,
} from '../types/tracker';

const WEEKDAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;
const WEEKDAY_LETTER = ['S', 'M', 'T', 'W', 'T', 'F', 'S'] as const;

export const ML_PER_FL_OZ = 29.5735;

/** Format a local Date object as YYYY-MM-DD */
export function formatDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/** Parse YYYY-MM-DD into a local Date at noon (avoids DST/timezone drift) */
export function parseDateKey(dateKey: string): Date {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(y, m - 1, d, 12, 0, 0);
}

/** Shift a YYYY-MM-DD date key by deltaDays */
export function shiftDateKey(dateKey: string, deltaDays: number): string {
  const dt = parseDateKey(dateKey);
  dt.setDate(dt.getDate() + deltaDays);
  return formatDateKey(dt);
}

/** Return the 7 date keys ending with anchorDateKey (oldest -> anchorDateKey) */
export function getLast7DateKeys(anchorDateKey: string): string[] {
  const keys: string[] = [];
  for (let offset = -6; offset <= 0; offset++) {
    keys.push(shiftDateKey(anchorDateKey, offset));
  }
  return keys;
}

/** Format YYYY-MM-DD into readable title like "Today · Sat, Nov 28" or localized German */
export function formatReadableDate(
  dateKey: string,
  todayKey: string,
  locale = 'en-US',
  labels?: { today?: string; yesterday?: string }
): string {
  const dt = parseDateKey(dateKey);
  const formatted = dt.toLocaleDateString(locale, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
  if (dateKey === todayKey) {
    return `${labels?.today ?? 'Today'} · ${formatted}`;
  }
  if (dateKey === shiftDateKey(todayKey, -1)) {
    return `${labels?.yesterday ?? 'Yesterday'} · ${formatted}`;
  }
  return formatted;
}

/** Parse "HH:MM" into minutes since midnight. Returns null if invalid. */
export function parseTimeToMinutes(timeStr: string): number | null {
  if (!/^\d{2}:\d{2}$/.test(timeStr)) return null;
  const [h, m] = timeStr.split(':').map(Number);
  if (h < 0 || h > 23 || m < 0 || m > 59) return null;
  return h * 60 + m;
}

/** Format minutes since midnight as "HH:MM" */
export function formatMinutesToTime(totalMinutes: number): string {
  const clamped = ((totalMinutes % 1440) + 1440) % 1440;
  const h = Math.floor(clamped / 60);
  const m = clamped % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

/** Format "HH:MM" to friendly localized time (12h for English, 24h for European locales) */
export function formatFriendlyTime(timeStr: string, locale = 'en-US'): string {
  const mins = parseTimeToMinutes(timeStr);
  if (mins === null) return timeStr;
  const h24 = Math.floor(mins / 60);
  const m = mins % 60;
  if (!locale.startsWith('en')) {
    return `${String(h24).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  }
  const suffix = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${String(m).padStart(2, '0')} ${suffix}`;
}

/** Format volume in ml or oz with unit */
export function formatVolume(amountMl: number, unit: VolumeUnit, locale = 'en-US'): string {
  if (unit === 'oz') {
    const oz = Math.round((amountMl / ML_PER_FL_OZ) * 10) / 10;
    const display = Number.isInteger(oz) ? String(oz) : oz.toFixed(1);
    return `${display} oz`;
  }
  return `${Math.round(amountMl).toLocaleString(locale)} ml`;
}

/** Compact quick-add label e.g., "+250 ml" or "+8.5 oz" */
export function formatQuickAddVolume(
  amountMl: number,
  unit: VolumeUnit,
  locale = 'en-US'
): string {
  return `+${formatVolume(amountMl, unit, locale)}`;
}

/** Get completed count for a habit on a given date */
export function getHabitCountForDay(
  habitLogs: Record<string, Record<string, number>>,
  dateKey: string,
  habitId: string
): number {
  return habitLogs[dateKey]?.[habitId] ?? 0;
}

/** Check if a habit is fully completed on a given date */
export function isHabitCompletedOnDay(
  habit: Habit,
  habitLogs: Record<string, Record<string, number>>,
  dateKey: string
): boolean {
  return getHabitCountForDay(habitLogs, dateKey, habit.id) >= habit.targetCount;
}

/** Toggle or step-increment a habit check-in on a date (one-tap UX) */
export function getNextHabitCount(currentCount: number, targetCount: number): number {
  if (targetCount <= 1) {
    return currentCount >= 1 ? 0 : 1;
  }
  // Multi-step habit cycles 0 -> 1 -> ... -> targetCount -> 0
  return currentCount >= targetCount ? 0 : currentCount + 1;
}

/** Compute total hydration ml for a given date */
export function getDayHydrationTotal(
  hydrationLogs: Record<string, HydrationEntry[]>,
  dateKey: string
): number {
  const entries = hydrationLogs[dateKey];
  if (!entries || entries.length === 0) return 0;
  return entries.reduce((sum, entry) => sum + entry.amountMl, 0);
}

/** Compute clamped 0..1 hydration ratio */
export function getHydrationRatio(totalMl: number, goalMl: number): number {
  if (goalMl <= 0) return 0;
  return Math.min(1, Math.max(0, totalMl / goalMl));
}

/** Build a DaySummary for a specific date */
export function getDaySummary(
  state: Pick<TrackerState, 'habits' | 'habitLogs' | 'hydrationLogs' | 'hydrationGoalMl'>,
  dateKey: string,
  todayKey: string,
  locale = 'en-US'
): DaySummary {
  const dt = parseDateKey(dateKey);
  const dayOfWeekIndex = dt.getDay();
  const habitsTotal = state.habits.length;
  const habitsCompleted = state.habits.reduce(
    (acc, habit) => acc + (isHabitCompletedOnDay(habit, state.habitLogs, dateKey) ? 1 : 0),
    0
  );
  const habitRatio = habitsTotal > 0 ? habitsCompleted / habitsTotal : 0;
  const hydrationMl = getDayHydrationTotal(state.hydrationLogs, dateKey);
  const hydrationRatio = getHydrationRatio(hydrationMl, state.hydrationGoalMl);

  const weekdayShort = locale.startsWith('en')
    ? WEEKDAY_SHORT[dayOfWeekIndex]
    : dt.toLocaleDateString(locale, { weekday: 'short' }).replace(/\.$/, '');
  const weekdayLetter = locale.startsWith('en')
    ? WEEKDAY_LETTER[dayOfWeekIndex]
    : weekdayShort.slice(0, 1).toUpperCase();

  return {
    dateKey,
    dayOfWeekIndex,
    weekdayShort,
    weekdayLetter,
    dayNumber: dt.getDate(),
    isToday: dateKey === todayKey,
    habitsCompleted,
    habitsTotal,
    habitRatio,
    hydrationMl,
    hydrationGoalMl: state.hydrationGoalMl,
    hydrationRatio,
  };
}

/** Build 7-day rolling summaries ending on todayKey */
export function getWeeklySummaries(
  state: Pick<TrackerState, 'habits' | 'habitLogs' | 'hydrationLogs' | 'hydrationGoalMl'>,
  todayKey: string,
  locale = 'en-US'
): DaySummary[] {
  return getLast7DateKeys(todayKey).map((key) =>
    getDaySummary(state, key, todayKey, locale)
  );
}

/**
 * Calculate consecutive streak days for a single habit up to todayKey.
 * If today is not yet completed, continues counting from yesterday so an
 * ongoing streak isn't prematurely zeroed before the day ends.
 */
export function calculateHabitStreak(
  habit: Habit,
  habitLogs: Record<string, Record<string, number>>,
  todayKey: string,
  maxLookbackDays = 60
): number {
  let streak = 0;
  const todayDone = isHabitCompletedOnDay(habit, habitLogs, todayKey);
  let cursor = todayDone ? todayKey : shiftDateKey(todayKey, -1);

  for (let i = 0; i < maxLookbackDays; i++) {
    if (isHabitCompletedOnDay(habit, habitLogs, cursor)) {
      streak++;
      cursor = shiftDateKey(cursor, -1);
    } else {
      break;
    }
  }
  return streak;
}

/**
 * Calculate overall daily streak: consecutive days where user hit >= 60% of habits
 * AND >= 60% of hydration goal. Allows today to still be in progress.
 */
export function calculateOverallStreak(
  state: Pick<TrackerState, 'habits' | 'habitLogs' | 'hydrationLogs' | 'hydrationGoalMl'>,
  todayKey: string,
  maxLookbackDays = 60
): number {
  const isStrongDay = (dateKey: string): boolean => {
    const summary = getDaySummary(state, dateKey, todayKey);
    const habitsOk = summary.habitsTotal === 0 ? true : summary.habitRatio >= 0.6;
    const hydrationOk = summary.hydrationRatio >= 0.6;
    return habitsOk && hydrationOk;
  };

  let streak = 0;
  let cursor = isStrongDay(todayKey) ? todayKey : shiftDateKey(todayKey, -1);

  for (let i = 0; i < maxLookbackDays; i++) {
    if (isStrongDay(cursor)) {
      streak++;
      cursor = shiftDateKey(cursor, -1);
    } else {
      break;
    }
  }
  return streak;
}

/** Compute hydration interval reminder slots between startTime and endTime */
export function computeIntervalSchedule(config: HydrationScheduleConfig): string[] {
  if (!config.enabled || config.daysOfWeek.length === 0) return [];
  const start = parseTimeToMinutes(config.startTime);
  const end = parseTimeToMinutes(config.endTime);
  if (start === null || end === null || end < start || config.intervalMinutes <= 0) {
    return [];
  }

  const slots: string[] = [];
  for (let t = start; t <= end; t += config.intervalMinutes) {
    slots.push(formatMinutesToTime(t));
    if (slots.length >= 24) break;
  }
  return slots;
}

export interface UpcomingReminderItem {
  id: string;
  title: string;
  time: string;
  source: 'hydration-interval' | 'custom-habit' | 'custom-hydration';
}

/** Find the next upcoming reminder on today's weekday after currentMinutes */
export function getNextUpcomingReminder(
  hydrationSchedule: HydrationScheduleConfig,
  reminders: ReminderRule[],
  dayOfWeek: number,
  currentMinutes: number
): UpcomingReminderItem | null {
  const candidates: Array<UpcomingReminderItem & { mins: number }> = [];

  if (hydrationSchedule.enabled && hydrationSchedule.daysOfWeek.includes(dayOfWeek)) {
    const slots = computeIntervalSchedule(hydrationSchedule);
    for (const slot of slots) {
      const mins = parseTimeToMinutes(slot);
      if (mins !== null) {
        candidates.push({
          id: `hyd-${slot}`,
          title: 'Hydration check-in',
          time: slot,
          source: 'hydration-interval',
          mins,
        });
      }
    }
  }

  for (const rule of reminders) {
    if (!rule.enabled || !rule.daysOfWeek.includes(dayOfWeek)) continue;
    const mins = parseTimeToMinutes(rule.time);
    if (mins !== null) {
      candidates.push({
        id: rule.id,
        title: rule.title,
        time: rule.time,
        source: rule.type === 'habit' ? 'custom-habit' : 'custom-hydration',
        mins,
      });
    }
  }

  if (candidates.length === 0) return null;
  candidates.sort((a, b) => a.mins - b.mins);

  const upcoming = candidates.find((c) => c.mins >= currentMinutes) ?? candidates[0];
  return {
    id: upcoming.id,
    title: upcoming.title,
    time: upcoming.time,
    source: upcoming.source,
  };
}

/** Format weekday array e.g. [1,2,3,4,5] -> "Weekdays", [0..6] -> "Every day" */
export function formatDaysSummary(
  days: number[],
  labels?: {
    noDaysSelected?: string;
    everyDay?: string;
    weekdaysLabel?: string;
    weekendsLabel?: string;
    locale?: string;
  }
): string {
  const unique = Array.from(new Set(days)).sort((a, b) => a - b);
  if (unique.length === 0) return labels?.noDaysSelected ?? 'No days selected';
  if (unique.length === 7) return labels?.everyDay ?? 'Every day';
  if (unique.length === 5 && unique.join(',') === '1,2,3,4,5') {
    return labels?.weekdaysLabel ?? 'Weekdays';
  }
  if (unique.length === 2 && unique.join(',') === '0,6') {
    return labels?.weekendsLabel ?? 'Weekends';
  }
  const locale = labels?.locale ?? 'en-US';
  if (locale.startsWith('en')) {
    return unique.map((d) => WEEKDAY_SHORT[d]).join(', ');
  }
  // 2026-11-22 is a Sunday (index 0)
  return unique
    .map((d) =>
      new Date(2026, 10, 22 + d, 12, 0, 0)
        .toLocaleDateString(locale, { weekday: 'short' })
        .replace(/\.$/, '')
    )
    .join(', ');
}

/** Validate habit creation/editing payload strictly (never silently fall back) */
export function validateHabitInput(input: {
  name: string;
  category: HabitCategory;
  timeOfDay: TimeOfDay;
  targetCount: number;
  reminderTime?: string;
}): ValidationResult {
  const errors: Record<string, string> = {};
  const trimmedName = input.name.trim();

  if (!trimmedName) {
    errors.name = 'Enter a habit name.';
  } else if (trimmedName.length > 60) {
    errors.name = 'Habit name must be 60 characters or fewer.';
  }

  if (!Number.isInteger(input.targetCount) || input.targetCount < 1 || input.targetCount > 12) {
    errors.targetCount = 'Daily target must be between 1 and 12.';
  }

  if (input.reminderTime && input.reminderTime.trim() !== '') {
    if (parseTimeToMinutes(input.reminderTime.trim()) === null) {
      errors.reminderTime = 'Enter a valid 24-hour time (HH:MM).';
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

/** Validate reminder rule creation/editing payload */
export function validateReminderInput(input: {
  title: string;
  time: string;
  daysOfWeek: number[];
}): ValidationResult {
  const errors: Record<string, string> = {};
  if (!input.title.trim()) {
    errors.title = 'Enter a reminder title.';
  } else if (input.title.trim().length > 60) {
    errors.title = 'Title must be 60 characters or fewer.';
  }

  if (parseTimeToMinutes(input.time) === null) {
    errors.time = 'Choose a valid reminder time.';
  }

  if (input.daysOfWeek.length === 0) {
    errors.daysOfWeek = 'Select at least one active day.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export const LEGACY_SEED_HABIT_IDS = new Set<string>([
  'h-sunlight',
  'h-meditate',
  'h-vitamins',
  'h-stretch',
  'h-walk',
  'h-read',
  'h-winddown',
]);

export const LEGACY_SEED_REMINDER_IDS = new Set<string>([
  'rem-morning-routine',
  'rem-mobility',
  'rem-walk',
  'rem-evening-water',
]);

const LEGACY_SEED_HYDRATION_ID_RE = /^w-[0-6]-[1-4]$/;

export function isLegacySeedHydrationEntryId(entryId: string): boolean {
  return LEGACY_SEED_HYDRATION_ID_RE.test(entryId);
}

/** Clean empty starting state for every new visitor and newly registered account */
export function createEmptyState(): TrackerState {
  return {
    habits: [],
    habitLogs: {},
    hydrationLogs: {},
    hydrationGoalMl: 2500,
    volumeUnit: 'ml',
    hydrationSchedule: {
      enabled: false,
      startTime: '08:00',
      endTime: '20:00',
      intervalMinutes: 90,
      daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
      soundLabel: 'Soft Water Chime',
    },
    reminders: [],
    darkMode: false,
    emailUpdatesOptIn: false,
  };
}

/**
 * Remove legacy auto-seeded demo habits, demo hydration entries, and demo reminders
 * while preserving every custom item created by the user.
 */
export function stripLegacySeedData(state: TrackerState): TrackerState {
  const habits = state.habits.filter((h) => !LEGACY_SEED_HABIT_IDS.has(h.id));
  const reminders = state.reminders.filter((r) => !LEGACY_SEED_REMINDER_IDS.has(r.id));

  const habitLogs: Record<string, Record<string, number>> = {};
  for (const [dateKey, counts] of Object.entries(state.habitLogs)) {
    const cleanedCounts: Record<string, number> = {};
    for (const [habitId, value] of Object.entries(counts)) {
      if (!LEGACY_SEED_HABIT_IDS.has(habitId)) {
        cleanedCounts[habitId] = value;
      }
    }
    if (Object.keys(cleanedCounts).length > 0) {
      habitLogs[dateKey] = cleanedCounts;
    }
  }

  const hydrationLogs: Record<string, HydrationEntry[]> = {};
  for (const [dateKey, entries] of Object.entries(state.hydrationLogs)) {
    const cleanedEntries = entries.filter((e) => !isLegacySeedHydrationEntryId(e.id));
    if (cleanedEntries.length > 0) {
      hydrationLogs[dateKey] = cleanedEntries;
    }
  }

  return {
    ...state,
    habits,
    habitLogs,
    hydrationLogs,
    reminders,
  };
}

/** Deterministic fixture state anchored to todayKey for unit tests */
export function createSeedState(todayKey: string): TrackerState {
  const habits: Habit[] = [
    {
      id: 'h-sunlight',
      name: 'Morning Sunlight',
      category: 'Wellness',
      timeOfDay: 'morning',
      targetCount: 1,
      reminderTime: '07:15',
      createdAt: shiftDateKey(todayKey, -14),
    },
    {
      id: 'h-meditate',
      name: 'Mindful Breathing (10 min)',
      category: 'Focus',
      timeOfDay: 'morning',
      targetCount: 1,
      reminderTime: '07:45',
      createdAt: shiftDateKey(todayKey, -14),
    },
    {
      id: 'h-vitamins',
      name: 'Daily Electrolytes & Vitamins',
      category: 'Nutrition',
      timeOfDay: 'morning',
      targetCount: 1,
      reminderTime: '08:15',
      createdAt: shiftDateKey(todayKey, -10),
    },
    {
      id: 'h-stretch',
      name: 'Posture & Mobility Break',
      category: 'Movement',
      timeOfDay: 'afternoon',
      targetCount: 2,
      unitLabel: 'breaks',
      reminderTime: '14:00',
      createdAt: shiftDateKey(todayKey, -12),
    },
    {
      id: 'h-walk',
      name: 'Brisk 20-Min Walk',
      category: 'Movement',
      timeOfDay: 'afternoon',
      targetCount: 1,
      reminderTime: '17:30',
      createdAt: shiftDateKey(todayKey, -9),
    },
    {
      id: 'h-read',
      name: 'Read 15 Pages',
      category: 'Focus',
      timeOfDay: 'evening',
      targetCount: 1,
      reminderTime: '21:15',
      createdAt: shiftDateKey(todayKey, -14),
    },
    {
      id: 'h-winddown',
      name: 'Screen-Free Wind Down',
      category: 'Sleep',
      timeOfDay: 'evening',
      targetCount: 1,
      reminderTime: '22:00',
      createdAt: shiftDateKey(todayKey, -11),
    },
  ];

  const d = (offset: number) => shiftDateKey(todayKey, offset);

  const habitLogs: Record<string, Record<string, number>> = {
    [d(-6)]: {
      'h-sunlight': 1,
      'h-meditate': 1,
      'h-vitamins': 1,
      'h-stretch': 2,
      'h-walk': 1,
      'h-read': 1,
      'h-winddown': 0,
    },
    [d(-5)]: {
      'h-sunlight': 1,
      'h-meditate': 1,
      'h-vitamins': 1,
      'h-stretch': 2,
      'h-walk': 1,
      'h-read': 1,
      'h-winddown': 1,
    },
    [d(-4)]: {
      'h-sunlight': 1,
      'h-meditate': 0,
      'h-vitamins': 1,
      'h-stretch': 1,
      'h-walk': 1,
      'h-read': 1,
      'h-winddown': 1,
    },
    [d(-3)]: {
      'h-sunlight': 1,
      'h-meditate': 1,
      'h-vitamins': 1,
      'h-stretch': 2,
      'h-walk': 1,
      'h-read': 1,
      'h-winddown': 1,
    },
    [d(-2)]: {
      'h-sunlight': 1,
      'h-meditate': 1,
      'h-vitamins': 1,
      'h-stretch': 2,
      'h-walk': 0,
      'h-read': 1,
      'h-winddown': 1,
    },
    [d(-1)]: {
      'h-sunlight': 1,
      'h-meditate': 1,
      'h-vitamins': 1,
      'h-stretch': 2,
      'h-walk': 1,
      'h-read': 1,
      'h-winddown': 1,
    },
    [todayKey]: {
      'h-sunlight': 1,
      'h-meditate': 1,
      'h-vitamins': 1,
      'h-stretch': 1,
      'h-walk': 0,
      'h-read': 0,
      'h-winddown': 0,
    },
  };

  const hydrationLogs: Record<string, HydrationEntry[]> = {
    [d(-6)]: [
      { id: 'w-6-1', amountMl: 500, label: 'Morning Bottle', timestamp: '08:05' },
      { id: 'w-6-2', amountMl: 750, label: 'Work Flask', timestamp: '12:30' },
      { id: 'w-6-3', amountMl: 500, label: 'Afternoon Bottle', timestamp: '16:15' },
      { id: 'w-6-4', amountMl: 250, label: 'Water Glass', timestamp: '19:40' },
    ],
    [d(-5)]: [
      { id: 'w-5-1', amountMl: 500, label: 'Morning Bottle', timestamp: '07:50' },
      { id: 'w-5-2', amountMl: 750, label: 'Work Flask', timestamp: '11:45' },
      { id: 'w-5-3', amountMl: 750, label: 'Gym Flask', timestamp: '16:40' },
      { id: 'w-5-4', amountMl: 500, label: 'Evening Bottle', timestamp: '20:10' },
    ],
    [d(-4)]: [
      { id: 'w-4-1', amountMl: 500, label: 'Morning Bottle', timestamp: '08:20' },
      { id: 'w-4-2', amountMl: 500, label: 'Midday Bottle', timestamp: '13:05' },
      { id: 'w-4-3', amountMl: 500, label: 'Afternoon Bottle', timestamp: '17:20' },
      { id: 'w-4-4', amountMl: 250, label: 'Herbal Tea', timestamp: '20:30' },
    ],
    [d(-3)]: [
      { id: 'w-3-1', amountMl: 500, label: 'Morning Bottle', timestamp: '07:40' },
      { id: 'w-3-2', amountMl: 750, label: 'Work Flask', timestamp: '11:30' },
      { id: 'w-3-3', amountMl: 750, label: 'Work Flask', timestamp: '15:50' },
      { id: 'w-3-4', amountMl: 500, label: 'Evening Bottle', timestamp: '19:45' },
    ],
    [d(-2)]: [
      { id: 'w-2-1', amountMl: 500, label: 'Morning Bottle', timestamp: '08:10' },
      { id: 'w-2-2', amountMl: 500, label: 'Water Bottle', timestamp: '12:00' },
      { id: 'w-2-3', amountMl: 750, label: 'Work Flask', timestamp: '16:10' },
      { id: 'w-2-4', amountMl: 500, label: 'Evening Bottle', timestamp: '19:30' },
    ],
    [d(-1)]: [
      { id: 'w-1-1', amountMl: 500, label: 'Morning Bottle', timestamp: '07:45' },
      { id: 'w-1-2', amountMl: 750, label: 'Work Flask', timestamp: '11:20' },
      { id: 'w-1-3', amountMl: 750, label: 'Afternoon Flask', timestamp: '15:35' },
      { id: 'w-1-4', amountMl: 500, label: 'Evening Bottle', timestamp: '19:20' },
    ],
    [todayKey]: [
      { id: 'w-0-1', amountMl: 500, label: 'Morning Bottle', timestamp: '07:35' },
      { id: 'w-0-2', amountMl: 250, label: 'Water Glass', timestamp: '09:45' },
      { id: 'w-0-3', amountMl: 500, label: 'Work Bottle', timestamp: '12:15' },
    ],
  };

  const hydrationSchedule: HydrationScheduleConfig = {
    enabled: true,
    startTime: '08:00',
    endTime: '20:00',
    intervalMinutes: 90,
    daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
    soundLabel: 'Soft Water Chime',
  };

  const reminders: ReminderRule[] = [
    {
      id: 'rem-morning-routine',
      title: 'Morning Sunlight & Breathing',
      time: '07:15',
      type: 'habit',
      habitId: 'h-sunlight',
      daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
      enabled: true,
      note: 'Step outside for 10 minutes before checking messages.',
    },
    {
      id: 'rem-mobility',
      title: 'Afternoon Posture Stretch',
      time: '14:00',
      type: 'habit',
      habitId: 'h-stretch',
      daysOfWeek: [1, 2, 3, 4, 5],
      enabled: true,
      note: 'Shoulder rolls, neck release, and a refill at the sink.',
    },
    {
      id: 'rem-walk',
      title: 'Brisk Evening Walk',
      time: '17:30',
      type: 'habit',
      habitId: 'h-walk',
      daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
      enabled: true,
      note: 'Bring a 500 ml bottle along for the walk.',
    },
    {
      id: 'rem-evening-water',
      title: 'Last Hydration Top-Up',
      time: '20:30',
      type: 'hydration',
      daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
      enabled: false,
      note: 'Finish water goal 90 minutes before sleep.',
    },
  ];

  return {
    habits,
    habitLogs,
    hydrationLogs,
    hydrationGoalMl: 2500,
    volumeUnit: 'ml',
    hydrationSchedule,
    reminders,
    darkMode: false,
    emailUpdatesOptIn: false,
  };
}

export type HydrationSafetyLevel = 'safe' | 'caution' | 'danger';
export type HydrationSafetyReason =
  | 'hourly_caution'
  | 'hourly_danger'
  | 'daily_caution'
  | 'daily_danger';

export interface HydrationSafetyAssessment {
  level: HydrationSafetyLevel;
  totalMl: number;
  lastHourMl: number;
  reasons: HydrationSafetyReason[];
}

/**
 * Evidence-based hydration safety thresholds:
 * Healthy kidneys typically process ~800-1,000 ml/hour.
 * Exceeding 1,000 ml within 60 min or 4,500 ml/day warrants slowing down;
 * >= 1,500 ml within 60 min or >= 6,000 ml/day poses an acute overhydration / hyponatremia risk.
 */
export const HYDRATION_SAFETY_THRESHOLDS = {
  HOURLY_CAUTION_ML: 1000,
  HOURLY_DANGER_ML: 1500,
  DAILY_CAUTION_ML: 4500,
  DAILY_DANGER_ML: 6000,
} as const;

export function evaluateHydrationSafety(
  entries: HydrationEntry[],
  referenceMinutes?: number
): HydrationSafetyAssessment {
  const totalMl = entries.reduce((sum, e) => sum + e.amountMl, 0);

  // Determine the 60-minute sliding window ending at referenceMinutes (or the latest logged entry)
  const timed = entries
    .map((e) => ({
      amountMl: e.amountMl,
      mins: parseTimeToMinutes(e.timestamp),
    }))
    .filter((item): item is { amountMl: number; mins: number } => item.mins !== null);

  let lastHourMl = 0;
  if (timed.length > 0) {
    const windowEnd =
      typeof referenceMinutes === 'number'
        ? referenceMinutes
        : Math.max(...timed.map((t) => t.mins));
    const windowStart = windowEnd - 60;
    lastHourMl = timed.reduce((sum, item) => {
      if (item.mins >= windowStart && item.mins <= windowEnd) {
        return sum + item.amountMl;
      }
      return sum;
    }, 0);
  }

  const reasons: HydrationSafetyReason[] = [];
  let level: HydrationSafetyLevel = 'safe';

  if (lastHourMl >= HYDRATION_SAFETY_THRESHOLDS.HOURLY_DANGER_ML) {
    reasons.push('hourly_danger');
    level = 'danger';
  } else if (lastHourMl >= HYDRATION_SAFETY_THRESHOLDS.HOURLY_CAUTION_ML) {
    reasons.push('hourly_caution');
    level = 'caution';
  }

  if (totalMl >= HYDRATION_SAFETY_THRESHOLDS.DAILY_DANGER_ML) {
    reasons.push('daily_danger');
    level = 'danger';
  } else if (totalMl >= HYDRATION_SAFETY_THRESHOLDS.DAILY_CAUTION_ML) {
    reasons.push('daily_caution');
    if (level === 'safe') level = 'caution';
  }

  return {
    level,
    totalMl,
    lastHourMl,
    reasons,
  };
}

