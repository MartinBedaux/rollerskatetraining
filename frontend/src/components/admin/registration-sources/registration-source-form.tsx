'use client';

import { useState, type SubmitEvent } from 'react';
import { useTranslations } from 'next-intl';
import Input from '../../input';
import Button from '../../button';
import { useFeedback } from '../../feedback/use-feedback';
import { useUnsavedChanges } from '../../feedback/use-unsaved-changes';
import {
  DEFAULT_LOCALE,
  SUPPORTED_LOCALES,
  type Locale,
} from '@i18n/i18n.config';
import {
  createAdminRegistrationSource,
  updateAdminRegistrationSource,
} from '../../../lib/api/admin/client/registration-sources';
import type {
  AdminRegistrationSource,
  AdminRegistrationSourceInput,
} from '../../../types/admin/admin-registration-source';

type RegistrationSourceFormProps =
  | {
      mode: 'create';
      registrationSource?: never;
    }
  | {
      mode: 'edit';
      registrationSource: AdminRegistrationSource;
    };

type RegistrationSourceTranslationInput = {
  name: string;
};

function buildInitialTranslations(
  registrationSource?: AdminRegistrationSource,
): Record<Locale, RegistrationSourceTranslationInput> {
  return Object.fromEntries(
    SUPPORTED_LOCALES.map((locale) => [
      locale,
      {
        name:
          registrationSource?.translations.find(
            (translation) => translation.locale === locale,
          )?.name ?? '',
      },
    ]),
  ) as Record<Locale, RegistrationSourceTranslationInput>;
}

export default function RegistrationSourceForm({
  mode,
  registrationSource,
}: RegistrationSourceFormProps) {
  const [initialValues, setInitialValues] = useState(
    () => buildInitialTranslations(registrationSource),
  );

  const [translations, setTranslations] = useState(initialValues);
  const [loading, setLoading] = useState(false);

  const { showToast, runWithLoading } = useFeedback();

  const t = useTranslations(
    'Admin.RegistrationSources.RegistrationSourceForm',
  );
  const tForm = useTranslations('Common.Form');

  const hasChanges =
    JSON.stringify(translations) !== JSON.stringify(initialValues);

  useUnsavedChanges(hasChanges);

  function handleTranslationChange(
    locale: Locale,
    value: string,
  ) {
    setTranslations((current) => ({
      ...current,
      [locale]: {
        ...current[locale],
        name: value,
      },
    }));
  }

  async function handleSubmit(event: SubmitEvent) {
    event.preventDefault();

    if (!translations[DEFAULT_LOCALE].name.trim()) {
      showToast({
        type: 'error',
        message: t('defaultTranslationRequired'),
        autoCloseMs: 0,
      });
      return;
    }

    const sourceData: AdminRegistrationSourceInput = {
      translations: Object.fromEntries(
        SUPPORTED_LOCALES
          .filter(
            (locale) =>
              locale === DEFAULT_LOCALE ||
              translations[locale].name.trim() !== '',
          )
          .map((locale) => [
            locale,
            {
              name: translations[locale].name.trim(),
            },
          ]),
      ) as AdminRegistrationSourceInput['translations'],
    };

    setLoading(true);

    try {
      if (mode === 'create') {
        await runWithLoading(() =>
          createAdminRegistrationSource(sourceData),
        );
      } else {
        await runWithLoading(() =>
          updateAdminRegistrationSource(registrationSource.id, sourceData),
        );
      }

      showToast({
        type: 'success',
        message: mode === 'create' ? t('successCreate') : t('successUpdate'),
      });

      if (mode === 'edit') {
        setInitialValues(translations);
        return;
      }

      const emptyTranslations = buildInitialTranslations();

      setTranslations(emptyTranslations);
      setInitialValues(emptyTranslations);
    } catch {
      showToast({
        type: 'error',
        message: mode === 'create' ? t('errorCreate') : t('errorUpdate'),
        autoCloseMs: 0,
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <h1>{mode === 'create' ? t('addRegistrationSource') : t('editRegistrationSource')}</h1>

      <form onSubmit={handleSubmit}>
        {SUPPORTED_LOCALES.map((locale) => (
          <fieldset key={locale} className="my-4">
            <legend className="font-semibold">
              {locale.toUpperCase()}
            </legend>

            <Input
              id={`name-${locale}`}
              label={t('name')}
              type="text"
              value={translations[locale].name}
              onChange={(value) =>
                handleTranslationChange(locale, value)
              }
              required={locale === DEFAULT_LOCALE}
            />
          </fieldset>
        ))}

        <Button
          label={loading ? tForm('saving') : tForm('save')}
          type="submit"
          disabled={loading}
        />
      </form>
    </>
  );
}
