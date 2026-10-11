import type { Lesson } from '@/types/lesson';
import type { Location } from '@/types/location';
import { format } from 'date-fns';
import { LessonButton } from './lesson-button';

type LessonCardProps = {
  lesson: Lesson;
  userId: number;
};

export function LessonCard({
  lesson,
  userId,
}: LessonCardProps) {
  console.log('lesson', lesson);
  console.log('lesson.attendeeIds', lesson.attendeeIds);
  
  const userIsAttendee = userId !== null && lesson.attendeeIds && lesson.attendeeIds.includes(userId);
  const location: Location = lesson.location ;
  const lessonIsFull = location !== null && location.capacity !== null && lesson.attendeeCount >= location.capacity;
  const userIsOnWaitingList = userId !== null && lessonIsFull && lesson.waitingListIds.includes(userId);
  const action = userIsAttendee ? 'cancel' : userIsOnWaitingList ? 'cancel-waiting-list' : lessonIsFull ? 'waiting-list' : 'attend';

  console.log('lesson', lesson, 'userId', userId, 'userIsAttendee', userIsAttendee, 'action', action, 'lessonIsFull', lessonIsFull, 'userIsOnWaitingList', userIsOnWaitingList);

  return (
    <div className="bg-white shadow-md rounded-md p-4 mb-4 flex flex-col justify-between h-full overflow-hidden hover:shadow-lg transition-shadow duration-200 ease-in-out border-b-gray-700 border-2">
      <div className="font-semibold">
            {format(new Date(lesson.startDateTime), 'dd-MM-yyyy')}
          </div>

          <div>
            {format(new Date(lesson.startDateTime), 'HH:mm')}
            {' – '}
            {format(new Date(lesson.endDateTime), 'HH:mm')}
          </div>

          <div className="mt-2">
            {lesson.level}
          </div>

          <div className="mt-2">
            {location?.name}
          </div>

          <div className="mt-2">
            attendees: {lesson.attendeeCount} / {location?.capacity}
            <br />
            (this can be deleted if wanted, now added for testing purposes)
          </div>

          <LessonButton
            lessonId={lesson.id}
            action={action}
          />
    </div>
  );
}
