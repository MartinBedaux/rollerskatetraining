
import type { ReactNode } from 'react';
import { getTranslations } from 'next-intl/server';

import SecondaryNavigationLayout from '../../../components/navigation/secondary-navigation-layout';

import {
  Settings,
} from 'lucide-react';

interface AdminSettingsLayoutProps {
  children: ReactNode;
}

export default async function AdminSettingsLayout({
  children,
}: AdminSettingsLayoutProps) {
  const tNav = await getTranslations('Admin.Settings.Navigation');

  const navigationItems = [
    {
      href: '/admin/settings/registration-sources',
      label: tNav('registrationSources'),
      icon: Settings,
      exact: true,
    },
  ];

  return (
    <SecondaryNavigationLayout items={navigationItems}>
      {children}
    </SecondaryNavigationLayout>
  );
}
