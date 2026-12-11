'use client';

import type { ReactNode } from 'react';

import { reorderAdminShopPackages } from '../../../lib/api/admin/client/shop-packages';
import SortableList from '../sortable/sortable-list';

type ShopPackageListItem = {
  id: number;
  card: ReactNode;
};

type ShopPackageListProps = {
  packages: ShopPackageListItem[];
};

export default function ShopPackageList({ packages }: ShopPackageListProps) {
  const ids = packages.map((shopPackage) => shopPackage.id);

  const cardsById = new Map(
    packages.map((shopPackage) => [shopPackage.id, shopPackage.card]),
  );

  return (
    <SortableList
      ids={ids}
      renderItem={(id) => cardsById.get(id)}
      onReorder={async (ids) => {
        await reorderAdminShopPackages({ ids });
      }}
    />
  );
}