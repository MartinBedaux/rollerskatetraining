import { getRequestConfig } from 'next-intl/server';
import { cookies, headers } from 'next/headers';
import { getAuthenticatedUser } from '../lib/auth/auth';
import {
  DEFAULT_LOCALE,
  messagesByLocale,
  SUPPORTED_LOCALES,
  type Locale,
} from './i18n.config';

export default getRequestConfig(async () => {
  const cookieStore = await cookies();
  const headersList = await headers();

  const cookieLocale = cookieStore.get('locale')?.value;

  const isSupportedLocale = (value: string): value is Locale =>
    SUPPORTED_LOCALES.some((locale) => locale === value);

  let locale: Locale = DEFAULT_LOCALE;

  const user = await getAuthenticatedUser();

  if (user?.preferredLocale && isSupportedLocale(user.preferredLocale)) {
    locale = user.preferredLocale;
  } else if (cookieLocale && isSupportedLocale(cookieLocale)) {
    locale = cookieLocale;
  } else {
    const acceptLanguage = headersList.get('accept-language');

    if (acceptLanguage) {
      const browserLocales = acceptLanguage
        .split(',')
        .map((language) => language.split(';')[0].trim().toLowerCase());

      const browserLocale = browserLocales
        .map((language) => language.split('-')[0])
        .find(isSupportedLocale);

      if (browserLocale) {
        locale = browserLocale;
      }
    }
  }

  const messages = (await messagesByLocale[locale]()).default;

  return {
    locale,
    messages,
  };
});
