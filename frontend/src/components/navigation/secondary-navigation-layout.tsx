import type { ReactNode } from 'react';
import PrimaryNavigation, {
  type NavigationItemType,
} from './primary-navigation';
import { getTranslations } from 'next-intl/server';

interface SecondaryNavigationLayoutProps {
  children: ReactNode;
  items: NavigationItemType[];
}

export default async function SecondaryNavigationLayout({
  children,
  items,
}: SecondaryNavigationLayoutProps) {
  const tCommonNav = await getTranslations('Common.Navigation');
  
  return (
    <div className="flex h-full min-h-0 flex-1">

      {/* Secondary navigation */}
      <aside className="h-full w-24 shrink-0 border-r bg-gray-50">
        <PrimaryNavigation
          items={items}
          orientation="vertical"
          label={tCommonNav('secondary')}
        />
      </aside>

      {/* Scrollable content */}
      <main className="min-h-0 min-w-0 flex-1 overflow-y-auto overscroll-contain p-2">
        {children}
      </main>

    </div>
  );
}