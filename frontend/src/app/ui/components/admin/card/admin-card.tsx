import type { ReactNode } from 'react';
import Card from '../../card/card';
import Link from 'next/link';
import Button from '../../button';
import { getTranslations } from 'next-intl/server';

type CardProps = {
  children: ReactNode;
  showActions?: boolean;
  editHref?: string;
  cancelHref?: string;
  activateHref?: string;
  isActive?: boolean;
  deleteHref?: string;
};

export default async function AdminCard({
  children,
  showActions = false,
  editHref,
  cancelHref,
  activateHref,
  isActive,
  deleteHref,
}: CardProps) {
  const t = await getTranslations('Admin.Card');

  const buttonClassName =
    'inline-flex h-10 items-center justify-center bg-gray-500 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline cursor-pointer';

  return (
    <Card>
      {children}

      {showActions && (
        <div className="flex flex-wrap space-x-2 space-y-2">
          {editHref && (
            <Link
              href={editHref}
              className={buttonClassName}
            >
              {t('edit')}
            </Link>
          )}

          {cancelHref && (
            <Link
              href={cancelHref}
              className={buttonClassName}
            >
              {t('cancel')}
            </Link>
          )}

          {activateHref && (
            <Link
              href={activateHref}
              className={buttonClassName}
            >
              {isActive ? t('deactivate') : t('activate')}
            </Link>
          )}

          {deleteHref && (
            <Button
              label={t('delete')}
              className={buttonClassName}
            />
          )}
        </div>
      )}
    </Card>
  );
}
