export type SupportedLanguage = 'en' | 'de' | 'es' | 'fr' | 'it';
export type LanguagePreference = 'system' | SupportedLanguage;

export interface LanguageMeta {
  code: SupportedLanguage;
  nativeName: string;
  englishName: string;
  locale: string;
}

export const SUPPORTED_LANGUAGES: readonly LanguageMeta[] = [
  { code: 'en', nativeName: 'English', englishName: 'English', locale: 'en-US' },
  { code: 'de', nativeName: 'Deutsch', englishName: 'German', locale: 'de-DE' },
  { code: 'es', nativeName: 'Español', englishName: 'Spanish', locale: 'es-ES' },
  { code: 'fr', nativeName: 'Français', englishName: 'French', locale: 'fr-FR' },
  { code: 'it', nativeName: 'Italiano', englishName: 'Italian', locale: 'it-IT' },
] as const;

export interface TranslationDictionary {
  // Navigation & App
  appName: string;
  navToday: string;
  navWater: string;
  navStreaks: string;
  navReminders: string;
  newHabit: string;
  account: string;
  signIn: string;
  switchToLight: string;
  switchToDark: string;

  // Header subtitles
  todayDoneSummary: string; // "{done}/{total} done"
  hydrationLogTitle: string;
  hydrationGoalSubtitle: string; // "Goal {goal}"
  weeklyStreaksTitle: string;
  activeStreakSubtitle: string; // "{count}-day active streak across habits and hydration"
  reminderSchedulesTitle: string;
  reminderSchedulesSubtitle: string;

  // Date labels
  today: string;
  yesterday: string;
  now: string;
  everyDay: string;
  weekdaysLabel: string;
  weekendsLabel: string;
  noDaysSelected: string;

  // Weekly Streak Strip
  weeklyStreakRings: string;
  outerRingHabits: string; // "Outer ring: Habits ({pct}%)"
  innerRingWater: string; // "Inner ring: Water ({pct}%)"
  dayStreakLabel: string; // "{count}-day streak"

  // Daily Habits
  dailyHabits: string;
  checkedInSummary: string; // "{done} of {total} checked in"
  tapToCheckIn: string;
  filterAll: string;
  filterLeft: string;
  filterDone: string;
  morning: string;
  afternoon: string;
  evening: string;
  noHabitsYet: string;
  noHabitsSubtitle: string;
  addFirstHabit: string;
  allHabitsDone: string;
  noCompletedHabits: string;
  showAllHabits: string;
  dayUnitSingular: string;
  dayUnitPlural: string;
  streakWord: string;
  stepsWord: string;

  // Habit Categories
  catWellness: string;
  catMovement: string;
  catFocus: string;
  catNutrition: string;
  catSleep: string;

  // Hydration
  hydration: string;
  dailyGoalReached: string;
  remainingVolume: string; // "{vol} remaining"
  goalAndCustom: string;
  ofDailyTarget: string; // "of {goal} daily target"
  undoLast: string;
  customDrink: string;
  oneTapLog: string;
  vesselSmallCup: string;
  vesselWaterGlass: string;
  vesselBottle: string;
  vesselLargeFlask: string;
  loggedDrinks: string; // "Logged drinks ({count})"
  noDrinksLogged: string;

  // Next reminder card
  nextScheduledReminder: string;
  remindersPausedPrompt: string;
  hydrationCheckIn: string;

  // Streaks View
  activeStreak: string;
  streakCriteria: string;
  sevenDayHabitRate: string;
  dailyCompletionAvg: string;
  avgDailyWater: string;
  hydrationGoalsHit: string;
  fullHydrationRings: string;
  dualRingBreakdown: string;
  tapDayToInspect: string;
  habitConsistency: string;
  completionLast7Days: string;
  addHabitsForStreaks: string;
  hydrationVolume: string;
  dashedLineGoal: string; // "Dashed line: {goal} goal"
  weeklyTotalLogged: string;
  highestHydrationDay: string;

  // Reminders View
  hydrationIntervalSchedule: string;
  hydrationIntervalSubtitle: string;
  repeatEvery: string;
  minShort: string; // "{n} min"
  hrsShort: string; // "{n} hrs"
  startTime: string;
  quietAfter: string;
  quietAfterError: string;
  activeDays: string;
  notificationTone: string;
  generatedSchedule: string; // "Generated schedule ({count} alerts/day)"
  testAlert: string;
  intervalPausedNote: string;
  customReminderRules: string;
  activeOfScheduled: string; // "{active} active of {total} scheduled"
  addReminder: string;
  noCustomReminders: string;
  noCustomRemindersSubtitle: string;
  habitCheckInLabel: string;
  activeWord: string;
  pausedWord: string;
  editReminder: string;
  newReminder: string;
  reminderTitleLabel: string;
  reminderTitlePlaceholder: string;
  timeLabel: string;
  reminderTypeLabel: string;
  linkedHabitLabel: string;
  generalHabitReminder: string;
  repeatDaysLabel: string;
  shortPromptNoteLabel: string;
  shortPromptNotePlaceholder: string;
  cancel: string;
  saveReminder: string;
  testNotificationTitle: string;
  testNotificationBody: string; // "Quick 250 ml water glass keeps your daily ring on pace ({tone})."

  // Habit Modal
  editHabit: string;
  newDailyHabit: string;
  habitNameLabel: string;
  habitNamePlaceholder: string;
  timeOfDayLabel: string;
  categoryLabel: string;
  reminderOptionalLabel: string;
  dailyCheckInsLabel: string;
  stepLabel: string;
  stepLabelPlaceholder: string;
  saveChanges: string;
  createHabit: string;

  // Hydration Goal Modal
  hydrationGoalAndCustom: string;
  logCustomDrink: string;
  volumeLabel: string;
  beverageNameLabel: string;
  beverageNamePlaceholder: string;
  addCustomDrink: string;
  dailyHydrationGoal: string;
  perDay: string;
  close: string;
  saveGoal: string;

  // Validation
  errEnterHabitName: string;
  errHabitNameMax: string;
  errTargetRange: string;
  errValidTime: string;
  errEnterReminderTitle: string;
  errReminderTitleMax: string;
  errChooseReminderTime: string;
  errSelectOneDay: string;
  errPositiveVolume: string;
  errVolumeRangeOz: string;
  errVolumeRangeMl: string;

  // Snackbars
  snackCheckedIn: string;
  snackCleared: string;
  snackLoggedSteps: string;
  snackUpdated: string;
  snackAdded: string;
  snackDeleted: string;
  snackLoggedDrink: string;
  snackRemoved: string;
  snackGoalSet: string;
  snackUpdatedReminder: string;
  snackScheduledReminder: string;
  snackDeletedReminder: string;
  snackSignedIn: string;
  snackSignedOut: string;
  undo: string;

