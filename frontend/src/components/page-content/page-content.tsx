import type { ReactNode } from 'react';

interface PageContentProps {
  children: ReactNode;
}

export default function PageContent({
  children,
}: PageContentProps) {
  return (
    <main className="flex-1 p-2 overflow-y-auto overscroll-contain">
      {children}
    </main>
  );
}