import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildNativeNotificationSpecs,
  parseTimeHHMM,
  toCapacitorWeekday,
} from './notificationPlanner';

test('toCapacitorWeekday converts JS 0-6 days to Capacitor 1-7 weekdays', () => {
  assert.equal(toCapacitorWeekday(0), 1); // Sunday
  assert.equal(toCapacitorWeekday(1), 2); // Monday
  assert.equal(toCapacitorWeekday(6), 7); // Saturday
  assert.equal(toCapacitorWeekday(99), 1); // Fallback
});

test('parseTimeHHMM validates HH:MM 24h strings strictly', () => {
  assert.deepEqual(parseTimeHHMM('08:30'), { hour: 8, minute: 30 });
  assert.deepEqual(parseTimeHHMM('23:59'), { hour: 23, minute: 59 });
  assert.equal(parseTimeHHMM('24:00'), null);
  assert.equal(parseTimeHHMM('8:30'), null);
  assert.equal(parseTimeHHMM('invalid'), null);
});

test('buildNativeNotificationSpecs schedules daily and weekday reminders cleanly under iOS limit', () => {
  const specs = buildNativeNotificationSpecs({
    reminders: [
      {
        id: 'r1',
        title: 'Abendspaziergang',
        time: '19:30',
        type: 'habit',
        daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
        enabled: true,
        note: '15 Minuten frische Luft',
      },
      {
        id: 'r2',
        title: 'Schule Trinkpause',
        time: '10:15',
        type: 'hydration',
        daysOfWeek: [1, 3, 5],
        enabled: true,
        note: '',
      },
      {
        id: 'r3',
        title: 'Pausiert',
        time: '12:00',
        type: 'habit',
        daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
        enabled: false,
        note: '',
      },
    ],
    hydrationSchedule: {
      enabled: true,
      startTime: '08:00',
      endTime: '12:00',
      intervalMinutes: 120,
      daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
      soundLabel: 'Soft Water Chime',
    },
    hydrationTitle: 'Zeit zum Trinken',
    hydrationBody: 'Ein Glas Wasser (250 ml).',
    defaultHabitBody: 'Zeit für deine Routine.',
  });

  // 1 daily reminder + 3 weekday reminders + 3 hydration slots (08:00, 10:00, 12:00) = 7
  assert.equal(specs.length, 7);

  // Daily reminder omits weekday so iOS/Android repeats every day with 1 slot
  assert.equal(specs[0].title, 'Abendspaziergang');
  assert.equal(specs[0].weekday, undefined);
  assert.equal(specs[0].hour, 19);
  assert.equal(specs[0].minute, 30);

  // Mon/Wed/Fri reminder maps to Capacitor weekdays 2, 4, 6
  assert.deepEqual(
    specs.slice(1, 4).map((s) => s.weekday),
    [2, 4, 6]
  );
  assert.equal(specs[1].body, 'Zeit für deine Routine.');

  // Hydration slots start at ID 20000
  assert.equal(specs[4].id, 20000);
  assert.equal(specs[4].title, 'Zeit zum Trinken');
  assert.equal(specs[4].hour, 8);
  assert.equal(specs[6].hour, 12);

  // Respects maxNotifications cap for iOS 64-notification ceiling
  const capped = buildNativeNotificationSpecs({
    reminders: [],
    hydrationSchedule: {
      enabled: true,
      startTime: '07:00',
      endTime: '22:00',
      intervalMinutes: 45,
      daysOfWeek: [1, 2, 3, 4, 5],
      soundLabel: 'Soft Water Chime',
    },
    hydrationTitle: 'Drink',
    hydrationBody: '250 ml',
    defaultHabitBody: 'Habit',
    maxNotifications: 60,
  });
  assert.equal(capped.length, 60);
});