  // Account & Language
  accountAndLanguage: string;
  cloudSyncTitle: string;
  cloudSyncDescription: string;
  continueWithGoogle: string;
  orContinueWithEmail: string;
  tabSignIn: string;
  tabCreateAccount: string;
  displayNameLabel: string;
  displayNamePlaceholder: string;
  emailLabel: string;
  emailPlaceholder: string;
  passwordLabel: string;
  passwordPlaceholder: string;
  confirmPasswordLabel: string;
  confirmPasswordPlaceholder: string;
  showPassword: string;
  hidePassword: string;
  signInWithEmailBtn: string;
  createAccountBtn: string;
  creatingAccount: string;
  forgotPassword: string;
  resetPasswordTitle: string;
  resetPasswordDescription: string;
  sendResetLink: string;
  backToSignIn: string;
  resetEmailSent: string;
  signingIn: string;
  signedInSynced: string;
  syncingNow: string;
  signOut: string;
  emailNotVerifiedTitle: string;
  emailNotVerifiedDescription: string;
  resendVerificationBtn: string;
  checkVerificationBtn: string;
  verificationSentMsg: string;
  verificationStillPending: string;
  verificationConfirmedSnack: string;
  emailUpdatesTitle: string;
  emailUpdatesSubtitleSignedIn: string; // "Receive release notes and news at {email}"
  emailUpdatesSubtitleSignedOut: string;
  emailUpdatesCheckboxLabel: string;
  emailUpdatesEnabledSnack: string;
  emailUpdatesDisabledSnack: string;
  authErrInvalidEmail: string;
  authErrPasswordRequired: string;
  authErrPasswordTooShort: string;
  authErrPasswordsMismatch: string;
  authErrNameTooLong: string;
  authPopupClosed: string;
  authPopupBlocked: string;
  authProviderDisabled: string;
  authEmailInUse: string;
  authInvalidEmail: string;
  authWeakPassword: string;
  authInvalidCredentials: string;
  authAccountExistsDifferentProvider: string;
  authTooManyRequests: string;
  authFailed: string;
  nativeGoogleTip: string;
  languageSettings: string;
  systemLanguageAuto: string;
  systemDetectedLabel: string; // "Detected: {name}"
  systemNotSupportedLabel: string;
  chooseLanguageTitle: string;
  chooseLanguageSubtitle: string;
  continueAction: string;

  // Overhydration Safety Alerts
  overhydrationCautionTitle: string;
  overhydrationDangerTitle: string;
  overhydrationHourlyCaution: string;
  overhydrationHourlyDanger: string;
  overhydrationDailyCaution: string;
  overhydrationDailyDanger: string;
  overhydrationAdvice: string;
  enableSafetyAlerts: string;
  safetyAlertsActive: string;
  deleteAction: string;
  unitLabelText: string;
  snackSyncOffline: string;
}

