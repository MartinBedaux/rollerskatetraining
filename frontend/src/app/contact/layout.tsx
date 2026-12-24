
import { getTranslations } from 'next-intl/server';
import { getAuthenticatedUser } from '../../lib/auth/auth';
import Header from '../../components/header/header';
import PrimaryNavigation from '../../components/navigation/primary-navigation';
import PageContent from '../../components/page-content/page-content';
import {
  getPublicNavigationItems,
  getDashboardNavigationItems,
} from '../../lib/navigation/navigation-items';

export default async function ContactLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getAuthenticatedUser();

  const navigationItems = user
    ? await getDashboardNavigationItems()
    : await getPublicNavigationItems();

  const tApp = await getTranslations('App');

  return (
    <>
      <Header
        title={tApp('title')}
        fallbackHref={user ? '/dashboard' : '/'}
      />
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
