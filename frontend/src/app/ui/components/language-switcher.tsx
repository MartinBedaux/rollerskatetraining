'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import { updatePreferredLocale } from '@/lib/actions/locale';
import {
  SUPPORTED_LOCALES,
  type Locale,
} from '@/types/locale';

const languages = [
  { locale: 'en', label: 'English' },
  { locale: 'nl', label: 'Nederlands' },
] as const satisfies readonly { locale: Locale; label: string }[]

function isSupportedLocale(value: string): value is Locale {
  return SUPPORTED_LOCALES.some((locale) => locale === value);
}

export default function LanguageSwitcher() {
  const locale = useLocale() as Locale;
  const t = useTranslations('LanguageSwitcher');
  const router = useRouter();

  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleChange(nextLocale: Locale) {
    if (nextLocale === locale) return;

    setError(null);

    startTransition(async () => {
      try {
        await updatePreferredLocale(nextLocale);
        router.refresh();
      } catch {
        setError(t('error'));
      }
    });
  }

  return (
    <div>
      <label htmlFor="language">{t('label')}</label>

      <select
        id="language"
        value={locale}
        disabled={isPending}
        onChange={(event) => {
          const value = event.target.value;

          if (isSupportedLocale(value)) {
            handleChange(value);
          }
        }}
      >
        {languages.map((language) => (
          <option key={language.locale} value={language.locale}>
            {language.label}
          </option>
        ))}
      </select>

      {isPending && <p>{t('changingLanguage')}...</p>}
      {error && <p role="alert">{error}</p>}
    </div>
  );
}
