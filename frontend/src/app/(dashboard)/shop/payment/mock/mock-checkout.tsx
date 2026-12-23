'use client';

import Button from '../../../../../components/button';
import { simulateMockPayment } from '../../../../../lib/api/client/payments';
import { useTranslations } from 'next-intl';
import { useFeedback } from '../../../../../components/feedback/use-feedback';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

type MockCheckoutProps = {
  purchaseId: number;
};

export default function MockCheckout({
  purchaseId,
}: MockCheckoutProps) {
  const { showDialog, runWithLoading } = useFeedback();
  const [isLoading, setIsLoading] = useState(false);
  const t = useTranslations('Shop.MockCheckout');
  const router = useRouter();

  async function handlePayment(result: 'success' | 'fail') {
    try {
      setIsLoading(true);
      await runWithLoading(() =>
        simulateMockPayment(purchaseId, result),
      );

      router.push(`/shop/payment/return?purchaseId=${purchaseId}`);
    } catch {
      showDialog({
        type: 'error',
        message: t('error'),
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">
        {t('title')}
      </h1>

      <p className="mb-6">{t('description')}</p>

      <div className="flex flex-col sm:flex-row gap-3">
        <Button
          label={t('success')}
          onClick={() => handlePayment('success')}
          loading={isLoading}
          className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded"
        />

        <Button
          label={t('fail')}
          onClick={() => handlePayment('fail')}
          loading={isLoading}
          className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded"
        />
      </div>
    </div>
  );
}