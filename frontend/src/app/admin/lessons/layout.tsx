import type { ReactNode } from 'react';
import { getTranslations } from 'next-intl/server';

import SecondaryNavigationLayout from '../../../components/navigation/secondary-navigation-layout';

import {
  BookOpen,
  Plus,
  History,
  Ban,
} from 'lucide-react';

interface AdminLessonsLayoutProps {
  children: ReactNode;
}

export default async function AdminLessonsLayout({
  children,
}: AdminLessonsLayoutProps) {
  const tNav = await getTranslations('Admin.Lessons.Navigation');

  const navigationItems = [
    {
      href: '/admin/lessons',
      label: tNav('lessons'),
      icon: BookOpen,
      exact: true,
    },
    {
      href: '/admin/lessons/add',
      label: tNav('add'),
      icon: Plus,
    },
    {
      href: '/admin/lessons/past',
      label: tNav('past'),
      icon: History,
    },
    {
      href: '/admin/lessons/cancelled',
      label: tNav('cancelled'),
      icon: Ban,
    },
  ];

  return (
    <SecondaryNavigationLayout items={navigationItems}>
      {children}
    </SecondaryNavigationLayout>
  );
}