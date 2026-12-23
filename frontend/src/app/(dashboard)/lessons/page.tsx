import { getAuthenticatedUser } from "../../../lib/auth/auth";
import { getLessons } from '../../../lib/api/server/lessons';
import { LessonCard } from '../../../components/lessons/lesson-card';
import { getTranslations } from 'next-intl/server';
import LessonLevelFilter from '../../../components/lessons/lesson-level-filter';

export default async function LessonsPage() {
  const user = await getAuthenticatedUser();
  const lessons = await getLessons();
  
  const t = await getTranslations('LessonsPage');

  return (
    <>
      <h1>{t('title')}</h1>

      <LessonLevelFilter lessons={lessons}>
        <div className="space-y-4">
          {lessons.map((lesson) => (
            <div key={lesson.id} data-level={lesson.level}>
              <LessonCard
                lesson={lesson}
                userId={user?.id ?? null}
              />
            </div>
          ))}
        </div>
      </LessonLevelFilter>
    </>
  );
}