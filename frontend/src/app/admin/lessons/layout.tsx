import { getAuthenticatedUser } from "@/lib/auth/auth";
import Link from "next/link";
import type { ReactNode } from 'react';
import { Role } from '@/types/user';
import { redirect } from "next/navigation";
import { getTranslations } from 'next-intl/server';


interface AdminLessonsLayoutProps {
  children: ReactNode;
}

export default async function AdminLessonsLayout({
  children,
}: AdminLessonsLayoutProps) {
  const tNav = await getTranslations('Admin.Lessons.Navigation');

  return (
    <div>
      <aside>
        <nav className="flex gap-4 bg-gray-100 p-1 flex-wrap underline">
          <Link href="/admin/lessons">{tNav('lessons')}</Link>
          <Link href="/admin/lessons/add">{tNav('add')}</Link>
          <Link href="/admin/lessons/past">{tNav('past')}</Link>
        </nav>
      </aside>

      <main>{children}</main>
    </div>
  );
}