const en: TranslationDictionary = {
  appName: 'Dewdrop',
  navToday: 'Today',
  navWater: 'Water',
  navStreaks: 'Streaks',
  navReminders: 'Reminders',
  newHabit: 'New habit',
  account: 'Account',
  signIn: 'Sign in',
  switchToLight: 'Switch to light theme',
  switchToDark: 'Switch to dark theme',

  todayDoneSummary: '{done}/{total} done',
  hydrationLogTitle: 'Hydration Log',
  hydrationGoalSubtitle: 'Goal {goal}',
  weeklyStreaksTitle: 'Weekly Streaks',
  activeStreakSubtitle: '{count}-day active streak across habits and hydration',
  reminderSchedulesTitle: 'Reminder Schedules',
  reminderSchedulesSubtitle: 'Customize smart hydration intervals and daily habit alerts',

  today: 'Today',
  yesterday: 'Yesterday',
  now: 'Now',
  everyDay: 'Every day',
  weekdaysLabel: 'Weekdays',
  weekendsLabel: 'Weekends',
  noDaysSelected: 'No days selected',

  weeklyStreakRings: 'Weekly Streak Rings',
  outerRingHabits: 'Outer ring: Habits ({pct}%)',
  innerRingWater: 'Inner ring: Water ({pct}%)',
  dayStreakLabel: '{count}-day streak',

  dailyHabits: 'Daily Habits',
  checkedInSummary: '{done} of {total} checked in',
  tapToCheckIn: 'Tap any habit to check in',
  filterAll: 'All',
  filterLeft: 'Left',
  filterDone: 'Done',
  morning: 'Morning',
  afternoon: 'Afternoon',
  evening: 'Evening',
  noHabitsYet: 'No daily habits yet',
  noHabitsSubtitle: 'Create your first morning, afternoon, or evening habit to begin building streaks.',
  addFirstHabit: 'Add your first habit',
  allHabitsDone: 'All habits completed for this day',
  noCompletedHabits: 'No completed habits yet',
  showAllHabits: 'Show all habits',
  dayUnitSingular: 'day',
  dayUnitPlural: 'days',
  streakWord: 'streak',
  stepsWord: 'steps',

  catWellness: 'Wellness',
  catMovement: 'Movement',
  catFocus: 'Focus',
  catNutrition: 'Nutrition',
  catSleep: 'Sleep',

  hydration: 'Hydration',
  dailyGoalReached: 'Daily goal reached',
  remainingVolume: '{vol} remaining',
  goalAndCustom: 'Goal & Custom',
  ofDailyTarget: 'of {goal} daily target',
  undoLast: 'Undo last',
  customDrink: 'Custom drink',
  oneTapLog: 'One-tap log',
  vesselSmallCup: 'Small Cup',
  vesselWaterGlass: 'Water Glass',
  vesselBottle: 'Bottle',
  vesselLargeFlask: 'Large Flask',
  loggedDrinks: 'Logged drinks ({count})',
  noDrinksLogged: 'No drinks logged for this day yet. Tap a vessel above to start.',

  nextScheduledReminder: 'Next scheduled reminder',
  remindersPausedPrompt: 'Reminders paused · Tap to schedule',
  hydrationCheckIn: 'Hydration check-in',

  activeStreak: 'Active streak',
  streakCriteria: '60%+ habits & hydration',
  sevenDayHabitRate: '7-day habit rate',
  dailyCompletionAvg: 'Daily completion average',
  avgDailyWater: 'Avg daily water',
  hydrationGoalsHit: 'Hydration goals hit',
  fullHydrationRings: 'Full hydration rings this week',
  dualRingBreakdown: '7-Day Dual Ring Breakdown',
  tapDayToInspect: 'Tap any day to open its full check-in log',
  habitConsistency: 'Habit Consistency',
  completionLast7Days: 'Completion across the last 7 days',
  addHabitsForStreaks: 'Add habits on the Today tab to see individual streaks here.',
  hydrationVolume: 'Hydration Volume',
  dashedLineGoal: 'Dashed line: {goal} goal',
  weeklyTotalLogged: 'Weekly total logged',
  highestHydrationDay: 'Highest hydration day',

  hydrationIntervalSchedule: 'Hydration Interval Schedule',
  hydrationIntervalSubtitle: 'Automatic water nudges spaced through your active day',
  repeatEvery: 'Repeat every',
  minShort: '{n} min',
  hrsShort: '{n} hrs',
  startTime: 'Start time',
  quietAfter: 'Quiet after',
  quietAfterError: 'Quiet-after time must be later than start time to generate reminders.',
  activeDays: 'Active days',
  notificationTone: 'Notification tone',
  generatedSchedule: 'Generated schedule ({count} alerts/day)',
  testAlert: 'Test alert',
  intervalPausedNote: 'Interval reminders are paused or no valid window is configured.',
  customReminderRules: 'Custom Reminder Rules',
  activeOfScheduled: '{active} active of {total} scheduled',
  addReminder: 'Add reminder',
  noCustomReminders: 'No custom reminders yet',
  noCustomRemindersSubtitle: 'Add a timed prompt for any habit or hydration milestone.',
  habitCheckInLabel: 'Habit check-in',
  activeWord: 'Active',
  pausedWord: 'Paused',
  editReminder: 'Edit reminder',
  newReminder: 'New reminder',
  reminderTitleLabel: 'Reminder title',
  reminderTitlePlaceholder: 'e.g., Afternoon Electrolytes',
  timeLabel: 'Time',
  reminderTypeLabel: 'Reminder type',
  linkedHabitLabel: 'Linked habit (optional)',
  generalHabitReminder: 'General habit reminder',
  repeatDaysLabel: 'Repeat days',
  shortPromptNoteLabel: 'Short prompt note (optional)',
  shortPromptNotePlaceholder: 'e.g., Fill bottle before afternoon meeting',
  cancel: 'Cancel',
  saveReminder: 'Save reminder',
  testNotificationTitle: 'Time to hydrate',
  testNotificationBody: 'A quick 250 ml glass keeps your daily ring on pace ({tone}).',

  editHabit: 'Edit habit',
  newDailyHabit: 'New daily habit',
  habitNameLabel: 'Habit name',
  habitNamePlaceholder: 'e.g., Cold Shower, Read 20 Pages',
  timeOfDayLabel: 'Time of day',
  categoryLabel: 'Category',
  reminderOptionalLabel: 'Reminder (optional)',
  dailyCheckInsLabel: 'Daily check-ins',
  stepLabel: 'Step label',
  stepLabelPlaceholder: 'e.g., breaks, sets',
  saveChanges: 'Save changes',
  createHabit: 'Create habit',

  hydrationGoalAndCustom: 'Hydration Goal & Custom Drink',
  logCustomDrink: 'Log custom drink',
  volumeLabel: 'Volume',
  beverageNameLabel: 'Beverage name',
  beverageNamePlaceholder: 'e.g., Green Tea',
  addCustomDrink: 'Add custom drink',
  dailyHydrationGoal: 'Daily hydration goal',
  perDay: 'per day',
  close: 'Close',
  saveGoal: 'Save goal',

  errEnterHabitName: 'Enter a habit name.',
  errHabitNameMax: 'Habit name must be 60 characters or fewer.',
  errTargetRange: 'Daily target must be between 1 and 12.',
  errValidTime: 'Enter a valid 24-hour time (HH:MM).',
  errEnterReminderTitle: 'Enter a reminder title.',
  errReminderTitleMax: 'Title must be 60 characters or fewer.',
  errChooseReminderTime: 'Choose a valid reminder time.',
  errSelectOneDay: 'Select at least one active day.',
  errPositiveVolume: 'Enter a positive drink volume.',
  errVolumeRangeOz: 'Enter a volume between 1 and 80 oz.',
  errVolumeRangeMl: 'Enter a volume between 25 and 2,500 ml.',

  snackCheckedIn: 'Checked in "{name}"',
  snackCleared: 'Cleared "{name}"',
  snackLoggedSteps: 'Logged {count}/{target} for "{name}"',
  snackUpdated: 'Updated "{name}"',
  snackAdded: 'Added "{name}"',
  snackDeleted: 'Deleted "{name}"',
  snackLoggedDrink: 'Logged {vol} ({label})',
  snackRemoved: 'Removed {label}',
  snackGoalSet: 'Daily hydration goal set to {goal}',
  snackUpdatedReminder: 'Updated reminder "{title}"',
  snackScheduledReminder: 'Scheduled "{title}" for {time}',
  snackDeletedReminder: 'Deleted reminder "{title}"',
  snackSignedIn: 'Signed in as {name} · Cloud sync active',
  snackSignedOut: 'Signed out · Using local storage',
  undo: 'Undo',

  accountAndLanguage: 'Account & Language',
  cloudSyncTitle: 'Cloud Account & Cross-Device Sync',
  cloudSyncDescription:
    'Sign in or create an account to keep your habits, hydration logs, streaks, and reminders synced across all your devices.',
  continueWithGoogle: 'Continue with Google',
  orContinueWithEmail: 'or with email',
  tabSignIn: 'Sign in',
  tabCreateAccount: 'Create account',
  displayNameLabel: 'Name (optional)',
  displayNamePlaceholder: 'e.g., Alex',
  emailLabel: 'Email address',
  emailPlaceholder: 'you@example.com',
  passwordLabel: 'Password',
  passwordPlaceholder: 'At least 6 characters',
  confirmPasswordLabel: 'Confirm password',
  confirmPasswordPlaceholder: 'Repeat your password',
  showPassword: 'Show password',
  hidePassword: 'Hide password',
  signInWithEmailBtn: 'Sign in with email',
  createAccountBtn: 'Create account',
  creatingAccount: 'Creating account...',
  forgotPassword: 'Forgot password?',
  resetPasswordTitle: 'Reset your password',
  resetPasswordDescription:
    'Enter your email address and we will send you a password reset link.',
  sendResetLink: 'Send reset link',
  backToSignIn: 'Back to sign in',
  resetEmailSent: 'Password reset email sent. Check your inbox and spam folder.',
  signingIn: 'Signing in...',
  signedInSynced: 'Synced across your devices',
  syncingNow: 'Syncing with cloud...',
  signOut: 'Sign out',
  emailNotVerifiedTitle: 'Verify your email to activate cloud sync',
  emailNotVerifiedDescription:
    'We sent a confirmation link to {email}. Click it, then tap below to start syncing across devices.',
  resendVerificationBtn: 'Resend email',
  checkVerificationBtn: 'I verified — sync now',
  verificationSentMsg: 'Verification email sent. Please check your inbox.',
  verificationStillPending:
    'Not verified yet. Open the confirmation link in your inbox, then try again.',
  verificationConfirmedSnack: 'Email verified · Cloud sync is now active',
  emailUpdatesTitle: 'App updates & news by email',
  emailUpdatesSubtitleSignedIn: 'Get notified about new features and updates at {email}',
  emailUpdatesSubtitleSignedOut:
    'Save your preference to receive occasional app release notes and news once signed in.',
  emailUpdatesCheckboxLabel: 'Send me emails about app updates & news',
  emailUpdatesEnabledSnack: 'App update emails enabled',
  emailUpdatesDisabledSnack: 'App update emails turned off',
  authErrInvalidEmail: 'Please enter a valid email address.',
  authErrPasswordRequired: 'Please enter your password.',
  authErrPasswordTooShort: 'Password must be at least 6 characters.',
  authErrPasswordsMismatch: 'Passwords do not match.',
  authErrNameTooLong: 'Name must be 100 characters or fewer.',
  authPopupClosed: 'Sign-in window was closed before completing.',
  authPopupBlocked: 'Your browser blocked the sign-in popup. Please allow popups and try again.',
  authProviderDisabled:
    'This sign-in method is not enabled in Firebase Authentication yet. Enable it in Firebase Console → Authentication → Sign-in method.',
  authEmailInUse: 'An account with this email already exists. Try signing in instead.',
  authInvalidEmail: 'That email address does not look valid.',
  authWeakPassword: 'Please choose a stronger password (at least 6 characters).',
  authInvalidCredentials: 'Incorrect email or password. Please check and try again.',
  authAccountExistsDifferentProvider:
    'An account already exists with this email using a different sign-in provider.',
  authTooManyRequests: 'Too many attempts. Please wait a moment before trying again.',
  authFailed: 'Could not complete sign-in. Please try again.',
  nativeGoogleTip:
    'Signed in with Google in the browser? Tap "Forgot password?" to set a password for the same email — all your synced data stays intact.',
  languageSettings: 'App Language',
  systemLanguageAuto: 'System language (Auto)',
  systemDetectedLabel: 'Device detected: {name}',
  systemNotSupportedLabel: 'Device language not supported yet — choose one below',
  chooseLanguageTitle: 'Choose your language',
  chooseLanguageSubtitle:
    'We could not match your device language automatically. Pick the language you prefer for Dewdrop.',
  continueAction: 'Continue',

  overhydrationCautionTitle: 'High water intake pace',
  overhydrationDangerTitle: 'Overhydration danger — pause drinking',
  overhydrationHourlyCaution:
    'You logged {hourly} in the last hour. Kidneys process about 0.8–1 L per hour—space out your next drinks.',
  overhydrationHourlyDanger:
    'You logged {hourly} within one hour. Drinking too fast can dangerously dilute blood sodium (hyponatremia).',
  overhydrationDailyCaution:
    'You reached {total} today. Be careful not to exceed your body’s safe daily fluid limit.',
  overhydrationDailyDanger:
    'You reached {total} today, which is dangerously high and can cause water intoxication (hyponatremia).',
  overhydrationAdvice:
    'Take a break from drinking water. Seek medical help if you feel nausea, headache, dizziness, or confusion.',
  enableSafetyAlerts: 'Enable device alerts',
  safetyAlertsActive: 'Device alerts on',
  deleteAction: 'Delete',
  unitLabelText: 'Unit',
  snackSyncOffline: 'Cloud sync paused · Changes saved locally',
};

