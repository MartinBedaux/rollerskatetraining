import Link from 'next/link';
import type { ReactNode } from 'react';
import { getTranslations } from 'next-intl/server';

interface AdminShopLayoutProps {
  children: ReactNode;
}

export default async function AdminShopLayout({
  children,
}: AdminShopLayoutProps) {
  const tNav = await getTranslations('Admin.Shop.Navigation');

  return (
    <div>
      <aside>
        <nav className="flex gap-4 bg-gray-100 p-1 flex-wrap underline">
          <Link href="/admin/shop">{tNav('packages')}</Link>
          <Link href="/admin/shop/add">{tNav('add')}</Link>
        </nav>
      </aside>

      <main>{children}</main>
    </div>
  );
}