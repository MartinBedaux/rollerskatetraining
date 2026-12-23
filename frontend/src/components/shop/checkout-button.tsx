'use client';

import Button from '../button';
import { createPayment } from '../../lib/api/client/payments';
import { useTranslations } from 'next-intl';
import { useFeedback } from '../feedback/use-feedback';
import { useState } from 'react';

type CheckoutButtonProps = {
  shopPackageId: number;
};

export default function CheckoutButton({
  shopPackageId,
}: CheckoutButtonProps) {
  const { showDialog, runWithLoading } = useFeedback();
  const [isLoading, setIsLoading] = useState(false);

  const t = useTranslations('Shop.CheckoutButton');

  async function handleCheckout() {
    try {
      setIsLoading(true);
      const result = await runWithLoading(() => createPayment(shopPackageId));

      window.location.href = result.checkoutUrl;
    } catch {
      showDialog({
        type: 'error',
        message: t('errorStartPayment'),
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Button
      label={t('label')}
      onClick={handleCheckout}
      loading={isLoading}
    />
  );
}