import type { HabitCategory } from '../types/tracker';
import {
  SUPPORTED_LANGUAGES,
  TRANSLATIONS,
  type LanguageMeta,
  type LanguagePreference,
  type SupportedLanguage,
  type TranslationDictionary,
} from './translations';

const LANGUAGE_PREF_KEY = 'dewdrop_language_pref_v1';

const SUPPORTED_CODES = new Set<SupportedLanguage>(
  SUPPORTED_LANGUAGES.map((l) => l.code)
);

/** Normalize a BCP-47 tag like "de-AT" or "en_US" to a supported code, or null if unsupported */
export function matchSupportedLanguage(tag: string | null | undefined): SupportedLanguage | null {
  if (!tag || typeof tag !== 'string') return null;
  const base = tag.trim().toLowerCase().split(/[-_]/)[0];
  if (SUPPORTED_CODES.has(base as SupportedLanguage)) {
    return base as SupportedLanguage;
  }
  return null;
}

/**
 * Detect system language from navigator.languages / navigator.language.
 * Returns null if detection fails or none of the user's system languages are supported.
 */
export function detectSystemLanguage(
  navigatorLanguages?: readonly string[],
  navigatorLanguage?: string
): SupportedLanguage | null {
  if (Array.isArray(navigatorLanguages) && navigatorLanguages.length > 0) {
    for (const lang of navigatorLanguages) {
      const matched = matchSupportedLanguage(lang);
      if (matched) return matched;
    }
  }
  return matchSupportedLanguage(navigatorLanguage);
}

export interface InitialLanguageResolution {
  preference: LanguagePreference;
  activeLanguage: SupportedLanguage;
  detectedSystemLanguage: SupportedLanguage | null;
  needsFirstStartPrompt: boolean;
}

/**
 * Resolve initial language at app startup:
 * 1. If a saved preference exists (e.g. 'de' or 'system'), apply it.
 * 2. If 'system' or no saved preference yet, check system languages.
 * 3. If system detection fails (returns null), trigger first-start language picker!
 * Optional queryOverride ('de', 'unsupported', 'firststart') supports verification/testing.
 */
export function resolveInitialLanguage(options: {
  savedPreference: LanguagePreference | null;
  navigatorLanguages?: readonly string[];
  navigatorLanguage?: string;
  queryLang?: string | null;
  forceFirstStart?: boolean;
}): InitialLanguageResolution {
  const {
    savedPreference,
    navigatorLanguages,
    navigatorLanguage,
    queryLang,
    forceFirstStart,
  } = options;

  // Allow explicit URL override for testing/previewing system detection & fallback
  if (queryLang === 'unsupported') {
    return {
      preference: 'system',
      activeLanguage: 'en',
      detectedSystemLanguage: null,
      needsFirstStartPrompt: true,
    };
  }

  const queryMatched = matchSupportedLanguage(queryLang);
  if (queryMatched) {
    return {
      preference: 'system',
      activeLanguage: queryMatched,
      detectedSystemLanguage: queryMatched,
      needsFirstStartPrompt: Boolean(forceFirstStart),
    };
  }

  const detected = detectSystemLanguage(navigatorLanguages, navigatorLanguage);

  if (forceFirstStart) {
    return {
      preference: savedPreference ?? 'system',
      activeLanguage:
        savedPreference && savedPreference !== 'system'
          ? savedPreference
          : (detected ?? 'en'),
      detectedSystemLanguage: detected,
      needsFirstStartPrompt: true,
    };
  }

  if (savedPreference && savedPreference !== 'system') {
    return {
      preference: savedPreference,
      activeLanguage: savedPreference,
      detectedSystemLanguage: detected,
      needsFirstStartPrompt: false,
    };
  }

  // Either first launch (savedPreference === null) or savedPreference === 'system'
  if (detected) {
    return {
      preference: 'system',
      activeLanguage: detected,
      detectedSystemLanguage: detected,
      needsFirstStartPrompt: false,
    };
  }

  // System language could not be detected or isn't supported -> prompt user on first start
  return {
    preference: 'system',
    activeLanguage: 'en',
    detectedSystemLanguage: null,
    needsFirstStartPrompt: true,
  };
}

export function loadSavedLanguagePreference(): LanguagePreference | null {
  try {
    const raw = window.localStorage.getItem(LANGUAGE_PREF_KEY);
    if (!raw) return null;
    if (raw === 'system') return 'system';
    return matchSupportedLanguage(raw);
  } catch {
    return null;
  }
}

export function saveLanguagePreference(pref: LanguagePreference): void {
  try {
    window.localStorage.setItem(LANGUAGE_PREF_KEY, pref);
  } catch {
    // Ignore storage errors
  }
}

export function getLanguageMeta(code: SupportedLanguage): LanguageMeta {
  return (
    SUPPORTED_LANGUAGES.find((l) => l.code === code) ?? SUPPORTED_LANGUAGES[0]
  );
}

export function getDictionary(code: SupportedLanguage): TranslationDictionary {
  return TRANSLATIONS[code] ?? TRANSLATIONS.en;
}

/** Interpolate `{key}` placeholders in a translated string */
export function interpolate(
  template: string,
  params: Record<string, string | number>
): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) =>
    params[key] !== undefined ? String(params[key]) : `{${key}}`
  );
}

export function translateCategory(
  category: HabitCategory,
  t: TranslationDictionary
): string {
  switch (category) {
    case 'Wellness':
      return t.catWellness;
    case 'Movement':
      return t.catMovement;
    case 'Focus':
      return t.catFocus;
    case 'Nutrition':
      return t.catNutrition;
    case 'Sleep':
      return t.catSleep;
  }
}
