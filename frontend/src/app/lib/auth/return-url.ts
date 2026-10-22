// make sure the login page doesn't accept an external url
const DEFAULT_RETURN_URL = '/dashboard';

export function getSafeReturnUrl(
  value: string | null | undefined,
): string {
  if (
    !value ||
    !value.startsWith('/') ||
    value.startsWith('//') ||
    value.includes('\\') ||
    /[\u0000-\u001F\u007F]/.test(value)
  ) {
    return DEFAULT_RETURN_URL;
  }

  try {
    const url = new URL(value, 'https://internal.invalid');

    if (url.origin !== 'https://internal.invalid') {
      return DEFAULT_RETURN_URL;
    }

    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return DEFAULT_RETURN_URL;
  }
}