export const PASSWORD_POLICY = {
  minLength: 15,
  maxLength: 128,
} as const;

/**
 * Counts Unicode code points instead of UTF-16 code units.
 */
export function getPasswordLength(password: string): number {
  return Array.from(password).length;
}

export function isPasswordLengthValid(password: string): boolean {
  const length = getPasswordLength(password);

  return (
    length >= PASSWORD_POLICY.minLength && length <= PASSWORD_POLICY.maxLength
  );
}
