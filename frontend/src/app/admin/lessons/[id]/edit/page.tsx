import { getLocations } from '../../../../../lib/api/server/locations';
import { getAdminLesson } from '../../../../../lib/api/admin/server/lessons';
import LessonForm from '../../../../../components/admin/lessons/lesson-form';

type AdminLessonsEditPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function AdminLessonsEditPage({ params }: AdminLessonsEditPageProps) {
  const { id } = await params;
  const lesson = await getAdminLesson(id);
  const locations = await getLocations();

  return (
    <>
      <LessonForm locations={locations} mode="edit" lesson={lesson} />
    </>
  );
}