import { getTranslations } from 'next-intl/server';
import MockCheckout from './mock-checkout';

type MockPaymentPageProps = {
  searchParams: Promise<{ purchaseId?: string }>;
};

export default async function MockPaymentPage({
  searchParams,
}: MockPaymentPageProps) {
  const { purchaseId } = await searchParams;
  const id = Number(purchaseId);

  const t = await getTranslations('Shop.PaymentReturnPage');

  if (!Number.isSafeInteger(id) || id <= 0) {
    return <p>{t('invalidPurchaseId')}.</p>;
  }

  return <MockCheckout purchaseId={id} />;
}