const de: TranslationDictionary = {
  appName: 'Dewdrop',
  navToday: 'Heute',
  navWater: 'Wasser',
  navStreaks: 'Serien',
  navReminders: 'Wecker',
  newHabit: 'Neue Routine',
  account: 'Konto',
  signIn: 'Anmelden',
  switchToLight: 'Zum hellen Design wechseln',
  switchToDark: 'Zum dunklen Design wechseln',

  todayDoneSummary: '{done}/{total} erledigt',
  hydrationLogTitle: 'Trinkprotokoll',
  hydrationGoalSubtitle: 'Ziel {goal}',
  weeklyStreaksTitle: 'Wochenserien',
  activeStreakSubtitle: '{count} Tage aktive Serie bei Routinen und Trinkziel',
  reminderSchedulesTitle: 'Erinnerungspläne',
  reminderSchedulesSubtitle: 'Trink-Intervalle und tägliche Routinen-Wecker anpassen',

  today: 'Heute',
  yesterday: 'Gestern',
  now: 'Jetzt',
  everyDay: 'Jeden Tag',
  weekdaysLabel: 'Werktags',
  weekendsLabel: 'Wochenende',
  noDaysSelected: 'Keine Tage gewählt',

  weeklyStreakRings: 'Wöchentliche Serienringe',
  outerRingHabits: 'Äußerer Ring: Routinen ({pct}%)',
  innerRingWater: 'Innerer Ring: Wasser ({pct}%)',
  dayStreakLabel: '{count}-Tage-Serie',

  dailyHabits: 'Tägliche Routinen',
  checkedInSummary: '{done} von {total} abgehakt',
  tapToCheckIn: 'Tippe zum Abhaken',
  filterAll: 'Alle',
  filterLeft: 'Offen',
  filterDone: 'Erledigt',
  morning: 'Morgens',
  afternoon: 'Nachmittags',
  evening: 'Abends',
  noHabitsYet: 'Noch keine Routinen',
  noHabitsSubtitle: 'Erstelle deine erste Morgen-, Nachmittags- oder Abendroutine für deine Serie.',
  addFirstHabit: 'Erste Routine erstellen',
  allHabitsDone: 'Alle Routinen für heute erledigt',
  noCompletedHabits: 'Noch keine erledigten Routinen',
  showAllHabits: 'Alle Routinen anzeigen',
  dayUnitSingular: 'Tag',
  dayUnitPlural: 'Tage',
  streakWord: 'Serie',
  stepsWord: 'Schritte',

  catWellness: 'Wohlbefinden',
  catMovement: 'Bewegung',
  catFocus: 'Fokus',
  catNutrition: 'Ernährung',
  catSleep: 'Schlaf',

  hydration: 'Flüssigkeit',
  dailyGoalReached: 'Tagesziel erreicht',
  remainingVolume: 'Noch {vol} offen',
  goalAndCustom: 'Ziel & Eigenes',
  ofDailyTarget: 'von {goal} Tagesziel',
  undoLast: 'Rückgängig',
  customDrink: 'Eigene Menge',
  oneTapLog: 'Schnell erfassen',
  vesselSmallCup: 'Kleine Tasse',
  vesselWaterGlass: 'Wasserglas',
  vesselBottle: 'Flasche',
  vesselLargeFlask: 'XL-Flasche',
  loggedDrinks: 'Erfasste Getränke ({count})',
  noDrinksLogged: 'Heute noch nichts erfasst. Tippe oben auf ein Gefäß.',

  nextScheduledReminder: 'Nächste geplante Erinnerung',
  remindersPausedPrompt: 'Erinnerungen pausiert · Zum Planen tippen',
  hydrationCheckIn: 'Trink-Erinnerung',

  activeStreak: 'Aktive Serie',
  streakCriteria: '60%+ Routinen & Wasser',
  sevenDayHabitRate: '7-Tage-Quote',
  dailyCompletionAvg: 'Täglicher Durchschnitt',
  avgDailyWater: 'Ø Wasser pro Tag',
  hydrationGoalsHit: 'Trinkziele erreicht',
  fullHydrationRings: 'Volle Wasserringe diese Woche',
  dualRingBreakdown: '7-Tage-Doppelring-Übersicht',
  tapDayToInspect: 'Tippe auf einen Tag für das vollständige Protokoll',
  habitConsistency: 'Routinen-Konstanz',
  completionLast7Days: 'Abschlussrate der letzten 7 Tage',
  addHabitsForStreaks: 'Füge unter Heute Routinen hinzu, um Serien zu sehen.',
  hydrationVolume: 'Trinkmenge',
  dashedLineGoal: 'Gestrichelte Linie: {goal} Ziel',
  weeklyTotalLogged: 'Wochensumme gesamt',
  highestHydrationDay: 'Höchster Tag dieser Woche',

  hydrationIntervalSchedule: 'Trink-Intervallplan',
  hydrationIntervalSubtitle: 'Automatische Trinkerinnerungen über deinen aktiven Tag',
  repeatEvery: 'Wiederholen alle',
  minShort: '{n} Min.',
  hrsShort: '{n} Std.',
  startTime: 'Startzeit',
  quietAfter: 'Ruhe ab',
  quietAfterError: 'Die Ruhezeit muss nach der Startzeit liegen.',
  activeDays: 'Aktive Tage',
  notificationTone: 'Benachrichtigungston',
  generatedSchedule: 'Erstellter Zeitplan ({count} Hinweise/Tag)',
  testAlert: 'Test-Hinweis',
  intervalPausedNote: 'Intervall-Erinnerungen sind pausiert oder das Zeitfenster ist ungültig.',
  customReminderRules: 'Eigene Erinnerungen',
  activeOfScheduled: '{active} von {total} aktiv',
  addReminder: 'Erinnerung hinzufügen',
  noCustomReminders: 'Noch keine eigenen Erinnerungen',
  noCustomRemindersSubtitle: 'Füge eine feste Uhrzeit für eine Routine oder dein Trinkziel hinzu.',
  habitCheckInLabel: 'Routinen-Check-in',
  activeWord: 'Aktiv',
  pausedWord: 'Pausiert',
  editReminder: 'Erinnerung bearbeiten',
  newReminder: 'Neue Erinnerung',
  reminderTitleLabel: 'Titel der Erinnerung',
  reminderTitlePlaceholder: 'z. B. Nachmittags-Elektrolyte',
  timeLabel: 'Uhrzeit',
  reminderTypeLabel: 'Art der Erinnerung',
  linkedHabitLabel: 'Verknüpfte Routine (optional)',
  generalHabitReminder: 'Allgemeine Routinen-Erinnerung',
  repeatDaysLabel: 'Wiederholungstage',
  shortPromptNoteLabel: 'Kurze Notiz (optional)',
  shortPromptNotePlaceholder: 'z. B. Flasche vor dem Meeting auffüllen',
  cancel: 'Abbrechen',
  saveReminder: 'Speichern',
  testNotificationTitle: 'Zeit zum Trinken',
  testNotificationBody: 'Ein Glas Wasser (250 ml) hält deinen Tagesring im Takt ({tone}).',

  editHabit: 'Routine bearbeiten',
  newDailyHabit: 'Neue tägliche Routine',
  habitNameLabel: 'Name der Routine',
  habitNamePlaceholder: 'z. B. Kalt duschen, 20 Seiten lesen',
  timeOfDayLabel: 'Tageszeit',
  categoryLabel: 'Kategorie',
  reminderOptionalLabel: 'Erinnerung (optional)',
  dailyCheckInsLabel: 'Tägliche Check-ins',
  stepLabel: 'Einheit',
  stepLabelPlaceholder: 'z. B. Pausen, Sätze',
  saveChanges: 'Änderungen speichern',
  createHabit: 'Routine erstellen',

  hydrationGoalAndCustom: 'Trinkziel & Eigenes Getränk',
  logCustomDrink: 'Eigenes Getränk erfassen',
  volumeLabel: 'Menge',
  beverageNameLabel: 'Getränkename',
  beverageNamePlaceholder: 'z. B. Grüner Tee',
  addCustomDrink: 'Getränk hinzufügen',
  dailyHydrationGoal: 'Tägliches Trinkziel',
  perDay: 'pro Tag',
  close: 'Schließen',
  saveGoal: 'Ziel speichern',

  errEnterHabitName: 'Bitte gib einen Namen für die Routine ein.',
  errHabitNameMax: 'Maximal 60 Zeichen erlaubt.',
  errTargetRange: 'Tagesziel muss zwischen 1 und 12 liegen.',
  errValidTime: 'Bitte gib eine gültige Uhrzeit ein (HH:MM).',
  errEnterReminderTitle: 'Bitte gib einen Titel ein.',
  errReminderTitleMax: 'Titel darf höchstens 60 Zeichen lang sein.',
  errChooseReminderTime: 'Bitte wähle eine gültige Uhrzeit.',
  errSelectOneDay: 'Wähle mindestens einen aktiven Tag aus.',
  errPositiveVolume: 'Bitte gib eine positive Menge ein.',
  errVolumeRangeOz: 'Gib eine Menge zwischen 1 und 80 oz ein.',
  errVolumeRangeMl: 'Gib eine Menge zwischen 25 und 2.500 ml ein.',

  snackCheckedIn: '„{name}“ abgehakt',
  snackCleared: '„{name}“ zurückgesetzt',
  snackLoggedSteps: '{count}/{target} für „{name}“ erfasst',
  snackUpdated: '„{name}“ aktualisiert',
  snackAdded: '„{name}“ hinzugefügt',
  snackDeleted: '„{name}“ gelöscht',
  snackLoggedDrink: '{vol} ({label}) erfasst',
  snackRemoved: '{label} entfernt',
  snackGoalSet: 'Tägliches Trinkziel auf {goal} gesetzt',
  snackUpdatedReminder: 'Erinnerung „{title}“ aktualisiert',
  snackScheduledReminder: '„{title}“ für {time} geplant',
  snackDeletedReminder: 'Erinnerung „{title}“ gelöscht',
  snackSignedIn: 'Angemeldet als {name} · Cloud-Sync aktiv',
  snackSignedOut: 'Abgemeldet · Lokaler Speicher aktiv',
  undo: 'Rückgängig',

  accountAndLanguage: 'Konto & Sprache',
  cloudSyncTitle: 'Cloud-Konto & Geräte-Synchronisierung',
  cloudSyncDescription:
    'Melde dich an oder erstelle ein Konto, um Routinen, Trinkprotokolle, Serien und Erinnerungen auf jedem Gerät synchron zu halten.',
  continueWithGoogle: 'Mit Google anmelden',
  orContinueWithEmail: 'oder mit E-Mail',
  tabSignIn: 'Anmelden',
  tabCreateAccount: 'Konto erstellen',
  displayNameLabel: 'Name (optional)',
  displayNamePlaceholder: 'z. B. Julian',
  emailLabel: 'E-Mail-Adresse',
  emailPlaceholder: 'du@beispiel.de',
  passwordLabel: 'Passwort',
  passwordPlaceholder: 'Mindestens 6 Zeichen',
  confirmPasswordLabel: 'Passwort bestätigen',
  confirmPasswordPlaceholder: 'Passwort wiederholen',
  showPassword: 'Passwort anzeigen',
  hidePassword: 'Passwort verbergen',
  signInWithEmailBtn: 'Mit E-Mail anmelden',
  createAccountBtn: 'Konto erstellen',
  creatingAccount: 'Konto wird erstellt...',
  forgotPassword: 'Passwort vergessen?',
  resetPasswordTitle: 'Passwort zurücksetzen',
  resetPasswordDescription:
    'Gib deine E-Mail-Adresse ein und wir senden dir einen Link zum Zurücksetzen.',
  sendResetLink: 'Link senden',
  backToSignIn: 'Zurück zur Anmeldung',
  resetEmailSent: 'Link zum Zurücksetzen gesendet. Prüfe dein Postfach und den Spam-Ordner.',
  signingIn: 'Wird angemeldet...',
  signedInSynced: 'Zwischen deinen Geräten synchronisiert',
  syncingNow: 'Wird mit der Cloud synchronisiert...',
  signOut: 'Abmelden',
  emailNotVerifiedTitle: 'E-Mail bestätigen für Cloud-Sync',
  emailNotVerifiedDescription:
    'Wir haben einen Bestätigungslink an {email} gesendet. Öffne ihn und tippe unten, um die Synchronisierung zu starten.',
  resendVerificationBtn: 'E-Mail erneut senden',
  checkVerificationBtn: 'Ich habe bestätigt',
  verificationSentMsg: 'Bestätigungs-E-Mail gesendet. Bitte prüfe dein Postfach.',
  verificationStillPending:
    'Noch nicht bestätigt. Klicke zuerst auf den Link in deiner E-Mail und versuche es erneut.',
  verificationConfirmedSnack: 'E-Mail bestätigt · Cloud-Sync ist aktiv',
  emailUpdatesTitle: 'App-Updates & Neuigkeiten per E-Mail',
  emailUpdatesSubtitleSignedIn: 'Erhalte Hinweise zu neuen Funktionen und Updates an {email}',
  emailUpdatesSubtitleSignedOut:
    'Speichere deine Auswahl, um nach dem Anmelden Infos zu Updates und Neuigkeiten zu erhalten.',
  emailUpdatesCheckboxLabel: 'E-Mails zu App-Updates & Neuigkeiten erhalten',
  emailUpdatesEnabledSnack: 'Update-E-Mails aktiviert',
  emailUpdatesDisabledSnack: 'Update-E-Mails deaktiviert',
  authErrInvalidEmail: 'Bitte gib eine gültige E-Mail-Adresse ein.',
  authErrPasswordRequired: 'Bitte gib dein Passwort ein.',
  authErrPasswordTooShort: 'Das Passwort muss mindestens 6 Zeichen lang sein.',
  authErrPasswordsMismatch: 'Die Passwörter stimmen nicht überein.',
  authErrNameTooLong: 'Der Name darf höchstens 100 Zeichen lang sein.',
  authPopupClosed: 'Das Anmeldefenster wurde vorzeitig geschlossen.',
  authPopupBlocked: 'Dein Browser hat das Anmelde-Popup blockiert. Bitte erlaube Popups und versuche es erneut.',
  authProviderDisabled:
    'Diese Anmeldemethode ist in Firebase noch nicht aktiviert. Aktiviere sie in der Firebase Console unter Authentication → Sign-in method.',
  authEmailInUse: 'Mit dieser E-Mail existiert bereits ein Konto. Bitte melde dich stattdessen an.',
  authInvalidEmail: 'Diese E-Mail-Adresse scheint ungültig zu sein.',
  authWeakPassword: 'Bitte wähle ein stärkeres Passwort (mindestens 6 Zeichen).',
  authInvalidCredentials: 'E-Mail oder Passwort ist falsch. Bitte prüfe deine Eingaben.',
  authAccountExistsDifferentProvider:
    'Für diese E-Mail existiert bereits ein Konto mit einem anderen Anbieter.',
  authTooManyRequests: 'Zu viele Versuche. Bitte warte kurz und versuche es erneut.',
  authFailed: 'Anmeldung fehlgeschlagen. Bitte versuche es erneut.',
  nativeGoogleTip:
    'Im Browser mit Google angemeldet? Tippe auf „Passwort vergessen?“, um für dieselbe E-Mail ein Passwort zu setzen — alle deine Daten bleiben synchron.',
  languageSettings: 'App-Sprache',
  systemLanguageAuto: 'Systemsprache (Automatisch)',
  systemDetectedLabel: 'Gerätesprache erkannt: {name}',
  systemNotSupportedLabel: 'Gerätesprache noch nicht unterstützt – wähle unten eine Sprache',
  chooseLanguageTitle: 'Wähle deine Sprache',
  chooseLanguageSubtitle:
    'Deine Systemsprache konnte nicht automatisch zugeordnet werden. Bitte wähle die gewünschte Sprache für Dewdrop.',
  continueAction: 'Weiter',

  overhydrationCautionTitle: 'Hohes Trinktempo – bitte pausieren',
  overhydrationDangerTitle: 'Gefahr durch Überwässerung – Trinkpause einlegen',
  overhydrationHourlyCaution:
    'Du hast in der letzten Stunde {hourly} getrunken. Die Nieren verarbeiten nur ca. 0,8–1 L pro Stunde – trinke langsamer.',
  overhydrationHourlyDanger:
    'Du hast innerhalb einer Stunde {hourly} getrunken. Zu schnelles Trinken kann den Natriumspiegel gefährlich verdünnen (Hyponatriämie).',
  overhydrationDailyCaution:
    'Du hast heute bereits {total} erreicht. Achte darauf, deinen Körper nicht mit zu viel Wasser zu überlasten.',
  overhydrationDailyDanger:
    'Du hast heute {total} erreicht – das ist gefährlich viel und kann zu einer Wasservergiftung (Hyponatriämie) führen.',
  overhydrationAdvice:
    'Bitte lege eine Trinkpause ein. Bei Übelkeit, Kopfschmerzen, Schwindel oder Verwirrtheit sofort ärztliche Hilfe suchen.',
  enableSafetyAlerts: 'Geräte-Warnungen aktivieren',
  safetyAlertsActive: 'Geräte-Warnungen aktiv',
  deleteAction: 'Löschen',
  unitLabelText: 'Einheit',
  snackSyncOffline: 'Cloud-Sync pausiert · Änderungen lokal gespeichert',
};

