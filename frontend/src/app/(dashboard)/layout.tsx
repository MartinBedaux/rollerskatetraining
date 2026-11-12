import Link from "next/link";
import { redirect } from "next/navigation";
import { getAuthenticatedUser } from '../../lib/auth/auth';
import type { ReactNode } from 'react';
import { getTranslations } from 'next-intl/server';
import Header from "../../components/header/header";
import PrimaryNavigation from '../../components/navigation/primary-navigation';

import {
  LayoutDashboard,
  BookOpen,
  GraduationCap,
  ShoppingBag,
  User,
  LogOut,
} from 'lucide-react';
import PageContent from "../../components/page-content/page-content";

interface MainDashboardLayoutProps {
  children: ReactNode
}

export default async function MainDashboardLayout({
  children,
}: MainDashboardLayoutProps) {
  const user = await getAuthenticatedUser();
  const t = await getTranslations('Navigation');
  const tApp = await getTranslations('App');

  const navigationItems = [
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
    // {
    //   href: '/logout',
    //   label: t('logout'),
    //   icon: LogOut,
    // },
  ];

  if (!user) {
    redirect('/login');
  }

  return (
    <>
      <Header title={tApp('title')} />
      <PageContent>
        {children}
      </PageContent>
      <PrimaryNavigation items={navigationItems} orientation="horizontal" />
    </>
  );
}