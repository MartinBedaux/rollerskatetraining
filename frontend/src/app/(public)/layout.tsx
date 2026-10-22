import Link from "next/link";
import { getTranslations } from 'next-intl/server';

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const t = await getTranslations('PublicNavigation');
  return (
    <>
      <header>
        <nav className="flex gap-4">
          <Link href="/">{t('home')}</Link>
          <Link href="/contact">{t('contact')}</Link>
          <Link href="/login">{t('login')}</Link>
          <Link href="/register">{t('register')}</Link>
        </nav>
      </header>

      {children}

      <footer>
        
      </footer>
    </>
  );
}