const es: TranslationDictionary = {
  ...en,
  navToday: 'Hoy',
  navWater: 'Agua',
  navStreaks: 'Rachas',
  navReminders: 'Alertas',
  newHabit: 'Nuevo hábito',
  account: 'Cuenta',
  signIn: 'Entrar',
  switchToLight: 'Cambiar a tema claro',
  switchToDark: 'Cambiar a tema oscuro',
  todayDoneSummary: '{done}/{total} hechos',
  hydrationLogTitle: 'Registro de agua',
  hydrationGoalSubtitle: 'Meta {goal}',
  weeklyStreaksTitle: 'Rachas semanales',
  activeStreakSubtitle: 'Racha activa de {count} días en hábitos e hidratación',
  reminderSchedulesTitle: 'Horarios de recordatorios',
  reminderSchedulesSubtitle: 'Personaliza intervalos de agua y alertas diarias',
  today: 'Hoy',
  yesterday: 'Ayer',
  now: 'Ahora',
  everyDay: 'Todos los días',
  weekdaysLabel: 'Entre semana',
  weekendsLabel: 'Fines de semana',
  noDaysSelected: 'Sin días seleccionados',
  weeklyStreakRings: 'Anillos de racha semanal',
  outerRingHabits: 'Anillo exterior: Hábitos ({pct}%)',
  innerRingWater: 'Anillo interior: Agua ({pct}%)',
  dayStreakLabel: 'Racha de {count} días',
  dailyHabits: 'Hábitos diarios',
  checkedInSummary: '{done} de {total} completados',
  tapToCheckIn: 'Toca un hábito para marcarlo',
  filterAll: 'Todos',
  filterLeft: 'Pendientes',
  filterDone: 'Hechos',
  morning: 'Mañana',
  afternoon: 'Tarde',
  evening: 'Noche',
  catWellness: 'Bienestar',
  catMovement: 'Movimiento',
  catFocus: 'Enfoque',
  catNutrition: 'Nutrición',
  catSleep: 'Sueño',
  hydration: 'Hidratación',
  dailyGoalReached: 'Meta diaria alcanzada',
  remainingVolume: 'Faltan {vol}',
  goalAndCustom: 'Meta y bebida',
  ofDailyTarget: 'de {goal} objetivo diario',
  undoLast: 'Deshacer',
  customDrink: 'Otra bebida',
  oneTapLog: 'Registro rápido',
  vesselSmallCup: 'Taza pequeña',
  vesselWaterGlass: 'Vaso de agua',
  vesselBottle: 'Botella',
  vesselLargeFlask: 'Termo grande',
  loggedDrinks: 'Bebidas registradas ({count})',
  nextScheduledReminder: 'Próximo recordatorio',
  hydrationCheckIn: 'Recordatorio de agua',
  accountAndLanguage: 'Cuenta e idioma',
  cloudSyncTitle: 'Cuenta en la nube y sincronización',
  cloudSyncDescription:
    'Inicia sesión o crea una cuenta para sincronizar tus hábitos, agua, rachas y recordatorios en todos tus dispositivos.',
  continueWithGoogle: 'Continuar con Google',
  orContinueWithEmail: 'o con correo electrónico',
  tabSignIn: 'Iniciar sesión',
  tabCreateAccount: 'Crear cuenta',
  emailLabel: 'Correo electrónico',
  passwordLabel: 'Contraseña',
  confirmPasswordLabel: 'Confirmar contraseña',
  signInWithEmailBtn: 'Entrar con correo',
  createAccountBtn: 'Crear cuenta',
  forgotPassword: '¿Olvidaste tu contraseña?',
  emailUpdatesTitle: 'Actualizaciones y novedades por correo',
  emailUpdatesCheckboxLabel: 'Recibir correos sobre actualizaciones y novedades',
  signingIn: 'Iniciando sesión...',
  signedInSynced: 'Sincronizado en tus dispositivos',
  signOut: 'Cerrar sesión',
  languageSettings: 'Idioma de la app',
  systemLanguageAuto: 'Idioma del sistema (Automático)',
  systemDetectedLabel: 'Detectado: {name}',
  chooseLanguageTitle: 'Elige tu idioma',
  chooseLanguageSubtitle:
    'No pudimos detectar tu idioma automáticamente. Elige el idioma que prefieres para Dewdrop.',
  continueAction: 'Continuar',
  cancel: 'Cancelar',
  close: 'Cerrar',
  undo: 'Deshacer',
  overhydrationCautionTitle: 'Ritmo de agua elevado',
  overhydrationDangerTitle: 'Peligro de sobrehidratación — haz una pausa',
  overhydrationHourlyCaution:
    'Registraste {hourly} en la última hora. Los riñones procesan ~0,8–1 L/h; espacia tus próximos vasos.',
  overhydrationHourlyDanger:
    'Registraste {hourly} en una hora. Beber tan rápido puede diluir peligrosamente el sodio en sangre (hiponatremia).',
  overhydrationDailyCaution:
    'Alcanzaste {total} hoy. Evita sobrecargar tu organismo con exceso de agua.',
  overhydrationDailyDanger:
    'Alcanzaste {total} hoy, un nivel peligroso que puede provocar intoxicación por agua (hiponatremia).',
  overhydrationAdvice:
    'Detén el consumo de agua por ahora. Busca atención médica si sientes náuseas, dolor de cabeza o mareos.',
  enableSafetyAlerts: 'Activar alertas del dispositivo',
  safetyAlertsActive: 'Alertas activas',
  deleteAction: 'Eliminar',
  unitLabelText: 'Unidad',
  snackSyncOffline: 'Sincronización en pausa · Guardado localmente',
};

