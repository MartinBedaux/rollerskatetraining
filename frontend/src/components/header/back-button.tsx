'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useFeedback } from '../feedback/use-feedback';
import { useTranslations } from 'next-intl';

const HIDDEN_PATHS = ['/', '/dashboard', '/admin'];

export default function BackButton() {
  const pathname = usePathname();
  const router = useRouter();
  const { hasUnsavedChanges, showDialog } = useFeedback();
  const t = useTranslations('BackButton');

  if (HIDDEN_PATHS.includes(pathname)) {
    return null;
  }

  function handleBack() {
    if (hasUnsavedChanges) {
      showDialog({
        type: 'warning',
        title: t('unsavedChangesTitle'),
        message: t('unsavedChangesMessage'),
        actionLabel: t('actionLabel'),
        onAction: () => router.back(),
      });
      return;
    }

    router.back();
  }

  return (
    <button
      type="button"
      onClick={handleBack}
      aria-label={t('label')}
      className={`flex items-center justify-center cursor-pointer hover:bg-gray-100 p-2 rounded-full`}  
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="m15 18-6-6 6-6" />
      </svg>
    </button>
  );
}