'use client';

import { useFeedback } from
  '@/ui/components/feedback/use-feedback';

export default function TestToast() {
  const { showToast } = useFeedback();

  return (
    <button
      type="button"
      onClick={() => {
        showToast({
          type: 'success',
          title: 'Successfully saved',
          message: 'Your changes have been saved.',
          autoCloseMs: 3000,
        });
      }}
    >
      Test success toast
    </button>
  );
}
