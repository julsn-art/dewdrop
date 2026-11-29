import { useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, BellRing, ChevronRight, Droplets, ShieldAlert, X } from 'lucide-react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import type {
  Habit,
  HabitCategory,
  HabitFilter,
  HydrationScheduleConfig,
  ReminderRule,
  TabId,
  TimeOfDay,
  TrackerState,
  VolumeUnit,
} from './types/tracker';
import type { LanguagePreference, SupportedLanguage } from './i18n/translations';
import {
  getDictionary,
  getLanguageMeta,
  interpolate,
  loadSavedLanguagePreference,
  resolveInitialLanguage,
  saveLanguagePreference,
} from './i18n/i18n';
import {
  calculateOverallStreak,
  createEmptyState,
  evaluateHydrationSafety,
  formatDateKey,
  formatFriendlyTime,
  formatReadableDate,
  formatVolume,
  getHabitCountForDay,
  getNextHabitCount,
  getNextUpcomingReminder,
  getWeeklySummaries,
  parseDateKey,
  type HydrationSafetyAssessment,
} from './utils/trackerLogic';
import { clearTrackerState, loadTrackerState, saveTrackerState } from './utils/storage';
import { auth } from './firebase';
import {
  ensureUserCloudAccount,
  refreshUserVerificationStatus,
  registerWithEmailPassword,
  requestPasswordReset,
  resendVerificationEmail,
  signInWithEmailPassword,
  signInWithGoogleAccount,
  signOutAccount,
  subscribeToUserCloudData,
  syncDailyLog,
  syncDeleteHabit,
  syncDeleteReminder,
  syncToggleReminder,
  syncUpsertHabit,
  syncUpsertReminder,
  syncUserPreferences,
} from './services/cloudSync';
import { getSiteCopy } from './i18n/siteCopy';
import { getReleaseLinks } from './config/releases';
import {
  isRunningNativeApp,
  isRunningStandalone,
  resolveSiteRoute,
  routeToHash,
  type SiteRoute,
} from './utils/siteRouter';
import {
  getDeviceNotificationPermission,
  requestDeviceNotificationPermission,
  sendImmediateDeviceNotification,
  syncNativeScheduledNotifications,
} from './services/nativeNotifications';
import { NavigationShell } from './components/NavigationShell';
import { WeeklyStreakStrip } from './components/WeeklyStreakStrip';
import { HabitList } from './components/HabitList';
import { HydrationWidget } from './components/HydrationWidget';
import { StreaksView } from './components/StreaksView';
import { RemindersView } from './components/RemindersView';
import { HabitModal } from './components/HabitModal';
import { HydrationGoalModal } from './components/HydrationGoalModal';
import { AccountModal } from './components/AccountModal';
import { LanguageOnboardingModal } from './components/LanguageOnboardingModal';
import { SiteHeader } from './components/SiteHeader';
import { SiteFooter } from './components/SiteFooter';
import { LandingPage } from './components/LandingPage';
import { GetAppPage } from './components/GetAppPage';
import { OfflineIndicator } from './components/OfflineIndicator';
import { WaterBackdrop } from './components/WaterBackdrop';

interface SnackbarState {
  message: string;
  undoAction?: () => void;
}

interface NotificationPreview {
  title: string;
  body: string;
  timeLabel: string;
  variant?: 'info' | 'caution' | 'danger';
}

function getCurrentTimeHHMM(): string {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
}

