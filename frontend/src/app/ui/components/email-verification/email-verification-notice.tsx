'use client';

import { useState } from 'react';
import Button from '../button';
import { resendVerificationEmail } from '@/lib/api/client/users';

interface EmailVerificationNoticeProps {
  emailVerified: boolean;
}



export default function EmailVerificationNotice({ emailVerified }: EmailVerificationNoticeProps) {
  console.log('EmailVerificationNotice emailVerified', emailVerified);
  const [disabled, setDisabled] = useState(false);

  const [message, setMessage] = useState<string | null>(null);

  if (emailVerified) {
    return null;
  }
  
  async function handleClick() {
    setMessage(null);

    const result = await resendVerificationEmail();

    if (result.success) {
      setMessage('A new verification email has been sent.');
      setDisabled(true);
    } else {
      setMessage('Something went wrong. Please try again.');
    }
  }

  return (
    <section className="bg-gray-100 p-4 border border-gray-300">
      <h2>Email verification</h2>
      <p>Your email address needs to be verified.</p>
      <Button 
        label="Resend verification email"
        onClick={handleClick}
        disabled={disabled}
      />
      {message && <p>{message}</p>}
    </section>
  );
}