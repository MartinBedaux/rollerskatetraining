'use client';

import { useState } from 'react';
import { register } from '@/lib/api/client/users';
import { useRouter } from 'next/navigation';
import Input from '@/ui/components/input';
import Button from '@/ui/components/button';
import type { SubmitEvent } from 'react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { useFeedback } from '@/ui/components/feedback/use-feedback';

export default function RegisterPage() {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [middleName, setMiddleName] = useState('');
  const [nickName, setNickName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { showToast, runWithLoading } = useFeedback();

  const t = useTranslations('RegisterPage');
  const tUser = useTranslations('Common.User');

  async function handleSubmit(event: SubmitEvent) {
    event.preventDefault();

    if (password !== passwordConfirmation) {
      showToast({ type: 'error', message: t('passwordsDoNotMatch') });
      return;
    }

    setLoading(true);

    try {
      await runWithLoading(() => register(
        email,
        password,
        firstName,
        lastName,
        middleName,
        nickName,
        phoneNumber,
        birthDate,
      ));
      router.push('/login?registrationSuccess=true');
    } catch {
      showToast({ type: 'error', message: t('registrationFailed') });
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <h1>{t('title')}</h1>

      <form onSubmit={handleSubmit}>
        <Input
          id="firstName"
          label={tUser('firstName')}
          type="text"
          value={firstName}
          onChange={setFirstName}
          required
        />

        <Input 
          id="lastName"
          label={tUser('lastName')}
          type="text"
          value={lastName}
          onChange={setLastName}
          required
        />

        <Input 
          id="middleName"
          label={tUser('middleName')}
          type="text"
          value={middleName}
          onChange={setMiddleName}
        />

        <Input 
          id="nickName"
          label={tUser('nickname')}
          type="text"
          value={nickName}
          onChange={setNickName}
        />

        <Input 
          id="email"
          label={tUser('email')}
          type="email"
          value={email}
          onChange={setEmail}
          required
        />

        <Input 
          id="password"
          label={tUser('password')}
          type="password"
          value={password}
          onChange={setPassword}
          required
        />

        <Input 
          id="passwordConfirmation"
          label={tUser('passwordConfirmation')}
          type="password"
          value={passwordConfirmation}
          onChange={setPasswordConfirmation}
          required
        />

        <Input 
          id="phoneNumber"
          label={tUser('phoneNumber')}
          type="tel"
          value={phoneNumber}
          onChange={setPhoneNumber}
        />

        <Input 
          id="birthDate"
          label={tUser('birthDate')}
          type="date"
          value={birthDate}
          onChange={setBirthDate}
        />

        <Button
          label={loading ? '...' : t('register')}
          type="submit"
          disabled={loading}
        />
      </form>

      <p>
        {t('alreadyHaveAccount')}
        <Link href="/login">{t('goToLogin')}</Link>
      </p>
    </>
  );
}
