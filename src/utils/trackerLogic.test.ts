import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateHabitStreak,
  calculateOverallStreak,
  computeIntervalSchedule,
  createEmptyState,
  createSeedState,
  evaluateHydrationSafety,
  formatDaysSummary,
  formatVolume,
  getDayHydrationTotal,
  getLast7DateKeys,
  getNextHabitCount,
  getNextUpcomingReminder,
  getWeeklySummaries,
  shiftDateKey,
  stripLegacySeedData,
  validateHabitInput,
  validateReminderInput,
} from './trackerLogic';

const ANCHOR_TODAY = '2026-11-28';

test('getLast7DateKeys returns 7 consecutive days ending on today', () => {
  const keys = getLast7DateKeys(ANCHOR_TODAY);
  assert.equal(keys.length, 7);
  assert.equal(keys[0], '2026-11-22');
  assert.equal(keys[6], ANCHOR_TODAY);
});

test('getNextHabitCount toggles binary habits and cycles multi-step habits', () => {
  assert.equal(getNextHabitCount(0, 1), 1);
  assert.equal(getNextHabitCount(1, 1), 0);

  assert.equal(getNextHabitCount(0, 3), 1);
  assert.equal(getNextHabitCount(1, 3), 2);
  assert.equal(getNextHabitCount(2, 3), 3);
  assert.equal(getNextHabitCount(3, 3), 0);
});

test('hydration totals and volume formatting handle ml and oz accurately', () => {
  const state = createSeedState(ANCHOR_TODAY);
  assert.equal(getDayHydrationTotal(state.hydrationLogs, ANCHOR_TODAY), 1250);
  assert.equal(formatVolume(1250, 'ml'), '1,250 ml');
  assert.equal(formatVolume(250, 'oz'), '8.5 oz');
});

test('weekly summaries compute accurate habit and hydration ratios', () => {
  const state = createSeedState(ANCHOR_TODAY);
  const summaries = getWeeklySummaries(state, ANCHOR_TODAY);
  assert.equal(summaries.length, 7);

  const todaySummary = summaries[6];
  assert.equal(todaySummary.isToday, true);
  assert.equal(todaySummary.habitsTotal, 7);
  assert.equal(todaySummary.habitsCompleted, 3); // sunlight, meditate, vitamins; stretch is 1/2
  assert.equal(todaySummary.hydrationMl, 1250);
  assert.equal(todaySummary.hydrationRatio, 0.5);

  const yesterdaySummary = summaries[5];
  assert.equal(yesterdaySummary.habitsCompleted, 7);
  assert.equal(yesterdaySummary.habitRatio, 1);
  assert.equal(yesterdaySummary.hydrationRatio, 1);
});

test('habit and overall streaks continue cleanly when today is still in progress', () => {
  const state = createSeedState(ANCHOR_TODAY);
  const sunlight = state.habits.find((h) => h.id === 'h-sunlight')!;
  // Completed all 7 days including today
  assert.equal(calculateHabitStreak(sunlight, state.habitLogs, ANCHOR_TODAY), 7);

  const read = state.habits.find((h) => h.id === 'h-read')!;
  // Completed past 6 days, not yet today -> streak should still be 6
  assert.equal(calculateHabitStreak(read, state.habitLogs, ANCHOR_TODAY), 6);

  // Overall streak across the past 6 strong days
  assert.equal(calculateOverallStreak(state, ANCHOR_TODAY), 6);

  // Break yesterday's log and verify overall streak drops to 0 when today is incomplete
  const brokenLogs = { ...state.habitLogs, [shiftDateKey(ANCHOR_TODAY, -1)]: {} };
  assert.equal(
    calculateOverallStreak({ ...state, habitLogs: brokenLogs }, ANCHOR_TODAY),
    0
  );
});

