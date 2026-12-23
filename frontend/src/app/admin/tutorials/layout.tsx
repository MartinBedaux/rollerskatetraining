import type { ReactNode } from 'react';
// import { getTranslations } from 'next-intl/server';

interface AdminTutorialsLayoutProps {
  children: ReactNode;
}

export default async function AdminTutorialsLayout({
  children,
}: AdminTutorialsLayoutProps) {
  // const tNav = await getTranslations('Admin.Tutorials.Navigation');

  // const navigationItems = [];

  return (
    <>
      {children}
    </>
  );
}