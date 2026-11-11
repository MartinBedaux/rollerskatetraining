'use client';

import { useEffect } from 'react';
import { useFeedback } from '@/ui/components/feedback/use-feedback';

export default function NavigationLoading() {
  const { setNavigationLoading } = useFeedback();

  useEffect(() => {
    setNavigationLoading(true);

    return () => {
      setNavigationLoading(false);
    };
  }, [setNavigationLoading]);

  return null;
}