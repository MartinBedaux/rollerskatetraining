'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import UserForm from '@/ui/components/users/user-form';
import type { UserFormValues } from '@/ui/components/users/user-form';
import { updateUser } from '@/lib/api/client/users';
import type { UpdateUserInput } from '@/lib/api/client/users';
import type { User } from '@/types/user';
import { useTranslations } from 'next-intl';
import { useFeedback } from '@/ui/components/feedback/use-feedback';

interface UserProfileFormProps {
  user: User;
}

export default function UserProfileForm({ user }: UserProfileFormProps) {
  const [loading, setLoading] = useState(false);

  const router = useRouter();
  const { showToast, runWithLoading } = useFeedback();

  const t = useTranslations('ProfilePage.EditProfilePage');
  const tForm = useTranslations('Common.Form');

  async function handleSubmit(values: UserFormValues) {
    const input: UpdateUserInput = {
      email: values.email,
      firstName: values.firstName,
      lastName: values.lastName,
      middleName: values.middleName || undefined,
      nickName: values.nickName || undefined,
      phoneNumber: values.phoneNumber || undefined,
      birthDate: values.birthDate || undefined,
      hasOwnSkates: values.hasOwnSkates!,
      shoeSize: !values.hasOwnSkates ? values.shoeSize : undefined,
    };

    setLoading(true);

    try {
      await runWithLoading(() => updateUser(input));

      showToast({
        type: 'success',
        message: t('profileUpdated'),
      });

      router.push('/profile');
      router.refresh();
    } catch {
      showToast({
        type: 'error',
        message: t('updateFailed'),
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <UserForm
      initialValues={{
        firstName: user.firstName,
        lastName: user.lastName,
        middleName: user.middleName ?? '',
        nickName: user.nickName ?? '',
        email: user.email,
        phoneNumber: user.phoneNumber ?? '',
        birthDate: user.birthDate ?? '',
        hasOwnSkates: user.hasOwnSkates,
        shoeSize: user.shoeSize ?? undefined,
      }}
      submitLabel={tForm('save')}
      loading={loading}
      onSubmit={handleSubmit}
    />
  );
}