import type { ReactNode } from 'react';

type AdminCardActionsProps = {
  children: ReactNode;
};

export default function AdminCardActions({
  children,
}: AdminCardActionsProps) {
  return (
      {children}
  );
}