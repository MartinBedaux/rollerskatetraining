'use client';

import { useEffect, useId } from 'react';
import { useFeedback } from './use-feedback';

export function useUnsavedChanges(hasChanges: boolean) {
  const id = useId();
  const { setUnsavedChanges } = useFeedback();

  // internal back button
  useEffect(() => {
    setUnsavedChanges(id, hasChanges);

    return () => {
      setUnsavedChanges(id, false);
    };
  }, [id, hasChanges, setUnsavedChanges]);

  // browser refresh/close, external navigation, and browser back
  // that triggers a full page load
  useEffect(() => {
    if (!hasChanges) return;

    function handleBeforeUnload(event: BeforeUnloadEvent) {
      event.preventDefault();
      // for Chrome and Edge
      event.returnValue = '';
    }

    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [hasChanges]);
}