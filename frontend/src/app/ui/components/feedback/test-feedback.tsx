'use client';

import { useFeedback } from '@/ui/components/feedback/use-feedback';

export default function TestFeedback() {
  const { showDialog } = useFeedback();

  return (
    <button
      type="button"
      onClick={() =>
        // showModal({
        //   type: 'warning',
        //   title: 'Test modal',
        //   message: 'De modal werkt!',
        // })
        showDialog({
          type: 'warning',
          title: 'Not enough credits',
          message: 'You need more credits to complete this action.',
          actionLabel: 'Buy credits',
          onAction: () => {
            console.log('Navigate to the credits page');
          },
        })
      }
    >
      Toon modal
    </button>
  );
}