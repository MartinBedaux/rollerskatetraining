import type { Location } from '@/types/location';
import { getTranslations } from 'next-intl/server';
import AdminCard from '@/ui/components/admin/card/admin-card';

type LocationCardProps = {
  location: Location;
  showActions?: boolean;
};

export async function LocationCard({
  location,
  showActions = true,
}: LocationCardProps) {
  // const t = await getTranslations('Admin.Locations.LocationCard');
  const tLocation = await getTranslations('Admin.Locations.Location');

  return (
    <AdminCard
      showActions={showActions}
      editHref={`/admin/locations/${location.id}/edit`}
    >
      <h3 className="font-semibold mb-3">
        {location.name}
      </h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2">

        <dl className="space-y-2">
          {location.street && (
            <div className="grid grid-cols-[100px_1fr] gap-2">
              <dt className="text-sm text-gray-500">
                {tLocation('street')}
              </dt>
              <dd className="text-sm">
                {location.street}
              </dd>
            </div>
          )}

          {location.number && (
            <div className="grid grid-cols-[100px_1fr] gap-2">
              <dt className="text-sm text-gray-500">
                {tLocation('number')}
              </dt>
              <dd className="text-sm">
                {location.number}
              </dd>
            </div>
          )}

          {location.postalCode && (
            <div className="grid grid-cols-[100px_1fr] gap-2">
              <dt className="text-sm text-gray-500">
                {tLocation('postalCode')}
              </dt>
              <dd className="text-sm">
                {location.postalCode}
              </dd>
            </div>
          )}

          {location.city && (
            <div className="grid grid-cols-[100px_1fr] gap-2">
              <dt className="text-sm text-gray-500">
                {tLocation('city')}
              </dt>
              <dd className="text-sm">
                {location.city}
              </dd>
            </div>
          )}
        </dl>

        <dl>
          {location.capacity != null && (
            <div className="grid grid-cols-[100px_1fr] gap-2">
              <dt className="text-sm text-gray-500">
                {tLocation('capacity')}
              </dt>
              <dd className="text-sm">
                {location.capacity}
              </dd>
            </div>
          )}
        </dl>

      </div>
    </AdminCard>
  );
}