'use client';
import { useState } from 'react';

import { addToWaitingList, attendLesson, cancelAttendee, cancelWaitingList } from "@/lib/api/client/lesson";
import { AddAttendeeResult } from '@/types/add-attendee-result';
import { CancelAttendeeResult } from '@/types/cancel-attendee.result';
import { AddToWaitingListResult } from '@/types/add-to-wating-list-result';
import { CancelWaitingListResult } from '@/types/cancel-wating-list';
import Button from '../button';

type LessonAction = 'attend' | 'cancel' | 'waiting-list' | 'cancel-waiting-list';

// TODO: move to i18n when translations are implemented
const attendMessages: Record<AddAttendeeResult, string> = {
  [AddAttendeeResult.ADDED]:
    'You are now attending this lesson.',

  [AddAttendeeResult.ALREADY_ATTENDING]:
    "You're already attending this lesson.",

  [AddAttendeeResult.LESSON_STARTED]:
    'This lesson has already started.',

  [AddAttendeeResult.LESSON_FULL]:
    'This lesson is full. You can join the waiting list.',

  [AddAttendeeResult.INSUFFICIENT_CREDITS]:
    'You do not have enough credits to attend this lesson.',
};

// TODO: move to i18n when translations are implemented
const cancelMessages: Record<CancelAttendeeResult, string> = {
  [CancelAttendeeResult.CANCELLED]:
    'You have succesfully cancelled your attendance for this lesson.',

  [CancelAttendeeResult.CANCELLATION_DEADLINE_PASSED]:
    'The cancellation deadline has passed.',

  [CancelAttendeeResult.ATTENDEE_NOT_FOUND]:
    'You are not attending this lesson.',
};

// TODO: move to i18n when translations are implemented
const addToWaitingListMessages: Record<AddToWaitingListResult, string> = {
  [AddToWaitingListResult.ADDED]:
    'You have been added to the waiting list.',

  [AddToWaitingListResult.ALREADY_ON_WAITING_LIST]:
    'You are already on the waiting list.',
  
  [AddToWaitingListResult.LESSON_STARTED]:
    'This lesson has already started.',

  [AddToWaitingListResult.SPOT_AVAILABLE]:
    'A spot just came available, click below to join the lesson (be quick, someone else might take the spot).',
};

// TODO: move to i18n when translations are implemented
const cancelWaitingListMessages: Record<CancelWaitingListResult, string> = {
  [CancelWaitingListResult.CANCELLED]:
    'You have been removed from the waiting list.',

  [CancelWaitingListResult.ALREADY_CANCELLED]:
    'You already have been removed from the waiting list.',

  [CancelWaitingListResult.NOT_ON_WAITING_LIST]:
    'You are not on the waiting list.',

  [CancelWaitingListResult.SPOT_AVAILABLE]: 
    '',
};



// TODO: move to i18n when translations are implemented
const labels: Record<LessonAction, string> = {
    'attend': 'Attend lesson',
    'cancel': 'Cancel lesson',
    'waiting-list': 'Add to waiting list',
    'cancel-waiting-list': 'Cancel waiting list',
  };

type LessonButtonProps = {
  lessonId: number;
  action: LessonAction;
};

export function LessonButton({
  lessonId,
  action: initialAction,
}: LessonButtonProps) {
  console.log('LessonButton lessonId', lessonId, 'action', initialAction);

  const [action, setAction] = useState<LessonAction>(initialAction);

  const [disabled, setDisabled] = useState(false);

  const [message, setMessage] = useState<string | null>(null);

  console.log('render', {
  action,
  disabled,
  message,
});


  async function handleClick() {
    console.log('handleClick action', action, 'disabled', disabled);
    setMessage(null);

    switch (action) {
      // case in {} to be able to use const result in every case
      case 'attend': {
        const result = await attendLesson(lessonId);

        console.log('attendLesson result', result);

        switch (result) {
          case AddAttendeeResult.ADDED:
          case AddAttendeeResult.ALREADY_ATTENDING:
            setAction('cancel');
            setMessage(attendMessages[result] ?? null);
            break;

          case AddAttendeeResult.LESSON_FULL:
            setAction('waiting-list');
            setMessage(attendMessages[result] ?? null);
            break;

          case AddAttendeeResult.LESSON_STARTED:
            setDisabled(true);
            setMessage(attendMessages[result] ?? null);
            break;

          case AddAttendeeResult.INSUFFICIENT_CREDITS:
            setMessage(attendMessages[result] ?? null);
            break;
        }
      }
      break;

      case 'cancel': {
        const result = await cancelAttendee(lessonId);

        console.log('cancelAttendee result', result);

        switch (result) {
          case CancelAttendeeResult.CANCELLED:
            setAction('attend');
            setMessage(cancelMessages[result] ?? null);
            break;

          case CancelAttendeeResult.CANCELLATION_DEADLINE_PASSED:
            setDisabled(true);
            setMessage(cancelMessages[result] ?? null);
            break;

          case CancelAttendeeResult.ATTENDEE_NOT_FOUND:
            setMessage(cancelMessages[result] ?? null);
            break;
        }
      }
      break;

      case 'waiting-list': {
        const result = await addToWaitingList(lessonId);

        console.log('addToWaitingList result', result);

        switch (result) {
          case AddToWaitingListResult.ADDED:
          case AddToWaitingListResult.ALREADY_ON_WAITING_LIST:
            setAction('cancel-waiting-list');
            setMessage(addToWaitingListMessages[result] ?? null);
            break;

          case AddToWaitingListResult.LESSON_STARTED:
            setDisabled(true);
            setMessage(addToWaitingListMessages[result] ?? null);
            break;

          case AddToWaitingListResult.SPOT_AVAILABLE:
            setAction('attend');
            setMessage(addToWaitingListMessages[result] ?? null);
            break;
        }
      }
      break;

      case 'cancel-waiting-list': {
        const result = await cancelWaitingList(lessonId);

        console.log('cancelWaitingList result', result);

        switch (result) {
          case CancelWaitingListResult.CANCELLED:
          case CancelWaitingListResult.ALREADY_CANCELLED:
          case CancelWaitingListResult.NOT_ON_WAITING_LIST:
            setAction('waiting-list');
            setMessage(cancelWaitingListMessages[result] ?? null);
            break;

          case CancelWaitingListResult.SPOT_AVAILABLE:
            setAction('attend');
            setMessage(cancelWaitingListMessages[result] ?? null);
            break;
        }
      }
      break;
    }
  }

  return (
    <>
      <Button
        label={labels[action]}
        onClick={handleClick}
        disabled={disabled}
      /> 
      
      {message && <p>{message}</p>}
    </>
  );
}