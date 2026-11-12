import {
  DEFAULT_LOCALE,
  SUPPORTED_LOCALES,
  type Locale,
} from '#app/config/i18n.config.js';

export function resolveLocale(value?: string): Locale {
  const locale = value?.split(',')[0]?.trim().split('-')[0];

  return (
    SUPPORTED_LOCALES.find((supportedLocale) => supportedLocale === locale) ??
    DEFAULT_LOCALE
  );
}
