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
import { useTranslations } from 'next-intl';

import { useFeedback } from '../../feedback/use-feedback';
import SortableItem from './sortable-item';

type SortableListProps = {
  ids: number[];
  renderItem: (id: number) => ReactNode;
  onReorder: (ids: number[]) => Promise<void>;
};

export default function SortableList({
  ids,
  renderItem,
  onReorder,
}: SortableListProps) {
  const [items, setItems] = useState(ids);

  const t = useTranslations('Admin.OrderList');
  const { showToast, runWithLoading } = useFeedback();

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  async function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;

    if (!over || active.id === over.id) return;

    const oldIndex = items.indexOf(Number(active.id));
    const newIndex = items.indexOf(Number(over.id));

    if (oldIndex === -1 || newIndex === -1) return;

    const previousItems = items;
    const reorderedItems = arrayMove(items, oldIndex, newIndex);

    setItems(reorderedItems);

    try {
      await runWithLoading(() => onReorder(reorderedItems));
    } catch {
      setItems(previousItems);
      showToast({
        type: 'error',
        message: t('errorSave'),
        autoCloseMs: 0,
      });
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
            <SortableItem
              key={id}
              id={id}
              dragLabel={t('dragLabel')}
            >
              {renderItem(id)}
            </SortableItem>
          ))}
        </SortableContext>
      </DndContext>
    </div>
  );
}