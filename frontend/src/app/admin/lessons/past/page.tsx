import { LessonCard } from '../../../../components/admin/lessons/lesson-card';
import { getAdminPastLessons } from '../../../../lib/api/admin/server/lessons';
import { getTranslations } from 'next-intl/server';

export default async function AdminPastLessonsPage() {
  const lessons = await getAdminPastLessons();

  const t = await getTranslations('Admin.Lessons.AdminPastLessonsPage');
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