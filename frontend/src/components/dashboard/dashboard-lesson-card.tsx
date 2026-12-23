import type { Lesson } from '../../types/lesson';
import { formatInTimeZone } from 'date-fns-tz';
import Card from '../card/card';
import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import { LESSON_TIMEZONE } from '../../lib/config';

type DashboardLessonCardProps = {
  lesson: Lesson;
};

export default async function DashboardLessonCard({
  lesson,
}: DashboardLessonCardProps) {
  const t = await getTranslations('DashboardPage.DashboardLessonCard');
  
  return (
    <Card className="p-3">
      <div>
        {lesson.title && (
          <h3 className="font-semibold mb-1">
            {lesson.title}
          </h3>
        )}

        <p className="text-sm">
          {formatInTimeZone(new Date(lesson.startDateTime), LESSON_TIMEZONE, 'dd-MM-yyyy')}
          {' · '}
          {formatInTimeZone(new Date(lesson.startDateTime), LESSON_TIMEZONE, 'HH:mm')}
          {' – '}
          {formatInTimeZone(new Date(lesson.endDateTime), LESSON_TIMEZONE, 'HH:mm')}
        </p>

        {lesson.location?.name && (
          <p className="text-sm text-gray-600 mt-1">
            {lesson.location.name}
          </p>
        )}
      </div>

      <Link
        href={`/lessons/${lesson.id}`}
        className="text-blue-600 hover:underline text-sm font-semibold mt-3"
      >
        {t('viewLesson')}
      </Link>
    </Card>
  );
}
