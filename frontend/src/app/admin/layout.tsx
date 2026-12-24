import { getAuthenticatedUser } from "../../lib/auth/auth";
import type { ReactNode } from 'react';
import { Role } from '../../types/user';
import { redirect } from "next/navigation";
import { getTranslations } from 'next-intl/server';
import Header from "../../components/header/header";
import PrimaryNavigation from '../../components/navigation/primary-navigation';

import {
  LayoutDashboard,
  BookOpen,
  MapPin,
  GraduationCap,
  ShoppingBag,
  Settings,
  LogOut,
} from 'lucide-react';
import PageContent from "../../components/page-content/page-content";

interface AdminLayoutProps {
  children: ReactNode;
}

export default async function AdminLayout({
  children,
}: AdminLayoutProps) {
  const user = await getAuthenticatedUser();

  if (!user) {
    redirect('/login?returnUrl=%2Fadmin');
  }

  const tNav = await getTranslations('Admin.Navigation');
  const tApp = await getTranslations('Admin.App');

  if (user.role !== Role.ADMIN) {
    redirect('/');
  }

  const navigationItems = [
    {
      href: '/admin',
      label: tNav('admin'),
      icon: LayoutDashboard,
      exact: true,
    },
    {
      href: '/admin/lessons',
      label: tNav('lessons'),
      icon: BookOpen,
    },
    {
      href: '/admin/locations',
      label: tNav('locations'),
      icon: MapPin,
    },
    {
      href: '/admin/tutorials',
      label: tNav('tutorials'),
      icon: GraduationCap,
    },
    {
      href: '/admin/shop',
      label: tNav('shop'),
      icon: ShoppingBag,
    },
    {
      href: '/admin/settings',
      label: tNav('settings'),
      icon: Settings,
    },
    {
      href: '/logout',
      label: tNav('logout'),
      icon: LogOut,
    },
  ];

  return (
    <div className="flex h-dvh flex-col overflow-hidden">
      <Header title={tApp('title')} fallbackHref="/admin" />
      
      {/* Content + desktop navigatie */}
      <div className="flex min-h-0 flex-1">

        {/* Desktop sidebar */}
        <aside className="hidden shrink-0 border-r bg-gray-100 md:flex md:w-24 md:flex-col">
          <PrimaryNavigation
            items={navigationItems}
            orientation="vertical"
          />
        </aside>

        <PageContent>
          {children}
        </PageContent>

      </div>

      {/* Mobile bottom navigation */}
      <footer className="shrink-0 border-t bg-gray-200 pb-[env(safe-area-inset-bottom)] md:hidden">
        <PrimaryNavigation 
          items={navigationItems}
          orientation="horizontal"
        />
      </footer>
    </div>
  );
}