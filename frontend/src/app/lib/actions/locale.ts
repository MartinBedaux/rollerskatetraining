
'use server';

import { apiServer } from '@/lib/api/server';
import { cookies } from 'next/headers';
import {
  SUPPORTED_LOCALES,
  type Locale,
} from '@i18n/i18n.config';

function isSupportedLocale(value: string): value is Locale {
  return SUPPORTED_LOCALES.some((locale) => locale === value);
}

export async function updatePreferredLocale(value: string) {
  if (!isSupportedLocale(value)) {
    throw new Error('Unsupported locale');
  }

  const cookieStore = await cookies();
  const accessToken = cookieStore.get('access_token');

  if (accessToken) {
    const response = await apiServer('/users/preferred-locale', {
      method: 'PATCH',
      body: JSON.stringify({ locale: value }),
      cache: 'no-store',
    });

    if (!response.ok) {
      throw new Error('Could not update preferred locale');
    }

    const result = await response.json();

    if (!result.success) {
      throw new Error('Could not update preferred locale');
    }
  } else {
    cookieStore.set('locale', value, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 365,
    });
  }
}
