import { getAuthenticatedUser } from "@/lib/auth/auth";
import Link from "next/link";
import type { ReactNode } from 'react';
import { Role } from '@/types/user';
import { redirect } from "next/navigation";
import { getTranslations } from 'next-intl/server';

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

  if (user.role !== Role.ADMIN) {
    redirect('/');
  }

  return (
    <div>
      <aside>
        <nav className="flex gap-4 bg-gray-100 p-1 flex-wrap underline">
          <Link href="/admin">{tNav('admin')}</Link>
          <Link href="/admin/lessons">{tNav('lessons')}</Link>
          <Link href="/admin/tutorials">{tNav('tutorials')}</Link>
          <Link href="/admin/shop">{tNav('shop')}</Link>
          <Link href="/logout">{tNav('logout')}</Link>
        </nav>
      </aside>

      <main>{children}</main>
    </div>
  );
}