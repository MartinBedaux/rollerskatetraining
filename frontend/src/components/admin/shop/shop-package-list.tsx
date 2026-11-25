'use client';

import { useState } from 'react';
import type { ReactNode } from 'react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import type { DragEndEvent } from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  arrayMove,
} from '@dnd-kit/sortable';
import { reorderAdminShopPackages } from '../../../lib/api/admin/client/shop-packages';
import SortableShopPackage from './sortable-shop-package';

type ShopPackageListItem = {
  id: number;
  card: ReactNode;
};

type ShopPackageListProps = {
  packages: ShopPackageListItem[];
};

export default function ShopPackageList({
  packages,
}: ShopPackageListProps) {
  const [items, setItems] = useState(
    packages.map((shopPackage) => shopPackage.id),
  );
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const cardsById = new Map(
    packages.map((shopPackage) => [
      shopPackage.id,
      shopPackage.card,
    ]),
  );

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  async function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;

    if (!over || active.id === over.id) {
      return;
    }

    const oldIndex = items.indexOf(Number(active.id));
    const newIndex = items.indexOf(Number(over.id));

    if (oldIndex === -1 || newIndex === -1) {
      return;
    }

    const previousItems = items;
    const reorderedItems = arrayMove(items, oldIndex, newIndex);

    setItems(reorderedItems);
    setError(null);
    setIsSaving(true);

    try {
      await reorderAdminShopPackages({
        ids: reorderedItems,
      });
    } catch {
      setItems(previousItems);
      setError('The package order could not be saved.');
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext
          items={items}
          strategy={verticalListSortingStrategy}
        >
          {items.map((id) => (
            <SortableShopPackage key={id} id={id}>
              {cardsById.get(id)}
            </SortableShopPackage>
          ))}
        </SortableContext>
      </DndContext>

      {isSaving && (
        <p className="text-sm text-gray-500">
          Saving order...
        </p>
      )}

      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
