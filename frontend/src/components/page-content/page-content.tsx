import type { ReactNode } from 'react';

interface PageContentProps {
  children: ReactNode;
}

export default function PageContent({
  children,
}: PageContentProps) {
  return (
    <main className="min-h-0 min-w-0 flex-1 overflow-y-auto overscroll-contain">
      {children}
    </main>
  );
}