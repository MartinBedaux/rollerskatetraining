import { getLocations } from "../../../lib/api/server/locations";
import { LocationCard } from "../../../components/admin/locations/location-card";
import { getTranslations } from "next-intl/server";


export default async function AdminLocationsPage() {
  const locations = await getLocations();

  const t = await getTranslations('Admin.Locations.AdminLocationsPage')

  return (
    <>
      <h1>{t('title')}</h1>

      {locations.length === 0 ? (
        <p>{t('noLocationsAvailable')}</p>
      ) : (
        <div className="space-y-4">
          {locations.map((location) => (
            <LocationCard
              key={location.id}
              location={location}
            />
          ))}
        </div>
      )}
    </>
  );
}