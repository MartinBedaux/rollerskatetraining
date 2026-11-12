import { getCurrentUser } from '../../../../lib/api/server/users';
import UserProfileForm from '../../../../components/users/user-profile-form';
import { getTranslations } from 'next-intl/server';

export default async function EditProfilePage() {
  const user = await getCurrentUser();
  const t = await getTranslations('ProfilePage.EditProfilePage');

  return (
    <>
      <h1>{t('title')}</h1>
      <UserProfileForm user={user} />
    </>
  );
}