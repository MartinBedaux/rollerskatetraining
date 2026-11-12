import { createContext } from "react";

export interface FeedbackOptions {
  type: 'success' | 'error' | 'warning' | 'info';
  title?: string;
  message: string;
  autoCloseMs?: number;
  actionLabel?: string;
  onAction?: () => void;
}

export interface FeedbackContextValue {
  runWithLoading: <T>(operation: () => Promise<T>) => Promise<T>;
  showToast: (options: FeedbackOptions) => void;
  showDialog: (options: FeedbackOptions) => void;
  closeFeedback: () => void;
  hasUnsavedChanges: boolean;
  setUnsavedChanges: (id: string, hasChanges: boolean) => void;
  setNavigationLoading: (loading: boolean) => void;
}

export const FeedbackContext = createContext<FeedbackContextValue | null>(null);