import { redirect } from "next/navigation";
import { getAuthenticatedUser } from '../../lib/auth/auth';
import type { ReactNode } from 'react';
import { getTranslations } from 'next-intl/server';
import Header from "../../components/header/header";
import PrimaryNavigation from '../../components/navigation/primary-navigation';
import PageContent from "../../components/page-content/page-content";
import { getDashboardNavigationItems } from '../../lib/navigation/navigation-items';

interface MainDashboardLayoutProps {
  children: ReactNode
}

export default async function MainDashboardLayout({
  children,
}: MainDashboardLayoutProps) {
  const user = await getAuthenticatedUser();
  
  if (!user) {
    redirect('/login');
  }

  const navigationItems = await getDashboardNavigationItems();
  const tApp = await getTranslations('App');

  return (
    <>
      <Header title={tApp('title')} fallbackHref="/dashboard" />
      <PageContent>
        {children}
      </PageContent>
      <PrimaryNavigation
        items={navigationItems}
        orientation="horizontal"
      />
    </>
  );
}