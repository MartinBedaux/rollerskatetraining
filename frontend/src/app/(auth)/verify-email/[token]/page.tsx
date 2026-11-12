import { verifyEmail } from "../../../../lib/api/client/users";
import { getTranslations } from 'next-intl/server';

interface VerifyEmailPageProps {
  params: Promise<{
    token: string;
  }>;
}

export default async function VerifyEmailPage({ params }: VerifyEmailPageProps) {
  const { token } = await params;
  
  const response = await verifyEmail(token);

  const t = await getTranslations('VerifyEmailPage');

  const messages: Record<string, string> = {
    email_verified: t('email_verified'),
    verification_token_expired: t('verification_token_expired'),
    verification_token_invalid: t('verification_token_invalid'),
  };

  const message = response.code
    ? messages[response.code] ?? t('somethingWentWrong')
    : t('somethingWentWrong');

  return (
    <>
      <h1>{t('title')}</h1>
      <p>{message}</p>
    </>
  );
}
