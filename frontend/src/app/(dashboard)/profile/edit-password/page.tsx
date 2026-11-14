import ChangePasswordForm from '../../../../components/users/change-password-form';
import { getTranslations } from 'next-intl/server';

export default async function EditPasswordPage() {
  const t = await getTranslations('ProfilePage.EditPasswordPage');

  return (
    <>
      <h1>{t('title')}</h1>
      <ChangePasswordForm />
    </>
  );
}