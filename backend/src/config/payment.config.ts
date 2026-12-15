export type PaymentProviderName = 'stripe' | 'mock';

export function getPaymentProvider(
  env: NodeJS.ProcessEnv = process.env,
): PaymentProviderName {
  const provider = env.PAYMENT_PROVIDER?.trim();

  if (provider !== 'stripe' && provider !== 'mock') {
    throw new Error('PAYMENT_PROVIDER must be either stripe or mock');
  }

  return provider;
}
