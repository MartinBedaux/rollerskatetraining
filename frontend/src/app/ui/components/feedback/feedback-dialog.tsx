
import type { FeedbackOptions } from './feedback-context';
import { useEffect, useRef } from 'react';

interface FeedbackDialogProps {
  feedback: FeedbackOptions | null;
  onClose: () => void;
}

export default function FeedbackDialog({
  feedback,
  onClose,
}: FeedbackDialogProps) {
  const dialogRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!feedback) {
      return;
    }

    dialogRef.current?.focus();

    
  function handleKeyDown(event: KeyboardEvent) {
    if (event.key === 'Escape') {
      onClose();
      return;
    }

    if (event.key !== 'Tab' || !dialogRef.current) {
      return;
    }

    const focusableElements = dialogRef.current.querySelectorAll<HTMLElement>(
      'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
    );

    if (focusableElements.length === 0) {
      event.preventDefault();
      dialogRef.current.focus();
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

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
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
        aria-labelledby="feedback-modal-title"
        aria-describedby="feedback-modal-message"
      >
        <button
          type="button"
          className="feedback-modal__close"
          onClick={onClose}
          aria-label="Close dialog"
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
