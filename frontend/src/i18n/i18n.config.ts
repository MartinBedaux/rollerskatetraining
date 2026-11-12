export const DEFAULT_LOCALE = 'en' as const;

export const SUPPORTED_LOCALES = ['en', 'nl'] as const;

export type Locale = (typeof SUPPORTED_LOCALES)[number];

export const messagesByLocale = {
  en: () => import('../messages/en.json'),
  nl: () => import('../messages/nl.json'),
} satisfies Record<Locale, () => Promise<{ default: unknown }>>;