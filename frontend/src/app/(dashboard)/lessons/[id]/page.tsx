import Link from "next/link";
import { getAuthenticatedUser } from '../../../../lib/auth/auth';
import { getLesson } from '../../../../lib/api/server/lessons';
import { LessonCard } from '../../../../components/lessons/lesson-card';
import { getTranslations } from 'next-intl/server';

type LessonPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function LessonPage({ params }: LessonPageProps) {
  const { id } = await params;

  const [user, lesson] = await Promise.all([
    getAuthenticatedUser(),
    getLesson(id),
  ]);

  const t = await getTranslations('LessonPage');

  return (
    <>
      <h1>{t('title')}</h1>
      <div className="space-y-4">
        <LessonCard
          lesson={lesson}
          userId={user?.id ?? null}
        />
      </div>

      <Link
        href="/lessons"
        className="mt-6 inline-block"
      >
        ← {t('backToAllLessons')}
      </Link>
    </>
    
  );
}