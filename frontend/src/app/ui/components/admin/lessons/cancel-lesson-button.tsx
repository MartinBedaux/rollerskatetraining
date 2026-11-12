
'use client';

import { useContext, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import Button from '@/ui/components/button';
import { FeedbackContext } from '@/ui/components/feedback/feedback-context';
import { cancelAdminLesson } from '@/lib/api/admin/client/lessons';

type CancelLessonButtonProps = {
  lessonId: number;
};

export default function CancelLessonButton({
  lessonId,
}: CancelLessonButtonProps) {
  const router = useRouter();
  const t = useTranslations('Admin.Lessons.CancelLessonButton');

  const [isPending, setIsPending] = useState(false);
    
  const feedbackContext = useContext(FeedbackContext);
  if (!feedbackContext) {
    throw new Error('CancelLessonButton must be used within FeedbackProvider');
  }

  const feedback = feedbackContext;

  async function handleCancel() {
    setIsPending(true);

    try {
      const result = await feedback.runWithLoading(() =>
        cancelAdminLesson(lessonId),
      );

      if (!result.success) {
        throw new Error(result.message || t('error'));
      }

      feedback.showToast({
        type: 'success',
        title: t('successTitle'),
        message: t('success'),
      });

      router.refresh();
    } catch (error) {
      feedback.showToast({
        type: 'error',
        title: t('errorTitle'),
        message:
          error instanceof Error ? error.message : t('error'),
      });
    } finally {
      setIsPending(false);
    }
  }

  function confirmCancellation() {
    feedback.showDialog({
      type: 'warning',
      title: t('confirmTitle'),
      message: t('confirmMessage'),
      actionLabel: t('confirmAction'),
      onAction: () => {
        void handleCancel();
      },
    });
  }

  return (
    <Button
      label={t('button')}
      onClick={confirmCancellation}
      disabled={isPending}
      className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
    />
  );
}
