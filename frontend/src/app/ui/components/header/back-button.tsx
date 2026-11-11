'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useFeedback } from '@/ui/components/feedback/use-feedback';
import { useTranslations } from 'next-intl';

export default function BackButton() {
  const pathname = usePathname();
  const router = useRouter();
  const { hasUnsavedChanges, showDialog } = useFeedback();
  const t = useTranslations('BackButton');

  const hiddenPaths = ['/', '/dashboard', '/admin'];

  if (hiddenPaths.includes(pathname)) {
    return null;
  }

  

  function handleBack() {
    if (hasUnsavedChanges) {
      showDialog({
        type: 'warning',
        title: 'Niet-opgeslagen wijzigingen',
        message: 'Je hebt wijzigingen aangebracht die nog niet zijn opgeslagen. Weet je zeker dat je deze pagina wilt verlaten?',
        actionLabel: 'Pagina verlaten',
        onAction: () => router.back(),
      });
      return;
    }

    router.back();
  }

  const isHidden = hiddenPaths.includes(pathname);

  return (
    <button
      type="button"
      onClick={handleBack}
      aria-label={t('label')}
      disabled={isHidden}
      tabIndex={isHidden ? -1 : 0}
      className={`flex items-center justify-center cursor-pointer hover:bg-gray-100 p-2 rounded-full ${
        isHidden ? 'invisible' : ''
      }`}  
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