test('computeIntervalSchedule generates exact interval slots and rejects invalid windows', () => {
  const slots = computeIntervalSchedule({
    enabled: true,
    startTime: '08:00',
    endTime: '14:00',
    intervalMinutes: 90,
    daysOfWeek: [1, 2, 3, 4, 5],
    soundLabel: 'Chime',
  });
  assert.deepEqual(slots, ['08:00', '09:30', '11:00', '12:30', '14:00']);

  // Disabled returns empty
  assert.deepEqual(
    computeIntervalSchedule({
      enabled: false,
      startTime: '08:00',
      endTime: '14:00',
      intervalMinutes: 60,
      daysOfWeek: [1],
      soundLabel: 'Chime',
    }),
    []
  );

  // Reversed window returns empty
  assert.deepEqual(
    computeIntervalSchedule({
      enabled: true,
      startTime: '18:00',
      endTime: '08:00',
      intervalMinutes: 60,
      daysOfWeek: [1],
      soundLabel: 'Chime',
    }),
    []
  );
});

test('getNextUpcomingReminder picks earliest upcoming enabled reminder for the weekday', () => {
  const state = createSeedState(ANCHOR_TODAY);
  // Saturday (day 6) at 13:00 (780 mins) -> next hydration slot is 14:00 (08:00, 09:30, 11:00, 12:30, 14:00)
  const next = getNextUpcomingReminder(state.hydrationSchedule, state.reminders, 6, 13 * 60);
  assert.ok(next);
  assert.equal(next.time, '14:00');
  assert.equal(next.source, 'hydration-interval');
});

test('formatDaysSummary formats common schedules cleanly', () => {
  assert.equal(formatDaysSummary([0, 1, 2, 3, 4, 5, 6]), 'Every day');
  assert.equal(formatDaysSummary([1, 2, 3, 4, 5]), 'Weekdays');
  assert.equal(formatDaysSummary([0, 6]), 'Weekends');
  assert.equal(formatDaysSummary([1, 3, 5]), 'Mon, Wed, Fri');
});

test('form validators reject empty or invalid fields without silent fallbacks', () => {
  const emptyHabit = validateHabitInput({
    name: '   ',
    category: 'Wellness',
    timeOfDay: 'morning',
    targetCount: 1,
  });
  assert.equal(emptyHabit.valid, false);
  assert.ok(emptyHabit.errors.name);

  const validHabit = validateHabitInput({
    name: 'Cold Shower',
    category: 'Wellness',
    timeOfDay: 'morning',
    targetCount: 1,
    reminderTime: '07:00',
  });
  assert.equal(validHabit.valid, true);

  const invalidReminder = validateReminderInput({
    title: '',
    time: '99:99',
    daysOfWeek: [],
  });
  assert.equal(invalidReminder.valid, false);
  assert.ok(invalidReminder.errors.title);
  assert.ok(invalidReminder.errors.time);
  assert.ok(invalidReminder.errors.daysOfWeek);
});

test('evaluateHydrationSafety distinguishes safe, caution, and danger intake levels', () => {
  const safeEntries = [
    { id: '1', amountMl: 500, label: 'Bottle', timestamp: '08:00' },
    { id: '2', amountMl: 500, label: 'Bottle', timestamp: '10:30' },
    { id: '3', amountMl: 500, label: 'Bottle', timestamp: '13:00' },
  ];
  const safeRes = evaluateHydrationSafety(safeEntries, 13 * 60 + 10);
  assert.equal(safeRes.level, 'safe');
  assert.equal(safeRes.lastHourMl, 500);
  assert.equal(safeRes.totalMl, 1500);

  const hourlyCaution = [
    { id: '1', amountMl: 500, label: 'Bottle', timestamp: '14:00' },
    { id: '2', amountMl: 500, label: 'Bottle', timestamp: '14:35' },
  ];
  const cautionRes = evaluateHydrationSafety(hourlyCaution, 14 * 60 + 40);
  assert.equal(cautionRes.level, 'caution');
  assert.ok(cautionRes.reasons.includes('hourly_caution'));

  const hourlyDanger = [
    { id: '1', amountMl: 750, label: 'Flask', timestamp: '14:00' },
    { id: '2', amountMl: 750, label: 'Flask', timestamp: '14:20' },
  ];
  const hourlyDangerRes = evaluateHydrationSafety(hourlyDanger, 14 * 60 + 25);
  assert.equal(hourlyDangerRes.level, 'danger');
  assert.ok(hourlyDangerRes.reasons.includes('hourly_danger'));

  const dailyDanger = [
    { id: '1', amountMl: 1000, label: '1', timestamp: '07:00' },
    { id: '2', amountMl: 1000, label: '2', timestamp: '09:00' },
    { id: '3', amountMl: 1000, label: '3', timestamp: '11:00' },
    { id: '4', amountMl: 1000, label: '4', timestamp: '13:00' },
    { id: '5', amountMl: 1000, label: '5', timestamp: '15:00' },
    { id: '6', amountMl: 1000, label: '6', timestamp: '17:00' },
  ];
  const dailyDangerRes = evaluateHydrationSafety(dailyDanger, 19 * 60);
  assert.equal(dailyDangerRes.level, 'danger');
  assert.equal(dailyDangerRes.lastHourMl, 0);
  assert.ok(dailyDangerRes.reasons.includes('daily_danger'));
});

