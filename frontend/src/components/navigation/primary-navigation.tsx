import type { LucideIcon } from 'lucide-react';
import NavigationItem from './navigation-item';
import { getTranslations } from 'next-intl/server';

export interface NavigationItemType {
  href: string;
  label: string;
  icon: LucideIcon;
  exact?: boolean;
}

interface PrimaryNavigationProps {
  items: NavigationItemType[];
  orientation?: 'horizontal' | 'vertical';
  label?: string;
}

export default async function PrimaryNavigation({
  items,
  orientation = 'horizontal',
  label
}: PrimaryNavigationProps) {
  let ariaLabel = label;

  if (!ariaLabel) {
    const tCommonNav = await getTranslations('Common.Navigation');
    ariaLabel = tCommonNav('primary');
  }
  
  return (
    <nav 
      aria-label={ariaLabel}
      className={
        orientation === 'horizontal'
        ? 'flex flex-row justify-around'
        : 'flex flex-col items-center gap-1'
        }
      >
      {items.map((item) => {
        const Icon = item.icon;

        return (
          <NavigationItem
            key={item.href}
            href={item.href}
            label={item.label}
            exact={item.exact}
          >
            <Icon size={24} />
          </NavigationItem>
        );
      })}
    </nav>
  );
}