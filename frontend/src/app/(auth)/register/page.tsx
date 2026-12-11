'use client';

import { useEffect, useState } from 'react';
import { 
  register, 
  RegisterUserInput,
  getRegistrationSources,
  type RegistrationSource
} from '../../../lib/api/client/users';
import { ApiError } from '../../../lib/api/client';
import { useRouter } from 'next/navigation';
import UserForm from '../../../components/users/user-form';
import type { UserFormValues } from '../../../components/users/user-form';
import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import { useFeedback } from '../../../components/feedback/use-feedback';
import PasswordInput from '../../../components/password/password-input';
import type { Locale } from '@i18n/i18n.config';
import Fieldset from '../../../components/fieldset';
import Input from '../../../components/input';

export default function RegisterPage() {
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [loading, setLoading] = useState(false);

  const router = useRouter();
  const { showToast, runWithLoading } = useFeedback();

  const t = useTranslations('RegisterPage');
  const tUser = useTranslations('Common.User');
  const tPasswordErrors = useTranslations('PasswordErrors');
  const tUserErrors = useTranslations('UserErrors');

  const locale = useLocale() as Locale;

  const [registrationSources, setRegistrationSources] = useState<
    RegistrationSource[]
  >([]);
  const [registrationSourcesLoading, setRegistrationSourcesLoading] =
    useState(true);
  const [registrationSourceId, setRegistrationSourceId] = useState('');
  const [registrationSourceOther, setRegistrationSourceOther] = useState('');

  const selectedRegistrationSource = registrationSources.find(
    (source) => String(source.id) === registrationSourceId,
  );

  const isOtherRegistrationSource = selectedRegistrationSource?.isOther ?? false;

  useEffect(() => {
    async function loadRegistrationSources() {
      try {
        const sources = await getRegistrationSources(locale);
        setRegistrationSources(sources);
      } catch {
        showToast({
          type: 'error',
          message: t('registrationSourcesLoadFailed'),
        });
      } finally {
        setRegistrationSourcesLoading(false);
      }
    }

    loadRegistrationSources();
  }, [locale, showToast, t]);

  async function handleSubmit(values: UserFormValues) {
    if (password !== passwordConfirmation) {
      showToast({ type: 'error', message: tUser('passwordsDoNotMatch') });
      return;
    }

    if (!registrationSourceId) {
      showToast({
        type: 'error',
        message: t('registrationSourceRequired'),
      });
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
      registrationSourceId: Number(registrationSourceId),
    };

    setLoading(true);

    try {
      const response = await runWithLoading(() => register(input));

      if (!response.success && response.code === 'PHONE_NUMBER_ALREADY_EXISTS') {
        showToast({
          type: 'error',
          message: tUserErrors('PHONE_NUMBER_ALREADY_EXISTS'),
        });
        return;
      }

      router.push('/login?registrationSuccess=true');
    } catch (error) {
      if (error instanceof ApiError && error.code) {
        try {
          showToast({
            type: 'error',
            message: tPasswordErrors(error.code),
          });
          return;
        } catch {
          // No translation available.
        }
      }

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
        loading={loading || registrationSourcesLoading || registrationSources.length === 0}
        onSubmit={handleSubmit}
      >
        <PasswordInput
          id="password"
          label={tUser('password')}
          value={password}
          onChange={setPassword}
          required
          showStrength
          showRequirements
          autoComplete="new-password"
        />

        <PasswordInput
          id="passwordConfirmation"
          label={tUser('passwordConfirmation')}
          value={passwordConfirmation}
          onChange={setPasswordConfirmation}
          required
          showStrength={false}
          showRequirements={false}
          autoComplete="new-password"
        />

        <Fieldset
          id="registrationSource"
          label={t('registrationSource')}
          type="radio"
          value={registrationSourceId}
          onChange={setRegistrationSourceId}
          required
          options={registrationSources.map((source) => ({
            label: source.name,
            value: String(source.id),
          }))}
        />

        {isOtherRegistrationSource && (
          <Input
            id="registrationSourceOther"
            label={t('registrationSourceOther')}
            value={registrationSourceOther}
            onChange={setRegistrationSourceOther}
            required
            maxLength={500}
          />
        )}
      </UserForm>

      <p>
        {t('alreadyHaveAccount')}
        <Link href="/login">{t('goToLogin')}</Link>
      </p>
    </>
  );
}