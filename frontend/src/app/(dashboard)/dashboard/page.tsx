import { getCurrentUser } from '@/lib/api/server/users';
import EmailVerificationNotice from '@/ui/components/email-verification/email-verification-notice';

export default async function DashboardPage() {
  const user = await getCurrentUser();
  console.log('user', user);
  return (
    <>
      <h1>Dashboard</h1>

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