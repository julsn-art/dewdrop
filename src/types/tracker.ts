export type TabId = 'today' | 'hydration' | 'streaks' | 'reminders';

export type TimeOfDay = 'morning' | 'afternoon' | 'evening';

export type HabitCategory = 'Wellness' | 'Movement' | 'Focus' | 'Nutrition' | 'Sleep';

export type VolumeUnit = 'ml' | 'oz';

export type HabitFilter = 'all' | 'remaining' | 'completed';

export interface Habit {
  id: string;
  name: string;
  category: HabitCategory;
  timeOfDay: TimeOfDay;
  targetCount: number; // 1 for single check-in, >1 for multi-step habits
  unitLabel?: string; // e.g., "sessions", "pages", "min"
  reminderTime?: string; // "HH:MM" optional quick reminder label
  createdAt: string; // YYYY-MM-DD
}

export interface HydrationEntry {
  id: string;
  amountMl: number;
  label: string; // e.g., "Water Glass", "Bottle", "Herbal Tea"
  timestamp: string; // "HH:MM"
}

export interface HydrationScheduleConfig {
  enabled: boolean;
  startTime: string; // "HH:MM"
  endTime: string; // "HH:MM"
  intervalMinutes: 45 | 60 | 90 | 120;
  daysOfWeek: number[]; // 0 = Sun, 1 = Mon ... 6 = Sat
  soundLabel: string;
}

export interface ReminderRule {
  id: string;
  title: string;
  time: string; // "HH:MM"
  type: 'habit' | 'hydration';
  habitId?: string;
  daysOfWeek: number[]; // 0..6
  enabled: boolean;
  note?: string;
}

export interface TrackerState {
  habits: Habit[];
  /** Map of YYYY-MM-DD -> { [habitId]: countCompleted } */
  habitLogs: Record<string, Record<string, number>>;
  /** Map of YYYY-MM-DD -> HydrationEntry[] */
  hydrationLogs: Record<string, HydrationEntry[]>;
  hydrationGoalMl: number;
  volumeUnit: VolumeUnit;
  hydrationSchedule: HydrationScheduleConfig;
  reminders: ReminderRule[];
  darkMode: boolean;
  emailUpdatesOptIn: boolean;
}

export interface DaySummary {
  dateKey: string;
  dayOfWeekIndex: number; // 0..6
  weekdayShort: string; // "Mon"
  weekdayLetter: string; // "M"
  dayNumber: number;
  isToday: boolean;
  habitsCompleted: number;
  habitsTotal: number;
  habitRatio: number; // 0..1
  hydrationMl: number;
  hydrationGoalMl: number;
  hydrationRatio: number; // 0..1
}

export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}
