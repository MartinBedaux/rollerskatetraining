import { getTranslations } from 'next-intl/server';
import Header from "../../components/header/header";
import PrimaryNavigation from '../../components/navigation/primary-navigation';
import PageContent from "../../components/page-content/page-content";
import { getPublicNavigationItems } from '../../lib/navigation/navigation-items';

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const navigationItems = await getPublicNavigationItems();
  const tApp = await getTranslations('App');

  return (
    <>
      <Header title={tApp('title')} fallbackHref="/" />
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