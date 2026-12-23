'use client';

import { useState, type SubmitEvent } from 'react';
import { useTranslations } from 'next-intl';
import Input from '../../input';
import Fieldset from '../../fieldset';
import Button from '../../button';
import { useFeedback } from '../../feedback/use-feedback';
import { createAdminShopPackage, updateAdminShopPackage } from '../../../lib/api/admin/client/shop-packages';
import type { AdminShopPackageInput } from '../../../lib/api/admin/client/shop-packages';
import {
  DEFAULT_LOCALE,
  SUPPORTED_LOCALES,
  type Locale,
} from '@i18n/i18n.config';
import {
  ShopPackageEligibilityType,
  type ShopPackageTranslation,
} from '../../../types/shop-package';
import { AdminShopPackage } from '../../../types/admin/admin-shop-package';
import { toDateTimeLocal } from '../../../lib/helpers/datetime';
import { useUnsavedChanges } from '../../feedback/use-unsaved-changes';

type ShopPackageFormProps = | {
    mode: 'create';
    shopPackage?: never;
  }
| {
    mode: 'edit';
    shopPackage: AdminShopPackage;
  };

function buildInitialTranslations(
  shopPackage?: AdminShopPackage,
): Record<Locale, ShopPackageTranslation> {
  return Object.fromEntries(
    SUPPORTED_LOCALES.map((locale) => [
      locale,
      {
        title: shopPackage?.translations[locale]?.title ?? '',
        description: shopPackage?.translations[locale]?.description ?? '',
      },
    ]),
  ) as Record<Locale, ShopPackageTranslation>;
}

function buildInitialValues(shopPackage?: AdminShopPackage) {
  return {
    translations: buildInitialTranslations(shopPackage),
    credits: shopPackage?.credits ?? '10',
    price: shopPackage
      ? (shopPackage.priceInCents / 100).toFixed(2)
      : '0.00',
    eligibilityType:
      shopPackage?.eligibilityType ?? ShopPackageEligibilityType.REGULAR,
    isActive: shopPackage?.isActive ?? true,
    startsAt: toDateTimeLocal(shopPackage?.startsAt),
    endsAt: toDateTimeLocal(shopPackage?.endsAt),
  };
}

