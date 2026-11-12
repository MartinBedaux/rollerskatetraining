import type { ReactNode } from 'react';
import { getTranslations } from 'next-intl/server';

import SecondaryNavigationLayout from '../../../components/navigation/secondary-navigation-layout';

import {
  ShoppingBag,
  Plus,
} from 'lucide-react';

interface AdminShopLayoutProps {
  children: ReactNode;
}

export default async function AdminShopLayout({
  children,
}: AdminShopLayoutProps) {
  const tNav = await getTranslations('Admin.Shop.Navigation');

  const navigationItems = [
    {
      href: '/admin/shop',
      label: tNav('packages'),
      icon: ShoppingBag,
      exact: true,
    },
    {
      href: '/admin/shop/add',
      label: tNav('add'),
      icon: Plus,
    },
  ];

  return (
    <SecondaryNavigationLayout items={navigationItems}>
      {children}
    </SecondaryNavigationLayout>
  );
}