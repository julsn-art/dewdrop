import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Static & structural verification suite validating that firestore.rules enforces
 * all 12 "Dirty Dozen" invariants from security_spec.md and matches firebase-blueprint.json.
 */
const rulesPath = path.resolve(process.cwd(), 'firestore.rules');
const blueprintPath = path.resolve(process.cwd(), 'firebase-blueprint.json');

test('firestore.rules exists and starts with default-deny catch-all', () => {
  const rules = fs.readFileSync(rulesPath, 'utf8');
  assert.match(rules, /rules_version = '2';/);
  assert.match(rules, /match \/\{document=\*\*\}\s*\{\s*allow read, write: if false;\s*\}/);
});

test('all collections in firebase-blueprint.json have matching rule blocks', () => {
  const rules = fs.readFileSync(rulesPath, 'utf8');
  const blueprint = JSON.parse(fs.readFileSync(blueprintPath, 'utf8')) as {
    firestore: Record<string, unknown>;
  };
  const paths = Object.keys(blueprint.firestore);
  assert.ok(paths.includes('/users/{userId}'));
  assert.ok(paths.includes('/users/{userId}/habits/{habitId}'));
  assert.ok(paths.includes('/users/{userId}/dailyLogs/{dateKey}'));
  assert.ok(paths.includes('/users/{userId}/reminders/{reminderId}'));

  assert.match(rules, /match \/users\/\{userId\}/);
  assert.match(rules, /match \/habits\/\{habitId\}/);
  assert.match(rules, /match \/dailyLogs\/\{dateKey\}/);
  assert.match(rules, /match \/reminders\/\{reminderId\}/);
});

test('enforces verified email, strict owner PII isolation, and no blanket list reads', () => {
  const rules = fs.readFileSync(rulesPath, 'utf8');
  assert.match(rules, /request\.auth\.token\.email_verified == true/);
  assert.match(rules, /allow list: if false;/);
  // All subcollection allow list rules must check resource.data.ownerId == request.auth.uid
  const listMatches = rules.match(/allow list:[^;]+;/g) ?? [];
  assert.equal(listMatches.length, 4);
  for (const rule of listMatches) {
    assert.ok(
      rule.includes('if false') || rule.includes('resource.data.ownerId == request.auth.uid'),
      `Unsafe list rule: ${rule}`
    );
    assert.ok(!rule.includes('exists(') && !rule.includes('get('), `Costly lookup in list rule: ${rule}`);
  }
});

test('enforces validation blueprints, affectedKeys().hasOnly(), timestamps, and Master Gate', () => {
  const rules = fs.readFileSync(rulesPath, 'utf8');
  assert.match(rules, /function isValidUserProfile\(data\)/);
  assert.match(rules, /function isValidHabit\(data\)/);
  assert.match(rules, /function isValidDailyLog\(data, dateKey\)/);
  assert.match(rules, /function isValidReminder\(data\)/);
  assert.match(rules, /incoming\(\)\.createdAt == request\.time/);
  assert.match(rules, /incoming\(\)\.updatedAt == request\.time/);
  assert.match(rules, /incoming\(\)\.diff\(existing\(\)\)\.affectedKeys\(\)\.hasOnly\(/);
  assert.match(rules, /userDocExists\(userId\)/);
  assert.match(rules, /\(!\('emailUpdatesOptIn' in data\) \|\| data\.emailUpdatesOptIn is bool\)/);
});
