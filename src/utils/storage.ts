import type { TrackerState } from '../types/tracker';
import { createEmptyState, stripLegacySeedData } from './trackerLogic';

const STORAGE_KEY = 'dewdrop_m3_tracker_v2';
const LEGACY_STORAGE_KEY = 'dewdrop_m3_tracker_v1';

function parseStoredState(raw: string): TrackerState {
  const parsed = JSON.parse(raw) as Partial<TrackerState>;
  const empty = createEmptyState();

  return {
    habits: Array.isArray(parsed.habits) ? parsed.habits : empty.habits,
    habitLogs:
      parsed.habitLogs && typeof parsed.habitLogs === 'object'
        ? parsed.habitLogs
        : empty.habitLogs,
    hydrationLogs:
      parsed.hydrationLogs && typeof parsed.hydrationLogs === 'object'
        ? parsed.hydrationLogs
        : empty.hydrationLogs,
    hydrationGoalMl:
      typeof parsed.hydrationGoalMl === 'number' && parsed.hydrationGoalMl >= 500
        ? parsed.hydrationGoalMl
        : empty.hydrationGoalMl,
    volumeUnit: parsed.volumeUnit === 'oz' ? 'oz' : 'ml',
    hydrationSchedule:
      parsed.hydrationSchedule && typeof parsed.hydrationSchedule === 'object'
        ? { ...empty.hydrationSchedule, ...parsed.hydrationSchedule }
        : empty.hydrationSchedule,
    reminders: Array.isArray(parsed.reminders) ? parsed.reminders : empty.reminders,
    darkMode: typeof parsed.darkMode === 'boolean' ? parsed.darkMode : empty.darkMode,
    emailUpdatesOptIn:
      typeof parsed.emailUpdatesOptIn === 'boolean'
        ? parsed.emailUpdatesOptIn
        : empty.emailUpdatesOptIn,
  };
}

export function loadTrackerState(): TrackerState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return parseStoredState(raw);
    }

    // One-time migration from v1: preserve any custom user habits/drinks, drop auto-seeded demo items
    const legacyRaw = window.localStorage.getItem(LEGACY_STORAGE_KEY);
    if (legacyRaw) {
      const migrated = stripLegacySeedData(parseStoredState(legacyRaw));
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(migrated));
      window.localStorage.removeItem(LEGACY_STORAGE_KEY);
      return migrated;
    }

    return createEmptyState();
  } catch {
    return createEmptyState();
  }
}

export function saveTrackerState(state: TrackerState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in private browsing environments
  }
}

export function clearTrackerState(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
    window.localStorage.removeItem(LEGACY_STORAGE_KEY);
  } catch {
    // Ignore storage errors in private browsing environments
  }
}
