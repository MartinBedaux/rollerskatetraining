import { getLocations } from '../../../../lib/api/server/locations';
import LessonForm from '../../../../components/admin/lessons/lesson-form';

export default async function AdminLessonsAddPage() {
  const locations = await getLocations();

  return (
    <>
      <LessonForm locations={locations} mode="create" />
    </>
  );
}