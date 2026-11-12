'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { getPurchaseStatus } from '../../../../../lib/api/client/payments';
import { type PurchaseStatusResponse, CreditPurchaseStatus } from '../../../../../types/payment';


type PaymentReturnStatusProps = {
  purchaseId: number;
};

export default function PaymentReturnStatus({
  purchaseId,
}: PaymentReturnStatusProps) {
  const t = useTranslations('Shop.PaymentReturnStatus');

  const [purchase, setPurchase] = useState<PurchaseStatusResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [timedOut, setTimedOut] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let timeout: ReturnType<typeof setTimeout> | undefined;
    let attempts = 0;

    async function checkStatus() {
      try {
        const result = await getPurchaseStatus(purchaseId);

        if (cancelled) return;

        setPurchase(result);

        if (result.status === CreditPurchaseStatus.PENDING) {
          if (attempts >= 40) {
            setTimedOut(true);
            return;
          }

          attempts++;
          timeout = setTimeout(checkStatus, 3000);
        }
      } catch {
        if (!cancelled) {
          setError(true);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    checkStatus();

    return () => {
      cancelled = true;
      if (timeout) clearTimeout(timeout);
    };
  }, [purchaseId]);

  if (error) {
    return <p role="alert">{t('errorLoadingStatus')}</p>;
  }

  if (loading && !purchase) {
    return <p>{t('checking')}</p>;
  }

  if (!purchase) {
    return null;
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">
        {t('title')}
      </h1>

      {purchase.status === CreditPurchaseStatus.COMPLETED && (
        <div>
          <p>{t('completed', { credits: purchase.credits })}</p>
        </div>
      )}

      {purchase.status === CreditPurchaseStatus.PENDING && (
        <div>
          <p>{t('pending')}</p>
          {timedOut && <p>{t('timedOut')}</p>}
        </div>
      )}

      {purchase.status === CreditPurchaseStatus.FAILED && (
        <p>{t('failed')}</p>
      )}

      {purchase.status === CreditPurchaseStatus.REFUNDED && (
        <p>{t('refunded')}</p>
      )}

      <p className="mt-4 text-sm text-gray-500">
        {t('purchaseNumber', { id: purchase.purchaseId })}
      </p>
    </div>
  );
}