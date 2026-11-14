export const PasswordPolicyError = {
  TOO_SHORT: 'PASSWORD_TOO_SHORT',
  TOO_LONG: 'PASSWORD_TOO_LONG',
  COMPROMISED: 'PASSWORD_COMPROMISED',
  SERVICE_UNAVAILABLE: 'PASSWORD_CHECK_UNAVAILABLE',
} as const;

export type PasswordPolicyErrorCode =
  (typeof PasswordPolicyError)[keyof typeof PasswordPolicyError];
