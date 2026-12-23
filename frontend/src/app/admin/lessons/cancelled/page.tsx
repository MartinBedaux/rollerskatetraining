import { LessonCard } from '../../../../components/admin/lessons/lesson-card';
import { getAdminCancelledLessons } from '../../../../lib/api/admin/server/lessons';
import { getTranslations } from 'next-intl/server';

export default async function AdminCancelledLessonsPage() {
  const lessons = await getAdminCancelledLessons();

  const t = await getTranslations('Admin.Lessons.AdminCancelledLessonsPage');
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
            <LessonCard
              key={lesson.id}
              lesson={lesson}
              showActions={false}
            />
          ))}
        </div>
      )}
    </>
  );
}