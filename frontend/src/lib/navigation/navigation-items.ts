
import {
  Home,
  Mail,
  LogIn,
  UserPlus,
  LayoutDashboard,
  BookOpen,
  GraduationCap,
  ShoppingBag,
  User,
} from 'lucide-react';

import type { NavigationItemType } from '../../components/navigation/primary-navigation';
import { getTranslations } from 'next-intl/server';

export async function getPublicNavigationItems(): Promise<NavigationItemType[]> {
  const t = await getTranslations('PublicNavigation');

  return [
    {
      href: '/',
      label: t('home'),
      icon: Home,
    },
    {
      href: '/contact',
      label: t('contact'),
      icon: Mail,
    },
    {
      href: '/login',
      label: t('login'),
      icon: LogIn,
    },
    {
      href: '/register',
      label: t('register'),
      icon: UserPlus,
    },
  ];
}

export async function getDashboardNavigationItems(): Promise<NavigationItemType[]> {
  const t = await getTranslations('Navigation');

  return [
    {
      href: '/dashboard',
      label: t('dashboard'),
      icon: LayoutDashboard,
    },
    {
      href: '/lessons',
      label: t('lessons'),
      icon: BookOpen,
    },
    {
      href: '/tutorials',
      label: t('tutorials'),
      icon: GraduationCap,
    },
    {
      href: '/shop',
      label: t('shop'),
      icon: ShoppingBag,
    },
    {
      href: '/profile',
      label: t('profile'),
      icon: User,
    },
  ];
}
