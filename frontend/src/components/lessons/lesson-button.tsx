'use client';
import { useState } from 'react';

import { addToWaitingList, attendLesson, cancelAttendee, cancelWaitingList } from "../../lib/api/client/lesson";
import { AddAttendeeResult } from '../../types/add-attendee-result';
import { CancelAttendeeResult } from '../../types/cancel-attendee.result';
import { AddToWaitingListResult } from '../../types/add-to-wating-list-result';
import { CancelWaitingListResult } from '../../types/cancel-wating-list';
import Button from '../button';
import { useFeedback } from '../feedback/use-feedback';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';

type LessonAction = 'attend' | 'cancel' | 'waiting-list' | 'cancel-waiting-list';

type LessonButtonProps = {
  lessonId: number;
  action: LessonAction;
};

export function LessonButton({
  lessonId,
  action: initialAction,
}: LessonButtonProps) {
  const [action, setAction] = useState<LessonAction>(initialAction);
  const [isLoading, setIsLoading] = useState(false);
  const [disabled, setDisabled] = useState(false);
  const router = useRouter();

  const { showToast, showDialog, runWithLoading } = useFeedback();
  
  const t = useTranslations('LessonButton');

  const attendMessages: Record<AddAttendeeResult, string> = {
    [AddAttendeeResult.ADDED]: t('results.attend.added'),
    [AddAttendeeResult.ALREADY_ATTENDING]: t(
      'results.attend.already_attending',
    ),
    [AddAttendeeResult.LESSON_STARTED]: t(
      'results.attend.lesson_started',
    ),
    [AddAttendeeResult.LESSON_FULL]: t('results.attend.lesson_full'),
    [AddAttendeeResult.INSUFFICIENT_CREDITS]: t(
      'results.attend.insufficient_credits',
    ),
  };

  const cancelMessages: Record<CancelAttendeeResult, string> = {
    [CancelAttendeeResult.CANCELLED]: t('results.cancel.cancelled'),
    [CancelAttendeeResult.CANCELLATION_DEADLINE_PASSED]: t(
      'results.cancel.cancellation_deadline_passed',
    ),
    [CancelAttendeeResult.ATTENDEE_NOT_FOUND]: t(
      'results.cancel.attendee_not_found',
    ),
  };

  const addToWaitingListMessages: Record<AddToWaitingListResult, string> = {
    [AddToWaitingListResult.ADDED]: t('results.waitingList.added'),
    [AddToWaitingListResult.ALREADY_ON_WAITING_LIST]: t(
      'results.waitingList.already_on_waiting_list',
    ),
    [AddToWaitingListResult.LESSON_STARTED]: t(
      'results.waitingList.lesson_started',
    ),
    [AddToWaitingListResult.SPOT_AVAILABLE]: t(
      'results.waitingList.spot_available',
    ),
  };

  const cancelWaitingListMessages: Record<CancelWaitingListResult, string> = {
    [CancelWaitingListResult.CANCELLED]: t(
      'results.cancelWaitingList.cancelled',
    ),
    [CancelWaitingListResult.ALREADY_CANCELLED]: t(
      'results.cancelWaitingList.already_cancelled',
    ),
    [CancelWaitingListResult.NOT_ON_WAITING_LIST]: t(
      'results.cancelWaitingList.not_on_waiting_list',
    ),
    [CancelWaitingListResult.SPOT_AVAILABLE]: t(
      'results.cancelWaitingList.spot_available',
    ),
  };

  const labels: Record<LessonAction, string> = {
    attend: t('actions.attend'),
    cancel: t('actions.cancel'),
    'waiting-list': t('actions.waitingList'),
    'cancel-waiting-list': t('actions.cancelWaitingList'),
  };

  async function handleClick() {
    setIsLoading(true);

    try {
      switch (action) {
        // case in {} to be able to use const result in every case
        case 'attend': {
          const result = await runWithLoading(() => attendLesson(lessonId));

          switch (result) {
            case AddAttendeeResult.ADDED:
            case AddAttendeeResult.ALREADY_ATTENDING:
              setAction('cancel');
              showToast({
                type: result === AddAttendeeResult.ADDED ? 'success' : 'info',
                message: attendMessages[result],
              });
              break;

            case AddAttendeeResult.LESSON_FULL:
              setAction('waiting-list');
              showToast({
                type: 'info',
                message: attendMessages[result],
              })            
              break;

            case AddAttendeeResult.LESSON_STARTED:
              setDisabled(true);
              showToast({
                type: 'error',
                message: attendMessages[result],
              })
              break;

            case AddAttendeeResult.INSUFFICIENT_CREDITS:
              showDialog({
                type: 'warning',
                title: t('dialogs.insufficientCredits.title'),
                message: attendMessages[result],
                actionLabel: t('dialogs.insufficientCredits.actionLabel'),
                onAction: () => {
                  router.push('/shop');
                },
              });
              break;
          }
        }
        break;

        case 'cancel': {
          const result = await runWithLoading(() => cancelAttendee(lessonId));

          switch (result) {
            case CancelAttendeeResult.CANCELLED:
              setAction('attend');
              showToast({
                type: 'success',
                message: cancelMessages[result],
              })
              break;

            case CancelAttendeeResult.CANCELLATION_DEADLINE_PASSED:
              setDisabled(true);
              showToast({
                type: 'warning',
                message: cancelMessages[result],
              })
              break;

            case CancelAttendeeResult.ATTENDEE_NOT_FOUND:
              showToast({
                type: 'info',
                message: cancelMessages[result],
              })
              break;
          }
        }
        break;

        case 'waiting-list': {
          const result = await runWithLoading(() => addToWaitingList(lessonId));
          
          switch (result) {
            case AddToWaitingListResult.ADDED:
              setAction('cancel-waiting-list');
              showToast({
                type: 'success',
                message: addToWaitingListMessages[result],
              })
              break;

            case AddToWaitingListResult.ALREADY_ON_WAITING_LIST:
              setAction('cancel-waiting-list');
              showToast({
                type: 'info',
                message: addToWaitingListMessages[result],
              })
              break;

            case AddToWaitingListResult.LESSON_STARTED:
              setDisabled(true);
              showToast({
                type: 'error',
                message: addToWaitingListMessages[result],
              })
              break;

            case AddToWaitingListResult.SPOT_AVAILABLE:
              setAction('attend');
              showToast({
                type: 'success',
                message: addToWaitingListMessages[result],
              })
              break;
          }
        }
        break;

        case 'cancel-waiting-list': {
          const result = await runWithLoading(() => cancelWaitingList(lessonId));

          switch (result) {
            case CancelWaitingListResult.CANCELLED:
              setAction('waiting-list');
              showToast({
                type: 'success',
                message: cancelWaitingListMessages[result],
              })
              break;

            case CancelWaitingListResult.ALREADY_CANCELLED:
            case CancelWaitingListResult.NOT_ON_WAITING_LIST:
              setAction('waiting-list');
              showToast({
                type: 'info',
                message: cancelWaitingListMessages[result],
              })
              break;

            case CancelWaitingListResult.SPOT_AVAILABLE:
              setAction('attend');
              showToast({
                type: 'success',
                message: cancelWaitingListMessages[result],
              })
              break;
          }
        }
        break;
      }
    } catch {
      showToast({
        type: 'error',
        message: t('requestFailed'),
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Button
      label={labels[action]}
      onClick={handleClick}
      disabled={disabled}
      loading={isLoading}
    /> 
  );
}