export default function App() {
  const todayKey = useMemo(() => formatDateKey(new Date()), []);

  // Resolve initial language (system language auto-detection + first-start fallback)
  const initialLang = useMemo(() => {
    const params = new URLSearchParams(window.location.search);
    return resolveInitialLanguage({
      savedPreference: loadSavedLanguagePreference(),
      navigatorLanguages: navigator.languages,
      navigatorLanguage: navigator.language,
      queryLang: params.get('lang'),
      forceFirstStart: params.get('firststart') === '1',
    });
  }, []);

  const [languagePreference, setLanguagePreference] = useState<LanguagePreference>(
    initialLang.preference
  );
  const [activeLanguage, setActiveLanguage] = useState<SupportedLanguage>(
    initialLang.activeLanguage
  );
  const [showLanguageOnboarding, setShowLanguageOnboarding] = useState<boolean>(
    initialLang.needsFirstStartPrompt
  );

  const isNativeApp = useMemo(() => isRunningNativeApp(), []);

  const [siteRoute, setSiteRoute] = useState<SiteRoute>(() =>
    resolveSiteRoute({
      hash: window.location.hash,
      search: window.location.search,
      isStandalone: isRunningStandalone(),
      isNativeShell: isRunningNativeApp(),
    })
  );

  const [state, setState] = useState<TrackerState>(() => loadTrackerState());
  const stateRef = useRef<TrackerState>(state);
  stateRef.current = state;

  const [activeTab, setActiveTab] = useState<TabId>('today');
  const [selectedDateKey, setSelectedDateKey] = useState<string>(todayKey);
  const [habitFilter, setHabitFilter] = useState<HabitFilter>('all');

  const [habitModalOpen, setHabitModalOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  const [goalModalOpen, setGoalModalOpen] = useState(false);
  const [accountModalOpen, setAccountModalOpen] = useState(false);

  // Firebase Auth & Cloud Sync state
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isSyncingCloud, setIsSyncingCloud] = useState(false);

  const [snackbar, setSnackbar] = useState<SnackbarState | null>(null);
  const snackbarTimerRef = useRef<number | null>(null);

  const [testNotification, setTestNotification] = useState<NotificationPreview | null>(null);
  const notifTimerRef = useRef<number | null>(null);
  const [rippleKey, setRippleKey] = useState(0);
  const [siteWaterRatio, setSiteWaterRatio] = useState(0.55);
  const [browserNotificationPermission, setBrowserNotificationPermission] = useState<
    NotificationPermission | 'unsupported'
  >(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      return window.Notification.permission;
    }
    return 'unsupported';
  });

  const t = useMemo(() => getDictionary(activeLanguage), [activeLanguage]);
  const siteCopy = useMemo(() => getSiteCopy(activeLanguage), [activeLanguage]);
  const releases = useMemo(() => getReleaseLinks(), []);
  const locale = useMemo(() => getLanguageMeta(activeLanguage).locale, [activeLanguage]);

  // Keep siteRoute synced with browser hash history
  useEffect(() => {
    const onHashChange = () => {
      setSiteRoute(
        resolveSiteRoute({
          hash: window.location.hash,
          search: window.location.search,
          isStandalone: isRunningStandalone(),
          isNativeShell: isNativeApp,
        })
      );
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [isNativeApp]);

  const navigateSite = (nextRoute: SiteRoute) => {
    const nextHash = routeToHash(nextRoute);
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
    setSiteRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleJumpToFeatures = () => {
    if (siteRoute !== 'home') {
      navigateSite('home');
      window.setTimeout(() => {
        document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Keep <html lang="..."> synced
  useEffect(() => {
    document.documentElement.lang = activeLanguage;
  }, [activeLanguage]);

  // Hydrate native Android/iOS or browser notification permission on mount
  useEffect(() => {
    let active = true;
    void getDeviceNotificationPermission().then((perm) => {
      if (active) setBrowserNotificationPermission(perm);
    });
    return () => {
      active = false;
    };
  }, []);

  // Automatically sync repeating local notifications on Android (.apk) & iOS (.ipa)
  useEffect(() => {
    if (browserNotificationPermission !== 'granted') return;
    void syncNativeScheduledNotifications({
      reminders: state.reminders,
      hydrationSchedule: state.hydrationSchedule,
      hydrationTitle: t.testNotificationTitle,
      hydrationBody: interpolate(t.testNotificationBody, {
        tone: state.hydrationSchedule.soundLabel,
      }),
      defaultHabitBody: t.reminderSchedulesSubtitle,
    });
  }, [
    browserNotificationPermission,
    state.reminders,
    state.hydrationSchedule,
    t.testNotificationTitle,
    t.testNotificationBody,
    t.reminderSchedulesSubtitle,
  ]);

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (state.darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.darkMode]);

  // Always cache to localStorage for fast offline startup
  useEffect(() => {
    saveTrackerState(state);
  }, [state]);

  // Firebase Auth & Real-Time Firestore Cross-Device Sync
  const [authSyncEpoch, setAuthSyncEpoch] = useState(0);

  useEffect(() => {
    let unsubCloud: (() => void) | null = null;
    let active = true;

    const unsubAuth = onAuthStateChanged(auth, async (user) => {
      if (unsubCloud) {
        unsubCloud();
        unsubCloud = null;
      }

      setCurrentUser(user);
      // Firestore security rules strictly require email_verified == true.
      // For brand-new email/password users, stay on local storage until they verify their email.
      if (!user || !user.emailVerified) {
        setIsSyncingCloud(false);
        return;
      }

      setIsSyncingCloud(true);
      try {
        await ensureUserCloudAccount(
          user,
          stateRef.current,
          languagePreference,
          todayKey
        );
        if (!active) return;

        unsubCloud = subscribeToUserCloudData(user.uid, {
          onProfile: (profile) => {
            setState((prev) => ({
              ...prev,
              hydrationGoalMl: profile.hydrationGoalMl,
              volumeUnit: profile.volumeUnit,
              darkMode: profile.darkMode,
              hydrationSchedule: profile.hydrationSchedule ?? prev.hydrationSchedule,
              emailUpdatesOptIn: profile.emailUpdatesOptIn,
            }));
            if (profile.language) {
              setLanguagePreference(profile.language);
              saveLanguagePreference(profile.language);
              if (profile.language === 'system') {
                setActiveLanguage(initialLang.detectedSystemLanguage ?? 'en');
              } else {
                setActiveLanguage(profile.language);
                setShowLanguageOnboarding(false);
              }
            }
          },
          onHabits: (habits) => {
            setState((prev) => ({ ...prev, habits }));
          },
          onDailyLogs: (habitLogs, hydrationLogs) => {
            setState((prev) => ({
              ...prev,
              habitLogs,
              hydrationLogs,
            }));
          },
          onReminders: (reminders) => {
            setState((prev) => ({ ...prev, reminders }));
          },
        });
      } catch (err) {
        console.error('Cloud sync initialization failed, continuing locally:', err);
        if (active) {
          showSnackbar(t.snackSyncOffline);
        }
      } finally {
        if (active) setIsSyncingCloud(false);
      }
    });

    return () => {
      active = false;
      unsubAuth();
      if (unsubCloud) unsubCloud();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [todayKey, authSyncEpoch]);

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      if (snackbarTimerRef.current) window.clearTimeout(snackbarTimerRef.current);
      if (notifTimerRef.current) window.clearTimeout(notifTimerRef.current);
    };
  }, []);

  const showSnackbar = (message: string, undoAction?: () => void) => {
    if (snackbarTimerRef.current) {
      window.clearTimeout(snackbarTimerRef.current);
    }
    setSnackbar({ message, undoAction });
    snackbarTimerRef.current = window.setTimeout(() => {
      setSnackbar(null);
    }, 4500);
  };

  const triggerTestNotification = (
    title: string,
    body: string,
    variant: 'info' | 'caution' | 'danger' = 'info'
  ) => {
    if (notifTimerRef.current) {
      window.clearTimeout(notifTimerRef.current);
    }
    setTestNotification({
      title,
      body,
      timeLabel: t.now,
      variant,
    });
    notifTimerRef.current = window.setTimeout(() => {
      setTestNotification(null);
    }, variant === 'info' ? 6000 : 10000);

    // Also fire real OS-level notification on Android, iOS, or permitted browser
    void sendImmediateDeviceNotification(title, body).then((sent) => {
      if (sent) {
        setBrowserNotificationPermission('granted');
      }
    });
  };

  const handleEnableBrowserNotifications = async () => {
    const result = await requestDeviceNotificationPermission();
    setBrowserNotificationPermission(result);
    if (result === 'granted') {
      void syncNativeScheduledNotifications({
        reminders: stateRef.current.reminders,
        hydrationSchedule: stateRef.current.hydrationSchedule,
        hydrationTitle: t.testNotificationTitle,
        hydrationBody: interpolate(t.testNotificationBody, {
          tone: stateRef.current.hydrationSchedule.soundLabel,
        }),
        defaultHabitBody: t.reminderSchedulesSubtitle,
      });
    }
  };

  const notifyOverhydration = (safety: HydrationSafetyAssessment) => {
    if (safety.level === 'safe') return;
    const isDanger = safety.level === 'danger';
    const title = isDanger ? t.overhydrationDangerTitle : t.overhydrationCautionTitle;
    const hourlyText = formatVolume(safety.lastHourMl, state.volumeUnit, locale);
    const totalText = formatVolume(safety.totalMl, state.volumeUnit, locale);

    let detail: string;
    if (safety.reasons.includes('hourly_danger')) {
      detail = interpolate(t.overhydrationHourlyDanger, { hourly: hourlyText });
    } else if (safety.reasons.includes('daily_danger')) {
      detail = interpolate(t.overhydrationDailyDanger, { total: totalText });
    } else if (safety.reasons.includes('hourly_caution')) {
      detail = interpolate(t.overhydrationHourlyCaution, { hourly: hourlyText });
    } else {
      detail = interpolate(t.overhydrationDailyCaution, { total: totalText });
    }

    const body = `${detail} ${t.overhydrationAdvice}`;
    triggerTestNotification(title, body, safety.level);
  };

  const isCloudReady = Boolean(currentUser && currentUser.emailVerified);

  const handleChangeLanguage = (pref: LanguagePreference) => {
    setLanguagePreference(pref);
    saveLanguagePreference(pref);
    if (pref === 'system') {
      if (initialLang.detectedSystemLanguage) {
        setActiveLanguage(initialLang.detectedSystemLanguage);
      } else {
        setShowLanguageOnboarding(true);
      }
    } else {
      setActiveLanguage(pref);
      setShowLanguageOnboarding(false);
    }
    if (currentUser && currentUser.emailVerified) {
      void syncUserPreferences(currentUser.uid, { language: pref });
    }
  };

  const handleConfirmOnboardingLanguage = (lang: SupportedLanguage) => {
    setLanguagePreference(lang);
    setActiveLanguage(lang);
    saveLanguagePreference(lang);
    setShowLanguageOnboarding(false);
    if (currentUser && currentUser.emailVerified) {
      void syncUserPreferences(currentUser.uid, { language: lang });
    }
  };

  const handleSignInWithGoogle = async () => {
    const user = await signInWithGoogleAccount();
    showSnackbar(
      interpolate(t.snackSignedIn, { name: user.displayName || user.email || 'Google' })
    );
  };

  const handleSignInWithEmail = async (email: string, password: string) => {
    const user = await signInWithEmailPassword(email, password);
    showSnackbar(
      interpolate(t.snackSignedIn, { name: user.displayName || user.email || 'Account' })
    );
  };

  const handleRegisterWithEmail = async (
    email: string,
    password: string,
    displayName: string,
    updatesOptIn: boolean
  ) => {
    setState((prev) => ({ ...prev, emailUpdatesOptIn: updatesOptIn }));
    const user = await registerWithEmailPassword(email, password, displayName);
    setCurrentUser(user);
    showSnackbar(t.verificationSentMsg);
  };

  const handleResetPassword = async (email: string) => {
    await requestPasswordReset(email);
  };

  const handleResendVerification = async () => {
    if (!currentUser) return;
    await resendVerificationEmail(currentUser);
  };

  const handleCheckVerification = async (): Promise<boolean> => {
    if (!currentUser) return false;
    const verified = await refreshUserVerificationStatus(currentUser);
    if (verified) {
      setAuthSyncEpoch((n) => n + 1);
      showSnackbar(t.verificationConfirmedSnack);
    }
    return verified;
  };

  const handleToggleEmailUpdates = (enabled: boolean) => {
    setState((prev) => ({ ...prev, emailUpdatesOptIn: enabled }));
    if (currentUser && currentUser.emailVerified) {
      void syncUserPreferences(currentUser.uid, { emailUpdatesOptIn: enabled });
    }
    showSnackbar(enabled ? t.emailUpdatesEnabledSnack : t.emailUpdatesDisabledSnack);
  };

  const handleSignOut = async () => {
    await signOutAccount();
    clearTrackerState();
    setState((prev) => ({
      ...createEmptyState(),
      darkMode: prev.darkMode,
      volumeUnit: prev.volumeUnit,
    }));
    showSnackbar(t.snackSignedOut);
  };

  const weeklySummaries = useMemo(
    () => getWeeklySummaries(state, todayKey, locale),
    [state, todayKey, locale]
  );

  const overallStreak = useMemo(
    () => calculateOverallStreak(state, todayKey),
    [state, todayKey]
  );

  const selectedDayHydrationEntries = state.hydrationLogs[selectedDateKey] ?? [];
  const selectedDaySummary =
    weeklySummaries.find((s) => s.dateKey === selectedDateKey) ??
    weeklySummaries[weeklySummaries.length - 1];
  const selectedDaySafety = useMemo(
    () => evaluateHydrationSafety(selectedDayHydrationEntries),
    [selectedDayHydrationEntries]
  );

  const nextReminder = useMemo(() => {
    const now = new Date();
    const currentMins = now.getHours() * 60 + now.getMinutes();
    return getNextUpcomingReminder(
      state.hydrationSchedule,
      state.reminders,
      parseDateKey(todayKey).getDay(),
      currentMins
    );
  }, [state.hydrationSchedule, state.reminders, todayKey]);

  const pushDailyLogToCloud = (
    dateKey: string,
    habitCounts: Record<string, number>,
    hydrationEntries: TrackerState['hydrationLogs'][string]
  ) => {
    if (!isCloudReady || !currentUser) return;
    void syncDailyLog(currentUser.uid, dateKey, habitCounts, hydrationEntries);
  };

  // One-tap Habit Check-in
  const handleCheckInHabit = (habitId: string) => {
    const habit = state.habits.find((h) => h.id === habitId);
    if (!habit) return;

    const prevDayCounts = state.habitLogs[selectedDateKey] ?? {};
    const prevCount = getHabitCountForDay(state.habitLogs, selectedDateKey, habitId);
    const nextCount = getNextHabitCount(prevCount, habit.targetCount);
    const nextDayCounts = { ...prevDayCounts, [habitId]: nextCount };
    const dayDrinks = state.hydrationLogs[selectedDateKey] ?? [];

    setState((prev) => ({
      ...prev,
      habitLogs: {
        ...prev.habitLogs,
        [selectedDateKey]: nextDayCounts,
      },
    }));
    setRippleKey((k) => k + 1);
    pushDailyLogToCloud(selectedDateKey, nextDayCounts, dayDrinks);

    const statusMsg =
      nextCount >= habit.targetCount
        ? interpolate(t.snackCheckedIn, { name: habit.name })
        : nextCount === 0
          ? interpolate(t.snackCleared, { name: habit.name })
          : interpolate(t.snackLoggedSteps, {
              count: nextCount,
              target: habit.targetCount,
              name: habit.name,
            });

    showSnackbar(statusMsg, () => {
      const revertedCounts = { ...nextDayCounts, [habitId]: prevCount };
      setState((prev) => ({
        ...prev,
        habitLogs: {
          ...prev.habitLogs,
          [selectedDateKey]: revertedCounts,
        },
      }));
      pushDailyLogToCloud(selectedDateKey, revertedCounts, dayDrinks);
    });
  };

  // Create or Update Habit
  const handleSaveHabit = (
    payload: {
      name: string;
      category: HabitCategory;
      timeOfDay: TimeOfDay;
      targetCount: number;
      unitLabel?: string;
      reminderTime?: string;
    },
    existingId?: string
  ) => {
    if (existingId) {
      const existing = state.habits.find((h) => h.id === existingId);
      const updatedHabit: Habit = {
        id: existingId,
        createdAt: existing?.createdAt ?? todayKey,
        ...payload,
      };
      setState((prev) => ({
        ...prev,
        habits: prev.habits.map((h) => (h.id === existingId ? updatedHabit : h)),
      }));
      if (isCloudReady && currentUser) {
        void syncUpsertHabit(currentUser.uid, updatedHabit, todayKey, false);
      }
      showSnackbar(interpolate(t.snackUpdated, { name: payload.name }));
    } else {
      const newHabit: Habit = {
        id: `h-${Date.now()}`,
        ...payload,
        createdAt: todayKey,
      };
      setState((prev) => ({
        ...prev,
        habits: [...prev.habits, newHabit],
      }));
      if (isCloudReady && currentUser) {
        void syncUpsertHabit(currentUser.uid, newHabit, todayKey, true);
      }
      showSnackbar(interpolate(t.snackAdded, { name: payload.name }));
    }
  };

  // Delete Habit
  const handleDeleteHabit = (habitId: string) => {
    const target = state.habits.find((h) => h.id === habitId);
    if (!target) return;

    setState((prev) => ({
      ...prev,
      habits: prev.habits.filter((h) => h.id !== habitId),
    }));
    if (isCloudReady && currentUser) {
      void syncDeleteHabit(currentUser.uid, habitId);
    }

    showSnackbar(interpolate(t.snackDeleted, { name: target.name }), () => {
      setState((prev) => ({
        ...prev,
        habits: [...prev.habits, target],
      }));
      if (isCloudReady && currentUser) {
        void syncUpsertHabit(currentUser.uid, target, todayKey, true);
      }
    });
  };

  // One-tap Hydration Log
  const handleAddDrink = (amountMl: number, label: string) => {
    const newEntry = {
      id: `w-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      amountMl,
      label,
      timestamp: getCurrentTimeHHMM(),
    };

    const prevDrinks = state.hydrationLogs[selectedDateKey] ?? [];
    const nextDrinks = [...prevDrinks, newEntry];
    const dayCounts = state.habitLogs[selectedDateKey] ?? {};

    const prevSafety = evaluateHydrationSafety(prevDrinks);
    const nextSafety = evaluateHydrationSafety(nextDrinks);

    setState((prev) => ({
      ...prev,
      hydrationLogs: {
        ...prev.hydrationLogs,
        [selectedDateKey]: nextDrinks,
      },
    }));
    setRippleKey((k) => k + 1);
    pushDailyLogToCloud(selectedDateKey, dayCounts, nextDrinks);

    // Notify immediately when crossing into caution/danger or continuing while in danger
    if (
      nextSafety.level === 'danger' ||
      (nextSafety.level === 'caution' && prevSafety.level === 'safe')
    ) {
      notifyOverhydration(nextSafety);
    }

    showSnackbar(
      interpolate(t.snackLoggedDrink, {
        vol: formatVolume(amountMl, state.volumeUnit, locale),
        label,
      }),
      () => {
        setState((prev) => ({
          ...prev,
          hydrationLogs: {
            ...prev.hydrationLogs,
            [selectedDateKey]: (prev.hydrationLogs[selectedDateKey] ?? []).filter(
              (e) => e.id !== newEntry.id
            ),
          },
        }));
        pushDailyLogToCloud(selectedDateKey, dayCounts, prevDrinks);
      }
    );
  };

  const handleUndoLastDrink = () => {
    const entries = state.hydrationLogs[selectedDateKey] ?? [];
    if (entries.length === 0) return;
    const removed = entries[entries.length - 1];
    const nextDrinks = entries.slice(0, -1);
    const dayCounts = state.habitLogs[selectedDateKey] ?? {};

    setState((prev) => ({
      ...prev,
      hydrationLogs: {
        ...prev.hydrationLogs,
        [selectedDateKey]: nextDrinks,
      },
    }));
    pushDailyLogToCloud(selectedDateKey, dayCounts, nextDrinks);

    showSnackbar(
      interpolate(t.snackRemoved, {
        label: formatVolume(removed.amountMl, state.volumeUnit, locale),
      }),
      () => {
        setState((prev) => ({
          ...prev,
          hydrationLogs: {
            ...prev.hydrationLogs,
            [selectedDateKey]: [...(prev.hydrationLogs[selectedDateKey] ?? []), removed],
          },
        }));
        pushDailyLogToCloud(selectedDateKey, dayCounts, entries);
      }
    );
  };

  const handleRemoveHydrationEntry = (entryId: string) => {
    const entries = state.hydrationLogs[selectedDateKey] ?? [];
    const target = entries.find((e) => e.id === entryId);
    if (!target) return;
    const nextDrinks = entries.filter((e) => e.id !== entryId);
    const dayCounts = state.habitLogs[selectedDateKey] ?? {};

    setState((prev) => ({
      ...prev,
      hydrationLogs: {
        ...prev.hydrationLogs,
        [selectedDateKey]: nextDrinks,
      },
    }));
    pushDailyLogToCloud(selectedDateKey, dayCounts, nextDrinks);

    showSnackbar(interpolate(t.snackRemoved, { label: target.label }), () => {
      setState((prev) => ({
        ...prev,
        hydrationLogs: {
          ...prev.hydrationLogs,
          [selectedDateKey]: [...(prev.hydrationLogs[selectedDateKey] ?? []), target],
        },
      }));
      pushDailyLogToCloud(selectedDateKey, dayCounts, entries);
    });
  };

  const handleSaveHydrationGoal = (goalMl: number, unit: VolumeUnit) => {
    setState((prev) => ({
      ...prev,
      hydrationGoalMl: goalMl,
      volumeUnit: unit,
    }));
    if (isCloudReady && currentUser) {
      void syncUserPreferences(currentUser.uid, {
        hydrationGoalMl: goalMl,
        volumeUnit: unit,
      });
    }
    showSnackbar(
      interpolate(t.snackGoalSet, { goal: formatVolume(goalMl, unit, locale) })
    );
  };

  const handleUpdateHydrationSchedule = (next: HydrationScheduleConfig) => {
    setState((prev) => ({
      ...prev,
      hydrationSchedule: next,
    }));
    if (isCloudReady && currentUser) {
      void syncUserPreferences(currentUser.uid, { hydrationSchedule: next });
    }
  };

  const handleToggleReminder = (id: string) => {
    const current = state.reminders.find((r) => r.id === id);
    const nextEnabled = current ? !current.enabled : true;
    setState((prev) => ({
      ...prev,
      reminders: prev.reminders.map((r) =>
        r.id === id ? { ...r, enabled: nextEnabled } : r
      ),
    }));
    if (isCloudReady && currentUser) {
      void syncToggleReminder(currentUser.uid, id, nextEnabled);
    }
  };

  const handleSaveReminder = (rule: Omit<ReminderRule, 'id'>, existingId?: string) => {
    if (existingId) {
      const updated: ReminderRule = { ...rule, id: existingId };
      setState((prev) => ({
        ...prev,
        reminders: prev.reminders.map((r) => (r.id === existingId ? updated : r)),
      }));
      if (isCloudReady && currentUser) {
        void syncUpsertReminder(currentUser.uid, updated, false);
      }
      showSnackbar(interpolate(t.snackUpdatedReminder, { title: rule.title }));
    } else {
      const created: ReminderRule = {
        ...rule,
        id: `rem-${Date.now()}`,
      };
      setState((prev) => ({
        ...prev,
        reminders: [...prev.reminders, created],
      }));
      if (isCloudReady && currentUser) {
        void syncUpsertReminder(currentUser.uid, created, true);
      }
      showSnackbar(
        interpolate(t.snackScheduledReminder, {
          title: rule.title,
          time: formatFriendlyTime(rule.time, locale),
        })
      );
    }
  };

  const handleDeleteReminder = (id: string) => {
    const target = state.reminders.find((r) => r.id === id);
    if (!target) return;
    setState((prev) => ({
      ...prev,
      reminders: prev.reminders.filter((r) => r.id !== id),
    }));
    if (isCloudReady && currentUser) {
      void syncDeleteReminder(currentUser.uid, id);
    }
    showSnackbar(interpolate(t.snackDeletedReminder, { title: target.title }), () => {
      setState((prev) => ({
        ...prev,
        reminders: [...prev.reminders, target],
      }));
      if (isCloudReady && currentUser) {
        void syncUpsertReminder(currentUser.uid, target, true);
      }
    });
  };

  const handleSetDarkMode = (nextDark: boolean) => {
    setState((prev) => ({ ...prev, darkMode: nextDark }));
    if (isCloudReady && currentUser) {
      void syncUserPreferences(currentUser.uid, { darkMode: nextDark });
    }
  };

  const handleToggleDarkMode = () => {
    handleSetDarkMode(!state.darkMode);
  };

  const readableDate = formatReadableDate(selectedDateKey, todayKey, locale, {
    today: t.today,
    yesterday: t.yesterday,
  });

  const headerMeta: Record<TabId, { title: string; subtitle: string }> = {
    today: {
      title: t.appName,
      subtitle: `${readableDate} · ${interpolate(t.todayDoneSummary, {
        done: selectedDaySummary.habitsCompleted,
        total: selectedDaySummary.habitsTotal,
      })}`,
    },
    hydration: {
      title: t.hydrationLogTitle,
      subtitle: `${readableDate} · ${interpolate(t.hydrationGoalSubtitle, {
        goal: formatVolume(state.hydrationGoalMl, state.volumeUnit, locale),
      })}`,
    },
    streaks: {
      title: t.weeklyStreaksTitle,
      subtitle: interpolate(t.activeStreakSubtitle, { count: overallStreak }),
    },
    reminders: {
      title: t.reminderSchedulesTitle,
      subtitle: t.reminderSchedulesSubtitle,
    },
  };

  if (siteRoute !== 'app') {
    const handleSiteWaterPulse = (nextRatio?: number) => {
      setRippleKey((k) => k + 1);
      if (typeof nextRatio === 'number') {
        setSiteWaterRatio(nextRatio);
      }
    };

    return (
      <div className="min-h-screen relative flex flex-col bg-transparent text-m3-on-surface">
        <WaterBackdrop
          darkMode={state.darkMode}
          hydrationRatio={siteWaterRatio}
          safetyLevel="safe"
          rippleKey={rippleKey}
        />

        <SiteHeader
          route={siteRoute}
          copy={siteCopy}
          onNavigate={navigateSite}
          onJumpToFeatures={handleJumpToFeatures}
        />

        {siteRoute === 'home' ? (
          <LandingPage
            copy={siteCopy}
            releases={releases}
            darkMode={state.darkMode}
            onNavigate={navigateSite}
            onTriggerWaterPulse={handleSiteWaterPulse}
          />
        ) : (
          <GetAppPage
            route={siteRoute}
            copy={siteCopy}
            releases={releases}
            onNavigate={navigateSite}
          />
        )}

        <SiteFooter
          copy={siteCopy}
          activeLanguage={activeLanguage}
          darkMode={state.darkMode}
          releases={releases}
          onNavigate={navigateSite}
          onJumpToFeatures={handleJumpToFeatures}
          onChangeLanguage={handleChangeLanguage}
          onSetDarkMode={handleSetDarkMode}
          onTriggerWaterPulse={() => handleSiteWaterPulse()}
        />

        <LanguageOnboardingModal
          open={showLanguageOnboarding}
          initialLanguage={activeLanguage}
          onConfirmLanguage={handleConfirmOnboardingLanguage}
        />

        <OfflineIndicator copy={siteCopy} />
      </div>
    );
  }

  return (
    <>
    <NavigationShell
      activeTab={activeTab}
      darkMode={state.darkMode}
      user={currentUser}
      t={t}
      siteCopy={siteCopy}
      headerTitle={headerMeta[activeTab].title}
      headerSubtitle={headerMeta[activeTab].subtitle}
      hydrationRatio={selectedDaySummary?.hydrationRatio ?? 0}
      safetyLevel={selectedDaySafety.level}
      rippleKey={rippleKey}
      onSelectTab={setActiveTab}
      onToggleDarkMode={handleToggleDarkMode}
      onOpenNewHabit={() => {
        setEditingHabit(null);
        setHabitModalOpen(true);
      }}
      onOpenAccountModal={() => setAccountModalOpen(true)}
      onOpenWebsite={isNativeApp ? undefined : () => navigateSite('home')}
      onOpenGetApp={isNativeApp ? undefined : () => navigateSite('get')}
    >
      {/* In-App Alert / Overhydration Safety Notification Banner */}
      {testNotification && (
        <div
          role={testNotification.variant && testNotification.variant !== 'info' ? 'alert' : 'status'}
          aria-live={testNotification.variant === 'danger' ? 'assertive' : 'polite'}
          data-testid={
            testNotification.variant && testNotification.variant !== 'info'
              ? 'overhydration-notification'
              : 'notification-preview'
          }
          className={`mb-5 rounded-3xl backdrop-blur-xl px-4 py-3.5 flex items-start justify-between gap-3 shadow-md border ${
            testNotification.variant === 'danger'
              ? 'bg-m3-error-container text-m3-on-error-container border-m3-error/50'
              : testNotification.variant === 'caution'
                ? 'bg-m3-tertiary-container text-m3-on-tertiary-container border-m3-tertiary/50'
                : 'bg-m3-secondary-container text-m3-on-secondary-container border-m3-secondary/35'
          }`}
        >
          <div className="flex items-start gap-3 min-w-0">
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                testNotification.variant === 'danger'
                  ? 'bg-m3-error text-white'
                  : testNotification.variant === 'caution'
                    ? 'bg-m3-tertiary text-m3-on-tertiary'
                    : 'bg-m3-secondary text-m3-on-secondary'
              }`}
            >
              {testNotification.variant === 'danger' ? (
                <ShieldAlert className="w-5 h-5" aria-hidden="true" />
              ) : testNotification.variant === 'caution' ? (
                <AlertTriangle className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Droplets className="w-5 h-5" aria-hidden="true" />
              )}
            </div>
            <div className="min-w-0">
              <div className="text-xs font-medium opacity-80">
                {t.appName} · {testNotification.timeLabel}
              </div>
              <div className="text-sm font-bold leading-snug">
                {testNotification.title}
              </div>
              <p className="text-xs mt-0.5 opacity-95 leading-relaxed">
                {testNotification.body}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setTestNotification(null)}
            aria-label={t.close}
            className="m3-interactive w-10 h-10 rounded-full flex items-center justify-center hover:bg-black/10 shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* TAB 1: TODAY */}
      {activeTab === 'today' && (
        <div className="space-y-6">
          <WeeklyStreakStrip
            summaries={weeklySummaries}
            selectedDateKey={selectedDateKey}
            overallStreak={overallStreak}
            t={t}
            onSelectDate={setSelectedDateKey}
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7">
              <HabitList
                habits={state.habits}
                habitLogs={state.habitLogs}
                selectedDateKey={selectedDateKey}
                todayKey={todayKey}
                filter={habitFilter}
                locale={locale}
                t={t}
                onChangeFilter={setHabitFilter}
                onCheckInHabit={handleCheckInHabit}
                onEditHabit={(habit) => {
                  setEditingHabit(habit);
                  setHabitModalOpen(true);
                }}
                onDeleteHabit={handleDeleteHabit}
                onOpenNewHabit={() => {
                  setEditingHabit(null);
                  setHabitModalOpen(true);
                }}
              />
            </div>

            <div className="lg:col-span-5 space-y-5">
              <HydrationWidget
                entries={selectedDayHydrationEntries}
                goalMl={state.hydrationGoalMl}
                unit={state.volumeUnit}
                dateLabel={readableDate}
                locale={locale}
                t={t}
                safety={selectedDaySafety}
                browserNotificationPermission={browserNotificationPermission}
                compact
                onAddDrink={handleAddDrink}
                onUndoLastDrink={handleUndoLastDrink}
                onRemoveEntry={handleRemoveHydrationEntry}
                onOpenGoalModal={() => setGoalModalOpen(true)}
                onEnableBrowserNotifications={handleEnableBrowserNotifications}
              />

              <button
                type="button"
                onClick={() => setActiveTab('reminders')}
                className="m3-interactive w-full rounded-3xl glass-surface border border-m3-outline-variant px-5 py-4 flex items-center justify-between gap-3 text-left hover:bg-m3-surface-low focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-m3-primary"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-11 h-11 rounded-2xl bg-m3-tertiary-container text-m3-on-tertiary-container flex items-center justify-center shrink-0">
                    <BellRing className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-medium text-m3-on-surface-variant">
                      {t.nextScheduledReminder}
                    </div>
                    {nextReminder ? (
                      <div className="text-sm font-semibold text-m3-on-surface truncate tabular-nums">
                        {formatFriendlyTime(nextReminder.time, locale)} ·{' '}
                        {nextReminder.source === 'hydration-interval'
                          ? t.hydrationCheckIn
                          : nextReminder.title}
                      </div>
                    ) : (
                      <div className="text-sm font-semibold text-m3-on-surface">
                        {t.remindersPausedPrompt}
                      </div>
                    )}
                  </div>
                </div>
                <ChevronRight
                  className="w-5 h-5 text-m3-on-surface-variant shrink-0"
                  aria-hidden="true"
                />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: HYDRATION */}
      {activeTab === 'hydration' && (
        <div className="space-y-6">
          <WeeklyStreakStrip
            summaries={weeklySummaries}
            selectedDateKey={selectedDateKey}
            overallStreak={overallStreak}
            t={t}
            onSelectDate={setSelectedDateKey}
          />
          <HydrationWidget
            entries={selectedDayHydrationEntries}
            goalMl={state.hydrationGoalMl}
            unit={state.volumeUnit}
            dateLabel={readableDate}
            locale={locale}
            t={t}
            safety={selectedDaySafety}
            browserNotificationPermission={browserNotificationPermission}
            compact={false}
            onAddDrink={handleAddDrink}
            onUndoLastDrink={handleUndoLastDrink}
            onRemoveEntry={handleRemoveHydrationEntry}
            onOpenGoalModal={() => setGoalModalOpen(true)}
            onEnableBrowserNotifications={handleEnableBrowserNotifications}
          />
        </div>
      )}

      {/* TAB 3: STREAKS */}
      {activeTab === 'streaks' && (
        <StreaksView
          habits={state.habits}
          habitLogs={state.habitLogs}
          weeklySummaries={weeklySummaries}
          overallStreak={overallStreak}
          hydrationGoalMl={state.hydrationGoalMl}
          volumeUnit={state.volumeUnit}
          todayKey={todayKey}
          locale={locale}
          t={t}
          onSelectDateAndGoToday={(dateKey) => {
            setSelectedDateKey(dateKey);
            setActiveTab('today');
          }}
        />
      )}

      {/* TAB 4: REMINDERS */}
      {activeTab === 'reminders' && (
        <RemindersView
          hydrationSchedule={state.hydrationSchedule}
          reminders={state.reminders}
          habits={state.habits}
          locale={locale}
          t={t}
          onUpdateHydrationSchedule={handleUpdateHydrationSchedule}
          onToggleReminder={handleToggleReminder}
          onSaveReminder={handleSaveReminder}
          onDeleteReminder={handleDeleteReminder}
          notificationPermission={browserNotificationPermission}
          onEnableNotifications={handleEnableBrowserNotifications}
          onTriggerTestNotification={triggerTestNotification}
        />
      )}

      {/* Modals */}
      <HabitModal
        open={habitModalOpen}
        editingHabit={editingHabit}
        t={t}
        onClose={() => setHabitModalOpen(false)}
        onSave={handleSaveHabit}
      />

      <HydrationGoalModal
        open={goalModalOpen}
        goalMl={state.hydrationGoalMl}
        unit={state.volumeUnit}
        locale={locale}
        t={t}
        onClose={() => setGoalModalOpen(false)}
        onSaveGoal={handleSaveHydrationGoal}
        onLogCustomDrink={handleAddDrink}
      />

      <AccountModal
        open={accountModalOpen}
        user={currentUser}
        isSyncing={isSyncingCloud}
        emailUpdatesOptIn={state.emailUpdatesOptIn}
        languagePreference={languagePreference}
        detectedSystemLanguage={initialLang.detectedSystemLanguage}
        isNativeApp={isNativeApp}
        t={t}
        onClose={() => setAccountModalOpen(false)}
        onSignInWithGoogle={handleSignInWithGoogle}
        onSignInWithEmail={handleSignInWithEmail}
        onRegisterWithEmail={handleRegisterWithEmail}
        onResetPassword={handleResetPassword}
        onResendVerification={handleResendVerification}
        onCheckVerification={handleCheckVerification}
        onToggleEmailUpdates={handleToggleEmailUpdates}
        onSignOut={handleSignOut}
        onChangeLanguage={handleChangeLanguage}
      />

      <LanguageOnboardingModal
        open={showLanguageOnboarding}
        initialLanguage={activeLanguage}
        onConfirmLanguage={handleConfirmOnboardingLanguage}
      />

      {/* Material 3 Undoable Snackbar */}
      {snackbar && (
        <div
          role="status"
          aria-live="polite"
          className="fixed z-50 bottom-20 md:bottom-6 left-4 right-4 sm:left-auto sm:right-6 sm:w-auto sm:min-w-[300px] sm:max-w-md rounded-2xl bg-m3-on-surface text-m3-surface px-4 py-3 flex items-center justify-between gap-4 shadow-lg"
        >
          <span className="text-sm font-medium leading-snug">{snackbar.message}</span>
          <div className="flex items-center gap-1 shrink-0">
            {snackbar.undoAction && (
              <button
                type="button"
                onClick={() => {
                  snackbar.undoAction?.();
                  setSnackbar(null);
                }}
                className="m3-interactive min-h-[36px] px-3 rounded-full text-xs font-bold text-sky-300 dark:text-sky-700 hover:bg-white/10 dark:hover:bg-black/10"
              >
                {t.undo}
              </button>
            )}
            <button
              type="button"
              onClick={() => setSnackbar(null)}
              aria-label={t.close}
              className="m3-interactive w-9 h-9 rounded-full flex items-center justify-center opacity-80 hover:opacity-100"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </NavigationShell>
    <OfflineIndicator copy={siteCopy} />
    </>
  );
}
