'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';

interface NavigationItemProps {
  href: string;
  label: string;
  children: ReactNode;
}

export default function NavigationItem({
  href,
  label,
  children,
}: NavigationItemProps) {
  const pathname = usePathname();

  const isActive =
    href === '/'
      ? pathname === '/'
      : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <Link
      href={href}
      aria-current={isActive ? 'page' : undefined}
      className={`
        flex flex-col items-center justify-center gap-1 p-2
        hover:bg-gray-100
        ${
          isActive
            ? 'text-sky-600 font-semibold'
            : 'text-gray-600'
        }
      `}
    >
      {children}
      <span className="text-xs truncate">{label}</span>
    </Link>
  );
}