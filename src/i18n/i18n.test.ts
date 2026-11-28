import test from 'node:test';
import assert from 'node:assert/strict';
import {
  detectSystemLanguage,
  interpolate,
  matchSupportedLanguage,
  resolveInitialLanguage,
} from './i18n';

test('matchSupportedLanguage normalizes regional tags to supported codes', () => {
  assert.equal(matchSupportedLanguage('de-DE'), 'de');
  assert.equal(matchSupportedLanguage('de-AT'), 'de');
  assert.equal(matchSupportedLanguage('en-US'), 'en');
  assert.equal(matchSupportedLanguage('fr-CA'), 'fr');
  assert.equal(matchSupportedLanguage('es-MX'), 'es');
  assert.equal(matchSupportedLanguage('it-CH'), 'it');
  assert.equal(matchSupportedLanguage('ja-JP'), null);
  assert.equal(matchSupportedLanguage(''), null);
});

test('detectSystemLanguage selects first supported language from navigator.languages', () => {
  assert.equal(detectSystemLanguage(['ja-JP', 'de-DE', 'en-US'], 'ja-JP'), 'de');
  assert.equal(detectSystemLanguage(['de-CH'], 'de-CH'), 'de');
  assert.equal(detectSystemLanguage(['ko-KR', 'zh-CN'], 'ko-KR'), null);
  assert.equal(detectSystemLanguage([], 'es-ES'), 'es');
});

test('resolveInitialLanguage automatically uses German when device is set to German', () => {
  const res = resolveInitialLanguage({
    savedPreference: null,
    navigatorLanguages: ['de-DE', 'en-US'],
    navigatorLanguage: 'de-DE',
  });
  assert.equal(res.activeLanguage, 'de');
  assert.equal(res.preference, 'system');
  assert.equal(res.detectedSystemLanguage, 'de');
  assert.equal(res.needsFirstStartPrompt, false);
});

test('resolveInitialLanguage triggers first-start picker when system language is unsupported', () => {
  const res = resolveInitialLanguage({
    savedPreference: null,
    navigatorLanguages: ['ja-JP', 'ko-KR'],
    navigatorLanguage: 'ja-JP',
  });
  assert.equal(res.detectedSystemLanguage, null);
  assert.equal(res.needsFirstStartPrompt, true);
  assert.equal(res.activeLanguage, 'en');
});

test('resolveInitialLanguage honors saved explicit language over system language', () => {
  const res = resolveInitialLanguage({
    savedPreference: 'de',
    navigatorLanguages: ['en-US'],
    navigatorLanguage: 'en-US',
  });
  assert.equal(res.activeLanguage, 'de');
  assert.equal(res.preference, 'de');
  assert.equal(res.needsFirstStartPrompt, false);
});

test('interpolate replaces template tokens cleanly', () => {
  assert.equal(
    interpolate('{done} von {total} abgehakt', { done: 4, total: 7 }),
    '4 von 7 abgehakt'
  );
});