const fr: TranslationDictionary = {
  ...en,
  navToday: "Aujourd'hui",
  navWater: 'Eau',
  navStreaks: 'Séries',
  navReminders: 'Rappels',
  newHabit: 'Nouvelle habitude',
  account: 'Compte',
  signIn: 'Connexion',
  switchToLight: 'Passer au thème clair',
  switchToDark: 'Passer au thème sombre',
  todayDoneSummary: '{done}/{total} faits',
  hydrationLogTitle: "Journal d'hydratation",
  hydrationGoalSubtitle: 'Objectif {goal}',
  weeklyStreaksTitle: 'Séries hebdomadaires',
  activeStreakSubtitle: 'Série active de {count} jours sur vos habitudes et votre eau',
  reminderSchedulesTitle: 'Horaires des rappels',
  reminderSchedulesSubtitle: "Personnalisez vos intervalles d'hydratation et rappels quotidiens",
  today: "Aujourd'hui",
  yesterday: 'Hier',
  now: 'Maint.',
  everyDay: 'Tous les jours',
  weekdaysLabel: 'Semaine',
  weekendsLabel: 'Week-end',
  noDaysSelected: 'Aucun jour sélectionné',
  weeklyStreakRings: 'Anneaux hebdomadaires',
  outerRingHabits: 'Anneau externe : Habitudes ({pct}%)',
  innerRingWater: 'Anneau interne : Eau ({pct}%)',
  dayStreakLabel: 'Série de {count} j',
  dailyHabits: 'Habitudes du jour',
  checkedInSummary: '{done} sur {total} validées',
  tapToCheckIn: 'Touchez une habitude pour valider',
  filterAll: 'Toutes',
  filterLeft: 'Restantes',
  filterDone: 'Faites',
  morning: 'Matin',
  afternoon: 'Après-midi',
  evening: 'Soir',
  catWellness: 'Bien-être',
  catMovement: 'Mouvement',
  catFocus: 'Focus',
  catNutrition: 'Nutrition',
  catSleep: 'Sommeil',
  hydration: 'Hydratation',
  dailyGoalReached: 'Objectif quotidien atteint',
  remainingVolume: '{vol} restants',
  goalAndCustom: 'Objectif & perso',
  ofDailyTarget: 'sur {goal} objectif quotidien',
  undoLast: 'Annuler',
  customDrink: 'Boisson perso',
  oneTapLog: 'Ajout rapide',
  vesselSmallCup: 'Petite tasse',
  vesselWaterGlass: "Verre d'eau",
  vesselBottle: 'Bouteille',
  vesselLargeFlask: 'Grande gourde',
  loggedDrinks: 'Boissons enregistrées ({count})',
  nextScheduledReminder: 'Prochain rappel prévu',
  hydrationCheckIn: "Rappel d'hydratation",
  accountAndLanguage: 'Compte et langue',
  cloudSyncTitle: 'Compte cloud et synchronisation',
  cloudSyncDescription:
    'Connectez-vous ou créez un compte pour retrouver vos habitudes, votre eau et vos rappels sur tous vos appareils.',
  continueWithGoogle: 'Continuer avec Google',
  orContinueWithEmail: 'ou par e-mail',
  tabSignIn: 'Connexion',
  tabCreateAccount: 'Créer un compte',
  emailLabel: 'Adresse e-mail',
  passwordLabel: 'Mot de passe',
  confirmPasswordLabel: 'Confirmer le mot de passe',
  signInWithEmailBtn: 'Connexion par e-mail',
  createAccountBtn: 'Créer un compte',
  forgotPassword: 'Mot de passe oublié ?',
  emailUpdatesTitle: 'Mises à jour et actualités par e-mail',
  emailUpdatesCheckboxLabel: 'Recevoir des e-mails sur les mises à jour et nouveautés',
  signingIn: 'Connexion...',
  signedInSynced: 'Synchronisé sur vos appareils',
  signOut: 'Se déconnecter',
  languageSettings: "Langue de l'application",
  systemLanguageAuto: 'Langue du système (Auto)',
  systemDetectedLabel: 'Détectée : {name}',
  chooseLanguageTitle: 'Choisissez votre langue',
  chooseLanguageSubtitle:
    'Impossible de détecter automatiquement la langue de votre appareil. Choisissez la langue de Dewdrop.',
  continueAction: 'Continuer',
  cancel: 'Annuler',
  close: 'Fermer',
  undo: 'Annuler',
  overhydrationCautionTitle: "Rythme d'hydratation élevé",
  overhydrationDangerTitle: 'Danger de surhydratation — faites une pause',
  overhydrationHourlyCaution:
    'Vous avez bu {hourly} sur la dernière heure. Les reins traitent ~0,8–1 L/h ; espacez vos prises.',
  overhydrationHourlyDanger:
    "Vous avez bu {hourly} en une heure. Boire trop vite peut diluer dangereusement le sodium sanguin (hyponatrémie).",
  overhydrationDailyCaution:
    'Vous avez atteint {total} aujourd’hui. Veillez à ne pas dépasser une limite sûre.',
  overhydrationDailyDanger:
    'Vous avez atteint {total} aujourd’hui, un niveau dangereux pouvant causer une intoxication par l’eau.',
  overhydrationAdvice:
    'Faites une pause sans boire. Consultez un médecin en cas de nausées, maux de tête ou vertiges.',
  enableSafetyAlerts: 'Activer les alertes appareil',
  safetyAlertsActive: 'Alertes activées',
  deleteAction: 'Supprimer',
  unitLabelText: 'Unité',
  snackSyncOffline: 'Synchronisation en pause · Enregistré localement',
};

