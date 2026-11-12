import type { LucideIcon } from 'lucide-react';
import NavigationItem from './navigation-item';

export interface NavigationItemType {
  href: string;
  label: string;
  icon: LucideIcon;
  exact?: boolean;
}

interface PrimaryNavigationProps {
  items: NavigationItemType[];
  orientation?: 'horizontal' | 'vertical';
}

export default function PrimaryNavigation({
  items,
  orientation = 'horizontal',
}: PrimaryNavigationProps) {
  return (
    <nav 
      aria-label="Primary navigation"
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