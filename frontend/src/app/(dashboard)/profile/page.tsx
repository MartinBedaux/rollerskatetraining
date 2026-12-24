import { getCurrentUser } from '../../../lib/api/server/users';
import ProfileActions from '../../../components/users/profile-actions';
import { getTranslations } from 'next-intl/server';

export default async function ProfilePage() {
  const user = await getCurrentUser();

  const t = await getTranslations('ProfilePage');
  const tUser = await getTranslations('Common.User');

  return (
    <>
      <h1>{t('title')}</h1>

      <section>
        <h2>{t('personalDetails')}</h2>

        <dl>
          <dt>{tUser('firstName')}</dt>
          <dd>{user.firstName}</dd>

          <dt>{tUser('middleName')}</dt>
          <dd>{user.middleName || '-'}</dd>

          <dt>{tUser('lastName')}</dt>
          <dd>{user.lastName}</dd>

          <dt>{tUser('nickname')}</dt>
          <dd>{user.nickName || '-'}</dd>

          <dt>{tUser('email')}</dt>
          <dd>{user.email}</dd>

          <dt>{tUser('phoneNumber')}</dt>
          <dd>{user.phoneNumber || '-'}</dd>

          <dt>{tUser('birthDate')}</dt>
          <dd>{user.birthDate || '-'}</dd>
        </dl>
      </section>

      <ProfileActions
        editLabel={t('editProfile')}
        editPasswordLabel={t('editPassword')}
        logoutLabel={t('logout')}
        contactLabel={t('contact')}
      />
    </>
  );
}