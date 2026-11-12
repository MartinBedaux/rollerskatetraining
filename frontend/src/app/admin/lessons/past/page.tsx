import { LessonCard } from '../../../../components/admin/lessons/lesson-card';
import { AdminLesson } from '../../../../types/admin/admin-lesson';
import { getAdminPastLessons } from '../../../../lib/api/admin/server/lessons';
import { getTranslations } from 'next-intl/server';

export default async function AdminPastLessonsPage() {
  const lessons = await getAdminPastLessons();

  const t = await getTranslations('Admin.Lessons.AdminPastLessonsPage');

  // TODO: Add pagination

  return (
    <>
      <h1>{t('title')}</h1>
        <div className="space-y-4">
        {lessons.map((lesson: AdminLesson) => (
          <LessonCard
            key={lesson.id}
            lesson={lesson}
            showActions={false}
          />
        ))}
      </div>
    </>
  );
}