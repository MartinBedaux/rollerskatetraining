'use client';

import Button from '@/ui/components/button';
import { createPayment } from '@/lib/api/client/payments';
import { useTranslations } from 'next-intl';
import { useFeedback } from '@/ui/components/feedback/use-feedback';

type CheckoutButtonProps = {
  shopPackageId: number;
};

export default function CheckoutButton({
  shopPackageId,
}: CheckoutButtonProps) {
  const { showDialog, runWithLoading } = useFeedback();

  const t = useTranslations('Shop.CheckoutButton');

  async function handleCheckout() {
    try {
      const result = await runWithLoading(() => createPayment(shopPackageId));

      window.location.href = result.checkoutUrl;
    } catch (err) {
      const errorMessage = err instanceof Error
        ? err.message
        : t('errorStartPayment');
      showDialog({
        type: 'error',
        message: errorMessage,
      });
    }
  }

  return (
    <Button
      label={t('label')}
      onClick={handleCheckout}
    />
  );
}