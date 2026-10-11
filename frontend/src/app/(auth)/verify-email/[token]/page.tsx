import { verifyEmail } from "@/lib/api/client/users";
import Button from "@/ui/components/button";

// TODO: move to i18n when translations are implemented
const textValues = {
  emailVerification: 'Email Verification',
  email_verified: 'Your email address has been verified successfully.',
  verification_token_expired: 'Your verification link has expired.',
  verification_token_invalid: 'Your verification link is invalid.',
  resendVerificationEmail: 'Resend verification email',
};

interface VerifyEmailPageProps {
  params: Promise<{
    token: string;
  }>;
}

export default async function VerifyEmailPage({ params }: VerifyEmailPageProps) {
  const { token } = await params;
  console.log(token);
  
  const response = await verifyEmail(token);
  console.log(response);

  return (
    <>
      <h1>{textValues.emailVerification}</h1>
      <p>
        {response.code
          ? textValues[response.code as keyof typeof textValues]
          : 'Something went wrong.'}
      </p>
      
      
    </>
  );
}
