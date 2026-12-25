
import Link from 'next/link';
import { getTranslations } from 'next-intl/server';

export default async function NotFoundPage() {
  const t = await getTranslations('NotFoundPage');

  return (
    <main className="flex flex-col items-center justify-center gap-4 p-6 text-center">
      <h1 className="text-2xl font-bold">{t('title')}</h1>

      <p>{t('message')}</p>

      <Link
        href="/"
        className="rounded bg-gray-500 px-4 py-2 font-bold text-white hover:bg-gray-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700"
      >
        {t('home')}
      </Link>
    </main>
  );
}
