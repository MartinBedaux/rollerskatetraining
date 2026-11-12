
'use client';

import { useState, type SubmitEvent } from 'react';
import { useTranslations } from 'next-intl';
import Input from '@/ui/components/input';
import Fieldset from '@/ui/components/fieldset';
import Button from '@/ui/components/button';
import { useFeedback } from '@/ui/components/feedback/use-feedback';
import { createAdminShopPackage } from '@/lib/api/admin/client/shop-packages';
import type { AdminShopPackageInput } from '@/lib/api/admin/client/shop-packages';
import {
  DEFAULT_LOCALE,
  SUPPORTED_LOCALES,
  type Locale,
} from '@i18n/i18n.config';
import {
  ShopPackageEligibilityType,
  type ShopPackageTranslation,
} from '@/types/shop-package';
import { AdminShopPackage } from '@/types/admin/admin-shop-package';
import { toDateTimeLocal } from '@/lib/helpers/datetime';

type ShopPackageFormProps = | {
    mode: 'create';
    shopPackage?: never;
  }
| {
    mode: 'edit';
    shopPackage: AdminShopPackage;
  };

export default function ShopPackageForm({ mode, shopPackage }: ShopPackageFormProps) {
  const [translations, setTranslations] = useState<
    Record<Locale, ShopPackageTranslation>
  >(() =>
    Object.fromEntries(
      SUPPORTED_LOCALES.map((locale) => [
        locale,
        { title: shopPackage?.translations[locale]?.title ?? '',
          description: shopPackage?.translations[locale]?.description ?? '',
        },
      ]),
    ) as Record<Locale, ShopPackageTranslation>,
  );
  const [credits, setCredits] = useState(shopPackage?.credits ?? '10');
  const [price, setPrice] = useState(shopPackage ? (shopPackage.priceInCents / 100).toFixed(2) : '0.00');
  const [eligibilityType, setEligibilityType] =
    useState<ShopPackageEligibilityType>(
      shopPackage?.eligibilityType ?? ShopPackageEligibilityType.REGULAR,
    );
  const [isActive, setIsActive] = useState(shopPackage?.isActive ?? true);
  const [startsAt, setStartsAt] = useState(toDateTimeLocal(shopPackage?.startsAt));
  const [endsAt, setEndsAt] = useState(toDateTimeLocal(shopPackage?.endsAt));
  const [loading, setLoading] = useState(false);

  const { showToast, showDialog, runWithLoading } = useFeedback();

  const t = useTranslations('Admin.Shop.ShopPackageForm');
  const tPackage = useTranslations('Admin.Shop.ShopPackage');
  const tCommon = useTranslations('Shop.ShopPackageCommon');
  const tForm = useTranslations('Common.Form');
  const tEligibility = useTranslations(
    'Admin.Shop.ShopPackage.eligibilityTypes',
  );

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
      showToast({ type: 'error', message: t('creditsMustBePositive') });
      return;
    }

    if (!Number.isFinite(parsedPrice) || parsedPrice < 0 || !/^\d+([.,]\d{1,2})?$/.test(price.toString())) {
      showToast({ type: 'error', message: t('invalidPrice') });
      return;
    }

    if (!translations[DEFAULT_LOCALE].title.trim()) {
      showToast({
        type: 'error',
        message: t('defaultTranslationRequired'),
      });
      return;
    }

    if (
      startsAt &&
      endsAt &&
      new Date(startsAt).getTime() > new Date(endsAt).getTime()
    ) {
      showToast({ type: 'error', message: t('endBeforeStart') });
      return;
    }

    console.log('Translations before submit:', translations);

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
      await runWithLoading(() => createAdminShopPackage(packageData));

      showToast({
        type: 'success',
        message: mode === 'create' ? t('successCreate') : t('successUpdate'),
      });

      setTranslations(
        Object.fromEntries(
          SUPPORTED_LOCALES.map((locale) => [
            locale,
            { title: '', description: '' },
          ]),
        ) as Record<Locale, ShopPackageTranslation>,
      );

      if (mode === 'edit') {
        return;
      }

      setCredits('0');
      setPrice('0.00');
      setEligibilityType(ShopPackageEligibilityType.REGULAR);
      setIsActive(true);
      setStartsAt('');
      setEndsAt('');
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
              label={tForm('description')}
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
