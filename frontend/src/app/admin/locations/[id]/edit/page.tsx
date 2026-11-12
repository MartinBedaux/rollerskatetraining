import { getLocation } from "../../../../../lib/api/admin/server/locations";
import LocationForm from "../../../../../components/admin/locations/locations-form";

type AdminLocationsEditPageProps = {
  params: Promise<{
    id: string;
  }>;
};


export default async function AdminLocationsEditPage({ params }: AdminLocationsEditPageProps) {
  const { id } = await params;
  const location = await getLocation(id);
  console.log("AdminLocationsEditPage location", location);
  return (
    <>
      <LocationForm mode="edit" location={location} />
    </>
  );
}