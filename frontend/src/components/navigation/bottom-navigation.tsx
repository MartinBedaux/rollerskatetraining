import type { LucideIcon } from 'lucide-react';
import NavigationItem from './navigation-item';

export interface NavigationItemType {
  href: string;
  label: string;
  icon: LucideIcon;
}

interface BottomNavigationProps {
  items: NavigationItemType[];
}

export default function BottomNavigation({
  items,
}: BottomNavigationProps) {
  return (
    <footer className="border-t  bg-gray-200 shrink-0">
      <nav className="flex justify-around">
        {items.map((item) => {
          const Icon = item.icon;

          return (
            <NavigationItem
              key={item.href}
              href={item.href}
              label={item.label}
            >
              <Icon size={24} />
            </NavigationItem>
          );
        })}
      </nav>
    </footer>
  );
}