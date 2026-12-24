'use client';

import { useEffect, useRef, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import { updatePreferredLocale } from '../../lib/actions/locale';
import {
  SUPPORTED_LOCALES,
  type Locale,
} from '@i18n/i18n.config';

const LOCALE_FLAGS = {
  en: '🇬🇧',
  nl: '🇳🇱',
} satisfies Record<Locale, string>;

const LOCALE_NAMES = {
  en: 'English',
  nl: 'Nederlands',
} satisfies Record<Locale, string>;

export default function LanguageSwitcher() {
  const locale = useLocale() as Locale;
  const t = useTranslations('LanguageSwitcher');
  const router = useRouter();

  const [isPending, startTransition] = useTransition();
  const [isOpen, setIsOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  // close the dropdown if the user clicks outside of it of presses escape
  useEffect(() => {
    if (!isOpen) return;

    function handlePointerDown(event: PointerEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsOpen(false);
        buttonRef.current?.focus();
      }
    }

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  function handleChange(nextLocale: Locale) {
    setIsOpen(false);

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
    <div ref={containerRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        aria-label={`${t('label')}: ${LOCALE_NAMES[locale]}`}
        aria-controls="language-options"
        aria-expanded={isOpen}
        disabled={isPending}
        onClick={() => setIsOpen((open) => !open)}
        className="flex items-center gap-1 rounded-md p-2 text-xl transition-colors hover:bg-gray-100 disabled:cursor-wait disabled:opacity-50 cursor-pointer"
      >
        <span aria-hidden="true">{LOCALE_FLAGS[locale]}</span>
        <span className="text-xs text-gray-500" aria-hidden="true">
          ▾
        </span>
      </button>

      {isOpen && (
        <div
          id="language-options"
          className="absolute right-0 z-50 mt-2 min-w-40 rounded-md border border-gray-200 bg-white py-1 shadow-lg"
        >
          {SUPPORTED_LOCALES.map((language) => {
            const isSelected = language === locale;

            return (
              <button
                key={language}
                type="button"
                aria-pressed={isSelected}
                disabled={isPending}
                onClick={() => handleChange(language)}
                className={`flex w-full items-center gap-3 px-3 py-2 text-sm transition-colors cursor-pointer hover:bg-gray-100 ${
                  isSelected
                    ? 'bg-gray-50 font-semibold'
                    : 'text-gray-700'
                }`}
              >
                <span aria-hidden="true">
                  {LOCALE_FLAGS[language]}
                </span>

                <span>{LOCALE_NAMES[language]}</span>

                {isSelected && (
                  <span className="ml-auto text-gray-600" aria-hidden="true">
                    ✓
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}

      {isPending && (
        <p role="status" className="sr-only">
          {t('changingLanguage')}
        </p>
      )}

      {error && (
        <p role="alert" className="absolute right-0 mt-2 text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
