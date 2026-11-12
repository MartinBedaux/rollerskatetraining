import Link from "next/link";
import { getTranslations } from 'next-intl/server';
import Header from "../../components/header/header";
import PrimaryNavigation from '../../components/navigation/primary-navigation';

import {
  Home,
  Mail,
  LogIn,
  UserPlus,
} from 'lucide-react';
import PageContent from "../../components/page-content/page-content";

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const t = await getTranslations('PublicNavigation');
  const tApp = await getTranslations('App');

  const navigationItems = [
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