import { LessonCard } from '../../../components/admin/lessons/lesson-card';
import { getAdminLessons } from '../../../lib/api/admin/server/lessons';
import { getTranslations } from 'next-intl/server';

export default async function AdminLessonsPage() {
  const lessons = await getAdminLessons();

  const t = await getTranslations('Admin.Lessons.AdminLessonsPage');
  const tLessonsPage = await getTranslations('LessonsPage');

  // TODO: Add pagination

  return (
    <>
      <h1>{t('title')}</h1>

      {lessons.length === 0 ? (
        <p>{tLessonsPage('noLessonsAvailable')}</p>
      ) : (
        <div className="space-y-4">
          {lessons.map((lesson) => (
            <LessonCard key={lesson.id} lesson={lesson} />
          ))}
        </div>
      )}
    </>
  );
}