'use client';

import { useState } from 'react';
import { register, RegisterUserInput } from '../../../lib/api/client/users';
import { useRouter } from 'next/navigation';
import Input from '../../../components/input';
import UserForm from '../../../components/users/user-form';
import type { UserFormValues } from '../../../components/users/user-form';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { useFeedback } from '../../../components/feedback/use-feedback';

export default function RegisterPage() {
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [loading, setLoading] = useState(false);

  const router = useRouter();
  const { showToast, runWithLoading } = useFeedback();

  const t = useTranslations('RegisterPage');
  const tUser = useTranslations('Common.User');

  async function handleSubmit(values: UserFormValues) {
    if (password !== passwordConfirmation) {
      showToast({ type: 'error', message: tUser('passwordsDoNotMatch') });
      return;
    }

    const input: RegisterUserInput = {
      email: values.email,
      firstName: values.firstName,
      lastName: values.lastName,
      middleName: values.middleName || undefined,
      nickName: values.nickName || undefined,
      phoneNumber: values.phoneNumber || undefined,
      birthDate: values.birthDate || undefined,
      hasOwnSkates: values.hasOwnSkates!,
      shoeSize: !values.hasOwnSkates ? values.shoeSize : undefined,
      password,
    };

    setLoading(true);

    try {
      await runWithLoading(() => register(input));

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

      <UserForm
        submitLabel={t('register')}
        loading={loading}
        onSubmit={handleSubmit}
      >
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
      </UserForm>

      <p>
        {t('alreadyHaveAccount')}
        <Link href="/login">{t('goToLogin')}</Link>
      </p>
    </>
  );
}