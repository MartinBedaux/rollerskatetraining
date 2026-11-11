import Link from "next/link";
import type { ReactNode } from 'react';
import { getTranslations } from 'next-intl/server';

interface AdminLocationsLayoutProps {
  children: ReactNode;
}

export default async function AdminLoactionsLayout({
  children,
}: AdminLocationsLayoutProps) {
  const tNav = await getTranslations('Admin.Locations.Navigation');

  return (
    <div>
      <aside>
        <nav className="flex gap-4 bg-gray-100 p-1 flex-wrap underline">
          <Link href="/admin/locations">{tNav('locations')}</Link>
          <Link href="/admin/locations/add">{tNav('add')}</Link>
        </nav>
      </aside>

      <main>{children}</main>
    </div>
  );
}