import { verifyEmail } from "../../../../lib/api/client/users";
import { ApiError } from '../../../../lib/api/client';
import { getTranslations } from 'next-intl/server';

interface VerifyEmailPageProps {
  params: Promise<{
    token: string;
  }>;
}

export default async function VerifyEmailPage({ params }: VerifyEmailPageProps) {
  const { token } = await params;
  const t = await getTranslations('VerifyEmailPage');

  const messages: Record<string, string> = {
    email_verified: t('email_verified'),
    verification_token_expired: t('verification_token_expired'),
    verification_token_invalid: t('verification_token_invalid'),
  };

  let message: string;

  try {
    const response = await verifyEmail(token);

    if (response.success) {
      message = messages.email_verified;
    } else if (response.code) {
      message = messages[response.code] ?? t('somethingWentWrong');
    } else {
      message = t('somethingWentWrong');
    }
  } catch (error) {
    const code = error instanceof ApiError ? error.code : undefined;

    message = code
      ? messages[code] ?? t('somethingWentWrong')
      : t('somethingWentWrong');
  }

  return (
    <>
      <h1>{t('title')}</h1>
      <p>{message}</p>
    </>
  );
}
