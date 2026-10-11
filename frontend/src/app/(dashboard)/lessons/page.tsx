import { getCurrentUser } from '@/lib/api/server/users';
import { getLessons } from '@/lib/api/server/lessons';
import { LessonCard } from '@/ui/components/lessons/lesson-card';
import { Lesson } from '@/types/lesson';

export default async function LessonsPage() {
  const user = await getCurrentUser();
  const lessons = await getLessons();
  console.log('LessonsPage');

  console.log('user', user);



  return (
    <>
      <h1>Lessons</h1>
        <div className="space-y-4">
        {lessons.map((lesson: Lesson) => (
          <LessonCard
            key={lesson.id}
            lesson={lesson}
            userId={user?.id ?? null}
          />
        ))}
      </div>
    </>
  );
}