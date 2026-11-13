
import type { ReactNode } from 'react';

type DashboardSectionProps = {
  title: string;
  children: ReactNode;
};

export default function DashboardSection({
  title,
  children,
}: DashboardSectionProps) {
  return (
    <section className="border border-gray-300 rounded-lg overflow-hidden">
      <header className="bg-gray-100 px-4 py-3 border-b border-gray-300">
        <h2 className="font-semibold">{title}</h2>
      </header>

      <div className="p-4 space-y-3">
        {children}
      </div>
    </section>
  );
}