test('createEmptyState starts cleanly with zero habits, logs, reminders, and active streaks', () => {
  const empty = createEmptyState();
  assert.equal(empty.habits.length, 0);
  assert.equal(empty.reminders.length, 0);
  assert.equal(Object.keys(empty.habitLogs).length, 0);
  assert.equal(Object.keys(empty.hydrationLogs).length, 0);
  assert.equal(empty.hydrationSchedule.enabled, false);
  assert.equal(getDayHydrationTotal(empty.hydrationLogs, ANCHOR_TODAY), 0);
  assert.equal(calculateOverallStreak(empty, ANCHOR_TODAY), 0);

  const summaries = getWeeklySummaries(empty, ANCHOR_TODAY);
  assert.equal(summaries.length, 7);
  for (const s of summaries) {
    assert.equal(s.habitsTotal, 0);
    assert.equal(s.habitsCompleted, 0);
    assert.equal(s.habitRatio, 0);
    assert.equal(s.hydrationMl, 0);
    assert.equal(s.hydrationRatio, 0);
    assert.equal(Number.isNaN(s.habitRatio), false);
  }
});

test('stripLegacySeedData removes legacy demo items while preserving custom user items', () => {
  const seeded = createSeedState(ANCHOR_TODAY);
  const customHabit = {
    id: 'h-1732820000000',
    name: 'Morgens joggen',
    category: 'Movement' as const,
    timeOfDay: 'morning' as const,
    targetCount: 1,
    createdAt: ANCHOR_TODAY,
  };
  const customDrink = {
    id: 'w-1732820000000-ab12',
    amountMl: 300,
    label: 'Wasser',
    timestamp: '10:15',
  };
  const customReminder = {
    id: 'rem-1732820000000',
    title: 'Joggen',
    time: '07:30',
    type: 'habit' as const,
    habitId: customHabit.id,
    daysOfWeek: [1, 3, 5],
    enabled: true,
  };

  const mixed = {
    ...seeded,
    habits: [...seeded.habits, customHabit],
    habitLogs: {
      ...seeded.habitLogs,
      [ANCHOR_TODAY]: {
        ...seeded.habitLogs[ANCHOR_TODAY],
        [customHabit.id]: 1,
      },
    },
    hydrationLogs: {
      ...seeded.hydrationLogs,
      [ANCHOR_TODAY]: [...seeded.hydrationLogs[ANCHOR_TODAY], customDrink],
    },
    reminders: [...seeded.reminders, customReminder],
  };

  const cleaned = stripLegacySeedData(mixed);
  assert.deepEqual(cleaned.habits, [customHabit]);
  assert.deepEqual(cleaned.reminders, [customReminder]);
  assert.deepEqual(cleaned.habitLogs, { [ANCHOR_TODAY]: { [customHabit.id]: 1 } });
  assert.deepEqual(cleaned.hydrationLogs, { [ANCHOR_TODAY]: [customDrink] });

  // Pure seed state becomes completely empty
  const cleanedSeedOnly = stripLegacySeedData(seeded);
  assert.equal(cleanedSeedOnly.habits.length, 0);
  assert.equal(cleanedSeedOnly.reminders.length, 0);
  assert.equal(Object.keys(cleanedSeedOnly.habitLogs).length, 0);
  assert.equal(Object.keys(cleanedSeedOnly.hydrationLogs).length, 0);
});

