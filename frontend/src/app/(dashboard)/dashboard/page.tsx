import { getAuthenticatedUser } from '../../../lib/auth/auth';
import EmailVerificationNotice from '../../../components/email-verification/email-verification-notice';
import { getTranslations } from 'next-intl/server';

export default async function DashboardPage() {
  const user = await getAuthenticatedUser();

  const t = await getTranslations('DashboardPage');

  if (!user) {
    return (
      <div>
        <h1>{t('title')}</h1>
        <p>{t('notLoggedIn')}</p>
      </div>
    );
  }
  
  return (
    <>
      <h1>{t('title')}</h1>

      <EmailVerificationNotice emailVerified={user.emailVerified} />

      <p>This h1 above is the title of the page, maybe can be added dynamically?</p>
      <h3>This page (dashboard) will show:</h3>
      <ul>
        <li>Lessons (button/link)</li>
        <li>Tutorial (lesson) videos (button/link)</li>
        <li>Profiel (button/link)</li>
        <li>Upcoming (first three?) lessons</li>
        <li>Subcribed lessons</li>
        <li>Remaining credits</li>
        <li>Link to buy credits</li>
        <li>and...</li>
      </ul>
    </>
  );
}