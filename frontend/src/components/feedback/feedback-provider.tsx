'use client'

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { FeedbackContext, type FeedbackContextValue, type FeedbackOptions } from './feedback-context';
import LoadingOverlay from './loading-overlay';
import Toast from './toast';
import FeedbackDialog from './feedback-dialog';
import { DEFAULT_TOAST_AUTO_CLOSE_MS } from './feedback-config';

interface FeedbackProviderProps {
  children: ReactNode;
}

export function FeedbackProvider({ children }: FeedbackProviderProps) {
  const activeRequests = useRef<number>(0);
  const registeredForms = useRef<Set<string>>(new Set());

  const [isLoading, setIsLoading] = useState(false);
  const [toast, setToast] = useState<FeedbackOptions | null>(null);
  const [modal, setModal] = useState<FeedbackOptions | null>(null);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [isNavigationLoading, setIsNavigationLoading] = useState(false);
  
  const previouslyFocusedElement = useRef<HTMLElement | null>(null);
  
  const runWithLoading = useCallback(
    // De komma na T voorkomt dat TSX dit als JSX probeert te interpreteren.
    async <T,>(operation: () => Promise<T>): Promise<T> => {
      activeRequests.current += 1;
      setIsLoading(true);
      try {
        return await operation();
      } finally {
        activeRequests.current -= 1;
        if (activeRequests.current === 0) {
          setIsLoading(false);
        }
      }
    },
    [],
  );

  const setNavigationLoading = useCallback(
    (loading: boolean) => {
      setIsNavigationLoading(loading);
    },
    [],
  );

  useEffect(() => {
    if (!toast) return;

    const autoCloseMs = toast.autoCloseMs ?? DEFAULT_TOAST_AUTO_CLOSE_MS;

    if (autoCloseMs === 0) return;

    const timeoutId = window.setTimeout(() => {
      setToast(null);
    }, autoCloseMs);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [toast]);

  const showToast = useCallback((options: FeedbackOptions) => {
    setToast(options);
  }, []);

  const closeToast = useCallback(() => {
    setToast(null);
  }, []);

  const showDialog = useCallback((options: FeedbackOptions) => {
    if (modal === null) {
      previouslyFocusedElement.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    }
     
    setModal(options);
  }, [modal]);

  const closeFeedback = useCallback(() => {
    setModal(null);
  }, []);

  useEffect(() => {
    if (modal !== null || !previouslyFocusedElement.current) {
      return;
    }

    previouslyFocusedElement.current.focus();
    previouslyFocusedElement.current = null;
  }, [modal]);

  const setUnsavedChanges = useCallback(
    (id: string, hasChanges: boolean) => {
      if (hasChanges) {
        registeredForms.current.add(id);
      } else {
        registeredForms.current.delete(id);
      }

      setHasUnsavedChanges(registeredForms.current.size > 0);
    },
    [],
  );

  const value: FeedbackContextValue = {
    runWithLoading,
    showToast,
    showDialog,
    closeFeedback,
    hasUnsavedChanges,
    setUnsavedChanges,
    setNavigationLoading,
  };

  return (
    <FeedbackContext.Provider value={value}>
      {children}
      <LoadingOverlay visible={isLoading || isNavigationLoading} />
      <Toast feedback={toast} onClose={closeToast} />
      <FeedbackDialog
        feedback={modal}
        onClose={closeFeedback}
      />
    </FeedbackContext.Provider>
  );
}