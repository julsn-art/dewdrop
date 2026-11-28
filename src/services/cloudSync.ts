import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Timestamp,
  type Unsubscribe,
} from 'firebase/firestore';
import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../firebase';
import type {
  Habit,
  HabitCategory,
  HydrationEntry,
  HydrationScheduleConfig,
  ReminderRule,
  TimeOfDay,
  TrackerState,
  VolumeUnit,
} from '../types/tracker';
import type { LanguagePreference } from '../i18n/translations';
import {
  isLegacySeedHydrationEntryId,
  LEGACY_SEED_HABIT_IDS,
  LEGACY_SEED_REMINDER_IDS,
  stripLegacySeedData,
} from '../utils/trackerLogic';

const VALID_CATEGORIES = new Set<HabitCategory>([
  'Wellness',
  'Movement',
  'Focus',
  'Nutrition',
  'Sleep',
]);
const VALID_TIMES_OF_DAY = new Set<TimeOfDay>(['morning', 'afternoon', 'evening']);
const VALID_INTERVALS = new Set([45, 60, 90, 120]);
const TIME_RE = /^\d{2}:\d{2}$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function clampString(val: string | undefined | null, maxLen: number): string {
  return (val ?? '').trim().slice(0, maxLen);
}

function sanitizeTime(val: string | undefined, fallback = '08:00'): string {
  const trimmed = (val ?? '').trim();
  return TIME_RE.test(trimmed) ? trimmed : fallback;
}

function sanitizeSchedule(sched: HydrationScheduleConfig): HydrationScheduleConfig {
  const days = Array.from(
    new Set(
      (sched.daysOfWeek ?? []).filter(
        (d): d is number => Number.isInteger(d) && d >= 0 && d <= 6
      )
    )
  ).slice(0, 7);

  return {
    enabled: Boolean(sched.enabled),
    startTime: sanitizeTime(sched.startTime, '08:00'),
    endTime: sanitizeTime(sched.endTime, '20:00'),
    intervalMinutes: VALID_INTERVALS.has(sched.intervalMinutes)
      ? sched.intervalMinutes
      : 90,
    daysOfWeek: days,
    soundLabel: clampString(sched.soundLabel, 60) || 'Soft Water Chime',
  };
}

function sanitizeHabitPayload(uid: string, habit: Habit, todayKey: string) {
  return {
    ownerId: uid,
    name: clampString(habit.name, 60) || 'Daily Habit',
    category: VALID_CATEGORIES.has(habit.category) ? habit.category : 'Wellness',
    timeOfDay: VALID_TIMES_OF_DAY.has(habit.timeOfDay) ? habit.timeOfDay : 'morning',
    targetCount: Math.min(12, Math.max(1, Math.round(habit.targetCount || 1))),
    unitLabel: clampString(habit.unitLabel, 30),
    reminderTime: habit.reminderTime && TIME_RE.test(habit.reminderTime) ? habit.reminderTime : '',
    createdDate: DATE_RE.test(habit.createdAt) ? habit.createdAt : todayKey,
  };
}

function sanitizeHydrationEntries(entries: HydrationEntry[]): HydrationEntry[] {
  return entries.slice(0, 40).map((entry) => ({
    id: clampString(entry.id, 64) || `w-${Date.now()}`,
    amountMl: Math.min(5000, Math.max(1, Math.round(entry.amountMl))),
    label: clampString(entry.label, 60) || 'Water',
    timestamp: sanitizeTime(entry.timestamp, '12:00'),
  }));
}

function sanitizeReminderPayload(uid: string, rule: ReminderRule) {
  const days = Array.from(
    new Set(
      (rule.daysOfWeek ?? []).filter(
        (d): d is number => Number.isInteger(d) && d >= 0 && d <= 6
      )
    )
  ).slice(0, 7);

  return {
    ownerId: uid,
    title: clampString(rule.title, 60) || 'Reminder',
    time: sanitizeTime(rule.time, '09:00'),
    type: rule.type === 'hydration' ? 'hydration' : 'habit',
    habitId: clampString(rule.habitId, 128),
    daysOfWeek: days.length > 0 ? days : [0, 1, 2, 3, 4, 5, 6],
    enabled: Boolean(rule.enabled),
    note: clampString(rule.note, 140),
  };
}

