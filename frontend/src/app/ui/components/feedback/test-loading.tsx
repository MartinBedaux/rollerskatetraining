'use client';

import { useFeedback } from
  '@/ui/components/feedback/use-feedback';

export default function TestLoading() {
  const { runWithLoading } = useFeedback();

  async function handleClick() {
    await runWithLoading(
      () =>
        new Promise<void>((resolve) => {
          setTimeout(resolve, 2000);
        }),
    );
  }

  return (
    <button type="button" onClick={handleClick}>
      Test loading overlay
    </button>
  );
}