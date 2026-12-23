'use client';

import Button from '../../../../../components/button';
import { simulateMockPayment } from '../../../../../lib/api/client/payments';
import { useTranslations } from 'next-intl';
import { useFeedback } from '../../../../../components/feedback/use-feedback';
import { useRouter } from 'next/navigation';

type MockCheckoutProps = {
  purchaseId: number;
};

export default function MockCheckout({
  purchaseId,
}: MockCheckoutProps) {
  const { showDialog, runWithLoading } = useFeedback();
  const t = useTranslations('Shop.MockCheckout');
  const router = useRouter();

  async function handlePayment(result: 'success' | 'fail') {
    try {
      await runWithLoading(() =>
        simulateMockPayment(purchaseId, result),
      );

      router.push(`/shop/payment/return?purchaseId=${purchaseId}`);
    } catch (err) {
      showDialog({
        type: 'error',
        message: err instanceof Error
          ? err.message
          : t('error'),
      });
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
          className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded"
        />

        <Button
          label={t('fail')}
          onClick={() => handlePayment('fail')}
          className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded"
        />
      </div>
    </div>
  );
}