export default function ShopPackageForm({ mode, shopPackage }: ShopPackageFormProps) {
  const [initialValues, setInitialValues] = useState(
    () => buildInitialValues(shopPackage),
  );

  const [translations, setTranslations] = useState(initialValues.translations);
  const [credits, setCredits] = useState(initialValues.credits);
  const [price, setPrice] = useState(initialValues.price);
  const [eligibilityType, setEligibilityType] =
    useState<ShopPackageEligibilityType>(initialValues.eligibilityType);
  const [isActive, setIsActive] = useState(initialValues.isActive);
  const [startsAt, setStartsAt] = useState(initialValues.startsAt);
  const [endsAt, setEndsAt] = useState(initialValues.endsAt);

  const [loading, setLoading] = useState(false);

  const { showToast, showDialog, runWithLoading } = useFeedback();

  const t = useTranslations('Admin.Shop.ShopPackageForm');
  const tPackage = useTranslations('Admin.Shop.ShopPackage');
  const tCommon = useTranslations('Shop.ShopPackageCommon');
  const tForm = useTranslations('Common.Form');
  const tEligibility = useTranslations(
    'Admin.Shop.ShopPackage.eligibilityTypes',
  );

  const currentValues = {
    translations,
    credits,
    price,
    eligibilityType,
    isActive,
    startsAt,
    endsAt,
  };

  const hasChanges =
    JSON.stringify(currentValues) !== JSON.stringify(initialValues);

  useUnsavedChanges(hasChanges);

  function handleTranslationChange(
    locale: Locale,
    field: keyof ShopPackageTranslation,
    value: string,
  ) {
    setTranslations((current) => ({
      ...current,
      [locale]: {
        ...current[locale],
        [field]: value,
      },
    }));
  }

  async function handleSubmit(event: SubmitEvent) {
    event.preventDefault();

    const parsedCredits = Number(credits);
    const parsedPrice = Number(price.toString().replace(',', '.'));

    if (!Number.isInteger(parsedCredits) || parsedCredits < 1) {
      showToast({
        type: 'error',
        message: t('creditsMustBePositive'),
        autoCloseMs: 0,
      });
      return;
    }

    if (!Number.isFinite(parsedPrice) || parsedPrice < 0 || !/^\d+([.,]\d{1,2})?$/.test(price.toString())) {
      showToast({
        type: 'error',
        message: t('invalidPrice'),
        autoCloseMs: 0,
      });
      return;
    }

    if (!translations[DEFAULT_LOCALE].title.trim()) {
      showToast({
        type: 'error',
        message: t('defaultTranslationRequired'),
        autoCloseMs: 0,
      });
      return;
    }

    if (
      startsAt &&
      endsAt &&
      new Date(startsAt).getTime() > new Date(endsAt).getTime()
    ) {
      showToast({
        type: 'error',
        message: t('endBeforeStart'),
        autoCloseMs: 0,
      });
      return;
    }

    const packageData: AdminShopPackageInput = {
      translations: Object.fromEntries(
        SUPPORTED_LOCALES
          .filter(
            (locale) =>
              locale === DEFAULT_LOCALE ||
              translations[locale].title.trim() !== '' ||
              translations[locale].description?.trim() !== '',
          )
          .map((locale) => [
            locale,
            {
              title: translations[locale].title.trim(),
              description: translations[locale].description?.trim(),
            },
          ]),
      ) as AdminShopPackageInput['translations'],

      credits: parsedCredits,
      priceInCents: Math.round(parsedPrice * 100),
      eligibilityType,
      isActive,
      startsAt: startsAt
        ? new Date(startsAt).toISOString()
        : null,
      endsAt: endsAt
        ? new Date(endsAt).toISOString()
        : null,
    };

    setLoading(true);

    try {
      if (mode === 'create') {
        await runWithLoading(() =>
          createAdminShopPackage(packageData),
        );
      } else {
        await runWithLoading(() =>
          updateAdminShopPackage(shopPackage.id, packageData),
        );
      }

      showToast({
        type: 'success',
        message: mode === 'create' ? t('successCreate') : t('successUpdate'),
      });

      if (mode === 'edit') {
        setInitialValues(currentValues);
        return;
      }

      setTranslations(buildInitialTranslations());
      setCredits('0');
      setPrice('0.00');
      setEligibilityType(ShopPackageEligibilityType.REGULAR);
      setIsActive(true);
      setStartsAt('');
      setEndsAt('');

      setInitialValues({
        ...buildInitialValues(),
        credits: '0',
      });
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : t('errorCreate');

      showDialog({
        type: 'error',
        title: tForm('error'),
        message: errorMessage,
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <h1>{mode === 'create' ? t('addPackage') : t('editPackage')}</h1>

      <form onSubmit={handleSubmit}>
        {SUPPORTED_LOCALES.map((locale) => (
          <fieldset key={locale} className="my-4">
            <legend className="font-semibold">
              {locale.toUpperCase()}
            </legend>

            <Input
              id={`title-${locale}`}
              label={tForm('title')}
              type="text"
              value={translations[locale].title}
              onChange={(value) =>
                handleTranslationChange(locale, 'title', value)
              }
              required={locale === DEFAULT_LOCALE}
            />

            <Input
              id={`description-${locale}`}
              label={tForm('description') + ' ' + tForm('optional')}
              type="text"
              value={translations[locale].description ?? ''}
              onChange={(value) =>
                handleTranslationChange(locale, 'description', value)
              }
            />
          </fieldset>
        ))}

        <Input
          id="credits"
          label={tCommon('credits')}
          type="number"
          value={credits}
          onChange={setCredits}
          required
        />

        <Input
          id="price"
          label={tCommon('price')}
          type="number"
          value={price}
          onChange={setPrice}
          required
          step={0.01}
        />

        <Fieldset
          id="eligibilityType"
          label={tPackage('eligibility')}
          type="radio"
          options={Object.values(ShopPackageEligibilityType).map(
            (type) => ({
              label: tEligibility(type),
              value: type,
            }),
          )}
          value={eligibilityType}
          onChange={(value) =>
            setEligibilityType(value as ShopPackageEligibilityType)
          }
          required
        />

        <fieldset className="my-4">
          <legend className="font-semibold">{tPackage('status')}</legend>

          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(event) => setIsActive(event.target.checked)}
            />
            {tPackage('active')}
          </label>
        </fieldset>

        <Input
          id="startsAt"
          label={tPackage('startsAt') + ' ' + tForm('optional')}
          type="datetime-local"
          value={startsAt}
          onChange={setStartsAt}
        />

        <Input
          id="endsAt"
          label={tPackage('endsAt') + ' ' + tForm('optional')}
          type="datetime-local"
          value={endsAt}
          onChange={setEndsAt}
        />

        <Button
          label={loading ? tForm('saving') : tForm('save')}
          type="submit"
          disabled={loading}
        />
      </form>
    </>
  );
}