const it: TranslationDictionary = {
  ...en,
  navToday: 'Oggi',
  navWater: 'Acqua',
  navStreaks: 'Serie',
  navReminders: 'Avvisi',
  newHabit: 'Nuova abitudine',
  account: 'Account',
  signIn: 'Accedi',
  switchToLight: 'Passa al tema chiaro',
  switchToDark: 'Passa al tema scuro',
  todayDoneSummary: '{done}/{total} fatti',
  hydrationLogTitle: 'Registro idratazione',
  hydrationGoalSubtitle: 'Obiettivo {goal}',
  weeklyStreaksTitle: 'Serie settimanali',
  activeStreakSubtitle: 'Serie attiva di {count} giorni tra abitudini e acqua',
  reminderSchedulesTitle: 'Orari promemoria',
  reminderSchedulesSubtitle: 'Personalizza intervalli acqua e avvisi giornalieri',
  today: 'Oggi',
  yesterday: 'Ieri',
  now: 'Ora',
  everyDay: 'Ogni giorno',
  weekdaysLabel: 'Giorni feriali',
  weekendsLabel: 'Fine settimana',
  noDaysSelected: 'Nessun giorno selezionato',
  weeklyStreakRings: 'Anelli settimanali',
  outerRingHabits: 'Anello esterno: Abitudini ({pct}%)',
  innerRingWater: 'Anello interno: Acqua ({pct}%)',
  dayStreakLabel: 'Serie di {count} gg',
  dailyHabits: 'Abitudini giornaliere',
  checkedInSummary: '{done} di {total} completate',
  tapToCheckIn: 'Tocca un’abitudine per spuntarla',
  filterAll: 'Tutte',
  filterLeft: 'Rimaste',
  filterDone: 'Fatte',
  morning: 'Mattina',
  afternoon: 'Pomeriggio',
  evening: 'Sera',
  catWellness: 'Benessere',
  catMovement: 'Movimento',
  catFocus: 'Concentrazione',
  catNutrition: 'Nutrizione',
  catSleep: 'Sonno',
  hydration: 'Idratazione',
  dailyGoalReached: 'Obiettivo raggiunto',
  remainingVolume: '{vol} rimanenti',
  goalAndCustom: 'Obiettivo e altro',
  ofDailyTarget: 'di {goal} obiettivo giornaliero',
  undoLast: 'Annulla',
  customDrink: 'Bevanda perso.',
  oneTapLog: 'Aggiunta rapida',
  vesselSmallCup: 'Tazza piccola',
  vesselWaterGlass: 'Bicchiere',
  vesselBottle: 'Bottiglia',
  vesselLargeFlask: 'Borraccia',
  loggedDrinks: 'Bevande registrate ({count})',
  nextScheduledReminder: 'Prossimo promemoria',
  hydrationCheckIn: 'Promemoria acqua',
  accountAndLanguage: 'Account e lingua',
  cloudSyncTitle: 'Account cloud e sincronizzazione',
  cloudSyncDescription:
    'Accedi o crea un account per sincronizzare abitudini, acqua, serie e promemoria su tutti i tuoi dispositivi.',
  continueWithGoogle: 'Continua con Google',
  orContinueWithEmail: 'oppure con e-mail',
  tabSignIn: 'Accedi',
  tabCreateAccount: 'Crea account',
  emailLabel: 'Indirizzo e-mail',
  passwordLabel: 'Password',
  confirmPasswordLabel: 'Conferma password',
  signInWithEmailBtn: 'Accedi con e-mail',
  createAccountBtn: 'Crea account',
  forgotPassword: 'Password dimenticata?',
  emailUpdatesTitle: 'Aggiornamenti e novità via e-mail',
  emailUpdatesCheckboxLabel: 'Ricevi e-mail su aggiornamenti e novità dell’app',
  signingIn: 'Accesso in corso...',
  signedInSynced: 'Sincronizzato sui tuoi dispositivi',
  signOut: 'Esci',
  languageSettings: "Lingua dell'app",
  systemLanguageAuto: 'Lingua di sistema (Auto)',
  systemDetectedLabel: 'Rilevata: {name}',
  chooseLanguageTitle: 'Scegli la lingua',
  chooseLanguageSubtitle:
    'Non siamo riusciti a rilevare automaticamente la lingua del dispositivo. Scegli la lingua di Dewdrop.',
  continueAction: 'Continua',
  cancel: 'Annulla',
  close: 'Chiudi',
  undo: 'Annulla',
  overhydrationCautionTitle: 'Ritmo di assunzione elevato',
  overhydrationDangerTitle: 'Pericolo iperidratazione — fai una pausa',
  overhydrationHourlyCaution:
    'Hai registrato {hourly} nell’ultima ora. I reni smaltiscono circa 0,8–1 L/ora: distanzia i prossimi bicchieri.',
  overhydrationHourlyDanger:
    'Hai registrato {hourly} in un’ora. Bere troppo velocemente può diluire pericolosamente il sodio nel sangue (iponatriemia).',
  overhydrationDailyCaution:
    'Hai raggiunto {total} oggi. Fai attenzione a non superare un livello sicuro.',
  overhydrationDailyDanger:
    'Hai raggiunto {total} oggi, un livello pericoloso che può causare intossicazione da acqua.',
  overhydrationAdvice:
    'Sospendi l’assunzione di acqua. Rivolgiti a un medico in caso di nausea, mal di testa o vertigini.',
  enableSafetyAlerts: 'Attiva avvisi dispositivo',
  safetyAlertsActive: 'Avvisi attivi',
  deleteAction: 'Elimina',
  unitLabelText: 'Unità',
  snackSyncOffline: 'Sincronizzazione in pausa · Salvato in locale',
};

export const TRANSLATIONS: Record<SupportedLanguage, TranslationDictionary> = {
  en,
  de,
  es,
  fr,
  it,
};
