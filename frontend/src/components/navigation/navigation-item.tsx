'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';

interface NavigationItemProps {
  href: string;
  label: string;
  children: ReactNode;
  exact?: boolean;
}

export default function NavigationItem({
  href,
  label,
  children,
  exact = false,
}: NavigationItemProps) {
  const pathname = usePathname();

  const isActive = exact
    ? pathname === href
    : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <Link
      href={href}
      aria-current={isActive ? 'page' : undefined}
      className={`
        flex flex-col items-center justify-center gap-1 p-2
        hover:bg-gray-100
        focus-visible:outline-2
        focus-visible:outline-offset-2
        focus-visible:outline-sky-700
        ${
          isActive
            ? 'text-sky-600 font-semibold'
            : 'text-gray-600'
        }
      `}
    >
      {children}
      <span className="w-full text-center text-xs whitespace-normal wrap-break-word line-clamp-2">{label}</span>
    </Link>
  );
}