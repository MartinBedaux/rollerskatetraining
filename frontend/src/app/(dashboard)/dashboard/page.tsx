import { getAuthenticatedUser } from '../../../lib/auth/auth';
import EmailVerificationNotice from '../../../components/email-verification/email-verification-notice';
import { getLocale, getTranslations } from 'next-intl/server';
import { getCreditsBalance } from '../../../lib/api/server/credits';
import { getUpcomingLessons, getUserLessons } from '../../../lib/api/server/lessons';
import DashboardSection from '../../../components/dashboard/dashboard-section';
import DashboardLessonCard from '../../../components/dashboard/dashboard-lesson-card';
import Link from 'next/link';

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

  const locale = await getLocale();

  const [credits, userLessons, upcomingLessons] = await Promise.all([
    getCreditsBalance(),
    getUserLessons(locale),
    getUpcomingLessons(locale),
  ]);

  console.log({ credits, userLessons, upcomingLessons });
  
  return (
    <div className="p-2">
      <EmailVerificationNotice emailVerified={user.emailVerified} />

      <div className="space-y-6">
        <DashboardSection title={t('credits')}>
          <div className="flex items-center justify-between gap-4">
            <p>
              {t.rich('creditsBalance', {
                credits,
                strong: (chunks) => <strong>{chunks}</strong>,
              })}
            </p>

            <Link
              href="/shop"
              className="inline-flex items-center justify-center bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
            >
              {t('buyCredits')}
            </Link>
          </div>
        </DashboardSection>

        <DashboardSection title={t('myLessons')}>
          {userLessons.length > 0 ? (
            userLessons.map((lesson) => (
              <DashboardLessonCard key={lesson.id} lesson={lesson} />
            ))
          ) : (
            <p>{t('notSignedUp')}</p>
          )}
        </DashboardSection>

        {upcomingLessons.length > 0 && (
          <DashboardSection title={t('upcomingLessons')}>
            {upcomingLessons.map((lesson) => (
              <DashboardLessonCard
                key={lesson.id}
                lesson={lesson}
              />
            ))}
          </DashboardSection>
        )}
      </div>
    </div>
  );
}