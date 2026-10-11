'use client';

import { useState } from 'react';
import { forgotPassword } from '@/lib/api/client/users';
import Input from '@/ui/components/input';
import Button from '@/ui/components/button';
import type { SubmitEvent } from 'react';

// TODO: move to i18n when translations are implemented
const messages = {
  forgotPassword: 'Forgot Password',
  resetPassword: 'Reset Password',
  email: 'Email',
  passwordResetSent: 'If an account with that email exists, a password reset link has been sent.',
  passwordResetFailed: 'Password reset failed',
};

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: SubmitEvent) {
    event.preventDefault();

    setMessage('');
    setLoading(true);

    try {
      await forgotPassword(email);
      setMessage(messages.passwordResetSent);
    } catch {
      setMessage(messages.passwordResetFailed);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <h1>Forgot Password</h1>

      <form onSubmit={handleSubmit}>
        <Input
          id="email"
          label={messages.email}
          type="email"
          value={email}
          onChange={setEmail}
          required
        />
        
        <Button
          label={loading ? '...' : messages.resetPassword}
          type="submit"
          disabled={loading}>
        </Button>

        {message && <p>{message}</p>}
      </form>  
    </>
  );
}