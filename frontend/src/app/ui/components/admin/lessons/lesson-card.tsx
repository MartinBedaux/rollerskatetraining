import { AdminLesson } from '@/types/admin/admin-lesson';
import type { Location } from '@/types/location';
import { User } from '@/types/user';
import { format } from 'date-fns';
import { UserList } from '@/ui/components/admin/user-list';
import Button from '../../button';
import Link from 'next/link';
import { getTranslations } from 'next-intl/server';

type LessonCardProps = {
  lesson: AdminLesson;
  showActions?: boolean;
};

export async function LessonCard({
  lesson,
  showActions = true,
}: LessonCardProps) {
  const location: Location = lesson.location ;

  const capacity = lesson.capacity ?? location.capacity;

  const t = await getTranslations('LessonCard');
  const tAdmin = await getTranslations('Admin.Lessons.LessonCard');
  
  const buttonClassName =
  "inline-flex h-10 items-center justify-center bg-gray-500 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline cursor-pointer";

  return (
    <div className="bg-white shadow-md rounded-md p-4 mb-4 flex flex-col justify-between h-full overflow-hidden hover:shadow-lg transition-shadow duration-200 ease-in-out border-b-gray-700 border-2 *:mb-2">
      <div className="flex *:mr-2">
        <div className="font-semibold">
          {format(new Date(lesson.startDateTime), 'dd-MM-yyyy')}
        </div>

        <div>
          {format(new Date(lesson.startDateTime), 'HH:mm')}
          {' – '}
          {format(new Date(lesson.endDateTime), 'HH:mm')}
        </div>
      </div>

      <div className="flex flex-wrap space-x-2 space-y-2 *:flex-1 [&_h4]:font-bold">
        <div>
          <h4>{t('location')}</h4>
          <p>{location?.name}</p>
        </div>

        <div>
          <h4>{t('level')}</h4>
          <p>{lesson.level}</p>
        </div>

        <div>
          <h4>{t('title')}</h4>
          <p>{lesson.title}</p>
        </div>

        <div className="flex-3!">
          <h4>{t('description')}</h4>
          <p>{lesson.description}</p>
        </div>
      </div>
      
      <div className="mt-2">
        {t('attendees')}: {lesson.attendeeCount} / {capacity}
      </div>

      <div className="flex flex-wrap space-x-2 space-y-2 *:flex-1">
        <UserList title={t('attendeesList')} users={lesson.attendees} />
        <UserList title={t('waitingList')} users={lesson.waitingList} />
      </div>

      {showActions && (
        <div className="flex flex-wrap space-x-2 space-y-2">
          <Link
            href={`/admin/lessons/${lesson.id}/edit`}
            className={buttonClassName}
          >
            {tAdmin('edit')}
          </Link>

          <Button 
            label={tAdmin('delete')}
            className={buttonClassName}
          />
        </div>
      )}

    </div>
  );
}
