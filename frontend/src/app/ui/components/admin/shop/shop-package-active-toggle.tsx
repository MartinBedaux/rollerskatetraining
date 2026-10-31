'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';

import Button from '@/ui/components/button';
import { useFeedback } from '@/ui/components/feedback/use-feedback';
import { setAdminShopPackageActive } from '@/lib/api/admin/client/shop-packages';

interface ShopPackageActiveToggleProps {
  packageId: number;
  isActive: boolean;
}

export default function ShopPackageActiveToggle({
  packageId,
  isActive,
}: ShopPackageActiveToggleProps) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const t = useTranslations('Admin.Shop.ShopPackageActiveToggle');
  const tForm = useTranslations('Common.Form');
  const { showToast, showDialog, runWithLoading } = useFeedback();

  async function handleToggle() {
    setLoading(true);

    try {
      await runWithLoading(() =>
        setAdminShopPackageActive(packageId, !isActive),
      );

      showToast({
        type: 'success',
        message: isActive ? t('successDeactivate') : t('successActivate'),
      });

      router.refresh();
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : t('errorUpdate');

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
    <Button
      label={
        loading
          ? tForm('saving')
          : isActive
            ? t('deactivate')
            : t('activate')
      }
      type="button"
      onClick={handleToggle}
      disabled={loading}
    />
  );
}