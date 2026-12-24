'use client';

import { useEffect, useRef } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useFeedback } from '../feedback/use-feedback';
import { useTranslations } from 'next-intl';

const HIDDEN_PATHS = ['/', '/dashboard', '/admin'];

interface BackButtonProps {
  fallbackHref: string;
}

export default function BackButton({ fallbackHref }: BackButtonProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { hasUnsavedChanges, showDialog } = useFeedback();
  const t = useTranslations('BackButton');

  const currentPathRef = useRef<string | null>(null);
  const previousPathRef = useRef<string | null>(null);

  useEffect(() => {
    if (currentPathRef.current !== null && currentPathRef.current !== pathname) {
      previousPathRef.current = currentPathRef.current;
    }

    currentPathRef.current = pathname;
  }, [pathname]);

  if (HIDDEN_PATHS.includes(pathname)) {
    return null;
  }

  function navigateBack() {
    if (previousPathRef.current) {
      router.back();
    } else {
      router.push(fallbackHref);
    }
  }

  function handleBack() {
    if (hasUnsavedChanges) {
      showDialog({
        type: 'warning',
        title: t('unsavedChangesTitle'),
        message: t('unsavedChangesMessage'),
        actionLabel: t('actionLabel'),
        onAction: navigateBack,
      });
      return;
    }

    navigateBack();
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