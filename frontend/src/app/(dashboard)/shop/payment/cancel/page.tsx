import Link from 'next/link';
import { getTranslations } from 'next-intl/server';

export default async function PaymentCancelPage() {
  const t = await getTranslations('Shop.PaymentCancel');

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">
        {t('title')}
      </h1>

      <p>{t('message')}</p>

      <Link
        href="/shop"
        className="inline-block mt-6 bg-gray-500 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded"
      >
        {t('backToShop')}
      </Link>
    </div>
  );
}