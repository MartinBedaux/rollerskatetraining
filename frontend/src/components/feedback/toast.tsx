import type { FeedbackOptions } from "./feedback-context";
import { DEFAULT_TOAST_AUTO_CLOSE_MS } from './feedback-config';
import { useTranslations } from 'next-intl';

interface ToastProps {
  feedback: FeedbackOptions | null;
  onClose: () => void;
}

export default function Toast({ feedback, onClose }: ToastProps) {
  const t = useTranslations('Common.Feedback.Toast');
  
  if (!feedback) {
    return null;
  }

  return (
    <div
      className={`feedback-toast feedback-toast--${feedback.type}`}
      role={feedback.type === 'error' ? 'alert' : 'status'}
      aria-atomic="true"
    >
      <div className="feedback-toast__content">
        {feedback.title && <h4>{feedback.title}</h4>}
        <p>{feedback.message}</p>
      </div>
      <button
        type="button"
        className="feedback-toast__close"
        onClick={onClose}
        aria-label={t('close')}
      >
        ×
      </button>

      {(feedback.autoCloseMs ?? DEFAULT_TOAST_AUTO_CLOSE_MS) > 0 && (
        <div
          className={`feedback-toast__progress feedback-toast__progress--${feedback.type}`}
          style={{
            animationDuration: `${feedback.autoCloseMs ?? DEFAULT_TOAST_AUTO_CLOSE_MS}ms`,
          }}
          aria-hidden="true"
        />
      )}
    </div>
  );
}