export async function signInWithGoogleAccount(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signInWithEmailPassword(email: string, password: string): Promise<User> {
  const result = await signInWithEmailAndPassword(auth, email.trim(), password);
  return result.user;
}

export async function registerWithEmailPassword(
  email: string,
  password: string,
  displayName?: string
): Promise<User> {
  const result = await createUserWithEmailAndPassword(auth, email.trim(), password);
  const trimmedName = clampString(displayName, 100);
  if (trimmedName) {
    await updateProfile(result.user, { displayName: trimmedName });
  }
  try {
    await sendEmailVerification(result.user);
  } catch {
    // Allow registration to succeed even if verification email rate-limits; user can resend in modal
  }
  return result.user;
}

export async function requestPasswordReset(email: string): Promise<void> {
  await sendPasswordResetEmail(auth, email.trim());
}

export async function resendVerificationEmail(user: User): Promise<void> {
  await sendEmailVerification(user);
}

export async function refreshUserVerificationStatus(user: User): Promise<boolean> {
  await user.reload();
  await user.getIdToken(true);
  return Boolean(auth.currentUser?.emailVerified);
}

export async function signOutAccount(): Promise<void> {
  await signOut(auth);
}

/**
 * One-time safe cleanup for existing accounts created before demo seed data was removed.
 * Only deletes exact legacy demo IDs (h-sunlight, rem-morning-routine, w-[0-6]-[1-4], etc.)
 * and never touches any custom habit, drink, or reminder created by the user.
 */
async function cleanupLegacySeedCloudData(uid: string): Promise<void> {
  const [habitsSnap, logsSnap, remindersSnap] = await Promise.all([
    getDocs(query(collection(db, 'users', uid, 'habits'), where('ownerId', '==', uid))),
    getDocs(query(collection(db, 'users', uid, 'dailyLogs'), where('ownerId', '==', uid))),
    getDocs(query(collection(db, 'users', uid, 'reminders'), where('ownerId', '==', uid))),
  ]);

  const batch = writeBatch(db);
  let pendingOps = 0;

  for (const docSnap of habitsSnap.docs) {
    if (LEGACY_SEED_HABIT_IDS.has(docSnap.id)) {
      batch.delete(docSnap.ref);
      pendingOps++;
    }
  }

  for (const docSnap of remindersSnap.docs) {
    if (LEGACY_SEED_REMINDER_IDS.has(docSnap.id)) {
      batch.delete(docSnap.ref);
      pendingOps++;
    }
  }

  for (const docSnap of logsSnap.docs) {
    const data = docSnap.data();
    const rawCounts = (data.habitCounts as Record<string, number>) ?? {};
    const rawEntries = Array.isArray(data.hydrationEntries)
      ? (data.hydrationEntries as HydrationEntry[])
      : [];

    const hasLegacyHabitCount = Object.keys(rawCounts).some((id) =>
      LEGACY_SEED_HABIT_IDS.has(id)
    );
    const hasLegacyHydration = rawEntries.some((entry) =>
      isLegacySeedHydrationEntryId(String(entry.id ?? ''))
    );

    if (!hasLegacyHabitCount && !hasLegacyHydration) continue;

    const cleanedCounts: Record<string, number> = {};
    for (const [habitId, value] of Object.entries(rawCounts)) {
      if (!LEGACY_SEED_HABIT_IDS.has(habitId)) {
        cleanedCounts[habitId] = value;
      }
    }
    const cleanedEntries = sanitizeHydrationEntries(
      rawEntries.filter((entry) => !isLegacySeedHydrationEntryId(String(entry.id ?? '')))
    );

    if (Object.keys(cleanedCounts).length === 0 && cleanedEntries.length === 0) {
      batch.delete(docSnap.ref);
    } else {
      batch.update(docSnap.ref, {
        habitCounts: cleanedCounts,
        hydrationEntries: cleanedEntries,
        updatedAt: serverTimestamp(),
      });
    }
    pendingOps++;
  }

  if (pendingOps > 0) {
    await batch.commit();
  }
}

/**
 * Ensures the signed-in user has a cloud profile document.
 * For brand-new cloud accounts, uploads only custom items the user created locally
 * before signing in (never legacy demo data).
 */
export async function ensureUserCloudAccount(
  user: User,
  localState: TrackerState,
  languagePref: LanguagePreference,
  todayKey: string
): Promise<boolean> {
  const userPath = `users/${user.uid}`;
  const userRef = doc(db, 'users', user.uid);

  let existingSnap;
  try {
    existingSnap = await getDoc(userRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, userPath);
  }

  if (existingSnap.exists()) {
    // Refresh profile metadata if changed
    try {
      await updateDoc(userRef, {
        displayName: clampString(user.displayName, 100),
        email: clampString(user.email, 200),
        photoURL: clampString(user.photoURL, 500),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, userPath);
    }
    try {
      await cleanupLegacySeedCloudData(user.uid);
    } catch {
      // Non-fatal: continue syncing even if cleanup is skipped offline
    }
    return false; // Existing cloud account — cloud state will load via snapshots
  }

  const cleanLocalState = stripLegacySeedData(localState);

  // Brand-new cloud account: Step 1 create /users/{uid} FIRST so Master Gate exists() passes
  try {
    await setDoc(userRef, {
      uid: user.uid,
      displayName: clampString(user.displayName, 100),
      email: clampString(user.email, 200),
      photoURL: clampString(user.photoURL, 500),
      hydrationGoalMl: Math.min(10000, Math.max(500, Math.round(cleanLocalState.hydrationGoalMl))),
      volumeUnit: cleanLocalState.volumeUnit === 'oz' ? 'oz' : 'ml',
      darkMode: Boolean(cleanLocalState.darkMode),
      language: languagePref,
      hydrationSchedule: sanitizeSchedule(cleanLocalState.hydrationSchedule),
      emailUpdatesOptIn: Boolean(cleanLocalState.emailUpdatesOptIn),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, userPath);
  }

  // Step 2: batch-upload only custom local habits, dailyLogs, and reminders created before sign-in
  try {
    const batch = writeBatch(db);
    let pendingWrites = 0;

    for (const habit of cleanLocalState.habits) {
      const ref = doc(db, 'users', user.uid, 'habits', habit.id);
      batch.set(ref, {
        ...sanitizeHabitPayload(user.uid, habit, todayKey),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      pendingWrites++;
    }

    const allDateKeys = Array.from(
      new Set([
        ...Object.keys(cleanLocalState.habitLogs),
        ...Object.keys(cleanLocalState.hydrationLogs),
      ])
    ).filter((k) => DATE_RE.test(k));

    for (const dateKey of allDateKeys) {
      const counts = cleanLocalState.habitLogs[dateKey] ?? {};
      const entries = sanitizeHydrationEntries(cleanLocalState.hydrationLogs[dateKey] ?? []);
      if (Object.keys(counts).length === 0 && entries.length === 0) continue;

      const ref = doc(db, 'users', user.uid, 'dailyLogs', dateKey);
      batch.set(ref, {
        ownerId: user.uid,
        dateKey,
        habitCounts: counts,
        hydrationEntries: entries,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      pendingWrites++;
    }

    for (const reminder of cleanLocalState.reminders) {
      const ref = doc(db, 'users', user.uid, 'reminders', reminder.id);
      batch.set(ref, {
        ...sanitizeReminderPayload(user.uid, reminder),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      pendingWrites++;
    }

    if (pendingWrites > 0) {
      await batch.commit();
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${user.uid}/*`);
  }

  return true;
}

export interface CloudUserProfileData {
  hydrationGoalMl: number;
  volumeUnit: VolumeUnit;
  darkMode: boolean;
  language: LanguagePreference;
  hydrationSchedule: HydrationScheduleConfig;
  emailUpdatesOptIn: boolean;
}

export interface CloudSyncCallbacks {
  onProfile: (profile: CloudUserProfileData) => void;
  onHabits: (habits: Habit[]) => void;
  onDailyLogs: (
    habitLogs: Record<string, Record<string, number>>,
    hydrationLogs: Record<string, HydrationEntry[]>
  ) => void;
  onReminders: (reminders: ReminderRule[]) => void;
}

/** Subscribe to real-time cross-device updates for the authenticated user */
export function subscribeToUserCloudData(
  uid: string,
  callbacks: CloudSyncCallbacks
): Unsubscribe {
  const unsubs: Unsubscribe[] = [];

  const userPath = `users/${uid}`;
  unsubs.push(
    onSnapshot(
      doc(db, 'users', uid),
      (snap) => {
        if (!snap.exists()) return;
        const d = snap.data();
        callbacks.onProfile({
          hydrationGoalMl:
            typeof d.hydrationGoalMl === 'number' ? d.hydrationGoalMl : 2500,
          volumeUnit: d.volumeUnit === 'oz' ? 'oz' : 'ml',
          darkMode: Boolean(d.darkMode),
          language: (d.language as LanguagePreference) ?? 'system',
          hydrationSchedule: d.hydrationSchedule as HydrationScheduleConfig,
          emailUpdatesOptIn: Boolean(d.emailUpdatesOptIn),
        });
      },
      (error) => handleFirestoreError(error, OperationType.GET, userPath)
    )
  );

  const habitsPath = `users/${uid}/habits`;
  const habitsQuery = query(
    collection(db, 'users', uid, 'habits'),
    where('ownerId', '==', uid)
  );
  unsubs.push(
    onSnapshot(
      habitsQuery,
      (snap) => {
        const list: Habit[] = snap.docs.map((docSnap) => {
          const d = docSnap.data();
          return {
            id: docSnap.id,
            name: String(d.name ?? ''),
            category: (d.category as HabitCategory) ?? 'Wellness',
            timeOfDay: (d.timeOfDay as TimeOfDay) ?? 'morning',
            targetCount: Number(d.targetCount ?? 1),
            unitLabel: d.unitLabel ? String(d.unitLabel) : undefined,
            reminderTime: d.reminderTime ? String(d.reminderTime) : undefined,
            createdAt: String(d.createdDate ?? ''),
          };
        });
        callbacks.onHabits(list);
      },
      (error) => handleFirestoreError(error, OperationType.LIST, habitsPath)
    )
  );

  const logsPath = `users/${uid}/dailyLogs`;
  const logsQuery = query(
    collection(db, 'users', uid, 'dailyLogs'),
    where('ownerId', '==', uid)
  );
  unsubs.push(
    onSnapshot(
      logsQuery,
      (snap) => {
        const habitLogs: Record<string, Record<string, number>> = {};
        const hydrationLogs: Record<string, HydrationEntry[]> = {};
        for (const docSnap of snap.docs) {
          const d = docSnap.data();
          const key = String(d.dateKey ?? docSnap.id);
          habitLogs[key] = (d.habitCounts as Record<string, number>) ?? {};
          hydrationLogs[key] = Array.isArray(d.hydrationEntries)
            ? (d.hydrationEntries as HydrationEntry[])
            : [];
        }
        callbacks.onDailyLogs(habitLogs, hydrationLogs);
      },
      (error) => handleFirestoreError(error, OperationType.LIST, logsPath)
    )
  );

  const remindersPath = `users/${uid}/reminders`;
  const remindersQuery = query(
    collection(db, 'users', uid, 'reminders'),
    where('ownerId', '==', uid)
  );
  unsubs.push(
    onSnapshot(
      remindersQuery,
      (snap) => {
        const list: ReminderRule[] = snap.docs.map((docSnap) => {
          const d = docSnap.data();
          return {
            id: docSnap.id,
            title: String(d.title ?? ''),
            time: String(d.time ?? '09:00'),
            type: d.type === 'hydration' ? 'hydration' : 'habit',
            habitId: d.habitId ? String(d.habitId) : undefined,
            daysOfWeek: Array.isArray(d.daysOfWeek) ? (d.daysOfWeek as number[]) : [0, 1, 2, 3, 4, 5, 6],
            enabled: Boolean(d.enabled),
            note: d.note ? String(d.note) : undefined,
          };
        });
        callbacks.onReminders(list);
      },
      (error) => handleFirestoreError(error, OperationType.LIST, remindersPath)
    )
  );

  return () => {
    for (const unsub of unsubs) unsub();
  };
}

export async function syncUserPreferences(
  uid: string,
  patch: Partial<{
    hydrationGoalMl: number;
    volumeUnit: VolumeUnit;
    darkMode: boolean;
    language: LanguagePreference;
    hydrationSchedule: HydrationScheduleConfig;
    emailUpdatesOptIn: boolean;
  }>
): Promise<void> {
  const userPath = `users/${uid}`;
  const payload: Record<string, unknown> = { updatedAt: serverTimestamp() };
  if (patch.hydrationGoalMl !== undefined) {
    payload.hydrationGoalMl = Math.min(10000, Math.max(500, Math.round(patch.hydrationGoalMl)));
  }
  if (patch.volumeUnit !== undefined) {
    payload.volumeUnit = patch.volumeUnit === 'oz' ? 'oz' : 'ml';
  }
  if (patch.darkMode !== undefined) {
    payload.darkMode = Boolean(patch.darkMode);
  }
  if (patch.language !== undefined) {
    payload.language = patch.language;
  }
  if (patch.hydrationSchedule !== undefined) {
    payload.hydrationSchedule = sanitizeSchedule(patch.hydrationSchedule);
  }
  if (patch.emailUpdatesOptIn !== undefined) {
    payload.emailUpdatesOptIn = Boolean(patch.emailUpdatesOptIn);
  }

  try {
    await updateDoc(doc(db, 'users', uid), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, userPath);
  }
}

export async function syncUpsertHabit(
  uid: string,
  habit: Habit,
  todayKey: string,
  isNew: boolean
): Promise<void> {
  const habitPath = `users/${uid}/habits/${habit.id}`;
  const ref = doc(db, 'users', uid, 'habits', habit.id);
  const clean = sanitizeHabitPayload(uid, habit, todayKey);

  try {
    if (isNew) {
      await setDoc(ref, {
        ...clean,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        name: clean.name,
        category: clean.category,
        timeOfDay: clean.timeOfDay,
        targetCount: clean.targetCount,
        unitLabel: clean.unitLabel,
        reminderTime: clean.reminderTime,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(
      error,
      isNew ? OperationType.CREATE : OperationType.UPDATE,
      habitPath
    );
  }
}

export async function syncDeleteHabit(uid: string, habitId: string): Promise<void> {
  const habitPath = `users/${uid}/habits/${habitId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'habits', habitId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, habitPath);
  }
}

export async function syncDailyLog(
  uid: string,
  dateKey: string,
  habitCounts: Record<string, number>,
  hydrationEntries: HydrationEntry[]
): Promise<void> {
  if (!DATE_RE.test(dateKey)) return;
  const logPath = `users/${uid}/dailyLogs/${dateKey}`;
  const ref = doc(db, 'users', uid, 'dailyLogs', dateKey);
  const cleanEntries = sanitizeHydrationEntries(hydrationEntries);

  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      await updateDoc(ref, {
        habitCounts,
        hydrationEntries: cleanEntries,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        ownerId: uid,
        dateKey,
        habitCounts,
        hydrationEntries: cleanEntries,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, logPath);
  }
}

export async function syncUpsertReminder(
  uid: string,
  rule: ReminderRule,
  isNew: boolean
): Promise<void> {
  const remPath = `users/${uid}/reminders/${rule.id}`;
  const ref = doc(db, 'users', uid, 'reminders', rule.id);
  const clean = sanitizeReminderPayload(uid, rule);

  try {
    if (isNew) {
      await setDoc(ref, {
        ...clean,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        title: clean.title,
        time: clean.time,
        type: clean.type,
        habitId: clean.habitId,
        daysOfWeek: clean.daysOfWeek,
        enabled: clean.enabled,
        note: clean.note,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(
      error,
      isNew ? OperationType.CREATE : OperationType.UPDATE,
      remPath
    );
  }
}

export async function syncToggleReminder(
  uid: string,
  reminderId: string,
  enabled: boolean
): Promise<void> {
  const remPath = `users/${uid}/reminders/${reminderId}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'reminders', reminderId), {
      enabled: Boolean(enabled),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, remPath);
  }
}

export async function syncDeleteReminder(uid: string, reminderId: string): Promise<void> {
  const remPath = `users/${uid}/reminders/${reminderId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'reminders', reminderId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, remPath);
  }
}

export type { Timestamp };
