import 'server-only';
import { apiServer } from '../server';

export async function getCreditsBalance(): Promise<number> {
  const response = await apiServer('/credits/balance', {
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error('Failed to fetch credits balance');
  }

  return response.json();
}
