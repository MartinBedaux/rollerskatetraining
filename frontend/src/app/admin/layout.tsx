import { getAuthenticatedUser } from "../../lib/auth/auth";
import Link from "next/link";
import type { ReactNode } from 'react';
import { Role } from '../../types/user';
import { redirect } from "next/navigation";
import { getTranslations } from 'next-intl/server';
import Header from "../../components/header/header";

interface AdminLayoutProps {
  children: ReactNode;
}

export default async function AdminLayout({
  children,
}: AdminLayoutProps) {
  const user = await getAuthenticatedUser();

  if (!user) {
    redirect('/login?returnUrl=%2Fadmin');
  }

  const tNav = await getTranslations('Admin.Navigation');
  const tApp = await getTranslations('Admin.App');

  if (user.role !== Role.ADMIN) {
    redirect('/');
  }

  return (
    <div>
      <Header title={tApp('title')} />
      <aside>
        <nav className="flex gap-4 bg-gray-100 p-1 flex-wrap underline">
          <Link href="/admin">{tNav('admin')}</Link>
          <Link href="/admin/lessons">{tNav('lessons')}</Link>
          <Link href="/admin/locations">{tNav('locations')}</Link>
          <Link href="/admin/tutorials">{tNav('tutorials')}</Link>
          <Link href="/admin/shop">{tNav('shop')}</Link>
          <Link href="/logout">{tNav('logout')}</Link>
        </nav>
      </aside>
      
      <main className="flex-1 flex flex-col p-2">{children}</main>
    </div>
  );
}