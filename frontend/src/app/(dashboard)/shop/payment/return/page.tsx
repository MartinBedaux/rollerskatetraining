import { getTranslations } from 'next-intl/server';
import PaymentReturnStatus from './payment-return-status';

type PaymentReturnPageProps = {
  searchParams: Promise<{ purchaseId?: string }>;
};

export default async function PaymentReturnPage({
  searchParams,
}: PaymentReturnPageProps) {
  const { purchaseId } = await searchParams;
  const id = Number(purchaseId);

  const t = await getTranslations('Shop.PaymentReturnPage');

  if (!Number.isSafeInteger(id) || id <= 0) {
    return <p>{t('invalidPurchaseId')}.</p>;
  }

  return <PaymentReturnStatus purchaseId={id} />;
}