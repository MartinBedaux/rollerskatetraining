import type { PaymentProviderName } from './payment.config.js';

export interface StripeConfig {
  secretKey: string;
  webhookSecret: string;
}

export function getStripeConfig(
  paymentProvider: PaymentProviderName,
  env: NodeJS.ProcessEnv = process.env,
): StripeConfig | undefined {
  if (paymentProvider !== 'stripe') {
    return undefined;
  }

  const secretKey = env.STRIPE_SECRET_KEY?.trim();
  const webhookSecret = env.STRIPE_WEBHOOK_SECRET?.trim();

  if (!secretKey) {
    throw new Error('STRIPE_SECRET_KEY environment variable is required');
  }

  if (!webhookSecret) {
    throw new Error('STRIPE_WEBHOOK_SECRET environment variable is required');
  }

  return {
    secretKey,
    webhookSecret,
  };
}
