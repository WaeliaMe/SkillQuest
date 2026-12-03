import type { LearningLanguage } from '../types/skillquest';

export interface LanguageOptionMeta {
  code: LearningLanguage;
  shortCode: string;
  nativeLabel: string;
  englishName: string;
  speechLocale: string;
  defaultSpeechSpeed: 1 | 1.1 | 1.15;
  rtl: boolean;
}

export const SUPPORTED_LANGUAGES: LanguageOptionMeta[] = [
  {
    code: 'en',
    shortCode: 'EN',
    nativeLabel: 'English',
    englishName: 'English',
    speechLocale: 'en-US',
    defaultSpeechSpeed: 1,
    rtl: false,
  },
  {
    code: 'ar',
    shortCode: 'AR',
    nativeLabel: 'العربية',
    englishName: 'Arabic',
    speechLocale: 'ar-SA',
    defaultSpeechSpeed: 1.15,
    rtl: true,
  },
  {
    code: 'fr',
    shortCode: 'FR',
    nativeLabel: 'Français',
    englishName: 'French',
    speechLocale: 'fr-FR',
    defaultSpeechSpeed: 1.1,
    rtl: false,
  },
  {
    code: 'es',
    shortCode: 'ES',
    nativeLabel: 'Español',
    englishName: 'Spanish',
    speechLocale: 'es-ES',
    defaultSpeechSpeed: 1.1,
    rtl: false,
  },
  {
    code: 'de',
    shortCode: 'DE',
    nativeLabel: 'Deutsch',
    englishName: 'German',
    speechLocale: 'de-DE',
    defaultSpeechSpeed: 1.1,
    rtl: false,
  },
  {
    code: 'tr',
    shortCode: 'TR',
    nativeLabel: 'Türkçe',
    englishName: 'Turkish',
    speechLocale: 'tr-TR',
    defaultSpeechSpeed: 1.1,
    rtl: false,
  },
];

export function normalizeLearningLanguage(value: unknown): LearningLanguage {
  if (
    value === 'ar' ||
    value === 'fr' ||
    value === 'es' ||
    value === 'de' ||
    value === 'tr' ||
    value === 'en'
  ) {
    return value;
  }
  return 'en';
}

export function getLanguageMeta(lang: LearningLanguage): LanguageOptionMeta {
  return SUPPORTED_LANGUAGES.find((l) => l.code === lang) ?? SUPPORTED_LANGUAGES[0];
}

export function getDefaultSpeedForLanguage(lang: LearningLanguage): 1 | 1.1 | 1.15 {
  return getLanguageMeta(lang).defaultSpeechSpeed;
}

export function translateTriOrMulti<T>(
  language: LearningLanguage,
  map: Partial<Record<LearningLanguage, T>> & { en: T; ar?: T; fr?: T }
): T {
  return map[language] ?? map.en;
}
