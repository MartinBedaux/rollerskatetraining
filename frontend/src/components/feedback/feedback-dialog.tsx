import type { FeedbackOptions } from './feedback-context';
import { useEffect, useRef } from 'react';
import { useTranslations } from 'next-intl';

interface FeedbackDialogProps {
  feedback: FeedbackOptions | null;
  onClose: () => void;
}

export default function FeedbackDialog({
  feedback,
  onClose,
}: FeedbackDialogProps) {
  const dialogRef = useRef<HTMLElement>(null);

  const t = useTranslations('Common.Feedback.FeedbackDialog');


  useEffect(() => {
    if (!feedback || !dialogRef.current) {
      return;
    }

    const dialog = dialogRef.current

    const getFocusableElements = () =>
      Array.from(
        dialog.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((element) => element.offsetParent !== null);

    dialog.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onClose();
        return;
      }

      if (event.key !== 'Tab') {
        return;
      }

      const focusableElements = getFocusableElements();

      if (focusableElements.length === 0) {
        event.preventDefault();
        dialog.focus();
        return;
      }

      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];

      if (event.shiftKey && document.activeElement === firstElement) {
        event.preventDefault();
        lastElement.focus();
      } else if (
        !event.shiftKey &&
        document.activeElement === lastElement
      ) {
        event.preventDefault();
        firstElement.focus();
      }
    }

    function handleFocusIn(event: FocusEvent) {
      if (event.target instanceof Node && !dialog.contains(event.target)) {
        const focusableElements = getFocusableElements();
        (focusableElements[0] ?? dialog).focus();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('focusin', handleFocusIn);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('focusin', handleFocusIn);
    };
  }, [feedback, onClose]);

  if (!feedback) {
    return null;
  }

  return (
    <div 
      className="feedback-modal-overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <section
        ref={dialogRef}
        tabIndex={-1}
        className={`feedback-modal feedback-modal--${feedback.type}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={feedback.title ? 'feedback-modal-title' : undefined}
        aria-label={feedback.title ? undefined : feedback.message}
        aria-describedby="feedback-modal-message"
      >
        <button
          type="button"
          className="feedback-modal__close"
          onClick={onClose}
          aria-label={t('close')}
        >
          ×
        </button>

        <div className="feedback-modal__content">
          {feedback.title && 
            <h2 id="feedback-modal-title">
              {feedback.title}
            </h2>
          }

          <p id="feedback-modal-message">
            {feedback.message}
          </p>
        </div>

        {feedback.actionLabel && feedback.onAction && (
          <button
            type="button"
            className="feedback-modal__button"
            onClick={() => {
              feedback.onAction?.();
              onClose();
            }}
          >
            {feedback.actionLabel}
          </button>
        )}
      </section>
    </div>
  );
}
