'use client';

import { useState } from 'react';
import { login } from '@/lib/api/client/users';
import { useRouter, useSearchParams } from 'next/navigation';
import Input from '@/ui/components/input';
import Button from '@/ui/components/button';
import type { SubmitEvent } from 'react';
import Link from 'next/link';

// TODO: move to i18n when translations are implemented
const textValues = {
  login: 'Login',
  email: 'Email',
  password: 'Password',
  loginFailed: 'Login failed',
  registrationSuccess: 'Registration successful. You can now log in with your new account.',
  passwordResetSucces: 'Password reset successful. You can now log in with your new password.',
  forgotPassword: 'Forgot Password',
};

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();

  async function handleSubmit(event: SubmitEvent) {
    event.preventDefault();

    setMessage('');
    setLoading(true);

    try {
      await login(email, password);
      router.push('/dashboard');
    } catch {
      setMessage(textValues.loginFailed);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <h1>{textValues.login}</h1>

      {searchParams.get('passwordReset') === 'true' && (
        <p>{textValues.passwordResetSucces}</p>
      )}

      {searchParams.get('registrationSuccess') === 'true' && (
        <p>{textValues.registrationSuccess}</p>
      )}

      <form onSubmit={handleSubmit}>
        <Input 
          id="email" 
          label={textValues.email} 
          type="email" 
          value={email} 
          onChange={setEmail} 
          required />

        <Input 
          id="password" 
          label={textValues.password} 
          type="password" 
          value={password} 
          onChange={setPassword} 
          required />

        <Button
          label={loading ? '...' : textValues.login}
          type="submit"
          disabled={loading}>
        </Button>

        <p>
          <Link href="/forgot-password">{textValues.forgotPassword}?</Link>
        </p>

        {message && <p>{message}</p>}
      </form>
    </>
  );
}
