
'use client';

import { useState, type SubmitEvent } from 'react';
import { useTranslations } from 'next-intl';
import PasswordInput from '../password/password-input';
import Button from '../button';
import { changePassword } from '../../lib/api/client/users';
import { useFeedback } from '../feedback/use-feedback';
import { ApiError } from '../../lib/api/client';

export default function ChangePasswordForm() {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [loading, setLoading] = useState(false);

  const t = useTranslations('ChangePasswordForm');
  const tUser = useTranslations('Common.User');
  const tPasswordErrors = useTranslations('PasswordErrors');
  const { showToast, runWithLoading } = useFeedback();

  async function handleSubmit(event: SubmitEvent) {
    event.preventDefault();

    if (newPassword !== passwordConfirmation) {
      showToast({
        type: 'error',
        message: tUser('passwordsDoNotMatch'),
        autoCloseMs: 0,
      });
      return;
    }

    setLoading(true);

    try {
      await runWithLoading(() =>
        changePassword({
          currentPassword,
          newPassword,
        }),
      );

      showToast({
        type: 'success',
        message: t('success'),
      });

      setCurrentPassword('');
      setNewPassword('');
      setPasswordConfirmation('');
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

      showToast({
        type: 'error',
        message: t('failed'),
        autoCloseMs: 0,
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <PasswordInput
        id="currentPassword"
        label={t('currentPassword')}
        value={currentPassword}
        onChange={setCurrentPassword}
        required
        showStrength={false}
        showRequirements={false}
        autoComplete="current-password"
      />

      <PasswordInput
        id="newPassword"
        label={t('newPassword')}
        value={newPassword}
        onChange={setNewPassword}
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

      <Button
        label={t('submit')}
        type="submit"
        disabled={loading}
      />
    </form>
  );
}
