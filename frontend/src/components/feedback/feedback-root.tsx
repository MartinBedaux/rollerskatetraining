'use client';

import { FeedbackProvider } from './feedback-provider';

interface FeedbackRootProps {
  children: React.ReactNode;
}

export default function FeedbackRoot({
  children,
}: FeedbackRootProps) {
  return (
    <FeedbackProvider>
      {children}
    </FeedbackProvider>
  );
}