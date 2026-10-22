import Link from "next/link";
import { redirect } from "next/navigation";
import { getAuthenticatedUser } from '@/lib/auth/auth';
import type { ReactNode } from 'react';
import { getTranslations } from 'next-intl/server';

interface MainDashboardLayoutProps {
  children: ReactNode
}

export default async function MainDashboardLayout({
  children,
}: MainDashboardLayoutProps) {
  const user = await getAuthenticatedUser();
  const t = await getTranslations('Navigation');

  if (!user) {
    redirect('/login');
  }

  return (
    <div>
      <aside>
        <nav className="flex gap-4 bg-gray-100 p-1 flex-wrap underline">
          <Link href="/dashboard">{t('dashboard')}</Link>
          <Link href="/lessons">{t('lessons')}</Link>
          <Link href="/tutorials">{t('tutorials')}</Link>
          <Link href="/shop">{t('shop')}</Link>
          <Link href="/profile">{t('profile')}</Link>
          <Link href="/logout">{t('logout')}</Link>
        </nav>
      </aside>

      <main>{children}</main>
    </div>
  );
}