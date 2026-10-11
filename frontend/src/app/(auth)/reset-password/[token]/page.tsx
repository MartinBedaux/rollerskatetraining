'use client';

import { useState } from 'react';
import { resetPassword } from '@/lib/api/client/users';
import { useParams, useRouter } from 'next/navigation';
import Input from '@/ui/components/input';
import Button from '@/ui/components/button';
import type { SubmitEvent } from 'react';
import Link from 'next/link';

// TODO: move to i18n when translations are implemented
const messages = {
  passwordsDoNotMatch: 'Passwords do not match',
  passwordResetFailed: 'Password reset failed',
  invalidResetToken: 'Your reset token is invalid or expired, please go to forgot password and try again.',
};

export default function ResetPasswordPage() {
  const params = useParams();
  const token = params.token as string;
  console.log(token);
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleSubmit(event: SubmitEvent) {
    event.preventDefault();
    
    if (password !== passwordConfirmation) {
      setMessage(messages.passwordsDoNotMatch);
      return;
    }

    setMessage('');
    setLoading(true);  

    try {
      const response = await resetPassword(token, password);

      if (!response.success) {
        setMessage(messages.invalidResetToken);
        return;
      }

      router.push('/login?passwordReset=true');
    } catch {
      setMessage(messages.passwordResetFailed);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <h1>Reset Password</h1>

      <form onSubmit={handleSubmit}>
        <Input 
          id="password"
          label="Password"
          type="password"
          value={password}
          onChange={setPassword}
          required
        />

        <Input 
          id="passwordConfirmation"
          label="Password Confirmation"
          type="password"
          value={passwordConfirmation}
          onChange={setPasswordConfirmation}
          required
        />

        <Button
          label={loading ? '...' : 'Reset Password'}
          type="submit"
          disabled={loading}>
        </Button>
      </form>

      {message && <p>{message}</p>}

      <p>
        <Link href="/login">Login</Link>
      </p>

      <p>
        <Link href="/forgot-password">Forgot Password</Link>
      </p>
    </>
  );
}
