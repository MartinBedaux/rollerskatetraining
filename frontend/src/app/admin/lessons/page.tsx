import { LessonCard } from '../../../components/admin/lessons/lesson-card';
import { AdminLesson } from '../../../types/admin/admin-lesson';
import { getAdminLessons } from '../../../lib/api/admin/server/lessons';
import { getTranslations } from 'next-intl/server';

export default async function AdminLessonsPage() {
  const lessons = await getAdminLessons();

  const t = await getTranslations('Admin.Lessons.AdminLessonsPage');

  // TODO: Add pagination

  return (
    <>
      <h1>{t('title')}</h1>
        <div className="space-y-4">
          {lessons.map((lesson: AdminLesson) => (
            <LessonCard
              key={lesson.id}
              lesson={lesson}
            />
          ))}
      </div>
    </>
  );
}