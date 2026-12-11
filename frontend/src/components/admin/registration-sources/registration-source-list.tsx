'use client';

import type { ReactNode } from 'react';

import { reorderAdminRegistrationSources } from '../../../lib/api/admin/client/registration-sources';
import SortableList from '../sortable/sortable-list';

type RegistrationSourceListItem = {
  id: number;
  isOther: boolean;
  card: ReactNode;
};

type RegistrationSourceListProps = {
  registrationSources: RegistrationSourceListItem[];
};

export default function RegistrationSourceList({
  registrationSources,
}: RegistrationSourceListProps) {
  const regularSources = registrationSources.filter(
    (source) => !source.isOther,
  );
  const otherSource = registrationSources.find((source) => source.isOther);

  const cardsById = new Map(
    registrationSources.map((source) => [source.id, source.card]),
  );

  return (
    <div className="space-y-4">
      <SortableList
        ids={regularSources.map((source) => source.id)}
        renderItem={(id) => cardsById.get(id)}
        onReorder={async (ids) => {
          await reorderAdminRegistrationSources({
            ids: otherSource ? [...ids, otherSource.id] : ids,
          });
        }}
      />

      {otherSource && <div>{cardsById.get(otherSource.id)}</div>}
    </div>
  );
}