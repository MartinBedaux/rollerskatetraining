import Link from "next/link";
import { getCurrentUser } from '@/lib/api/server/users';
import { getLesson } from '@/lib/api/server/lessons';
import { LessonCard } from '@/ui/components/lessons/lesson-card';
import { Lesson } from '@/types/lesson';

type LessonPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function LessonPage({ params }: LessonPageProps) {
  const { id } = await params;
  const user = await getCurrentUser();
  const lesson: Lesson = await getLesson(id);

  console.log('lesson', lesson);

  return (
    <>
      <h1>Lesson</h1>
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
        ← Back to all lessons
      </Link>
    </>
    
  );
}