import type { ReactNode } from 'react';
import { getTranslations } from 'next-intl/server';

import {
  MapPin,
  Plus,
} from 'lucide-react';
import SecondaryNavigationLayout from '../../../components/navigation/secondary-navigation-layout';

interface AdminLocationsLayoutProps {
  children: ReactNode;
}

export default async function AdminLocationsLayout({
  children,
}: AdminLocationsLayoutProps) {
  const tNav = await getTranslations('Admin.Locations.Navigation');

  const navigationItems = [
    {
      href: '/admin/locations',
      label: tNav('locations'),
      icon: MapPin,
      exact: true,
    },
    {
      href: '/admin/locations/add',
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