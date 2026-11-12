'use client';

import "../../styles/feedback.css";
import { useTranslations } from 'next-intl';

interface LoadingOverlayProps {
  visible: boolean
}

export default function LoadingOverlay({ visible }: LoadingOverlayProps) {
  const t = useTranslations('LoadingOverlay');

  if (!visible) {
    return null;
  }

  return (
    <div 
      className="loading-overlay"
      role="status"
      aria-label="loading"
    >
      <div className="loading-spinner"/>
      <p>{t('loading')}...</p>
    </div>
  );
}